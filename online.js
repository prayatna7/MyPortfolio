// Online mode: both phones run the same game and share each tap through Supabase Realtime.
(() => {
  const params = new URLSearchParams(location.search);
  const room = params.get("room"), side = params.get("side") === "tiger" ? "tiger" : "goat";
  const bar = document.createElement("div");
  bar.style.cssText = "position:relative;z-index:5;padding:10px;text-align:center;background:#0e4a2f;color:#fff;font:16px sans-serif";
  const text = document.createElement("span"), button = document.createElement("button");
  button.style.cssText = "margin-left:10px;padding:8px 14px";
  bar.append(text, button);
  document.body.prepend(bar);
  const say = (t) => (text.textContent = t);

  if (!db) { say("Online play is not set up."); button.hidden = true; return; }
  if (!room) {
    say("Playing on one phone.");
    say("Play online as:");
    const create = (chosen) => (location.search = `?side=${chosen}&room=${crypto.randomUUID().slice(0, 8)}`);
    button.textContent = "Goats 🐐";
    button.onclick = () => create("goat");
    const other = button.cloneNode();
    other.textContent = "Tigers 🐯";
    other.onclick = () => create("tiger");
    bar.append(other);
    return;
  }

  const history = [];
  let ready = false;
  const channel = db.channel("baghchal-" + room, { config: { presence: { key: side } } });
  const send = (event, payload) => channel.send({ type: "broadcast", event, payload });
  const turn = () => (goatsTurn || goatSelected ? "goat" : "tiger");
  const status = () => say(!ready ? "Waiting for your friend…" :
    `You are ${side === "goat" ? "Goats 🐐" : "Tigers 🐯"}. ${turn() === side ? "Your turn." : "Friend’s turn."}`);
  const apply = (n) => { history.push(n); move(n); };

  document.getElementById("resetid").hidden = true;
  window.resetfn = window.newGame = () => (location.href = "game.html");

  button.textContent = "Invite friend";
  button.onclick = async () => {
    const link = `${location.origin}${location.pathname}?side=${side === "goat" ? "tiger" : "goat"}&room=${room}`;
    try {
      if (navigator.share) await navigator.share({ title: "Play Baghchal with me", url: link });
      else { await navigator.clipboard.writeText(link); say("Link copied."); }
    } catch (e) {}
  };

  // Quick chat: only the message number is sent, so nobody can send their own text.
  const messages = ["Hello! 👋", "Good luck!", "Nice move! 👏", "Oops! 😅", "Your turn ⏳", "Good game 🤝", "Rematch?"];
  const note = document.createElement("div"), chat = document.createElement("div");
  note.setAttribute("role", "status");
  note.style.cssText = "min-height:1.4em;margin-top:6px";
  messages.forEach((m, i) => {
    const b = document.createElement("button");
    b.textContent = m;
    b.style.cssText = "margin:3px;padding:6px 10px";
    b.onclick = () => {
      if (!ready) return (note.textContent = "Your friend isn’t connected yet.");
      send("chat", { i });
      note.textContent = "You: " + m;
      chat.querySelectorAll("button").forEach((x) => (x.disabled = true));
      setTimeout(() => chat.querySelectorAll("button").forEach((x) => (x.disabled = false)), 2000);
    };
    chat.append(b);
  });
  bar.append(note, chat);

  // Block taps unless it is your turn and your friend is connected.
  document.addEventListener("click", (e) => {
    const cell = e.target.closest(".emojiArea");
    if (!cell) return;
    if (!ready || turn() !== side) return e.stopPropagation();
    const n = Number(cell.id);
    history.push(n);
    send("tap", { n, i: history.length - 1 });
    setTimeout(status);
  }, true);

  channel
    .on("broadcast", { event: "tap" }, ({ payload }) => {
      if (payload.i === history.length) apply(payload.n);
      else if (payload.i > history.length) send("hello", {});
      status();
    })
    .on("broadcast", { event: "chat" }, ({ payload }) => {
      if (messages[payload.i]) note.textContent = "Friend: " + messages[payload.i];
    })
    .on("broadcast", { event: "hello" }, () => send("history", { history }))
    .on("broadcast", { event: "history" }, ({ payload }) => {
      payload.history.slice(history.length).forEach(apply);
      status();
    })
    .on("presence", { event: "sync" }, () => {
      ready = Object.keys(channel.presenceState()).length > 1;
      if (ready) { send("hello", {}); send("history", { history }); }
      status();
    })
    .subscribe((state) => {
      if (state === "SUBSCRIBED") channel.track({});
      else { ready = false; say("Connection lost. Reconnecting…"); }
    });
  status();
})();

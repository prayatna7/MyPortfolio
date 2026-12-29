(() => {
  const nav = document.createElement("nav");
  nav.className = "social"; nav.setAttribute("aria-label", "Follow Sports Speak");
  [["Discord", "Join Channel", "#5865f2", "https://discord.gg/yBGK9v4B9"],
   ["Instagram", "Follow", "#c13584", "https://www.instagram.com/the_prayatna_bhandari?dmpr=ZHphcW9hZXJnbWRi"],
   ["YouTube", "Subscribe", "#d60000", "https://youtube.com/@sportsspeak-r2w?si=efkoS8ZrcW3fG9gc"]
  ].forEach(([name, action, color, url], i) => {
    const a = Object.assign(document.createElement("a"), { href: url, target: "_blank", rel: "noopener" });
    a.style.setProperty("--c", color); a.style.animationDelay = i * 2 + "s";
    a.append(Object.assign(document.createElement("small"), { textContent: name }), action);
    nav.append(a);
  });
  document.querySelector("header").after(nav);
})();

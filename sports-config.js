// Paste your Supabase Project URL and publishable (anon) key. Never the secret/service_role key.
const SUPABASE_URL = "https://lmqgvgaippjkyateuubo.supabase.co";
const SUPABASE_KEY = "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_SCZivG8SpUvh0WsDW_EetA_AuzhCjUONEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_SCZivG8SpUvh0WsDW_EetA_AuzhCjUO";
const db = SUPABASE_URL ? supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;
const $ = (s) => document.querySelector(s);
const el = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text || "", className: cls || "" });
const day = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
if (localStorage.getItem("theme") === "dark") document.documentElement.dataset.theme = "dark";
function toggleTheme() {
  const dark = document.documentElement.dataset.theme !== "dark";
  document.documentElement.dataset.theme = dark ? "dark" : "";
  localStorage.setItem("theme", dark ? "dark" : "light");
}

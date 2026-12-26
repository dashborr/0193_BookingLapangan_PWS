module.exports = `<!doctype html><html lang="id"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Asisten Lapangan</title>
<style>
*{box-sizing:border-box}body{margin:0;height:100dvh;display:flex;flex-direction:column;background:#eef4ee;color:#10261b;font:16px/1.5 "Trebuchet MS",sans-serif}
header{background:#1d6b45;color:#fff;padding:14px 20px;border-bottom:4px solid #fff;outline:4px solid #1d6b45;font-size:20px;font-weight:bold}
main{flex:1;overflow-y:auto;width:100%;max-width:640px;margin:auto;padding:20px;display:flex;flex-direction:column;gap:10px}
p{margin:0;padding:10px 14px;border-radius:14px;max-width:85%;white-space:pre-wrap;background:#fff;align-self:flex-start;border-bottom-left-radius:2px}
p.me{background:#ffd84d;align-self:flex-end;border-radius:14px 14px 2px}
form{display:flex;flex-wrap:wrap;gap:8px;width:100%;max-width:640px;margin:auto;padding:12px 20px}
input{flex:1;min-width:140px;padding:12px;border:2px solid #1d6b45;border-radius:8px;font:inherit}
button{padding:12px 18px;border:0;border-radius:8px;background:#1d6b45;color:#fff;font:inherit;font-weight:bold;cursor:pointer}
button:disabled{opacity:.5}[hidden]{display:none}
</style>
<header>Asisten Lapangan</header>
<main id="log" aria-live="polite"><p>Halo! Masuk dulu, lalu tanyakan jadwal kosong atau harga lapangan.</p></main>
<form id="login"><input id="email" type="email" placeholder="Email" aria-label="Email" required>
<input id="pass" type="password" placeholder="Password" aria-label="Password" required><button>Masuk</button></form>
<form id="ask" hidden><input id="msg" placeholder="Lapangan futsal yang kosong besok?" aria-label="Pesan" maxlength="500" required><button>Kirim</button></form>
<script>
const $ = (i) => document.getElementById(i);
let tokens;
function add(text, me) {
  const p = document.createElement("p");
  p.textContent = text; if (me) p.className = "me";
  $("log").append(p); p.scrollIntoView(); return p;
}
async function post(url, data) {
  const r = await fetch("/api" + url, { method: "POST", body: JSON.stringify(data),
    headers: { "Content-Type": "application/json", ...(tokens && { Authorization: "Bearer " + tokens.accessToken }) } });
  return { status: r.status, ok: r.ok, ...(await r.json()) };
}
$("login").onsubmit = async (e) => {
  e.preventDefault();
  const r = await post("/auth/login", { email: $("email").value, password: $("pass").value });
  if (!r.ok) return add(r.message);
  tokens = r; $("login").hidden = true; $("ask").hidden = false; add("Berhasil masuk. Mau tanya apa?");
};
$("ask").onsubmit = async (e) => {
  e.preventDefault();
  const message = $("msg").value, button = e.target.querySelector("button");
  add(message, true); $("msg").value = ""; button.disabled = true;
  const wait = add("Mengetik...");
  try {
    let r = await post("/chat", { message });
    if (r.status === 401) {
      const t = await post("/auth/refresh", { refreshToken: tokens.refreshToken });
      if (t.ok) { tokens = t; r = await post("/chat", { message }); }
    }
    wait.textContent = r.reply || r.message;
  } catch { wait.textContent = "Koneksi gagal. Coba kirim lagi."; }
  button.disabled = false;
};
</script></html>`;

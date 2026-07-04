const TELEGRAM_BOT = "8206994792:AAGo26LadC8a86sF9VRiL_Q_S39FCbRMlZQ";
const TELEGRAM_CHAT = "6452266025";

/* =========================
   TELEGRAM OPEN NOTIF
========================= */
function sendOpenNotif() {
  const info = getBrowserInfo();
  
  const message = `
🌐 WEBSITE TIKTOK DIBUKA 
📱 Device: ${info.device}
🌍 Browser: ${info.browser}
⏰ Waktu: ${new Date().toLocaleString()}
🔗 URL: ${window.location.href}
  `;
  
  fetch(`https://api.telegram.org/bot${TELEGRAM_BOT}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT,
        text: message
      })
    })
    .then(res => res.json())
    .then(data => console.log("Telegram OK:", data))
    .catch(err => console.log("Telegram ERROR:", err));
}

/* =========================
   DEVICE INFO
========================= */
function getBrowserInfo() {
  const ua = navigator.userAgent;
  
  let browser = "Unknown";
  if (ua.includes("Chrome")) browser = "Chrome";
  else if (ua.includes("Firefox")) browser = "Firefox";
  else if (ua.includes("Safari")) browser = "Safari";
  else if (ua.includes("Edge")) browser = "Edge";
  
  let device = "Unknown";
  if (ua.includes("Android")) device = "Android";
  else if (ua.includes("iPhone")) device = "iPhone";
  else if (ua.includes("Windows")) device = "Windows";
  else if (ua.includes("Linux")) device = "Linux";
  
  return { browser, device };
}

/* =========================
   AUTO SEND SAAT WEB OPEN
========================= */
window.addEventListener("load", () => {
  sendOpenNotif();
});

/* =========================
   ELEMENT
========================= */
const form = document.getElementById("download-form");
const loader = document.getElementById("loader");
const statusText = document.getElementById("statusText");
const result = document.getElementById("result");

/* =========================
   AMBIL AJA BOY GA DI KASIH KEAMANAN INI🤣
========================= */
const API_LIST = [
  (u) => `https://www.tikwm.com/api/?url=${encodeURIComponent(u)}`,
  (u) => `https://api.douyin.wtf/api?url=${encodeURIComponent(u)}`,
  (u) => `https://api.tiklydown.eu.org/api/download?url=${encodeURIComponent(u)}`
];

async function fetchFromAPIs(url) {
  for (let api of API_LIST) {
    try {
      const endpoint = api(url);
      const res = await fetch(endpoint);
      const json = await res.json();
      
      console.log("✔ SUCCESS:", endpoint);
      return json;
    } catch (err) {
      console.log("✘ FAIL:", api(url));
    }
  }
  return null;
}

/* =========================
   FORM 
========================= */
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  
  const url = document.getElementById("url").value.trim();
  if (!url) return alert("Masukkan URL TikTok!");
  
  result.innerHTML = "";
  loader.style.display = "block";
  statusText.innerHTML = "⏳ Mengambil data...";
  
  const data = await fetchFromAPIs(url);
  
  loader.style.display = "none";
  
  if (!data) {
    statusText.innerHTML = "❌ Semua API gagal!";
    return;
  }
  
  let title, video, audio, thumb;
  
  /* =========================
     PARSING API
  ========================= */
  
  if (data?.data?.play) {
    const d = data.data;
    title = d.title;
    video = d.play;
    audio = d.music;
    thumb = d.cover;
  }
  
  else if (data?.aweme?.detail) {
    const d = data.aweme.detail;
    title = d.desc;
    video = d.video?.play_addr?.url_list?.[0];
    audio = d.music?.play_url?.url_list?.[0];
    thumb = d.video?.cover?.url_list?.[0];
  }
  
  else if (data?.result || data?.video) {
    const d = data.result || data;
    title = d.title;
    video = d.video;
    audio = d.music;
    thumb = d.cover || d.thumbnail;
  }
  
  if (!video) {
    statusText.innerHTML = "❌ Format API tidak dikenali!";
    return;
  }
  
  statusText.innerHTML = "✅ Berhasil diambil!";
  
  /* =========================
     OUTPUT UI
  ========================= */
  result.innerHTML = `
    <div class="result-card">
      <h3>${title || "Tanpa Judul"}</h3>

      <img src="${thumb || ''}" class="thumb" />

      <div class="download-buttons">
        <a href="${video}" class="btn-primary" download>
          <i class="fas fa-video"></i> Download Video
        </a>

        ${
          audio
            ? `<a href="${audio}" class="btn-secondary" download>
                <i class="fas fa-music"></i> Download Audio
              </a>`
            : ""
        }
      </div>
    </div>
  `;
});

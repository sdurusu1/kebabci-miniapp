let matches = [];
let currentTab = "matches";

document.querySelectorAll(".tab").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll(".tab").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".panel").forEach(p => p.classList.remove("active"));
    btn.classList.add("active");
    const tab = btn.dataset.tab;
    document.getElementById(tab).classList.add("active");
    if (tab === "games") document.getElementById("game-area").innerHTML = "";
  };
});

async function loadMatches() {
  const list = document.getElementById("match-list");
  list.innerHTML = "Yükleniyor...";
  try {
    const r = await fetch("miniapp_matches.json?" + Date.now());
    const data = await r.json();
    matches = data.matches || [];
    const days = [...new Set(matches.map(m => m.date || "bugün"))].sort();
    const leagues = [...new Set(matches.map(m => m.league).filter(Boolean))].sort();
    document.getElementById("day").innerHTML = days.map(d => `<option>${d}</option>`).join("");
    document.getElementById("league").innerHTML = `<option value="">Tüm Ligler</option>` + leagues.map(l => `<option>${l}</option>`).join("");
    showMatches();
  } catch {
    list.innerHTML = "Veri yüklenemedi";
  }
}

function showMatches() {
  const day = document.getElementById("day").value;
  const lg = document.getElementById("league").value;
  const q = (document.getElementById("search").value || "").toLowerCase();
  let list = matches.filter(m => (m.date || "bugün") === day);
  if (lg) list = list.filter(m => m.league === lg);
  if (q) list = list.filter(m => ((m.home||"") + (m.away||"")).toLowerCase().includes(q));
  const box = document.getElementById("match-list");
  if (!list.length) { box.innerHTML = "<p style='color:#888'>Maç yok</p>"; return; }
  box.innerHTML = list.map(m => {
    const pct = m.pct || 0;
    const cls = pct >= 65 ? "#30d158" : pct >= 55 ? "#ffd60a" : "#ff453a";
    return `<div style="background:#1c1c1e;padding:12px;margin:8px 0;border-radius:12px">
      <b>${m.home} – ${m.away}</b><br>
      <span style="font-size:12px;color:#888">${m.league || ""} · ${m.kickoff || ""}</span><br>
      <span style="font-weight:700;color:${cls}">${m.score || "-"}</span>
      <span style="font-size:12px;color:#aaa"> (%${pct})</span>
    </div>`;
  }).join("");
}

document.getElementById("day").onchange = showMatches;
document.getElementById("league").onchange = showMatches;
document.getElementById("search").oninput = showMatches;
loadMatches();

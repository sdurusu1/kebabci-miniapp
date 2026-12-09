let matches = [];
document.querySelectorAll(".tab").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll(".tab").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".panel").forEach(p => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.tab).classList.add("active");
    if (btn.dataset.tab === "games") document.getElementById("game-area").innerHTML = "";
  };
});

async function loadMatches() {
  try {
    const r = await fetch("miniapp_matches.json?" + Date.now());
    const data = await r.json();
    matches = data.matches || [];
    const days = [...new Set(matches.map(m => m.date || "bugün"))].sort();
    document.getElementById("day").innerHTML = days.map(d => `<option>${d}</option>`).join("");
    showMatches();
  } catch (e) {
    document.getElementById("match-list").innerHTML = "Veri yüklenemedi";
  }
}

function showMatches() {
  const day = document.getElementById("day").value;
  const q = (document.getElementById("search").value || "").toLowerCase();
  let list = matches.filter(m => (m.date || "bugün") === day);
  if (q) list = list.filter(m => (m.home + m.away).toLowerCase().includes(q));
  document.getElementById("match-list").innerHTML = list.map(m => `
    <div style="background:#1c1c1e;padding:10px;margin:6px 0;border-radius:10px">
      <b>${m.home} – ${m.away}</b><br>
      <small>${m.league} · ${m.kickoff} · ${m.score} (%${m.pct})</small>
    </div>
  `).join("") || "Maç yok";
}

document.getElementById("day").onchange = showMatches;
document.getElementById("search").oninput = showMatches;
loadMatches();

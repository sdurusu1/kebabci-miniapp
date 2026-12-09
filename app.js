let matches=[];
async function load(){
  document.getElementById("list").innerHTML="Yükleniyor...";
  try{
    const r=await fetch("miniapp_matches.json?"+Date.now());
    matches=(await r.json()).matches||[];
    const days=[...new Set(matches.map(m=>m.date||"bugün"))].sort();
    const leagues=[...new Set(matches.map(m=>m.league).filter(Boolean))].sort();
    document.getElementById("day").innerHTML=days.map(d=>`<option>${d}</option>`).join("");
    document.getElementById("league").innerHTML=`<option value="">Tüm Ligler</option>`+leagues.map(l=>`<option>${l}</option>`).join("");
    show();
  }catch{document.getElementById("list").innerHTML="Veri yüklenemedi";}
}
function show(){
  const day=document.getElementById("day").value;
  const lg=document.getElementById("league").value;
  const q=(document.getElementById("search").value||"").toLowerCase();
  let list=matches.filter(m=>(m.date||"bugün")===day);
  if(lg) list=list.filter(m=>m.league===lg);
  if(q) list=list.filter(m=>((m.home||"")+(m.away||"")).toLowerCase().includes(q));
  document.getElementById("count").textContent=list.length+" maç";
  const box=document.getElementById("list");
  if(!list.length){box.innerHTML="<p class='small'>Maç yok</p>";return;}
  window._list=list;
  box.innerHTML=list.map((m,i)=>{
    const p=m.pct||0;
    const cls=p>=65?"high":p>=55?"mid":"low";
    return `<div class="card" onclick="openM(${i})">
      <b>${m.home} – ${m.away}</b><br>
      <span class="small">${m.league||""} · ${m.kickoff||""}</span><br>
      <span class="${cls}" style="font-weight:700">${m.score||"-"}</span>
      <span class="small"> (%${p})</span>
    </div>`;
  }).join("");
}
function openM(i){
  const m=(window._list||[])[i]; if(!m)return;
  const p=m.pct||0;
  const cls=p>=65?"high":p>=55?"mid":"low";
  document.getElementById("panel").innerHTML=`
    <h3>${m.home} – ${m.away}</h3>
    <p class="small">${m.league||""} · ${m.kickoff||""}</p>
    <p style="font-size:22px"><b class="${cls}">${m.score||"-"}</b> (%${p})</p>
    ${m.xg_home?`<p class="small">xG: ${m.xg_home} - ${m.xg_away||"?"}</p>`:""}
    ${m.form_home?`<p class="small">Form Ev: ${m.form_home}<br>Form Dep: ${m.form_away||"?"}</p>`:""}
    ${m.iy?`<p class="small">İY Skor: ${m.iy} · ${m.iy_ms||""}</p>`:""}
    <p class="small"><b>Neden bu skor?</b><br>
    • Güven: %${p}<br>
    • ${p>=65?"Model net kenar görüyor":p>=55?"Orta seviye belirsizlik":"Yüksek sürpriz riski"}<br>
    • Form ve xG farkı etkili<br>
    • H2H ve sakatlık durumu dikkate alındı
    </p>
    ${oddsHtml(m)}
    <button onclick="closeM()">Kapat</button>`;
  document.getElementById("modal").classList.add("show");
}
function closeM(){document.getElementById("modal").classList.remove("show");}
document.getElementById("day").onchange=show;
document.getElementById("league").onchange=show;
document.getElementById("search").oninput=show;
load();

function oddsHtml(m){
  const o = m.odds || {};
  if(!Object.keys(o).length) return "";
  let s = "<p class='small'><b>Oranlar</b><br>";
  if(o["1"]) s += "MS1: "+o["1"]+" · ";
  if(o["X"]) s += "X: "+o["X"]+" · ";
  if(o["2"]) s += "MS2: "+o["2"]+"<br>";
  if(o.over25) s += "2.5Ü: "+o.over25+" · ";
  if(o.btts_yes) s += "KG: "+o.btts_yes;
  return s + "</p>";
}

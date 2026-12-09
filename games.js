function startGame(type) {
  const area = document.getElementById("game-area");
  area.innerHTML = "";
  area.style.position = "fixed";
  area.style.inset = "0";
  area.style.background = "#000";
  area.style.zIndex = "100";
  area.style.display = "flex";
  area.style.flexDirection = "column";

  const back = document.createElement("button");
  back.textContent = "← Geri";
  back.style.cssText = "margin:10px;padding:8px 14px;background:#333;color:#fff;border:none;border-radius:8px;align-self:flex-start";
  back.onclick = () => { area.innerHTML = ""; area.style = ""; };
  area.appendChild(back);

  const canvas = document.createElement("canvas");
  canvas.id = "gc";
  canvas.style.flex = "1";
  canvas.style.width = "100%";
  area.appendChild(canvas);

  if (type === "keeper") runKeeper(canvas);
  else if (type === "shoot") runShoot(canvas);
  else if (type === "tower") runTower(canvas);
  else if (type === "offside") runOffside(canvas);
  else if (type === "pass") runPass(canvas);
  else if (type === "demolish") runDemolish(canvas);
}

function runKeeper(canvas) {
  const ctx = canvas.getContext("2d");
  function resize() { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; }
  resize();
  let kx = canvas.width / 2;
  let balls = [];
  let score = 0;
  let lives = 3;
  let alive = true;

  canvas.addEventListener("touchmove", e => {
    e.preventDefault();
    const r = canvas.getBoundingClientRect();
    kx = e.touches[0].clientX - r.left;
  }, {passive:false});

  function spawn() {
    if (!alive) return;
    balls.push({x: 50 + Math.random()*(canvas.width-100), y:-20, vy: 3+Math.random()*2});
    setTimeout(spawn, 650);
  }
  spawn();

  function frame() {
    if (!alive) return;
    ctx.fillStyle = "#0a1628";
    ctx.fillRect(0,0,canvas.width,canvas.height);
    // goal area
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 3;
    ctx.strokeRect(40, canvas.height*0.55, canvas.width-80, canvas.height*0.35);
    // keeper
    ctx.fillStyle = "#2d6a4f";
    ctx.fillRect(kx-40, canvas.height-70, 80, 50);
    ctx.fillStyle = "#fff";
    ctx.font = "14px system-ui";
    ctx.fillText("GK", kx-10, canvas.height-40);
    balls.forEach((b,i) => {
      b.y += b.vy;
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.arc(b.x,b.y,13,0,Math.PI*2); ctx.fill();
      if (b.y > canvas.height-85 && Math.abs(b.x-kx)<50) {
        score += 10; balls.splice(i,1);
      } else if (b.y > canvas.height) {
        lives--; balls.splice(i,1);
        if (lives<=0) { alive=false; endScreen("Skor: "+score); }
      }
    });
    ctx.fillStyle = "#fff";
    ctx.font = "18px system-ui";
    ctx.fillText("Skor: "+score, 15, 35);
    ctx.fillText("Can: "+"❤️".repeat(lives), canvas.width-100, 35);
    requestAnimationFrame(frame);
  }
  function endScreen(txt) {
    ctx.fillStyle = "rgba(0,0,0,.75)";
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle = "#ff453a";
    ctx.font = "bold 32px system-ui";
    ctx.fillText("Bitti", canvas.width/2-40, canvas.height/2-20);
    ctx.fillStyle = "#fff";
    ctx.font = "22px system-ui";
    ctx.fillText(txt, canvas.width/2-50, canvas.height/2+20);
  }
  frame();
}

function runShoot(canvas) {
  const ctx = canvas.getContext("2d");
  function resize(){ canvas.width=canvas.offsetWidth; canvas.height=canvas.offsetHeight; }
  resize();
  let score=0, shots=6, power=0, charging=false, ball=null;
  let kx = canvas.width/2, kdir=1;

  canvas.addEventListener("touchstart", e=>{e.preventDefault(); if(shots>0 && !ball) charging=true;});
  canvas.addEventListener("touchend", e=>{
    e.preventDefault();
    if(!charging) return;
    charging=false; shots--;
    ball = {x:canvas.width/2, y:canvas.height-100, progress:0, pwr:power};
    power=0;
  });

  function frame(){
    ctx.fillStyle="#0a1628";
    ctx.fillRect(0,0,canvas.width,canvas.height);
    // goal
    ctx.strokeStyle="#fff"; ctx.lineWidth=4;
    ctx.strokeRect(canvas.width/2-90, 80, 180, 120);
    ctx.fillStyle="rgba(255,255,255,.08)";
    ctx.fillRect(canvas.width/2-90, 80, 180, 120);
    // keeper
    kx += kdir*2;
    if(kx<canvas.width/2-75 || kx>canvas.width/2+75) kdir*=-1;
    ctx.fillStyle="#e63946";
    ctx.fillRect(kx-25, 100, 50, 60);
    // ball
    if(ball){
      ball.progress += 0.018 + ball.pwr/5000;
      const t=Math.min(1, ball.progress);
      const x = ball.x + (canvas.width/2 + (Math.random()-0.5)*60 - ball.x)*t;
      const y = ball.y + (110 - ball.y)*t - Math.sin(t*Math.PI)*50;
      ctx.fillStyle="#fff";
      ctx.beginPath(); ctx.arc(x,y,12,0,Math.PI*2); ctx.fill();
      if(t>=1){
        if(Math.abs(x-kx)>30) score += 10+Math.floor(ball.pwr/10);
        ball=null;
        if(shots<=0) setTimeout(()=>end("Skor: "+score),300);
      }
    }
    if(charging) power=Math.min(100,power+1.5);
    ctx.fillStyle = power>70?"#ff453a":"#ffd60a";
    ctx.fillRect(40, canvas.height-50, power*2.5, 16);
    ctx.strokeStyle="#fff"; ctx.strokeRect(40, canvas.height-50, 250, 16);
    ctx.fillStyle="#fff"; ctx.font="17px system-ui";
    ctx.fillText("Skor: "+score, 15, 32);
    ctx.fillText("Şut: "+shots, canvas.width-70, 32);
    requestAnimationFrame(frame);
  }
  function end(txt){
    ctx.fillStyle="rgba(0,0,0,.8)";
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle="#30d158"; ctx.font="bold 30px system-ui";
    ctx.fillText("Bitti", canvas.width/2-40, canvas.height/2);
    ctx.fillStyle="#fff"; ctx.font="20px system-ui";
    ctx.fillText(txt, canvas.width/2-45, canvas.height/2+40);
  }
  frame();
}

function runTower(canvas) {
  const ctx = canvas.getContext("2d");
  function resize(){ canvas.width=canvas.offsetWidth; canvas.height=canvas.offsetHeight; }
  resize();
  let blocks=[{x:canvas.width/2-55, w:110, y:canvas.height-50}];
  let cur={x:30, w:110, dir:1, spd:2.4};
  let score=0;

  canvas.addEventListener("touchstart", ()=>{
    const last=blocks[blocks.length-1];
    const left=Math.max(cur.x, last.x);
    const right=Math.min(cur.x+cur.w, last.x+last.w);
    const ov=right-left;
    if(ov>20){
      score+=10;
      cur.w=ov; cur.x=left;
      blocks.push({x:cur.x, w:cur.w, y:last.y-34});
      cur.spd+=0.18; cur.x=15; cur.dir=1;
    } else {
      end("Skor: "+score);
    }
  });

  function frame(){
    ctx.fillStyle="#0a1628";
    ctx.fillRect(0,0,canvas.width,canvas.height);
    blocks.forEach((b,i)=>{
      ctx.fillStyle = i===blocks.length-1 ? "#40916c" : "#1b4332";
      ctx.fillRect(b.x, b.y, b.w, 30);
      ctx.strokeStyle="#fff"; ctx.strokeRect(b.x, b.y, b.w, 30);
    });
    cur.x += cur.dir*cur.spd;
    if(cur.x<=0 || cur.x+cur.w>=canvas.width) cur.dir*=-1;
    ctx.fillStyle="#52b788";
    ctx.fillRect(cur.x, blocks[blocks.length-1].y-34, cur.w, 30);
    ctx.strokeStyle="#fff"; ctx.strokeRect(cur.x, blocks[blocks.length-1].y-34, cur.w, 30);
    ctx.fillStyle="#fff"; ctx.font="17px system-ui";
    ctx.fillText("Skor: "+score, 15, 32);
    requestAnimationFrame(frame);
  }
  function end(txt){
    ctx.fillStyle="rgba(0,0,0,.8)";
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle="#ff453a"; ctx.font="bold 30px system-ui";
    ctx.fillText("Yıkıldı", canvas.width/2-50, canvas.height/2);
    ctx.fillStyle="#fff"; ctx.font="20px system-ui";
    ctx.fillText(txt, canvas.width/2-45, canvas.height/2+40);
  }
  frame();
}

function runOffside(canvas) {
  const ctx = canvas.getContext("2d");
  function resize(){ canvas.width=canvas.offsetWidth; canvas.height=canvas.offsetHeight; }
  resize();
  let lineY = canvas.height * 0.6;
  let players = [];
  let score = 0;
  let running = true;
  for(let i=0;i<5;i++) players.push({x:60+i*50, y:canvas.height*0.4 + Math.random()*80, off:false});

  canvas.addEventListener("touchmove", e=>{
    e.preventDefault();
    const r = canvas.getBoundingClientRect();
    lineY = e.touches[0].clientY - r.top;
  }, {passive:false});

  canvas.addEventListener("touchend", ()=>{
    players.forEach(p=>{
      if(p.y > lineY && !p.off){ score+=15; p.off=true; }
    });
    if(players.every(p=>p.off)) { running=false; end("Skor: "+score); }
  });

  function frame(){
    if(!running) return;
    ctx.fillStyle="#0a1628"; ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.strokeStyle="#ffd60a"; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(30,lineY); ctx.lineTo(canvas.width-30,lineY); ctx.stroke();
    players.forEach(p=>{
      ctx.fillStyle = p.off ? "#555" : "#30d158";
      ctx.beginPath(); ctx.arc(p.x, p.y, 16, 0, Math.PI*2); ctx.fill();
    });
    ctx.fillStyle="#fff"; ctx.font="17px system-ui";
    ctx.fillText("Skor: "+score, 15, 32);
    ctx.fillText("Ofsayt çizgisini ayarla", 15, canvas.height-20);
    requestAnimationFrame(frame);
  }
  function end(t){
    ctx.fillStyle="rgba(0,0,0,.8)"; ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle="#30d158"; ctx.font="bold 28px system-ui";
    ctx.fillText("Tamam", canvas.width/2-40, canvas.height/2);
    ctx.fillStyle="#fff"; ctx.font="20px system-ui";
    ctx.fillText(t, canvas.width/2-45, canvas.height/2+40);
  }
  frame();
}

function runPass(canvas) {
  const ctx = canvas.getContext("2d");
  function resize(){ canvas.width=canvas.offsetWidth; canvas.height=canvas.offsetHeight; }
  resize();
  let score=0, attempts=5;
  let ball = {x:canvas.width/2, y:canvas.height-80};
  let target = {x:canvas.width/2, y:120};

  canvas.addEventListener("touchstart", e=>{
    e.preventDefault();
    const r = canvas.getBoundingClientRect();
    const tx = e.touches[0].clientX - r.left;
    const ty = e.touches[0].clientY - r.top;
    const dist = Math.hypot(tx-target.x, ty-target.y);
    if(dist < 40) score += 20;
    attempts--;
    target.x = 60 + Math.random()*(canvas.width-120);
    target.y = 80 + Math.random()*150;
    if(attempts<=0) end("Skor: "+score);
  });

  function frame(){
    ctx.fillStyle="#0a1628"; ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle="#ffd60a";
    ctx.beginPath(); ctx.arc(target.x, target.y, 22, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle="#fff";
    ctx.beginPath(); ctx.arc(ball.x, ball.y, 14, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle="#fff"; ctx.font="17px system-ui";
    ctx.fillText("Skor: "+score+"  Kalan: "+attempts, 15, 32);
    requestAnimationFrame(frame);
  }
  function end(t){
    ctx.fillStyle="rgba(0,0,0,.8)"; ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle="#30d158"; ctx.font="bold 28px system-ui";
    ctx.fillText("Bitti", canvas.width/2-35, canvas.height/2);
    ctx.fillStyle="#fff"; ctx.font="20px system-ui";
    ctx.fillText(t, canvas.width/2-45, canvas.height/2+40);
  }
  frame();
}

function runDemolish(canvas) {
  const ctx = canvas.getContext("2d");
  function resize(){ canvas.width=canvas.offsetWidth; canvas.height=canvas.offsetHeight; }
  resize();
  let score=0, hits=8;
  let blocks = [];
  for(let i=0;i<6;i++) blocks.push({x:40+i*50, y:100+Math.random()*200, hp:2});

  canvas.addEventListener("touchstart", e=>{
    e.preventDefault();
    const r = canvas.getBoundingClientRect();
    const x = e.touches[0].clientX - r.left;
    const y = e.touches[0].clientY - r.top;
    blocks.forEach(b=>{
      if(Math.hypot(x-b.x, y-b.y)<30 && b.hp>0){ b.hp--; score+=10; if(b.hp<=0) score+=15; }
    });
    hits--;
    if(hits<=0 || blocks.every(b=>b.hp<=0)) end("Skor: "+score);
  });

  function frame(){
    ctx.fillStyle="#0a1628"; ctx.fillRect(0,0,canvas.width,canvas.height);
    blocks.forEach(b=>{
      if(b.hp<=0) return;
      ctx.fillStyle = b.hp===2 ? "#e63946" : "#ff9f1c";
      ctx.fillRect(b.x-20, b.y-20, 40, 40);
    });
    ctx.fillStyle="#fff"; ctx.font="17px system-ui";
    ctx.fillText("Skor: "+score+"  Vuruş: "+hits, 15, 32);
    requestAnimationFrame(frame);
  }
  function end(t){
    ctx.fillStyle="rgba(0,0,0,.8)"; ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle="#ff453a"; ctx.font="bold 28px system-ui";
    ctx.fillText("Bitti", canvas.width/2-35, canvas.height/2);
    ctx.fillStyle="#fff"; ctx.font="20px system-ui";
    ctx.fillText(t, canvas.width/2-45, canvas.height/2+40);
  }
  frame();
}

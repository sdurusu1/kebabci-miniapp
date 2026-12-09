function startGame(type) {
  const area = document.getElementById("game-area");
  area.innerHTML = `<div style="text-align:center;margin-bottom:8px"><button onclick="document.getElementById('game-area').innerHTML=''">← Geri</button></div>`;
  if (type === "keeper") startKeeper(area);
  else if (type === "shoot") startShoot(area);
  else if (type === "tower") startTower(area);
}

function startKeeper(container) {
  container.innerHTML += `<canvas id="c" height="480"></canvas>`;
  const canvas = document.getElementById("c");
  const ctx = canvas.getContext("2d");
  canvas.width = canvas.offsetWidth || 360;
  let kx = canvas.width / 2;
  let balls = [];
  let score = 0;
  let lives = 3;
  let running = true;

  function spawn() {
    if (!running) return;
    balls.push({
      x: 40 + Math.random() * (canvas.width - 80),
      y: -20,
      vy: 2.5 + Math.random() * 2.5,
      r: 14
    });
    setTimeout(spawn, 700 - Math.min(score * 10, 300));
  }
  spawn();

  canvas.addEventListener("touchmove", e => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    kx = e.touches[0].clientX - rect.left;
  }, {passive:false});

  function draw() {
    if (!running) return;
    ctx.fillStyle = "#0d1b2a";
    ctx.fillRect(0,0,canvas.width,canvas.height);
    // pitch lines
    ctx.strokeStyle = "#1b4332";
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 40, canvas.width-40, canvas.height-80);
    // keeper
    ctx.fillStyle = "#2d6a4f";
    ctx.fillRect(kx-35, canvas.height-55, 70, 40);
    ctx.fillStyle = "#fff";
    ctx.font = "12px system-ui";
    ctx.fillText("GK", kx-8, canvas.height-30);
    // balls
    balls.forEach((b,i) => {
      b.y += b.vy;
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI*2);
      ctx.fill();
      ctx.strokeStyle = "#000";
      ctx.stroke();
      if (b.y > canvas.height-70 && Math.abs(b.x - kx) < 45) {
        score += 10;
        balls.splice(i,1);
      } else if (b.y > canvas.height) {
        lives--;
        balls.splice(i,1);
        if (lives <= 0) {
          running = false;
          ctx.fillStyle = "rgba(0,0,0,.7)";
          ctx.fillRect(0,0,canvas.width,canvas.height);
          ctx.fillStyle = "#ff453a";
          ctx.font = "bold 28px system-ui";
          ctx.fillText("Oyun Bitti", canvas.width/2-70, 220);
          ctx.fillStyle = "#fff";
          ctx.font = "20px system-ui";
          ctx.fillText("Skor: " + score, canvas.width/2-40, 260);
        }
      }
    });
    ctx.fillStyle = "#fff";
    ctx.font = "16px system-ui";
    ctx.fillText("Skor: " + score, 15, 28);
    ctx.fillText("Can: " + "❤️".repeat(lives), canvas.width-90, 28);
    requestAnimationFrame(draw);
  }
  draw();
}

function startShoot(container) {
  container.innerHTML += `<canvas id="c" height="500"></canvas><p style="text-align:center;font-size:13px;color:#aaa">Basılı tut güç biriktir, bırak şut çek. Kaleci hareket ediyor!</p>`;
  const canvas = document.getElementById("c");
  const ctx = canvas.getContext("2d");
  canvas.width = canvas.offsetWidth || 360;
  let score = 0;
  let shots = 8;
  let power = 0;
  let charging = false;
  let ball = null;
  let keeperX = canvas.width / 2;
  let keeperDir = 1;

  canvas.addEventListener("touchstart", e => { e.preventDefault(); if (shots > 0 && !ball) charging = true; });
  canvas.addEventListener("touchend", e => {
    e.preventDefault();
    if (!charging || ball) return;
    charging = false;
    shots--;
    const targetX = canvas.width / 2 + (Math.random() - 0.5) * 100;
    ball = {
      x: canvas.width / 2,
      y: canvas.height - 80,
      tx: targetX,
      ty: 120,
      progress: 0,
      power: power
    };
    power = 0;
  });

  function draw() {
    ctx.fillStyle = "#0d1b2a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // pitch
    ctx.fillStyle = "#1b4332";
    ctx.fillRect(30, 100, canvas.width - 60, canvas.height - 160);
    // goal
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 5;
    ctx.strokeRect(canvas.width/2 - 80, 70, 160, 110);
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fillRect(canvas.width/2 - 80, 70, 160, 110);
    // keeper
    keeperX += keeperDir * 1.8;
    if (keeperX < canvas.width/2 - 70 || keeperX > canvas.width/2 + 70) keeperDir *= -1;
    ctx.fillStyle = "#e63946";
    ctx.fillRect(keeperX - 22, 95, 44, 55);
    ctx.fillStyle = "#fff";
    ctx.font = "11px system-ui";
    ctx.fillText("GK", keeperX - 8, 125);
    // ball in flight
    if (ball) {
      ball.progress += 0.025 + ball.power / 4000;
      const t = Math.min(1, ball.progress);
      const x = ball.x + (ball.tx - ball.x) * t;
      const y = ball.y + (ball.ty - ball.y) * t - Math.sin(t * Math.PI) * 40;
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(x, y, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#000";
      ctx.stroke();
      if (t >= 1) {
        const hit = Math.abs(x - keeperX) > 28 && Math.abs(x - canvas.width/2) < 75;
        if (hit) score += 15 + Math.floor(ball.power / 8);
        ball = null;
        if (shots <= 0) {
          setTimeout(() => {
            ctx.fillStyle = "rgba(0,0,0,.8)";
            ctx.fillRect(0,0,canvas.width,canvas.height);
            ctx.fillStyle = "#30d158";
            ctx.font = "bold 26px system-ui";
            ctx.fillText("Maç Bitti", canvas.width/2 - 60, 230);
            ctx.fillStyle = "#fff";
            ctx.font = "20px system-ui";
            ctx.fillText("Skor: " + score, canvas.width/2 - 40, 270);
          }, 400);
        }
      }
    }
    // power bar
    if (charging) power = Math.min(100, power + 1.6);
    ctx.fillStyle = power > 75 ? "#ff453a" : "#ffd60a";
    ctx.fillRect(40, canvas.height - 45, power * 2.6, 18);
    ctx.strokeStyle = "#fff";
    ctx.strokeRect(40, canvas.height - 45, 260, 18);
    ctx.fillStyle = "#fff";
    ctx.font = "15px system-ui";
    ctx.fillText("Skor: " + score, 12, 26);
    ctx.fillText("Şut: " + shots, canvas.width - 65, 26);
    requestAnimationFrame(draw);
  }
  draw();
}

function startTower(container) {
  container.innerHTML += `<canvas id="c" height="520"></canvas>`;
  const canvas = document.getElementById("c");
  const ctx = canvas.getContext("2d");
  canvas.width = canvas.offsetWidth || 360;
  let blocks = [{x: canvas.width/2-50, w:100, y:canvas.height-40}];
  let cur = {x:30, w:100, dir:1, speed:2.2};
  let score = 0;
  let perfect = 0;

  canvas.addEventListener("touchstart", () => {
    const last = blocks[blocks.length-1];
    const left = Math.max(cur.x, last.x);
    const right = Math.min(cur.x+cur.w, last.x+last.w);
    const overlap = right - left;
    if (overlap > 15) {
      const isPerfect = Math.abs(overlap - cur.w) < 8;
      if (isPerfect) { perfect++; score += 15; } else score += 10;
      cur.w = overlap;
      cur.x = left;
      blocks.push({x:cur.x, w:cur.w, y:last.y-32});
      cur.speed += 0.15;
      cur.x = 20;
      cur.dir = 1;
    } else {
      ctx.fillStyle = "rgba(0,0,0,.8)";
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.fillStyle = "#ff453a";
      ctx.font = "bold 28px system-ui";
      ctx.fillText("Yıkıldı!", canvas.width/2-55, 230);
      ctx.fillStyle = "#fff";
      ctx.font = "20px system-ui";
      ctx.fillText("Skor: " + score, canvas.width/2-40, 270);
    }
  });

  function draw() {
    ctx.fillStyle = "#0d1b2a";
    ctx.fillRect(0,0,canvas.width,canvas.height);
    blocks.forEach((b,i) => {
      ctx.fillStyle = i === blocks.length-1 ? "#40916c" : "#1b4332";
      ctx.fillRect(b.x, b.y, b.w, 28);
      ctx.strokeStyle = "#fff";
      ctx.strokeRect(b.x, b.y, b.w, 28);
    });
    cur.x += cur.dir * cur.speed;
    if (cur.x <= 0 || cur.x + cur.w >= canvas.width) cur.dir *= -1;
    ctx.fillStyle = "#52b788";
    ctx.fillRect(cur.x, blocks[blocks.length-1].y-32, cur.w, 28);
    ctx.strokeStyle = "#fff";
    ctx.strokeRect(cur.x, blocks[blocks.length-1].y-32, cur.w, 28);
    ctx.fillStyle = "#fff";
    ctx.font = "16px system-ui";
    ctx.fillText("Skor: " + score + "  Mükemmel: " + perfect, 12, 28);
    requestAnimationFrame(draw);
  }
  draw();
}

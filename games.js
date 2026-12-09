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
  container.innerHTML += `<canvas id="c" height="480"></canvas>`;
  const canvas = document.getElementById("c");
  const ctx = canvas.getContext("2d");
  canvas.width = canvas.offsetWidth || 360;
  let score = 0;
  let power = 0;
  let charging = false;
  let shots = 5;

  canvas.addEventListener("touchstart", () => { if (shots > 0) charging = true; });
  canvas.addEventListener("touchend", () => {
    if (!charging) return;
    charging = false;
    const success = power > 55 && power < 90;
    if (success) score += 20 + Math.floor(power/5);
    shots--;
    power = 0;
    if (shots <= 0) {
      setTimeout(() => {
        ctx.fillStyle = "rgba(0,0,0,.75)";
        ctx.fillRect(0,0,canvas.width,canvas.height);
        ctx.fillStyle = "#30d158";
        ctx.font = "bold 26px system-ui";
        ctx.fillText("Bitti!", canvas.width/2-40, 220);
        ctx.fillStyle = "#fff";
        ctx.font = "20px system-ui";
        ctx.fillText("Toplam: " + score, canvas.width/2-50, 260);
      }, 300);
    }
  });

  function draw() {
    ctx.fillStyle = "#0d1b2a";
    ctx.fillRect(0,0,canvas.width,canvas.height);
    // goal
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 4;
    ctx.strokeRect(canvas.width/2-70, 90, 140, 100);
    ctx.fillStyle = "rgba(255,255,255,.1)";
    ctx.fillRect(canvas.width/2-70, 90, 140, 100);
    // power
    if (charging) power = Math.min(100, power + 1.8);
    ctx.fillStyle = power > 80 ? "#ff453a" : "#ffd60a";
    ctx.fillRect(30, canvas.height-50, power*2.8, 22);
    ctx.strokeStyle = "#fff";
    ctx.strokeRect(30, canvas.height-50, 280, 22);
    ctx.fillStyle = "#fff";
    ctx.font = "16px system-ui";
    ctx.fillText("Skor: " + score, 15, 30);
    ctx.fillText("Şut: " + shots, canvas.width-70, 30);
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

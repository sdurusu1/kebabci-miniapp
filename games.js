function startGame(type) {
  const area = document.getElementById("game-area");
  area.innerHTML = "";
  if (type === "keeper") startKeeper(area);
  else if (type === "shoot") startShoot(area);
  else if (type === "tower") startTower(area);
}

function startKeeper(container) {
  container.innerHTML = `<canvas id="gameCanvas" height="400"></canvas><p style="text-align:center">Parmağını kaydır, kaleciyi hareket ettir!</p>`;
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  canvas.width = canvas.offsetWidth;
  let keeperX = canvas.width / 2;
  let balls = [];
  let score = 0;
  let running = true;

  function spawn() {
    if (!running) return;
    balls.push({ x: Math.random() * canvas.width, y: 0, speed: 3 + Math.random() * 3 });
    setTimeout(spawn, 800);
  }
  spawn();

  canvas.addEventListener("touchmove", e => {
    e.preventDefault();
    const t = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    keeperX = t.clientX - rect.left;
  }, { passive: false });

  function loop() {
    if (!running) return;
    ctx.fillStyle = "#0a0a0a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // keeper
    ctx.fillStyle = "#30d158";
    ctx.fillRect(keeperX - 30, canvas.height - 40, 60, 30);
    // balls
    balls.forEach((b, i) => {
      b.y += b.speed;
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(b.x, b.y, 12, 0, Math.PI * 2);
      ctx.fill();
      if (b.y > canvas.height - 50 && Math.abs(b.x - keeperX) < 40) {
        score++;
        balls.splice(i, 1);
      } else if (b.y > canvas.height) {
        running = false;
        ctx.fillStyle = "#ff453a";
        ctx.font = "24px system-ui";
        ctx.fillText("Oyun Bitti! Skor: " + score, 40, 200);
      }
    });
    ctx.fillStyle = "#fff";
    ctx.font = "18px system-ui";
    ctx.fillText("Skor: " + score, 10, 30);
    requestAnimationFrame(loop);
  }
  loop();
}

function startShoot(container) {
  container.innerHTML = `<canvas id="gameCanvas" height="400"></canvas><p style="text-align:center">Ekrana dokun, şut çek!</p>`;
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  canvas.width = canvas.offsetWidth;
  let score = 0;
  let angle = 0;
  let power = 0;
  let shooting = false;

  canvas.addEventListener("touchstart", () => { power = 0; shooting = true; });
  canvas.addEventListener("touchend", () => {
    if (!shooting) return;
    shooting = false;
    // simple hit check
    if (power > 40 && Math.abs(angle) < 30) score++;
    power = 0;
  });

  function loop() {
    ctx.fillStyle = "#0a0a0a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // goal
    ctx.strokeStyle = "#fff";
    ctx.strokeRect(canvas.width/2 - 60, 80, 120, 80);
    // power bar
    if (shooting) power = Math.min(100, power + 2);
    ctx.fillStyle = "#ffd60a";
    ctx.fillRect(20, canvas.height - 40, power * 2, 20);
    ctx.fillStyle = "#fff";
    ctx.font = "18px system-ui";
    ctx.fillText("Skor: " + score, 10, 30);
    ctx.fillText("Güç: " + power, 10, canvas.height - 50);
    requestAnimationFrame(loop);
  }
  loop();
}

function startTower(container) {
  container.innerHTML = `<canvas id="gameCanvas" height="500"></canvas><p style="text-align:center">Dokunarak kat bırak!</p>`;
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  canvas.width = canvas.offsetWidth;
  let blocks = [{ x: canvas.width/2 - 40, w: 80, y: canvas.height - 30 }];
  let current = { x: 50, w: 80, dir: 1 };
  let score = 0;
  let speed = 2;

  canvas.addEventListener("touchstart", () => {
    const last = blocks[blocks.length - 1];
    const overlap = Math.min(current.x + current.w, last.x + last.w) - Math.max(current.x, last.x);
    if (overlap > 10) {
      current.w = overlap;
      current.x = Math.max(current.x, last.x);
      blocks.push({ ...current, y: last.y - 30 });
      score++;
      speed += 0.2;
      current.x = 20;
      current.dir = 1;
    } else {
      ctx.fillStyle = "#ff453a";
      ctx.font = "24px system-ui";
      ctx.fillText("Yıkıldı! Skor: " + score, 40, 200);
      return;
    }
  });

  function loop() {
    ctx.fillStyle = "#0a0a0a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    blocks.forEach(b => {
      ctx.fillStyle = "#0a84ff";
      ctx.fillRect(b.x, b.y, b.w, 25);
    });
    current.x += current.dir * speed;
    if (current.x < 0 || current.x + current.w > canvas.width) current.dir *= -1;
    ctx.fillStyle = "#30d158";
    ctx.fillRect(current.x, blocks[blocks.length-1].y - 30, current.w, 25);
    ctx.fillStyle = "#fff";
    ctx.font = "18px system-ui";
    ctx.fillText("Skor: " + score, 10, 30);
    requestAnimationFrame(loop);
  }
  loop();
}

const canvas = document.getElementById("battleCanvas");
const ctx = canvas.getContext("2d");

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resize);
resize();

const xwingImg = new Image();
xwingImg.src = "images/X-wingfighterright.png";

const tieImg = new Image();
tieImg.src = "images/Tiefighterleftfacing.png";

const deathStarImg = new Image();
deathStarImg.src = "images/Deathstarfullimage.png";

const millenniumFalconImg = new Image();
millenniumFalconImg.src = "images/Milleniumfalconleftfacing.png";

const tantiveImg = new Image();
tantiveImg.src = "images/TantiveIVLeft.png";

const lukeImg = new Image();
lukeImg.src = "images/LukeSkywalkersXwing.png";

const vaderImg = new Image();
vaderImg.src = "images/vadersTiefighterleftupside down.png";

const LUKE_ANGLE_OFFSET = 0;
const XWING_ANGLE_OFFSET = 0;
const VADER_ANGLE_OFFSET = Math.PI
const TIE_ANGLE_OFFSET = Math.PI;
const FALCON_ANGLE_OFFSET = Math.PI;
const TANTIVE_ANGLE_OFFSET = Math.PI;


const SHIPS_PER_TEAM = 5;
const LUKE_SIZE = 56;
const XWING_SIZE = 56;
const VADER_SIZE = 48;
const TIE_SIZE = 48;
const FALCON_SIZE = 90;
const TANTIVE_SIZE = 250;
const ships = [];
const lasers = [];
const particles = [];

const music = document.getElementById("theme-music");

function startMusic() {
  music?.play()?.catch(() => {});
}

document.addEventListener("click", startMusic, { once: true });
document.addEventListener("keydown", startMusic, { once: true });

const luke = {
  x: canvas.width * 0.2,
  y: canvas.height * 0.7,
  angle: 0,
  speed: 3.4,
  turnSpeed: 0.04,
  targetX: Math.random() * canvas.width,
  targetY: Math.random() * canvas.height,

  pickNewTarget() {
    const padding = 100;
    this.targetX = padding + Math.random() * (canvas.width - padding * 2);
    this.targetY = padding + Math.random() * (canvas.height - padding * 2);
  },

  update() {
    const dist = Math.hypot(this.targetX - this.x, this.targetY - this.y);
    if (dist < 100) {
      this.pickNewTarget();
    }

    const desiredAngle = Math.atan2(this.targetY - this.y, this.targetX - this.x);
    let diff = desiredAngle - this.angle;
    while (diff < -Math.PI) diff += Math.PI * 2;
    while (diff > Math.PI) diff -= Math.PI * 2;

    this.angle += Math.max(-this.turnSpeed, Math.min(this.turnSpeed, diff));

    this.x += Math.cos(this.angle) * this.speed;
    this.y += Math.sin(this.angle) * this.speed;

    // Wrap around screen edges
    if (this.x < -80) this.x = canvas.width + 60;
    if (this.x > canvas.width + 80) this.x = -60;
    if (this.y < -80) this.y = canvas.height + 60;
    if (this.y > canvas.height + 80) this.y = -60;
  },

  draw() {
    if (!lukeImg.complete || lukeImg.naturalWidth === 0) return;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle + LUKE_ANGLE_OFFSET);
    ctx.drawImage(lukeImg, -LUKE_SIZE / 2, -LUKE_SIZE / 2, LUKE_SIZE, LUKE_SIZE);
    ctx.restore();
  }
};

const vader = {
  x: canvas.width * 0.1,
  y: canvas.height * 0.7,
  angle: 0,
  speed: 3.1,      // Slightly slower than Luke so he stays right on his tail
  turnSpeed: 0.05,
  cooldown: 60,

  update() {
    // Handle screen-wrapping distance so Vader doesn't awkwardly turn around
    // when Luke wraps across the edge of the screen
    let dx = luke.x - this.x;
    let dy = luke.y - this.y;

    if (dx > canvas.width / 2) dx -= canvas.width;
    if (dx < -canvas.width / 2) dx += canvas.width;
    if (dy > canvas.height / 2) dy -= canvas.height;
    if (dy < -canvas.height / 2) dy += canvas.height;

    const desiredAngle = Math.atan2(dy, dx);
    let diff = desiredAngle - this.angle;
    while (diff < -Math.PI) diff += Math.PI * 2;
    while (diff > Math.PI) diff -= Math.PI * 2;

    this.angle += Math.max(-this.turnSpeed, Math.min(this.turnSpeed, diff));

    this.x += Math.cos(this.angle) * this.speed;
    this.y += Math.sin(this.angle) * this.speed;

    // Wrap around screen edges
    if (this.x < -80) this.x = canvas.width + 60;
    if (this.x > canvas.width + 80) this.x = -60;
    if (this.y < -80) this.y = canvas.height + 60;
    if (this.y > canvas.height + 80) this.y = -60;

    // Fire green lasers at Luke when lined up behind him
    const dist = Math.hypot(dx, dy);
    if (this.cooldown > 0) {
      this.cooldown--;
    } else if (Math.abs(diff) < 0.25 && dist < 450 && dist > 60) {
      lasers.push(new Laser(this.x, this.y, this.angle, "empire"));
      this.cooldown = 45 + Math.random() * 45;
    }
  },

  draw() {
    if (!vaderImg.complete || vaderImg.naturalWidth === 0) return;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle + VADER_ANGLE_OFFSET);
    ctx.drawImage(vaderImg, -VADER_SIZE / 2, -VADER_SIZE / 2, VADER_SIZE, VADER_SIZE);
    ctx.restore();
  }
};

const falcon = {
  x: canvas.width / 2,
  y: canvas.height / 2,
  angle: Math.PI,
  speed: 2.8,
  turnSpeed: 0.025,
  targetX: Math.random() * canvas.width,
  targetY: Math.random() * canvas.height,
  cooldown: 120,

  pickNewTarget() {
    const padding = 100;
    this.targetX = padding + Math.random() * (canvas.width - padding * 2);
    this.targetY = padding + Math.random() * (canvas.height - padding * 2);
  },

  update() {
    const dist = Math.hypot(this.targetX - this.x, this.targetY - this.y);

    if (dist < 120) {
      this.pickNewTarget();
    }

    const desiredAngle = Math.atan2(this.targetY - this.y, this.targetX - this.x);
    let diff = desiredAngle - this.angle;
    while (diff < -Math.PI) diff += Math.PI * 2;
    while (diff > Math.PI) diff -= Math.PI * 2;

    this.angle += Math.max(-this.turnSpeed, Math.min(this.turnSpeed, diff));

    this.x += Math.cos(this.angle) * this.speed;
    this.y += Math.sin(this.angle) * this.speed;

    // Wrap smoothly around screen edges
    if (this.x < -100) this.x = canvas.width + 80;
    if (this.x > canvas.width + 100) this.x = -80;
    if (this.y < -100) this.y = canvas.height + 80;
    if (this.y > canvas.height + 100) this.y = -80;

    // Occasionally shoot red laser at a nearby TIE fighter
    if (this.cooldown > 0) {
      this.cooldown--;
    } else {
      const enemies = ships.filter(s => s.team === "empire" && s.hp > 0);
      const target = enemies.find(e => Math.hypot(e.x - this.x, e.y - this.y) < 420);
      if (target) {
        const fireAngle = Math.atan2(target.y - this.y, target.x - this.x);
        lasers.push(new Laser(this.x, this.y, fireAngle, "rebel"));
        this.cooldown = 140 + Math.random() * 140;
      }
    }
  },

  draw() {
    if (!millenniumFalconImg.complete || millenniumFalconImg.naturalWidth === 0) return;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle + FALCON_ANGLE_OFFSET);
    ctx.drawImage(millenniumFalconImg, -FALCON_SIZE / 2, -FALCON_SIZE / 2, FALCON_SIZE, FALCON_SIZE);
    ctx.restore();
  }
};

const tantive = {
  x: -TANTIVE_SIZE,
  y: canvas.height * 0.3,
  angle: 0, // Travels left-to-right slowly; change to Math.PI for right-to-left
  speed: 0.9,
  cooldown: 160,

  update() {
    this.x += Math.cos(this.angle) * this.speed;
    this.y += Math.sin(this.angle) * this.speed;

    // Wrap around the screen when it flies off the edge
    if (this.x > canvas.width + TANTIVE_SIZE) {
      this.x = -TANTIVE_SIZE;
      this.y = 100 + Math.random() * (canvas.height - 200);
    }

    // Occasionally fire a red defensive laser at a TIE fighter
    if (this.cooldown > 0) {
      this.cooldown--;
    } else {
      const enemies = ships.filter(s => s.team === "empire" && s.hp > 0);
      const target = enemies.find(e => Math.hypot(e.x - this.x, e.y - this.y) < 520);
      if (target) {
        const fireAngle = Math.atan2(target.y - this.y, target.x - this.x);
        lasers.push(new Laser(this.x, this.y, fireAngle, "rebel"));
        this.cooldown = 180 + Math.random() * 180;
      }
    }
  },

draw() {
    if (!tantiveImg.complete || tantiveImg.naturalWidth === 0) return;

    const width = TANTIVE_SIZE;
    const aspectRatio = tantiveImg.naturalHeight / tantiveImg.naturalWidth;
    const height = width * aspectRatio;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle + TANTIVE_ANGLE_OFFSET);
    ctx.drawImage(tantiveImg, -width / 2, -height / 2, width, height);
    ctx.restore();
  }
};

function drawDeathStar() {
  if (!deathStarImg.complete || deathStarImg.naturalWidth === 0) return;
  const size = Math.min(canvas.width, canvas.height) * 0.45;
  const x = canvas.width - size * 0.72;
  const y = -size * 0.18;

  ctx.drawImage(deathStarImg, x, y, size, size);
}

class Ship {
  constructor(team) {
    this.team = team;
    this.reset();
  }

  reset() {
    this.x = this.team === "rebel" ? -60 : canvas.width + 60;
    this.y = Math.random() * canvas.height;
    this.angle = this.team === "rebel" ? 0 : Math.PI;
    this.speed = 2.2 + Math.random() * 1.2;
    this.turnSpeed = 0.045;
    this.hp = 3;
    this.cooldown = Math.random() * 40;
    this.target = null;
  }

  update() {
    // Pick a new enemy target if current one is destroyed
    if (!this.target || this.target.hp <= 0) {
      const enemies = ships.filter(s => s.team !== this.team && s.hp > 0);
      if (enemies.length > 0) {
        this.target = enemies[Math.floor(Math.random() * enemies.length)];
      }
    }

    if (this.target) {
      const desiredAngle = Math.atan2(this.target.y - this.y, this.target.x - this.x);
      let diff = desiredAngle - this.angle;
      while (diff < -Math.PI) diff += Math.PI * 2;
      while (diff > Math.PI) diff -= Math.PI * 2;
      this.angle += Math.max(-this.turnSpeed, Math.min(this.turnSpeed, diff));

      const dist = Math.hypot(this.target.x - this.x, this.target.y - this.y);
      if (this.cooldown <= 0 && Math.abs(diff) < 0.35 && dist < 500) {
        lasers.push(new Laser(this.x, this.y, this.angle, this.team));
        this.cooldown = 35 + Math.random() * 35;
      }
    }

    if (this.cooldown > 0) this.cooldown--;

    this.x += Math.cos(this.angle) * this.speed;
    this.y += Math.sin(this.angle) * this.speed;

    // Wrap smoothly around screen edges
    if (this.x < -80) this.x = canvas.width + 60;
    if (this.x > canvas.width + 80) this.x = -60;
    if (this.y < -80) this.y = canvas.height + 60;
    if (this.y > canvas.height + 80) this.y = -60;
  }

  draw() {
    const img = this.team === "rebel" ? xwingImg : tieImg;
    const offset = this.team === "rebel" ? XWING_ANGLE_OFFSET : TIE_ANGLE_OFFSET;
    const size = this.team === "rebel" ? XWING_SIZE : TIE_SIZE;

    if (!img.complete || img.naturalWidth === 0) return;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle + offset);
    ctx.drawImage(img, -size / 2, -size / 2, size, size);
    ctx.restore();
  }
}

// Laser class
class Laser {
  constructor(x, y, angle, team) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.team = team;
    this.speed = 9;
    this.life = 80;
  }

  update() {
    this.x += Math.cos(this.angle) * this.speed;
    this.y += Math.sin(this.angle) * this.speed;
    this.life--;
  }

  draw() {
    const color = this.team === "rebel" ? "#ff3131" : "#39ff14";
    ctx.save();
    ctx.strokeStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x - Math.cos(this.angle) * 18, this.y - Math.sin(this.angle) * 18);
    ctx.stroke();
    ctx.restore();
  }
}

function spawnExplosion(x, y) {
  for (let i = 0; i < 16; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1 + Math.random() * 4;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 25 + Math.random() * 20,
      color: Math.random() > 0.4 ? "#ff9900" : "#ff3131"
    });
  }
}

for (let i = 0; i < SHIPS_PER_TEAM; i++) {
  ships.push(new Ship("rebel"));
  ships.push(new Ship("empire"));
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawDeathStar();

  tantive.update();
  tantive.draw();

  falcon.update();
  falcon.draw();

  luke.update();
  luke.draw();

  vader.update();
  vader.draw();

  for (const ship of ships) {
    ship.update();
    ship.draw();
  }

  for (let i = lasers.length - 1; i >= 0; i--) {
    const l = lasers[i];
    l.update();
    l.draw();

    let hit = false;
    for (const ship of ships) {
      if (ship.team !== l.team && Math.hypot(ship.x - l.x, ship.y - l.y) < 22) {
        ship.hp--;
        hit = true;
        if (ship.hp <= 0) {
          spawnExplosion(ship.x, ship.y);
          ship.reset();
        }
        break;
      }
    }

    if (hit || l.life <= 0) lasers.splice(i, 1);
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.life--;
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.max(0, p.life / 45);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (p.life <= 0) particles.splice(i, 1);
  }

  requestAnimationFrame(animate);
}

animate();

const fs = require("fs-extra");
const path = require("path");
const os = require("os");
const { createCanvas, loadImage } = require("canvas");
const GIFEncoder = require("gifencoder");

const OWNER = "SAJU_ISLAM";
const OWNER_PIC = "https://i.imgur.com/PEnw8WS.jpeg";

const W = 720;
const H = 900;
const FRAMES = 48;
const DELAY = 90;

const NEON = ["#00ffad", "#00e5ff", "#a855ff", "#168cff"];

function box(ctx, x, y, w, h, color = "#00e5ff") {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 9);
  ctx.fillStyle = "rgba(2,12,17,0.91)";
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.shadowColor = color;
  ctx.shadowBlur = 12;
  ctx.stroke();
  ctx.restore();
}

function txt(ctx, str, x, y, size = 15, color = "#00e5ff", align = "left") {
  ctx.save();
  ctx.font = `bold ${size}px Arial`;
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 9;
  ctx.fillText(str, x, y);
  ctx.restore();
}

function line(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

function matrix(ctx, frame) {
  const chars = "01アイウエオ<>[]{}#$%∆ΞΨ";

  ctx.save();
  ctx.font = "13px monospace";

  for (let i = 0; i < 65; i++) {
    const x = (i * 43) % W;
    const y = (i * 89 + frame * (2 + i % 4)) % H;

    ctx.fillStyle = i % 3 === 0
      ? "rgba(0,255,173,.65)"
      : "rgba(0,229,255,.32)";

    ctx.fillText(
      chars[(i + frame) % chars.length],
      x,
      y
    );
  }
  ctx.restore();
}

function radar(ctx, x, y, radius, frame) {
  ctx.save();
  ctx.translate(x, y);

  for (let r = 1; r <= 3; r++) {
    ctx.beginPath();
    ctx.arc(0, 0, radius * r / 3, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(0,229,255,.5)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  line(ctx, -radius, 0, radius, 0, "#00e5ff", 1);
  line(ctx, 0, -radius, 0, radius, "#00e5ff", 1);

  ctx.rotate(frame * 0.14);
  const gradient = ctx.createLinearGradient(0, 0, radius, 0);
  gradient.addColorStop(0, "rgba(0,255,173,.65)");
  gradient.addColorStop(1, "rgba(0,255,173,0)");

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, radius, -0.5, 0.5);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function graph(ctx, x, y, w, h, frame) {
  ctx.save();
  ctx.strokeStyle = "rgba(0,229,255,.18)";
  ctx.lineWidth = 1;

  for (let i = 0; i <= 4; i++) {
    line(ctx, x, y + i * h / 4, x + w, y + i * h / 4, "#174a50", 1);
  }

  ctx.beginPath();
  for (let i = 0; i <= w; i += 5) {
    const py = y + h / 2 +
      Math.sin((i + frame * 5) * 0.08) * h * 0.28 +
      Math.sin((i + frame * 3) * 0.19) * 7;

    if (i === 0) ctx.moveTo(x + i, py);
    else ctx.lineTo(x + i, py);
  }

  ctx.strokeStyle = "#00ffad";
  ctx.shadowColor = "#00ffad";
  ctx.shadowBlur = 10;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function avatar(ctx, img, cx, cy, radius, frame) {
  const pulse = Math.sin(frame * 0.22) * 5;

  // Energy rings
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(
      cx, cy,
      radius + 12 + i * 11 + pulse,
      frame * (i % 2 ? -0.08 : 0.08),
      frame * (i % 2 ? -0.08 : 0.08) + Math.PI * 1.5
    );

    ctx.strokeStyle = NEON[i];
    ctx.lineWidth = 4;
    ctx.shadowColor = NEON[i];
    ctx.shadowBlur = 22;
    ctx.stroke();
    ctx.restore();
  }

  // Rotating photo
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(frame * 0.035);

  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.clip();

  ctx.fillStyle = "#071d20";
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);

  const scale = Math.max(
    radius * 2 / img.width,
    radius * 2 / img.height
  );

  ctx.drawImage(
    img,
    -img.width * scale / 2,
    -img.height * scale / 2,
    img.width * scale,
    img.height * scale
  );

  ctx.restore();

  // Scanning beam
  const scanY = cy - radius + (frame * 8) % (radius * 2);

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  const beam = ctx.createLinearGradient(
    cx, scanY - 12, cx, scanY + 12
  );
  beam.addColorStop(0, "rgba(0,255,173,0)");
  beam.addColorStop(.5, "rgba(0,255,173,.7)");
  beam.addColorStop(1, "rgba(0,255,173,0)");

  ctx.fillStyle = beam;
  ctx.fillRect(cx - radius, scanY - 12, radius * 2, 24);
  ctx.restore();
}

function rotatingName(ctx, cx, cy, frame) {
  const name = "✦ SAJU_ISLAM ✦";
  const radius = 165;
  const angle = frame * 0.055;

  ctx.save();

  for (let i = 0; i < name.length; i++) {
    const a = angle + i * Math.PI * 2 / name.length;
    const x = cx + Math.cos(a) * radius;
    const y = cy + Math.sin(a) * radius;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillStyle = i % 2 ? "#00e5ff" : "#00ffad";
    ctx.font = "bold 12px Arial";
    ctx.textAlign = "center";
    ctx.shadowColor = "#00ffad";
    ctx.shadowBlur = 12;
    ctx.fillText(name[i], 0, 0);
    ctx.restore();
  }

  ctx.restore();
}

function uptime(seconds) {
  const a = [
    Math.floor(seconds / 86400),
    Math.floor(seconds % 86400 / 3600),
    Math.floor(seconds % 3600 / 60),
    Math.floor(seconds % 60)
  ];

  return a.map(n => String(n).padStart(2, "0"));
}

function draw(ctx, img, frame, start, commands) {
  const pulse = Math.sin(frame * 0.2) * 0.5 + 0.5;
  const [d, h, m, s] = uptime(
    start + frame * DELAY / 1000
  );

  ctx.clearRect(0, 0, W, H);

  // DARK MATRIX BACKGROUND
  const bg = ctx.createRadialGradient(
    360, 410, 10, 360, 410, 650
  );
  bg.addColorStop(0, "#06342e");
  bg.addColorStop(.5, "#031a1b");
  bg.addColorStop(1, "#010509");

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  matrix(ctx, frame);

  // Main frame
  box(ctx, 15, 15, 690, 870, "#00ffad");

  // HEADER
  txt(ctx, "SAJU // CYBER COMMAND", 38, 62, 27, "#ffffff");
  txt(ctx, "ADVANCED HOLOGRAPHIC INTERFACE", 40, 87, 12);

  line(ctx, 35, 105, 685, 105, "#00ffad");

  // Top status
  box(ctx, 35, 120, 300, 50, "#00e5ff");
  txt(ctx, "● SYSTEM ONLINE", 53, 150, 17, "#00ffad");
  txt(ctx, "ENCRYPTION ACTIVE", 315, 150, 11, "#00e5ff", "right");

  // LEFT DIAGNOSTIC PANEL
  box(ctx, 35, 195, 180, 245, "#00e5ff");
  txt(ctx, "SYSTEM DIAGNOSTIC", 48, 220, 13, "#00ffad");

  txt(ctx, "OWNER", 49, 257, 11);
  txt(ctx, OWNER, 49, 280, 17, "#ffffff");

  txt(ctx, "BOT VERSION", 49, 316, 11);
  txt(ctx, "GOATBOT V2", 49, 339, 15, "#00ffad");

  txt(ctx, "COMMANDS", 49, 375, 11);
  txt(ctx, String(commands), 49, 399, 24, "#ffffff");

  txt(ctx, "NODE", 49, 426, 11);
  txt(ctx, process.version, 125, 426, 12, "#ffffff");

  // RIGHT RADAR
  box(ctx, 500, 195, 180, 170, "#00ffad");
  txt(ctx, "RADAR SCANNER", 515, 219, 13);
  radar(ctx, 590, 285, 55, frame);

  // CENTER HOLOGRAM
  avatar(ctx, img, 360, 430, 115, frame);
  rotatingName(ctx, 360, 430, frame);

  txt(ctx, "♛ OWNER CONTROL ♛", 360, 635, 22, "#00ffad", "center");
  txt(ctx, OWNER, 360, 662, 20, "#ffffff", "center");
  txt(ctx, "IDENTITY VERIFIED", 360, 685, 11, "#00e5ff", "center");

  // SIDE SYSTEM PANELS
  box(ctx, 35, 710, 315, 115, "#00e5ff");
  txt(ctx, "LIVE NETWORK GRAPH", 50, 735, 13, "#00ffad");
  graph(ctx, 50, 750, 280, 60, frame);

  box(ctx, 370, 710, 310, 115, "#a855ff");
  txt(ctx, "SYSTEM PERFORMANCE", 385, 735, 13, "#00e5ff");

  const ram = 35 + Math.floor(pulse * 20);
  const cpu = 20 + Math.floor((1 - pulse) * 30);

  txt(ctx, `RAM  ${ram}%`, 385, 765, 12, "#ffffff");
  txt(ctx, `CPU  ${cpu}%`, 385, 788, 12, "#ffffff");

  // Progress bar
  ctx.fillStyle = "#152a30";
  ctx.fillRect(500, 755, 150, 10);
  ctx.fillStyle = "#00ffad";
  ctx.fillRect(500, 755, 150 * ram / 100, 10);

  ctx.fillStyle = "#152a30";
  ctx.fillRect(500, 780, 150, 10);
  ctx.fillStyle = "#00e5ff";
  ctx.fillRect(500, 780, 150 * cpu / 100, 10);

  // UPTIME
  txt(ctx, `UPTIME  ${d}D : ${h}H : ${m}M : ${s}S`,
    360, 856, 16, "#00ffad", "center");

  // Moving laser scan
  const laserY = 115 + (frame * 9) % 570;
  const laser = ctx.createLinearGradient(
    20, laserY, 700, laserY
  );

  laser.addColorStop(0, "rgba(0,255,173,0)");
  laser.addColorStop(.5, "rgba(0,255,173,.65)");
  laser.addColorStop(1, "rgba(0,255,173,0)");

  ctx.fillStyle = laser;
  ctx.fillRect(20, laserY, 680, 3);

  // Random energy sparks
  for (let i = 0; i < 20; i++) {
    const x = (i * 71 + frame * 3) % W;
    const y = (i * 97 + frame * 5) % H;

    ctx.fillStyle = NEON[i % 4];
    ctx.shadowColor = NEON[i % 4];
    ctx.shadowBlur = 15;

    ctx.fillRect(x, y, 2, 2);
  }

  ctx.shadowBlur = 0;
}

function makeGIF(img, file, commands) {
  return new Promise((resolve, reject) => {
    const encoder = new GIFEncoder(W, H);
    const canvas = createCanvas(W, H);
    const ctx = canvas.getContext("2d");
    const output = fs.createWriteStream(file);

    output.on("error", reject);
    output.on("finish", resolve);

    encoder.createReadStream().pipe(output);

    try {
      encoder.start();
      encoder.setRepeat(0);
      encoder.setDelay(DELAY);
      encoder.setQuality(5);

      const start = process.uptime();

      for (let i = 0; i < FRAMES; i++) {
        draw(ctx, img, i, start, commands);
        encoder.addFrame(ctx);
      }

      encoder.finish();
    } catch (e) {
      reject(e);
    }
  });
}

module.exports = {
  config: {
    name: "up4",
    aliases: ["cyber", "status4"],
    version: "6.0.0",
    author: "saju_islam",
    countDown: 10,
    role: 0,
    description: {
      en: "SAJU ULTRA PREMIUM CYBER HOLOGRAM GIF"
    },
    category: "system"
  },

  onStart: async function ({ message }) {
    const cache = path.join(__dirname, "cache");
    const file = path.join(
      cache,
      `saju_pro_${Date.now()}.gif`
    );

    try {
      await fs.ensureDir(cache);

      const img = await loadImage(OWNER_PIC);

      const commands =
        global.GoatBot?.commands?.size || 0;

      await makeGIF(img, file, commands);

      const stat = await fs.stat(file);

      if (!stat.size) {
        throw new Error("Empty GIF generated");
      }

      await message.reply({
        body:
          "╔══════ SAJU CYBER CORE ══════╗\n" +
          "👑 OWNER: " + OWNER + "\n" +
          "⚡ SYSTEM: ONLINE\n" +
          "💎 MODE: ULTRA PREMIUM\n" +
          "🖥️ INTERFACE: HOLOGRAPHIC\n" +
          "🔐 SECURITY: ACTIVE\n" +
          "╚══════════════════════════╝",
        attachment: fs.createReadStream(file)
      });

    } catch (e) {
      console.error("UP4 ERROR:", e);
      return message.reply("❌ UP4 ERROR: " + e.message);

    } finally {
      await fs.remove(file).catch(() => {});
    }
  }
};

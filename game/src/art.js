// art.js — every brush Lantern Row owns: seeded randomness plus the small
// paper-cut shapes (lanterns, crates, bowls, kites…) the stalls are built from.
// All scenes are drawn with these; nothing is loaded from outside the page.

/** Deterministic RNG so both twin pictures scatter stars identically. */
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
export function disc(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}
export function ring(ctx, x, y, r, stroke, width = 3) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke();
}
export function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke();
}
export function text(ctx, str, x, y, size, fill, align = "center", weight = "bold") {
  ctx.fillStyle = fill;
  ctx.font = `${weight} ${size}px Georgia, serif`;
  ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}

/** Night sky, moon, stars and a far skyline — the backdrop every stall shares. */
export function nightSky(ctx, W, H, seed, top = "#1d1a52", bottom = "#3a2a6e") {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const rnd = seeded(seed);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * W, y = rnd() * H * 0.55, r = 0.7 + rnd() * 1.5;
    ctx.globalAlpha = 0.35 + rnd() * 0.65;
    disc(ctx, x, y, r, "#fff6d8");
  }
  ctx.globalAlpha = 1;
}
export function moon(ctx, x, y, r, crescent = false) {
  const glow = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 3.2);
  glow.addColorStop(0, "rgba(255,238,180,.55)"); glow.addColorStop(1, "rgba(255,238,180,0)");
  ctx.fillStyle = glow; ctx.fillRect(x - r * 3.2, y - r * 3.2, r * 6.4, r * 6.4);
  disc(ctx, x, y, r, "#ffeec0");
  disc(ctx, x - r * 0.3, y - r * 0.2, r * 0.16, "#f2d894");
  disc(ctx, x + r * 0.25, y + r * 0.3, r * 0.12, "#f2d894");
  if (crescent) disc(ctx, x + r * 0.55, y - r * 0.25, r * 0.85, "#232058");
}
/** Silhouette rooftops with a seeded pattern of lit windows. */
export function skyline(ctx, W, baseY, seed, color = "#171238") {
  const rnd = seeded(seed);
  ctx.fillStyle = color;
  let x = -10;
  const roofs = [];
  while (x < W + 10) {
    const w = 46 + rnd() * 70, h = 60 + rnd() * 130;
    ctx.fillRect(x, baseY - h, w, h);
    if (rnd() > 0.5) { // pitched cap
      ctx.beginPath();
      ctx.moveTo(x - 4, baseY - h); ctx.lineTo(x + w / 2, baseY - h - 22); ctx.lineTo(x + w + 4, baseY - h);
      ctx.closePath(); ctx.fill();
    }
    roofs.push({ x, w, h });
    x += w + 6 + rnd() * 18;
  }
  const wr = seeded(seed + 7);
  for (const b of roofs) {
    for (let wy = baseY - b.h + 14; wy < baseY - 14; wy += 22) {
      for (let wx = b.x + 9; wx < b.x + b.w - 10; wx += 18) {
        if (wr() > 0.45) { ctx.fillStyle = wr() > 0.25 ? "#ffd98a" : "#9adbe8"; ctx.fillRect(wx, wy, 8, 11); }
      }
    }
  }
  ctx.fillStyle = color;
}

/** A ribbed paper lantern with a warm halo. */
export function lantern(ctx, x, y, r, body, rib = "rgba(90,20,10,.35)") {
  const glow = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * 2.6);
  glow.addColorStop(0, "rgba(255,190,90,.5)"); glow.addColorStop(1, "rgba(255,190,90,0)");
  ctx.fillStyle = glow; ctx.fillRect(x - r * 2.6, y - r * 2.6, r * 5.2, r * 5.2);
  ctx.save();
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.86, r, 0, 0, Math.PI * 2);
  ctx.fillStyle = body; ctx.fill(); ctx.clip();
  ctx.strokeStyle = rib; ctx.lineWidth = 1.6;
  for (const k of [-0.62, -0.32, 0, 0.32, 0.62]) {
    ctx.beginPath(); ctx.ellipse(x, y, Math.abs(k) * r * 0.86 + 2, r, 0, 0, Math.PI * 2); ctx.stroke();
  }
  const sheen = ctx.createLinearGradient(x, y - r, x, y + r);
  sheen.addColorStop(0, "rgba(255,255,255,.35)"); sheen.addColorStop(0.5, "rgba(255,255,255,0)");
  sheen.addColorStop(1, "rgba(60,10,0,.28)");
  ctx.fillStyle = sheen; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
  ctx.fillStyle = "#6e2a14";
  ctx.fillRect(x - r * 0.34, y - r - 5, r * 0.68, 6);
  ctx.fillRect(x - r * 0.34, y + r - 1, r * 0.68, 6);
  line(ctx, x, y + r + 5, x, y + r + 15, "#c93a22", 2.5);
  disc(ctx, x, y + r + 18, 3.2, "#ffb84d");
}
/** Sagging string of small bulbs between two points. `offAt` darkens one bulb. */
export function bulbString(ctx, x1, y1, x2, y2, sag, count, offAt = -1, hue = "#ffd98a") {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2);
  ctx.strokeStyle = "rgba(20,14,50,.85)"; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const mx = (x1 + x2) / 2, my = Math.max(y1, y2) + sag * 2;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;
    if (i === offAt) { disc(ctx, x, y + 7, 5, "#4a4478"); continue; }
    const glow = ctx.createRadialGradient(x, y + 7, 1, x, y + 7, 17);
    glow.addColorStop(0, "rgba(255,205,110,.75)"); glow.addColorStop(1, "rgba(255,205,110,0)");
    ctx.fillStyle = glow; ctx.fillRect(x - 17, y - 10, 34, 34);
    disc(ctx, x, y + 7, 5.2, hue);
    disc(ctx, x - 1.6, y + 5.4, 1.7, "#fff8e0");
  }
}
/** Striped market awning with a scalloped hem. */
export function awning(ctx, x, y, w, h, a, b) {
  const stripes = 10, sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 ? a : b;
    ctx.beginPath();
    ctx.moveTo(x + i * sw, y + h * 0.28);
    ctx.lineTo(x + i * sw + sw * 0.16, y);
    ctx.lineTo(x + (i + 1) * sw - sw * 0.16, y);
    ctx.lineTo(x + (i + 1) * sw, y + h * 0.28);
    ctx.lineTo(x + (i + 1) * sw, y + h);
    ctx.arc(x + i * sw + sw / 2, y + h, sw / 2, 0, Math.PI, false);
    ctx.lineTo(x + i * sw, y + h * 0.28);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "rgba(30,10,40,.22)"; ctx.fillRect(x, y + h * 0.72, w, h * 0.3);
}
export function signBoard(ctx, x, y, w, h, label, bg = "#5a3418", fg = "#ffd98a", size = 26) {
  rr(ctx, x, y, w, h, 8); ctx.fillStyle = bg; ctx.fill();
  ctx.strokeStyle = "#ffb84d"; ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, size, fg);
}
export function crate(ctx, x, y, w, h, tone = "#8a5a2b") {
  ctx.fillStyle = tone; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "rgba(50,28,8,.6)"; ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  line(ctx, x, y + h / 2, x + w, y + h / 2, "rgba(50,28,8,.45)", 2);
  line(ctx, x + 4, y + 4, x + w - 4, y + h - 4, "rgba(50,28,8,.3)", 2);
  line(ctx, x + w - 4, y + 4, x + 4, y + h - 4, "rgba(50,28,8,.3)", 2);
}
/** A heaped pile of round fruit in a crate mouth. */
export function fruitPile(ctx, x, y, w, color, leaf = "#3f9e4d", count = 9) {
  const rnd = seeded(Math.round(x * 3 + y));
  const rows = [Math.ceil(count / 3), Math.ceil(count / 3), count - 2 * Math.ceil(count / 3)];
  rows.forEach((n, row) => {
    for (let i = 0; i < n; i++) {
      const fx = x + (w / (n + 1)) * (i + 1) + (rnd() - 0.5) * 6;
      const fy = y - row * 17 + (rnd() - 0.5) * 4;
      disc(ctx, fx, fy, 13, color);
      disc(ctx, fx - 4, fy - 4, 4, "rgba(255,255,255,.45)");
      ctx.fillStyle = leaf;
      ctx.beginPath(); ctx.ellipse(fx + 5, fy - 12, 6, 3, -0.6, 0, Math.PI * 2); ctx.fill();
    }
  });
}
export function jar(ctx, x, y, w, h, fill, lid = "#c93a22") {
  rr(ctx, x, y, w, h, 7); ctx.fillStyle = "rgba(220,240,255,.28)"; ctx.fill();
  rr(ctx, x + 3, y + h * 0.3, w - 6, h * 0.66, 5); ctx.fillStyle = fill; ctx.fill();
  ctx.fillStyle = lid; ctx.fillRect(x - 2, y - 7, w + 4, 9);
  ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.fillRect(x + 5, y + 6, 5, h - 14);
}
export function bowl(ctx, x, y, r, broth = "#e8a13c", rim = "#f4ead2") {
  ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.34, 0, 0, Math.PI * 2);
  ctx.fillStyle = broth; ctx.fill();
  ctx.strokeStyle = rim; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - r, y); ctx.quadraticCurveTo(x, y + r * 1.25, x + r, y);
  ctx.closePath(); ctx.fillStyle = "#2e6f8e"; ctx.fill();
  ctx.fillStyle = "#245a75"; ctx.fillRect(x - r * 0.34, y + r * 0.62, r * 0.68, 5);
  // noodle swirls + spring onion
  ctx.strokeStyle = "#f7d774"; ctx.lineWidth = 2.4;
  for (const dx of [-0.4, 0, 0.42]) {
    ctx.beginPath(); ctx.arc(x + dx * r, y - 1, r * 0.2, 0.3, Math.PI * 1.5); ctx.stroke();
  }
  disc(ctx, x + r * 0.18, y - 3, 3.4, "#57b34b");
  disc(ctx, x - r * 0.55, y + 2, 3, "#57b34b");
}
export function steam(ctx, x, y, h, phase = 0) {
  ctx.strokeStyle = "rgba(240,244,255,.75)"; ctx.lineWidth = 3.4; ctx.lineCap = "round";
  for (const dx of [-11, 0, 11]) {
    ctx.beginPath();
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const px = x + dx + Math.sin(t * 5.2 + phase + dx) * 6 * t;
      const py = y - t * h;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.globalAlpha = 0.85; ctx.stroke(); ctx.globalAlpha = 1;
  }
}
export function stool(ctx, x, y, color = "#c93a22") {
  ctx.fillStyle = color;
  rr(ctx, x - 24, y, 48, 10, 5); ctx.fill();
  ctx.fillRect(x - 19, y + 10, 7, 30); ctx.fillRect(x + 12, y + 10, 7, 30);
  ctx.fillRect(x - 19, y + 30, 38, 5);
}
export function kite(ctx, x, y, s, a, b) {
  ctx.beginPath();
  ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.72, y); ctx.lineTo(x, y + s * 1.25); ctx.lineTo(x - s * 0.72, y);
  ctx.closePath(); ctx.fillStyle = a; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.72, y); ctx.lineTo(x, y); ctx.closePath();
  ctx.fillStyle = b; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x, y + s * 1.25); ctx.lineTo(x - s * 0.72, y); ctx.lineTo(x, y); ctx.closePath();
  ctx.fillStyle = b; ctx.globalAlpha = 0.65; ctx.fill(); ctx.globalAlpha = 1;
  ctx.strokeStyle = "rgba(30,20,60,.7)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y + s * 1.25);
  ctx.quadraticCurveTo(x + s * 0.5, y + s * 1.9, x + s * 0.1, y + s * 2.5); ctx.stroke();
  for (let i = 1; i <= 3; i++) {
    const t = i / 4, bx = x + Math.sin(t * 3) * s * 0.3, by = y + s * (1.25 + t * 1.2);
    ctx.fillStyle = i % 2 ? a : b;
    ctx.beginPath(); ctx.moveTo(bx - 8, by); ctx.lineTo(bx + 8, by); ctx.lineTo(bx, by + 9); ctx.closePath(); ctx.fill();
  }
}
export function pinwheel(ctx, x, y, r, colors, spin = 0) {
  line(ctx, x, y, x, y + r * 2.4, "#d9c9a8", 3.5);
  for (let i = 0; i < 6; i++) {
    const ang = spin + (i / 6) * Math.PI * 2;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.quadraticCurveTo(r * 0.55, -r * 0.5, r, -r * 0.12);
    ctx.quadraticCurveTo(r * 0.5, r * 0.28, 0, 0);
    ctx.fillStyle = colors[i % colors.length]; ctx.fill();
    ctx.restore();
  }
  disc(ctx, x, y, 5, "#fff3d6"); ring(ctx, x, y, 5, "#a52a16", 2);
}
export function balloon(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.2, x, y, r * 1.25);
  g.addColorStop(0, "rgba(255,255,255,.85)"); g.addColorStop(0.35, color); g.addColorStop(1, color);
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.82, r, 0, 0, Math.PI * 2);
  ctx.fillStyle = g; ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - 5, y + r); ctx.lineTo(x + 5, y + r); ctx.lineTo(x, y + r + 8);
  ctx.closePath(); ctx.fillStyle = color; ctx.fill();
  ctx.strokeStyle = "rgba(240,235,255,.65)"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x, y + r + 8);
  ctx.quadraticCurveTo(x + 12, y + r + 44, x - 4, y + r + 82); ctx.stroke();
}
export function flowerBucket(ctx, x, y, petal, center = "#ffd98a", n = 5) {
  const rnd = seeded(Math.round(x + y * 2));
  for (let i = 0; i < n; i++) {
    const fx = x + (i - (n - 1) / 2) * 17 + (rnd() - 0.5) * 6;
    const fy = y - 52 - rnd() * 22;
    line(ctx, x, y, fx, fy + 8, "#2f7a3d", 3);
    for (let p = 0; p < 6; p++) {
      const ang = (p / 6) * Math.PI * 2;
      disc(ctx, fx + Math.cos(ang) * 8, fy + Math.sin(ang) * 8, 7, petal);
    }
    disc(ctx, fx, fy, 5.5, center);
  }
  ctx.beginPath();
  ctx.moveTo(x - 26, y); ctx.lineTo(x + 26, y); ctx.lineTo(x + 19, y + 52); ctx.lineTo(x - 19, y + 52);
  ctx.closePath(); ctx.fillStyle = "#7d8aa0"; ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(x - 20, y + 6, 7, 42);
  ctx.fillStyle = "#5d6a80"; ctx.fillRect(x - 27, y - 4, 54, 8);
}
export function teapot(ctx, x, y, s, body = "#b8432b") {
  ctx.beginPath(); ctx.ellipse(x, y, s, s * 0.78, 0, 0, Math.PI * 2);
  ctx.fillStyle = body; ctx.fill();
  ctx.beginPath(); ctx.ellipse(x, y - s * 0.72, s * 0.42, s * 0.2, 0, 0, Math.PI * 2);
  ctx.fillStyle = body; ctx.fill();
  disc(ctx, x, y - s * 0.95, s * 0.16, "#6e2a14");
  ctx.beginPath(); // spout
  ctx.moveTo(x + s * 0.8, y - s * 0.25); ctx.quadraticCurveTo(x + s * 1.5, y - s * 0.7, x + s * 1.62, y - s * 0.95);
  ctx.quadraticCurveTo(x + s * 1.25, y - s * 0.35, x + s * 0.92, y + s * 0.15);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); // handle
  ctx.arc(x - s * 1.02, y - s * 0.1, s * 0.48, Math.PI * 0.55, Math.PI * 1.55);
  ctx.strokeStyle = body; ctx.lineWidth = s * 0.2; ctx.stroke();
  disc(ctx, x - s * 0.35, y - s * 0.3, s * 0.2, "rgba(255,255,255,.35)");
}
export function cup(ctx, x, y, s, color = "#f4ead2") {
  ctx.beginPath();
  ctx.moveTo(x - s, y - s * 0.5); ctx.lineTo(x + s, y - s * 0.5);
  ctx.quadraticCurveTo(x + s * 0.8, y + s * 0.6, x, y + s * 0.62);
  ctx.quadraticCurveTo(x - s * 0.8, y + s * 0.6, x - s, y - s * 0.5);
  ctx.closePath(); ctx.fillStyle = color; ctx.fill();
  ctx.beginPath(); ctx.ellipse(x, y - s * 0.5, s, s * 0.26, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#7a4a1e"; ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x + s * 1.05, y, s * 0.42, -1.2, 1.2); ctx.stroke();
}
export function cat(ctx, x, y, s, fur = "#2b2440", eye = "#ffd98a") {
  ctx.beginPath(); ctx.ellipse(x, y, s * 0.95, s * 0.62, 0, 0, Math.PI * 2);
  ctx.fillStyle = fur; ctx.fill(); // body loaf
  disc(ctx, x - s * 0.72, y - s * 0.55, s * 0.52, fur); // head
  for (const d of [-1, 1]) { // ears
    ctx.beginPath();
    ctx.moveTo(x - s * 0.72 + d * s * 0.42, y - s * 0.92);
    ctx.lineTo(x - s * 0.72 + d * s * 0.52, y - s * 1.38);
    ctx.lineTo(x - s * 0.72 + d * s * 0.05, y - s * 1.05);
    ctx.closePath(); ctx.fill();
  }
  disc(ctx, x - s * 0.88, y - s * 0.58, s * 0.09, eye);
  disc(ctx, x - s * 0.56, y - s * 0.58, s * 0.09, eye);
  ctx.strokeStyle = fur; ctx.lineWidth = s * 0.22; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x + s * 0.9, y + s * 0.25);
  ctx.quadraticCurveTo(x + s * 1.55, y + s * 0.1, x + s * 1.45, y - s * 0.55); ctx.stroke();
}
export function firework(ctx, x, y, r, color, spokes = 14) {
  const glow = ctx.createRadialGradient(x, y, 2, x, y, r * 1.15);
  glow.addColorStop(0, "rgba(255,240,200,.5)"); glow.addColorStop(1, "rgba(255,240,200,0)");
  ctx.fillStyle = glow; ctx.fillRect(x - r * 1.15, y - r * 1.15, r * 2.3, r * 2.3);
  ctx.lineCap = "round";
  for (let i = 0; i < spokes; i++) {
    const ang = (i / spokes) * Math.PI * 2 + 0.2;
    const x1 = x + Math.cos(ang) * r * 0.32, y1 = y + Math.sin(ang) * r * 0.32;
    const x2 = x + Math.cos(ang) * r, y2 = y + Math.sin(ang) * r + r * 0.14;
    line(ctx, x1, y1, x2, y2, color, 3.4);
    disc(ctx, x2, y2, 3.6, "#fff6d8");
    disc(ctx, x + Math.cos(ang + 0.22) * r * 0.66, y + Math.sin(ang + 0.22) * r * 0.66, 2.4, color);
  }
  disc(ctx, x, y, 5, "#fff6d8");
}
export function priceTag(ctx, x, y, label, bg = "#f7e8bd") {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.1);
  rr(ctx, -21, -14, 42, 28, 5); ctx.fillStyle = bg; ctx.fill();
  ctx.strokeStyle = "#a52a16"; ctx.lineWidth = 2; ctx.stroke();
  disc(ctx, -14, 0, 3, "#fff"); ring(ctx, -14, 0, 3, "#a52a16", 1.6);
  text(ctx, label, 5, 1, 17, "#7a2d16");
  ctx.restore();
}
export function ground(ctx, W, y, H, tone = "#241b4a") {
  ctx.fillStyle = tone; ctx.fillRect(0, y, W, H - y);
  ctx.fillStyle = "rgba(255,205,130,.16)"; ctx.fillRect(0, y, W, 4);
  const rnd = seeded(99);
  ctx.fillStyle = "rgba(255,230,180,.13)";
  for (let i = 0; i < 46; i++) ctx.fillRect(rnd() * W, y + 10 + rnd() * (H - y - 16), 16 + rnd() * 30, 3);
}

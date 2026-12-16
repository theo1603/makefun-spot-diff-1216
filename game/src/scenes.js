// scenes.js — the six stalls of Lantern Row. Each scene knows how to paint
// itself twice: draw(ctx, false) is the honest picture, draw(ctx, true) is the
// lying twin, and `diffs` lists exactly where the lie lives (x, y, radius,
// and the words the ticker uses when you catch it). Panel space is 600×520.

import {
  seeded, rr, disc, ring, line, text, nightSky, moon, skyline, lantern,
  bulbString, awning, signBoard, crate, fruitPile, jar, bowl, steam, stool,
  kite, pinwheel, balloon, flowerBucket, teapot, cup, cat, firework,
  priceTag, ground,
} from "./art.js";

export const PANEL_W = 600;
export const PANEL_H = 520;

const d = (x, y, r, label) => ({ x, y, r, label });

/* ---------------- 1 · The Lantern Stall ---------------- */
function lanternStall(ctx, alt) {
  nightSky(ctx, PANEL_W, PANEL_H, 11);
  moon(ctx, 528, 58, 24);
  skyline(ctx, PANEL_W, 442, 21);
  ground(ctx, PANEL_W, 442, PANEL_H);
  signBoard(ctx, 198, 26, 204, 42, alt ? "LANTERN RWO" : "LANTERN ROW", "#5a3418", "#ffd98a", 25);
  awning(ctx, 26, 92, 548, 62, "#c93a22", "#f4ead2");
  line(ctx, 44, 154, 44, 442, "#3a2a18", 7); line(ctx, 556, 154, 556, 442, "#3a2a18", 7);
  bulbString(ctx, 30, 88, 570, 88, 30, 13, alt ? 4 : -1);

  const rowA = ["#e4572e", "#ffb84d", "#2e9e8e", "#e87aa1", "#e4572e"];
  rowA.forEach((c, i) => {
    const x = 92 + i * 104;
    line(ctx, x, 150, x, 176, "rgba(20,14,50,.9)", 2);
    lantern(ctx, x, 208, 31, alt && i === 2 ? "#b04fd8" : c);
  });
  const rowB = ["#ffb84d", "#e87aa1", "#e4572e", "#2e9e8e", "#ffb84d"];
  rowB.forEach((c, i) => {
    const x = 138 + i * 84;
    line(ctx, x, 252, x, 272, "rgba(20,14,50,.9)", 2);
    if (alt && i === 3) return; // the empty string
    lantern(ctx, x, 300, 26, c);
  });

  // counter with crates of oranges and a sleeping cat
  ctx.fillStyle = "#4a2f16"; ctx.fillRect(40, 428, 520, 16);
  crate(ctx, 58, 378, 118, 52);
  fruitPile(ctx, 66, 380, 102, alt ? "#7ac74f" : "#f28c28");
  priceTag(ctx, 196, 408, alt ? "9" : "5");
  crate(ctx, 248, 392, 104, 38, "#7a4d22");
  jar(ctx, 268, 352, 30, 42, "#d84a35"); jar(ctx, 306, 352, 30, 42, "#e8a13c", "#2e6f8e");
  crate(ctx, 420, 384, 122, 46);
  if (!alt) cat(ctx, 478, 372, 26);
  lantern(ctx, 392, 392, 20, "#e87aa1");
}
const scene1 = {
  id: "lantern-stall", name: "The Lantern Stall", time: 150,
  sub: "Rows of paper moons — one of them changed its coat.",
  diffs: [
    d(300, 47, 38, "the sign's letters swapped places"),
    d(210, 122, 30, "a bulb on the string went dark"),
    d(300, 208, 40, "the teal lantern turned violet"),
    d(390, 300, 38, "a lantern vanished, string and all"),
    d(117, 362, 42, "oranges became green apples"),
    d(196, 408, 30, "the price tag crept from 5 to 9"),
    d(478, 366, 42, "the stall cat slipped away"),
  ],
  draw: lanternStall,
};

/* ---------------- 2 · Noodle Moon Cart ---------------- */
function noodleCart(ctx, alt) {
  nightSky(ctx, PANEL_W, PANEL_H, 31, "#14264a", "#274b63");
  moon(ctx, 66, 56, 22);
  skyline(ctx, PANEL_W, 452, 41, "#101c38");
  ground(ctx, PANEL_W, 452, PANEL_H, "#1b2a44");
  signBoard(ctx, 196, 24, 208, 42, alt ? "NOODLE NOON" : "NOODLE MOON", "#173f4a", "#a8e6d5", 25);
  awning(ctx, 40, 104, 520, 58, "#1e7a6e", "#f4ead2");
  line(ctx, 58, 162, 58, 452, "#2c2114", 7); line(ctx, 542, 162, 542, 452, "#2c2114", 7);
  lantern(ctx, 84, 198, 23, "#e4572e");
  if (!alt) lantern(ctx, 516, 198, 23, "#ffb84d");
  else line(ctx, 516, 162, 516, 196, "rgba(20,14,50,.9)", 2);

  // chili string on the left post
  for (let i = 0; i < 5; i++) {
    const y = 226 + i * 26;
    ctx.save(); ctx.translate(86, y); ctx.rotate(0.5);
    ctx.beginPath(); ctx.ellipse(0, 0, 6, 15, 0, 0, Math.PI * 2);
    ctx.fillStyle = alt && i === 2 ? "#57b34b" : "#d83a22"; ctx.fill();
    ctx.restore();
    disc(ctx, 86, y - 15, 4, "#2f7a3d");
  }

  // menu board
  rr(ctx, 448, 238, 104, 118, 8); ctx.fillStyle = "#f4ead2"; ctx.fill();
  ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = 4; ctx.stroke();
  text(ctx, "MENU", 500, 258, 17, "#7a2d16");
  const items = [["broth", "8"], ["spicy", alt ? "17" : "12"], ["egg", "3"], ["tea", "2"]];
  items.forEach(([name, price], i) => {
    text(ctx, name, 462, 284 + i * 19, 15, "#4a3418", "left", "normal");
    text(ctx, price, 540, 284 + i * 19, 15, "#a52a16", "right");
  });

  // cart body, wheels, counter
  ctx.fillStyle = "#6e4520"; ctx.fillRect(70, 356, 460, 84);
  ctx.fillStyle = "#8a5a2b"; ctx.fillRect(58, 344, 484, 16);
  for (const wx of [150, 452]) {
    disc(ctx, wx, 456, 26, "#2c2114"); ring(ctx, wx, 456, 26, "#8a5a2b", 5);
    disc(ctx, wx, 456, 7, "#c9a15c");
    for (let s = 0; s < 4; s++) {
      const a = (s / 4) * Math.PI;
      line(ctx, wx - Math.cos(a) * 22, 456 - Math.sin(a) * 22, wx + Math.cos(a) * 22, 456 + Math.sin(a) * 22, "#8a5a2b", 3.5);
    }
  }
  // steaming pot
  ctx.beginPath(); ctx.ellipse(152, 322, 52, 16, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#d86a2b"; ctx.fill();
  ctx.fillStyle = "#9aa7b8"; ctx.fillRect(100, 322, 104, 26);
  ctx.beginPath(); ctx.ellipse(152, 348, 52, 10, 0, 0, Math.PI); ctx.fill();
  steam(ctx, 152, 306, 62);
  teapot(ctx, 248, 322, 24, alt ? "#1e7a8e" : "#b8432b");

  bowl(ctx, 336, 330, 33);
  bowl(ctx, 420, 330, 33, alt ? "#57b34b" : "#e8a13c");
  if (!alt) { // chopsticks resting on the right bowl
    line(ctx, 428, 322, 462, 288, "#d9c9a8", 4);
    line(ctx, 438, 326, 472, 294, "#d9c9a8", 4);
  }
  jar(ctx, 492, 302, 30, 42, "#f2d894", "#1e7a6e");

  stool(ctx, 176, 472, "#c93a22");
  stool(ctx, 300, 472, alt ? "#e8c53c" : "#1e7a8e");
  stool(ctx, 424, 472, "#c93a22");
}
const scene2 = {
  id: "noodle-moon", name: "Noodle Moon Cart", time: 150,
  sub: "Steam, chilies and a menu that quietly re-priced itself.",
  diffs: [
    d(300, 45, 38, "the moon became noon on the sign"),
    d(516, 198, 36, "the right lantern is gone"),
    d(86, 278, 34, "one chili ripened backwards to green"),
    d(500, 303, 40, "the spicy bowl jumped from 12 to 17"),
    d(248, 318, 38, "the teapot changed its glaze"),
    d(420, 330, 40, "one broth turned spring green"),
    d(452, 304, 34, "the chopsticks walked off"),
    d(300, 486, 36, "the middle stool was repainted yellow"),
  ],
  draw: noodleCart,
};

/* ---------------- 3 · Pinwheel & Co. (toy kiosk) ---------------- */
function bear(ctx, x, y, s, fur, bow) {
  disc(ctx, x - s * 0.55, y - s * 0.95, s * 0.34, fur);
  disc(ctx, x + s * 0.55, y - s * 0.95, s * 0.34, fur);
  disc(ctx, x - s * 0.55, y - s * 0.95, s * 0.17, "#e8c9a8");
  disc(ctx, x + s * 0.55, y - s * 0.95, s * 0.17, "#e8c9a8");
  ctx.beginPath(); ctx.ellipse(x, y + s * 0.45, s * 0.72, s * 0.62, 0, 0, Math.PI * 2);
  ctx.fillStyle = fur; ctx.fill();
  disc(ctx, x, y - s * 0.55, s * 0.62, fur);
  ctx.beginPath(); ctx.ellipse(x, y - s * 0.32, s * 0.3, s * 0.22, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#e8c9a8"; ctx.fill();
  disc(ctx, x - s * 0.22, y - s * 0.68, s * 0.08, "#241a30");
  disc(ctx, x + s * 0.22, y - s * 0.68, s * 0.08, "#241a30");
  disc(ctx, x, y - s * 0.4, s * 0.1, "#241a30");
  ctx.beginPath(); ctx.ellipse(x, y + s * 0.5, s * 0.4, s * 0.42, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#e8c9a8"; ctx.fill();
  if (bow) {
    ctx.fillStyle = "#e4572e";
    ctx.beginPath(); ctx.moveTo(x, y + s * 0.02); ctx.lineTo(x - s * 0.34, y - s * 0.16); ctx.lineTo(x - s * 0.34, y + s * 0.2); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x, y + s * 0.02); ctx.lineTo(x + s * 0.34, y - s * 0.16); ctx.lineTo(x + s * 0.34, y + s * 0.2); ctx.closePath(); ctx.fill();
    disc(ctx, x, y + s * 0.02, s * 0.11, "#a52a16");
  }
}
function toyKiosk(ctx, alt) {
  nightSky(ctx, PANEL_W, PANEL_H, 53, "#2a1650", "#4a2568");
  moon(ctx, 540, 52, 20);
  ground(ctx, PANEL_W, 466, PANEL_H, "#2c1a4a");
  signBoard(ctx, 182, 22, 236, 42, alt ? "PINWHEEL & GO" : "PINWHEEL & CO", "#3d1c5e", "#ffc4dd", 24);
  awning(ctx, 34, 84, 532, 54, "#7a3fa0", "#f4ead2");
  bulbString(ctx, 40, 82, 560, 82, 22, 11);
  // kiosk back wall + shelves
  ctx.fillStyle = "#33194f"; ctx.fillRect(52, 150, 496, 318);
  ctx.strokeStyle = "#5e3a86"; ctx.lineWidth = 3; ctx.strokeRect(52, 150, 496, 318);
  for (const sy of [262, 362]) { ctx.fillStyle = "#6e4520"; ctx.fillRect(60, sy, 480, 10); }

  kite(ctx, 128, 196, 40, "#e4572e", "#ffb84d");
  kite(ctx, 252, 190, 44, alt ? "#2e9e8e" : "#e87aa1", alt ? "#e87aa1" : "#7ac7e8");
  bear(ctx, 392, 208, 40, "#a8763e", true);
  bear(ctx, 486, 208, 40, "#8a5a8e", !alt);

  // striped balls on the middle shelf
  const balls = ["#e4572e", "#2e9e8e", "#ffb84d", "#7ac7e8", "#e87aa1"];
  balls.forEach((c, i) => {
    const x = 104 + i * 58, y = 338;
    disc(ctx, x, y, 23, alt && i === 3 ? "#57b34b" : c);
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, 23, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.fillRect(x - 23, y - 6, 46, 12);
    ctx.restore();
    disc(ctx, x - 7, y - 9, 5, "rgba(255,255,255,.6)");
  });
  balloon(ctx, 428, 306, 27, "#e4572e");
  balloon(ctx, 478, 288, 30, "#ffb84d");
  if (!alt) balloon(ctx, 522, 312, 25, "#2e9e8e");

  // pinwheel bucket
  pinwheel(ctx, 104, 402, 30, ["#e4572e", "#ffd98a"], 0.4);
  pinwheel(ctx, 152, 388, 34, alt ? ["#2e9e8e", "#7ac7e8"] : ["#e87aa1", "#ffd98a"], 1.1);
  pinwheel(ctx, 198, 406, 27, ["#7ac7e8", "#e4572e"], 2.0);
  ctx.beginPath();
  ctx.moveTo(96, 440); ctx.lineTo(212, 440); ctx.lineTo(196, 492); ctx.lineTo(112, 492);
  ctx.closePath(); ctx.fillStyle = "#2e6f8e"; ctx.fill();
  ctx.fillStyle = "#245a75"; ctx.fillRect(92, 434, 124, 10);

  // drum
  ctx.fillStyle = "#c93a22"; ctx.fillRect(262, 414, 96, 58);
  ctx.beginPath(); ctx.ellipse(310, 414, 48, 13, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#f4ead2"; ctx.fill();
  ctx.strokeStyle = alt ? "#2e9e8e" : "#ffd98a"; ctx.lineWidth = 5; ctx.beginPath();
  for (let i = 0; i <= 6; i++) {
    const x = 266 + i * 15, y = i % 2 ? 452 : 432;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  line(ctx, 282, 402, 330, 372, "#d9c9a8", 5); disc(ctx, 334, 370, 8, "#e4572e");
  line(ctx, 338, 402, 386, 378, "#d9c9a8", 5); disc(ctx, 390, 376, 8, "#e4572e");

  // toy train
  ctx.fillStyle = "#1e7a6e"; ctx.fillRect(420, 428, 74, 34);
  ctx.fillStyle = "#145c50"; ctx.fillRect(458, 404, 36, 28);
  ctx.fillStyle = "#ffd98a"; ctx.fillRect(466, 410, 18, 14);
  ctx.fillStyle = "#2c2114"; ctx.fillRect(428, 404, 14, 26);
  if (!alt) { disc(ctx, 435, 388, 10, "rgba(240,244,255,.85)"); disc(ctx, 448, 372, 13, "rgba(240,244,255,.7)"); }
  ctx.fillStyle = "#b8432b"; ctx.fillRect(502, 436, 44, 26);
  for (const wx of [438, 476, 516, 538]) { disc(ctx, wx, 468, 11, "#241a30"); disc(ctx, wx, 468, 4, "#c9a15c"); }
}
const scene3 = {
  id: "pinwheel-co", name: "Pinwheel & Co.", time: 140,
  sub: "Kites, bears and one balloon that floated off.",
  diffs: [
    d(300, 43, 38, "the shop became '& GO' on the sign"),
    d(252, 190, 44, "the middle kite swapped its colours"),
    d(486, 210, 42, "the violet bear lost its bow"),
    d(278, 338, 34, "a blue ball turned green"),
    d(522, 312, 38, "the teal balloon floated away"),
    d(152, 388, 40, "the tall pinwheel changed its petals"),
    d(310, 444, 40, "the drum's zigzag turned teal"),
    d(440, 380, 34, "the toy train stopped puffing smoke"),
  ],
  draw: toyKiosk,
};

/* ---------------- 4 · Orchard Lane (fruit & flowers) ---------------- */
function balanceScale(ctx, x, y, alt) {
  line(ctx, x, y - 84, x, y, "#8a5a2b", 7);
  ctx.fillStyle = "#6e4520"; ctx.fillRect(x - 34, y, 68, 10);
  const tilt = alt ? 14 : 0;
  line(ctx, x - 66, y - 84 + tilt, x + 66, y - 84 - tilt, "#c9a15c", 5);
  disc(ctx, x, y - 88, 8, "#ffb84d");
  for (const side of [-1, 1]) {
    const px = x + side * 66, py = y - 84 - side * tilt;
    line(ctx, px, py, px - 24, py + 40, "#c9a15c", 2.5);
    line(ctx, px, py, px + 24, py + 40, "#c9a15c", 2.5);
    ctx.beginPath(); ctx.ellipse(px, py + 42, 27, 8, 0, 0, Math.PI);
    ctx.fillStyle = "#c9a15c"; ctx.fill();
  }
  // oranges weighing down the left pan (unless the twin ate them)
  if (!alt) { disc(ctx, x - 78, y - 52, 12, "#f28c28"); disc(ctx, x - 56, y - 52, 12, "#f28c28"); disc(ctx, x - 67, y - 68, 12, "#f28c28"); }
  disc(ctx, x + 66, y - 66, 11, "#7d8aa0"); // iron weight, right pan
}
function orchardLane(ctx, alt) {
  nightSky(ctx, PANEL_W, PANEL_H, 67, "#123524", "#1e5638");
  moon(ctx, 62, 54, 21);
  skyline(ctx, PANEL_W, 458, 71, "#0d2a1c");
  ground(ctx, PANEL_W, 458, PANEL_H, "#173d28");
  signBoard(ctx, 190, 22, 220, 42, alt ? "ORCHID LANE" : "ORCHARD LANE", "#173d28", "#c8f0b0", 24);
  awning(ctx, 30, 86, 540, 56, "#2f8f4e", "#f4ead2");
  line(ctx, 48, 142, 48, 458, "#2c2114", 7); line(ctx, 552, 142, 552, 458, "#2c2114", 7);
  bulbString(ctx, 36, 84, 564, 84, 24, 12);

  // jam shelf
  ctx.fillStyle = "#6e4520"; ctx.fillRect(150, 216, 300, 9);
  const jams = ["#d84a35", "#e8a13c", "#8e3fa0", "#d84a35"];
  jams.forEach((c, i) => {
    if (alt && i === 2) return;
    jar(ctx, 176 + i * 72, 172, 34, 44, c, i % 2 ? "#2f8f4e" : "#c93a22");
  });
  // tall sunflower, left
  line(ctx, 92, 420, 92, 300, "#2f7a3d", 6);
  ctx.fillStyle = "#2f7a3d";
  ctx.beginPath(); ctx.ellipse(72, 360, 20, 9, -0.7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(112, 392, 20, 9, 0.7, 0, Math.PI * 2); ctx.fill();
  for (let p = 0; p < 12; p++) {
    const a = (p / 12) * Math.PI * 2;
    if (alt && p % 3 === 0) continue;
    ctx.save(); ctx.translate(92, 272); ctx.rotate(a);
    ctx.beginPath(); ctx.ellipse(30, 0, 17, 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#f2c53c"; ctx.fill(); ctx.restore();
  }
  disc(ctx, 92, 272, 19, "#6e4520");
  disc(ctx, 86, 266, 3, "#8a5a2b"); disc(ctx, 98, 278, 3, "#8a5a2b"); disc(ctx, 98, 264, 3, "#8a5a2b");

  balanceScale(ctx, 300, 352, alt);
  ctx.fillStyle = "#4a2f16"; ctx.fillRect(196, 362, 208, 14);

  flowerBucket(ctx, 128, 402, alt ? "#f4ead2" : "#e87aa1", "#ffd98a", 5);
  flowerBucket(ctx, 474, 402, "#b04fd8", "#fff3d6", alt ? 3 : 5);

  // watering can
  ctx.save(); ctx.translate(398, 428);
  ctx.beginPath(); ctx.ellipse(0, 0, 30, 24, 0, 0, Math.PI * 2);
  ctx.fillStyle = alt ? "#c93a22" : "#2e9e8e"; ctx.fill();
  line(ctx, 24, -6, 52, -26, alt ? "#c93a22" : "#2e9e8e", 9);
  disc(ctx, 55, -28, 8, alt ? "#a52a16" : "#1e7a6e");
  ctx.beginPath(); ctx.arc(-6, -22, 17, Math.PI, Math.PI * 2);
  ctx.strokeStyle = alt ? "#a52a16" : "#1e7a6e"; ctx.lineWidth = 6; ctx.stroke();
  ctx.restore();

  // fruit crates along the front
  const crates = [
    { x: 52, color: "#f28c28", n: 9 },
    { x: 186, color: alt ? "#a8d84a" : "#f2d84a", n: 9 },
    { x: 320, color: "#d84a35", n: 9 },
    { x: 454, color: "#8e3fa0", n: alt ? 5 : 9 },
  ];
  for (const c of crates) {
    crate(ctx, c.x, 468, 104, 40);
    fruitPile(ctx, c.x + 6, 470, 92, c.color, "#3f9e4d", c.n);
  }
  priceTag(ctx, 104, 444, "4");
}
const scene4 = {
  id: "orchard-lane", name: "Orchard Lane", time: 140,
  sub: "Jam, sunflowers and a scale that no longer balances.",
  diffs: [
    d(300, 43, 38, "the orchard became an orchid"),
    d(320, 192, 36, "the plum jam jar is missing"),
    d(92, 272, 44, "the sunflower lost every third petal"),
    d(300, 292, 46, "the scale tipped — its oranges are gone"),
    d(128, 356, 42, "pink blooms faded to white"),
    d(474, 356, 42, "two violet blooms were snipped"),
    d(404, 420, 40, "the watering can was repainted red"),
    d(238, 448, 42, "lemons became limes"),
    d(506, 448, 42, "half the plums were eaten"),
  ],
  draw: orchardLane,
};

/* ---------------- 5 · Tea & Stars ---------------- */
function teaCorner(ctx, alt) {
  // warm interior wall
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  g.addColorStop(0, "#173f3a"); g.addColorStop(1, "#0f2c2e");
  ctx.fillStyle = g; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  ctx.fillStyle = "rgba(255,220,160,.05)";
  for (let x = 0; x < PANEL_W; x += 60) ctx.fillRect(x, 0, 2, PANEL_H);
  ground(ctx, PANEL_W, 462, PANEL_H, "#2c1e14");
  signBoard(ctx, 202, 20, 196, 40, alt ? "TEA & STAIRS" : "TEA & STARS", "#0f2c2e", "#a8e6d5", 24);

  // round window with the moon
  ctx.save();
  ctx.beginPath(); ctx.arc(138, 196, 82, 0, Math.PI * 2); ctx.clip();
  nightSky(ctx, 280, 360, 83, "#1d1a52", "#3a2a6e");
  moon(ctx, 168, 158, 30, alt);
  skyline(ctx, 280, 292, 89, "#171238");
  ctx.restore();
  ring(ctx, 138, 196, 82, "#8a5a2b", 10);
  line(ctx, 138, 114, 138, 278, "#8a5a2b", 6);
  line(ctx, 56, 196, 220, 196, "#8a5a2b", 6);
  lantern(ctx, 300, 150, 34, alt ? "#2e9e8e" : "#e4572e");
  line(ctx, 300, 60, 300, 112, "rgba(20,14,50,.9)", 2.5);

  // hanging scroll: painted mountains, sun, pine
  rr(ctx, 424, 92, 118, 216, 6); ctx.fillStyle = "#f0e2c4"; ctx.fill();
  ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = 4; ctx.stroke();
  disc(ctx, 510, 138, 17, alt ? "#2e9e8e" : "#e4572e");
  ctx.fillStyle = "#3a5a6e";
  ctx.beginPath(); ctx.moveTo(432, 262); ctx.lineTo(474, 176); ctx.lineTo(500, 222); ctx.lineTo(522, 190); ctx.lineTo(534, 262); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#274b63";
  ctx.beginPath(); ctx.moveTo(432, 286); ctx.lineTo(486, 216); ctx.lineTo(534, 286); ctx.closePath(); ctx.fill();
  if (!alt) { // little pine on the near ridge
    line(ctx, 452, 262, 452, 238, "#4a3418", 4);
    disc(ctx, 452, 232, 13, "#2f7a3d"); disc(ctx, 440, 242, 10, "#2f7a3d"); disc(ctx, 464, 242, 10, "#2f7a3d");
  }
  text(ctx, "静", 452, 122, 26, "#4a3418");

  // shelf of teapots
  ctx.fillStyle = "#6e4520"; ctx.fillRect(236, 330, 220, 10);
  teapot(ctx, 282, 306, 27, "#b8432b");
  teapot(ctx, 352, 306, 27, alt ? "#e8a13c" : "#1e7a8e");
  teapot(ctx, 422, 306, 27, "#7a3fa0");

  // brazier with kettle, left
  ctx.fillStyle = "#3a3a44"; ctx.fillRect(84, 428, 76, 34);
  const flame = alt ? "#57b3e8" : "#f28c28";
  for (const fx of [100, 122, 144]) {
    ctx.beginPath();
    ctx.moveTo(fx - 10, 428); ctx.quadraticCurveTo(fx, 392, fx + 10, 428);
    ctx.closePath(); ctx.fillStyle = flame; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(fx - 5, 428); ctx.quadraticCurveTo(fx, 406, fx + 5, 428);
    ctx.closePath(); ctx.fillStyle = alt ? "#c8ecff" : "#ffd98a"; ctx.fill();
  }
  ctx.beginPath(); ctx.ellipse(122, 392, 34, 26, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#5d6a80"; ctx.fill();
  ctx.beginPath(); ctx.arc(122, 372, 20, Math.PI, Math.PI * 2);
  ctx.strokeStyle = "#5d6a80"; ctx.lineWidth = 6; ctx.stroke();
  steam(ctx, 150, 378, 44);

  // low table with cups
  ctx.fillStyle = "#4a2f16"; ctx.fillRect(216, 428, 220, 14);
  line(ctx, 232, 442, 232, 472, "#4a2f16", 8); line(ctx, 420, 442, 420, 472, "#4a2f16", 8);
  cup(ctx, 262, 412, 17);
  if (!alt) cup(ctx, 326, 412, 17, "#c8e6f0");
  cup(ctx, 390, 412, 17, "#f0c8d8");
  teapot(ctx, 326, 396, 20, "#2f8f4e");

  // bonsai
  ctx.beginPath();
  ctx.moveTo(472, 446); ctx.lineTo(548, 446); ctx.lineTo(538, 478); ctx.lineTo(482, 478);
  ctx.closePath(); ctx.fillStyle = "#7a3fa0"; ctx.fill();
  ctx.strokeStyle = "#4a3418"; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(510, 446); ctx.quadraticCurveTo(496, 412, 516, 388); ctx.stroke();
  const leaf = alt ? "#e87a2e" : "#2f8f4e";
  disc(ctx, 516, 376, 27, leaf); disc(ctx, 486, 396, 20, leaf);
  disc(ctx, 544, 394, 21, leaf); disc(ctx, 510, 356, 19, leaf);

  // floor cushions
  const cushions = ["#b8432b", "#1e7a8e", "#e8a13c"];
  cushions.forEach((c, i) => {
    const x = 108 + i * 168;
    rr(ctx, x - 52, 482, 104, 30, 14); ctx.fillStyle = alt && i === 1 ? "#7a3fa0" : c; ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.35)";
    for (let px = -36; px <= 36; px += 24) disc(ctx, x + px, 497, 4, "rgba(255,255,255,.35)");
  });
}
const scene5 = {
  id: "tea-and-stars", name: "Tea & Stars", time: 130,
  sub: "A quiet corner where even the scroll painting lies.",
  diffs: [
    d(300, 40, 36, "stars became stairs on the sign"),
    d(168, 158, 42, "the window moon waned to a crescent"),
    d(300, 150, 42, "the hanging lantern turned teal"),
    d(510, 138, 36, "the painted sun turned teal too"),
    d(452, 244, 36, "the painted pine was painted out"),
    d(352, 302, 40, "the middle teapot changed glaze"),
    d(122, 414, 42, "the brazier flames burn blue"),
    d(326, 412, 36, "a teacup left the table"),
    d(510, 380, 44, "the bonsai turned autumn orange"),
    d(276, 497, 40, "the middle cushion was re-dyed violet"),
  ],
  draw: teaCorner,
};

/* ---------------- 6 · Rooftop Fireworks (finale) ---------------- */
function rooftop(ctx, alt) {
  nightSky(ctx, PANEL_W, PANEL_H, 101, "#0e0c38", "#2c1a5e");
  moon(ctx, 66, 62, 26, alt);
  if (!alt) firework(ctx, 252, 92, 46, "#ffd98a", 12);
  firework(ctx, 428, 132, 80, alt ? "#2e9e8e" : "#e4572e", 16);
  firework(ctx, 536, 252, 50, alt ? "#e87aa1" : "#b04fd8", 12);
  firework(ctx, 120, 210, 38, "#7ac7e8", 10);

  // ferris wheel over the rooftops
  const fx = 168, fy = 356, fr = 104;
  ring(ctx, fx, fy, fr, "rgba(200,190,255,.75)", 4);
  ring(ctx, fx, fy, fr * 0.62, "rgba(200,190,255,.4)", 3);
  const cabinColors = ["#e4572e", "#ffb84d", "#2e9e8e", "#e87aa1", "#7ac7e8", "#b04fd8", "#f2d84a", "#57b34b"];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    const cx = fx + Math.cos(a) * fr, cy = fy + Math.sin(a) * fr;
    line(ctx, fx, fy, cx, cy, "rgba(200,190,255,.55)", 3);
    rr(ctx, cx - 15, cy - 4, 30, 24, 7);
    ctx.fillStyle = alt && i === 0 ? "#f4ead2" : cabinColors[i]; ctx.fill();
    ctx.fillStyle = "rgba(255,246,216,.9)"; ctx.fillRect(cx - 9, cy + 2, 18, 9);
  }
  disc(ctx, fx, fy, 11, "#ffd98a");
  line(ctx, fx, fy, fx - 56, 478, "#241a4a", 9);
  line(ctx, fx, fy, fx + 56, 478, "#241a4a", 9);

  // apartment blocks with hand-placed windows (so one can change)
  const blocks = [
    { x: 300, y: 300, w: 92, h: 178 },
    { x: 402, y: 258, w: 84, h: 220 },
    { x: 496, y: 330, w: 92, h: 148 },
  ];
  const wr = seeded(777);
  for (const b of blocks) {
    ctx.fillStyle = "#1a1440"; ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = "#241a52"; ctx.fillRect(b.x - 4, b.y - 8, b.w + 8, 10);
    for (let wy = b.y + 18; wy < b.y + b.h - 16; wy += 30) {
      for (let wx = b.x + 12; wx < b.x + b.w - 14; wx += 26) {
        const lit = wr() > 0.42;
        ctx.fillStyle = lit ? "#ffd98a" : "#2c2560";
        ctx.fillRect(wx, wy, 13, 17);
      }
    }
  }
  // the one window that changes its mind (drawn over the seeded pattern)
  ctx.fillStyle = alt ? "#2c2560" : "#ffd98a";
  ctx.fillRect(440, 306, 13, 17);
  ring(ctx, 446, 314, 0.1, "rgba(0,0,0,0)", 1);

  // water tower with a flag
  ctx.fillStyle = "#2c1e14";
  ctx.beginPath();
  ctx.moveTo(516, 300); ctx.lineTo(584, 300); ctx.lineTo(576, 356); ctx.lineTo(524, 356);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(510, 302); ctx.lineTo(550, 272); ctx.lineTo(590, 302); ctx.closePath();
  ctx.fillStyle = "#4a2f16"; ctx.fill();
  line(ctx, 550, 272, 550, 240, "#d9c9a8", 3.5);
  if (!alt) {
    ctx.beginPath(); ctx.moveTo(550, 240); ctx.lineTo(578, 248); ctx.lineTo(550, 257);
    ctx.closePath(); ctx.fillStyle = "#e4572e"; ctx.fill();
  }
  line(ctx, 528, 356, 522, 402, "#2c1e14", 7);
  line(ctx, 572, 356, 578, 402, "#2c1e14", 7);

  // rooftop parapet, banner, bulbs, telescope
  ground(ctx, PANEL_W, 478, PANEL_H, "#1c1444");
  ctx.fillStyle = "#2c2060"; ctx.fillRect(0, 462, PANEL_W, 18);
  bulbString(ctx, 8, 452, 592, 452, 16, 15, alt ? 10 : -1);
  const flagColors = ["#e4572e", "#ffb84d", "#2e9e8e", "#e87aa1", "#7ac7e8"];
  for (let i = 0; i < 9; i++) {
    if (alt && i === 5) continue;
    const x = 316 + i * 30, y = 420 + Math.sin(i / 8 * Math.PI) * 10;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 24, y + 3); ctx.lineTo(x + 12, y + 26);
    ctx.closePath(); ctx.fillStyle = flagColors[i % flagColors.length]; ctx.fill();
  }
  line(ctx, 310, 418, 580, 428, "rgba(240,235,255,.5)", 2);
  // telescope aimed at the show
  ctx.save(); ctx.translate(84, 442); ctx.rotate(alt ? -0.28 : -0.62);
  rr(ctx, -8, -13, 92, 26, 12); ctx.fillStyle = "#c9a15c"; ctx.fill();
  ctx.fillStyle = "#8a5a2b"; ctx.fillRect(64, -15, 16, 30);
  ctx.fillStyle = "#7ac7e8"; ctx.fillRect(78, -10, 5, 20);
  ctx.restore();
  line(ctx, 84, 442, 58, 492, "#3a3a44", 6);
  line(ctx, 84, 442, 112, 492, "#3a3a44", 6);
  line(ctx, 84, 442, 84, 494, "#3a3a44", 6);
  cat(ctx, 238, 452, 20, "#120e2c", "#ffd98a");
}
const scene6 = {
  id: "rooftop-fireworks", name: "Rooftop Fireworks", time: 130,
  sub: "The finale: the whole sky is in on the lie.",
  diffs: [
    d(66, 62, 40, "the moon waned to a crescent"),
    d(252, 92, 48, "a whole firework never burst"),
    d(428, 132, 62, "the big burst turned teal"),
    d(536, 252, 50, "the violet burst turned pink"),
    d(264, 396, 38, "one ferris cabin was painted white"),
    d(446, 314, 32, "one lit window went dark"),
    d(564, 248, 34, "the water-tower flag is gone"),
    d(466, 442, 36, "a banner flag was snipped away"),
    d(412, 470, 32, "a rooftop bulb went dark"),
    d(112, 420, 42, "the telescope swung to a new star"),
  ],
  draw: rooftop,
};

export const SCENES = [scene1, scene2, scene3, scene4, scene5, scene6];

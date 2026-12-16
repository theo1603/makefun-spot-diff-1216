// game.js — Lantern Row's conductor: state, input, timer, markers, overlays.
// The pictures themselves live in scenes.js; this file only runs the hunt.

import { SCENES, PANEL_W, PANEL_H } from "./scenes.js";
import {
  chimeFound, knockWrong, shimmerHint, fanfareWin, sighLose, tickClock,
  setSoundEnabled, soundEnabled,
} from "./audio.js";

const canvas = document.getElementById("stage");
const ctx = canvas.getContext("2d");
const $ = (id) => document.getElementById(id);
const PANEL_X = [18, 642];
const PANEL_Y = 52;

const state = {
  mode: "menu",           // menu | playing | won | lost
  scene: 0,
  found: new Set(),
  hints: 3,
  wrong: 0,
  streak: 0,
  bestStreak: 0,
  timeLeft: 0,
  banked: 0,              // score locked in from cleared stalls
  sceneScore: 0,
  stars: SCENES.map(() => 0),
  wrongMarks: [],         // {panel,x,y,until}
  hintPulse: null,        // {diff,until}
  reveal: false,
  cursor: { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  lastTickSecond: -1,
};

/* ---------------- scene flow ---------------- */
function startScene(index) {
  state.scene = index;
  state.mode = "playing";
  state.found = new Set();
  state.hints = 3;
  state.wrong = 0;
  state.streak = 0;
  state.sceneScore = 0;
  state.timeLeft = SCENES[index].time;
  state.wrongMarks = [];
  state.hintPulse = null;
  state.reveal = false;
  state.lastTickSecond = -1;
  state.cursor.visible = false;
  $("menu").classList.add("hidden");
  $("result").classList.add("hidden");
  say(`${SCENES[index].name}: ${SCENES[index].diffs.length} differences hide in the twin. Click either picture.`);
  syncHud();
  canvas.focus({ preventScroll: true });
}
function showMenu() {
  state.mode = "menu";
  buildCards();
  $("result").classList.add("hidden");
  $("menu").classList.remove("hidden");
  say("Pick a stall to begin the hunt.");
  syncHud();
}
function finishScene(won) {
  state.mode = won ? "won" : "lost";
  state.reveal = !won;
  const scene = SCENES[state.scene];
  if (won) {
    const timeBonus = Math.round(state.timeLeft) * 5;
    state.sceneScore += timeBonus;
    state.banked += state.sceneScore;
    state.sceneScore = 0; // banked now carries it; HUD adds the two
    const stars = state.wrong === 0 && state.hints === 3 ? 3
      : state.wrong <= 3 ? 2 : 1;
    state.stars[state.scene] = Math.max(state.stars[state.scene], stars);
    fanfareWin();
    $("resultEyebrow").textContent = `${scene.name} cleared`;
    $("resultTitle").textContent = "Every lie found.";
    $("resultLine").textContent =
      `${scene.diffs.length} differences, ${state.wrong} wrong click${state.wrong === 1 ? "" : "s"}, ` +
      `${Math.ceil(state.timeLeft)}s to spare (+${timeBonus} time bonus). Score ${state.banked}.`;
    $("resultStars").innerHTML = [1, 2, 3]
      .map((n) => `<span class="${n <= stars ? "lit" : ""}">★</span>`).join("");
    $("nextBtn").textContent = state.scene < SCENES.length - 1 ? "Next stall" : "Back to the stalls";
    say(`${scene.name} cleared — ${stars} star${stars === 1 ? "" : "s"}.`);
  } else {
    sighLose();
    const left = scene.diffs.length - state.found.size;
    $("resultEyebrow").textContent = "The market clock ran out";
    $("resultTitle").textContent = "The twin keeps its secrets…";
    $("resultLine").textContent =
      `${left} difference${left === 1 ? "" : "s"} stayed hidden — they are ringed in dashed white. ` +
      `Found ${state.found.size} of ${scene.diffs.length}.`;
    $("resultStars").innerHTML = [1, 2, 3].map(() => "<span>★</span>").join("");
    $("nextBtn").textContent = "Try this stall again";
    say(`Time! ${left} still hidden, now ringed for you.`);
  }
  $("result").classList.remove("hidden");
  syncHud();
}

/* ---------------- the hunt ---------------- */
function markAt(panel, x, y) {
  if (state.mode !== "playing") return false;
  const scene = SCENES[state.scene];
  const hit = scene.diffs.findIndex((diff, i) =>
    !state.found.has(i) && Math.hypot(diff.x - x, diff.y - y) <= diff.r);
  if (hit >= 0) {
    state.found.add(hit);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = 100 + (state.streak - 1) * 25;
    state.sceneScore += gained;
    chimeFound(state.streak);
    const left = scene.diffs.length - state.found.size;
    say(left === 0
      ? `Found: ${scene.diffs[hit].label}. That was the last one!`
      : `Found: ${scene.diffs[hit].label}. +${gained} · ${left} still hiding.`);
    if (left === 0) finishScene(true);
    syncHud();
    return true;
  }
  // already-found ring? forgive the click
  const forgiven = scene.diffs.some((diff, i) =>
    state.found.has(i) && Math.hypot(diff.x - x, diff.y - y) <= diff.r);
  if (forgiven) { say("Already found that one — keep hunting."); return false; }
  state.wrong += 1;
  state.streak = 0;
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.wrongMarks.push({ panel, x, y, until: performance.now() + 900 });
  knockWrong();
  say("Nothing there — the clock eats five seconds.");
  if (state.timeLeft <= 0) finishScene(false);
  syncHud();
  return false;
}
function useHint() {
  if (state.mode !== "playing" || state.hints <= 0) return;
  const scene = SCENES[state.scene];
  const hidden = scene.diffs.map((_, i) => i).filter((i) => !state.found.has(i));
  if (!hidden.length) return;
  const pick = hidden[Math.floor(Math.random() * hidden.length)];
  state.hints -= 1;
  state.sceneScore = Math.max(0, state.sceneScore - 30);
  state.hintPulse = { diff: scene.diffs[pick], until: performance.now() + 2400 };
  shimmerHint();
  say(`A hint lantern flares over one hiding place. ${state.hints} left.`);
  syncHud();
}

/* ---------------- HUD ---------------- */
function say(message) { $("ticker").textContent = message; }
function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
function syncHud() {
  const scene = SCENES[state.scene];
  const left = scene.diffs.length - state.found.size;
  $("sceneLabel").textContent = state.mode === "menu"
    ? "Night-market spot the difference"
    : `Stall ${state.scene + 1} of ${SCENES.length} · ${scene.name}`;
  $("remainingCount").textContent = left;
  $("remaining").classList.toggle("done", left === 0 && state.mode !== "menu");
  $("foundStat").textContent = `${state.found.size} / ${scene.diffs.length}`;
  $("scoreStat").textContent = state.banked + state.sceneScore;
  $("streakStat").textContent = state.streak > 1 ? `×${state.streak}` : "—";
  $("timeStat").textContent = fmtTime(state.timeLeft);
  const frac = scene.time ? state.timeLeft / scene.time : 0;
  $("timerBar").style.width = `${Math.max(0, Math.min(1, frac)) * 100}%`;
  $("timerBar").classList.toggle("low", state.timeLeft <= 20 && state.mode === "playing");
  $("hintPips").textContent = "●".repeat(state.hints) + "○".repeat(3 - state.hints);
  $("hintBtn").disabled = state.mode !== "playing" || state.hints <= 0;
}
function buildCards() {
  $("sceneCards").innerHTML = "";
  SCENES.forEach((scene, i) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "scene-card";
    const stars = "★".repeat(state.stars[i]) + "☆".repeat(3 - state.stars[i]);
    card.innerHTML =
      `<span class="no">Stall ${i + 1}</span><h3>${scene.name}</h3><p>${scene.sub}</p>` +
      `<p class="meta">${scene.diffs.length} differences · ${fmtTime(scene.time)} · ${stars}</p>`;
    card.addEventListener("click", () => startScene(i));
    $("sceneCards").appendChild(card);
  });
}

/* ---------------- drawing the stage ---------------- */
function drawPanel(panel, now) {
  const scene = SCENES[state.scene];
  const ox = PANEL_X[panel];
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(ox, PANEL_Y, PANEL_W, PANEL_H, 14);
  ctx.clip();
  ctx.translate(ox, PANEL_Y);
  scene.draw(ctx, panel === 1);
  // found markers ring the lie in both pictures
  for (const i of state.found) markerRing(scene.diffs[i], now, false);
  if (state.reveal) {
    scene.diffs.forEach((diff, i) => { if (!state.found.has(i)) markerRing(diff, now, true); });
  }
  if (state.hintPulse && now < state.hintPulse.until) {
    const diff = state.hintPulse.diff;
    const pulse = 1 + Math.sin(now / 130) * 0.16;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, diff.r * 1.25 * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,217,138,.95)"; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, diff.r * 1.55 * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,184,77,.45)"; ctx.lineWidth = 3; ctx.stroke();
  }
  for (const mark of state.wrongMarks) {
    if (mark.panel !== panel || now > mark.until) continue;
    const fade = (mark.until - now) / 900;
    ctx.strokeStyle = `rgba(255,90,70,${fade})`;
    ctx.lineWidth = 6; ctx.lineCap = "round";
    for (const [dx, dy] of [[-1, -1], [1, 1], [1, -1], [-1, 1]]) {
      ctx.beginPath();
      ctx.moveTo(mark.x, mark.y);
      ctx.lineTo(mark.x + dx * 17, mark.y + dy * 17);
      ctx.stroke();
    }
  }
  if (state.cursor.visible && state.cursor.panel === panel && state.mode === "playing") {
    const { x, y } = state.cursor;
    ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.strokeStyle = "#fff3d6"; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(201,58,34,.9)"; ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 7]); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "#fff3d6";
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // frame + caption
  ctx.beginPath();
  ctx.roundRect(ox, PANEL_Y, PANEL_W, PANEL_H, 14);
  ctx.strokeStyle = panel === 0 ? "#574e9e" : "#c93a22";
  ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = panel === 0 ? "#cfc6f2" : "#ffb84d";
  ctx.font = "bold 19px Georgia, serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(panel === 0 ? "· THE STALL ·" : "· ITS LYING TWIN ·", ox + PANEL_W / 2, 28);
}
function markerRing(diff, now, dashed) {
  const breathe = 1 + Math.sin(now / 420 + diff.x) * 0.045;
  const r = Math.min(diff.r + 5, diff.y - 3, 517 - diff.y) * breathe;
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = dashed ? "rgba(255,255,255,.92)" : "#ffb84d";
  ctx.lineWidth = 5;
  if (dashed) ctx.setLineDash([9, 8]);
  ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r + 4, 0, Math.PI * 2);
  ctx.strokeStyle = dashed ? "rgba(20,16,50,.55)" : "rgba(201,58,34,.85)";
  ctx.lineWidth = 2.4; ctx.stroke();
  if (!dashed) { // a little star pin at the top of the ring
    const sx = diff.x, sy = diff.y - r;
    ctx.fillStyle = "#fff3d6";
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const rad = i % 2 ? 4.5 : 10;
      const px = sx + Math.cos(a) * rad, py = sy + Math.sin(a) * rad;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#c93a22"; ctx.lineWidth = 1.6; ctx.stroke();
  }
}
function drawStage(now) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0, "#1d1850"); g.addColorStop(1, "#141033");
  ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawPanel(0, now);
  drawPanel(1, now);
  ctx.fillStyle = "#a99ede";
  ctx.font = "italic 16px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("click a difference in either picture — wrong clicks cost 5 seconds", canvas.width / 2, 588);
}

/* ---------------- loop ---------------- */
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.mode === "playing") {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole <= 10 && whole > 0 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      tickClock();
    }
    if (state.timeLeft <= 0) { state.timeLeft = 0; finishScene(false); }
    syncHud();
  }
  state.wrongMarks = state.wrongMarks.filter((m) => now < m.until);
  drawStage(now);
  requestAnimationFrame(frame);
}

/* ---------------- input ---------------- */
function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}
canvas.addEventListener("pointerdown", (event) => {
  const p = canvasPoint(event);
  for (let panel = 0; panel < 2; panel++) {
    const x = p.x - PANEL_X[panel], y = p.y - PANEL_Y;
    if (x >= 0 && x <= PANEL_W && y >= 0 && y <= PANEL_H) {
      state.cursor = { panel, x, y, visible: false };
      markAt(panel, x, y);
      return;
    }
  }
});
document.addEventListener("keydown", (event) => {
  const key = event.key;
  if (state.mode === "menu" && /^[1-6]$/.test(key)) { startScene(Number(key) - 1); return; }
  if (key === "Escape") { showMenu(); return; }
  if (key === "h" || key === "H") { useHint(); return; }
  if (key === "r" || key === "R") { if (state.mode !== "menu") startScene(state.scene); return; }
  if (key === "m" || key === "M") { toggleSound(); return; }
  if (state.mode !== "playing") return;
  const step = event.shiftKey ? 42 : 14;
  const c = state.cursor;
  if (key.startsWith("Arrow")) {
    event.preventDefault();
    c.visible = true;
    if (key === "ArrowLeft") c.x -= step;
    if (key === "ArrowRight") c.x += step;
    if (key === "ArrowUp") c.y -= step;
    if (key === "ArrowDown") c.y += step;
    if (c.x < 0 && c.panel === 1) { c.panel = 0; c.x += PANEL_W; }
    if (c.x > PANEL_W && c.panel === 0) { c.panel = 1; c.x -= PANEL_W; }
    c.x = Math.max(0, Math.min(PANEL_W, c.x));
    c.y = Math.max(0, Math.min(PANEL_H, c.y));
  } else if (key === "Enter" || key === " ") {
    if (document.activeElement === canvas || c.visible) {
      event.preventDefault();
      c.visible = true;
      markAt(c.panel, c.x, c.y);
    }
  } else if (key === "Tab") {
    event.preventDefault();
    c.panel = 1 - c.panel;
    c.visible = true;
  }
});
function toggleSound() {
  setSoundEnabled(!soundEnabled());
  $("soundBtn").textContent = soundEnabled() ? "Sound on" : "Sound off";
  $("soundBtn").setAttribute("aria-pressed", String(soundEnabled()));
}
$("hintBtn").addEventListener("click", useHint);
$("restartBtn").addEventListener("click", () => { if (state.mode !== "menu") startScene(state.scene); });
$("menuBtn").addEventListener("click", showMenu);
$("soundBtn").addEventListener("click", toggleSound);
$("againBtn").addEventListener("click", () => startScene(state.scene));
$("resultMenuBtn").addEventListener("click", showMenu);
$("nextBtn").addEventListener("click", () => {
  if (state.mode === "won" && state.scene < SCENES.length - 1) startScene(state.scene + 1);
  else if (state.mode === "lost") startScene(state.scene);
  else showMenu();
});

/* ---------------- screenshot staging + test hooks ----------------
   ?shot=cover|scene|menu|win poses a real game state (found markers are
   earned through markAt itself) so screenshots show the game as played. */
function stageShot(name) {
  if (name === "menu") { showMenu(); return; }
  if (name === "cover") {
    startScene(0);
    for (const i of [2, 4, 6]) { const d = SCENES[0].diffs[i]; markAt(1, d.x, d.y); }
    state.timeLeft = 104;
  } else if (name === "scene") {
    startScene(3);
    for (const i of [0, 3, 4, 7]) { const d = SCENES[3].diffs[i]; markAt(0, d.x, d.y); }
    state.timeLeft = 83;
  } else if (name === "win") {
    startScene(1);
    const diffs = SCENES[1].diffs;
    for (const d of diffs.slice(0, -1)) markAt(1, d.x, d.y);
    state.timeLeft = 61;
    markAt(1, diffs[diffs.length - 1].x, diffs[diffs.length - 1].y);
  }
  syncHud();
}
window.__lanternRow = {
  start: startScene,
  mark: markAt,
  hint: useHint,
  state: () => ({
    mode: state.mode, scene: state.scene,
    found: state.found.size, total: SCENES[state.scene].diffs.length,
    hints: state.hints, wrong: state.wrong,
    score: state.banked + state.sceneScore, timeLeft: state.timeLeft,
  }),
};

const shot = new URLSearchParams(location.search).get("shot");
if (shot) stageShot(shot); else showMenu();
syncHud();
requestAnimationFrame(frame);

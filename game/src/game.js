// Second Glance — game state, input, timer, hints and scoring.
// Two near-identical pictures sit side by side; click (or move the
// keyboard cursor and press Enter) on every place they differ.

import { SCENES } from "./scenes.js";
import { pictureSvg, ringMarker, missMarker, remainingDots } from "./render.js";

const $ = (id) => document.getElementById(id);
const panels = { left: $("left"), right: $("right") };

const state = {
  scene: 0,
  found: new Set(),
  score: 0,
  combo: 0,
  mistakes: 0,
  hints: 3,
  secondsLeft: 0,
  playing: false,
  paused: false,
  timer: null,
  cursor: { x: 50, y: 50 },
  best: Number(localStorage.getItem("second-glance-best") || 0),
};

let audio = null;
function beep(frequency, seconds = 0.12) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.frequency.value = frequency;
    osc.type = "sine";
    gain.gain.setValueAtTime(0.12, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + seconds);
    osc.connect(gain).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + seconds);
  } catch { /* sound is decoration; the game plays without it */ }
}

function currentScene() {
  return SCENES[state.scene];
}

function remaining() {
  return currentScene().diffs.length - state.found.size;
}

function render() {
  const scene = currentScene();
  panels.left.innerHTML = `<span class="tag">Original</span>` + pictureSvg(scene, false);
  panels.right.innerHTML = `<span class="tag">Changed</span>` + pictureSvg(scene, true);
  for (const index of state.found) {
    const diff = scene.diffs[index];
    panels.left.appendChild(ringMarker(scene, diff));
    panels.right.appendChild(ringMarker(scene, diff));
  }
  const cursor = document.createElement("div");
  cursor.className = "cursor";
  cursor.style.left = `${state.cursor.x}%`;
  cursor.style.top = `${state.cursor.y}%`;
  panels.right.appendChild(cursor);

  $("scene-name").textContent = `${state.scene + 1}. ${scene.name}`;
  $("found").textContent = state.found.size;
  $("total").textContent = scene.diffs.length;
  $("remain").textContent = remaining();
  $("dots").innerHTML = remainingDots(scene.diffs.length, state.found.size);
  $("time").textContent = state.secondsLeft;
  $("score").textContent = state.score;
  $("hints").textContent = state.hints;
  $("best").textContent = state.best;
  $("time-pill").classList.toggle("urgent", state.playing && state.secondsLeft <= 10);
}

function say(message) {
  $("msg").textContent = message;
}

function startScene(index, keepScore = true) {
  state.scene = index;
  state.found = new Set();
  state.combo = 0;
  state.mistakes = 0;
  state.hints = 3;
  if (!keepScore) state.score = 0;
  state.secondsLeft = currentScene().time;
  state.playing = true;
  state.paused = false;
  $("pause").textContent = "⏸ Pause";
  document.body.classList.remove("paused");
  $("start").textContent = "Restart scene";
  say(`Find all ${currentScene().diffs.length} differences!`);
  clearInterval(state.timer);
  state.timer = setInterval(tick, 1000);
  render();
}

function togglePause() {
  if (!state.playing) return;
  state.paused = !state.paused;
  $("pause").textContent = state.paused ? "▶ Resume" : "⏸ Pause";
  say(state.paused
    ? "Paused — the clock is stopped. Press Resume (or P) to keep hunting."
    : `Back to it — ${remaining()} still hiding!`);
  document.body.classList.toggle("paused", state.paused);
}

function tick() {
  if (!state.playing || state.paused) return;
  state.secondsLeft -= 1;
  if (state.secondsLeft <= 0) {
    state.secondsLeft = 0;
    state.playing = false;
    clearInterval(state.timer);
    say(`⏰ Time up — ${remaining()} still hiding. Press Restart scene to retry.`);
    beep(180, 0.35);
  }
  render();
}

function finishScene() {
  state.playing = false;
  clearInterval(state.timer);
  const bonus = state.secondsLeft * 10;
  state.score += bonus;
  if (state.score > state.best) {
    state.best = state.score;
    localStorage.setItem("second-glance-best", String(state.best));
  }
  beep(660, 0.18);
  setTimeout(() => beep(880, 0.25), 160);
  if (state.scene === SCENES.length - 1) {
    say(`🏆 You finished every scene! Final score ${state.score} (time bonus +${bonus}).`);
    $("start").textContent = "Play again";
  } else {
    say(`🎉 Scene clear! Time bonus +${bonus}. Press Next scene.`);
    $("start").textContent = "Next scene";
  }
  render();
}

function guess(x, y, panel) {
  if (!state.playing || state.paused) return;
  const scene = currentScene();
  for (let i = 0; i < scene.diffs.length; i++) {
    if (state.found.has(i)) continue;
    const [, itemX, itemY] = scene.items[scene.diffs[i].item];
    if (Math.hypot(x - itemX, y - itemY) < 9) {
      state.found.add(i);
      state.combo += 1;
      const points = 100 + (state.combo - 1) * 25;
      state.score += points;
      beep(520 + state.combo * 60);
      say(`✅ Found one! +${points} — ${remaining()} to go.`);
      render();
      if (remaining() === 0) finishScene();
      return;
    }
  }
  state.combo = 0;
  state.mistakes += 1;
  state.secondsLeft = Math.max(0, state.secondsLeft - 5);
  beep(200, 0.15);
  say(`✕ Not there — minus 5 seconds. ${remaining()} still to find.`);
  render();
  panel.appendChild(missMarker(x, y));
  if (state.secondsLeft === 0) tick();
}

function panelClick(event) {
  const rect = event.currentTarget.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * 100;
  const y = ((event.clientY - rect.top) / rect.height) * 100;
  state.cursor = { x, y };
  guess(x, y, event.currentTarget);
}

function useHint() {
  if (!state.playing || state.hints <= 0) return;
  const scene = currentScene();
  const hidden = scene.diffs.findIndex((_, i) => !state.found.has(i));
  if (hidden < 0) return;
  state.hints -= 1;
  state.score = Math.max(0, state.score - 50);
  const diff = scene.diffs[hidden];
  panels.left.appendChild(ringMarker(scene, diff, "hint-ring"));
  panels.right.appendChild(ringMarker(scene, diff, "hint-ring"));
  say(`💡 Hint: look inside the pulsing ring. ${remaining()} to go.`);
  $("hints").textContent = state.hints;
  $("score").textContent = state.score;
}

function onKey(event) {
  const step = event.shiftKey ? 2 : 5;
  if (event.key === "ArrowLeft") state.cursor.x = Math.max(2, state.cursor.x - step);
  else if (event.key === "ArrowRight") state.cursor.x = Math.min(98, state.cursor.x + step);
  else if (event.key === "ArrowUp") state.cursor.y = Math.max(2, state.cursor.y - step);
  else if (event.key === "ArrowDown") state.cursor.y = Math.min(98, state.cursor.y + step);
  else if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    guess(state.cursor.x, state.cursor.y, panels.right);
    return;
  } else if (event.key.toLowerCase() === "h") {
    useHint();
    return;
  } else if (event.key.toLowerCase() === "p") {
    togglePause();
    return;
  } else return;
  event.preventDefault();
  render();
}

panels.left.addEventListener("click", panelClick);
panels.right.addEventListener("click", panelClick);
document.addEventListener("keydown", onKey);
$("hint").addEventListener("click", useHint);
$("pause").addEventListener("click", togglePause);
$("start").addEventListener("click", () => {
  const label = $("start").textContent;
  if (label === "Next scene") startScene(state.scene + 1);
  else if (label === "Play again") startScene(0, false);
  else startScene(state.scene, state.score > 0 && label !== "Start game" ? true : label === "Restart scene");
});

// Screenshot poses: ?shot=1..4 renders a real mid-game state of the
// game's own code (found rings, several unfound, remaining counter),
// so the maker's screenshots show the game exactly as it plays.
const shot = new URLSearchParams(location.search).get("shot");
if (shot) {
  const poses = {
    1: { scene: 0, found: [0, 1], score: 225, secondsLeft: 58, hints: 3 },
    2: { scene: 2, found: [0, 1, 4], score: 975, secondsLeft: 44, hints: 2 },
    3: { scene: 4, found: [0, 2, 3], score: 1650, secondsLeft: 37, hints: 1 },
    4: { scene: 5, found: [1, 3, 4, 6], score: 2400, secondsLeft: 29, hints: 2 },
  };
  const pose = poses[shot] || poses[1];
  state.scene = pose.scene;
  state.found = new Set(pose.found);
  state.score = pose.score;
  state.secondsLeft = pose.secondsLeft;
  state.hints = pose.hints;
  state.playing = true;
  $("start").textContent = "Restart scene";
  say(`Find all ${currentScene().diffs.length} differences — ${remaining()} still hiding!`);
  render();
} else {
  state.secondsLeft = currentScene().time;
  say("Press Start game, then click every place the two pictures differ.");
  render();
}

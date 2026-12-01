// NEON STACK RUSH — a one-prompt tower stacking game.
// A glowing block slides across the top of the tower. Drop it with a tap,
// a click or the space bar. Whatever hangs over the edge is sliced away,
// so the tower only survives while your timing does. Land a block flush
// with the one below and the combo climbs: three perfect drops in a row
// even win a slice of width back. Stack 14 blocks to complete the rush.
//
// This file holds the whole game: pure logic first (no DOM), then the
// canvas presentation for the browser. The logic half is exported so a
// headless run can play the exact same game the browser shows.

"use strict";

const FIELD_W = 720; // logical playfield width
const BLOCK_H = 46; // every block is this tall
const BASE_W = 430; // the first block starts this wide
const BASE_X = (FIELD_W - BASE_W) / 2;
const WIN_HEIGHT = 14; // blocks needed to complete the rush
const PERFECT_TOLERANCE = 14; // px of misalignment that still counts as flush
const GROW_BACK = 18; // px regained on a 3-perfect streak

const PALETTE = [
  "#22d3ee", "#38bdf8", "#818cf8", "#c084fc", "#f472b6",
  "#fb7185", "#fbbf24", "#a3e635", "#34d399", "#2dd4bf",
];

function colorForLevel(level) {
  return PALETTE[level % PALETTE.length];
}

class StackRush {
  constructor() {
    this.reset();
  }

  reset() {
    this.stack = [{ x: BASE_X, w: BASE_W, level: 0 }];
    this.level = 0;
    this.score = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.perfects = 0;
    this.over = false;
    this.won = false;
    this.lastEvent = "ready";
    this.spawnSlider();
  }

  spawnSlider() {
    const top = this.stack[this.stack.length - 1];
    const speed = 265 + this.level * 26; // px per second, ramps with height
    this.slider = {
      x: -top.w + 40,
      w: top.w,
      dir: 1,
      speed,
      level: this.level + 1,
    };
  }

  // Advance the sliding block. dt is in seconds.
  tick(dt) {
    if (this.over || this.won) return;
    const s = this.slider;
    s.x += s.dir * s.speed * dt;
    if (s.x + s.w > FIELD_W) {
      s.x = FIELD_W - s.w;
      s.dir = -1;
    } else if (s.x < 0) {
      s.x = 0;
      s.dir = 1;
    }
  }

  // Drop the sliding block onto the tower. Returns the event name.
  drop() {
    if (this.over || this.won) return "ignored";
    const top = this.stack[this.stack.length - 1];
    const s = this.slider;
    const left = Math.max(s.x, top.x);
    const right = Math.min(s.x + s.w, top.x + top.w);
    const overlap = right - left;

    if (overlap <= 0) {
      this.over = true;
      this.lastEvent = "missed";
      return "missed";
    }

    const offset = s.x - top.x;
    if (Math.abs(offset) <= PERFECT_TOLERANCE) {
      // Flush landing: snap, grow the combo, maybe win width back.
      this.combo += 1;
      this.perfects += 1;
      this.bestCombo = Math.max(this.bestCombo, this.combo);
      let w = top.w;
      let x = top.x;
      if (this.combo > 0 && this.combo % 3 === 0 && w < BASE_W) {
        w = Math.min(BASE_W, w + GROW_BACK);
        x = Math.max(0, Math.min(FIELD_W - w, x - GROW_BACK / 2));
      }
      this.stack.push({ x, w, level: s.level });
      this.score += 100 + this.combo * 25;
      this.lastEvent = "perfect";
    } else {
      // Sloppy landing: the overhang is sliced off and falls away.
      this.combo = 0;
      this.stack.push({ x: left, w: overlap, level: s.level });
      this.score += 100;
      this.lastEvent = "trimmed";
    }

    this.level += 1;
    if (this.stack.length - 1 >= WIN_HEIGHT) {
      this.won = true;
      this.score += 500;
      this.lastEvent = "won";
      return this.lastEvent;
    }
    this.spawnSlider();
    return this.lastEvent;
  }
}

// ---------------------------------------------------------------------
// Browser presentation. Skipped entirely when there is no document
// (the headless simulation imports only the logic above).
// ---------------------------------------------------------------------

function startBrowserGame() {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const game = new StackRush();
  const VIEW_H = 980;
  let shake = 0;
  let flash = "";
  let flashUntil = 0;
  let falling = null; // the sliced-off piece, tumbling away

  function dropAndReact() {
    const before = game.slider ? { ...game.slider } : null;
    const topBefore = game.stack[game.stack.length - 1];
    const event = game.drop();
    if (event === "trimmed" && before) {
      const keptLeft = Math.max(before.x, topBefore.x);
      const keptRight = Math.min(before.x + before.w, topBefore.x + topBefore.w);
      const piece =
        before.x < keptLeft
          ? { x: before.x, w: keptLeft - before.x }
          : { x: keptRight, w: before.x + before.w - keptRight };
      if (piece.w > 0) falling = { ...piece, y: 0, vy: 0, level: before.level };
      shake = 7;
    }
    if (event === "perfect") {
      flash = game.combo > 1 ? `PERFECT x${game.combo}` : "PERFECT";
      flashUntil = performance.now() + 650;
    } else if (event === "won") {
      flash = "RUSH COMPLETE!";
      flashUntil = performance.now() + 2400;
    } else if (event === "missed") {
      flash = "GAME OVER — tap to retry";
      flashUntil = performance.now() + 2400;
    }
  }

  function onTap() {
    if (game.over || game.won) {
      game.reset();
      falling = null;
      flash = "";
      return;
    }
    dropAndReact();
  }

  canvas.addEventListener("pointerdown", onTap);
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space") {
      e.preventDefault();
      onTap();
    }
  });

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    game.tick(dt);
    if (falling) {
      falling.vy += 1500 * dt;
      falling.y += falling.vy * dt;
      if (falling.y > VIEW_H) falling = null;
    }
    draw(now);
    requestAnimationFrame(frame);
  }

  function draw(now) {
    ctx.fillStyle = "#070510";
    ctx.fillRect(0, 0, FIELD_W, VIEW_H);
    // faint starfield grid
    ctx.fillStyle = "rgba(148, 130, 255, 0.16)";
    for (let i = 0; i < 40; i++) {
      const sx = (i * 173) % FIELD_W;
      const sy = (i * 271) % VIEW_H;
      ctx.fillRect(sx, sy, 3, 3);
    }

    const rowsVisible = 15;
    const towerTop = VIEW_H - 90; // baseline y of the tower's floor
    const camLevel = Math.max(0, game.stack.length - rowsVisible);
    const baseY = towerTop + camLevel * BLOCK_H;

    function blockRect(b, indexFromBottom) {
      return {
        x: b.x,
        y: baseY - (indexFromBottom + 1) * BLOCK_H,
        w: b.w,
        h: BLOCK_H - 4,
      };
    }

    const ox = shake > 0 ? (Math.random() - 0.5) * shake : 0;
    if (shake > 0) shake *= 0.86;
    ctx.save();
    ctx.translate(ox, 0);

    game.stack.forEach((b, i) => {
      const r = blockRect(b, i);
      ctx.shadowColor = colorForLevel(b.level);
      ctx.shadowBlur = 22;
      ctx.fillStyle = colorForLevel(b.level);
      ctx.fillRect(r.x, r.y, r.w, r.h);
    });
    ctx.shadowBlur = 0;

    if (!game.over && !game.won && game.slider) {
      const topIndex = game.stack.length - 1;
      const r = blockRect(
        { x: game.slider.x, w: game.slider.w, level: game.slider.level },
        topIndex + 1
      );
      ctx.shadowColor = colorForLevel(game.slider.level);
      ctx.shadowBlur = 28;
      ctx.fillStyle = colorForLevel(game.slider.level);
      ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.shadowBlur = 0;
    }

    if (falling) {
      const topIndex = game.stack.length - 1;
      const r = blockRect(
        { x: falling.x, w: falling.w, level: falling.level },
        topIndex
      );
      ctx.fillStyle = colorForLevel(falling.level);
      ctx.globalAlpha = 0.85;
      ctx.fillRect(r.x, r.y + falling.y, r.w, r.h);
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // HUD
    ctx.fillStyle = "#f5f0ff";
    ctx.font = "700 44px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`SCORE ${game.score}`, 28, 64);
    ctx.textAlign = "right";
    ctx.fillStyle = game.combo >= 2 ? "#fbbf24" : "#a89fc7";
    ctx.fillText(game.combo >= 2 ? `COMBO x${game.combo}` : `${game.stack.length - 1}/${WIN_HEIGHT}`, FIELD_W - 28, 64);

    if (flash && now < flashUntil) {
      ctx.textAlign = "center";
      ctx.font = "800 58px system-ui, sans-serif";
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "#e935c1";
      ctx.shadowBlur = 30;
      ctx.fillText(flash, FIELD_W / 2, 190);
      ctx.shadowBlur = 0;
    }

    ctx.textAlign = "center";
    ctx.font = "500 26px system-ui, sans-serif";
    ctx.fillStyle = "#8f86b8";
    ctx.fillText("TAP / SPACE TO DROP", FIELD_W / 2, VIEW_H - 26);
  }

  requestAnimationFrame(frame);
}

if (typeof document !== "undefined") {
  startBrowserGame();
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { StackRush, FIELD_W, BLOCK_H, BASE_W, WIN_HEIGHT, colorForLevel };
}

const COLS = 10;
const ROWS = 20;
const CELL = 20;

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const nextCanvas = document.getElementById("next");
const nextCtx = nextCanvas.getContext("2d");

const scoreEl = document.getElementById("score");
const linesEl = document.getElementById("lines");
const levelEl = document.getElementById("level");
const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlay-title");
const overlaySub = document.getElementById("overlay-sub");
const restartBtn = document.getElementById("restart");

// scoring values for clearing 1, 2, 3, 4 lines at once.
// classic NES tetris uses these as the base before level multiplier,
// here i kept it simple and just multiply by current level.
const LINE_SCORE = [0, 100, 300, 500, 800];

let grid;
let current;
let next;
let score;
let lines;
let level;
let dropTimer;
let lastTick;
let paused;
let dead;
let rafId;

function emptyGrid() {
  const g = [];
  for (let y = 0; y < ROWS; y++) {
    g.push(new Array(COLS).fill(null));
  }
  return g;
}

function spawn() {
  current = next || randomPiece();
  next = randomPiece();
  // start position: roughly centered, top of board
  const w = current.shape[0].length;
  current.x = Math.floor((COLS - w) / 2);
  current.y = 0;
  if (collides(current, current.x, current.y, current.shape)) {
    dead = true;
    showOverlay("game over", "score " + score, true);
  }
  drawNext();
}

function collides(piece, nx, ny, shape) {
  for (let y = 0; y < shape.length; y++) {
    for (let x = 0; x < shape[y].length; x++) {
      if (!shape[y][x]) continue;
      const gx = nx + x;
      const gy = ny + y;
      if (gx < 0 || gx >= COLS || gy >= ROWS) return true;
      if (gy >= 0 && grid[gy][gx]) return true;
    }
  }
  return false;
}

function merge(piece) {
  for (let y = 0; y < piece.shape.length; y++) {
    for (let x = 0; x < piece.shape[y].length; x++) {
      if (piece.shape[y][x]) {
        const gy = piece.y + y;
        const gx = piece.x + x;
        if (gy >= 0) grid[gy][gx] = piece.color;
      }
    }
  }
}

function clearLines() {
  let cleared = 0;
  for (let y = ROWS - 1; y >= 0; y--) {
    if (grid[y].every((c) => c !== null)) {
      grid.splice(y, 1);
      grid.unshift(new Array(COLS).fill(null));
      cleared++;
      // we removed this row, check the same y again
      y++;
    }
  }
  if (cleared > 0) {
    score += LINE_SCORE[cleared] * level;
    lines += cleared;
    const newLevel = Math.floor(lines / 10) + 1;
    if (newLevel !== level) {
      level = newLevel;
    }
    updateHud();
  }
}

// gravity speeds up with level. at level 1 a piece drops once per ~454ms.
// formula: 1000 / (level * 1.2 + 1). gets snappy fast but never zero.
function gravityInterval() {
  return 1000 / (level * 1.2 + 1);
}

function move(dx) {
  if (!collides(current, current.x + dx, current.y, current.shape)) {
    current.x += dx;
  }
}

function softDrop() {
  if (!collides(current, current.x, current.y + 1, current.shape)) {
    current.y++;
    score += 1;
    updateHud();
  } else {
    lockPiece();
  }
}

function hardDrop() {
  let drop = 0;
  while (!collides(current, current.x, current.y + 1, current.shape)) {
    current.y++;
    drop++;
  }
  score += drop * 2;
  updateHud();
  lockPiece();
}

function lockPiece() {
  merge(current);
  clearLines();
  if (!dead) spawn();
}

function rotate() {
  const rotated = rotateCW(current.shape);
  // simple wall kick: try in place, then nudge left, right, up
  const kicks = [0, -1, 1, -2, 2];
  for (const k of kicks) {
    if (!collides(current, current.x + k, current.y, rotated)) {
      current.x += k;
      current.shape = rotated;
      return;
    }
  }
}

function updateHud() {
  scoreEl.textContent = score;
  linesEl.textContent = lines;
  levelEl.textContent = level;
}

function drawCell(c, x, y, size = CELL) {
  c.fillStyle = grid[y] && grid[y][x] ? grid[y][x] : "#000";
}

function draw() {
  // background
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // settled cells
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (grid[y][x]) {
        drawBlock(ctx, x, y, grid[y][x]);
      }
    }
  }

  // active piece
  if (current) {
    for (let y = 0; y < current.shape.length; y++) {
      for (let x = 0; x < current.shape[y].length; x++) {
        if (current.shape[y][x]) {
          drawBlock(ctx, current.x + x, current.y + y, current.color);
        }
      }
    }
  }

  // faint grid lines
  ctx.strokeStyle = "rgba(255,255,255,0.04)";
  ctx.lineWidth = 1;
  for (let x = 1; x < COLS; x++) {
    ctx.beginPath();
    ctx.moveTo(x * CELL + 0.5, 0);
    ctx.lineTo(x * CELL + 0.5, canvas.height);
    ctx.stroke();
  }
  for (let y = 1; y < ROWS; y++) {
    ctx.beginPath();
    ctx.moveTo(0, y * CELL + 0.5);
    ctx.lineTo(canvas.width, y * CELL + 0.5);
    ctx.stroke();
  }
}

function drawBlock(c, x, y, color) {
  const px = x * CELL;
  const py = y * CELL;
  c.fillStyle = color;
  c.fillRect(px, py, CELL, CELL);
  // small inner highlight to give it a slight depth
  c.fillStyle = "rgba(255,255,255,0.15)";
  c.fillRect(px, py, CELL, 3);
  c.fillStyle = "rgba(0,0,0,0.25)";
  c.fillRect(px, py + CELL - 3, CELL, 3);
}

function drawNext() {
  nextCtx.fillStyle = "#000";
  nextCtx.fillRect(0, 0, nextCanvas.width, nextCanvas.height);
  if (!next) return;
  const size = 16;
  const shape = next.shape;
  const w = shape[0].length;
  const h = shape.length;
  const offX = Math.floor((nextCanvas.width - w * size) / 2);
  const offY = Math.floor((nextCanvas.height - h * size) / 2);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (shape[y][x]) {
        nextCtx.fillStyle = next.color;
        nextCtx.fillRect(offX + x * size, offY + y * size, size, size);
        nextCtx.fillStyle = "rgba(255,255,255,0.15)";
        nextCtx.fillRect(offX + x * size, offY + y * size, size, 2);
      }
    }
  }
}

function tick(now) {
  if (!lastTick) lastTick = now;
  const delta = now - lastTick;
  lastTick = now;
  if (!paused && !dead) {
    dropTimer += delta;
    if (dropTimer >= gravityInterval()) {
      dropTimer = 0;
      if (!collides(current, current.x, current.y + 1, current.shape)) {
        current.y++;
      } else {
        lockPiece();
      }
    }
    draw();
  }
  rafId = requestAnimationFrame(tick);
}

function showOverlay(title, sub, withRestart) {
  overlayTitle.textContent = title;
  overlaySub.textContent = sub || "";
  if (withRestart) {
    restartBtn.classList.remove("hidden");
  } else {
    restartBtn.classList.add("hidden");
  }
  overlay.classList.remove("hidden");
}

function hideOverlay() {
  overlay.classList.add("hidden");
}

function reset() {
  grid = emptyGrid();
  score = 0;
  lines = 0;
  level = 1;
  dropTimer = 0;
  lastTick = 0;
  paused = false;
  dead = false;
  next = null;
  spawn();
  updateHud();
  hideOverlay();
}

function togglePause() {
  if (dead) return;
  paused = !paused;
  if (paused) {
    showOverlay("paused", "press p to resume", false);
  } else {
    hideOverlay();
    lastTick = 0;
  }
}

document.addEventListener("keydown", (e) => {
  if (dead) return;
  if (e.key === "p" || e.key === "P") {
    togglePause();
    return;
  }
  if (paused) return;
  switch (e.key) {
    case "ArrowLeft":
      move(-1);
      e.preventDefault();
      break;
    case "ArrowRight":
      move(1);
      e.preventDefault();
      break;
    case "ArrowDown":
      softDrop();
      e.preventDefault();
      break;
    case "ArrowUp":
      rotate();
      e.preventDefault();
      break;
    case " ":
      hardDrop();
      e.preventDefault();
      break;
  }
});

restartBtn.addEventListener("click", () => {
  reset();
});

reset();
rafId = requestAnimationFrame(tick);

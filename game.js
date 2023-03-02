const COLS = 10;
const ROWS = 20;
const CELL = 20;

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");

let grid;
let current;
let dropTimer;
let lastTick;
let rafId;

function emptyGrid() {
  const g = [];
  for (let y = 0; y < ROWS; y++) {
    g.push(new Array(COLS).fill(null));
  }
  return g;
}

function spawn() {
  current = randomPiece();
  const w = current.shape[0].length;
  current.x = Math.floor((COLS - w) / 2);
  current.y = 0;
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
  for (let y = ROWS - 1; y >= 0; y--) {
    if (grid[y].every((c) => c !== null)) {
      grid.splice(y, 1);
      grid.unshift(new Array(COLS).fill(null));
      // we removed this row, check the same y again
      y++;
    }
  }
}

function move(dx) {
  if (!collides(current, current.x + dx, current.y, current.shape)) {
    current.x += dx;
  }
}

function softDrop() {
  if (!collides(current, current.x, current.y + 1, current.shape)) {
    current.y++;
  } else {
    lockPiece();
  }
}

function lockPiece() {
  merge(current);
  clearLines();
  spawn();
}

function rotate() {
  const rotated = rotateCW(current.shape);
  // simple wall kick: try in place, then nudge left, right
  const kicks = [0, -1, 1, -2, 2];
  for (const k of kicks) {
    if (!collides(current, current.x + k, current.y, rotated)) {
      current.x += k;
      current.shape = rotated;
      return;
    }
  }
}

function drawBlock(x, y, color) {
  const px = x * CELL;
  const py = y * CELL;
  ctx.fillStyle = color;
  ctx.fillRect(px, py, CELL, CELL);
  ctx.fillStyle = "rgba(255,255,255,0.15)";
  ctx.fillRect(px, py, CELL, 3);
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.fillRect(px, py + CELL - 3, CELL, 3);
}

function draw() {
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (grid[y][x]) {
        drawBlock(x, y, grid[y][x]);
      }
    }
  }

  if (current) {
    for (let y = 0; y < current.shape.length; y++) {
      for (let x = 0; x < current.shape[y].length; x++) {
        if (current.shape[y][x]) {
          drawBlock(current.x + x, current.y + y, current.color);
        }
      }
    }
  }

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

// fixed gravity for now, will tie this to a level later
const GRAVITY_MS = 500;

function tick(now) {
  if (!lastTick) lastTick = now;
  const delta = now - lastTick;
  lastTick = now;
  dropTimer += delta;
  if (dropTimer >= GRAVITY_MS) {
    dropTimer = 0;
    if (!collides(current, current.x, current.y + 1, current.shape)) {
      current.y++;
    } else {
      lockPiece();
    }
  }
  draw();
  rafId = requestAnimationFrame(tick);
}

document.addEventListener("keydown", (e) => {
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
  }
});

grid = emptyGrid();
dropTimer = 0;
lastTick = 0;
spawn();
rafId = requestAnimationFrame(tick);

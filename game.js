const COLS = 10;
const ROWS = 20;
const CELL = 20;

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");

let grid;
let current;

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

  // faint grid lines so the play area reads as a grid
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

grid = emptyGrid();
spawn();
draw();

// the seven standard tetrominoes. each shape is a square matrix of 0/1.
// keeping them square makes rotation a clean transpose + reverse rows.

const PIECES = {
  I: {
    color: "#4ec9d0",
    shape: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
  },
  O: {
    color: "#f0d048",
    shape: [
      [1, 1],
      [1, 1],
    ],
  },
  T: {
    color: "#b667d6",
    shape: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
  },
  S: {
    color: "#67c969",
    shape: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0],
    ],
  },
  Z: {
    color: "#d65555",
    shape: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0],
    ],
  },
  J: {
    color: "#5a83d4",
    shape: [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
  },
  L: {
    color: "#e08a3a",
    shape: [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0],
    ],
  },
};

const PIECE_KEYS = Object.keys(PIECES);

// rotate clockwise: transpose then reverse each row.
// for counter-clockwise it would be reverse rows first then transpose,
// but we only need cw here.
function rotateCW(matrix) {
  const n = matrix.length;
  const out = [];
  for (let i = 0; i < n; i++) {
    out.push(new Array(n).fill(0));
  }
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      out[x][n - 1 - y] = matrix[y][x];
    }
  }
  return out;
}

function randomPiece() {
  const key = PIECE_KEYS[Math.floor(Math.random() * PIECE_KEYS.length)];
  const def = PIECES[key];
  // deep copy the shape so rotations do not mutate the template
  const shape = def.shape.map((row) => row.slice());
  return {
    key,
    color: def.color,
    shape,
  };
}

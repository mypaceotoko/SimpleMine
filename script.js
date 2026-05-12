const settings = {
  easy: { rows: 9, cols: 9, mines: 10 },
  normal: { rows: 12, cols: 12, mines: 22 },
  hard: { rows: 16, cols: 16, mines: 45 },
};

const boardEl = document.getElementById('board');
const difficultyEl = document.getElementById('difficulty');
const resetBtn = document.getElementById('resetBtn');
const mineCountEl = document.getElementById('mineCount');
const flagCountEl = document.getElementById('flagCount');
const messageEl = document.getElementById('message');

let state = {};

function init() {
  const level = settings[difficultyEl.value];
  state = {
    ...level,
    cells: [],
    gameOver: false,
    revealed: 0,
    flags: 0,
  };

  boardEl.style.gridTemplateColumns = `repeat(${state.cols}, 1fr)`;
  boardEl.innerHTML = '';

  for (let r = 0; r < state.rows; r++) {
    for (let c = 0; c < state.cols; c++) {
      state.cells.push({ r, c, mine: false, revealed: false, flagged: false, around: 0 });
    }
  }

  placeMines();
  calcNumbers();
  render();
  messageEl.textContent = '左クリック: 開く / 右クリック: 旗';
}

function placeMines() {
  let left = state.mines;
  while (left > 0) {
    const i = Math.floor(Math.random() * state.cells.length);
    if (!state.cells[i].mine) {
      state.cells[i].mine = true;
      left--;
    }
  }
}

function neighbors(r, c) {
  const list = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < state.rows && nc >= 0 && nc < state.cols) list.push([nr, nc]);
    }
  }
  return list;
}

function cellAt(r, c) {
  return state.cells[r * state.cols + c];
}

function calcNumbers() {
  state.cells.forEach(cell => {
    if (cell.mine) return;
    cell.around = neighbors(cell.r, cell.c).filter(([r, c]) => cellAt(r, c).mine).length;
  });
}

function reveal(cell) {
  if (cell.revealed || cell.flagged || state.gameOver) return;
  cell.revealed = true;
  state.revealed++;

  if (cell.mine) {
    state.gameOver = true;
    revealAllMines();
    messageEl.textContent = '💥 Game Over';
    return;
  }

  if (cell.around === 0) {
    neighbors(cell.r, cell.c).forEach(([r, c]) => reveal(cellAt(r, c)));
  }

  if (state.revealed === state.rows * state.cols - state.mines) {
    state.gameOver = true;
    messageEl.textContent = '🎉 Clear!';
  }
}

function revealAllMines() {
  state.cells.forEach(c => {
    if (c.mine) c.revealed = true;
  });
}

function toggleFlag(cell) {
  if (cell.revealed || state.gameOver) return;
  cell.flagged = !cell.flagged;
  state.flags += cell.flagged ? 1 : -1;
}

function render() {
  mineCountEl.textContent = state.mines;
  flagCountEl.textContent = `${state.flags}/${state.mines}`;

  boardEl.innerHTML = '';
  state.cells.forEach(cell => {
    const btn = document.createElement('button');
    btn.className = 'cell';

    if (cell.revealed) {
      btn.classList.add('revealed');
      if (cell.mine) {
        btn.classList.add('mine');
        btn.textContent = '💣';
      } else if (cell.around > 0) {
        btn.textContent = cell.around;
        btn.classList.add(`n${cell.around}`);
      }
    } else if (cell.flagged) {
      btn.classList.add('flagged');
      btn.textContent = '🚩';
    }

    btn.addEventListener('click', () => {
      reveal(cell);
      render();
    });

    btn.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      toggleFlag(cell);
      render();
    });

    boardEl.appendChild(btn);
  });
}

resetBtn.addEventListener('click', init);
difficultyEl.addEventListener('change', init);
init();

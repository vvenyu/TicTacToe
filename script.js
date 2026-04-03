// ========== Game Logic ==========

function GameBoard() {
  const rows = 3;
  const columns = 3;
  let board = [];

  const init = () => {
    board = [];
    for (let i = 0; i < rows; i++) {
      board[i] = [];
      for (let j = 0; j < columns; j++) {
        board[i].push(Token());
      }
    }
  };

  init();

  const placeToken = (column, row, player) => {
    if (board[row][column].getValue() === '') {
      board[row][column].tokenValue(player.token);
      return true;
    } else {
      return false;
    }
  };

  const getBoard = () => board;
  const reset = () => init();

  return { placeToken, getBoard, reset };
}

function Token() {
  let value = '';
  const tokenValue = (player) => {
    value = player;
  };
  const getValue = () => value;
  return { getValue, tokenValue };
}

function GameController(playerOne, playerTwo) {
  let board = GameBoard();

  const players = [
    { name: playerOne, token: 'X' },
    { name: playerTwo, token: 'O' },
  ];

  let activePlayer = players[0];
  let gameOver = false;

  const switchTurn = () => {
    activePlayer = activePlayer === players[0] ? players[1] : players[0];
  };

  const getActivePlayer = () => activePlayer;
  const isGameOver = () => gameOver;

  const checkWin = () => {
    const currentBoard = board.getBoard();
    const token = activePlayer.token;

    // Check rows
    for (let i = 0; i < 3; i++) {
      if (
        currentBoard[i][0].getValue() === token &&
        currentBoard[i][1].getValue() === token &&
        currentBoard[i][2].getValue() === token
      )
        return [
          [i, 0],
          [i, 1],
          [i, 2],
        ];
    }

    // Check columns
    for (let j = 0; j < 3; j++) {
      if (
        currentBoard[0][j].getValue() === token &&
        currentBoard[1][j].getValue() === token &&
        currentBoard[2][j].getValue() === token
      )
        return [
          [0, j],
          [1, j],
          [2, j],
        ];
    }

    // Check diagonals
    if (
      currentBoard[0][0].getValue() === token &&
      currentBoard[1][1].getValue() === token &&
      currentBoard[2][2].getValue() === token
    )
      return [
        [0, 0],
        [1, 1],
        [2, 2],
      ];

    if (
      currentBoard[0][2].getValue() === token &&
      currentBoard[1][1].getValue() === token &&
      currentBoard[2][0].getValue() === token
    )
      return [
        [0, 2],
        [1, 1],
        [2, 0],
      ];

    return null;
  };

  const checkTie = () => {
    const currentBoard = board.getBoard();
    return currentBoard.every((row) =>
      row.every((cell) => cell.getValue() !== '')
    );
  };

  const playRound = (column, row) => {
    if (gameOver) return { status: 'gameover' };

    const isValidMove = board.placeToken(column, row, activePlayer);
    if (!isValidMove) return { status: 'invalid' };

    const winCells = checkWin();
    if (winCells) {
      gameOver = true;
      return { status: 'win', winner: activePlayer, cells: winCells };
    }

    if (checkTie()) {
      gameOver = true;
      return { status: 'tie' };
    }

    switchTurn();
    return { status: 'continue', nextPlayer: activePlayer };
  };

  const resetRound = () => {
    board.reset();
    activePlayer = players[0];
    gameOver = false;
  };

  return {
    playRound,
    getActivePlayer,
    isGameOver,
    resetRound,
    getBoard: () => board.getBoard(),
  };
}

// ========== UI Controller ==========

const ScreenController = (() => {
  // DOM elements
  const setupScreen = document.getElementById('setup-screen');
  const gameScreen = document.getElementById('game-screen');
  const player1Input = document.getElementById('player1-input');
  const player2Input = document.getElementById('player2-input');
  const btnStart = document.getElementById('btn-start');
  const boardEl = document.getElementById('board');
  const cells = document.querySelectorAll('.cell');
  const turnIndicator = document.getElementById('turn-indicator');
  const turnToken = document.getElementById('turn-token');
  const turnName = document.getElementById('turn-name');
  const resultOverlay = document.getElementById('result-overlay');
  const resultEmoji = document.getElementById('result-emoji');
  const resultText = document.getElementById('result-text');
  const btnPlayAgain = document.getElementById('btn-play-again');
  const btnResetOverlay = document.getElementById('btn-reset-overlay');
  const btnRestart = document.getElementById('btn-restart');
  const btnBack = document.getElementById('btn-back');

  // Score elements
  const scoreNameX = document.getElementById('score-name-x');
  const scoreNameO = document.getElementById('score-name-o');
  const scoreValueX = document.getElementById('score-value-x');
  const scoreValueO = document.getElementById('score-value-o');
  const scoreValueTie = document.getElementById('score-value-tie');
  const scoreCardX = document.getElementById('score-x');
  const scoreCardO = document.getElementById('score-o');

  let game = null;
  let scores = { x: 0, o: 0, tie: 0 };
  let player1Name = '';
  let player2Name = '';

  // ---- Setup ----
  const startGame = () => {
    player1Name = player1Input.value.trim() || 'Jugador 1';
    player2Name = player2Input.value.trim() || 'Jugador 2';

    game = GameController(player1Name, player2Name);
    scores = { x: 0, o: 0, tie: 0 };

    scoreNameX.textContent = player1Name;
    scoreNameO.textContent = player2Name;
    updateScores();

    setupScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');
    // Re-trigger animation
    gameScreen.style.animation = 'none';
    gameScreen.offsetHeight; // force reflow
    gameScreen.style.animation = '';

    resetBoard();
    updateTurnUI();
  };

  // ---- Board rendering ----
  const resetBoard = () => {
    cells.forEach((cell) => {
      cell.textContent = '';
      cell.className = 'cell';
    });
    resultOverlay.classList.add('hidden');
  };

  const updateTurnUI = () => {
    const active = game.getActivePlayer();
    const isX = active.token === 'X';

    turnToken.textContent = active.token;
    turnName.textContent = active.name;

    turnIndicator.classList.toggle('turn-x', isX);
    turnIndicator.classList.toggle('turn-o', !isX);

    scoreCardX.classList.toggle('active', isX);
    scoreCardO.classList.toggle('active', !isX);
  };

  const updateScores = () => {
    scoreValueX.textContent = scores.x;
    scoreValueO.textContent = scores.o;
    scoreValueTie.textContent = scores.tie;
  };

  // ---- Cell click ----
  const handleCellClick = (e) => {
    const cell = e.currentTarget;
    const row = parseInt(cell.dataset.row);
    const col = parseInt(cell.dataset.col);

    const result = game.playRound(col, row);

    if (result.status === 'invalid' || result.status === 'gameover') return;

    // Place the token visually
    const currentBoard = game.getBoard();
    const value = currentBoard[row][col].getValue();
    cell.textContent = value;
    cell.classList.add('taken');
    cell.classList.add(value === 'X' ? 'token-x' : 'token-o');

    if (result.status === 'win') {
      // Highlight winning cells
      result.cells.forEach(([r, c]) => {
        const winCell = document.getElementById(`cell-${r}-${c}`);
        winCell.classList.add('win-cell');
      });

      if (result.winner.token === 'X') scores.x++;
      else scores.o++;
      updateScores();

      // Show result after a short delay
      setTimeout(() => {
        resultEmoji.textContent = '🎉';
        resultText.textContent = `¡${result.winner.name} ha ganado!`;
        resultOverlay.classList.remove('hidden');
      }, 600);

      return;
    }

    if (result.status === 'tie') {
      scores.tie++;
      updateScores();

      setTimeout(() => {
        resultEmoji.textContent = '🤝';
        resultText.textContent = '¡Empate!';
        resultOverlay.classList.remove('hidden');
      }, 500);

      return;
    }

    // Continue — update turn
    updateTurnUI();
  };

  // ---- New round ----
  const newRound = () => {
    game.resetRound();
    resetBoard();
    updateTurnUI();
  };

  // ---- Full reset / go to menu ----
  const goToMenu = () => {
    gameScreen.classList.add('hidden');
    setupScreen.classList.remove('hidden');
    setupScreen.style.animation = 'none';
    setupScreen.offsetHeight;
    setupScreen.style.animation = '';
  };

  // ---- Event listeners ----
  btnStart.addEventListener('click', startGame);

  // Allow starting with Enter key
  player1Input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') player2Input.focus();
  });
  player2Input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') startGame();
  });

  cells.forEach((cell) => {
    cell.addEventListener('click', handleCellClick);
  });

  btnPlayAgain.addEventListener('click', newRound);
  btnResetOverlay.addEventListener('click', goToMenu);
  btnRestart.addEventListener('click', newRound);
  btnBack.addEventListener('click', goToMenu);
})();
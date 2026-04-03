function GameBoard() {
  const rows = 3;
  const columns = 3;
  const board = [];

  // Create 2nd array inside the board array

  for (let i = 0; i < rows; i++) {
    board[i] = [];
    for (let j = 0; j < columns; j++) {
      board[i].push(Token());
    }
  }
  console.log(board);

  // Place a Token

  const placeToken = (column, row, player) => {
    if (board[row][column].getValue() === '') {
      board[row][column].tokenValue(player.token);
      return true;
    } else{
      console.log('Ocupated cell');
      return false;
    }
  }

  const getBoard = () => board;
  return {placeToken, getBoard};
}


// Token value
function Token() {
  let value = '';
  const tokenValue = (player) => {
    value = player;
  }

  const getValue = () => value;
  return {getValue, tokenValue};
}

function GameController(playerOne, playerTwo) {
  const board = GameBoard();
  const players = [
    { name: playerOne, token: 'X' },
    { name: playerTwo, token: 'O' },
  ];

  let activePlayer = players[0];

  const switchTurn = () => {
    activePlayer = (activePlayer === players[0]) ? players[1] : players[0];
  }

  const getActivePlayer = () => activePlayer;

  const printNewRound = () => {
    const boardValues = board.getBoard().map(row => row.map(cell => cell.getValue() || '-'));
    console.log(boardValues);
    console.log(`Es el turno de: ${getActivePlayer().name}`);
  }

  const checkWin = () => {
    const currentBoard = board.getBoard();
    const token = getActivePlayer().token;

    for (let i = 0; i < 3; i++) {
      if (currentBoard[i][0].getValue() === token && currentBoard[i][1].getValue() === token && currentBoard[i][2].getValue() === token) return true;
    }
    for (let j = 0; j < 3; j++) {
      if (currentBoard[0][j].getValue() === token && currentBoard[1][j].getValue() === token && currentBoard[2][j].getValue() === token) return true;
    }

    if (currentBoard[0][0].getValue() === token && currentBoard[1][1].getValue() === token && currentBoard[2][2].getValue() === token) return true;
    if (currentBoard[0][2].getValue() === token && currentBoard[1][1].getValue() === token && currentBoard[2][0].getValue() === token) return true;

    return false;
  };

  const checkTie = () => {
    const currentBoard = board.getBoard();
    return currentBoard.every(row => row.every(cell => cell.getValue() !== ''));
  };

  const playRound = (column, row) => {
    const isValidMove = board.placeToken(column, row, activePlayer);
    
    if (isValidMove) {
      if (checkWin()) {
        const boardValues = board.getBoard().map(row => row.map(cell => cell.getValue() || '-'));
        console.log(boardValues);
        console.log(`¡${getActivePlayer().name} WON THE GAME! 🎉`);
        return;
      }

      if (checkTie()) {
        const boardValues = board.getBoard().map(row => row.map(cell => cell.getValue() || '-'));
        console.log(boardValues);
        console.log(`¡IT'S A TIE! 🤝`);
        return;
      }

      switchTurn();
      printNewRound();
    }
  }

  printNewRound();

  return {
    playRound,
    getActivePlayer,
  };
}

const game = GameController('a', 'b');
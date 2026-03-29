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
    if (board[row][column].tokenValue(player.token)) {
      board[row][column] = player;
      console.log(board);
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
    {
      name: playerOne,
      token: 'X',
    },
    {
      name: playerTwo,
      token: 'O',
    },
  ];

  let activePlayer = players[0];

  const switchTurn = () => {
    activePlayer = (activePlayer === players[0]) ? players[1] : players[0];
  }

  const getActivePlayer = () => activePlayer;

  const printNewRound = () => {
    console.log(board);
    console.log(`${getActivePlayer().name}'s turn.`);
  }

  const playRound = (column, row) => {
    board.placeToken(column, row, activePlayer);
    switchTurn();
    printNewRound();
  }

  printNewRound();

  return {
    playRound,
    getActivePlayer,
  };
}

const game = GameController('a', 'b');
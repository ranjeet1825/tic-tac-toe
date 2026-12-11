const homeScreen = document.getElementById("homeScreen");
const gameScreen = document.getElementById("gameScreen");
const resultScreen = document.getElementById("resultScreen");

const playerOneInput = document.getElementById("playerOne");
const playerTwoInput = document.getElementById("playerTwo");
const gameMode = document.getElementById("gameMode");
const difficulty = document.getElementById("difficulty");

const playerTwoGroup = document.getElementById("playerTwoGroup");
const difficultyGroup = document.getElementById("difficultyGroup");

const cells = [...document.querySelectorAll(".cell")];

let board = Array(9).fill("");
let currentPlayer = "X";
let gameActive = false;
let mode = "computer";
let level = "hard";
let playerX = "Player 1";
let playerO = "Computer";

let scores = { X: 0, O: 0, draw: 0 };

const winPatterns = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6]
];

// Show the correct setup options
gameMode.addEventListener("change", () => {
  const computerMode = gameMode.value === "computer";

  playerTwoGroup.classList.toggle("hidden", computerMode);
  difficultyGroup.classList.toggle("hidden", !computerMode);
});

// Start game
document.getElementById("startBtn").addEventListener("click", () => {
  playerX = playerOneInput.value.trim() || "Player 1";
  mode = gameMode.value;
  level = difficulty.value;

  if (mode === "multiplayer") {
    playerO = playerTwoInput.value.trim() || "Player 2";
  } else {
    playerO = "Computer";
  }

  scores = { X: 0, O: 0, draw: 0 };

  updateScoreboard();
  startRound();
  showScreen(gameScreen);
});

// Screen navigation
function showScreen(screen) {
  [homeScreen, gameScreen, resultScreen].forEach(s => {
    s.classList.add("hidden");
  });

  screen.classList.remove("hidden");
}

// Start or restart a round
function startRound() {
  board = Array(9).fill("");
  currentPlayer = "X";
  gameActive = true;

  cells.forEach(cell => {
    cell.textContent = "";
    cell.className = "cell";
    cell.disabled = false;
  });

  document.getElementById("resultMessage").classList.add("hidden");
  updateTurn();

  if (mode === "computer" && currentPlayer === "O") {
    computerMove();
  }
}

// Update turn message
function updateTurn() {
  const name = currentPlayer === "X" ? playerX : playerO;

  document.getElementById("turnText").textContent =
    name + "'s Turn (" + currentPlayer + ")";

  document.getElementById("statusText").textContent =
    currentPlayer === "X" ? "Make your move!" : "Choose your square!";
}

// Player clicks a cell
cells.forEach(cell => {
  cell.addEventListener("click", () => {
    if (!gameActive) return;
    if (mode === "computer" && currentPlayer === "O") return;

    const index = Number(cell.dataset.index);

    if (board[index] !== "") return;

    makeMove(index);
  });
});

// Make a move
function makeMove(index) {
  if (!gameActive || board[index] !== "") return;

  board[index] = currentPlayer;

  cells[index].textContent = currentPlayer;
  cells[index].classList.add(currentPlayer.toLowerCase());

  playSound("move");

  const winner = getWinner(board);

  if (winner) {
    endGame(winner);
    return;
  }

  if (board.every(value => value !== "")) {
    endGame("draw");
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";
  updateTurn();

  if (mode === "computer" && currentPlayer === "O") {
    gameActive = true;
    cells.forEach(cell => cell.disabled = true);

    setTimeout(() => {
      if (!gameScreen.classList.contains("hidden") &&
          currentPlayer === "O" && !getWinner(board) &&
          board.some(value => value === "")) {
        computerMove();
      }
    }, 500);
  }
}

// Get winning player
function getWinner(testBoard) {
  for (const pattern of winPatterns) {
    const [a, b, c] = pattern;

    if (
      testBoard[a] &&
      testBoard[a] === testBoard[b] &&
      testBoard[a] === testBoard[c]
    ) {
      return { player: testBoard[a], pattern };
    }
  }

  return null;
}

// Computer AI
function computerMove() {
  if (!gameActive || currentPlayer !== "O") return;

  let move;

  if (level === "easy") {
    move = randomMove();
  } else if (level === "medium") {
    move = findTacticalMove("O") ??
           findTacticalMove("X") ??
           randomMove();
  } else {
    move = bestMove();
  }

  cells.forEach(cell => cell.disabled = false);

  if (move !== undefined && move !== null) {
    makeMove(move);
  }
}

// Find a winning or blocking move
function findTacticalMove(player) {
  for (let i = 0; i < 9; i++) {
    if (board[i] !== "") continue;

    const testBoard = [...board];
    testBoard[i] = player;

    if (getWinner(testBoard)) return i;
  }

  return null;
}

// Random empty square
function randomMove() {
  const empty = board
    .map((value, index) => value === "" ? index : null)
    .filter(index => index !== null);

  if (empty.length === 0) return null;

  return empty[Math.floor(Math.random() * empty.length)];
}

// Hard AI: Minimax algorithm
function bestMove() {
  let bestScore = -Infinity;
  let move = null;

  for (let i = 0; i < 9; i++) {
    if (board[i] !== "") continue;

    board[i] = "O";
    const score = minimax(board, 0, false);
    board[i] = "";

    if (score > bestScore) {
      bestScore = score;
      move = i;
    }
  }

  return move;
}

function minimax(testBoard, depth, isMaximizing) {
  const winner = getWinner(testBoard);

  if (winner?.player === "O") return 10 - depth;
  if (winner?.player === "X") return depth - 10;
  if (testBoard.every(value => value !== "")) return 0;

  if (isMaximizing) {
    let best = -Infinity;

    for (let i = 0; i < 9; i++) {
      if (testBoard[i] !== "") continue;

      testBoard[i] = "O";
      best = Math.max(best, minimax(testBoard, depth + 1, false));
      testBoard[i] = "";
    }

    return best;
  } else {
    let best = Infinity;

    for (let i = 0; i < 9; i++) {
      if (testBoard[i] !== "") continue;

      testBoard[i] = "X";
      best = Math.min(best, minimax(testBoard, depth + 1, true));
      testBoard[i] = "";
    }

    return best;
  }
}

// Finish the round
function endGame(result) {
  gameActive = false;

  cells.forEach(cell => cell.disabled = true);

  const message = document.getElementById("resultMessage");

  if (result === "draw") {
    scores.draw++;
    message.textContent = "🤝 IT'S A DRAW!";
    message.style.color = "#c69cff";
    playSound("draw");
  } else {
    scores[result.player]++;

    const winnerName = result.player === "X" ? playerX : playerO;

    message.textContent = "🏆 " + winnerName + " WINS!";
    message.style.color = "#64ffbd";

    result.pattern.forEach(index => {
      cells[index].classList.add("winner");
    });

    playSound("win");
    celebrate();
  }

  message.classList.remove("hidden");
  document.getElementById("turnText").textContent =
    result === "draw" ? "Round Complete" : "Game Over";

  document.getElementById("statusText").textContent =
    "Press Restart Round to play again.";

  updateScoreboard();

  setTimeout(() => {
    if (!gameScreen.classList.contains("hidden")) {
      showFinalResult(result);
    }
  }, 1500);
}

// Scoreboard
function updateScoreboard() {
  document.getElementById("scoreNameX").textContent = playerX;
  document.getElementById("scoreNameO").textContent = playerO;

  document.getElementById("scoreX").textContent = scores.X;
  document.getElementById("scoreO").textContent = scores.O;
  document.getElementById("drawScore").textContent = scores.draw;
}

// Final result
function showFinalResult(result) {
  const title = document.getElementById("finalTitle");
  const message = document.getElementById("finalMessage");
  const icon = document.getElementById("resultIcon");

  if (result === "draw") {
    title.textContent = "IT'S A DRAW!";
    message.textContent = "Great match! Try another round.";
    icon.textContent = "🤝";
  } else {
    const winnerName = result.player === "X" ? playerX : playerO;
    title.textContent = winnerName + " WINS!";
    message.textContent = "Congratulations! Amazing performance.";
    icon.textContent = "🏆";
  }

  document.getElementById("finalScoreX").textContent =
    playerX + ": " + scores.X;

  document.getElementById("finalScoreO").textContent =
    playerO + ": " + scores.O;

  document.getElementById("finalDraws").textContent =
    "Draws: " + scores.draw;

  showScreen(resultScreen);
}

// Restart current round
document.getElementById("restartBtn").addEventListener("click", () => {
  startRound();
});

// Home
function goHome() {
  gameActive = false;
  showScreen(homeScreen);
}

document.getElementById("homeBtn").addEventListener("click", goHome);
document.getElementById("resultHomeBtn").addEventListener("click", goHome);

// Play again
document.getElementById("playAgainBtn").addEventListener("click", () => {
  startRound();
  showScreen(gameScreen);
});

// Confetti celebration
function celebrate() {
  const layer = document.getElementById("confettiLayer");
  const colors = ["#00eaff", "#ff5bc8", "#ffff55", "#64ffbd", "#b68cff"];

  for (let i = 0; i < 60; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti";

    piece.style.left = Math.random() * 100 + "%";
    piece.style.background =
      colors[Math.floor(Math.random() * colors.length)];

    piece.style.animationDelay = Math.random() * 0.8 + "s";

    layer.appendChild(piece);

    setTimeout(() => piece.remove(), 3500);
  }
}

// Sound effects using Web Audio
let audioContext;

function playSound(type) {
  try {
    audioContext = audioContext || new (
      window.AudioContext || window.webkitAudioContext
    )();

    if (audioContext.state === "suspended") {
      audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    const now = audioContext.currentTime;

    const frequencies = {
      move: 450,
      win: 700,
      draw: 280
    };

    oscillator.frequency.setValueAtTime(
      frequencies[type],
      now
    );

    if (type === "win") {
      oscillator.frequency.exponentialRampToValueAtTime(1100, now + 0.25);
    }

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    oscillator.start(now);
    oscillator.stop(now + 0.3);
  } catch (error) {
    // Game continues even if audio is unavailable.
  }
}
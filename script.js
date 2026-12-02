const cells = document.querySelectorAll('.cell');
const statusText = document.getElementById('status');
const resetBtn = document.getElementById('reset-btn');
const canvas = document.getElementById('effect-canvas');
const ctx = canvas.getContext('2d');

const SYMBOLS = {
  X: '★', // Human player
  O: '♥'  // Computer AI
};

let currentPlayer = 'X';
let boardState = ['', '', '', '', '', '', '', '', ''];
let gameActive = true;

// Particle animation state
let particles = [];
let animationId = null;

const winningConditions = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
  [0, 4, 8], [2, 4, 6]             // Diagonals
];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function handleCellClick(event) {
  const clickedCell = event.target;
  const cellIndex = parseInt(clickedCell.getAttribute('data-index'));

  if (boardState[cellIndex] !== '' || !gameActive || currentPlayer !== 'X') {
    return;
  }

  makeMove(cellIndex, 'X');

  if (gameActive) {
    statusText.textContent = `Computer (${SYMBOLS.O}) is thinking...`;
    setTimeout(computerMove, 450);
  }
}

function makeMove(index, player) {
  boardState[index] = player;
  cells[index].textContent = SYMBOLS[player];
  cells[index].classList.add(player === 'X' ? 'star' : 'heart');

  if (checkWin(player)) {
    gameActive = false;
    if (player === 'X') {
      statusText.textContent = `You (${SYMBOLS.X}) Win!`;
      startEffect('confetti');
    } else {
      statusText.textContent = `Computer (${SYMBOLS.O}) Wins!`;
      document.body.classList.add('rain-mode');
      startEffect('rain');
    }
    return;
  }

  if (!boardState.includes('')) {
    statusText.textContent = "It's a Draw!";
    gameActive = false;
    startEffect('draw');
    return;
  }

  currentPlayer = player === 'X' ? 'O' : 'X';
  if (currentPlayer === 'X') {
    statusText.textContent = `Your Turn (${SYMBOLS.X})`;
  }
}

function computerMove() {
  if (!gameActive) return;

  let moveIndex = findBestMove('O');

  if (moveIndex === null) {
    moveIndex = findBestMove('X');
  }

  if (moveIndex === null && boardState[4] === '') {
    moveIndex = 4;
  }

  if (moveIndex === null) {
    const emptyIndices = boardState
      .map((val, idx) => (val === '' ? idx : null))
      .filter(val => val !== null);
    moveIndex = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
  }

  makeMove(moveIndex, 'O');
}

function findBestMove(player) {
  for (let [a, b, c] of winningConditions) {
    const line = [boardState[a], boardState[b], boardState[c]];
    if (line.filter(cell => cell === player).length === 2 && line.includes('')) {
      if (boardState[a] === '') return a;
      if (boardState[b] === '') return b;
      if (boardState[c] === '') return c;
    }
  }
  return null;
}

function checkWin(player) {
  return winningConditions.some(([a, b, c]) => {
    return boardState[a] === player && boardState[b] === player && boardState[c] === player;
  });
}

// --- Particle Effects (Confetti, Rain, and Floating "DRAW" Text) ---

function startEffect(type) {
  stopEffect();
  const rainbowColors = ['#ff0000', '#ff7f00', '#ffff00', '#00ff00', '#0000ff', '#4b0082', '#9400d3'];
  const drawColors = ['#6c5ce7', '#00b894', '#fdcb6e', '#e17055', '#0984e3'];
  
  let count = 160;
  if (type === 'rain') count = 180;
  if (type === 'draw') count = 35; // Fewer particles so the words stay readable

  for (let i = 0; i < count; i++) {
    if (type === 'confetti') {
      particles.push({
        type: 'confetti',
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height - canvas.height,
        w: Math.random() * 10 + 6,
        h: Math.random() * 6 + 4,
        color: rainbowColors[Math.floor(Math.random() * rainbowColors.length)],
        speedY: Math.random() * 3 + 2,
        speedX: Math.random() * 2 - 1,
        angle: Math.random() * 360,
        spin: Math.random() * 6 - 3
      });
    } else if (type === 'rain') {
      particles.push({
        type: 'rain',
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height - canvas.height,
        length: Math.random() * 18 + 12,
        speedY: Math.random() * 8 + 10,
        speedX: -1.5
      });
    } else if (type === 'draw') {
      particles.push({
        type: 'draw',
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.floor(Math.random() * 22) + 18, // Font size 18px to 40px
        color: drawColors[Math.floor(Math.random() * drawColors.length)],
        speedY: -(Math.random() * 1.2 + 0.5), // Floats gently upward
        speedX: Math.random() * 1.4 - 0.7,
        angle: (Math.random() * 30 - 15) * (Math.PI / 180) // Slight playful tilt
      });
    }
  }

  animateParticles();
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  particles.forEach(p => {
    if (p.type === 'confetti') {
      p.y += p.speedY;
      p.x += p.speedX + Math.sin(p.angle * (Math.PI / 180)) * 0.5;
      p.angle += p.spin;

      if (p.y > canvas.height) {
        p.y = -10;
        p.x = Math.random() * canvas.width;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.angle * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    } else if (p.type === 'rain') {
      p.y += p.speedY;
      p.x += p.speedX;

      if (p.y > canvas.height) {
        p.y = -20;
        p.x = Math.random() * canvas.width;
      }

      ctx.strokeStyle = 'rgba(70, 115, 160, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + p.speedX * 1.5, p.y + p.length);
      ctx.stroke();
    } else if (p.type === 'draw') {
      p.y += p.speedY;
      p.x += p.speedX;

      // Wrap from top back to bottom when drifting off screen
      if (p.y < -40) {
        p.y = canvas.height + 30;
        p.x = Math.random() * canvas.width;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.font = `bold ${p.size}px system-ui, sans-serif`;
      ctx.fillStyle = p.color;
      ctx.globalAlpha = 0.8;
      ctx.fillText('DRAW', 0, 0);
      ctx.restore();
    }
  });

  animationId = requestAnimationFrame(animateParticles);
}

function stopEffect() {
  if (animationId) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }
  particles = [];
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  document.body.classList.remove('rain-mode');
}

function resetGame() {
  stopEffect();
  currentPlayer = 'X';
  boardState = ['', '', '', '', '', '', '', '', ''];
  gameActive = true;
  statusText.textContent = `Your Turn (${SYMBOLS.X})`;

  cells.forEach(cell => {
    cell.textContent = '';
    cell.classList.remove('star', 'heart');
  });
}

statusText.textContent = `Your Turn (${SYMBOLS.X})`;
cells.forEach(cell => cell.addEventListener('click', handleCellClick));
resetBtn.addEventListener('click', resetGame);

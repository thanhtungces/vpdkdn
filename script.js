const canvas = document.getElementById("game");
const context = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestScoreEl = document.getElementById("best-score");
const statusEl = document.getElementById("status");

const gridSize = 20;
const tileCount = canvas.width / gridSize;
const initialSpeed = 120;

let snake = [{ x: 9, y: 9 }];
let direction = { x: 1, y: 0 };
let pendingDirection = direction;
let food = { x: 15, y: 9 };
let score = 0;
let bestScore = 0;
let running = false;
let gameLoop = null;

const gradients = {
  head: context.createLinearGradient(0, 0, canvas.width, canvas.height),
  body: context.createLinearGradient(canvas.width, 0, 0, canvas.height),
};

gradients.head.addColorStop(0, "#4ef5d2");
gradients.head.addColorStop(1, "#32c5ff");

gradients.body.addColorStop(0, "#2a9d8f");
gradients.body.addColorStop(1, "#1b6ca8");

const foodPulse = {
  scale: 1,
  direction: 1,
};

function resetGame() {
  snake = [
    { x: 9, y: 9 },
    { x: 8, y: 9 },
    { x: 7, y: 9 },
  ];
  direction = { x: 1, y: 0 };
  pendingDirection = direction;
  score = 0;
  updateScore();
  placeFood();
  statusEl.textContent = "Nhấn Enter để bắt đầu.";
}

function updateScore() {
  scoreEl.textContent = score;
  if (score > bestScore) {
    bestScore = score;
    bestScoreEl.textContent = bestScore;
  }
}

function placeFood() {
  let position;
  do {
    position = {
      x: Math.floor(Math.random() * tileCount),
      y: Math.floor(Math.random() * tileCount),
    };
  } while (snake.some((segment) => segment.x === position.x && segment.y === position.y));
  food = position;
}

function drawBackground() {
  context.fillStyle = "#0b0f1a";
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.strokeStyle = "rgba(255, 255, 255, 0.05)";
  context.lineWidth = 1;
  for (let i = 0; i <= tileCount; i += 1) {
    const pos = i * gridSize;
    context.beginPath();
    context.moveTo(pos, 0);
    context.lineTo(pos, canvas.height);
    context.stroke();

    context.beginPath();
    context.moveTo(0, pos);
    context.lineTo(canvas.width, pos);
    context.stroke();
  }
}

function drawSnake() {
  snake.forEach((segment, index) => {
    const x = segment.x * gridSize;
    const y = segment.y * gridSize;
    const radius = index === 0 ? 8 : 6;

    context.fillStyle = index === 0 ? gradients.head : gradients.body;
    context.beginPath();
    context.roundRect(x + 2, y + 2, gridSize - 4, gridSize - 4, radius);
    context.fill();

    if (index === 0) {
      context.fillStyle = "#0b0f1a";
      context.beginPath();
      context.arc(x + gridSize * 0.65, y + gridSize * 0.35, 2.4, 0, Math.PI * 2);
      context.arc(x + gridSize * 0.65, y + gridSize * 0.65, 2.4, 0, Math.PI * 2);
      context.fill();
    }
  });
}

function drawFood() {
  const centerX = food.x * gridSize + gridSize / 2;
  const centerY = food.y * gridSize + gridSize / 2;
  const radius = (gridSize / 3) * foodPulse.scale;

  const gradient = context.createRadialGradient(centerX, centerY, 2, centerX, centerY, radius * 2);
  gradient.addColorStop(0, "#ffd166");
  gradient.addColorStop(1, "rgba(255, 209, 102, 0)");

  context.fillStyle = gradient;
  context.beginPath();
  context.arc(centerX, centerY, radius * 2, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#ffd166";
  context.beginPath();
  context.arc(centerX, centerY, radius, 0, Math.PI * 2);
  context.fill();
}

function updateFoodPulse() {
  foodPulse.scale += 0.02 * foodPulse.direction;
  if (foodPulse.scale >= 1.2) {
    foodPulse.direction = -1;
  }
  if (foodPulse.scale <= 0.9) {
    foodPulse.direction = 1;
  }
}

function moveSnake() {
  direction = pendingDirection;
  const nextHead = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y,
  };

  const hitWall = nextHead.x < 0 || nextHead.x >= tileCount || nextHead.y < 0 || nextHead.y >= tileCount;
  const hitSelf = snake.some((segment) => segment.x === nextHead.x && segment.y === nextHead.y);

  if (hitWall || hitSelf) {
    endGame();
    return;
  }

  snake.unshift(nextHead);

  if (nextHead.x === food.x && nextHead.y === food.y) {
    score += 10;
    updateScore();
    placeFood();
  } else {
    snake.pop();
  }
}

function draw() {
  drawBackground();
  drawFood();
  drawSnake();
}

function tick() {
  moveSnake();
  updateFoodPulse();
  draw();
}

function startGame() {
  if (running) {
    pauseGame();
    return;
  }
  running = true;
  statusEl.textContent = "Đang chơi...";
  gameLoop = setInterval(tick, initialSpeed);
}

function pauseGame() {
  running = false;
  statusEl.textContent = "Tạm dừng. Nhấn Enter để tiếp tục.";
  clearInterval(gameLoop);
}

function endGame() {
  running = false;
  clearInterval(gameLoop);
  statusEl.textContent = "Thua rồi! Nhấn R để chơi lại.";
}

function handleDirection(newDirection) {
  const isOpposite = direction.x + newDirection.x === 0 && direction.y + newDirection.y === 0;
  if (!isOpposite && running) {
    pendingDirection = newDirection;
  }
  if (!running && statusEl.textContent.includes("Thua")) {
    pendingDirection = newDirection;
  }
}

function handleKey(event) {
  switch (event.key.toLowerCase()) {
    case "arrowup":
    case "w":
      handleDirection({ x: 0, y: -1 });
      break;
    case "arrowdown":
    case "s":
      handleDirection({ x: 0, y: 1 });
      break;
    case "arrowleft":
    case "a":
      handleDirection({ x: -1, y: 0 });
      break;
    case "arrowright":
    case "d":
      handleDirection({ x: 1, y: 0 });
      break;
    case "enter":
      startGame();
      break;
    case "r":
      resetGame();
      draw();
      break;
    default:
      break;
  }
}

document.addEventListener("keydown", handleKey);

resetGame();
draw();

const canvas = document.getElementById('game_canvas');
const context = canvas.getContext('2d');
const startButton = document.getElementById('start_game');
const levelSelector = document.getElementById('level');
const roundsInput = document.getElementById('rounds');

let score = 0;
let totalRounds = 0;
let currentRound = 0;
let gameOn = false;
let imageVisible = false;
let imageCoordinates = { x: 0, y: 0 };
const imageSize = 64;
const image = new Image();
image.src = 'assets/target.png';

function clearCanvas() {
  context.fillStyle = 'white';
  context.fillRect(0, 0, canvas.width, canvas.height);
}

function drawGame() {
  clearCanvas();
  if (imageVisible) {
    context.drawImage(image, imageCoordinates.x, imageCoordinates.y);
  }

  if (gameOn) {
    context.fillStyle = 'black';
    context.font = '20px Trebuchet MS';
    context.textAlign = 'right';
    context.fillText(`Pontszám: ${score}`, canvas.width - 25, 25);

    context.textAlign = 'center';
    context.fillText(`Kör: ${currentRound}/${totalRounds}`, canvas.width / 2, 25);
  } else {
    context.fillStyle = 'red';
    context.font = '30px Trebuchet MS';
    context.textAlign = 'center';
    context.fillText(`Játék vége! Pontszámod: ${score}`, canvas.width / 2, canvas.height / 2);
  }
}

function drawDistanceScore(x, y, distance, distanceScore) {
  const distanceScoreInfo = document.createElement('div');
  distanceScoreInfo.id = 'distance_score';
  distanceScoreInfo.style.left = `${canvas.offsetLeft + x}px`;
  distanceScoreInfo.style.top = `${canvas.offsetTop + y}px`;
  distanceScoreInfo.textContent = `Távolság: ${distance}, Pont: ${distanceScore}`;
  document.body.appendChild(distanceScoreInfo);
  setTimeout(() => {
    distanceScoreInfo.style.transition = 'opacity 0.3s';
    distanceScoreInfo.style.opacity = '0';
    setTimeout(() => distanceScoreInfo.remove(), 300);
  }, 700);
}

function endGame() {
  gameOn = false;
  startButton.disabled = false;
  drawGame();
}

function playRound() {
  if (!gameOn || currentRound >= totalRounds) {
    endGame();
    return;
  }
  currentRound++;
  drawGame();

  imageVisible = true;
  imageCoordinates = {
    x: Math.random() * (canvas.width - imageSize),
    y: Math.random() * (canvas.width - imageSize),
  };

  drawGame();
  const timeOn = parseInt(levelSelector.value, 10);
  setTimeout(() => {
    imageVisible = false;
    drawGame();
  }, timeOn);
}

function startGame() {
  score = 0;
  totalRounds = parseInt(roundsInput.value, 10);
  currentRound = 0;
  gameOn = true;
  startButton.disabled = true;
  playRound();
}

canvas.addEventListener('click', (e) => {
  if (imageVisible || !gameOn) {
    return;
  }
  const bounds = canvas.getBoundingClientRect();
  const x = e.clientX - bounds.left;
  const y = e.clientY - bounds.top;
  console.log(x, y);
  const imgX = imageCoordinates.x + imageSize / 2;
  const imgY = imageCoordinates.y + imageSize / 2;

  const distance = Math.sqrt((x - imgX) * (x - imgX) + (y - imgY) * (y - imgY));
  const distanceScore = Math.max(0, Math.floor(200 - distance));
  score += distanceScore;

  drawDistanceScore(x, y, distance.toFixed(2), distanceScore);
  setTimeout(playRound, 500);
});

startButton.addEventListener('click', startGame);
clearCanvas();

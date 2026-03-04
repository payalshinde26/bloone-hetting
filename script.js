// Screen Elements
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const gameUI = document.getElementById('game-ui');
const gameContainer = document.getElementById('game-container');

// Buttons
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');

// Stats Elements
const scoreEl = document.getElementById('score');
const timeEl = document.getElementById('time');
const livesEl = document.getElementById('lives');
const finalScoreEl = document.getElementById('final-score');

// Game State
let score = 0;
let time = 60;
let lives = 3;
let isPlaying = false;
let gameTimer = null;
let spawnTimer = null;
let spawnRate = 1200; // Time in ms between balloon spawns

// Colors for balloons
const balloonColors = [
    { name: 'red', value: '#ef4444' },
    { name: 'orange', value: '#f97316' },
    { name: 'yellow', value: '#eab308' },
    { name: 'green', value: '#22c55e' },
    { name: 'blue', value: '#3b82f6' },
    { name: 'purple', value: '#8b5cf6' },
    { name: 'pink', value: '#ec4899' }
];

// Event Listeners
startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);

function startGame() {
    // Reset State
    score = 0;
    time = 60;
    lives = 3;
    spawnRate = 1200;
    isPlaying = true;
    updateUI();

    // Clear Container
    gameContainer.innerHTML = '';

    // UI transitions
    startScreen.classList.remove('active');
    startScreen.classList.add('hidden');
    gameOverScreen.classList.remove('active');
    gameOverScreen.classList.add('hidden');
    gameUI.classList.remove('hidden');

    // Start Loops
    gameTimer = setInterval(updateTime, 1000);
    scheduleNextSpawn();
}

function endGame() {
    isPlaying = false;
    clearInterval(gameTimer);
    clearTimeout(spawnTimer);

    // Stop all active balloons
    const balloons = document.querySelectorAll('.balloon');
    balloons.forEach(b => {
        b.style.animationPlayState = 'paused';
        b.style.pointerEvents = 'none';
    });

    finalScoreEl.innerText = score;
    gameUI.classList.add('hidden');
    gameOverScreen.classList.remove('hidden');
    // slight delay for transition visibility
    setTimeout(() => {
        gameOverScreen.classList.add('active');
    }, 10);
}

function updateTime() {
    if (!isPlaying) return;
    time--;
    timeEl.innerText = time;
    if (time <= 0) {
        endGame();
    }
}

function updateUI() {
    scoreEl.innerText = score;
    timeEl.innerText = time;
    livesEl.innerText = lives;
}

function scheduleNextSpawn() {
    if (!isPlaying) return;
    
    spawnBalloon();
    
    // Decrease spawn rate slightly over time to increase difficulty
    if (spawnRate > 400) {
        spawnRate -= 10;
    }
    
    spawnTimer = setTimeout(scheduleNextSpawn, spawnRate);
}

function spawnBalloon() {
    const balloon = document.createElement('div');
    balloon.classList.add('balloon');

    // Randomize color
    const randomColorObj = balloonColors[Math.floor(Math.random() * balloonColors.length)];
    const colorVal = randomColorObj.value;
    
    // Add radial gradient for 3D effect
    balloon.style.background = `radial-gradient(circle at 30% 30%, #fff 0%, ${colorVal} 40%, ${darkenColor(colorVal, 40)} 100%)`;
    // Set border bottom color for the knot
    balloon.style.borderBottomColor = colorVal;

    // Randomize position (constrained within screen width)
    const size = 60; // balloon width
    const maxX = window.innerWidth - size;
    const initialX = Math.floor(Math.random() * maxX);
    balloon.style.left = `${initialX}px`;

    // Randomize speed (float duration between 4s and 7s)
    const duration = Math.random() * 3 + 4;
    balloon.style.animation = `float ${duration}s linear forwards`;

    // Interaction
    // use mousedown/touchstart for faster response than click
    balloon.addEventListener('mousedown', (e) => popBalloon(e, balloon));
    balloon.addEventListener('touchstart', (e) => {
        e.preventDefault(); // Prevent default double-tap zoom etc
        popBalloon(e, balloon);
    });

    // Handle escape
    balloon.addEventListener('animationend', (e) => {
        if (e.animationName === 'float') {
            balloonEscaped(balloon);
        }
    });

    gameContainer.appendChild(balloon);
}

function popBalloon(e, balloon) {
    if (!isPlaying || balloon.classList.contains('popping')) return;

    balloon.classList.add('popping');
    
    // Add point
    score += 10;
    updateUI();

    // Play sound (optional - we can add web audio api later if needed, skipping for now to keep simple)
    
    // Remove after pop animation
    setTimeout(() => {
        if (balloon.parentNode) {
            balloon.parentNode.removeChild(balloon);
        }
    }, 200);
}

function balloonEscaped(balloon) {
    if (!isPlaying || balloon.classList.contains('popping')) return;

    if (balloon.parentNode) {
        balloon.parentNode.removeChild(balloon);
    }

    lives--;
    updateUI();

    // Visual feedback for losing life
    document.body.style.boxShadow = "inset 0 0 50px rgba(239, 68, 68, 0.8)";
    setTimeout(() => document.body.style.boxShadow = "none", 200);

    if (lives <= 0) {
        endGame();
    }
}

// Utility to darken a hex color for the gradient shading
function darkenColor(color, percent) {
    let R = parseInt(color.substring(1,3),16);
    let G = parseInt(color.substring(3,5),16);
    let B = parseInt(color.substring(5,7),16);

    R = parseInt(R * (100 - percent) / 100);
    G = parseInt(G * (100 - percent) / 100);
    B = parseInt(B * (100 - percent) / 100);

    R = (R<255)?R:255;  
    G = (G<255)?G:255;  
    B = (B<255)?B:255;  

    let RR = ((R.toString(16).length==1)?"0"+R.toString(16):R.toString(16));
    let GG = ((G.toString(16).length==1)?"0"+G.toString(16):G.toString(16));
    let BB = ((B.toString(16).length==1)?"0"+B.toString(16):B.toString(16));

    return "#"+RR+GG+BB;
}

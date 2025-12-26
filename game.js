// Game Configuration
const config = {
    gridSize: 20,
    tileSize: 30,
    initialSpeed: 200,
    speedIncrement: 5,
    maxSpeedIncrease: 100,
    soundEnabled: true,
    volume: 0.7
};

// Game State
const gameState = {
    snake: [],
    direction: { x: 1, y: 0 },
    nextDirection: { x: 1, y: 0 },
    food: { x: 0, y: 0, type: 0 },
    score: 0,
    fruitCount: 0,
    level: 1,
    speed: 200,
    gameLoop: null,
    isPaused: false,
    isRunning: false,
    selectedCharacter: 'green',
    selectedLevel: 1
};

// Character Colors
const characters = {
    green: { head: '#4CAF50', body: '#6BCF7F', eye: '#2E7D32' },
    blue: { head: '#2196F3', body: '#4FC3F7', eye: '#0D47A1' },
    pink: { head: '#F06292', body: '#FF6B9D', eye: '#C2185B' },
    rainbow: { head: '#FF6B6B', body: '#FFD93D', eye: '#4CAF50' },
    orange: { head: '#FF8C42', body: '#FFB347', eye: '#E65100' },
    purple: { head: '#8B5CF6', body: '#A78BFA', eye: '#5B21B6' }
};

// Fruit Types (emojis)
const fruits = ['🍎', '🍌', '🍊', '🍇', '🍓', '🍑', '🍒', '🍉', '🍍', '🥝'];

// Encouragement Messages
const encouragementMessages = [
    'Wah, kamu hebat sekali! 🌟',
    'Bagus banget! Coba lagi ya! 🎉',
    'Kamu sudah pintar! Mari main lagi! 🚀',
    'Asyik! Kamu bisa lebih baik lagi! 💪',
    'Mantap! Yuk main lagi! 🎮',
    'Keren! Kamu sudah semakin jago! ⭐',
    'Wow! Hampir dapat skor tinggi! 🏆'
];

// Canvas Setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Audio Context for Sound Effects
let audioContext;
let soundEnabled = true;

// Speech Synthesis for Voice
let speechSynthesis = window.speechSynthesis;
let voiceEnabled = true;

// Initialize audio context
function initAudioContext() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
}

// Speak text using Web Speech API
function speak(text, rate = 1.0, pitch = 1.2) {
    if (!voiceEnabled || !soundEnabled) return;
    
    // Cancel any ongoing speech
    speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Set voice properties
    utterance.rate = rate; // Speed (0.1 to 10)
    utterance.pitch = pitch; // Pitch (0 to 2)
    utterance.volume = config.volume; // Volume (0 to 1)
    utterance.lang = 'id-ID'; // Indonesian language
    
    // Try to use Indonesian voice if available
    const voices = speechSynthesis.getVoices();
    const indonesianVoice = voices.find(voice => 
        voice.lang === 'id-ID' || voice.lang === 'id'
    );
    
    if (indonesianVoice) {
        utterance.voice = indonesianVoice;
    }
    
    speechSynthesis.speak(utterance);
}

// Play eating sound
function playEatSound() {
    if (!soundEnabled || !audioContext) return;
    
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.setValueAtTime(500, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(800, audioContext.currentTime + 0.1);
    
    gainNode.gain.setValueAtTime(config.volume * 0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
}

// Play game over sound
function playGameOverSound() {
    if (!soundEnabled || !audioContext) return;
    
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.setValueAtTime(400, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 0.3);
    
    gainNode.gain.setValueAtTime(config.volume * 0.2, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
}

// Navigation Functions
function showMainMenu() {
    hideAllScreens();
    document.getElementById('mainMenu').classList.add('active');
    stopGame();
}

function showCharacterSelect() {
    hideAllScreens();
    document.getElementById('characterSelect').classList.add('active');
}

function showLevelSelect() {
    hideAllScreens();
    document.getElementById('levelSelect').classList.add('active');
}

function showSettings() {
    hideAllScreens();
    document.getElementById('settings').classList.add('active');
}

function showGameScreen() {
    hideAllScreens();
    document.getElementById('gameScreen').classList.add('active');
    document.getElementById('startOverlay').classList.remove('hidden');
    resizeCanvas();
    initGame();
}

function hideAllScreens() {
    document.querySelectorAll('.menu, .game-container').forEach(el => {
        el.classList.remove('active');
    });
}

// Character Selection
function selectCharacter(character) {
    gameState.selectedCharacter = character;
    
    // Update visual selection
    document.querySelectorAll('.character-card').forEach(card => {
        card.classList.remove('selected');
    });
    event.target.closest('.character-card').classList.add('selected');
    
    // Start game after selection
    setTimeout(() => {
        showGameScreen();
    }, 300);
}

// Level Selection
function selectLevel(level) {
    gameState.selectedLevel = level;
    
    // Update visual selection
    document.querySelectorAll('.level-card').forEach(card => {
        card.classList.remove('selected');
    });
    event.target.closest('.level-card').classList.add('selected');
    
    // Set speed based on level
    const speeds = [250, 200, 150, 100, 80];
    config.initialSpeed = speeds[level - 1] || 200;
    
    // Return to main menu
    setTimeout(() => {
        showMainMenu();
    }, 500);
}

// Settings
document.getElementById('soundToggle').addEventListener('change', (e) => {
    soundEnabled = e.target.checked;
});

document.getElementById('voiceToggle').addEventListener('change', (e) => {
    voiceEnabled = e.target.checked;
    
    // Cancel any ongoing speech when voice is turned off
    if (!voiceEnabled) {
        speechSynthesis.cancel();
    }
});

document.getElementById('volumeSlider').addEventListener('input', (e) => {
    const volume = e.target.value;
    config.volume = volume / 100;
    document.getElementById('volumeValue').textContent = volume + '%';
});

document.getElementById('gridSize').addEventListener('change', (e) => {
    config.gridSize = parseInt(e.target.value);
});

// Canvas Resize
function resizeCanvas() {
    const size = config.gridSize * config.tileSize;
    canvas.width = size;
    canvas.height = size;
    
    // Update background grid
    canvas.style.backgroundSize = `${config.tileSize}px ${config.tileSize}px`;
}

// Initialize Game
function initGame() {
    const center = Math.floor(config.gridSize / 2);
    gameState.snake = [
        { x: center, y: center },
        { x: center - 1, y: center },
        { x: center - 2, y: center }
    ];
    gameState.direction = { x: 1, y: 0 };
    gameState.nextDirection = { x: 1, y: 0 };
    gameState.score = 0;
    gameState.fruitCount = 0;
    gameState.level = gameState.selectedLevel;
    gameState.speed = config.initialSpeed;
    gameState.isPaused = false;
    gameState.isRunning = false;
    
    generateFood();
    updateUI();
    drawGame();
}

// Start Game
function startGame() {
    if (gameState.isRunning) return;
    
    initAudioContext();
    document.getElementById('startOverlay').classList.add('hidden');
    gameState.isRunning = true;
    
    // Speak when game starts
    const startMessages = [
        'Ayo mulai!',
        'Selamat bermain!',
        'Yuk main!',
        'Semangat!',
        'Siap bermain!'
    ];
    const randomStart = startMessages[Math.floor(Math.random() * startMessages.length)];
    speak(randomStart, 1.1, 1.3);
    
    gameLoop();
}

// Game Loop
function gameLoop() {
    if (!gameState.isRunning || gameState.isPaused) return;
    
    updateGame();
    drawGame();
    
    gameState.gameLoop = setTimeout(gameLoop, gameState.speed);
}

// Update Game
function updateGame() {
    // Update direction
    gameState.direction = { ...gameState.nextDirection };
    
    // Calculate new head position
    const head = { ...gameState.snake[0] };
    head.x += gameState.direction.x;
    head.y += gameState.direction.y;
    
    // Check wall collision
    if (head.x < 0 || head.x >= config.gridSize || 
        head.y < 0 || head.y >= config.gridSize) {
        endGame();
        return;
    }
    
    // Check self collision
    if (gameState.snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        endGame();
        return;
    }
    
    // Add new head
    gameState.snake.unshift(head);
    
    // Check food collision
    if (head.x === gameState.food.x && head.y === gameState.food.y) {
        // Eat food
        gameState.score += 10;
        gameState.fruitCount++;
        playEatSound();
        generateFood();
        
        // Speak encouragement every 5 fruits
        if (gameState.fruitCount % 5 === 0) {
            const successMessages = [
                'Bagus!',
                'Hebat!',
                'Mantap!',
                'Keren!',
                'Luar biasa!',
                'Pintar sekali!',
                'Wow!'
            ];
            const randomSuccess = successMessages[Math.floor(Math.random() * successMessages.length)];
            speak(randomSuccess, 1.2, 1.4);
        }
        
        // Increase speed gradually
        if (gameState.speed > config.initialSpeed - config.maxSpeedIncrease) {
            gameState.speed = Math.max(
                config.initialSpeed - config.maxSpeedIncrease,
                gameState.speed - config.speedIncrement
            );
        }
        
        updateUI();
    } else {
        // Remove tail if no food eaten
        gameState.snake.pop();
    }
}

// Draw Game
function drawGame() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw grid lines
    ctx.strokeStyle = 'rgba(102, 126, 234, 0.1)';
    ctx.lineWidth = 1;
    
    for (let i = 0; i <= config.gridSize; i++) {
        const pos = i * config.tileSize;
        ctx.beginPath();
        ctx.moveTo(pos, 0);
        ctx.lineTo(pos, canvas.height);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, pos);
        ctx.lineTo(canvas.width, pos);
        ctx.stroke();
    }
    
    // Draw food
    drawFood();
    
    // Draw snake
    drawSnake();
}

// Draw Snake
function drawSnake() {
    const colors = characters[gameState.selectedCharacter];
    
    gameState.snake.forEach((segment, index) => {
        const x = segment.x * config.tileSize;
        const y = segment.y * config.tileSize;
        
        if (index === 0) {
            // Draw head
            ctx.fillStyle = colors.head;
            ctx.beginPath();
            ctx.roundRect(x + 2, y + 2, config.tileSize - 4, config.tileSize - 4, 8);
            ctx.fill();
            
            // Draw eyes
            ctx.fillStyle = colors.eye;
            const eyeSize = 4;
            const eyeOffset = 8;
            
            if (gameState.direction.x === 1) { // Right
                ctx.beginPath();
                ctx.arc(x + config.tileSize - eyeOffset, y + eyeOffset, eyeSize, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.arc(x + config.tileSize - eyeOffset, y + config.tileSize - eyeOffset, eyeSize, 0, Math.PI * 2);
                ctx.fill();
            } else if (gameState.direction.x === -1) { // Left
                ctx.beginPath();
                ctx.arc(x + eyeOffset, y + eyeOffset, eyeSize, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.arc(x + eyeOffset, y + config.tileSize - eyeOffset, eyeSize, 0, Math.PI * 2);
                ctx.fill();
            } else if (gameState.direction.y === -1) { // Up
                ctx.beginPath();
                ctx.arc(x + eyeOffset, y + eyeOffset, eyeSize, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.arc(x + config.tileSize - eyeOffset, y + eyeOffset, eyeSize, 0, Math.PI * 2);
                ctx.fill();
            } else { // Down
                ctx.beginPath();
                ctx.arc(x + eyeOffset, y + config.tileSize - eyeOffset, eyeSize, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.arc(x + config.tileSize - eyeOffset, y + config.tileSize - eyeOffset, eyeSize, 0, Math.PI * 2);
                ctx.fill();
            }
        } else {
            // Draw body with gradient
            const gradient = ctx.createLinearGradient(x, y, x + config.tileSize, y + config.tileSize);
            gradient.addColorStop(0, colors.body);
            gradient.addColorStop(1, colors.head);
            
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.roundRect(x + 3, y + 3, config.tileSize - 6, config.tileSize - 6, 6);
            ctx.fill();
        }
    });
}

// Draw Food
function drawFood() {
    const x = gameState.food.x * config.tileSize;
    const y = gameState.food.y * config.tileSize;
    
    // Draw fruit emoji
    ctx.font = `${config.tileSize - 8}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
        fruits[gameState.food.type],
        x + config.tileSize / 2,
        y + config.tileSize / 2
    );
    
    // Add glow effect
    ctx.shadowColor = '#FFD93D';
    ctx.shadowBlur = 10;
    ctx.fillText(
        fruits[gameState.food.type],
        x + config.tileSize / 2,
        y + config.tileSize / 2
    );
    ctx.shadowBlur = 0;
}

// Generate Food
function generateFood() {
    let newFood;
    let isValid = false;
    
    while (!isValid) {
        newFood = {
            x: Math.floor(Math.random() * config.gridSize),
            y: Math.floor(Math.random() * config.gridSize),
            type: Math.floor(Math.random() * fruits.length)
        };
        
        // Check if food is not on snake
        isValid = !gameState.snake.some(
            segment => segment.x === newFood.x && segment.y === newFood.y
        );
    }
    
    gameState.food = newFood;
}

// Update UI
function updateUI() {
    document.getElementById('score').textContent = gameState.score;
    document.getElementById('currentLevel').textContent = gameState.level;
    document.getElementById('fruitCount').textContent = gameState.fruitCount;
}

// End Game
function endGame() {
    gameState.isRunning = false;
    clearTimeout(gameState.gameLoop);
    playGameOverSound();
    
    // Update game over screen
    document.getElementById('finalScore').textContent = gameState.score;
    document.getElementById('finalFruits').textContent = gameState.fruitCount;
    
    // Random encouragement message
    const randomMessage = encouragementMessages[Math.floor(Math.random() * encouragementMessages.length)];
    document.getElementById('encouragementMessage').textContent = randomMessage;
    
    // Speak game over message
    const gameOverMessages = [
        'Yuk coba lagi!',
        'Jangan menyerah!',
        'Hampir berhasil!',
        'Kamu hebat!',
        'Main lagi yuk!',
        'Ayo coba lagi!',
        'Semangat terus!'
    ];
    const randomGameOver = gameOverMessages[Math.floor(Math.random() * gameOverMessages.length)];
    
    // Delay speech slightly so it doesn't overlap with game over sound
    setTimeout(() => {
        speak(randomGameOver, 1.0, 1.2);
    }, 300);
    
    // Show game over overlay
    document.getElementById('gameOverOverlay').classList.remove('hidden');
}

// Stop Game
function stopGame() {
    gameState.isRunning = false;
    gameState.isPaused = false;
    clearTimeout(gameState.gameLoop);
}

// Restart Game
function restartGame() {
    document.getElementById('gameOverOverlay').classList.add('hidden');
    initGame();
    startGame();
}

// Toggle Pause
function togglePause() {
    if (!gameState.isRunning) return;
    
    gameState.isPaused = !gameState.isPaused;
    
    if (gameState.isPaused) {
        document.getElementById('pauseOverlay').classList.remove('hidden');
        document.getElementById('pauseIcon').textContent = '▶️';
    } else {
        document.getElementById('pauseOverlay').classList.add('hidden');
        document.getElementById('pauseIcon').textContent = '⏸️';
        gameLoop();
    }
}

// Keyboard Controls
document.addEventListener('keydown', (e) => {
    if (!gameState.isRunning || gameState.isPaused) {
        if (e.key === ' ' || e.key === 'Enter') {
            if (!gameState.isRunning && document.getElementById('startOverlay').classList.contains('hidden') === false) {
                startGame();
            } else if (gameState.isPaused) {
                togglePause();
            }
        }
        if (gameState.isRunning) return;
    }
    
    switch (e.key) {
        case 'ArrowUp':
            e.preventDefault();
            if (gameState.direction.y === 0) {
                gameState.nextDirection = { x: 0, y: -1 };
            }
            break;
        case 'ArrowDown':
            e.preventDefault();
            if (gameState.direction.y === 0) {
                gameState.nextDirection = { x: 0, y: 1 };
            }
            break;
        case 'ArrowLeft':
            e.preventDefault();
            if (gameState.direction.x === 0) {
                gameState.nextDirection = { x: -1, y: 0 };
            }
            break;
        case 'ArrowRight':
            e.preventDefault();
            if (gameState.direction.x === 0) {
                gameState.nextDirection = { x: 1, y: 0 };
            }
            break;
        case ' ':
        case 'Escape':
            e.preventDefault();
            togglePause();
            break;
    }
});

// Polyfill for roundRect
if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function(x, y, width, height, radius) {
        this.beginPath();
        this.moveTo(x + radius, y);
        this.lineTo(x + width - radius, y);
        this.arcTo(x + width, y, x + width, y + radius, radius);
        this.lineTo(x + width, y + height - radius);
        this.arcTo(x + width, y + height, x + width - radius, y + height, radius);
        this.lineTo(x + radius, y + height);
        this.arcTo(x, y + height, x, y + height - radius, radius);
        this.lineTo(x, y + radius);
        this.arcTo(x, y, x + radius, y, radius);
        this.closePath();
        return this;
    };
}

// Initialize on page load
window.addEventListener('load', () => {
    resizeCanvas();
    
    // Load voices for speech synthesis
    if (speechSynthesis.onvoiceschanged !== undefined) {
        speechSynthesis.onvoiceschanged = () => {
            speechSynthesis.getVoices();
        };
    }
    
    // Show main menu by default
    showMainMenu();
});

// Handle window resize
window.addEventListener('resize', () => {
    if (document.getElementById('gameScreen').classList.contains('active')) {
        resizeCanvas();
        drawGame();
    }
});

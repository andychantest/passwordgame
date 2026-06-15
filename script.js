// --- 1. GETTING OUR HTML ELEMENTS ---
const timeLeftDisplay = document.getElementById('time-left');
const livesLeftDisplay = document.getElementById('lives-left');
const scoreDisplay = document.getElementById('score');
const passwordContainer = document.getElementById('password-container');
const gameOverScreen = document.getElementById('game-over');
const finalScoreDisplay = document.getElementById('final-score');
const restartButton = document.getElementById('restart-button');
const backgroundMusic = document.getElementById('background-music');
const errorSound = document.getElementById('error-sound');
const instructionScreen = document.getElementById('instruction-screen');
const understoodButton = document.getElementById('understood-button');
const startScreen = document.getElementById('start-screen');
const startButton = document.getElementById('start-button');
const gameContainer = document.getElementById('game-container');
// 新增: 取得反饋彈窗的元素
const feedbackOverlay = document.getElementById('feedback-modal-overlay');
const feedbackExplanation = document.getElementById('feedback-explanation');
const continueButton = document.getElementById('continue-button');


// --- 2. GAME VARIABLES ---
let score = 0;
let lives = 3;
let timeLeft = 60;
let gameInterval;
let timerInterval;
// 新增: 遊戲是否暫停的狀態旗標
let isPaused = false;

// --- 3. PASSWORD LISTS ---
const weakPasswords = [ '123456', 'password', '12345678', 'qwerty', '111111', 'admin', 'pass', '123', 'football', 'starwars', 'letmein', 'p@ssw0rd', 'user', 'guest', '987654321', 'dragon', 'lisa88', 'john1995', 'sunflower' ];
const strongPasswords = [ 'j#fB&2LzP@9s', '8@qR$zE!t7gY', 'Gk!p9#sA*3nD', 'vU7$mK*zL!2j', 'sW2*rF@eD!9b', '4h&zP@jK!vBq', 'cY8#sL!zP@g9', 'mZ!3kF@rP#s7', 'bT!9zP@jK#v2', 'xR@8sL#kP!gZ' ];

// --- 4. GAME LOGIC FUNCTIONS ---

// ... showStartScreen, startGame, updateTimer 函數保持不變 ...
function showStartScreen() { instructionScreen.classList.add('hidden'); startScreen.classList.remove('hidden'); }
function startGame() {
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    gameContainer.classList.remove('hidden');
    score = 0; lives = 3; timeLeft = 60;
    scoreDisplay.textContent = score;
    livesLeftDisplay.textContent = lives;
    timeLeftDisplay.textContent = timeLeft;
    passwordContainer.innerHTML = '';
    backgroundMusic.currentTime = 0;
    backgroundMusic.play().catch(error => console.log("音樂播放失敗:", error));
    resumeGame(); // 修改: 用 resumeGame 來啟動計時器
}
function updateTimer() { if (timeLeft <= 0 || lives <= 0) { endGame(); } else { timeLeft--; timeLeftDisplay.textContent = timeLeft; } }


function createPassword() {
    if (isPaused) return; // 如果遊戲暫停了，就不要產生新密碼
    const passwordEl = document.createElement('div');
    passwordEl.classList.add('password');
    const isWeak = Math.random() < 0.5;
    if (isWeak) { passwordEl.textContent = weakPasswords[Math.floor(Math.random() * weakPasswords.length)]; passwordEl.dataset.type = 'weak';
    } else { passwordEl.textContent = strongPasswords[Math.floor(Math.random() * strongPasswords.length)]; passwordEl.dataset.type = 'strong'; }
    passwordEl.style.top = '-50px';
    passwordEl.style.left = Math.random() * 85 + '%';
    passwordContainer.appendChild(passwordEl);

    setTimeout(() => {
        if (document.body.contains(passwordEl)) {
            if (passwordEl.dataset.type === 'weak') {
                // 修改: 呼叫新的 handleMistake 函數
                handleMistake('miss', passwordEl.textContent);
            }
            passwordEl.remove();
        }
    }, 6000);
}

function handlePasswordClick(event) {
    if (isPaused) return; // 如果遊戲暫停了，點擊無效
    const clickedEl = event.target;
    if (clickedEl.classList.contains('password')) {
        if (clickedEl.dataset.type === 'weak') {
            const shootSound = new Audio('shoot-sound.mp3');
            shootSound.play().catch(error => console.log("音效播放失敗:", error));
            score += 10;
            scoreDisplay.textContent = score;
        } else {
            // 修改: 呼叫新的 handleMistake 函數
            handleMistake('hit_strong', clickedEl.textContent);
        }
        clickedEl.remove();
    }
}

// *** 新增: 處理所有錯誤的核心函數 ***
function handleMistake(mistakeType, password) {
    if (lives <= 0) return; // 如果生命已經沒了，就不用再處理錯誤了
    
    pauseGame();
    playErrorSoundAndLoseLife();
    const explanation = getExplanation(mistakeType, password);
    showFeedbackModal(explanation);
}

// *** 新增: 根據錯誤類型和密碼產生解釋 ***
function getExplanation(mistakeType, password) {
    if (mistakeType === 'hit_strong') {
        return `You shot a STRONG password: "${password}". Good passwords should be a random mix of letters, numbers, and symbols. Don't shoot these!`;
    }
    if (mistakeType === 'miss') {
        // 簡單的分析
        if (/^\d+$/.test(password)) {
            return `You missed the WEAK password: "${password}". This is weak because it only contains numbers.`;
        }
        if (['password', 'qwerty', 'admin', '123456', '12345678'].includes(password)) {
            return `You missed the WEAK password: "${password}". This is one of the most common and easily hacked passwords in the world!`;
        }
        return `You missed the WEAK password: "${password}". This is weak because it's a simple, common word or pattern.`;
    }
    return 'A mistake was made. Pay attention to the rules!';
}

// *** 新增: 顯示反饋彈窗 ***
function showFeedbackModal(explanation) {
    feedbackExplanation.textContent = explanation;
    feedbackOverlay.classList.remove('hidden');
}

// *** 新增: 暫停遊戲 ***
function pauseGame() {
    isPaused = true;
    clearInterval(gameInterval);
    clearInterval(timerInterval);
    // 讓所有正在移動的密碼動畫暫停
    document.querySelectorAll('.password').forEach(p => p.style.animationPlayState = 'paused');
}

// *** 新增: 恢復遊戲 ***
function resumeGame() {
    isPaused = false;
    feedbackOverlay.classList.add('hidden'); // 隱藏彈窗
    gameInterval = setInterval(createPassword, 1800);
    timerInterval = setInterval(updateTimer, 1000);
    // 讓所有密碼動畫繼續播放
    document.querySelectorAll('.password').forEach(p => p.style.animationPlayState = 'running');
}

function playErrorSoundAndLoseLife() {
    if (lives > 0) {
        errorSound.currentTime = 0;
        errorSound.play().catch(error => console.log("音效播放失敗:", error));
        lives--;
        livesLeftDisplay.textContent = lives;
    }
    if (lives <= 0) {
        // 確保在生命歸零時能正確結束遊戲，即使遊戲是暫停的
        setTimeout(() => endGame(), 100); 
    }
}

function endGame() {
    isPaused = true; // 確保遊戲結束時是暫停狀態
    clearInterval(gameInterval);
    clearInterval(timerInterval);
    backgroundMusic.pause();
    passwordContainer.innerHTML = '';
    gameContainer.classList.add('hidden');
    feedbackOverlay.classList.add('hidden'); // 確保彈窗在遊戲結束時是隱藏的
    gameOverScreen.classList.remove('hidden');
    finalScoreDisplay.textContent = score;
}

// --- 5. EVENT LISTENERS ---
understoodButton.addEventListener('click', showStartScreen);
startButton.addEventListener('click', startGame);
restartButton.addEventListener('click', () => { isPaused = false; startGame(); }); // 確保重玩時 isPaused 狀態被重置
passwordContainer.addEventListener('click', handlePasswordClick);
// 新增: "繼續遊戲" 按鈕的事件監聽
continueButton.addEventListener('click', resumeGame);

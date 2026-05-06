// משתנים גלובליים
let score = 0;
let combo = 0;
let comboTimeout;
let gameActive = true;
let balloonCount = 0;
const MAX_BALLOONS_ON_SCREEN = 8;
let gameSpeed = 4;
let difficulty = 1;

// אלמנטים ב-DOM
const balloonsArea = document.getElementById('balloonsArea');
const scoreDisplay = document.getElementById('score');
const comboDisplay = document.getElementById('combo');
const gameMessage = document.getElementById('gameMessage');

// אתחול משחק
function initGame() {
    score = 0;
    combo = 0;
    balloonCount = 0;
    gameActive = true;
    gameSpeed = 4;
    difficulty = 1;
    scoreDisplay.textContent = '0';
    comboDisplay.textContent = '0';
    balloonsArea.innerHTML = '';
    
    // התחל ליצור בלונים
    spawnBalloons();
    
    // הגדל קושי בהדרגה
    increaseGameDifficulty();
}

// יצירת בלונים
function spawnBalloons() {
    if (!gameActive) return;
    
    // יצור בלון אקראי אם יש מקום
    if (balloonCount < MAX_BALLOONS_ON_SCREEN) {
        createBalloon();
    }
    
    // זמן חזרה עם קושי מתגבר
    const spawnRate = Math.max(300, 1000 - (difficulty * 50));
    setTimeout(spawnBalloons, spawnRate);
}

// יצירת בלון בודד
function createBalloon() {
    if (!gameActive || balloonCount >= MAX_BALLOONS_ON_SCREEN) return;
    
    const balloon = document.createElement('div');
    balloon.className = 'balloon';
    
    // מיקום אקראי
    const randomX = Math.random() * (window.innerWidth - 80);
    balloon.style.left = randomX + 'px';
    balloon.style.top = '-100px';
    
    // זמן נפילה אקראי (בין 5 ל-10 שניות, תלוי בקושי)
    const fallDuration = Math.max(3, 8 - (difficulty * 0.5));
    const randomDuration = fallDuration + (Math.random() * 2);
    
    balloon.style.animationDuration = randomDuration + 's';
    balloon.className = 'balloon falling';
    
    balloonsArea.appendChild(balloon);
    balloonCount++;
    
    // אירוע לחיצה על הבלון
    balloon.addEventListener('click', (e) => {
        e.stopPropagation();
        popBalloon(balloon);
    });
    
    // הסרת בלון אם הגיע לקצה
    setTimeout(() => {
        if (balloon.parentElement) {
            balloon.remove();
            balloonCount--;
        }
    }, (randomDuration + 1) * 1000);
}

// פיצוץ בלון
function popBalloon(balloon) {
    if (!balloon.parentElement) return;
    
    // הוסף אנימציית פיצוץ
    balloon.classList.add('burst');
    balloon.style.pointerEvents = 'none';
    
    // צור חלקיקים
    createBurstParticles(balloon);
    
    // עדכן ניקוד
    updateScore();
    
    // הוסף הודעה
    showBalloonMessage(balloon);
    
    // הסר את הבלון
    setTimeout(() => {
        balloon.remove();
        balloonCount--;
    }, 500);
    
    // הוסף אפקט קול (סימולציה עם רטט)
    if (navigator.vibrate) {
        navigator.vibrate(50);
    }
}

// עדכון ניקוד
function updateScore() {
    combo++;
    
    // ניקוד בסיס בתוך הקומבו
    const basePoints = 10;
    const comboBonus = Math.min(combo * 5, 100);
    const points = basePoints + comboBonus;
    
    score += points;
    
    // עדכן תצוגה
    scoreDisplay.textContent = score;
    comboDisplay.textContent = combo;
    
    // תוכנית איפוס קומבו
    clearTimeout(comboTimeout);
    comboTimeout = setTimeout(() => {
        combo = 0;
        comboDisplay.textContent = '0';
    }, 3000);
    
    // הוסף אפקט זה"ז לניקוד
    const scoreBox = document.querySelector('.score');
    scoreBox.style.animation = 'none';
    setTimeout(() => {
        scoreBox.style.animation = 'pulse 0.3s ease';
    }, 10);
}

// צור חלקיקי פיצוץ
function createBurstParticles(balloon) {
    const rect = balloon.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    // יצור 8 חלקיקים
    for (let i = 0; i < 8; i++) {
        const particle = document.createElement('div');
        particle.className = 'burst-particle';
        
        const angle = (i / 8) * Math.PI * 2;
        const velocity = 100 + Math.random() * 200;
        const tx = Math.cos(angle) * velocity;
        const ty = Math.sin(angle) * velocity;
        
        particle.style.left = centerX + 'px';
        particle.style.top = centerY + 'px';
        particle.style.setProperty('--tx', tx + 'px');
        particle.style.setProperty('--ty', ty + 'px');
        
        document.body.appendChild(particle);
        
        // הסר חלקיק אחרי אנימציה
        setTimeout(() => particle.remove(), 600);
    }
}

// הצג הודעה בלון שפוצץ
function showBalloonMessage(balloon) {
    const messages = [
        '💥',
        'BOOM!',
        'Nice!',
        'Great!',
        'Awesome!',
        'Perfect!',
        'מדהים!',
        '⭐'
    ];
    
    const message = messages[Math.floor(Math.random() * messages.length)];
    
    // הודעה שצופה מעל הבלון
    const msgElement = document.createElement('div');
    msgElement.className = 'game-message';
    msgElement.textContent = message;
    msgElement.style.position = 'fixed';
    msgElement.style.left = balloon.offsetLeft + 40 + 'px';
    msgElement.style.top = balloon.offsetTop + 'px';
    
    document.body.appendChild(msgElement);
    
    setTimeout(() => msgElement.remove(), 1000);
}

// הגדל קושי
function increaseGameDifficulty() {
    if (!gameActive) return;
    
    difficulty += 0.1;
    
    // כל 20 שניות, הגדל קושי
    setTimeout(increaseGameDifficulty, 20000);
}

// השתחוור משחק
function restartGame() {
    balloonsArea.innerHTML = '';
    const gameOverScreen = document.querySelector('.game-over');
    if (gameOverScreen) {
        gameOverScreen.remove();
    }
    initGame();
}

// הצג מסך סיום
function showGameOverScreen() {
    gameActive = false;
    
    const gameOverDiv = document.createElement('div');
    gameOverDiv.className = 'game-over';
    
    const finalMessage = getFinalMessage();
    
    gameOverDiv.innerHTML = `
        <div class="game-over-content">
            <h2>${finalMessage}</h2>
            <p>הניקוד הסופי: <span style="font-size: 1.2em; color: #00ff88; text-shadow: 0 0 20px #00ff88;">${score}</span></p>
            <p>בלונים שפוצצו: ${balloonCount}</p>
            <p>קומבו מקסימלי: 🔥</p>
            <br>
            <button class="restart-btn" onclick="restartGame()" style="font-size: 1.3em; padding: 15px 40px;">משחק חדש</button>
        </div>
    `;
    
    document.body.appendChild(gameOverDiv);
}

// הודעה סופית בהתאם לניקוד
function getFinalMessage() {
    if (score < 100) return 'נסה שוב! 😅';
    if (score < 300) return 'טוב! 😊';
    if (score < 600) return 'מעולה! 🎉';
    if (score < 1000) return 'יוצא דופן! 🌟';
    return 'אתה אלוף! 👑';
}

// התחל משחק כאשר העמוד נטען
window.addEventListener('load', () => {
    initGame();
    
    // סיים משחק אחרי 2 דקות (אופציונלי)
    // setTimeout(showGameOverScreen, 120000);
});

// למניעת כניסת טקסט בעת המשחק
document.addEventListener('contextmenu', (e) => {
    if (e.target.closest('.balloons-area')) {
        e.preventDefault();
    }
});

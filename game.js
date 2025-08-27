

// Get the canvas and context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');

// Game variables
let score = 0;
let gameRunning = true;
let shootMode = true; // Default to shoot mode
let gunAngle = 0;

// Player properties
const player = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    size: 50,
    speed: 5,
    color: '#0078C8'
};

// Bullets array
const bullets = [];
const bulletSize = 8;
const bulletSpeed = 10;
const bulletColor = '#FF3333';

// Coins array
const coins = [];
const coinSize = 30;
const coinColor = '#FCDE00';

// Controls
const keys = {
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false,
    w: false,
    a: false,
    s: false,
    d: false,
    ' ': false,  // Space key for shooting
    Enter: false // Enter key for shoot mode
};

// Event listeners for keyboard
window.addEventListener('keydown', (e) => {
    if (keys.hasOwnProperty(e.key)) {
        keys[e.key] = true;
        
        // Toggle shoot mode with Enter key
        if (e.key === 'Enter') {
            shootMode = !shootMode;
        }
        
        // Shoot a bullet with spacebar
        if (e.key === ' ' && shootMode) {
            shootBullet();
        }
    }
});

window.addEventListener('keyup', (e) => {
    if (keys.hasOwnProperty(e.key)) {
        keys[e.key] = false;
    }
});

// Touch controls
let touchStartX = 0;
let touchStartY = 0;
let touchEndX = 0;
let touchEndY = 0;

canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
});

canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    touchEndX = e.touches[0].clientX;
    touchEndY = e.touches[0].clientY;
});

canvas.addEventListener('touchend', (e) => {
    e.preventDefault();
    touchEndX = touchStartX;
    touchEndY = touchStartY;
});

// Function to handle player movement and gun rotation
function movePlayer() {
    if (!shootMode) {
        // Normal movement mode
        // Keyboard controls
        if (keys.ArrowUp || keys.w) {
            player.y -= player.speed;
        }
        if (keys.ArrowDown || keys.s) {
            player.y += player.speed;
        }
        if (keys.ArrowLeft || keys.a) {
            player.x -= player.speed;
        }
        if (keys.ArrowRight || keys.d) {
            player.x += player.speed;
        }

        // Touch controls
        if (touchStartX !== touchEndX || touchStartY !== touchEndY) {
            const dx = touchEndX - touchStartX;
            const dy = touchEndY - touchStartY;
            
            if (Math.abs(dx) > 10) {
                player.x += dx > 0 ? player.speed : -player.speed;
            }
            if (Math.abs(dy) > 10) {
                player.y += dy > 0 ? player.speed : -player.speed;
            }
        }
    } else {
        // Shoot mode - rotate gun
        if (keys.ArrowLeft || keys.a) {
            gunAngle -= 0.02; // Even slower rotation speed
        }
        if (keys.ArrowRight || keys.d) {
            gunAngle += 0.02; // Even slower rotation speed
        }
    }

    // Keep player within canvas bounds
    player.x = Math.max(player.size / 2, Math.min(canvas.width - player.size / 2, player.x));
    player.y = Math.max(player.size / 2, Math.min(canvas.height - player.size / 2, player.y));
}

// Function to shoot a bullet
function shootBullet() {
    const bullet = {
        x: player.x,
        y: player.y,
        angle: gunAngle,
        speed: bulletSpeed,
        timeLeft: 2000 // 2 seconds lifetime
    };
    bullets.push(bullet);
}

// Function to update bullets
function updateBullets(deltaTime) {
    for (let i = 0; i < bullets.length; i++) {
        const bullet = bullets[i];
        
        // Move bullet
        bullet.x += Math.cos(bullet.angle) * bullet.speed;
        bullet.y += Math.sin(bullet.angle) * bullet.speed;
        
        // Check if bullet is out of bounds
        if (bullet.x < 0 || bullet.x > canvas.width || 
            bullet.y < 0 || bullet.y > canvas.height) {
            bullets.splice(i, 1);
            i--;
            continue;
        }
        
        // Update lifetime
        bullet.timeLeft -= deltaTime;
        if (bullet.timeLeft <= 0) {
            bullets.splice(i, 1);
            i--;
            continue;
        }
        
        // Check for collision with coins
        for (let j = 0; j < coins.length; j++) {
            const coin = coins[j];
            const dx = bullet.x - coin.x;
            const dy = bullet.y - coin.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < (bulletSize / 2 + coinSize / 2)) {
                // Bullet hit a coin
                coins.splice(j, 1);
                bullets.splice(i, 1);
                score++;
                scoreElement.textContent = `Score: ${score}`;
                i--;
                break;
            }
        }
    }
}

// Function to spawn a coin
function spawnCoin() {
    const coin = {
        x: Math.random() * (canvas.width - coinSize * 2) + coinSize,
        y: Math.random() * (canvas.height - coinSize * 2) + coinSize,
        collected: false,
        timeLeft: 5000 // 5 seconds lifetime
    };
    coins.push(coin);
}

// Function to check collision between player and coins
function checkCollisions() {
    for (let i = 0; i < coins.length; i++) {
        const coin = coins[i];
        if (!coin.collected) {
            const dx = player.x - coin.x;
            const dy = player.y - coin.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < (player.size / 2 + coinSize / 2)) {
                coin.collected = true;
                score++;
                scoreElement.textContent = `Score: ${score}`;
                coins.splice(i, 1);
                i--;
            }
        }
    }
}

// Function to update coins
function updateCoins(deltaTime) {
    for (let i = 0; i < coins.length; i++) {
        const coin = coins[i];
        coin.timeLeft -= deltaTime;
        
        if (coin.timeLeft <= 0) {
            coins.splice(i, 1);
            i--;
        }
    }
}

// Function to draw the player and gun
function drawPlayer() {
    // Draw player
    ctx.fillStyle = player.color;
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.size / 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw gun if in shoot mode
    if (shootMode) {
        const gunLength = player.size;
        const endX = player.x + Math.cos(gunAngle) * gunLength;
        const endY = player.y + Math.sin(gunAngle) * gunLength;
        
        ctx.strokeStyle = '#FF0000';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(player.x, player.y);
        ctx.lineTo(endX, endY);
        ctx.stroke();
    }
}

// Function to draw bullets
function drawBullets() {
    ctx.fillStyle = bulletColor;
    for (const bullet of bullets) {
        ctx.beginPath();
        ctx.arc(bullet.x, bullet.y, bulletSize / 2, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Function to draw coins
function drawCoins() {
    ctx.fillStyle = coinColor;
    for (const coin of coins) {
        ctx.beginPath();
        ctx.arc(coin.x, coin.y, coinSize / 2, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Function to clear the canvas
function clearCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// Game loop variables
let lastTime = 0;
let coinTimer = 0;

// Main game loop
function gameLoop(timestamp) {
    // Calculate delta time
    const deltaTime = timestamp - lastTime;
    lastTime = timestamp;
    
    // Clear the canvas
    clearCanvas();
    
    // Move the player
    movePlayer();
    
    // Update coin timer
    coinTimer += deltaTime;
    if (coinTimer >= 2000) { // Spawn a new coin every 2 seconds
        spawnCoin();
        coinTimer = 0;
    }
    
    // Update coins
    updateCoins(deltaTime);
    
    // Update bullets
    updateBullets(deltaTime);
    
    // Check for collisions
    checkCollisions();
    
    // Draw everything
    drawCoins();
    drawBullets();
    drawPlayer();
    
    // Display shoot mode status
    if (shootMode) {
        ctx.fillStyle = '#FF0000';
        ctx.font = '16px Arial';
        ctx.fillText('SHOOT MODE: ON', 10, 30);
    }
    
    // Continue the game loop
    if (gameRunning) {
        requestAnimationFrame(gameLoop);
    }
}

// Start the game
requestAnimationFrame(gameLoop);

// Add instructions
alert("Use arrow keys or WASD to move. Collect the yellow coins before they disappear!\n\nPress Enter to toggle shoot mode. In shoot mode, use LEFT/RIGHT arrows to aim and SPACE to shoot.");


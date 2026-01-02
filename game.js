const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDiv = document.getElementById('score');
const levelDiv = document.getElementById('level');
const startBtn = document.getElementById('startBtn');

let car, obstacles, powerUps, bullets, score, speed, level, gameRunning, obstacleInterval, powerUpInterval;
let touchX = null;
let moveLeft = false;
let moveRight = false;
let velocityX = 0;
const acceleration = 0.6;
const friction = 0.15;

// Sounds
let crashSound = new Audio('https://freesound.org/data/previews/514/514654_10226555-lq.mp3');
let powerSound = new Audio('https://freesound.org/data/previews/156/156288_2733711-lq.mp3');
let shootSound = new Audio('https://freesound.org/data/previews/341/341695_6264333-lq.mp3');

function resetGame() {
    car = { x: 180, y: 500, width: 40, height: 60 };
    obstacles = [];
    powerUps = [];
    bullets = [];
    score = 0;
    level = 1;
    speed = 3;
    velocityX = 0;
    gameRunning = false;
    scoreDiv.innerText = "Score: 0";
    levelDiv.innerText = "Level: 1";
    startBtn.style.display = "inline-block";
}

function startGame() {
    resetGame();
    gameRunning = true;
    startBtn.style.display = "none";
    obstacleInterval = setInterval(createObstacle, 1000);
    powerUpInterval = setInterval(createPowerUp, 7000);
    requestAnimationFrame(draw);
}

function createObstacle() {
    if (!gameRunning) return;
    let x = Math.random() * (canvas.width - 40);
    let color = ["black","green","purple","orange"][Math.floor(Math.random()*4)];
    obstacles.push({ x, y: 0, width: 40, height: 40, color });
}

function createPowerUp() {
    if (!gameRunning) return;
    let x = Math.random() * (canvas.width - 30);
    powerUps.push({ x, y: 0, width: 30, height: 30, color: "gold" });
}

function shootBullet() {
    if (!gameRunning) return;
    bullets.push({ x: car.x + car.width/2 -5, y: car.y, width:10, height:20, speed:10 });
    shootSound.play();
}

function updateCarPosition() {
    if (moveLeft) velocityX -= acceleration;
    if (moveRight) velocityX += acceleration;

    velocityX *= (1 - friction);

    car.x += velocityX;

    if (car.x < 0) { car.x=0; velocityX=0; }
    if (car.x + car.width > canvas.width) { car.x=canvas.width-car.width; velocityX=0; }
}

function draw() {
    if (!gameRunning) return;

    updateCarPosition();

    ctx.clearRect(0,0,canvas.width,canvas.height);

    // Car
    ctx.fillStyle='red';
    ctx.fillRect(car.x,car.y,car.width,car.height);

    // Obstacles
    obstacles.forEach((obs,i)=>{
        obs.y += speed;
        ctx.fillStyle = obs.color;
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);

        if (obs.y > canvas.height) {
            obstacles.splice(i,1);
            score++;
            scoreDiv.innerText="Score: "+score;
            if(score %10===0){ speed+=0.5; level++; levelDiv.innerText="Level: "+level; }
        }

        if(car.x < obs.x + obs.width &&
           car.x + car.width > obs.x &&
           car.y < obs.y + obs.height &&
           car.y + car.height > obs.y){
            crashSound.play();
            gameOver();
        }
    });

    // Power-Ups
    powerUps.forEach((p,i)=>{
        p.y += speed;
        ctx.fillStyle=p.color;
        ctx.fillRect(p.x,p.y,p.width,p.height);

        if(car.x < p.x + p.width &&
           car.x + car.width > p.x &&
           car.y < p.y + p.height &&
           car.y + car.height > p.y){
            powerSound.play();
            score += 5;
            powerUps.splice(i,1);
            scoreDiv.innerText="Score: "+score;
        }

        if(p.y>canvas.height) powerUps.splice(i,1);
    });

    // Bullets
    bullets.forEach((b,i)=>{
        b.y -= b.speed;
        ctx.fillStyle="yellow";
        ctx.fillRect(b.x,b.y,b.width,b.height);

        obstacles.forEach((obs,j)=>{
            if(b.x < obs.x + obs.width &&
               b.x+b.width>obs.x &&
               b.y<obs.y+obs.height &&
               b.y+b.height>obs.y){
                obstacles.splice(j,1);
                bullets.splice(i,1);
                score++;
                scoreDiv.innerText="Score: "+score;
            }
        });

        if(b.y<0) bullets.splice(i,1);
    });

    requestAnimationFrame(draw);
}

function gameOver(){
    gameRunning=false;
    clearInterval(obstacleInterval);
    clearInterval(powerUpInterval);
    obstacles=[];
    bullets=[];
    powerUps=[];
    alert("Game Over! Score: "+score);
    startBtn.style.display="inline-block";
}

// Keyboard
document.addEventListener('keydown',(e)=>{
    if(!gameRunning) return;
    if(e.key==='ArrowLeft') moveLeft=true;
    if(e.key==='ArrowRight') moveRight=true;
    if(e.key===' ') shootBullet();
});

document.addEventListener('keyup',(e)=>{
    if(e.key==='ArrowLeft') moveLeft=false;
    if(e.key==='ArrowRight') moveRight=false;
});

// Touch
canvas.addEventListener('touchstart',(e)=>{ touchX=e.touches[0].clientX; });
canvas.addEventListener('touchmove',(e)=>{
    if(!gameRunning) return;
    let deltaX=e.touches[0].clientX-touchX;
    car.x+=deltaX;
    if(car.x<0) car.x=0;
    if(car.x+car.width>canvas.width) car.x=canvas.width-car.width;
    touchX=e.touches[0].clientX;
});

startBtn.addEventListener('click', startGame);

resetGame();

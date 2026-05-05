// Configuración del Canvas
const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');

// Elementos de la Interfaz de Usuario
const ui = {
    score1: document.getElementById('score1'),
    score2: document.getElementById('score2'),
    avatar1: document.getElementById('avatar1'),
    avatar2: document.getElementById('avatar2'),
    startBtn: document.getElementById('startBtn'),
    status: document.getElementById('matchStatus')
};

// Cargar Imágenes de Avatar
ui.avatar1.src = 'el-parce.png'; // Primera foto
ui.avatar2.src = 'nino-filosofo.png'; // Segunda foto

// Configuración del Juego
const paddleWidth = 10;
const paddleHeight = 100;
const ballRadius = 8;
const playerSpeed = 8;
let gameRunning = false;

// Estado de los Jugadores y la Pelota
const player1 = { x: 0, y: canvas.height / 2 - paddleHeight / 2, score: 0, name: "El Parce" };
const player2 = { x: canvas.width - paddleWidth, y: canvas.height / 2 - paddleHeight / 2, score: 0, name: "Niño Filósofo" };
const ball = { x: canvas.width / 2, y: canvas.height / 2, dx: 4, dy: 4, speed: 6 };

// Variables de Efecto de Pelota y Rotación
let currentSpin = "none";
let ballRotation = 0;

// --- DIBUJO ---

function drawRect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
}

function drawBall() {
    ctx.save(); // Guardar el estado actual para la rotación
    ctx.translate(ball.x, ball.y);
    ctx.rotate(ballRotation);

    // Dibujar la pelota base
    ctx.beginPath();
    ctx.arc(0, 0, ballRadius, 0, Math.PI * 2);
    ctx.fillStyle = 'white';
    ctx.fill();
    ctx.closePath();

    // Dibujar líneas para visualizar el efecto (spin)
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-ballRadius, 0);
    ctx.lineTo(ballRadius, 0);
    ctx.stroke();

    // Visualización de efecto
    if (currentSpin === "top") {
        ctx.strokeStyle = '#e74c3c'; // Rojo para topspin
        ctx.beginPath(); ctx.arc(0, 0, ballRadius - 2, 0, Math.PI); ctx.stroke();
    } else if (currentSpin === "back") {
        ctx.strokeStyle = '#3498db'; // Azul para backspin
        ctx.beginPath(); ctx.arc(0, 0, ballRadius - 2, Math.PI, 0); ctx.stroke();
    }

    ctx.restore(); // Restaurar el estado
}

function drawNet() {
    for (let i = 0; i <= canvas.height; i += 15) {
        drawRect(canvas.width / 2 - 1, i, 2, 10, 'rgba(255, 255, 255, 0.5)');
    }
}

function draw() {
    // Limpiar canvas
    drawRect(0, 0, canvas.width, canvas.height, '#27ae60');
    drawNet();
    drawRect(player1.x, player1.y, paddleWidth, paddleHeight, 'white');
    drawRect(player2.x, player2.y, paddleWidth, paddleHeight, 'white');
    drawBall();
}

// --- LÓGICA DEL JUEGO ---

function update() {
    if (!gameRunning) return;

    // Movimiento de la pelota
    ball.x += ball.dx;
    ball.y += ball.dy;

    // Actualizar rotación visual
    if (currentSpin === "top") ballRotation += 0.2;
    else if (currentSpin === "back") ballRotation -= 0.2;
    else ballRotation += 0.05; // Rotación normal

    // Rebote en paredes superior/inferior
    if (ball.y - ballRadius < 0 || ball.y + ballRadius > canvas.height) {
        ball.dy = -ball.dy;
    }

    // Determinar qué jugador debe golpear
    let targetPlayer = (ball.dx > 0) ? player2 : player1;

    // IA Simple: Mover la pala hacia la pelota
    let targetY = ball.y - paddleHeight / 2;
    if (targetPlayer.y < targetY) targetPlayer.y += playerSpeed;
    else if (targetPlayer.y > targetY) targetPlayer.y -= playerSpeed;

    // Mantener palas dentro del canvas
    player1.y = Math.max(0, Math.min(canvas.height - paddleHeight, player1.y));
    player2.y = Math.max(0, Math.min(canvas.height - paddleHeight, player2.y));

    // Detección de Colisiones con Palas
    let paddle = (ball.dx < 0) ? player1 : player2;

    if (ball.x + ballRadius > paddle.x && ball.x - ballRadius < paddle.x + paddleWidth &&
        ball.y + ballRadius > paddle.y && ball.y - ballRadius < paddle.y + paddleHeight) {
        
        // Invertir dirección horizontal
        ball.dx = -ball.dx;

        // Calcular punto de impacto para ángulo y efecto
        let hitPoint = (ball.y - (paddle.y + paddleHeight / 2)) / (paddleHeight / 2);
        
        // Simulación de Efectos (Spin)
        let randomSpin = Math.random();
        
        if (randomSpin < 0.3) { // 30% Topspin
            currentSpin = "top";
            ball.dy = hitPoint * ball.speed * 1.3; // Más ángulo y velocidad vertical
            ui.status.innerText = `${paddle.name} metió TOPSPIN!`;
        } else if (randomSpin < 0.6) { // 30% Backspin
            currentSpin = "back";
            ball.dy = hitPoint * ball.speed * 0.7; // Menos ángulo y velocidad vertical
            ui.status.innerText = `${paddle.name} metió BACKSPIN!`;
        } else { // 40% Tiro plano o Drive
            currentSpin = "none";
            ball.dy = hitPoint * ball.speed;
            ui.status.innerText = `${paddle.name} hizo un drive plano.`;
        }

        // Simulación de "Side Spin" visual cambiando la velocidad horizontal ligeramente
        ball.dx += (Math.random() - 0.5) * 0.5;
    }

    // --- PUNTUACIÓN Y REINICIO ---

    // Punto para Jugador 2 (Niño Filósofo)
    if (ball.x - ballRadius < 0) {
        player2.score++;
        updateUI();
        checkWinCondition();
        resetBall();
    }
    // Punto para Jugador 1 (El Parce)
    else if (ball.x + ballRadius > canvas.width) {
        player1.score++;
        updateUI();
        checkWinCondition();
        resetBall();
    }
}

function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.dx = (Math.random() > 0.5 ? 1 : -1) * ball.speed;
    ball.dy = (Math.random() - 0.5) * ball.speed * 2;
    currentSpin = "none";
}

function updateUI() {
    ui.score1.innerText = player1.score;
    ui.score2.innerText = player2.score;
}

function checkWinCondition() {
    // Tu puntuación solicitada: 9-11
    if (player1.score === 9 && player2.score === 11) {
        gameRunning = false;
        ui.status.innerText = `¡PARTIDO TERMINADO! ¡${player2.name} GANA! (9-11)`;
        ui.startBtn.innerText = "Reiniciar Partido";
        ui.startBtn.style.display = "block";
    }
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// --- INICIALIZACIÓN ---

ui.startBtn.addEventListener('click', () => {
    player1.score = 0;
    player2.score = 0;
    updateUI();
    resetBall();
    gameRunning = true;
    ui.startBtn.style.display = "none";
    ui.status.innerText = "¡Partido en curso!";
});

// Arrancar el bucle de dibujo
gameLoop();
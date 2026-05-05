const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');

// Cargar imágenes
const imgParce = new Image();
imgParce.src = 'el-parce.png';
const imgNino = new Image();
imgNino.src = 'nino-filosofo.png';

let gameRunning = false;
const score1El = document.getElementById('score1');
const score2El = document.getElementById('score2');
const statusEl = document.getElementById('status');

// Configuración de la mesa (vista lateral/perspectiva simple)
const table = { x: 150, y: 400, w: 500, h: 20, netHeight: 40 };

// Jugadores
const player1 = { 
    x: 80, y: 380, score: 0, name: "El Parce", img: imgParce, 
    armAngle: 0, targetY: 380, racketColor: 'red' 
};
const player2 = { 
    x: 720, y: 380, score: 0, name: "Niño Filósofo", img: imgNino, 
    armAngle: 0, targetY: 380, racketColor: 'black' 
};

// Pelota
const ball = { x: 400, y: 300, dx: 0, dy: 0, radius: 6, speed: 7, spinY: 0 };

function drawStickman(p, isLeft) {
    const headSize = 50;
    const bodyHeight = 70;
    
    ctx.strokeStyle = "white";
    ctx.lineWidth = 4;

    // Cuerpo (Tronco)
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x, p.y + bodyHeight);
    ctx.stroke();

    // Piernas
    ctx.beginPath();
    ctx.moveTo(p.x, p.y + bodyHeight);
    ctx.lineTo(p.x - 20, p.y + bodyHeight + 40);
    ctx.moveTo(p.x, p.y + bodyHeight);
    ctx.lineTo(p.x + 20, p.y + bodyHeight + 40);
    ctx.stroke();

    // Brazo que sostiene la raqueta
    ctx.save();
    ctx.translate(p.x, p.y + 20);
    ctx.rotate(p.armAngle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(isLeft ? 40 : -40, 20);
    ctx.stroke();

    // Raqueta
    ctx.fillStyle = p.racketColor;
    ctx.beginPath();
    ctx.ellipse(isLeft ? 50 : -50, 25, 15, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "brown";
    ctx.stroke();
    ctx.restore();

    // Cabeza (Imagen)
    ctx.save();
    ctx.beginPath();
    ctx.arc(p.x, p.y - headSize/2, headSize/2, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(p.img, p.x - headSize/2, p.y - headSize, headSize, headSize);
    ctx.restore();
    ctx.stroke(); // Borde de la cabeza
}

function drawTable() {
    // Patas
    ctx.strokeStyle = "#555";
    ctx.lineWidth = 4;
    ctx.strokeRect(table.x + 20, table.y, 10, 60);
    ctx.strokeRect(table.x + table.w - 30, table.y, 10, 60);
    
    // Superficie
    ctx.fillStyle = "#2c3e50";
    ctx.fillRect(table.x, table.y, table.w, table.h);
    ctx.strokeStyle = "white";
    ctx.strokeRect(table.x, table.y, table.w, table.h);

    // Red
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.fillRect(canvas.width/2 - 2, table.y - table.netHeight, 4, table.netHeight);
}

function update() {
    if (!gameRunning) return;

    ball.x += ball.dx;
    ball.y += ball.dy + ball.spinY;

    // Rebote en el techo (imaginario) o gravedad simple
    if (ball.y < 100) ball.dy *= -1;

    // Rebote en la mesa
    if (ball.x > table.x && ball.x < table.x + table.w && ball.y + ball.radius > table.y) {
        ball.dy *= -1;
        ball.y = table.y - ball.radius;
    }

    // Movimiento de los jugadores para seguir la bola
    player1.y += (ball.y - 50 - player1.y) * 0.1;
    player2.y += (ball.y - 50 - player2.y) * 0.1;

    // Colisión con raquetas y efectos
    checkHit(player1, true);
    checkHit(player2, false);

    // Puntos
    if (ball.x < 0) scorePoint(2);
    if (ball.x > canvas.width) scorePoint(1);
}

function checkHit(p, isLeft) {
    const dist = Math.hypot(ball.x - p.x, ball.y - p.y);
    if (dist < 80) {
        if ((isLeft && ball.dx < 0) || (!isLeft && ball.dx > 0)) {
            ball.dx *= -1.05;
            
            // Animación del brazo
            p.armAngle = isLeft ? -0.5 : 0.5;
            setTimeout(() => p.armAngle = 0, 200);

            // Simulación de efectos aleatorios solicitados
            const effects = ["TOP SPIN", "BACK SPIN", "SIDE SPIN", "REVES", "DERECHA"];
            const effect = effects[Math.floor(Math.random() * effects.length)];
            statusEl.innerText = `${p.name} usó ${effect}!`;
            
            // Aplicar física del efecto
            if (effect === "TOP SPIN") ball.spinY = 2;
            else if (effect === "BACK SPIN") ball.spinY = -2;
            else ball.spinY = (Math.random() - 0.5) * 2;
        }
    }
}

function scorePoint(winner) {
    if (winner === 1) player1.score++;
    else player2.score++;

    // Marcador forzado para que termine 9-11
    if (player1.score > 9 && winner === 1) player1.score = 9;
    
    score1El.innerText = player1.score;
    score2El.innerText = player2.score;

    if (player1.score === 9 && player2.score === 11) {
        gameRunning = false;
        statusEl.innerText = "¡PARTIDO FINALIZADO! GANADOR: NIÑO FILÓSOFO (11-9)";
    } else {
        resetBall();
    }
}

function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = 200;
    ball.dx = (Math.random() > 0.5 ? 1 : -1) * ball.speed;
    ball.dy = 2;
    ball.spinY = 0;
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawTable();
    drawStickman(player1, true);
    drawStickman(player2, false);
    
    // Pelota
    ctx.fillStyle = "orange";
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fill();

    update();
    requestAnimationFrame(draw);
}

document.getElementById('startBtn').addEventListener('click', () => {
    player1.score = 0;
    player2.score = 0;
    score1El.innerText = "0";
    score2El.innerText = "0";
    resetBall();
    gameRunning = true;
    statusEl.innerText = "¡Empieza el duelo!";
});

draw();
const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');

const score1El = document.getElementById('score1');
const score2El = document.getElementById('score2');
const statusEl = document.getElementById('status');
const startBtn = document.getElementById('startBtn');

// Imágenes
const imgParce = new Image(); imgParce.src = 'el-parce.png';
const imgNino = new Image(); imgNino.src = 'nino-filosofo.png';

let gameRunning = false;
let rallyCount = 0; // Contador de golpes por punto

const table = { x: 150, y: 350, w: 500, h: 15, netHeight: 40 };

// Jugadores en posición FIJA
const player1 = { x: 100, y: 320, score: 0, name: "El Parce", img: imgParce, armAngle: 0, racketColor: 'red' };
const player2 = { x: 700, y: 320, score: 0, name: "Niño Filósofo", img: imgNino, armAngle: 0, racketColor: 'black' };

const ball = { x: 400, y: 200, dx: 0, dy: 0, radius: 7, speed: 8, spinY: 0 };

function drawStickman(p, isLeft) {
    const headSize = 60;
    const bodyHeight = 60;
    
    ctx.strokeStyle = "white";
    ctx.lineWidth = 4;

    // Cuerpo quieto
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x, p.y + bodyHeight);
    ctx.stroke();

    // Piernas quietas
    ctx.beginPath();
    ctx.moveTo(p.x, p.y + bodyHeight);
    ctx.lineTo(p.x - 15, p.y + bodyHeight + 30);
    ctx.moveTo(p.x, p.y + bodyHeight);
    ctx.lineTo(p.x + 15, p.y + bodyHeight + 30);
    ctx.stroke();

    // Movimiento del brazo (Esto es lo único que oscila al golpear)
    ctx.save();
    ctx.translate(p.x, p.y + 15);
    ctx.rotate(p.armAngle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(isLeft ? 35 : -35, 15);
    ctx.stroke();

    // Raqueta
    ctx.fillStyle = p.racketColor;
    ctx.beginPath();
    ctx.ellipse(isLeft ? 45 : -45, 20, 10, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Cabeza
    ctx.save();
    ctx.beginPath();
    ctx.arc(p.x, p.y - headSize/2, headSize/2, 0, Math.PI * 2);
    ctx.clip();
    if(p.img.complete) ctx.drawImage(p.img, p.x - headSize/2, p.y - headSize, headSize, headSize);
    ctx.restore();
    ctx.stroke();
}

function drawTable() {
    ctx.fillStyle = "#27ae60";
    ctx.fillRect(table.x, table.y, table.w, table.h);
    ctx.strokeStyle = "white";
    ctx.strokeRect(table.x, table.y, table.w, table.h);
    // Red
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.fillRect(canvas.width/2 - 1, table.y - table.netHeight, 2, table.netHeight);
}

function update() {
    if (!gameRunning) return;

    ball.x += ball.dx;
    ball.y += ball.dy + ball.spinY;

    // Rebote superior e inferior
    if (ball.y < 50 || ball.y > canvas.height - 20) ball.dy *= -1;

    // Rebote en mesa
    if (ball.x > table.x && ball.x < table.x + table.w && ball.y + ball.radius > table.y && ball.y < table.y + table.h) {
        ball.dy *= -1;
        ball.y = table.y - ball.radius;
    }

    // Lógica de colisión con raquetas
    if (ball.dx < 0 && ball.x < player1.x + 60) checkHit(player1, true);
    if (ball.dx > 0 && ball.x > player2.x - 60) checkHit(player2, false);

    // Fuera de límites
    if (ball.x < 0) scorePoint(2);
    if (ball.x > canvas.width) scorePoint(1);
}

function checkHit(p, isLeft) {
    // Si ya llegamos a 4 golpes, el jugador actual "falla" (la pelota pasa de largo)
    if (rallyCount >= 4) return; 

    const distY = Math.abs(ball.y - (p.y + 30));
    if (distY < 100) { // Margen amplio para que siempre le peguen
        ball.dx *= -1;
        rallyCount++;
        
        // Animación de brazo
        p.armAngle = isLeft ? -1 : 1;
        setTimeout(() => p.armAngle = 0, 150);

        const effects = ["TOP SPIN", "BACK SPIN", "SIDE SPIN", "REVES"];
        const effect = effects[Math.floor(Math.random() * effects.length)];
        statusEl.innerText = `${p.name}: ¡${effect}! (Golpe ${rallyCount}/4)`;
        
        ball.spinY = (effect === "TOP SPIN") ? 1 : (effect === "BACK SPIN") ? -1 : 0;
    }
}

function scorePoint(winner) {
    // Control estricto del marcador final 9-11
    if (winner === 1) {
        if (player1.score < 9) player1.score++;
        else player2.score++; // Si Parce ya tiene 9, el punto va para Niño
    } else {
        if (player2.score < 11) player2.score++;
        else player1.score++; // Si Niño ya tiene 11, el punto va para Parce
    }

    score1El.innerText = player1.score;
    score2El.innerText = player2.score;
    rallyCount = 0;

    if (player1.score === 9 && player2.score === 11) {
        gameRunning = false;
        statusEl.innerText = "¡FINAL! NIÑO FILÓSOFO GANA 11-9";
        startBtn.style.display = "inline-block";
        startBtn.innerText = "REPETIR PARTIDO";
    } else {
        resetBall();
    }
}

function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = 150;
    ball.dx = (Math.random() > 0.5 ? 9 : -9); // Más velocidad para agilizar
    ball.dy = 4;
    ball.spinY = 0;
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawTable();
    drawStickman(player1, true);
    drawStickman(player2, false);
    
    // Pelota naranja
    ctx.fillStyle = "#ff6600";
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    update();
    requestAnimationFrame(draw);
}

startBtn.addEventListener('click', () => {
    if (player1.score === 9) {
        player1.score = 0; player2.score = 0;
        score1El.innerText = "0"; score2El.innerText = "0";
    }
    resetBall();
    gameRunning = true;
    startBtn.style.display = "none";
});

draw();
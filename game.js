// 🎮 Juego simple estilo dinosaurio de Chrome
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Configuración del canvas
canvas.width = 800;
canvas.height = 300;

// Esperar a que las fuentes se carguen
document.fonts.ready.then(() => {
  console.log('Fuentes cargadas');
});

// Variables del juego
let isGameRunning = false;
let score = 0;
let gameSpeed = 6;
let gravity = 0.6;

// Jugador
const player = {
  x: 50,
  y: 200,
  width: 30,
  height: 30,
  velocityY: 0,
  isJumping: false,
  jumpPower: -12,
  
  draw() {
    // Guardar estado del contexto
    ctx.save();
    // Sombra luminosa verde
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#91FF86';
    ctx.fillStyle = '#91FF86';
    ctx.fillRect(this.x, this.y, this.width, this.height);
    // Restaurar estado
    ctx.restore();
  },
  
  update() {
    // Aplicar gravedad
    this.velocityY += gravity;
    this.y += this.velocityY;
    
    // Limitar al suelo
    if (this.y >= 200) {
      this.y = 200;
      this.velocityY = 0;
      this.isJumping = false;
    }
  },
  
  jump() {
    if (!this.isJumping) {
      this.velocityY = this.jumpPower;
      this.isJumping = true;
    }
  }
};

// Obstáculos
const obstacles = [];

function createObstacle() {
  const rand = Math.random();
  
  if (rand < 0.4) {
    // Obstáculo normal en el suelo (40% probabilidad) - AMARILLO
    obstacles.push({
      x: canvas.width,
      y: 200,
      width: 20,
      height: 40,
      type: 'ground',
      
      draw() {
        ctx.save();
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#E1B74F';
        ctx.fillStyle = '#E1B74F';
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.restore();
      },
      
      update() {
        this.x -= gameSpeed;
      }
    });
  } else if (rand < 0.7) {
    // Obstáculo flotante (hay que pasar por debajo) (30% probabilidad) - MORADO
    obstacles.push({
      x: canvas.width,
      y: 100,
      width: 20,
      height: 50,
      type: 'floating',
      
      draw() {
        ctx.save();
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#845FED';
        ctx.fillStyle = '#845FED';
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.restore();
      },
      
      update() {
        this.x -= gameSpeed;
      }
    });
  } else {
    // Obstáculo ancho (hay que saltar preciso) (30% probabilidad) - ROJO
    // El ancho aumenta con la velocidad del juego
    const baseWidth = 80;
    const widthIncrease = (gameSpeed - 6) * 3; // +3 pixeles por cada punto de velocidad
    const finalWidth = Math.min(baseWidth + widthIncrease, 150); // Máximo 150 pixeles
    
    obstacles.push({
      x: canvas.width,
      y: 200,
      width: finalWidth,
      height: 40,
      type: 'wide',
      
      draw() {
        ctx.save();
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#E14662';
        ctx.fillStyle = '#E14662';
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.restore();
      },
      
      update() {
        this.x -= gameSpeed;
      }
    });
  }
}

// Detectar colisión
function checkCollision(player, obstacle) {
  return player.x < obstacle.x + obstacle.width &&
         player.x + player.width > obstacle.x &&
         player.y < obstacle.y + obstacle.height &&
         player.y + player.height > obstacle.y;
}

// Dibujar puntuación y velocidad
function drawScore() {
  ctx.fillStyle = '#9CDCFE';
  ctx.font = '20px "Russo One", sans-serif';
  ctx.fillText(`Puntos: ${score}`, 10, 30);
  ctx.fillText(`Velocidad: ${gameSpeed.toFixed(1)}x`, 10, 55);
}

// Dibujar mensaje de inicio
function drawStartMessage() {
  ctx.fillStyle = '#9CDCFE';
  ctx.font = '28px "Russo One", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Presiona ESPACIO para comenzar', canvas.width / 2, canvas.height / 2);
  ctx.textAlign = 'left';
}

// Dibujar mensaje de game over
function drawGameOver() {
  ctx.fillStyle = '#E14662';
  ctx.font = '36px "Russo One", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 20);
  ctx.fillStyle = '#9CDCFE';
  ctx.font = '20px "Saira", sans-serif';
  ctx.fillText(`Puntuación final: ${score}`, canvas.width / 2, canvas.height / 2 + 20);
  ctx.fillText('Presiona ESPACIO para reintentar', canvas.width / 2, canvas.height / 2 + 50);
  ctx.textAlign = 'left';
}

// Reiniciar juego
function resetGame() {
  obstacles.length = 0;
  score = 0;
  gameSpeed = 6;
  player.y = 200;
  player.velocityY = 0;
  player.isJumping = false;
  isGameRunning = true;
}

// Loop principal del juego
let lastObstacleTime = 0;
let frameCount = 0;
let lastSpeedIncrease = 0;

function gameLoop() {
  // Limpiar canvas
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // Dibujar línea del suelo
  ctx.strokeStyle = '#444';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 230);
  ctx.lineTo(canvas.width, 230);
  ctx.stroke();
  
  if (!isGameRunning) {
    drawStartMessage();
    return;
  }
  
  // Actualizar jugador
  player.update();
  player.draw();
  
  // Crear obstáculos cada cierto tiempo (más frecuente a mayor velocidad)
  frameCount++;
  const obstacleFrequency = Math.max(60, 120 - (gameSpeed * 5));
  if (frameCount - lastObstacleTime > obstacleFrequency) {
    createObstacle();
    lastObstacleTime = frameCount;
  }
  
  // Actualizar y dibujar obstáculos
  for (let i = obstacles.length - 1; i >= 0; i--) {
    obstacles[i].update();
    obstacles[i].draw();
    
    // Verificar colisión
    if (checkCollision(player, obstacles[i])) {
      isGameRunning = false;
      drawGameOver();
      return;
    }
    
    // Eliminar obstáculos fuera de pantalla y sumar puntos
    if (obstacles[i].x + obstacles[i].width < 0) {
      obstacles.splice(i, 1);
      score++;
      
      // Aumentar velocidad cada 5 puntos
      if (score > 0 && score % 5 === 0 && score !== lastSpeedIncrease) {
        gameSpeed += 0.8;
        lastSpeedIncrease = score;
      }
    }
  }
  
  // Dibujar puntuación
  drawScore();
  
  // Continuar el loop
  requestAnimationFrame(gameLoop);
}

// Controles
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    
    if (!isGameRunning && score === 0) {
      // Primer inicio
      resetGame();
      gameLoop();
    } else if (!isGameRunning && score > 0) {
      // Reintentar después de game over
      resetGame();
      frameCount = 0;
      lastObstacleTime = 0;
      lastSpeedIncrease = 0;
      gameLoop();
    } else {
      // Saltar durante el juego
      player.jump();
    }
  }
});

// También permitir click/touch para saltar
canvas.addEventListener('click', () => {
  if (!isGameRunning && score === 0) {
    resetGame();
    gameLoop();
  } else if (!isGameRunning && score > 0) {
    resetGame();
    frameCount = 0;
    lastObstacleTime = 0;
    lastSpeedIncrease = 0;
    gameLoop();
  } else if (isGameRunning) {
    player.jump();
  }
});

// Iniciar el juego mostrando la pantalla de inicio
gameLoop();
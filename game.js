// 🎮 Juego simple estilo dinosaurio de Chrome
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Variables de escala para responsive
let scale = 1;
const baseWidth = 800;
const baseHeight = 300;

// Hacer el canvas responsive
function resizeCanvas() {
  const container = canvas.parentElement;
  const containerWidth = container.clientWidth - 40; // Restar padding
  
  if (containerWidth < baseWidth) {
    scale = containerWidth / baseWidth;
    canvas.width = containerWidth;
    canvas.height = baseHeight * scale;
  } else {
    scale = 1;
    canvas.width = baseWidth;
    canvas.height = baseHeight;
  }
}

// Llamar al resize al cargar y cuando cambie el tamaño
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Variables del juego
let isGameRunning = false;
let score = 0;
let gameSpeed = 6;
let gravity = 0.6;

// Posiciones escaladas
function getScaled(value) {
  return value * scale;
}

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
    ctx.save();
    ctx.shadowBlur = getScaled(15);
    ctx.shadowColor = '#91FF86';
    ctx.fillStyle = '#91FF86';
    ctx.fillRect(
      getScaled(this.x), 
      getScaled(this.y), 
      getScaled(this.width), 
      getScaled(this.height)
    );
    ctx.restore();
  },
  
  update() {
    this.velocityY += gravity;
    this.y += this.velocityY;
    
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
    obstacles.push({
      x: baseWidth,
      y: 200,
      width: 20,
      height: 40,
      type: 'ground',
      
      draw() {
        ctx.save();
        ctx.shadowBlur = getScaled(15);
        ctx.shadowColor = '#E1B74F';
        ctx.fillStyle = '#E1B74F';
        ctx.fillRect(
          getScaled(this.x), 
          getScaled(this.y), 
          getScaled(this.width), 
          getScaled(this.height)
        );
        ctx.restore();
      },
      
      update() {
        this.x -= gameSpeed;
      }
    });
  } else if (rand < 0.7) {
    obstacles.push({
      x: baseWidth,
      y: 100,
      width: 20,
      height: 50,
      type: 'floating',
      
      draw() {
        ctx.save();
        ctx.shadowBlur = getScaled(15);
        ctx.shadowColor = '#845FED';
        ctx.fillStyle = '#845FED';
        ctx.fillRect(
          getScaled(this.x), 
          getScaled(this.y), 
          getScaled(this.width), 
          getScaled(this.height)
        );
        ctx.restore();
      },
      
      update() {
        this.x -= gameSpeed;
      }
    });
  } else {
    const baseWidthObstacle = 80;
    const widthIncrease = (gameSpeed - 6) * 3;
    const finalWidth = Math.min(baseWidthObstacle + widthIncrease, 150);
    
    obstacles.push({
      x: baseWidth,
      y: 200,
      width: finalWidth,
      height: 40,
      type: 'wide',
      
      draw() {
        ctx.save();
        ctx.shadowBlur = getScaled(15);
        ctx.shadowColor = '#E14662';
        ctx.fillStyle = '#E14662';
        ctx.fillRect(
          getScaled(this.x), 
          getScaled(this.y), 
          getScaled(this.width), 
          getScaled(this.height)
        );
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
  // Tamaño base más grande en pantallas pequeñas
  const fontSize = scale < 0.6 ? 24 : 20;
  ctx.font = `${getScaled(fontSize)}px "Russo One", sans-serif`;
  ctx.fillText(`Puntos: ${score}`, getScaled(10), getScaled(30));
  ctx.fillText(`Velocidad: ${gameSpeed.toFixed(1)}x`, getScaled(10), getScaled(60));
}

// Dibujar mensaje de inicio
function drawStartMessage() {
  ctx.fillStyle = '#9CDCFE';
  const fontSize = scale < 0.6 ? 24 : 28;
  ctx.font = `${getScaled(fontSize)}px "Russo One", sans-serif`;
  ctx.textAlign = 'center';
  
  // Detectar si es dispositivo táctil
  const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  const message = isTouchDevice ? 'Toque la pantalla para comenzar' : 'Presiona ESPACIO para comenzar';
  
  ctx.fillText(message, canvas.width / 2, canvas.height / 2);
  ctx.textAlign = 'left';
}

// Dibujar mensaje de game over
function drawGameOver() {
  ctx.fillStyle = '#E14662';
  const titleSize = scale < 0.6 ? 32 : 36;
  ctx.font = `${getScaled(titleSize)}px "Russo One", sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - getScaled(20));
  
  ctx.fillStyle = '#9CDCFE';
  const textSize = scale < 0.6 ? 18 : 20;
  ctx.font = `${getScaled(textSize)}px "Saira", sans-serif`;
  ctx.fillText(`Puntuación final: ${score}`, canvas.width / 2, canvas.height / 2 + getScaled(20));
  
  // Detectar si es dispositivo táctil
  const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  const message = isTouchDevice ? 'Toque la pantalla para reintentar' : 'Presiona ESPACIO para reintentar';
  
  ctx.fillText(message, canvas.width / 2, canvas.height / 2 + getScaled(50));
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
  ctx.lineWidth = getScaled(2);
  ctx.beginPath();
  ctx.moveTo(0, getScaled(230));
  ctx.lineTo(canvas.width, getScaled(230));
  ctx.stroke();
  
  if (!isGameRunning) {
    drawStartMessage();
    return;
  }
  
  // Actualizar jugador
  player.update();
  player.draw();
  
  // Crear obstáculos cada cierto tiempo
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
      resetGame();
      gameLoop();
    } else if (!isGameRunning && score > 0) {
      resetGame();
      frameCount = 0;
      lastObstacleTime = 0;
      lastSpeedIncrease = 0;
      gameLoop();
    } else {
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

// Iniciar el juego cuando las fuentes estén listas
window.addEventListener('load', () => {
  document.fonts.ready.then(() => {
    console.log('Fuentes cargadas, iniciando juego');
    gameLoop();
  });
});
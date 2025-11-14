const root = document.documentElement;

const backgrounds = [
  "url('assets/fondos/fondo1.png')",
  "url('assets/fondos/fondo2.png')",
  "url('assets/fondos/fondo3.png')",
  "url('assets/fondos/fondo4.png')",
  "url('assets/fondos/fondo5.png')",
  "url('assets/fondos/fondo6.png')"
];

let currentLower = 0;
let currentUpper = 1;

function updateBackgroundByScroll() {
  const scrollY = window.scrollY;
  const docHeight = document.body.scrollHeight;
  const winHeight = window.innerHeight;
  const scrollPercent = scrollY / (docHeight - winHeight);

  // Calculamos la posición exacta entre las imágenes
  const exactPosition = scrollPercent * (backgrounds.length - 1);
  const lowerIndex = Math.floor(exactPosition);
  const upperIndex = Math.min(lowerIndex + 1, backgrounds.length - 1);
  const blendFactor = exactPosition - lowerIndex;

  // Solo actualizamos las imágenes cuando realmente cambian los índices
  if (lowerIndex !== currentLower || upperIndex !== currentUpper) {
    currentLower = lowerIndex;
    currentUpper = upperIndex;
    root.style.setProperty("--bg-image-1", backgrounds[lowerIndex]);
    root.style.setProperty("--bg-image-2", backgrounds[upperIndex]);
  }

  // La opacidad se actualiza siempre para el crossfade suave
  root.style.setProperty("--blend-opacity", blendFactor);
}

// Usamos requestAnimationFrame para una animación más suave
let ticking = false;

function requestTick() {
  if (!ticking) {
    window.requestAnimationFrame(() => {
      updateBackgroundByScroll();
      ticking = false;
    });
    ticking = true;
  }
}

window.addEventListener("scroll", requestTick);
window.addEventListener("load", updateBackgroundByScroll);

// 🎯 Smooth scroll para los links del navbar
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const targetId = this.getAttribute('href');
    const targetSection = document.querySelector(targetId);
    
    if (targetSection) {
      targetSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});

// 🎨 Funcionalidad del menú lateral
const menuBtn = document.getElementById('menuBtn');
const closeMenu = document.getElementById('closeMenu');
const sideMenu = document.getElementById('sideMenu');

menuBtn.addEventListener('click', () => {
  sideMenu.classList.add('active');
});

closeMenu.addEventListener('click', () => {
  sideMenu.classList.remove('active');
});

// Cerrar menú al hacer clic fuera
document.addEventListener('click', (e) => {
  if (sideMenu.classList.contains('active') && 
      !sideMenu.contains(e.target) && 
      !menuBtn.contains(e.target)) {
    sideMenu.classList.remove('active');
  }
});
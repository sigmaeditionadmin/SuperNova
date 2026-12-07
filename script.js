// ===== SUPERNOVA INTRO ANIMATION =====
const canvas = document.getElementById('supernovaCanvas');
const ctx = canvas ? canvas.getContext('2d') : null;
let stars = [];
let shells = [];
let introStartedAt = 0;
let introFinished = false;
let lastFrameTime = 0;
let animationFrame = 0;
const INTRO_BUILD_MS = 2600;
const FLASH_MS = 500;
const SHELL_LIFETIME_MS = 2600;
function resizeCanvas() {
if (!canvas || !ctx) return;
const dpr = Math.min(window.devicePixelRatio || 1, 2);
canvas.width = Math.floor(window.innerWidth * dpr);
canvas.height = Math.floor(window.innerHeight * dpr);
canvas.style.width = `${window.innerWidth}px`;
canvas.style.height = `${window.innerHeight}px`;
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

stars = Array.from({ length: 180 }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    radius: Math.random() * 1.1 + 0.15,
    alpha: Math.random() * 0.55 + 0.15,
    phase: Math.random() * Math.PI * 2,
    speed: Math.random() * 1.2 + 0.3
}));

}
function drawStarfield(time) {
for (const star of stars) {
const twinkle = 0.82 + Math.sin(time * 0.001 * star.speed + star.phase) * 0.18;
    ctx.globalAlpha = star.alpha * twinkle;
    ctx.fillStyle = '#d9e3ff';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
}

ctx.globalAlpha = 1;

}
function drawGlow(x, y, radius, stops) {
const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
for (const [position, color] of stops) {
    gradient.addColorStop(position, color);
}

ctx.fillStyle = gradient;
ctx.beginPath();
ctx.arc(x, y, radius, 0, Math.PI * 2);
ctx.fill();

}
function drawCore(x, y, progress, time) {
const pulse = 1 + Math.sin(time * 0.008) * 0.035;
const glowRadius = 45 + progress * 100;
drawGlow(x, y, glowRadius, [
    [0, `rgba(255,255,255,${0.75 + progress * 0.25})`],
    [0.08, `rgba(255,245,210,${0.7 + progress * 0.2})`],
    [0.28, `rgba(255,171,83,${0.34 + progress * 0.2})`],
    [0.62, `rgba(241,76,58,${0.12 + progress * 0.08})`],
    [1, 'rgba(80,20,45,0)']
]);

ctx.save();
ctx.fillStyle = '#fffdf5';
ctx.shadowColor = '#ffe5a7';
ctx.shadowBlur = 28 + progress * 42;
ctx.beginPath();
ctx.arc(x, y, (3 + progress * 4) * pulse, 0, Math.PI * 2);
ctx.fill();
ctx.restore();

}
function drawShell(x, y, radius, width, color, alpha, wobble, time) {
ctx.save();
ctx.globalAlpha = alpha;
ctx.lineWidth = width;
ctx.strokeStyle = color;
ctx.shadowColor = color;
ctx.shadowBlur = width * 3;
// Slight irregularity keeps the expanding shell from looking like a perfect ring.
ctx.beginPath();
const points = 120;

for (let i = 0; i <= points; i++) {
    const angle = (i / points) * Math.PI * 2;
    const ripple =
        Math.sin(angle * 5 + time * 0.0012) * wobble +
        Math.sin(angle * 9 - time * 0.0008) * wobble * 0.35;
    const r = Math.max(0, radius + ripple);
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;

    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
}

ctx.closePath();
ctx.stroke();
ctx.restore();

}
function drawExplosion(x, y, elapsed, time) {
const progress = Math.min(1, elapsed / SHELL_LIFETIME_MS);
const eased = 1 - Math.pow(1 - progress, 2);
const maxRadius = Math.max(window.innerWidth, window.innerHeight) * 0.72;
const radius = eased * maxRadius;
const fade = Math.pow(1 - progress, 1.4);
// A soft, broad halo gives the explosion volume without scattered particles.
drawGlow(x, y, Math.max(1, radius * 1.15), [
    [0, `rgba(255,245,220,${0.08 * fade})`],
    [0.18, `rgba(255,160,82,${0.11 * fade})`],
    [0.52, `rgba(231,66,77,${0.055 * fade})`],
    [1, 'rgba(90,25,90,0)']
]);

drawShell(x, y, radius, 12 * fade + 1, '#fff0c4', 0.7 * fade, 4, time);
drawShell(x, y, radius * 0.86, 24 * fade + 2, '#ff9b59', 0.32 * fade, 7, time + 300);
drawShell(x, y, radius * 0.69, 32 * fade + 2, '#e44b67', 0.18 * fade, 10, time + 600);

const flashProgress = Math.min(1, elapsed / FLASH_MS);
const flashAlpha = Math.pow(1 - flashProgress, 2);

if (flashAlpha > 0) {
    drawGlow(x, y, 90 + flashProgress * 220, [
        [0, `rgba(255,255,255,${0.95 * flashAlpha})`],
        [0.08, `rgba(255,244,215,${0.72 * flashAlpha})`],
        [0.32, `rgba(255,162,86,${0.28 * flashAlpha})`],
        [1, 'rgba(255,70,50,0)']
    ]);
}

return progress >= 1;

}
function animateIntro(time = 0) {
if (!canvas || !ctx || introFinished) return;
lastFrameTime = time;
const width = window.innerWidth;
const height = window.innerHeight;
const x = width / 2;
const y = height / 2;
const elapsed = time - introStartedAt;

ctx.clearRect(0, 0, width, height);
ctx.fillStyle = '#02030a';
ctx.fillRect(0, 0, width, height);
drawStarfield(time);

if (elapsed < INTRO_BUILD_MS) {
    const buildProgress = Math.min(1, elapsed / INTRO_BUILD_MS);
    drawCore(x, y, buildProgress, time);
} else {
    const explosionElapsed = elapsed - INTRO_BUILD_MS;

    if (drawExplosion(x, y, explosionElapsed, time)) {
        introFinished = true;
        const overlay = document.getElementById('introOverlay');
        if (overlay) overlay.style.display = 'none';
        return;
    }
}

animationFrame = requestAnimationFrame(animateIntro);

}
function startIntro() {
if (!canvas || !ctx) return;
cancelAnimationFrame(animationFrame);
resizeCanvas();

setTimeout(() => {
    if (introFinished) return;
    introStartedAt = performance.now();
    requestAnimationFrame(animateIntro);
}, 500);

}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);
if (document.readyState === 'loading') {
document.addEventListener('DOMContentLoaded', startIntro, { once: true });
} else {
startIntro();
}
// ===== MAIN APP NAVIGATION =====
document.addEventListener('DOMContentLoaded', () => {
const navLinks = document.querySelectorAll('.nav-link');
const pages = document.querySelectorAll('.page');
navLinks.forEach(link => {
    link.addEventListener('click', event => {
        event.preventDefault();
        const targetPage = link.getAttribute('data-page');

        navLinks.forEach(navLink => navLink.classList.remove('active'));
        link.classList.add('active');

        pages.forEach(page => {
            page.classList.toggle('active', page.id === targetPage);
        });
    });
});

const searchForm = document.getElementById('searchForm');
const urlInput = document.getElementById('urlInput');

if (searchForm && urlInput) {
    searchForm.addEventListener('submit', event => {
        event.preventDefault();
        const url = urlInput.value.trim();

        if (url) {
            // Add your permitted navigation or game-launch behavior here.
            console.log('Selected URL:', url);
        }
    });
}

const themeToggle = document.getElementById('themeToggle');

if (themeToggle) {
    let isDark = true;

    themeToggle.addEventListener('click', () => {
        isDark = !isDark;

        if (isDark) {
            document.body.style.backgroundColor = '#0a0a1a';
            document.body.style.color = '#ffffff';
            themeToggle.textContent = '🌙';
        } else {
            document.body.style.backgroundColor = '#f5f5f5';
            document.body.style.color = '#0a0a1a';
            themeToggle.textContent = '☀️';
        }
    });
}

});

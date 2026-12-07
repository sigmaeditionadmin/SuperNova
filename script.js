// ===== SUPERNOVA INTRO ANIMATION =====
const canvas = document.getElementById('supernovaCanvas');
const ctx = canvas ? canvas.getContext('2d') : null;
let particles = [];
let shockwaves = [];
let stars = [];
let animationFrame = 0;
let introFinished = false;
let explosionTriggered = false;
let starGlow = 0;
let lastTime = 0;
function resizeCanvas() {
if (!canvas || !ctx) return;
const dpr = Math.min(window.devicePixelRatio || 1, 2);
canvas.width = Math.floor(window.innerWidth * dpr);
canvas.height = Math.floor(window.innerHeight * dpr);
canvas.style.width = `${window.innerWidth}px`;
canvas.style.height = `${window.innerHeight}px`;
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

stars = Array.from({ length: 240 }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    radius: Math.random() * 1.4 + 0.2,
    opacity: Math.random() * 0.7 + 0.2,
    twinkleSpeed: Math.random() * 1.5 + 0.3,
    phase: Math.random() * Math.PI * 2
}));

}
const explosionColors = [
'#fff7d6', '#ffd27a', '#ff9b50', '#ff6138',
'#db3158', '#9d4edd', '#4cc9f0'
];
class Particle {
constructor(x, y, angle, speed, size, color, life, kind = 'debris') {
this.x = x;
this.y = y;
this.vx = Math.cos(angle) * speed;
this.vy = Math.sin(angle) * speed;
this.size = size;
this.color = color;
this.life = life;
this.maxLife = life;
this.kind = kind;
this.rotation = Math.random() * Math.PI * 2;
}
update(dt) {
    const step = dt / 16.67;
    this.x += this.vx * step;
    this.y += this.vy * step;

    const drag = Math.pow(this.kind === 'plasma' ? 0.992 : 0.997, step);
    this.vx *= drag;
    this.vy *= drag;
    this.rotation += 0.01 * step;
    this.life -= dt / (this.maxLife * 1000);
}

draw() {
    const fade = Math.max(0, Math.min(1, this.life));
    const radius = Math.max(0.1, this.size * (0.35 + fade * 0.65));

    ctx.save();
    ctx.globalAlpha = fade;
    ctx.fillStyle = this.color;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = this.kind === 'plasma' ? 22 : 10;

    if (this.kind === 'plasma') {
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.beginPath();
        ctx.ellipse(0, 0, radius * 2.4, radius * 0.65, 0, 0, Math.PI * 2);
        ctx.fill();
    } else {
        ctx.beginPath();
        ctx.arc(this.x, this.y, radius, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.restore();
}

}
class Shockwave {
constructor(x, y, delay = 0, color = '255, 195, 120') {
this.x = x;
this.y = y;
this.radius = 0;
this.delay = delay;
this.speed = 2.5;
this.maxRadius = Math.max(window.innerWidth, window.innerHeight) * 0.78;
this.color = color;
this.done = false;
}
update(dt) {
    if (this.delay > 0) {
        this.delay -= dt;
        return;
    }

    this.radius += this.speed * (dt / 16.67);
    if (this.radius >= this.maxRadius) this.done = true;
}

draw() {
    if (this.delay > 0 || this.done) return;

    const fade = Math.max(0, 1 - this.radius / this.maxRadius);
    ctx.save();
    ctx.globalAlpha = fade * 0.65;
    ctx.strokeStyle = `rgba(${this.color}, ${fade})`;
    ctx.lineWidth = Math.max(0.5, 5 * fade);
    ctx.shadowColor = `rgb(${this.color})`;
    ctx.shadowBlur = 24;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
}

}
function createExplosion(x, y) {
for (let i = 0; i < 520; i++) {
const angle = Math.random() * Math.PI * 2;
const speed = 0.7 + Math.pow(Math.random(), 0.55) * 7.5;
const color = explosionColors[
Math.floor(Math.random() * explosionColors.length)
];
const size = Math.random() * 2.6 + 0.7;
    particles.push(new Particle(
        x, y, angle, speed, size, color,
        1.8 + Math.random() * 2.7,
        'debris'
    ));
}

for (let i = 0; i < 100; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1.5 + Math.random() * 5;
    const color = Math.random() > 0.35 ? '#fff3cf' : '#ffae65';

    particles.push(new Particle(
        x, y, angle, speed, Math.random() * 3 + 1.5,
        color, 0.9 + Math.random() * 0.8, 'plasma'
    ));
}

shockwaves.push(
    new Shockwave(x, y, 0, '255, 242, 210'),
    new Shockwave(x, y, 180, '255, 154, 87'),
    new Shockwave(x, y, 420, '255, 89, 77')
);

}
function drawStarfield(time) {
for (const star of stars) {
const twinkle =
0.72 + Math.sin(time * 0.001 * star.twinkleSpeed + star.phase) * 0.28;
    ctx.globalAlpha = star.opacity * twinkle;
    ctx.fillStyle = '#dce8ff';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
}

ctx.globalAlpha = 1;

}
function drawCore(x, y, intensity) {
const pulse = 1 + Math.sin(performance.now() * 0.012) * 0.045;
const glowRadius = 45 + intensity * 65;
const glow = ctx.createRadialGradient(x, y, 0, x, y, glowRadius);
glow.addColorStop(0, `rgba(255,255,255,${Math.min(1, intensity)})`);
glow.addColorStop(0.12, `rgba(255,244,205,${Math.min(0.9, intensity * 0.8)})`);
glow.addColorStop(0.35, `rgba(255,156,76,${Math.min(0.55, intensity * 0.5)})`);
glow.addColorStop(0.7, `rgba(232,65,58,${Math.min(0.2, intensity * 0.2)})`);
glow.addColorStop(1, 'rgba(80,20,60,0)');

ctx.save();
ctx.fillStyle = glow;
ctx.beginPath();
ctx.arc(x, y, glowRadius, 0, Math.PI * 2);
ctx.fill();

ctx.fillStyle = '#ffffff';
ctx.shadowColor = '#fff2c2';
ctx.shadowBlur = 45 + intensity * 40;
ctx.beginPath();
ctx.arc(x, y, (3 + intensity * 3) * pulse, 0, Math.PI * 2);
ctx.fill();
ctx.restore();

}
function animateIntro(time = 0) {
if (!canvas || !ctx || introFinished) return;
const dt = lastTime ? Math.min(time - lastTime, 40) : 16.67;
lastTime = time;

const width = window.innerWidth;
const height = window.innerHeight;
const centerX = width / 2;
const centerY = height / 2;

ctx.clearRect(0, 0, width, height);
ctx.fillStyle = '#02030a';
ctx.fillRect(0, 0, width, height);

drawStarfield(time);

if (!explosionTriggered) {
    starGlow += dt * 0.00072;
    drawCore(centerX, centerY, Math.min(starGlow, 1.8));

    if (starGlow >= 1.8) {
        explosionTriggered = true;
        createExplosion(centerX, centerY);
    }
} else {
    for (const particle of particles) {
        particle.update(dt);
        particle.draw();
    }

    for (const wave of shockwaves) {
        wave.update(dt);
        wave.draw();
    }

    particles = particles.filter(p => p.life > 0);
    shockwaves = shockwaves.filter(w => !w.done);

    if (particles.length === 0 && shockwaves.length === 0) {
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
setTimeout(() => requestAnimationFrame(animateIntro), 500);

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

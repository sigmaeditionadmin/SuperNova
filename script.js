// ===== SUPERNOVA INTRO ANIMATION =====
const canvas = document.getElementById('supernovaCanvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let particles = [];
let shockwaves = [];
let stars = [];
let animationStarted = false;
let introFinished = false;

// Create background stars
for (let i = 0; i < 200; i++) {
    stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 1.5,
        opacity: Math.random()
    });
}

// Particle class for explosion
class Particle {
    constructor(x, y, color, speed, size) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.speed = speed;
        this.size = size;
        this.angle = Math.random() * Math.PI * 2;
        this.vx = Math.cos(this.angle) * speed;
        this.vy = Math.sin(this.angle) * speed;
        this.life = 1;
        this.decay = Math.random() * 0.015 + 0.005;
        this.gravity = 0;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vx *= 0.99;
        this.vy *= 0.99;
        this.life -= this.decay;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * this.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// Shockwave ring
class Shockwave {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 0;
        this.maxRadius = Math.max(canvas.width, canvas.height) * 0.8;
        this.speed = 8;
        this.opacity = 1;
        this.thickness = 5;
    }

    update() {
        this.radius += this.speed;
        this.opacity = 1 - (this.radius / this.maxRadius);
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = this.thickness;
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#ff6b35';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }
}

// Colors for the explosion
const explosionColors = [
    '#ff6b35', '#f7c948', '#ff2e63', '#08d9d6',
    '#ffffff', '#ff9f1c', '#eaeaea', '#a78bfa',
    '#fbbf24', '#f87171', '#34d399', '#60a5fa'
];

function createExplosion(x, y) {
    // Main burst particles
    for (let i = 0; i < 300; i++) {
        const speed = Math.random() * 12 + 2;
        const color = explosionColors[Math.floor(Math.random() * explosionColors.length)];
        const size = Math.random() * 4 + 1;
        particles.push(new Particle(x, y, color, speed, size));
    }

    // Inner bright burst
    for (let i = 0; i < 100; i++) {
        const speed = Math.random() * 6 + 1;
        const color = '#ffffff';
        const size = Math.random() * 3 + 2;
        particles.push(new Particle(x, y, color, speed, size));
    }

    // Outer debris
    for (let i = 0; i < 200; i++) {
        const speed = Math.random() * 18 + 5;
        const color = explosionColors[Math.floor(Math.random() * explosionColors.length)];
        const size = Math.random() * 2 + 0.5;
        particles.push(new Particle(x, y, color, speed, size));
    }

    // Shockwaves
    for (let i = 0; i < 3; i++) {
        setTimeout(() => {
            shockwaves.push(new Shockwave(x, y));
        }, i * 200);
    }
}

// Pre-explosion star glow
let starGlow = 0;
let explosionTriggered = false;

function animateIntro() {
    if (introFinished) return;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw background stars
    stars.forEach(star => {
        star.opacity += (Math.random() - 0.5) * 0.05;
        star.opacity = Math.max(0.2, Math.min(1, star.opacity));
        ctx.save();
        ctx.globalAlpha = star.opacity * 0.5;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    });

    // Central star that builds up
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    if (!explosionTriggered) {
        starGlow += 0.02;

        // Outer glow
        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 100 + starGlow * 50);
        gradient.addColorStop(0, `rgba(255, 255, 255, ${Math.min(starGlow, 1)})`);
        gradient.addColorStop(0.3, `rgba(255, 200, 100, ${Math.min(starGlow * 0.7, 0.7)})`);
        gradient.addColorStop(0.6, `rgba(255, 100, 50, ${Math.min(starGlow * 0.4, 0.4)})`);
        gradient.addColorStop(1, 'rgba(255, 50, 0, 0)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, 100 + starGlow * 50, 0, Math.PI * 2);
        ctx.fill();

        // Core
        ctx.fillStyle = '#ffffff';
        ctx.shadowBlur = 50 + starGlow * 100;
        ctx.shadowColor = '#ff6b35';
        ctx.beginPath();
        ctx.arc(centerX, centerY, 5 + starGlow * 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Trigger explosion
        if (starGlow >= 3) {
            explosionTriggered = true;
            createExplosion(centerX, centerY);
        }
    } else {
        // Update and draw particles
        particles = particles.filter(p => p.life > 0);
        particles.forEach(p => {
            p.update();
            p.draw();
        });

        // Update and draw shockwaves
        shockwaves = shockwaves.filter(s => s.opacity > 0);
        shockwaves.forEach(s => {
            s.update();
            s.draw();
        });

        // Fade out after animation completes
        if (particles.length === 0 && shockwaves.length === 0) {
            introFinished = true;
            document.getElementById('introOverlay').style.display = 'none';
        }
    }

    requestAnimationFrame(animateIntro);
}

// Start animation after a short delay
setTimeout(() => {
    animationStarted = true;
    animateIntro();
}, 500);

// Handle resize
window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

// ===== MAIN APP NAVIGATION =====
document.addEventListener('DOMContentLoaded', () => {
    const navLinks = document.querySelectorAll('.nav-link');
    const pages = document.querySelectorAll('.page');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetPage = link.getAttribute('data-page');

            // Update active nav link
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            // Show target page
            pages.forEach(page => {
                page.classList.remove('active');
                if (page.id === targetPage) {
                    page.classList.add('active');
                }
            });
        });
    });

    // Search form
    const searchForm = document.getElementById('searchForm');
    const urlInput = document.getElementById('urlInput');

    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const url = urlInput.value.trim();
        if (url) {
            // Your proxy logic goes here
            console.log('Navigating to:', url);
            // Example: window.location.href = url;
            // Or load into your proxy frame
        }
    });

    // Theme toggle
    const themeToggle = document.getElementById('themeToggle');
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
});

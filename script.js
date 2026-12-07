// ===== SUPERNOVA INTRO ANIMATION =====
const canvas = document.getElementById('supernovaCanvas');
const ctx = canvas ? canvas.getContext('2d') : null;
let stars = [];
let introStartedAt = 0;
let introFinished = false;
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
ctx.beginPath();
const points = 120;

for (let i = 0; i <= points; i++) {
    const angle = (i / points) * Math.PI * 2;
    const ripple =
        Math.sin(angle * 5 + time * 0.0012) * wobble +
        Math.sin(angle * 9 - time * 0.0008) * wobble * 0.35;
    const currentRadius = Math.max(0, radius + ripple);
    const px = x + Math.cos(angle) * currentRadius;
    const py = y + Math.sin(angle) * currentRadius;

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
const width = window.innerWidth;
const height = window.innerHeight;
const centerX = width / 2;
const centerY = height / 2;
const elapsed = time - introStartedAt;

ctx.clearRect(0, 0, width, height);
ctx.fillStyle = '#02030a';
ctx.fillRect(0, 0, width, height);
drawStarfield(time);

if (elapsed < INTRO_BUILD_MS) {
    const progress = Math.min(1, elapsed / INTRO_BUILD_MS);
    drawCore(centerX, centerY, progress, time);
} else {
    const explosionElapsed = elapsed - INTRO_BUILD_MS;

    if (drawExplosion(centerX, centerY, explosionElapsed, time)) {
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
// ===== APP NAVIGATION AND CONTROLS =====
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
        const value = urlInput.value.trim();

        if (value) {
            // Add your app's intended search/navigation behavior here.
            console.log('Selected URL:', value);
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
            document.body.style.color = '#fff';
            themeToggle.textContent = '🌙';
        } else {
            document.body.style.backgroundColor = '#f5f5f5';
            document.body.style.color = '#0a0a1a';
            themeToggle.textContent = '☀️';
        }
    });
}

const themeSelect = document.getElementById('themeSelect');

if (themeSelect && themeToggle) {
    themeSelect.addEventListener('change', () => {
        const useDarkTheme = themeSelect.value === 'dark';

        document.body.style.backgroundColor = useDarkTheme ? '#0a0a1a' : '#f5f5f5';
        document.body.style.color = useDarkTheme ? '#fff' : '#0a0a1a';
        themeToggle.textContent = useDarkTheme ? '🌙' : '☀️';
    });
}

// ===== BLACKJACK GAME =====
const blackjackRoot = document.getElementById('blackjackGame');

if (!blackjackRoot) return;

const suits = [
    { name: 'hearts', symbol: '♥', red: true },
    { name: 'diamonds', symbol: '♦', red: true },
    { name: 'clubs', symbol: '♣', red: false },
    { name: 'spades', symbol: '♠', red: false }
];
const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

const dealerHandEl = document.getElementById('blackjackDealer');
const playerHandEl = document.getElementById('blackjackPlayer');
const dealerScoreEl = document.querySelector('#blackjackDealerScore span');
const playerScoreEl = document.querySelector('#blackjackPlayerScore span');
const statusEl = document.getElementById('blackjackStatus');
const dealButton = document.getElementById('blackjackDeal');
const hitButton = document.getElementById('blackjackHit');
const standButton = document.getElementById('blackjackStand');

if (
    !dealerHandEl || !playerHandEl || !dealerScoreEl || !playerScoreEl ||
    !statusEl || !dealButton || !hitButton || !standButton
) {
    return;
}

let deck = [];
let dealerHand = [];
let playerHand = [];
let roundOver = true;

function makeDeck() {
    deck = [];

    for (const suit of suits) {
        for (const rank of ranks) {
            deck.push({ rank, suit });
        }
    }

    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
}

function handScore(hand) {
    let score = 0;
    let aces = 0;

    for (const card of hand) {
        if (card.rank === 'A') {
            score += 11;
            aces++;
        } else if (['J', 'Q', 'K'].includes(card.rank)) {
            score += 10;
        } else {
            score += Number(card.rank);
        }
    }

    while (score > 21 && aces > 0) {
        score -= 10;
        aces--;
    }

    return score;
}

function renderHand(hand, element) {
    element.replaceChildren();

    for (const card of hand) {
        const cardEl = document.createElement('div');
        cardEl.className = `blackjack-card${card.suit.red ? ' red-suit' : ''}`;

        const top = document.createElement('span');
        top.className = 'blackjack-card-corner';
        top.textContent = card.rank;

        const suit = document.createElement('span');
        suit.className = 'blackjack-card-suit';
        suit.textContent = card.suit.symbol;

        const bottom = document.createElement('span');
        bottom.className = 'blackjack-card-corner bottom';
        bottom.textContent = card.rank;

        cardEl.append(top, suit, bottom);
        element.appendChild(cardEl);
    }
}

function updateDisplay() {
    renderHand(dealerHand, dealerHandEl);
    renderHand(playerHand, playerHandEl);
    dealerScoreEl.textContent = dealerHand.length ? handScore(dealerHand) : '—';
    playerScoreEl.textContent = playerHand.length ? handScore(playerHand) : '—';
}

function endRound(message) {
    roundOver = true;
    statusEl.textContent = message;
    dealButton.disabled = false;
    hitButton.disabled = true;
    standButton.disabled = true;
}

function dealerTurn() {
    while (handScore(dealerHand) < 17) {
        dealerHand.push(deck.pop());
    }

    updateDisplay();

    const playerScore = handScore(playerHand);
    const dealerScore = handScore(dealerHand);

    if (dealerScore > 21) {
        endRound('Dealer busts — you win!');
    } else if (dealerScore > playerScore) {
        endRound('Dealer wins.');
    } else if (dealerScore < playerScore) {
        endRound('You win!');
    } else {
        endRound('Push — it’s a tie.');
    }
}

function startRound() {
    makeDeck();
    dealerHand = [deck.pop()];
    playerHand = [deck.pop(), deck.pop()];
    roundOver = false;

    updateDisplay();
    dealButton.disabled = true;
    hitButton.disabled = false;
    standButton.disabled = false;

    if (handScore(playerHand) === 21) {
        statusEl.textContent = 'Blackjack! Dealer plays.';
        dealerTurn();
    } else {
        statusEl.textContent = 'Hit or stand?';
    }
}

dealButton.addEventListener('click', startRound);

hitButton.addEventListener('click', () => {
    if (roundOver) return;

    playerHand.push(deck.pop());
    updateDisplay();

    const score = handScore(playerHand);

    if (score > 21) {
        endRound('Bust — dealer wins.');
    } else if (score === 21) {
        statusEl.textContent = '21! Stand or let the dealer play.';
    }
});

standButton.addEventListener('click', () => {
    if (!roundOver) dealerTurn();
});

});

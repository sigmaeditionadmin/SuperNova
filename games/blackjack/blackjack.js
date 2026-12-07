(() => {
const suits = [
{ symbol: '♥', red: true },
{ symbol: '♦', red: true },
{ symbol: '♣', red: false },
{ symbol: '♠', red: false }
];
const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const dealerHandEl = document.getElementById('dealer-hand');
const playerHandEl = document.getElementById('player-hand');
const dealerScoreEl = document.getElementById('dealer-score');
const playerScoreEl = document.getElementById('player-score');
const statusEl = document.getElementById('status');
const dealButton = document.getElementById('deal');
const hitButton = document.getElementById('hit');
const standButton = document.getElementById('stand');

let deck = [];
let dealerHand = [];
let playerHand = [];
let roundOver = true;

function createDeck() {
    deck = [];

    for (const suit of suits) {
        for (const rank of ranks) {
            deck.push({ suit, rank });
        }
    }

    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
}

function score(hand) {
    let total = 0;
    let aces = 0;

    for (const card of hand) {
        if (card.rank === 'A') {
            total += 11;
            aces++;
        } else if (['J', 'Q', 'K'].includes(card.rank)) {
            total += 10;
        } else {
            total += Number(card.rank);
        }
    }

    while (total > 21 && aces > 0) {
        total -= 10;
        aces--;
    }

    return total;
}

function renderHand(hand, element) {
    element.replaceChildren();

    for (const card of hand) {
        const cardEl = document.createElement('div');
        cardEl.className = `card${card.suit.red ? ' red' : ''}`;

        const top = document.createElement('span');
        top.className = 'corner';
        top.textContent = card.rank;

        const suit = document.createElement('span');
        suit.className = 'suit';
        suit.textContent = card.suit.symbol;

        const bottom = document.createElement('span');
        bottom.className = 'corner bottom';
        bottom.textContent = card.rank;

        cardEl.append(top, suit, bottom);
        element.appendChild(cardEl);
    }
}

function updateDisplay() {
    renderHand(dealerHand, dealerHandEl);
    renderHand(playerHand, playerHandEl);
    dealerScoreEl.textContent = dealerHand.length ? score(dealerHand) : '—';
    playerScoreEl.textContent = playerHand.length ? score(playerHand) : '—';
}

function endRound(message) {
    roundOver = true;
    statusEl.textContent = message;
    dealButton.disabled = false;
    hitButton.disabled = true;
    standButton.disabled = true;
}

function dealerTurn() {
    while (score(dealerHand) < 17) {
        dealerHand.push(deck.pop());
    }

    updateDisplay();

    const playerTotal = score(playerHand);
    const dealerTotal = score(dealerHand);

    if (dealerTotal > 21) {
        endRound('Dealer busts — you win!');
    } else if (dealerTotal > playerTotal) {
        endRound('Dealer wins.');
    } else if (dealerTotal < playerTotal) {
        endRound('You win!');
    } else {
        endRound('Push — it’s a tie.');
    }
}

function startRound() {
    createDeck();
    dealerHand = [deck.pop()];
    playerHand = [deck.pop(), deck.pop()];
    roundOver = false;

    updateDisplay();
    dealButton.disabled = true;
    hitButton.disabled = false;
    standButton.disabled = false;

    if (score(playerHand) === 21) {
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

    const total = score(playerHand);

    if (total > 21) {
        endRound('Bust — dealer wins.');
    } else if (total === 21) {
        statusEl.textContent = '21! Stand or let the dealer play.';
    }
});

standButton.addEventListener('click', () => {
    if (!roundOver) dealerTurn();
});

})();

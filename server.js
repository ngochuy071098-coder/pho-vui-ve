const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

const ITEMS = ['nai', 'bau', 'ga', 'ca', 'cua', 'tom'];
const INITIAL_COINS = 10000;
const REFILL_AMOUNT = 10000;

let dealerId = null;
const players = {}; // { socketId: { id, name, isDealer, coins, bets, luckyCharm, lastWin } }
const pendingRefills = {}; // { socketId: { id, name, amount, requestedAt } }

let oddsConfig = {
  payoutMultiplier: 1,
  weights: { nai: 100, bau: 100, ga: 100, ca: 100, cua: 100, tom: 100 }
};

let roundState = {
  status: 'BETTING', // 'BETTING' | 'OPENED'
  lastDice: ['ga', 'nai', 'ca'],
  lastRoundSummary: []
};

function pickWeightedDice() {
  const result = [];
  for (let d = 0; d < 3; d++) {
    const totalW = ITEMS.reduce((sum, item) => sum + Math.max(0, Number(oddsConfig.weights[item] ?? 100)), 0);
    if (totalW <= 0) {
      result.push(ITEMS[Math.floor(Math.random() * ITEMS.length)]);
      continue;
    }
    let r = Math.random() * totalW;
    let chosen = ITEMS[0];
    for (const item of ITEMS) {
      const w = Math.max(0, Number(oddsConfig.weights[item] ?? 100));
      if (r <= w) {
        chosen = item;
        break;
      }
      r -= w;
    }
    result.push(chosen);
  }
  return result;
}

function getPublicState() {
  return {
    dealerId,
    players,
    pendingRefills: Object.values(pendingRefills),
    oddsConfig,
    roundState
  };
}

function broadcastState() {
  io.emit('stateUpdate', getPublicState());
}

io.on('connection', (socket) => {
  socket.emit('stateUpdate', getPublicState());

  socket.on('joinTable', ({ name, wantDealer }) => {
    const cleanName = (name || 'Người chơi').trim().slice(0, 14) || 'Người chơi';
    const asDealer = Boolean(wantDealer) && !dealerId;
    if (asDealer) {
      dealerId = socket.id;
    }

    players[socket.id] = {
      id: socket.id,
      name: cleanName,
      isDealer: asDealer,
      coins: INITIAL_COINS,
      bets: { nai: 0, bau: 0, ga: 0, ca: 0, cua: 0, tom: 0 },
      luckyCharm: false,
      lastWin: 0
    };

    socket.emit('joined', { id: socket.id, isDealer: asDealer });
    broadcastState();
  });

  socket.on('claimDealer', () => {
    if (!players[socket.id]) return;
    if (!dealerId || dealerId === socket.id) {
      dealerId = socket.id;
      Object.values(players).forEach(p => {
        p.isDealer = p.id === dealerId;
      });
      broadcastState();
    }
  });

  socket.on('updateOdds', (newConfig) => {
    if (socket.id !== dealerId) return;
    const mult = Number(newConfig.payoutMultiplier);
    if (!Number.isNaN(mult) && mult >= 0.1 && mult <= 20) {
      oddsConfig.payoutMultiplier = mult;
    }
    if (newConfig.weights) {
      for (const item of ITEMS) {
        const w = Number(newConfig.weights[item]);
        if (!Number.isNaN(w) && w >= 0 && w <= 1000) {
          oddsConfig.weights[item] = w;
        }
      }
    }
    broadcastState();
  });

  // Người chơi gửi yêu cầu +10.000 xu cho Admin duyệt
  socket.on('requestRefill', () => {
    const p = players[socket.id];
    if (!p) return;
    if (p.isDealer) {
      p.coins += REFILL_AMOUNT;
      broadcastState();
      return;
    }
    pendingRefills[socket.id] = {
      id: socket.id,
      name: p.name,
      amount: REFILL_AMOUNT,
      requestedAt: Date.now()
    };
    broadcastState();
  });

  // Admin duyệt hoặc từ chối yêu cầu +10.000 xu
  socket.on('resolveRefill', ({ targetId, approved }) => {
    if (socket.id !== dealerId) return;
    const req = pendingRefills[targetId];
    if (!req) return;

    if (approved && players[targetId]) {
      players[targetId].coins += req.amount;
    }
    delete pendingRefills[targetId];
    broadcastState();
  });

  // Admin buff / tắt bùa may mắn x2 tỉ lệ đậu cho từng người chơi
  socket.on('toggleLuckyCharm', (targetId) => {
    if (socket.id !== dealerId) return;
    const target = players[targetId];
    if (!target || target.isDealer) return;
    target.luckyCharm = !target.luckyCharm;
    broadcastState();
  });

  socket.on('placeBet', ({ item, amount }) => {
    const p = players[socket.id];
    if (!p || roundState.status !== 'BETTING') return;
    if (!ITEMS.includes(item)) return;
    const amt = Math.floor(Number(amount));
    if (!amt || amt <= 0 || p.coins < amt) return;

    p.coins -= amt;
    p.bets[item] += amt;
    broadcastState();
  });

  socket.on('clearMyBets', () => {
    const p = players[socket.id];
    if (!p || roundState.status !== 'BETTING') return;
    let refund = 0;
    for (const item of ITEMS) {
      refund += p.bets[item];
      p.bets[item] = 0;
    }
    p.coins += refund;
    broadcastState();
  });

  socket.on('openDice', () => {
    if (socket.id !== dealerId || roundState.status !== 'BETTING') return;

    const dice = pickWeightedDice();
    roundState.status = 'OPENED';
    roundState.lastDice = dice;

    const summary = [];
    for (const p of Object.values(players)) {
      let totalBet = 0;
      let winPayout = 0;
      const charmFactor = p.luckyCharm ? 2 : 1;

      for (const item of ITEMS) {
        const bet = p.bets[item] || 0;
        totalBet += bet;
        if (bet > 0) {
          const rawMatches = dice.filter(d => d === item).length;
          if (rawMatches > 0) {
            const effectiveMatches = rawMatches * charmFactor;
            const profit = Math.round(bet * effectiveMatches * oddsConfig.payoutMultiplier);
            winPayout += bet + profit;
          }
        }
      }

      p.coins += winPayout;
      const net = winPayout - totalBet;
      p.lastWin = net;

      if (totalBet > 0) {
        summary.push({
          name: p.name,
          isDealer: p.isDealer,
          hadCharm: Boolean(p.luckyCharm),
          totalBet,
          winPayout,
          net
        });
      }
    }

    roundState.lastRoundSummary = summary;
    broadcastState();
  });

  socket.on('newRound', () => {
    if (socket.id !== dealerId) return;
    roundState.status = 'BETTING';
    roundState.lastRoundSummary = [];
    for (const p of Object.values(players)) {
      p.bets = { nai: 0, bau: 0, ga: 0, ca: 0, cua: 0, tom: 0 };
      p.luckyCharm = false;
      p.lastWin = 0;
    }
    broadcastState();
  });

  socket.on('disconnect', () => {
    delete players[socket.id];
    delete pendingRefills[socket.id];
    if (dealerId === socket.id) {
      const remaining = Object.keys(players);
      dealerId = remaining.length > 0 ? remaining[0] : null;
      if (dealerId && players[dealerId]) {
        players[dealerId].isDealer = true;
      }
    }
    broadcastState();
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Xới Bầu Cua chạy tại cổng ${PORT}`);
});

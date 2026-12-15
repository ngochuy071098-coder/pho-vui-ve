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

let dealerId = null;
const players = {}; // { socketId: { id, name, isDealer, coins, bets: { nai: 0... } } }

// Tỉ lệ thắng do nhà cái quy định (hệ số trả thưởng cho mỗi 1 xu thắng, vd 1 = ăn 1:1, 2 = ăn 1:2, 0.5 = ăn 0.5)
// Trọng số ra mặt (weight) để nhà cái điều chỉnh xác suất xuất hiện (mặc định bằng nhau = 100)
let oddsConfig = {
  payoutMultiplier: 1, // 1 nghĩa là đặt 1000 thắng được 1000 lãi (+ gốc = 2000)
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
      lastWin: 0
    };

    socket.emit('joined', { id: socket.id, isDealer: asDealer });
    broadcastState();
  });

  // Nhà cái nhận chức hoặc nhường chức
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

  // Nhà cái cập nhật tỉ lệ thắng & trọng số từng ô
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

  // Người chơi đặt cược trong pha BETTING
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

  // Người chơi xóa cược ván hiện tại (hoàn lại tiền khi chưa xổ)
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

  // Nhà cái bấm xổ / mở bát
  socket.on('openDice', () => {
    if (socket.id !== dealerId || roundState.status !== 'BETTING') return;

    const dice = pickWeightedDice();
    roundState.status = 'OPENED';
    roundState.lastDice = dice;

    const summary = [];
    for (const p of Object.values(players)) {
      let totalBet = 0;
      let winPayout = 0; // Tổng tiền nhận lại (gốc trúng + tiền thắng theo hệ số nhà cái)

      for (const item of ITEMS) {
        const bet = p.bets[item] || 0;
        totalBet += bet;
        if (bet > 0) {
          const matchCount = dice.filter(d => d === item).length;
          if (matchCount > 0) {
            const profit = Math.round(bet * matchCount * oddsConfig.payoutMultiplier);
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
          totalBet,
          winPayout,
          net
        });
      }
    }

    roundState.lastRoundSummary = summary;
    broadcastState();
  });

  // Nhà cái mở ván mới (reset cược của ván cũ)
  socket.on('newRound', () => {
    if (socket.id !== dealerId) return;
    roundState.status = 'BETTING';
    roundState.lastRoundSummary = [];
    for (const p of Object.values(players)) {
      p.bets = { nai: 0, bau: 0, ga: 0, ca: 0, cua: 0, tom: 0 };
      p.lastWin = 0;
    }
    broadcastState();
  });

  // Cấp lại 10.000 xu nếu người chơi hết tiền hoặc muốn nạp lại
  socket.on('refillCoins', () => {
    const p = players[socket.id];
    if (!p) return;
    p.coins = INITIAL_COINS;
    broadcastState();
  });

  socket.on('disconnect', () => {
    delete players[socket.id];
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

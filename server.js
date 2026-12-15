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

const SHOP_ITEMS = {
  seal_charm: {
    key: 'seal_charm',
    name: 'Bùa phong ấn',
    icon: '🔒',
    price: 25000,
    desc: 'Cấm buff, cấm theo cược (gôm) & mọi tính năng trừ đặt cược và debuff'
  },
  thief_mask: {
    key: 'thief_mask',
    name: 'Mặt nạ đạo chích',
    icon: '🎭',
    price: 70000,
    desc: 'Trộm 25% số tiền đang cược trên bàn của người chơi khác ngẫu nhiên'
  },
  ward_charm: {
    key: 'ward_charm',
    name: 'Bùa hộ đạo',
    icon: '🛡️',
    price: 90000,
    desc: 'Chống lại mọi đòn tấn công từ vật phẩm khác'
  }
};

const FATES = {
  commoner: {
    key: 'commoner',
    name: 'Thường dân',
    icon: '🧑',
    kind: 'NONE',
    factor: 1
  },
  destiny_child: {
    key: 'destiny_child',
    name: 'Khí vận chi tử',
    icon: '⚡',
    kind: 'BUFF',
    factor: 3
  },
  heaven_bane: {
    key: 'heaven_bane',
    name: 'Thiên sát tinh',
    icon: '☄️',
    kind: 'DEBUFF',
    factor: 3
  },
  buddha_statue: {
    key: 'buddha_statue',
    name: 'Vớ được tượng phật',
    icon: '🪷',
    kind: 'BUFF',
    factor: 3
  }
};

const FATE_KEYS = Object.keys(FATES);
const RANDOM_FATE_WEIGHTS = {
  commoner: 40,
  destiny_child: 20,
  heaven_bane: 20,
  buddha_statue: 20
};

let dealerId = null;
const players = {};
const pendingRefills = {};
let actionLogs = []; // Thông báo sự kiện vật phẩm / trộm / phong ấn

let oddsConfig = {
  maxBetPerCell: 50000,
  payoutMultiplier: 1,
  weights: { nai: 100, bau: 100, ga: 100, ca: 100, cua: 100, tom: 100 }
};

let roundState = {
  status: 'BETTING',
  lastDice: ['ga', 'nai', 'ca'],
  lastRoundSummary: []
};

function pushLog(msg) {
  actionLogs.unshift({ id: Date.now() + '-' + Math.random().toString(36).slice(2, 6), text: msg });
  if (actionLogs.length > 8) actionLogs.pop();
}

function pickRandomFateKey() {
  const total = FATE_KEYS.reduce((sum, k) => sum + (RANDOM_FATE_WEIGHTS[k] || 0), 0);
  if (total <= 0) return 'commoner';
  let r = Math.random() * total;
  for (const k of FATE_KEYS) {
    const w = RANDOM_FATE_WEIGHTS[k] || 0;
    if (r <= w) return k;
    r -= w;
  }
  return 'commoner';
}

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

function createEmptyBets() {
  return { nai: 0, bau: 0, ga: 0, ca: 0, cua: 0, tom: 0 };
}

function getPublicState() {
  return {
    dealerId,
    players,
    fates: FATES,
    shopItems: SHOP_ITEMS,
    pendingRefills: Object.values(pendingRefills),
    actionLogs,
    oddsConfig,
    roundState
  };
}

function broadcastState() {
  io.emit('stateUpdate', getPublicState());
}

function applySealToTarget(actorName, target, isGift) {
  if (target.wardCharm) {
    pushLog(`🛡️ ${target.name} có Bùa hộ đạo nên chặn thành công ${isGift ? 'quà' : ''} Bùa phong ấn từ ${actorName}!`);
    return false;
  }
  target.sealed = true;
  // Cấm buff: nếu đang có buff thì đưa về Thường dân
  const curFate = FATES[target.fateKey];
  if (curFate && curFate.kind === 'BUFF') {
    target.fateKey = 'commoner';
  }
  pushLog(`🔒 ${actorName} đã ${isGift ? 'tặng' : 'dùng'} Bùa phong ấn lên ${target.name} (cấm buff, cấm gôm, chỉ được cược & nhận debuff)!`);
  return true;
}

function executeThiefMask(actor) {
  const candidates = [];
  for (const p of Object.values(players)) {
    if (p.id === actor.id || p.isDealer) continue;
    if (p.wardCharm) continue;
    for (const item of ITEMS) {
      const betAmt = p.bets?.[item] || 0;
      if (betAmt > 0) {
        candidates.push({ victim: p, item, betAmt });
      }
    }
  }

  if (candidates.length === 0) {
    pushLog(`🎭 ${actor.name} dùng Mặt nạ đạo chích nhưng không trộm được tiền cược hợp lệ nào.`);
    return;
  }

  // Trộm ngẫu nhiên 25% số tiền đang cược trên bàn từ các ô/người chơi khác
  const shuffled = candidates.sort(() => Math.random() - 0.5);
  let stolenTotal = 0;
  const details = [];

  for (const entry of shuffled) {
    const stealAmt = Math.max(1, Math.floor(entry.betAmt * 0.25));
    const actualSteal = Math.min(entry.betAmt, stealAmt);
    entry.victim.bets[entry.item] -= actualSteal;
    actor.coins += actualSteal;
    stolenTotal += actualSteal;
    details.push(`${entry.victim.name} (${actualSteal.toLocaleString('vi-VN')})`);
    if (details.length >= 3 && Math.random() < 0.5) break;
  }

  pushLog(`🎭 ${actor.name} dùng Mặt nạ đạo chích trộm tổng ${stolenTotal.toLocaleString('vi-VN')} xu từ cược của: ${details.join(', ')}!`);
}

function applyWardToTarget(actorName, target, isGift) {
  target.wardCharm = true;
  target.sealed = false;
  pushLog(`🛡️ ${target.name} ${isGift ? `được ${actorName} tặng` : 'đã kích hoạt'} Bùa hộ đạo (miễn nhiễm mọi vật phẩm)!`);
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
      bets: createEmptyBets(),
      fateKey: 'commoner',
      sealed: false,
      wardCharm: false,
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

  // Admin cập nhật tỉ lệ & mức cược tối đa thủ công
  socket.on('updateOdds', (newConfig) => {
    if (socket.id !== dealerId) return;

    const maxBet = Number(newConfig.maxBetPerCell);
    if (!Number.isNaN(maxBet) && maxBet >= 100 && maxBet <= 100000000) {
      oddsConfig.maxBetPerCell = Math.floor(maxBet);
    }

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

  // Nhà cái chọn thủ công mệnh cách (người bị phong ấn bị cấm buff)
  socket.on('setPlayerFate', ({ targetId, fateKey }) => {
    if (socket.id !== dealerId) return;
    const target = players[targetId];
    if (!target || target.isDealer) return;
    if (!FATES[fateKey]) return;

    const fate = FATES[fateKey];
    if (target.sealed && fate.kind === 'BUFF') {
      pushLog(`🔒 ${target.name} đang bị phong ấn nên không thể nhận buff "${fate.name}"!`);
      broadcastState();
      return;
    }

    target.fateKey = fateKey;
    broadcastState();
  });

  socket.on('randomizePlayerFate', (targetId) => {
    if (socket.id !== dealerId) return;
    const target = players[targetId];
    if (!target || target.isDealer) return;

    let picked = pickRandomFateKey();
    if (target.sealed && FATES[picked]?.kind === 'BUFF') {
      picked = Math.random() < 0.5 ? 'commoner' : 'heaven_bane';
    }
    target.fateKey = picked;
    broadcastState();
  });

  socket.on('randomizeAllFates', () => {
    if (socket.id !== dealerId) return;
    for (const p of Object.values(players)) {
      if (!p.isDealer) {
        let picked = pickRandomFateKey();
        if (p.sealed && FATES[picked]?.kind === 'BUFF') {
          picked = Math.random() < 0.5 ? 'commoner' : 'heaven_bane';
        }
        p.fateKey = picked;
      }
    }
    broadcastState();
  });

  // Người chơi mua vật phẩm
  socket.on('buyItem', ({ itemKey, targetId }) => {
    const buyer = players[socket.id];
    if (!buyer || buyer.isDealer) return;
    if (buyer.sealed) return; // Bị phong ấn: cấm mọi tính năng trừ đặt cược và debuff

    const shopItem = SHOP_ITEMS[itemKey];
    if (!shopItem || buyer.coins < shopItem.price) return;

    if (itemKey === 'seal_charm') {
      const target = players[targetId];
      if (!target || target.id === buyer.id || target.isDealer) return;
      buyer.coins -= shopItem.price;
      applySealToTarget(buyer.name, target, false);
      broadcastState();
      return;
    }

    if (itemKey === 'thief_mask') {
      buyer.coins -= shopItem.price;
      executeThiefMask(buyer);
      broadcastState();
      return;
    }

    if (itemKey === 'ward_charm') {
      buyer.coins -= shopItem.price;
      applyWardToTarget(buyer.name, buyer, false);
      broadcastState();
    }
  });

  // Admin tặng vật phẩm cho người chơi (không tốn xu của Admin)
  socket.on('giftItem', ({ itemKey, targetId }) => {
    if (socket.id !== dealerId) return;
    const target = players[targetId];
    if (!target || target.isDealer) return;

    if (itemKey === 'seal_charm') {
      applySealToTarget('Admin', target, true);
    } else if (itemKey === 'thief_mask') {
      const actorForSteal = {
        ...target,
        coins: 0
      };
      // Tặng mặt nạ đạo chích và kích hoạt trộm ngay cho người được tặng
      const candidates = [];
      for (const p of Object.values(players)) {
        if (p.id === target.id || p.isDealer) continue;
        if (p.wardCharm) continue;
        for (const item of ITEMS) {
          const betAmt = p.bets?.[item] || 0;
          if (betAmt > 0) candidates.push({ victim: p, item, betAmt });
        }
      }
      let stolen = 0;
      for (const entry of candidates.sort(() => Math.random() - 0.5)) {
        const amt = Math.max(1, Math.floor(entry.betAmt * 0.25));
        const actual = Math.min(entry.betAmt, amt);
        entry.victim.bets[entry.item] -= actual;
        target.coins += actual;
        stolen += actual;
      }
      pushLog(`🎁 Admin tặng 🎭 Mặt nạ đạo chích cho ${target.name}, trộm được ${stolen.toLocaleString('vi-VN')} xu cược trên bàn!`);
    } else if (itemKey === 'ward_charm') {
      applyWardToTarget('Admin', target, true);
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
    if (p.sealed) return; // Bị phong ấn: cấm tính năng xin xu
    pendingRefills[socket.id] = {
      id: socket.id,
      name: p.name,
      amount: REFILL_AMOUNT,
      requestedAt: Date.now()
    };
    broadcastState();
  });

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

  // Đặt cược 1 ô (giới hạn mức cược tối đa/ô do Admin quy định)
  socket.on('placeBet', ({ item, amount }) => {
    const p = players[socket.id];
    if (!p || p.isDealer || roundState.status !== 'BETTING') return;
    if (!ITEMS.includes(item)) return;
    const amt = Math.floor(Number(amount));
    if (!amt || amt <= 0 || p.coins < amt) return;

    const currentItemBet = p.bets[item] || 0;
    const allowedAdd = Math.max(0, oddsConfig.maxBetPerCell - currentItemBet);
    const finalAmt = Math.min(amt, allowedAdd);
    if (finalAmt <= 0) return;

    p.coins -= finalAmt;
    p.bets[item] += finalAmt;
    broadcastState();
  });

  // Theo cược tất cả các thành viên đang cược trên bàn (nếu đủ tiền & không bị phong ấn)
  socket.on('followAllBets', () => {
    const p = players[socket.id];
    if (!p || p.isDealer || roundState.status !== 'BETTING') return;
    if (p.sealed) return; // Bị phong ấn: cấm gôm / theo cược

    // Tổng hợp số tiền đang cược trên từng ô của tất cả người chơi khác
    const targetBetsByCell = createEmptyBets();
    let totalNeeded = 0;

    for (const other of Object.values(players)) {
      if (other.id === p.id || other.isDealer) continue;
      for (const item of ITEMS) {
        const b = other.bets?.[item] || 0;
        if (b > 0) {
          targetBetsByCell[item] += b;
        }
      }
    }

    for (const item of ITEMS) {
      const wantAdd = targetBetsByCell[item] || 0;
      const curCellBet = p.bets[item] || 0;
      const roomUnderMax = Math.max(0, oddsConfig.maxBetPerCell - curCellBet);
      const actualAdd = Math.min(wantAdd, roomUnderMax);
      if (actualAdd > 0) {
        totalNeeded += actualAdd;
      }
    }

    if (totalNeeded <= 0 || p.coins < totalNeeded) return;

    for (const item of ITEMS) {
      const wantAdd = targetBetsByCell[item] || 0;
      const curCellBet = p.bets[item] || 0;
      const roomUnderMax = Math.max(0, oddsConfig.maxBetPerCell - curCellBet);
      const actualAdd = Math.min(wantAdd, roomUnderMax);
      if (actualAdd > 0) {
        p.coins -= actualAdd;
        p.bets[item] += actualAdd;
      }
    }

    pushLog(`🤝 ${p.name} đã theo cược toàn bàn (${totalNeeded.toLocaleString('vi-VN')} xu)!`);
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
      const fate = FATES[p.fateKey] || FATES.commoner;

      for (const item of ITEMS) {
        const bet = p.bets[item] || 0;
        totalBet += bet;
        if (bet > 0) {
          const rawMatches = dice.filter(d => d === item).length;
          if (rawMatches > 0) {
            let effectiveRate = rawMatches;
            if (fate.kind === 'BUFF' && !p.sealed) {
              effectiveRate = rawMatches * fate.factor;
            } else if (fate.kind === 'DEBUFF') {
              effectiveRate = rawMatches / fate.factor;
            }

            const profit = Math.round(bet * effectiveRate * oddsConfig.payoutMultiplier);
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
          fateName: fate.name,
          fateIcon: fate.icon,
          fateKind: fate.kind,
          sealed: Boolean(p.sealed),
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
      p.bets = createEmptyBets();
      p.sealed = false;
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

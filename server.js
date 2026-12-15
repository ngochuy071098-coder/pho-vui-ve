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
const GOD_THRESHOLD = 1000000;
const BETTING_DURATION = 15;
const PREP_DURATION = 15;

const SHOP_ITEMS = {
  seal_charm: {
    key: 'seal_charm',
    name: 'Bùa phong ấn',
    icon: '🔒',
    price: 25000,
    desc: 'Dùng 1 lần khi đặt cược: cấm buff, cấm gôm & mọi tính năng trừ đặt cược và debuff'
  },
  thief_mask: {
    key: 'thief_mask',
    name: 'Mặt nạ đạo chích',
    icon: '🎭',
    price: 70000,
    desc: 'Dùng 1 lần khi đặt cược: trộm 25% số tiền đang cược trên bàn của người khác ngẫu nhiên'
  },
  ward_charm: {
    key: 'ward_charm',
    name: 'Bùa hộ đạo',
    icon: '🛡️',
    price: 90000,
    desc: 'Dùng 1 lần khi đặt cược: chống lại mọi đòn tấn công từ vật phẩm khác'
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
let actionLogs = [];

let oddsConfig = {
  maxBetPerCell: 500000,
  payoutMultiplier: 1,
  weights: { nai: 100, bau: 100, ga: 100, ca: 100, cua: 100, tom: 100 }
};

let roundState = {
  status: 'BETTING', // 'BETTING' | 'OPENED'
  timer: BETTING_DURATION,
  lastDice: ['ga', 'nai', 'ca'],
  lastRoundSummary: []
};

function createEmptyBets() {
  return { nai: 0, bau: 0, ga: 0, ca: 0, cua: 0, tom: 0 };
}

function createEmptyInventory() {
  return { seal_charm: 0, thief_mask: 0, ward_charm: 0 };
}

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

function getChosenCellForPlayer(p) {
  if (p.chosenCell && ITEMS.includes(p.chosenCell)) {
    return p.chosenCell;
  }
  let bestItem = null;
  let maxAmt = 0;
  for (const item of ITEMS) {
    const amt = p.bets?.[item] || 0;
    if (amt > maxAmt) {
      maxAmt = amt;
      bestItem = item;
    }
  }
  return bestItem;
}

function pickWeightedDice() {
  // Thu thập các ô được buff "Thần bài" (x2 tỉ lệ xuất hiện) từ người thắng ván trước
  const godBoostCounts = { nai: 0, bau: 0, ga: 0, ca: 0, cua: 0, tom: 0 };
  for (const p of Object.values(players)) {
    if (!p.isDealer && p.godBuffActive) {
      const targetCell = getChosenCellForPlayer(p);
      if (targetCell) {
        godBoostCounts[targetCell] += 1;
      }
    }
  }

  const result = [];
  for (let d = 0; d < 3; d++) {
    const itemWeights = {};
    let totalW = 0;

    for (const item of ITEMS) {
      const baseW = Math.max(0, Number(oddsConfig.weights[item] ?? 100));
      const boostFactor = godBoostCounts[item] > 0 ? Math.pow(2, godBoostCounts[item]) : 1;
      const finalW = baseW * boostFactor;
      itemWeights[item] = finalW;
      totalW += finalW;
    }

    if (totalW <= 0) {
      result.push(ITEMS[Math.floor(Math.random() * ITEMS.length)]);
      continue;
    }

    let r = Math.random() * totalW;
    let chosen = ITEMS[0];
    for (const item of ITEMS) {
      const w = itemWeights[item];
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
    pushLog(`🎭 ${actor.name} dùng Mặt nạ đạo chích (1 lần) nhưng không có tiền cược hợp lệ để trộm.`);
    return;
  }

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

  pushLog(`🎭 ${actor.name} dùng Mặt nạ đạo chích (1 lần) trộm ${stolenTotal.toLocaleString('vi-VN')} xu từ: ${details.join(', ')}!`);
}

function applySealToTarget(actorName, target, isGift) {
  if (target.wardCharm) {
    pushLog(`🛡️ ${target.name} có Bùa hộ đạo nên chặn thành công Bùa phong ấn từ ${actorName}!`);
    return false;
  }
  target.sealed = true;
  const curFate = FATES[target.fateKey];
  if (curFate && curFate.kind === 'BUFF') {
    target.fateKey = 'commoner';
  }
  pushLog(`🔒 ${actorName} đã ${isGift ? 'tặng & kích hoạt' : 'dùng (1 lần)'} Bùa phong ấn lên ${target.name}!`);
  return true;
}

function applyWardToTarget(actorName, target, isGift) {
  target.wardCharm = true;
  target.sealed = false;
  pushLog(`🛡️ ${target.name} ${isGift ? `được ${actorName} tặng` : 'dùng (1 lần)'} Bùa hộ đạo (miễn nhiễm vật phẩm ván này)!`);
}

function settleOpenRound() {
  if (roundState.status !== 'BETTING') return;

  const dice = pickWeightedDice();
  roundState.status = 'OPENED';
  roundState.timer = PREP_DURATION;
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

    // Vinh danh Thần bài khi đạt/thắng từ 1.000.000 xu trở lên
    if (!p.isDealer && (p.coins >= GOD_THRESHOLD || winPayout >= GOD_THRESHOLD)) {
      p.isGodGambler = true;
    }

    // Nếu ván này có lãi (net > 0), mở Buff Thần bài cho ván sau (x2 tỉ lệ xuất hiện ô cờ đã chọn)
    if (!p.isDealer && net > 0) {
      p.nextRoundGodBuff = true;
    } else if (!p.isDealer) {
      p.nextRoundGodBuff = false;
    }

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
        net,
        crowned: p.coins >= GOD_THRESHOLD || winPayout >= GOD_THRESHOLD
      });
    }
  }

  roundState.lastRoundSummary = summary;
}

function startNextRound() {
  roundState.status = 'BETTING';
  roundState.timer = BETTING_DURATION;
  roundState.lastRoundSummary = [];

  for (const p of Object.values(players)) {
    p.bets = createEmptyBets();
    p.sealed = false;
    p.wardCharm = false;
    p.lastWin = 0;
    // Chuyển buff Thần bài sang ván đang đặt cược
    p.godBuffActive = Boolean(p.nextRoundGodBuff);
    p.nextRoundGodBuff = false;
  }
}

// Bộ đếm thời gian tự động 15s đặt cược <-> 15s mở bát chuẩn bị ván sau
setInterval(() => {
  if (Object.keys(players).length === 0) return;
  roundState.timer -= 1;

  if (roundState.timer <= 0) {
    if (roundState.status === 'BETTING') {
      settleOpenRound();
    } else {
      startNextRound();
    }
  }

  broadcastState();
}, 1000);

// Ẩn buff/debuff của người chơi khi đang đặt cược (chỉ Nhà cái thấy hoặc lộ sau khi mở bát)
function sanitizeStateForSocket(socketId) {
  const viewerIsDealer = socketId === dealerId;
  const isOpened = roundState.status === 'OPENED';
  const safePlayers = {};

  for (const [id, p] of Object.entries(players)) {
    const canSeeFate = viewerIsDealer || isOpened;
    safePlayers[id] = {
      ...p,
      fateKey: canSeeFate ? p.fateKey : 'hidden'
    };
  }

  return {
    dealerId,
    players: safePlayers,
    fates: FATES,
    shopItems: SHOP_ITEMS,
    pendingRefills: Object.values(pendingRefills),
    actionLogs,
    oddsConfig,
    roundState: {
      ...roundState,
      lastRoundSummary: isOpened ? roundState.lastRoundSummary : []
    }
  };
}

function broadcastState() {
  for (const [id] of io.sockets.sockets) {
    io.to(id).emit('stateUpdate', sanitizeStateForSocket(id));
  }
}

io.on('connection', (socket) => {
  socket.emit('stateUpdate', sanitizeStateForSocket(socket.id));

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
      chosenCell: 'bau',
      fateKey: 'commoner',
      sealed: false,
      wardCharm: false,
      godBuffActive: false,
      nextRoundGodBuff: false,
      isGodGambler: false,
      inventory: createEmptyInventory(),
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

  socket.on('selectGodCell', (cellKey) => {
    const p = players[socket.id];
    if (!p || p.isDealer) return;
    if (!ITEMS.includes(cellKey)) return;
    p.chosenCell = cellKey;
    broadcastState();
  });

  socket.on('updateOdds', (newConfig) => {
    if (socket.id !== dealerId) return;

    const maxBet = Number(newConfig.maxBetPerCell);
    if (!Number.isNaN(maxBet) && maxBet >= 100 && maxBet <= 500000000) {
      oddsConfig.maxBetPerCell = Math.floor(maxBet);
    }

    const mult = Number(newConfig.payoutMultiplier);
    if (!Number.isNaN(mult) && mult >= 0.1 && mult <= 50) {
      oddsConfig.payoutMultiplier = mult;
    }

    if (newConfig.weights) {
      for (const item of ITEMS) {
        const w = Number(newConfig.weights[item]);
        if (!Number.isNaN(w) && w >= 0 && w <= 2000) {
          oddsConfig.weights[item] = w;
        }
      }
    }
    broadcastState();
  });

  socket.on('setPlayerFate', ({ targetId, fateKey }) => {
    if (socket.id !== dealerId) return;
    const target = players[targetId];
    if (!target || target.isDealer || !FATES[fateKey]) return;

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

  // Mua vật phẩm (dùng 1 lần)
  socket.on('buyItem', ({ itemKey }) => {
    const buyer = players[socket.id];
    if (!buyer || buyer.isDealer || buyer.sealed) return;
    const shopItem = SHOP_ITEMS[itemKey];
    if (!shopItem || buyer.coins < shopItem.price) return;

    buyer.coins -= shopItem.price;
    buyer.inventory[itemKey] = (buyer.inventory[itemKey] || 0) + 1;
    pushLog(`🛍️ ${buyer.name} mua 1x ${shopItem.icon} ${shopItem.name} (dùng 1 lần trong thời gian đặt cược).`);
    broadcastState();
  });

  // Kích hoạt vật phẩm 1 lần (chỉ trong thời gian đặt cược)
  socket.on('useItem', ({ itemKey, targetId }) => {
    const user = players[socket.id];
    if (!user || user.isDealer) return;
    if (roundState.status !== 'BETTING') return; // Chỉ dùng trong thời gian đặt cược
    if (user.sealed) return; // Bị phong ấn cấm dùng tính năng khác
    if ((user.inventory?.[itemKey] || 0) <= 0) return;

    if (itemKey === 'seal_charm') {
      const target = players[targetId];
      if (!target || target.id === user.id || target.isDealer) return;
      user.inventory.seal_charm -= 1;
      applySealToTarget(user.name, target, false);
      broadcastState();
      return;
    }

    if (itemKey === 'thief_mask') {
      user.inventory.thief_mask -= 1;
      executeThiefMask(user);
      broadcastState();
      return;
    }

    if (itemKey === 'ward_charm') {
      user.inventory.ward_charm -= 1;
      applyWardToTarget(user.name, user, false);
      broadcastState();
    }
  });

  // Admin tặng vật phẩm (1 lần) cho người chơi
  socket.on('giftItem', ({ itemKey, targetId }) => {
    if (socket.id !== dealerId) return;
    const target = players[targetId];
    if (!target || target.isDealer || !SHOP_ITEMS[itemKey]) return;

    target.inventory[itemKey] = (target.inventory[itemKey] || 0) + 1;
    pushLog(`🎁 Admin tặng 1x ${SHOP_ITEMS[itemKey].icon} ${SHOP_ITEMS[itemKey].name} cho ${target.name} (dùng trong lúc đặt cược).`);
    broadcastState();
  });

  socket.on('requestRefill', () => {
    const p = players[socket.id];
    if (!p) return;
    if (p.isDealer) {
      p.coins += REFILL_AMOUNT;
      broadcastState();
      return;
    }
    if (p.sealed) return;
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
    if (!p.chosenCell) p.chosenCell = item;
    broadcastState();
  });

  socket.on('followAllBets', () => {
    const p = players[socket.id];
    if (!p || p.isDealer || roundState.status !== 'BETTING' || p.sealed) return;

    const targetBetsByCell = createEmptyBets();
    let totalNeeded = 0;

    for (const other of Object.values(players)) {
      if (other.id === p.id || other.isDealer) continue;
      for (const item of ITEMS) {
        const b = other.bets?.[item] || 0;
        if (b > 0) targetBetsByCell[item] += b;
      }
    }

    for (const item of ITEMS) {
      const wantAdd = targetBetsByCell[item] || 0;
      const curCellBet = p.bets[item] || 0;
      const roomUnderMax = Math.max(0, oddsConfig.maxBetPerCell - curCellBet);
      const actualAdd = Math.min(wantAdd, roomUnderMax);
      if (actualAdd > 0) totalNeeded += actualAdd;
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
    settleOpenRound();
    broadcastState();
  });

  socket.on('newRound', () => {
    if (socket.id !== dealerId) return;
    startNextRound();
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

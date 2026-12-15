const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

const players = {};
const BAU_CUA_ITEMS = ['nai', 'bau', 'ga', 'ca', 'cua', 'tom'];
let bauCuaState = {
  phase: 'BETTING',
  timer: 15,
  bets: {}, // { socketId: { nai: 0, ... } }
  lastResult: ['ga', 'nai', 'ca'],
  history: []
};

function getAllPublicBets() {
  const list = [];
  for (const [id, userBets] of Object.entries(bauCuaState.bets)) {
    if (!players[id]) continue;
    list.push({
      id,
      name: players[id].name,
      accessory: players[id].accessory,
      bets: userBets
    });
  }
  return list;
}

setInterval(() => {
  bauCuaState.timer--;
  if (bauCuaState.timer <= 0) {
    if (bauCuaState.phase === 'BETTING') {
      bauCuaState.phase = 'RESULT';
      bauCuaState.timer = 6;
      const res = [
        BAU_CUA_ITEMS[Math.floor(Math.random() * 6)],
        BAU_CUA_ITEMS[Math.floor(Math.random() * 6)],
        BAU_CUA_ITEMS[Math.floor(Math.random() * 6)]
      ];
      bauCuaState.lastResult = res;
      bauCuaState.history.unshift(res);
      if (bauCuaState.history.length > 5) bauCuaState.history.pop();

      for (const [id, userBets] of Object.entries(bauCuaState.bets)) {
        if (!players[id]) continue;
        let winTotal = 0;
        for (const item of BAU_CUA_ITEMS) {
          const betAmount = userBets[item] || 0;
          if (betAmount > 0) {
            const count = res.filter(r => r === item).length;
            if (count > 0) winTotal += betAmount + betAmount * count;
          }
        }
        players[id].coins += winTotal;
        io.to(id).emit('bauCuaPayout', { winTotal, coins: players[id].coins, result: res });
      }
      io.emit('updatePlayers', players);
    } else {
      bauCuaState.phase = 'BETTING';
      bauCuaState.timer = 15;
      bauCuaState.bets = {};
      io.emit('updateAllBets', []);
    }
  }
  io.emit('bauCuaTick', {
    phase: bauCuaState.phase,
    timer: bauCuaState.timer,
    lastResult: bauCuaState.lastResult,
    history: bauCuaState.history
  });
}, 1000);

const FISH_POOL = [
  { name: 'Cá Rô Đồng', price: 300, chance: 0.45, icon: '🐟' },
  { name: 'Cá Chép Vàng', price: 800, chance: 0.30, icon: '🐠' },
  { name: 'Tôm Hùm Đất', price: 1500, chance: 0.15, icon: '🦞' },
  { name: 'Cá Mập Con', price: 3500, chance: 0.08, icon: '🦈' },
  { name: 'Rùa Thần Kim Quy', price: 10000, chance: 0.02, icon: '🐢' }
];

io.on('connection', (socket) => {
  socket.on('joinGame', ({ name, hairColor, outfitColor, accessory }) => {
    players[socket.id] = {
      id: socket.id,
      name: (name || 'Khách').slice(0, 14),
      hairColor: hairColor || '#3b82f6',
      outfitColor: outfitColor || '#ef4444',
      accessory: accessory || '👑',
      x: 200 + Math.random() * 300,
      y: 260,
      coins: 10000,
      room: 'town',
      chat: '',
      chatTime: 0
    };
    socket.emit('initSelf', players[socket.id]);
    socket.emit('updateAllBets', getAllPublicBets());
    io.emit('updatePlayers', players);
  });

  // Cập nhật tab/bàn mà người chơi đang đứng
  socket.on('changeRoom', (roomName) => {
    if (players[socket.id]) {
      players[socket.id].room = roomName;
      io.emit('updatePlayers', players);
    }
  });

  socket.on('move', ({ x, y }) => {
    if (players[socket.id]) {
      players[socket.id].x = Math.max(40, Math.min(760, x));
      players[socket.id].y = Math.max(210, Math.min(340, y));
      io.emit('updatePlayers', players);
    }
  });

  socket.on('chat', (msg) => {
    if (players[socket.id] && msg) {
      players[socket.id].chat = String(msg).slice(0, 40);
      players[socket.id].chatTime = Date.now();
      io.emit('updatePlayers', players);
    }
  });

  socket.on('placeBet', ({ item, amount }) => {
    const p = players[socket.id];
    if (!p || bauCuaState.phase !== 'BETTING') return;
    if (!BAU_CUA_ITEMS.includes(item) || amount <= 0 || p.coins < amount) return;

    p.coins -= amount;
    if (!bauCuaState.bets[socket.id]) bauCuaState.bets[socket.id] = {};
    bauCuaState.bets[socket.id][item] = (bauCuaState.bets[socket.id][item] || 0) + amount;

    socket.emit('updateCoins', p.coins);
    socket.emit('betSuccess', bauCuaState.bets[socket.id]);
    io.emit('updateAllBets', getAllPublicBets());
    io.emit('updatePlayers', players);
  });

  socket.on('fishCatch', () => {
    const p = players[socket.id];
    if (!p || p.coins < 200) return;
    p.coins -= 200;

    const r = Math.random();
    let acc = 0;
    let caught = FISH_POOL[0];
    for (const f of FISH_POOL) {
      acc += f.chance;
      if (r <= acc) {
        caught = f;
        break;
      }
    }
    p.coins += caught.price;
    socket.emit('fishResult', { caught, coins: p.coins });
    io.emit('fishBroadcast', { name: p.name, accessory: p.accessory, caught });
    io.emit('updatePlayers', players);
  });

  socket.on('xiangqiMove', (moveData) => {
    socket.broadcast.emit('xiangqiSync', { by: players[socket.id]?.name, ...moveData });
  });

  socket.on('disconnect', () => {
    delete players[socket.id];
    delete bauCuaState.bets[socket.id];
    io.emit('updateAllBets', getAllPublicBets());
    io.emit('updatePlayers', players);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server đang chạy tại cổng ${PORT}`);
});

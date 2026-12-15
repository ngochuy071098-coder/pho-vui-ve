const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

const REALMS = [
  { name: 'Luyện khí', power: 1, expReq: 0 },
  { name: 'Trúc cơ', power: 2, expReq: 120 },
  { name: 'Kim đan', power: 3, expReq: 300 },
  { name: 'Nguyên anh', power: 4, expReq: 600 },
  { name: 'Độ kiếp', power: 5, expReq: 1050 },
  { name: 'Hoá thần', power: 6, expReq: 1700 },
  { name: 'Hợp thể', power: 7, expReq: 2600 },
  { name: 'Đạo thừa', power: 8, expReq: 3800 },
  { name: 'Địa tiên', power: 9, expReq: 5400 },
  { name: 'Thái ất kim tiên', power: 10, expReq: 7500 },
  { name: 'Đại la kim tiên', power: 11, expReq: 10200 },
  { name: 'Thái cổ tiên', power: 12, expReq: 13600 },
  { name: 'Chuẩn đế', power: 13, expReq: 18000 },
  { name: 'Chuẩn thánh', power: 14, expReq: 24000 },
  { name: 'Đạo tổ', power: 15, expReq: 32000 }
];

const RODS = [
  {
    id: 'thanh_truc',
    name: 'Thanh Trúc Câu',
    grade: 'Phàm phẩm – Cấp thấp',
    price: 0,
    rateBonus: 0.05,
    color: '#4ade80',
    material: 'Trúc xanh trăm năm.',
    ability: 'Câu cá linh cấp thấp tại linh tuyền, hồ nước.',
    trait: 'Nhẹ, dễ sử dụng, linh lực yếu.'
  },
  {
    id: 'huyen_thiet',
    name: 'Huyền Thiết Câu',
    grade: 'Linh khí – Trung cấp',
    price: 1500,
    rateBonus: 0.12,
    color: '#94a3b8',
    material: 'Huyền thiết nghìn năm.',
    ability: 'Câu linh ngư, yêu ngư cấp thấp và trung cấp.',
    trait: 'Chịu được sức kéo của yêu thú dưới nước.'
  },
  {
    id: 'long_cot',
    name: 'Long Cốt Câu',
    grade: 'Bảo khí – Cao cấp',
    price: 6000,
    rateBonus: 0.22,
    color: '#f97316',
    material: 'Xương giao long kết hợp gân linh thú.',
    ability: 'Câu giao long, linh thú và dị chủng dưới biển sâu.',
    trait: 'Có thể tự hấp thu linh khí để tăng lực kéo.'
  },
  {
    id: 'cuu_thien',
    name: 'Cửu Thiên Thần Câu',
    grade: 'Thần khí – Cực phẩm',
    price: 22000,
    rateBonus: 0.35,
    color: '#38bdf8',
    material: 'Tiên ngọc, phượng hoàng vũ và thần kim.',
    ability: 'Câu linh vật trong tiên hồ, thậm chí câu được sinh linh vượt qua không gian.',
    trait: 'Tự động tìm kiếm linh vật có duyên với chủ nhân.'
  },
  {
    id: 'hon_don',
    name: 'Hỗn Độn Vạn Đạo Câu',
    grade: 'Tiên thiên chí bảo – Tối thượng',
    price: 75000,
    rateBonus: 0.50,
    color: '#c084fc',
    material: 'Hỗn độn bản nguyên, pháp tắc thời không.',
    ability: 'Câu linh hồn, cơ duyên, pháp bảo, tiên thú và sinh linh trong vạn giới.',
    trait: 'Có thể câu xuyên dòng sông thời gian và nhân quả.'
  }
];

const DOJO_SPOTS = [
  { id: 0, name: 'Đạo Tràng 1 (Linh Tuyền)', rateBonus: 0.01 },
  { id: 1, name: 'Đạo Tràng 2 (Huyền Hải)', rateBonus: 0.04 },
  { id: 2, name: 'Đạo Tràng 3 (Vạn Đạo Tiên Hồ)', rateBonus: 0.09 }
];

const OUTFITS = {
  male: [
    { id: 'm1', label: 'Đạo bào thanh phong' },
    { id: 'm2', label: 'Huyền giáp hộ thể' },
    { id: 'm3', label: 'Tiên bào vân long' },
    { id: 'm4', label: 'Hỗn độn chí tôn bào' }
  ],
  female: [
    { id: 'f1', label: 'Váy tiên lưu vân' },
    { id: 'f2', label: 'Phượng vũ chiến y' },
    { id: 'f3', label: 'Ngọc liên linh sam' },
    { id: 'f4', label: 'Cửu thiên huyền nữ y' }
  ]
};

const FISH_30 = [
  { id: 1, name: 'Cá Suối Thanh Thủy', price: 100, chance: 50.0, exp: 12, icon: '🐟', tier: 'common' },
  { id: 2, name: 'Cá Cơm Linh Vụ', price: 120, chance: 14.0, exp: 14, icon: '🐠', tier: 'common' },
  { id: 3, name: 'Cá Bống Đá Ngọc', price: 150, chance: 9.0, exp: 16, icon: '🐡', tier: 'common' },
  { id: 4, name: 'Cá Chép Vàng Vảy', price: 200, chance: 6.5, exp: 20, icon: '🎏', tier: 'common' },
  { id: 5, name: 'Cá Rô Thanh Linh', price: 250, chance: 4.8, exp: 24, icon: '🐟', tier: 'common' },
  { id: 6, name: 'Cá Trạch Bùn Huyền', price: 320, chance: 3.5, exp: 28, icon: '🐍', tier: 'common' },
  { id: 7, name: 'Cá Diếc Ngân Quang', price: 400, chance: 2.6, exp: 32, icon: '🐠', tier: 'common' },
  { id: 8, name: 'Cá Chày Sương Mù', price: 500, chance: 2.0, exp: 38, icon: '🐟', tier: 'common' },
  { id: 9, name: 'Cá Nheo Trầm Thủy', price: 650, chance: 1.5, exp: 44, icon: '🦈', tier: 'common' },
  { id: 10, name: 'Cá Trắm Cỏ Linh Diệp', price: 800, chance: 1.15, exp: 52, icon: '🐟', tier: 'common' },
  { id: 11, name: 'Cá Lóc Xích Hỏa', price: 1000, chance: 0.9, exp: 60, icon: '🔥', tier: 'rare' },
  { id: 12, name: 'Cá Mè Hoa Vân', price: 1300, chance: 0.7, exp: 72, icon: '🐠', tier: 'rare' },
  { id: 13, name: 'Cá Chép Hóa Long Non', price: 1700, chance: 0.55, exp: 85, icon: '🐉', tier: 'rare' },
  { id: 14, name: 'Linh Ngư Bích Thủy', price: 2200, chance: 0.42, exp: 100, icon: '💎', tier: 'rare' },
  { id: 15, name: 'Yêu Ngư Thiết Giáp', price: 2800, chance: 0.32, exp: 120, icon: '🛡️', tier: 'rare' },
  { id: 16, name: 'Cá Kiếm Hàn Băng', price: 3600, chance: 0.25, exp: 145, icon: '❄️', tier: 'rare' },
  { id: 17, name: 'Linh Thú Ba Đuôi Ngư', price: 4600, chance: 0.2, exp: 175, icon: '🦊', tier: 'rare' },
  { id: 18, name: 'Cá Mập Hắc Diệm', price: 6000, chance: 0.16, exp: 210, icon: '🦈', tier: 'rare' },
  { id: 19, name: 'Dị Chủng Lôi Điện Ngư', price: 8000, chance: 0.13, exp: 255, icon: '⚡', tier: 'rare' },
  { id: 20, name: 'Giao Long Thủy Quái', price: 10500, chance: 0.1, exp: 310, icon: '🐲', tier: 'rare' },
  { id: 21, name: 'Tiên Hồ Linh Cá', price: 14000, chance: 0.08, exp: 380, icon: '🪷', tier: 'mythic' },
  { id: 22, name: 'Phượng Vũ Hải Ngư', price: 18500, chance: 0.065, exp: 460, icon: '🦚', tier: 'mythic' },
  { id: 23, name: 'Thần Kim Cự Kình', price: 24000, chance: 0.05, exp: 560, icon: '🐋', tier: 'mythic' },
  { id: 24, name: 'Huyền Âm Cửu U Ngư', price: 31000, chance: 0.04, exp: 680, icon: '🌑', tier: 'mythic' },
  { id: 25, name: 'Thái Dương Kim Ô Ngư', price: 40000, chance: 0.032, exp: 820, icon: '☀️', tier: 'mythic' },
  { id: 26, name: 'Không Gian Liệt Ngư', price: 52000, chance: 0.025, exp: 1000, icon: '🌌', tier: 'mythic' },
  { id: 27, name: 'Nhân Quả Thiên Tôn Ngư', price: 66000, chance: 0.02, exp: 1250, icon: '⏳', tier: 'mythic' },
  { id: 28, name: 'Vạn Đạo Tiên Thú Ngư', price: 80000, chance: 0.015, exp: 1550, icon: '👑', tier: 'mythic' },
  { id: 29, name: 'Hỗn Độn Nguyên Thai Ngư', price: 90000, chance: 0.012, exp: 1900, icon: '🌀', tier: 'mythic' },
  {
    id: 30,
    name: 'Chí Tôn Hỗn Độn Linh Ngư (JACKPOT)',
    price: 100000,
    chance: 0.01,
    exp: 2500,
    icon: '🏆',
    tier: 'jackpot'
  }
];

const players = {};
const pendingCatches = {};
let worldLogs = [];

function pushLog(text) {
  worldLogs.unshift({ id: Date.now() + '-' + Math.random().toString(36).slice(2, 6), text });
  if (worldLogs.length > 10) worldLogs.pop();
}

function getRealmByExp(exp) {
  let current = REALMS[0];
  for (const r of REALMS) {
    if (exp >= r.expReq) current = r;
  }
  return current;
}

function getPlayerPower(p) {
  const realm = getRealmByExp(p.exp || 0);
  const rodIdx = RODS.findIndex(r => r.id === p.rodId);
  return realm.power * 10 + (rodIdx >= 0 ? rodIdx * 3 : 0);
}

function getRodById(id) {
  return RODS.find(r => r.id === id) || RODS[0];
}

function getDojoBySpot(spot) {
  return DOJO_SPOTS.find(d => d.id === spot) || DOJO_SPOTS[0];
}

function rollFishForPlayer(p) {
  const rod = getRodById(p.rodId);
  const dojo = getDojoBySpot(p.dojoSpot);
  const bonusRate = rod.rateBonus + dojo.rateBonus;

  const weighted = FISH_30.map((f, idx) => {
    const rarityBoost = idx >= 10 ? (1 + bonusRate * 3.5) : (1 + bonusRate);
    return {
      fish: f,
      w: Math.max(0.01, f.chance * rarityBoost)
    };
  });

  const totalW = weighted.reduce((s, item) => s + item.w, 0);
  let r = Math.random() * totalW;
  for (const item of weighted) {
    if (r <= item.w) return item.fish;
    r -= item.w;
  }
  return FISH_30[0];
}

function awardFishToPlayer(p, fish) {
  p.coins += fish.price;
  p.exp += fish.exp;
  p.fishCount = (p.fishCount || 0) + 1;
  p.lastCatch = fish;
  p.lastActionAt = Date.now();
  const newRealm = getRealmByExp(p.exp);
  p.realmName = newRealm.name;
}

setInterval(() => {
  const now = Date.now();
  let changed = false;

  for (const [catchId, item] of Object.entries(pendingCatches)) {
    if (item.stolen) {
      delete pendingCatches[catchId];
      changed = true;
      continue;
    }
    if (now >= item.expiresAt) {
      const owner = players[item.ownerId];
      if (owner) {
        awardFishToPlayer(owner, item.fish);
        pushLog(`🧺 ${owner.name} (${owner.realmName}) đã bỏ giỏ an toàn ${item.fish.icon} ${item.fish.name} (+${item.fish.price.toLocaleString('vi-VN')} xu, +${item.fish.exp} linh khí).`);
      }
      delete pendingCatches[catchId];
      changed = true;
    }
  }

  if (changed) {
    broadcastState();
  }
}, 500);

function getPublicState() {
  const now = Date.now();
  const activeCatches = Object.values(pendingCatches)
    .filter(c => !c.stolen && c.expiresAt > now)
    .map(c => ({
      ...c,
      secondsLeft: Math.max(0, Math.ceil((c.expiresAt - now) / 1000))
    }));

  const enrichedPlayers = {};
  for (const [id, p] of Object.entries(players)) {
    const realm = getRealmByExp(p.exp || 0);
    const activeCatch = activeCatches.find(c => c.ownerId === id);
    enrichedPlayers[id] = {
      ...p,
      realmName: realm.name,
      realmPower: realm.power,
      powerScore: getPlayerPower(p),
      isFishingAirborne: Boolean(activeCatch),
      airborneFish: activeCatch ? activeCatch.fish : null
    };
  }

  return {
    players: enrichedPlayers,
    activeCatches,
    worldLogs,
    catalog: {
      realms: REALMS,
      rods: RODS,
      dojos: DOJO_SPOTS,
      outfits: OUTFITS,
      fishList: FISH_30
    }
  };
}

function broadcastState() {
  io.emit('stateUpdate', getPublicState());
}

io.on('connection', (socket) => {
  socket.emit('stateUpdate', getPublicState());

  socket.on('enterWorld', ({ name, gender, outfitId, hairColor }) => {
    const cleanName = (name || 'Tu Sĩ').trim().slice(0, 14) || 'Tu Sĩ';
    const cleanGender = gender === 'female' ? 'female' : 'male';
    const validOutfits = OUTFITS[cleanGender];
    const cleanOutfit = validOutfits.some(o => o.id === outfitId) ? outfitId : validOutfits[0].id;

    const occupiedSpots = new Set(Object.values(players).map(p => p.dojoSpot));
    let freeSpot = 0;
    for (const d of DOJO_SPOTS) {
      if (!occupiedSpots.has(d.id)) {
        freeSpot = d.id;
        break;
      }
    }

    players[socket.id] = {
      id: socket.id,
      name: cleanName,
      gender: cleanGender,
      outfitId: cleanOutfit,
      hairColor: hairColor || '#1e293b',
      coins: 500,
      exp: 0,
      realmName: REALMS[0].name,
      rodId: 'thanh_truc',
      ownedRods: ['thanh_truc'],
      dojoSpot: freeSpot,
      fishCount: 0,
      lastCatch: null,
      lastActionAt: Date.now()
    };

    pushLog(`✨ ${cleanName} (${cleanGender === 'male' ? 'Nam' : 'Nữ'}) bước vào câu cá tu tiên tại ${getDojoBySpot(freeSpot).name}!`);
    socket.emit('entered', { id: socket.id });
    broadcastState();
  });

  socket.on('updateAvatar', ({ gender, outfitId, hairColor }) => {
    const p = players[socket.id];
    if (!p) return;
    const cleanGender = gender === 'female' ? 'female' : 'male';
    const validOutfits = OUTFITS[cleanGender];
    p.gender = cleanGender;
    p.outfitId = validOutfits.some(o => o.id === outfitId) ? outfitId : validOutfits[0].id;
    if (hairColor) p.hairColor = hairColor;
    p.lastActionAt = Date.now();
    broadcastState();
  });

  socket.on('buyOrEquipRod', (rodId) => {
    const p = players[socket.id];
    if (!p) return;
    const rod = getRodById(rodId);
    if (!rod) return;

    if (p.ownedRods.includes(rod.id)) {
      p.rodId = rod.id;
      p.lastActionAt = Date.now();
      pushLog(`🎣 ${p.name} trang bị ${rod.name} (${rod.grade}).`);
      broadcastState();
      return;
    }

    if (p.coins < rod.price) return;
    p.coins -= rod.price;
    p.ownedRods.push(rod.id);
    p.rodId = rod.id;
    p.lastActionAt = Date.now();
    pushLog(`⚡ ${p.name} sở hữu thần binh ${rod.name} (${rod.grade})!`);
    broadcastState();
  });

  socket.on('claimDojoSpot', (spotId) => {
    const p = players[socket.id];
    if (!p) return;
    const dojo = getDojoBySpot(spotId);
    if (!dojo) return;

    const myPower = getPlayerPower(p);
    const currentHolder = Object.values(players).find(other => other.id !== p.id && other.dojoSpot === dojo.id);

    if (currentHolder) {
      const holderPower = getPlayerPower(currentHolder);
      if (myPower <= holderPower) {
        pushLog(`⛔ ${p.name} tu vi chưa đủ mạnh để đẩy ${currentHolder.name} khỏi ${dojo.name}!`);
        broadcastState();
        return;
      }
      const occupied = new Set(Object.values(players).map(pl => pl.dojoSpot));
      const altSpot = DOJO_SPOTS.find(d => d.id !== dojo.id && !occupied.has(d.id))?.id ?? 0;
      currentHolder.dojoSpot = altSpot;
      p.dojoSpot = dojo.id;
      p.lastActionAt = Date.now();
      pushLog(`💥 ${p.name} lấy tu vi áp đảo đẩy ${currentHolder.name} giành lấy ${dojo.name} (+${Math.round(dojo.rateBonus * 100)}% tỉ lệ)!`);
    } else {
      p.dojoSpot = dojo.id;
      p.lastActionAt = Date.now();
      pushLog(`🧘 ${p.name} an tọa tại ${dojo.name} (+${Math.round(dojo.rateBonus * 100)}% tỉ lệ).`);
    }

    broadcastState();
  });

  socket.on('castLine', () => {
    const p = players[socket.id];
    if (!p) return;
    const alreadyFishing = Object.values(pendingCatches).some(c => c.ownerId === p.id && !c.stolen);
    if (alreadyFishing) return;

    const fish = rollFishForPlayer(p);
    const catchId = 'c_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    const now = Date.now();
    p.lastActionAt = now;

    pendingCatches[catchId] = {
      catchId,
      ownerId: p.id,
      ownerName: p.name,
      ownerPower: getPlayerPower(p),
      fish,
      createdAt: now,
      expiresAt: now + 5000,
      stolen: false
    };

    pushLog(`🎣 ${p.name} kéo lên ${fish.icon} ${fish.name} bay lên không trung — 5 giây trước khi bỏ giỏ!`);
    broadcastState();
  });

  socket.on('stealCatch', (catchId) => {
    const thief = players[socket.id];
    const targetCatch = pendingCatches[catchId];
    if (!thief || !targetCatch || targetCatch.stolen) return;
    if (targetCatch.ownerId === thief.id) return;
    if (Date.now() > targetCatch.expiresAt) return;

    const thiefPower = getPlayerPower(thief);
    if (thiefPower < targetCatch.ownerPower) {
      pushLog(`🛡️ ${thief.name} định cướp cá của ${targetCatch.ownerName} nhưng tu vi yếu hơn nên bị phản chấn!`);
      broadcastState();
      return;
    }

    targetCatch.stolen = true;
    delete pendingCatches[catchId];
    awardFishToPlayer(thief, targetCatch.fish);
    pushLog(`⚔️ "${targetCatch.ownerName} đạo hữu, vật này có cơ duyên với ta!" — ${thief.name} cướp thành công ${targetCatch.fish.icon} ${targetCatch.fish.name} (+${targetCatch.fish.price.toLocaleString('vi-VN')} xu, +${targetCatch.fish.exp} linh khí)!`);
    broadcastState();
  });

  socket.on('disconnect', () => {
    delete players[socket.id];
    for (const [cid, c] of Object.entries(pendingCatches)) {
      if (c.ownerId === socket.id) delete pendingCatches[cid];
    }
    broadcastState();
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Game Câu Cá Tu Tiên chạy tại cổng ${PORT}`);
});

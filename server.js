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

// 6 công pháp tấn công + 1 công pháp phòng ngự
const TECHNIQUES = [
  {
    id: 'bat_cuc_bang',
    name: 'Bát cực Băng',
    type: 'ATTACK',
    minLevel: 1,
    mpCost: 20,
    damage: 45,
    dropChance: 4.5,
    bannerText: '❄️ BÁT CỰC BĂNG — VẠN LÝ HÀN SƯƠNG PHONG THIÊN! ❄️'
  },
  {
    id: 'binh_dia_chuong',
    name: 'Bình địa chưởng',
    type: 'ATTACK',
    minLevel: 3,
    mpCost: 45,
    damage: 110,
    dropChance: 3.0,
    bannerText: '🌋 BÌNH ĐỊA CHƯỞNG — CHẤN PHÁ ĐẠI ĐỊA! 🌋'
  },
  {
    id: 'tu_la_than_tram',
    name: 'Tu la thần trảm',
    type: 'ATTACK',
    minLevel: 5,
    mpCost: 80,
    damage: 210,
    dropChance: 2.0,
    bannerText: '⚔️ TU LA THẦN TRẢM — MỘT ĐAO PHÂN SINH TỬ! ⚔️'
  },
  {
    id: 'nhu_lai_than_chuong',
    name: 'Như lai thần chưởng',
    type: 'ATTACK',
    minLevel: 7,
    mpCost: 130,
    damage: 360,
    dropChance: 1.3,
    bannerText: '🪷 NHƯ LAI THẦN CHƯỞNG — PHẬT QUANG PHỔ CHIẾU! 🪷'
  },
  {
    id: 'tich_diet_kiem_quyet',
    name: 'Tịch diệt kiếm quyết',
    type: 'ATTACK',
    minLevel: 10,
    mpCost: 200,
    damage: 620,
    dropChance: 0.8,
    bannerText: '⚡ TỊCH DIỆT KIẾM QUYẾT — VẠN KIẾM QUY TỊCH DIỆT! ⚡'
  },
  {
    id: 'thien_dao_than_chi',
    name: 'Thiên đạo thần chỉ',
    type: 'ATTACK',
    minLevel: 13,
    mpCost: 300,
    damage: 1050,
    dropChance: 0.4,
    bannerText: '🌌 THIÊN ĐẠO THẦN CHỈ — MỘT CHỈ HÁO THIÊN ĐẠO! 🌌'
  },
  {
    id: 'tu_la_kim_than',
    name: 'Tu la kim thân',
    type: 'DEFENSE',
    minLevel: 2,
    mpToggleCost: 35,
    damage: 0,
    dropChance: 2.5,
    bannerText: '🛡️ TU LA KIM THÂN — KIM CƯƠNG BẤT HOẠI! 🛡️'
  }
];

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

let adminId = null;
const players = {};
const pendingCatches = {};
let worldLogs = [];
let skillEffectBanner = null; // { id, casterName, text, createdAt }

function pushLog(text) {
  worldLogs.unshift({ id: Date.now() + '-' + Math.random().toString(36).slice(2, 6), text });
  if (worldLogs.length > 12) worldLogs.pop();
}

function triggerSkillBanner(casterName, text) {
  skillEffectBanner = {
    id: Date.now() + '-' + Math.random().toString(36).slice(2, 6),
    casterName,
    text,
    createdAt: Date.now()
  };
}

function getRealmIndexByExp(exp) {
  let idx = 0;
  for (let i = 0; i < REALMS.length; i++) {
    if (exp >= REALMS[i].expReq) idx = i;
  }
  return idx;
}

function getRealmByExp(exp) {
  return REALMS[getRealmIndexByExp(exp)];
}

function getMaxHp(level) {
  return 200 + (level - 1) * 120;
}

function getMaxMp(level) {
  return 100 + (level - 1) * 65;
}

function syncVitals(p) {
  const level = getRealmIndexByExp(p.exp || 0) + 1;
  const maxHp = getMaxHp(level);
  const maxMp = getMaxMp(level);
  if (typeof p.hp !== 'number') p.hp = maxHp;
  if (typeof p.mp !== 'number') p.mp = maxMp;
  p.hp = Math.max(0, Math.min(maxHp, p.hp));
  p.mp = Math.max(0, Math.min(maxMp, p.mp));
  return { level, maxHp, maxMp };
}

function getPlayerPower(p) {
  const level = getRealmIndexByExp(p.exp || 0) + 1;
  const rodIdx = RODS.findIndex(r => r.id === p.rodId);
  return level * 10 + (rodIdx >= 0 ? rodIdx * 3 : 0);
}

function getRodById(id) {
  return RODS.find(r => r.id === id) || RODS[0];
}

function getDojoBySpot(spot) {
  return DOJO_SPOTS.find(d => d.id === spot) || DOJO_SPOTS[0];
}

function getTechById(id) {
  return TECHNIQUES.find(t => t.id === id);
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

function maybeRollTechniqueDrop(p) {
  const rod = getRodById(p.rodId);
  const dojo = getDojoBySpot(p.dojoSpot);
  const luckScale = 1 + rod.rateBonus * 2 + dojo.rateBonus * 3;

  const candidates = TECHNIQUES.filter(t => Math.random() * 100 <= t.dropChance * luckScale);
  if (candidates.length === 0) return null;

  const picked = candidates[Math.floor(Math.random() * candidates.length)];
  if (!p.learnedTechs.includes(picked.id)) {
    p.learnedTechs.push(picked.id);
    return picked;
  }
  return null;
}

function awardFishToPlayer(p, fish) {
  p.coins += fish.price;
  p.exp += fish.exp;
  p.fishCount = (p.fishCount || 0) + 1;
  p.lastCatch = fish;
  p.lastActionAt = Date.now();
  const vitals = syncVitals(p);
  p.hp = vitals.maxHp;
  p.mp = Math.min(vitals.maxMp, p.mp + 15);
  const newRealm = getRealmByExp(p.exp);
  p.realmName = newRealm.name;
}

function damagePlayer(target, amount, attackerName) {
  syncVitals(target);
  if (target.tuLaKimThanActive) {
    pushLog(`🛡️ ${target.name} đang bật **Tu la kim thân**, hóa giải mọi đòn tấn công từ ${attackerName}!`);
    return 0;
  }
  const actualDmg = Math.max(1, Math.floor(amount));
  target.hp = Math.max(0, target.hp - actualDmg);
  if (target.hp === 0) {
    target.hp = Math.max(30, Math.floor(getMaxHp(getRealmIndexByExp(target.exp) + 1) * 0.25));
    pushLog(`💫 ${target.name} bị ${attackerName} đánh trọng thương (-${actualDmg} HP), điều tức hồi lại ${target.hp} HP!`);
  }
  return actualDmg;
}

setInterval(() => {
  const now = Date.now();
  let changed = false;

  if (skillEffectBanner && now - skillEffectBanner.createdAt > 4200) {
    skillEffectBanner = null;
    changed = true;
  }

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
        pushLog(`🧺 ${owner.name} (${owner.realmName}) bỏ giỏ thành công ${item.fish.icon} ${item.fish.name} (+${item.fish.price.toLocaleString('vi-VN')} xu, +${item.fish.exp} linh khí).`);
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
    const vitals = syncVitals(p);
    const realm = getRealmByExp(p.exp || 0);
    enrichedPlayers[id] = {
      ...p,
      isAdmin: id === adminId,
      level: vitals.level,
      maxHp: vitals.maxHp,
      maxMp: vitals.maxMp,
      realmName: realm.name,
      realmPower: realm.power,
      powerScore: getPlayerPower(p)
    };
  }

  return {
    adminId,
    players: enrichedPlayers,
    activeCatches,
    skillEffectBanner,
    worldLogs,
    catalog: {
      realms: REALMS,
      rods: RODS,
      dojos: DOJO_SPOTS,
      outfits: OUTFITS,
      techniques: TECHNIQUES,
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

    if (!adminId) {
      adminId = socket.id;
    }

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
      hp: getMaxHp(1),
      mp: getMaxMp(1),
      tuLaKimThanActive: false,
      learnedTechs: ['bat_cuc_bang'],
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

  socket.on('claimAdmin', () => {
    if (!players[socket.id]) return;
    if (!adminId || adminId === socket.id) {
      adminId = socket.id;
      pushLog(`👑 ${players[socket.id].name} đã nắm giữ quyền Admin Tiên Hồ.`);
      broadcastState();
    }
  });

  // Tính năng Admin: Tiên đạo ban phước, nhận 500 linh khí
  socket.on('adminBlessExp', (targetId) => {
    if (socket.id !== adminId) return;
    const target = players[targetId];
    if (!target) return;

    target.exp = (target.exp || 0) + 500;
    const vitals = syncVitals(target);
    target.hp = vitals.maxHp;
    target.mp = vitals.maxMp;
    target.realmName = getRealmByExp(target.exp).name;

    triggerSkillBanner('Tiên Đạo', `✨ TIÊN ĐẠO BAN PHƯỚC — ${target.name.toUpperCase()} NHẬN 500 LINH KHÍ! ✨`);
    pushLog(`✨ Tiên đạo ban phước cho ${target.name}, nhận +500 linh khí (Cảnh giới hiện tại: ${target.realmName})!`);
    broadcastState();
  });

  // Hồi phục linh lực bằng cách tiêu hao linh khí (EXP)
  socket.on('recoverMpWithExp', () => {
    const p = players[socket.id];
    if (!p) return;
    const vitals = syncVitals(p);
    const missingMp = vitals.maxMp - p.mp;
    if (missingMp <= 0) return;

    const expCost = 40;
    if ((p.exp || 0) < expCost) {
      pushLog(`⚠️ ${p.name} không đủ linh khí (cần ${expCost} linh khí để hồi linh lực).`);
      broadcastState();
      return;
    }

    p.exp -= expCost;
    const restoreAmount = Math.min(missingMp, 60);
    p.mp = Math.min(vitals.maxMp, p.mp + restoreAmount);
    p.realmName = getRealmByExp(p.exp).name;
    pushLog(`🔋 ${p.name} tiêu hao ${expCost} linh khí hồi phục +${restoreAmount} linh lực (MP: ${p.mp}/${vitals.maxMp}).`);
    broadcastState();
  });

  // Bật / tắt công pháp phòng ngự Tu la kim thân (tiêu hao linh lực khi bật/tắt)
  socket.on('toggleTuLaKimThan', () => {
    const p = players[socket.id];
    if (!p) return;
    const vitals = syncVitals(p);
    const tech = getTechById('tu_la_kim_than');
    if (!tech) return;

    if (!p.learnedTechs.includes('tu_la_kim_than')) {
      pushLog(`🔒 ${p.name} chưa sở hữu công pháp Tu la kim thân.`);
      broadcastState();
      return;
    }

    if (vitals.level < tech.minLevel) {
      pushLog(`⛔ ${p.name} cần đạt cấp ${tech.minLevel} mới vận được Tu la kim thân!`);
      broadcastState();
      return;
    }

    const cost = tech.mpToggleCost || 35;
    if (p.mp < cost) {
      pushLog(`⚡ ${p.name} không đủ linh lực (cần ${cost} MP) để bật/tắt Tu la kim thân!`);
      broadcastState();
      return;
    }

    p.mp -= cost;
    p.tuLaKimThanActive = !p.tuLaKimThanActive;

    if (p.tuLaKimThanActive) {
      triggerSkillBanner(p.name, `🛡️ ${p.name.toUpperCase()} BẬT TU LA KIM THÂN — CHỐNG MỌI ĐÒN TẤN CÔNG! 🛡️`);
      pushLog(`🛡️ ${p.name} tiêu hao ${cost} MP bật **Tu la kim thân** (chống mọi đòn tấn công)!`);
    } else {
      pushLog(`💨 ${p.name} tiêu hao ${cost} MP thu hồi **Tu la kim thân**.`);
    }

    broadcastState();
  });

  // Tung 1 trong 6 công pháp tấn công (yêu cầu đã học công pháp, đạt cấp độ & đủ linh lực)
  socket.on('castAttackTechnique', ({ techId, targetId }) => {
    const caster = players[socket.id];
    if (!caster) return;
    const vitals = syncVitals(caster);
    const tech = getTechById(techId);
    if (!tech || tech.type !== 'ATTACK') return;

    if (!caster.learnedTechs.includes(tech.id)) {
      pushLog(`📜 ${caster.name} chưa câu được / chưa học công pháp ${tech.name}.`);
      broadcastState();
      return;
    }

    if (vitals.level < tech.minLevel) {
      pushLog(`⛔ ${caster.name} cấp ${vitals.level} chưa đạt cấp ${tech.minLevel} để tung ${tech.name}!`);
      broadcastState();
      return;
    }

    if (caster.mp < tech.mpCost) {
      pushLog(`⚡ ${caster.name} không đủ linh lực (cần ${tech.mpCost} MP) để tung ${tech.name}!`);
      broadcastState();
      return;
    }

    caster.mp -= tech.mpCost;
    triggerSkillBanner(caster.name, `${tech.bannerText} (${caster.name})`);

    const target = players[targetId];
    if (target && target.id !== caster.id) {
      const dealt = damagePlayer(target, tech.damage, caster.name);
      pushLog(`💥 ${caster.name} tung **${tech.name}** (-${tech.mpCost} MP) đánh vào ${target.name} gây ${dealt} sát thương!`);
    } else {
      pushLog(`💥 ${caster.name} vận công tung **${tech.name}** (-${tech.mpCost} MP, uy lực ${tech.damage}) chấn động tiên hồ!`);
    }

    broadcastState();
  });

  socket.on('updateAvatar', ({ name, gender, outfitId, hairColor }) => {
    const p = players[socket.id];
    if (!p) return;
    if (name && name.trim()) {
      p.name = name.trim().slice(0, 14);
    }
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
      damagePlayer(currentHolder, 35, p.name);
      const occupied = new Set(Object.values(players).map(pl => pl.dojoSpot));
      const altSpot = DOJO_SPOTS.find(d => d.id !== dojo.id && !occupied.has(d.id))?.id ?? 0;
      currentHolder.dojoSpot = altSpot;
      p.dojoSpot = dojo.id;
      p.lastActionAt = Date.now();
      pushLog(`💥 ${p.name} đẩy ${currentHolder.name} giành lấy ${dojo.name} (+${Math.round(dojo.rateBonus * 100)}% tỉ lệ)!`);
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
    const droppedTech = maybeRollTechniqueDrop(p);
    const catchId = 'c_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    const now = Date.now();
    p.lastActionAt = now;

    pendingCatches[catchId] = {
      catchId,
      ownerId: p.id,
      ownerName: p.name,
      ownerPower: getPlayerPower(p),
      fish,
      droppedTech,
      createdAt: now,
      expiresAt: now + 5000,
      stolen: false
    };

    if (droppedTech) {
      triggerSkillBanner(p.name, `📜 CƠ DUYÊN CÂU ĐƯỢC CÔNG PHÁP: ${droppedTech.name.toUpperCase()} (YÊU CẦU CẤP ${droppedTech.minLevel})! 📜`);
      pushLog(`📜 ${p.name} câu lên ${fish.icon} ${fish.name} kèm bí kíp công pháp **${droppedTech.name}** (Cấp ${droppedTech.minLevel})!`);
    } else {
      pushLog(`🎣 ${p.name} kéo lên ${fish.icon} ${fish.name} bay lên không trung — 5 giây trước khi bỏ giỏ!`);
    }
    broadcastState();
  });

  socket.on('stealCatch', (catchId) => {
    const thief = players[socket.id];
    const targetCatch = pendingCatches[catchId];
    if (!thief || !targetCatch || targetCatch.stolen) return;
    if (targetCatch.ownerId === thief.id) return;
    if (Date.now() > targetCatch.expiresAt) return;

    const owner = players[targetCatch.ownerId];
    if (owner && owner.tuLaKimThanActive) {
      pushLog(`🛡️ ${owner.name} đang bật **Tu la kim thân**, ${thief.name} không thể cướp cá!`);
      broadcastState();
      return;
    }

    const thiefPower = getPlayerPower(thief);
    if (thiefPower < targetCatch.ownerPower) {
      damagePlayer(thief, 25, targetCatch.ownerName);
      pushLog(`🛡️ ${thief.name} cướp cá của ${targetCatch.ownerName} thất bại do tu vi yếu hơn!`);
      broadcastState();
      return;
    }

    targetCatch.stolen = true;
    delete pendingCatches[catchId];
    if (owner) {
      damagePlayer(owner, 20, thief.name);
    }
    awardFishToPlayer(thief, targetCatch.fish);
    triggerSkillBanner(thief.name, `⚔️ "${targetCatch.ownerName} ĐẠO HỮU, VẬT NÀY CÓ CƠ DUYÊN VỚI TA!" ⚔️`);
    pushLog(`⚔️ ${thief.name} cướp thành công ${targetCatch.fish.icon} ${targetCatch.fish.name} từ ${targetCatch.ownerName}!`);
    broadcastState();
  });

  socket.on('disconnect', () => {
    delete players[socket.id];
    if (adminId === socket.id) {
      const remaining = Object.keys(players);
      adminId = remaining.length > 0 ? remaining[0] : null;
    }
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

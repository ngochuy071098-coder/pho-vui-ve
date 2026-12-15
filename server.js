const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

// 8 PHẨM CẤP & 40 CÔNG PHÁP
const TIER_NAMES = [
  'Phàm cấp', 'Hoàng cấp', 'Huyền cấp', 'Địa cấp',
  'Thiên cấp', 'Thánh cấp', 'Tiên cấp', 'Thần cấp'
];

const RAW_TECHNIQUES = [
  // I. Phàm cấp (1-5)
  'Dưỡng Khí Quyết', 'Thanh Tâm Công', 'Ngưng Huyết Kinh', 'Tôi Thể Bá Quyết', 'Tụ Linh Huyền Công',
  // II. Hoàng cấp (6-10)
  'Huyền Nguyên Công', 'Cửu Chuyển Luyện Thể Quyết', 'Xích Viêm Tâm Kinh', 'Bích Hải Triều Sinh Công', 'Thiên Mạch Dẫn Linh Quyết',
  // III. Huyền cấp (11-15)
  'Thiên Cương Hóa Khí Kinh', 'Địa Sát Luyện Hồn Quyết', 'Tử Dương Thần Công', 'Vạn Kiếm Quy Tông Quyết', 'Cửu U Minh Hồn Kinh',
  // IV. Địa cấp (16-20)
  'Thái Hư Ngưng Thần Quyết', 'Long Tượng Trấn Thiên Công', 'Phượng Hoàng Niết Bàn Kinh', 'Vạn Đạo Quy Nguyên Quyết', 'Càn Khôn Tạo Hóa Công',
  // V. Thiên cấp (21-25)
  'Đại Nhật Phần Thiên Kinh', 'Thái Âm Bất Diệt Quyết', 'Hỗn Nguyên Vô Cực Công', 'Cửu Thiên Thần Long Quyết', 'Bất Hủ Kim Thân Kinh',
  // VI. Thánh cấp (26-30)
  'Thánh Linh Vạn Kiếp Kinh', 'Vô Thượng Thiên Diễn Quyết', 'Hồng Mông Tử Khí Kinh', 'Luân Hồi Bất Diệt Thiên Công', 'Đại Đạo Chí Tôn Quyết',
  // VII. Tiên cấp (31-35)
  'Cửu Chuyển Tiên Nguyên Kinh', 'Thái Sơ Hỗn Độn Thiên Công', 'Vạn Cổ Trường Sinh Quyết', 'Thiên Địa Đồng Thọ Kinh', 'Vô Lượng Tiên Tôn Công',
  // VIII. Thần cấp (36-40)
  'Khai Thiên Tạo Hóa Kinh', 'Hồng Mông Bản Nguyên Đạo Điển', 'Vô Cực Thôn Thiên Quyết', 'Chư Thiên Vạn Giới Luân Hồi Kinh', 'Hỗn Độn Vĩnh Hằng Chí Tôn Thần Điển'
];

const TECHNIQUES = RAW_TECHNIQUES.map((name, idx) => {
  const rank = idx + 1;
  const tierIdx = Math.floor(idx / 5);
  return {
    id: `tech_${rank}`,
    rank,
    name,
    tierIdx,
    tierName: TIER_NAMES[tierIdx],
    expPerSec: Math.round(5 + Math.pow(rank, 1.55) * 3),
    powerBonus: rank * 15
  };
});

// 8 PHẨM CẤP & 40 PHÁP BẢO
const RAW_ARTIFACTS = [
  // I. Phàm khí (1-5)
  ['Thanh Phong Kiếm', 'Kiếm sắt thông thường, sắc bén hơn phàm binh.'],
  ['Huyền Thiết Đao', 'Đao đúc từ huyền thiết, cứng cáp.'],
  ['Tụ Linh Châu', 'Tự động hấp thu linh khí.'],
  ['Hộ Thân Ngọc Bội', 'Giảm nhẹ sát thương.'],
  ['Xích Viêm Phù', 'Phóng thích một luồng hỏa diễm.'],
  // II. Hoàng khí (6-10)
  ['Kim Quang Kiếm', 'Kiếm phát ra kim quang, tăng sức xuyên phá.'],
  ['Bích Ngọc Hồ Lô', 'Thu giữ linh dịch và đan dược.'],
  ['Hàn Băng Châu', 'Phóng thích hàn khí đóng băng đối thủ.'],
  ['Liệt Diễm Thương', 'Trường thương mang sức mạnh hỏa thuộc tính.'],
  ['Huyền Quy Thuẫn', 'Khiên phòng ngự có hình linh quy.'],
  // III. Huyền khí (11-15)
  ['Tử Điện Thần Kiếm', 'Kiếm mang lôi điện.'],
  ['Cửu U Ma Phiên', 'Cờ chiêu hồn, điều khiển âm khí.'],
  ['Phong Vân Phiến', 'Quạt tạo ra cuồng phong.'],
  ['Ngũ Hành Linh Châu', 'Điều khiển năm loại nguyên tố.'],
  ['Thiên Tàm Bảo Giáp', 'Áo giáp từ tơ thiên tàm, phòng ngự cực mạnh.'],
  // IV. Địa khí (16-20)
  ['Sơn Hà Xã Tắc Đồ', 'Bức tranh chứa một tiểu thế giới.'],
  ['Trấn Thiên Tháp', 'Tháp trấn áp yêu ma và phong tỏa không gian.'],
  ['Phượng Hoàng Linh Vũ', 'Lông vũ chứa sức mạnh tái sinh.'],
  ['Long Văn Định Hải Châm', 'Thần châm có thể trấn áp biển lớn.'],
  ['Càn Khôn Âm Dương Kính', 'Gương phản chiếu và đảo chuyển công kích.'],
  // V. Thiên khí (21-25)
  ['Cửu Thiên Lôi Ấn', 'Ấn ký triệu hồi thiên lôi.'],
  ['Thái Âm Huyền Nguyệt Luân', 'Luân đao hấp thu nguyệt hoa.'],
  ['Đại Nhật Kim Ô Đỉnh', 'Đỉnh luyện hóa vạn vật bằng chân hỏa.'],
  ['Hỗn Nguyên Tạo Hóa Châu', 'Châu ngọc có khả năng cải biến linh căn.'],
  ['Thiên Đạo Phong Thần Bảng', 'Bảng phong ấn thần hồn và định đoạt thần vị.'],
  // VI. Thánh khí (26-30)
  ['Bất Diệt Thánh Kiếm', 'Kiếm khí không bao giờ tiêu tán.'],
  ['Luân Hồi Sinh Tử Bàn', 'Chi phối sinh tử và luân hồi.'],
  ['Hồng Mông Tử Kim Đỉnh', 'Luyện hóa thiên địa bản nguyên.'],
  ['Vạn Linh Thánh Thụ', 'Sinh ra linh quả và nuôi dưỡng vạn linh.'],
  ['Cửu Chuyển Niết Bàn Châu', 'Cải tử hoàn sinh, tái tạo thân thể.'],
  // VII. Tiên khí (31-35)
  ['Tru Tiên Tứ Kiếm', 'Bốn thanh tiên kiếm hợp thành đại trận tru tiên.'],
  ['Thái Sơ Hỗn Độn Chung', 'Chuông cổ trấn áp thời không.'],
  ['Vạn Cổ Trường Sinh Đăng', 'Ngọn đèn duy trì sinh cơ vạn cổ.'],
  ['Hư Không Phá Giới Toa', 'Xuyên phá hư không, vượt qua giới vực.'],
  ['Thiên Địa Bản Nguyên Đỉnh', 'Chứa đựng và điều khiển bản nguyên thế giới.'],
  // VIII. Thần khí (36-40)
  ['Khai Thiên Thần Phủ', 'Thần phủ có sức mạnh khai thiên lập địa.'],
  ['Hỗn Độn Vĩnh Hằng Châu', 'Chứa đựng nguồn gốc hỗn độn.'],
  ['Chư Thiên Luân Hồi Bàn', 'Điều khiển luân hồi của vô số thế giới.'],
  ['Vạn Giới Sáng Thế Thư', 'Ghi chép và kiến tạo quy tắc của vạn giới.'],
  ['Hồng Mông Tạo Hóa Thần Quan', 'Chí bảo tối cao, nắm giữ quyền năng sáng tạo, hủy diệt và tái lập vũ trụ.']
];

const ARTIFACTS = RAW_ARTIFACTS.map(([name, desc], idx) => {
  const rank = idx + 1;
  const tierIdx = Math.floor(idx / 5);
  return {
    id: `art_${rank}`,
    rank,
    name,
    desc,
    tierIdx,
    tierName: TIER_NAMES[tierIdx].replace('cấp', 'khí'),
    damage: Math.round(25 + Math.pow(rank, 1.65) * 8),
    mpCost: 15 + tierIdx * 8,
    powerBonus: rank * 20
  };
});

// 6 NGỌN NÚI ĐỘNG PHỦ (6 MÂY TRÊN ĐỈNH NÚI)
const MOUNTAINS = [
  { id: 0, name: 'Phàm Phẩm Linh Đài', color: '#22c55e', mult: 1.1 },
  { id: 1, name: 'Hoàng Phẩm Linh Đài', color: '#38bdf8', mult: 1.25 },
  { id: 2, name: 'Huyền Phẩm Linh Đài', color: '#c084fc', mult: 1.45 },
  { id: 3, name: 'Địa Phẩm Linh Đài', color: '#f97316', mult: 1.7 },
  { id: 4, name: 'Thiên Phẩm Linh Đài', color: '#e0f2fe', mult: 2.0 },
  { id: 5, name: 'Thánh Phẩm Linh Đài', color: '#facc15', mult: 2.5 }
];

// SHOP CUỐC ĐÀO BẢO
const PICKAXES = [
  { id: 'pick_1', name: 'Cuốc Sắt Phàm Trần', price: 0, luckBonus: 0, color: '#94a3b8', desc: 'Đào bảo cơ bản' },
  { id: 'pick_2', name: 'Huyền Thiết Linh Xẻng', price: 600, luckBonus: 6, color: '#38bdf8', desc: '+6 bậc phẩm cấp tối đa' },
  { id: 'pick_3', name: 'Địa Mạch Thần Trùy', price: 2500, luckBonus: 14, color: '#c084fc', desc: '+14 bậc phẩm cấp tối đa' },
  { id: 'pick_4', name: 'Thiên Cương Phá Giới Cuốc', price: 10000, luckBonus: 24, color: '#fbbf24', desc: '+24 bậc phẩm cấp tối đa' },
  { id: 'pick_5', name: 'Hỗn Độn Khai Thiên Phủ Cuốc', price: 45000, luckBonus: 35, color: '#f43f5e', desc: 'Có thể đào ra Tiên Khí & Thần Khí!' }
];

// GÓI TRANG PHỤC (DỰA THEO ẢNH BẠN GỬI)
const OUTFITS = [
  { id: 'o1', name: 'Thanh Vân Đệ Tử Bào', price: 0, color: '#0f766e', trim: '#99f6e4', aura: false, desc: 'Đạo bào thanh nhã nhập môn' },
  { id: 'o2', name: 'Bạch Y Kiếm Khách Thường', price: 500, color: '#f8fafc', trim: '#ef4444', aura: false, desc: 'Bạch y tiêu sái lưng đeo kiếm' },
  { id: 'o3', name: 'Hắc Phong Kiếm Tôn Bào', price: 900, color: '#1e293b', trim: '#64748b', aura: false, desc: 'Hắc bào lạnh lẽo mang sát khí kiếm đạo' },
  { id: 'o4', name: 'Thanh Liên Kiếm Tiên Thường', price: 1400, color: '#15803d', trim: '#bbf7d0', aura: true, desc: 'Thanh sam ngọc bội thanh thoát xuất trần' },
  { id: 'o5', name: 'Tử Tiêu Đạo Tôn Cẩm Y', price: 2200, color: '#7e22ce', trim: '#f5d0fe', aura: true, desc: 'Tử bào hoa văn lộng lẫy ngưng tụ đạo vận' },
  { id: 'o6', name: 'Hỏa Lân Chiến Thần Giáp', price: 3500, color: '#991b1b', trim: '#fbbf24', aura: true, desc: 'Chiến giáp hỏa diễm uy quyền vô song' },
  { id: 'o7', name: 'Thiên Dực Thần Quan Bào', price: 6000, color: '#1d4ed8', trim: '#bae6fd', aura: true, desc: 'Thần bào cánh trắng ngự phong cửu thiên' },
  { id: 'o8', name: 'Cửu Vĩ Hồ Tiên Y', price: 10000, color: '#e11d48', trim: '#fde047', aura: true, desc: 'Hồng y rực rỡ mang linh khí cửu vĩ' },
  { id: 'o9', name: 'Hỗn Độn Hổ Tướng Đế Bào', price: 22000, color: '#b45309', trim: '#fef08a', aura: true, desc: 'Hoàng kim đế bào ngự linh thú trấn sơn' }
];

const REALMS = Array.from({ length: 16 }, (_, i) => {
  const names = [
    'Phàm Nhân', 'Luyện Khí Kỳ', 'Trúc Cơ Kỳ', 'Kim Đan Kỳ',
    'Nguyên Anh Kỳ', 'Hóa Thần Kỳ', 'Luyện Hư Kỳ', 'Hợp Thể Kỳ',
    'Đại Thừa Kỳ', 'Độ Kiếp Kỳ', 'Nhân Tiên', 'Địa Tiên',
    'Thiên Tiên', 'Kim Tiên', 'Đại La Kim Tiên', 'Hỗn Độn Chí Tôn'
  ];
  return {
    level: i,
    name: names[i],
    expReq: i === 0 ? 0 : Math.round(150 * Math.pow(1.65, i))
  };
});

const players = {};
const activeDrops = []; // Vật phẩm vừa đào lên đang lơ lửng 8s (có thể bị đoạt bảo)
const worldLogs = [];
let skillEffectBanner = null;

function addLog(text) {
  worldLogs.unshift({ id: Date.now() + Math.random(), text });
  if (worldLogs.length > 35) worldLogs.pop();
}

function triggerBanner(text) {
  skillEffectBanner = { id: Date.now() + Math.random(), text };
  setTimeout(() => {
    if (skillEffectBanner && Date.now() - skillEffectBanner.id > 2600) {
      skillEffectBanner = null;
    }
  }, 2800);
}

function recalcPlayerStats(p) {
  let power = 20 + p.level * 50;
  let expRate = 4; // Linh khí cơ bản mỗi giây dưới gốc cây

  p.equippedTechs.forEach(tid => {
    const t = TECHNIQUES.find(x => x.id === tid);
    if (t) {
      power += t.powerBonus;
      expRate += t.expPerSec;
    }
  });

  p.equippedArtifacts.forEach(aid => {
    const a = ARTIFACTS.find(x => x.id === aid);
    if (a) power += a.powerBonus;
  });

  const mnt = MOUNTAINS[p.mountainId] || MOUNTAINS[0];
  expRate = Math.round(expRate * mnt.mult);

  p.powerScore = power;
  p.expPerSec = expRate;
  p.maxHp = 200 + p.level * 120;
  p.maxMp = 100 + p.level * 60;
  if (p.hp > p.maxHp) p.hp = p.maxHp;
  if (p.mp > p.maxMp) p.mp = p.maxMp;

  const nextRealm = REALMS[p.level + 1];
  p.realmName = REALMS[p.level]?.name || 'Hỗn Độn Chí Tôn';
  p.nextLevelReq = nextRealm ? nextRealm.expReq : null;
  p.readyToAscend = Boolean(nextRealm && p.exp >= nextRealm.expReq && !p.isDead);
}

// Vòng lặp mỗi giây: Tu luyện dưới gốc cây tự tăng linh khí + đếm ngược đoạt bảo + độ kiếp
setInterval(() => {
  const now = Date.now();

  // Tự động cộng linh khí khi ngồi tu luyện dưới gốc cây
  for (const p of Object.values(players)) {
    if (p.isDead || p.isAscensionTribulation) continue;
    recalcPlayerStats(p);
    p.exp += p.expPerSec;
    p.mp = Math.min(p.maxMp, p.mp + 3);
    recalcPlayerStats(p);
  }

  // Kiểm tra vật phẩm đào bảo hết 8 giây -> tự thu vào túi chủ nhân
  for (let i = activeDrops.length - 1; i >= 0; i--) {
    const d = activeDrops[i];
    d.secondsLeft = Math.max(0, Math.ceil((d.expiresAt - now) / 1000));
    if (now >= d.expiresAt) {
      const owner = players[d.ownerId];
      if (owner && !owner.isDead) {
        if (d.itemType === 'tech') {
          if (!owner.ownedTechs.includes(d.item.id)) owner.ownedTechs.push(d.item.id);
        } else {
          if (!owner.ownedArtifacts.includes(d.item.id)) owner.ownedArtifacts.push(d.item.id);
        }
        addLog(`🎒 ${owner.name} đã thu [${d.item.name}] (${d.item.tierName}) vào túi!`);
      }
      activeDrops.splice(i, 1);
    }
  }

  io.emit('stateUpdate', getPublicState());
}, 1000);

function getPublicState() {
  return {
    players,
    activeDrops,
    worldLogs,
    skillEffectBanner,
    catalog: {
      techniques: TECHNIQUES,
      artifacts: ARTIFACTS,
      mountains: MOUNTAINS,
      pickaxes: PICKAXES,
      outfits: OUTFITS,
      realms: REALMS
    }
  };
}

io.on('connection', (socket) => {
  socket.on('enterWorld', ({ name, outfitId }) => {
    const cleanName = String(name || 'Đạo Hữu').trim().slice(0, 22) || 'Đạo Hữu';
    const isAdmin = /admin|tông chủ/i.test(cleanName);

    // Tìm ngọn núi trống trong 6 ngọn núi
    const usedMountains = new Set(Object.values(players).map(p => p.mountainId));
    let freeMnt = 0;
    for (let i = 0; i < 6; i++) {
      if (!usedMountains.has(i)) { freeMnt = i; break; }
    }

    players[socket.id] = {
      id: socket.id,
      name: cleanName,
      isAdmin,
      outfitId: OUTFITS.some(o => o.id === outfitId) ? outfitId : 'o1',
      ownedOutfits: ['o1'],
      pickaxeId: 'pick_1',
      ownedPickaxes: ['pick_1'],
      mountainId: freeMnt,
      level: 0,
      exp: 0,
      coins: isAdmin ? 999999 : 300,
      hp: 200,
      maxHp: 200,
      mp: 100,
      maxMp: 100,
      ownedTechs: ['tech_1'],
      equippedTechs: ['tech_1', null], // 2 ô công pháp
      ownedArtifacts: ['art_1'],
      equippedArtifacts: ['art_1', null], // 2 ô pháp bảo
      isDead: false,
      isAscensionTribulation: false
    };

    recalcPlayerStats(players[socket.id]);
    addLog(`🏔️ ${cleanName} đã giáng lâm tại ${MOUNTAINS[freeMnt].name}!`);
    socket.emit('entered', { id: socket.id });
    io.emit('stateUpdate', getPublicState());
  });

  // ĐÀO BẢO
  socket.on('digTreasure', () => {
    const p = players[socket.id];
    if (!p || p.isDead || p.isAscensionTribulation) return;
    if (activeDrops.some(d => d.ownerId === p.id)) return;

    const pick = PICKAXES.find(x => x.id === p.pickaxeId) || PICKAXES[0];
    // 30% đào trúng linh thạch, 70% đào trúng công pháp hoặc pháp bảo
    if (Math.random() < 0.30) {
      const gainCoins = Math.round((80 + Math.random() * 140) * (1 + pick.luckBonus * 0.15));
      p.coins += gainCoins;
      addLog(`⛏️ ${p.name} đào được mạch linh thạch, thu về +${gainCoins} Linh thạch!`);
      io.emit('stateUpdate', getPublicState());
      return;
    }

    const maxRank = Math.min(40, 5 + pick.luckBonus);
    const rolledRank = Math.max(1, Math.min(maxRank, Math.ceil(Math.pow(Math.random(), 1.65) * maxRank)));
    const isTech = Math.random() < 0.5;
    const item = isTech ? TECHNIQUES[rolledRank - 1] : ARTIFACTS[rolledRank - 1];

    const dropObj = {
      dropId: `${Date.now()}_${Math.random()}`,
      ownerId: p.id,
      ownerName: p.name,
      itemType: isTech ? 'tech' : 'artifact',
      item,
      expiresAt: Date.now() + 8000,
      secondsLeft: 8
    };
    activeDrops.push(dropObj);
    addLog(`✨ ${p.name} đào bảo phát hiện [${item.name}] (${item.tierName})! (8s để thu hoặc bị đoạt)`);
    io.emit('stateUpdate', getPublicState());
  });

  // ĐOẠT BẢO (PK CƯỚP ĐỒ ĐÀO ĐƯỢC)
  socket.on('stealDrop', (dropId) => {
    const thief = players[socket.id];
    if (!thief || thief.isDead) return;
    const idx = activeDrops.findIndex(d => d.dropId === dropId);
    if (idx === -1) return;
    const drop = activeDrops[idx];
    if (drop.ownerId === thief.id) return;

    if ((thief.mp || 0) < 25) return;
    thief.mp -= 25;

    if (drop.itemType === 'tech') {
      if (!thief.ownedTechs.includes(drop.item.id)) thief.ownedTechs.push(drop.item.id);
    } else {
      if (!thief.ownedArtifacts.includes(drop.item.id)) thief.ownedArtifacts.push(drop.item.id);
    }
    activeDrops.splice(idx, 1);
    triggerBanner(`⚔️ ${thief.name} đoạt bảo thành công [${drop.item.name}] từ tay ${drop.ownerName}!`);
    addLog(`⚔️ ${thief.name} xuất thủ đoạt mất [${drop.item.name}] của ${drop.ownerName}!`);
    io.emit('stateUpdate', getPublicState());
  });

  // TRANG BỊ VÀO 2 Ô CÔNG PHÁP HOẶC 2 Ô PHÁP BẢO
  socket.on('equipSlot', ({ type, slotIdx, itemId }) => {
    const p = players[socket.id];
    if (!p || (slotIdx !== 0 && slotIdx !== 1)) return;
    if (type === 'tech') {
      if (itemId && !p.ownedTechs.includes(itemId)) return;
      p.equippedTechs[slotIdx] = itemId || null;
    } else if (type === 'artifact') {
      if (itemId && !p.ownedArtifacts.includes(itemId)) return;
      p.equippedArtifacts[slotIdx] = itemId || null;
    }
    recalcPlayerStats(p);
    io.emit('stateUpdate', getPublicState());
  });

  // CHIẾM 1 TRONG 6 NGỌN NÚI ĐỘNG PHỦ
  socket.on('claimMountain', (mntId) => {
    const p = players[socket.id];
    if (!p || p.isDead || mntId < 0 || mntId > 5) return;
    const holder = Object.values(players).find(x => x.mountainId === mntId);
    if (holder && holder.id !== p.id) {
      if (p.powerScore <= holder.powerScore) return;
      holder.mountainId = p.mountainId;
      addLog(`💥 ${p.name} đánh bật ${holder.name}, chiếm lĩnh ${MOUNTAINS[mntId].name}!`);
    } else {
      addLog(`☁️ ${p.name} ngự vân tiến vào ${MOUNTAINS[mntId].name}!`);
    }
    p.mountainId = mntId;
    recalcPlayerStats(p);
    io.emit('stateUpdate', getPublicState());
  });

  // PK DÙNG PHÁP BẢO TẤN CÔNG
  socket.on('castArtifactPk', ({ slotIdx, targetId }) => {
    const attacker = players[socket.id];
    const target = players[targetId];
    if (!attacker || !target || attacker.isDead || target.isDead || attacker.id === target.id) return;

    const artId = attacker.equippedArtifacts[slotIdx];
    const art = ARTIFACTS.find(a => a.id === artId);
    if (!art || attacker.mp < art.mpCost) return;

    attacker.mp -= art.mpCost;
    const dmg = Math.max(15, Math.round(art.damage + attacker.powerScore * 0.15 - target.powerScore * 0.08));
    target.hp = Math.max(0, target.hp - dmg);

    triggerBanner(`🔥 ${attacker.name} tế ra [${art.name}], gây ${dmg} sát thương lên ${target.name}!`);
    addLog(`⚔️ ${attacker.name} dùng [${art.name}] đánh ${target.name} mất ${dmg} HP!`);

    if (target.hp <= 0) {
      target.isDead = true;
      attacker.coins += 150;
      addLog(`💀 ${target.name} đã bị ${attacker.name} đánh bại!`);
    }
    io.emit('stateUpdate', getPublicState());
  });
socket.on('castTechniqueSkill', ({ slotIdx, targetId }) => {
    const caster = players[socket.id];
    if (!caster || caster.isDead || (slotIdx !== 0 && slotIdx !== 1)) return;
    const techId = caster.equippedTechs[slotIdx];
    const tech = TECHNIQUES.find(t => t.id === techId);
    if (!tech) return;

    const mpCost = 10 + tech.tierIdx * 5;
    if ((caster.mp || 0) < mpCost) return;
    caster.mp -= mpCost;

    const healExp = Math.round(tech.expPerSec * 4);
    const healHp = Math.round(25 + tech.rank * 8);
    caster.exp += healExp;
    caster.hp = Math.min(caster.maxHp, caster.hp + healHp);

    const target = players[targetId];
    if (target && !target.isDead && target.id !== caster.id) {
      const dmg = Math.max(10, Math.round(tech.powerBonus * 0.45 - target.powerScore * 0.05));
      target.hp = Math.max(0, target.hp - dmg);
      triggerBanner(`📜 ${caster.name} vận [${tech.name}] -> +${healExp} Linh khí, đánh ${target.name} mất ${dmg} HP!`);
      addLog(`📜 ${caster.name} thi triển công pháp [${tech.name}] gây ${dmg} sát thương cho ${target.name}!`);
      if (target.hp <= 0) {
        target.isDead = true;
        addLog(`💀 ${target.name} gục ngã trước công pháp [${tech.name}] của ${caster.name}!`);
      }
    } else {
      triggerBanner(`📜 ${caster.name} vận chuyển [${tech.name}] (${tech.tierName}) -> +${healExp} Linh khí, +${healHp} HP!`);
      addLog(`🧘 ${caster.name} đả tọa vận [${tech.name}], hấp thu thêm +${healExp} Linh khí.`);
    }

    recalcPlayerStats(caster);
    io.emit('stateUpdate', getPublicState());
  });
  // ĐỘ KIẾP PHI THĂNG TRÊN ĐÀI TRUNG TÂM
  socket.on('triggerAscension', () => {
    const p = players[socket.id];
    if (!p || !p.readyToAscend || p.isAscensionTribulation) return;
    p.isAscensionTribulation = true;
    const nextLvl = p.level + 1;
    triggerBanner(`⚡ ${p.name} bước lên Đài Phi Thăng độ kiếp lên Cấp ${nextLvl}!`);
    addLog(`⚡ ${p.name} đang dẫn thiên lôi độ kiếp lên ${REALMS[nextLvl]?.name}!`);
    io.emit('stateUpdate', getPublicState());

    setTimeout(() => {
      const cur = players[socket.id];
      if (!cur) return;
      cur.isAscensionTribulation = false;
      const roll = Math.random();
      if (roll < 0.40) {
        cur.level = nextLvl;
        recalcPlayerStats(cur);
        cur.hp = cur.maxHp;
        cur.mp = cur.maxMp;
        triggerBanner(`🌟 CHÚC MỪNG ${cur.name} ĐỘ KIẾP THÀNH CÔNG, TẤN THĂNG ${cur.realmName.toUpperCase()}!`);
        addLog(`🌟 ${cur.name} vượt qua thiên kiếp, thành tựu ${cur.realmName}!`);
      } else if (roll < 0.80) {
        cur.exp = Math.max(0, cur.exp - 300);
        recalcPlayerStats(cur);
        triggerBanner(`💥 ${cur.name} độ kiếp thất bại, tổn thất 300 linh khí!`);
        addLog(`💥 ${cur.name} độ kiếp thất bại, lùi về động phủ dưỡng thương.`);
      } else {
        cur.isDead = true;
        cur.hp = 0;
        triggerBanner(`💀 Thiên lôi vô tình! ${cur.name} thân tử đạo tiêu!`);
        addLog(`💀 ${cur.name} không chống nổi cửu tiêu thần lôi, thân tử đạo tiêu!`);
      }
      io.emit('stateUpdate', getPublicState());
    }, 4500);
  });

  // SHOP CUỐC & TRANG PHỤC
  socket.on('buyPickaxe', (pickId) => {
    const p = players[socket.id];
    const pk = PICKAXES.find(x => x.id === pickId);
    if (!p || !pk) return;
    if (!p.ownedPickaxes.includes(pk.id)) {
      if (p.coins < pk.price) return;
      p.coins -= pk.price;
      p.ownedPickaxes.push(pk.id);
    }
    p.pickaxeId = pk.id;
    io.emit('stateUpdate', getPublicState());
  });

  socket.on('buyOutfit', (outfitId) => {
    const p = players[socket.id];
    const o = OUTFITS.find(x => x.id === outfitId);
    if (!p || !o) return;
    if (!p.ownedOutfits.includes(o.id)) {
      if (p.coins < o.price) return;
      p.coins -= o.price;
      p.ownedOutfits.push(o.id);
    }
    p.outfitId = o.id;
    io.emit('stateUpdate', getPublicState());
  });

  // ADMIN BAN THIÊN ĐẠO TIÊN KHÍ
  socket.on('adminBlessGodTier', (targetId) => {
    const admin = players[socket.id];
    const target = players[targetId];
    if (!admin || !admin.isAdmin || !target) return;
    const godArt = ARTIFACTS[35 + Math.floor(Math.random() * 5)]; // Thần khí 36-40
    const godTech = TECHNIQUES[35 + Math.floor(Math.random() * 5)]; // Thần cấp 36-40
    if (!target.ownedArtifacts.includes(godArt.id)) target.ownedArtifacts.push(godArt.id);
    if (!target.ownedTechs.includes(godTech.id)) target.ownedTechs.push(godTech.id);
    target.exp += 2000;
    recalcPlayerStats(target);
    triggerBanner(`👑 Thiên Đạo Giáng Lâm! Tông chủ ban [${godArt.name}] & [${godTech.name}] cho ${target.name}!`);
    addLog(`👑 Admin ban Thiên Đạo Thần Khí [${godArt.name}] cho ${target.name}!`);
    io.emit('stateUpdate', getPublicState());
  });

  socket.on('revivePlayer', () => {
    const p = players[socket.id];
    if (!p) return;
    p.isDead = false;
    p.hp = p.maxHp;
    p.mp = p.maxMp;
    io.emit('stateUpdate', getPublicState());
  });

  socket.on('disconnect', () => {
    const p = players[socket.id];
    if (p) {
      addLog(`🍃 ${p.name} đã rời khỏi Tiên Sơn.`);
      delete players[socket.id];
      io.emit('stateUpdate', getPublicState());
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Game Vạn Đạo Tiên Sơn 3D chạy tại cổng ${PORT}`);
});

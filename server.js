const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

// Cấp 0 là khởi đầu (Phàm nhân nhập đạo), sau đó 15 cảnh giới tu luyện
const REALMS = [
  { level: 0, name: 'Phàm nhân nhập đạo', power: 0, expReq: 0 },
  { level: 1, name: 'Luyện khí', power: 1, expReq: 100 },
  { level: 2, name: 'Trúc cơ', power: 2, expReq: 260 },
  { level: 3, name: 'Kim đan', power: 3, expReq: 520 },
  { level: 4, name: 'Nguyên anh', power: 4, expReq: 920 },
  { level: 5, name: 'Độ kiếp', power: 5, expReq: 1500 },
  { level: 6, name: 'Hoá thần', power: 6, expReq: 2350 },
  { level: 7, name: 'Hợp thể', power: 7, expReq: 3500 },
  { level: 8, name: 'Đạo thừa', power: 8, expReq: 5000 },
  { level: 9, name: 'Địa tiên', power: 9, expReq: 7000 },
  { level: 10, name: 'Thái ất kim tiên', power: 10, expReq: 9600 },
  { level: 11, name: 'Đại la kim tiên', power: 11, expReq: 13000 },
  { level: 12, name: 'Thái cổ tiên', power: 12, expReq: 17200 },
  { level: 13, name: 'Chuẩn đế', power: 13, expReq: 22400 },
  { level: 14, name: 'Chuẩn thánh', power: 14, expReq: 28500 },
  { level: 15, name: 'Đạo tổ', power: 15, expReq: 36000 }
];

const RODS = [
  {
    id: 'thanh_truc',
    name: 'Thanh Trúc Câu',
    grade: 'Phàm phẩm – Cấp thấp',
    price: 0,
    rateBonus: 0.05,
    color: '#4ade80',
    glowColor: '#86efac',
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
    glowColor: '#e2e8f0',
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
    glowColor: '#fdba74',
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
    glowColor: '#bae6fd',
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
    glowColor: '#f5d0fe',
    material: 'Hỗn độn bản nguyên, pháp tắc thời không.',
    ability: 'Câu linh hồn, cơ duyên, pháp bảo, tiên thú và sinh linh trong vạn giới.',
    trait: 'Có thể câu xuyên dòng sông thời gian và nhân quả.'
  }
];

const DOJO_SPOTS = [
  { id: 0, name: 'Bậc 1 · Thanh Tuyền Thạch Đài', tierLabel: 'Sơ Cảnh', rateBonus: 0.01 },
  { id: 1, name: 'Bậc 2 · Hàn Ngọc Băng Đàm', tierLabel: 'Thanh U', rateBonus: 0.03 },
  { id: 2, name: 'Bậc 3 · Huyền Hải San Hô Đài', tierLabel: 'Linh Huyền', rateBonus: 0.05 },
  { id: 3, name: 'Bậc 4 · Vân Tiêu Kim Loan Đài', tierLabel: 'Thượng Tiên', rateBonus: 0.07 },
  { id: 4, name: 'Bậc 5 · Vạn Đạo Liên Hoa Tiên Tọa', tierLabel: 'Chí Tôn Tiên Cảnh', rateBonus: 0.09 }
];

const OUTFITS = {
  male: [
    { id: 'm1', label: 'Đạo bào thanh phong' },
    { id: 'm2', label: 'Huyền giáp hộ thể' },
    { id: 'm3', label: 'Tiên bào vân long' },
    { id: 'm4', label: 'Hỗn độn chí tôn bào' },
    { id: 'm5', label: 'Thái sơ kiếm tôn bào' },
    { id: 'm6', label: 'Cửu thiên thần đế bào' }
  ],
  female: [
    { id: 'f1', label: 'Váy tiên lưu vân' },
    { id: 'f2', label: 'Phượng vũ chiến y' },
    { id: 'f3', label: 'Ngọc liên linh sam' },
    { id: 'f4', label: 'Cửu thiên huyền nữ y' },
    { id: 'f5', label: 'Băng phách nghê thường' },
    { id: 'f6', label: 'Vạn đạo tiên hậu y' }
  ]
};

const TECHNIQUES = [
  {
    id: 'bat_cuc_bang',
    name: 'Bát cực Băng',
    type: 'ATTACK',
    effectKey: 'ice',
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
    effectKey: 'earth',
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
    effectKey: 'slash',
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
    effectKey: 'buddha',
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
    effectKey: 'sword',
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
    effectKey: 'dao',
    minLevel: 13,
    mpCost: 300,
    damage: 1050,
    dropChance: 0.4,
    bannerText: '🌌 THIÊN ĐẠO THẦN CHỈ — MỘT CHỈ HÁO THIÊN ĐẠO! 🌌'
  },
  // 4 bộ công pháp rơi hiếm, không yêu cầu cấp độ (minLevel: 0)
  {
    id: 'can_khon_dai_na_di',
    name: 'Càn khôn đại na di',
    type: 'ATTACK',
    effectKey: 'cosmos',
    minLevel: 0,
    mpCost: 55,
    damage: 190,
    dropChance: 0.55,
    bannerText: '🌀 CÀN KHÔN ĐẠI NA DI — ĐẢO LỘN CÀN KHÔN, DI CHUYỂN VẠN TƯỢNG! 🌀'
  },
  {
    id: 'thien_hoa_tam_huyen_bien',
    name: 'Thiên hoả tam huyền biến',
    type: 'ATTACK',
    effectKey: 'fire',
    minLevel: 0,
    mpCost: 65,
    damage: 235,
    dropChance: 0.5,
    bannerText: '🔥 THIÊN HOẢ TAM HUYỀN BIẾN — TAM TRÙNG HỎA DIỄM THIÊU ĐỐT CỬU TIÊU! 🔥'
  },
  {
    id: 'xuan_thu_thien',
    name: 'Xuân thu thiền',
    type: 'ATTACK',
    effectKey: 'seasons',
    minLevel: 0,
    mpCost: 50,
    damage: 175,
    dropChance: 0.6,
    bannerText: '🍃 XUÂN THU THIỀN — XUÂN SANH THU DIỆT, TÂM CẢNH NHƯ THIỀN! 🍃'
  },
  {
    id: 'dai_loi_bien',
    name: 'Đại lôi biến',
    type: 'ATTACK',
    effectKey: 'lightning',
    minLevel: 0,
    mpCost: 70,
    damage: 250,
    dropChance: 0.45,
    bannerText: '⚡ ĐẠI LÔI BIẾN — VẠN LÔI QUY TỤ, LÔI ĐÌNH CHẤN HOÀN VŨ! ⚡'
  },
  {
    id: 'tu_la_kim_than',
    name: 'Tu la kim thân',
    type: 'DEFENSE',
    effectKey: 'shield',
    minLevel: 2,
    mpCost: 45,
    damage: 0,
    dropChance: 2.5,
    bannerText: '🛡️ TU LA KIM THÂN — CHỈ DÙNG 1 LẦN, CHỐNG MỌI ĐÒN TẤN CÔNG! 🛡️'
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
let skillEffectBanner = null;
let visualEffects = []; // Hiệu ứng chiêu thức, sét độ kiếp, cá lên bờ

function pushLog(text) {
  worldLogs.unshift({ id: Date.now() + '-' + Math.random().toString(36).slice(2, 6), text });
  if (worldLogs.length > 18) worldLogs.pop();
}

function triggerSkillBanner(casterName, text, durationMs = 4500) {
  skillEffectBanner = {
    id: Date.now() + '-' + Math.random().toString(36).slice(2, 6),
    casterName,
    text,
    durationMs,
    createdAt: Date.now()
  };
}

function pushVisualEffect(fx) {
  visualEffects.push({
    id: 'fx_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    createdAt: Date.now(),
    durationMs: fx.durationMs || 2600,
    ...fx
  });
  if (visualEffects.length > 24) visualEffects.shift();
}

function getRealmIndexByExp(exp) {
  let idx = 0;
  for (let i = 0; i < REALMS.length; i++) {
    if ((exp || 0) >= REALMS[i].expReq) idx = i;
  }
  return idx;
}

function getRealmByExp(exp) {
  return REALMS[getRealmIndexByExp(exp)];
}

function getMaxHp(level) {
  return 200 + Math.max(0, level) * 120;
}

function getMaxMp(level) {
  return 100 + Math.max(0, level) * 65;
}

// Khi HP về 0: reset toàn bộ cấp độ về 0 (exp = 0, cấp 0)
function resetAllLevelsOnHpZero(p, causeText = '') {
  p.exp = 0;
  p.realmName = REALMS[0].name;
  p.hp = 0;
  p.isDead = true;
  p.isAscensionTribulation = false;
  p.tuLaKimThanActive = false;

  pushVisualEffect({
    kind: 'lightning',
    targetPlayerId: p.id,
    label: `⚡ THIÊN ĐẠO HẠ PHẠT — CẤP VỀ 0!`,
    durationMs: 3200
  });

  const deathBannerText = `${p.name} đạo hữu không tranh nổi với thiên đạo, âu cũng là số (Cấp đặt lại về 0)`;
  triggerSkillBanner(p.name, deathBannerText, 5500);
  pushLog(`☠️ ${deathBannerText}${causeText ? ' • ' + causeText : ''}!`);
}

function dropByLevels(p, levelsToDrop, causeText = '') {
  const currentIdx = getRealmIndexByExp(p.exp || 0);
  const nextIdx = Math.max(0, currentIdx - Math.max(1, levelsToDrop));
  if (nextIdx === 0 && (p.exp || 0) < REALMS[1].expReq) {
    p.exp = 0;
  } else {
    p.exp = nextIdx > 0 ? REALMS[nextIdx].expReq : 0;
  }
  p.realmName = REALMS[nextIdx].name;
  const maxHp = getMaxHp(nextIdx);
  const maxMp = getMaxMp(nextIdx);
  p.hp = Math.max(0, Math.min(maxHp, p.hp || 0));
  p.mp = Math.max(0, Math.min(maxMp, p.mp || 0));
  if (p.hp <= 0) {
    resetAllLevelsOnHpZero(p, causeText);
  }
}

function syncVitals(p) {
  const level = getRealmIndexByExp(p.exp || 0);
  const maxHp = getMaxHp(level);
  const maxMp = getMaxMp(level);
  if (typeof p.hp !== 'number') p.hp = maxHp;
  if (typeof p.mp !== 'number') p.mp = maxMp;
  p.hp = Math.max(0, Math.min(maxHp, p.hp));
  p.mp = Math.max(0, Math.min(maxMp, p.mp));

  if (p.hp <= 0 && !p.isDead) {
    resetAllLevelsOnHpZero(p, 'HP cạn kiệt');
  } else if (p.hp > 0 && p.isDead === undefined) {
    p.isDead = false;
  }

  const updatedLevel = getRealmIndexByExp(p.exp || 0);
  return {
    level: updatedLevel,
    maxHp: getMaxHp(updatedLevel),
    maxMp: getMaxMp(updatedLevel)
  };
}

// Độ kiếp trên Đài Phi Thăng: 40% thành công, 40% thất bại trừ 400 linh khí, 20% thân tử đạo tiêu
function processTribulationProgress(p) {
  let workingIdx = getRealmIndexByExp(p.exp || 0);
  while (workingIdx < REALMS.length - 1 && (p.exp || 0) >= REALMS[workingIdx + 1].expReq) {
    const nextIdx = workingIdx + 1;
    const nextRealm = REALMS[nextIdx];
    p.isAscensionTribulation = true;

    pushVisualEffect({
      kind: 'lightning',
      targetPlayerId: p.id,
      label: `⚡ ĐÀI PHI THĂNG ĐỘ KIẾP → CẤP ${nextRealm.level}!`,
      durationMs: 3200
    });

    const roll = Math.random() * 100;
    if (roll < 40) {
      // 40% thành công
      workingIdx = nextIdx;
      p.realmName = nextRealm.name;
      p.isAscensionTribulation = false;
      p.hp = getMaxHp(workingIdx);
      p.mp = getMaxMp(workingIdx);
      triggerSkillBanner(p.name, `⚡ ĐỘ KIẾP THÀNH CÔNG (40%) — ${p.name.toUpperCase()} BƯỚC LÊN CẤP ${nextRealm.level} (${nextRealm.name.toUpperCase()})! ⚡`);
      pushLog(`⚡ ${p.name} đứng trên Đài Phi Thăng độ kiếp thành công (40%), đột phá lên **Cấp ${nextRealm.level} - ${nextRealm.name}**!`);
    } else if (roll < 80) {
      // 40% thất bại và trừ 400 linh khí
      p.exp = Math.max(0, (p.exp || 0) - 400);
      workingIdx = getRealmIndexByExp(p.exp);
      p.realmName = REALMS[workingIdx].name;
      p.isAscensionTribulation = false;
      p.hp = Math.max(25, Math.floor(getMaxHp(workingIdx) * 0.5));
      triggerSkillBanner(p.name, `🌩️ ĐỘ KIẾP THẤT BẠI (40%) — ${p.name.toUpperCase()} BỊ TRỪ 400 LINH KHÍ! 🌩️`);
      pushLog(`🌩️ ${p.name} trên Đài Phi Thăng độ kiếp thất bại (40%), bị trừ **400 linh khí** (còn ${p.exp} linh khí, Cấp ${workingIdx}).`);
      break;
    } else {
      // 20% thân tử đạo tiêu -> HP = 0 và reset toàn bộ cấp độ về 0
      p.isAscensionTribulation = false;
      resetAllLevelsOnHpZero(p, 'Thiên kiếp độ kiếp 20% — thân tử đạo tiêu');
      workingIdx = 0;
      break;
    }
  }
  p.realmName = REALMS[workingIdx].name;
}

function getPlayerPower(p) {
  const level = getRealmIndexByExp(p.exp || 0);
  const rodIdx = RODS.findIndex(r => r.id === p.rodId);
  return level * 12 + (rodIdx >= 0 ? rodIdx * 4 : 0);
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
  processTribulationProgress(p);
  const vitals = syncVitals(p);
  if (!p.isDead) {
    p.mp = Math.min(vitals.maxMp, p.mp + 15);
  }
}

function consumeTuLaKimThanIfActive(target, reasonText) {
  if (target.tuLaKimThanActive) {
    target.tuLaKimThanActive = false;
    target.tuLaKimThanUsed = true;
    pushVisualEffect({
      kind: 'shield',
      targetPlayerId: target.id,
      label: '🛡️ KIM THÂN HÓA GIẢI',
      durationMs: 2200
    });
    pushLog(`🛡️ **Tu la kim thân** của ${target.name} phát huy 1 lần duy nhất, hóa giải ${reasonText} (đã hết lượt bật)!`);
    return true;
  }
  return false;
}

function damagePlayer(target, amount, attackerName) {
  syncVitals(target);
  if (consumeTuLaKimThanIfActive(target, `đòn tấn công từ ${attackerName}`)) {
    return 0;
  }
  const actualDmg = Math.max(0, Math.floor(amount));
  target.hp = Math.max(0, (target.hp || 0) - actualDmg);
  if (target.hp <= 0) {
    resetAllLevelsOnHpZero(target, `bị ${attackerName} đánh gục`);
  }
  return actualDmg;
}

setInterval(() => {
  const now = Date.now();
  let changed = false;
  if (skillEffectBanner && now - skillEffectBanner.createdAt > (skillEffectBanner.durationMs || 4200)) {
    skillEffectBanner = null;
    changed = true;
  }
  const beforeFx = visualEffects.length;
  visualEffects = visualEffects.filter(fx => now - fx.createdAt <= (fx.durationMs || 2600));
  if (visualEffects.length !== beforeFx) {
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
        pushLog(`🧺 ${owner.name} (Cấp ${getRealmIndexByExp(owner.exp)} - ${owner.realmName}) bỏ giỏ thành công ${item.fish.icon} ${item.fish.name} (+${item.fish.price.toLocaleString('vi-VN')} xu, +${item.fish.exp} linh khí).`);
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
    visualEffects,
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
      hp: getMaxHp(0),
      mp: getMaxMp(0),
      isDead: false,
      isAscensionTribulation: false,
      tuLaKimThanActive: false,
      tuLaKimThanUsed: false,
      learnedTechs: ['bat_cuc_bang', 'tu_la_kim_than'],
      stolenFromBy: {}, // Lưu số lần bị người chơi khác cướp cá
      realmName: REALMS[0].name,
      rodId: 'thanh_truc',
      ownedRods: ['thanh_truc'],
      dojoSpot: freeSpot,
      fishCount: 0,
      lastCatch: null,
      lastActionAt: Date.now()
    };
    pushLog(`✨ ${cleanName} (${cleanGender === 'male' ? 'Nam' : 'Nữ'}) bước vào Hồ Tiên Giới tại ${getDojoBySpot(freeSpot).name}!`);
    socket.emit('entered', { id: socket.id });
    broadcastState();
  });

  socket.on('revivePlayer', () => {
    const p = players[socket.id];
    if (!p || !p.isDead) return;
    p.exp = 0;
    p.realmName = REALMS[0].name;
    const vitals = syncVitals(p);
    p.isDead = false;
    p.isAscensionTribulation = false;
    p.tuLaKimThanActive = false;
    p.hp = vitals.maxHp;
    p.mp = vitals.maxMp;
    pushLog(`🌱 ${p.name} tụ linh tái sinh (Cấp ${vitals.level} - ${p.realmName}), hồi đầy HP & MP!`);
    broadcastState();
  });

  socket.on('adminBlessExp', (targetId) => {
    if (socket.id !== adminId) return;
    const target = players[targetId];
    if (!target) return;
    target.exp = (target.exp || 0) + 500;
    processTribulationProgress(target);
    const vitals = syncVitals(target);
    if (!target.isDead) {
      target.hp = vitals.maxHp;
      target.mp = vitals.maxMp;
    }
    triggerSkillBanner('Tiên Đạo', `✨ TIÊN ĐẠO BAN PHƯỚC — ${target.name.toUpperCase()} NHẬN 500 LINH KHÍ! ✨`);
    pushLog(`✨ Tiên đạo ban phước cho ${target.name}, nhận +500 linh khí!`);
    broadcastState();
  });

  socket.on('recoverMpWithExp', () => {
    const p = players[socket.id];
    if (!p || p.isDead) return;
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

  socket.on('activateTuLaKimThan', () => {
    const p = players[socket.id];
    if (!p || p.isDead) return;
    const vitals = syncVitals(p);
    const tech = getTechById('tu_la_kim_than');
    if (!tech) return;
    if (!p.learnedTechs.includes('tu_la_kim_than')) {
      pushLog(`🔒 ${p.name} chưa sở hữu công pháp Tu la kim thân.`);
      broadcastState();
      return;
    }
    if (p.tuLaKimThanUsed || p.tuLaKimThanActive) {
      pushLog(`⛔ **Tu la kim thân** của ${p.name} chỉ dùng được 1 lần duy nhất!`);
      broadcastState();
      return;
    }
    if (vitals.level < tech.minLevel) {
      pushLog(`⛔ ${p.name} cần đạt cấp ${tech.minLevel} mới vận được Tu la kim thân!`);
      broadcastState();
      return;
    }
    const cost = tech.mpCost || 45;
    if (p.mp < cost) {
      pushLog(`⚡ ${p.name} không đủ linh lực (cần ${cost} MP) để bật Tu la kim thân!`);
      broadcastState();
      return;
    }
    p.mp -= cost;
    p.tuLaKimThanActive = true;
    pushVisualEffect({
      kind: 'shield',
      targetPlayerId: p.id,
      label: '🛡️ TU LA KIM THÂN BẬT',
      durationMs: 2400
    });
    triggerSkillBanner(p.name, `🛡️ ${p.name.toUpperCase()} BẬT TU LA KIM THÂN (CHỈ DÙNG 1 LẦN, -${cost} MP)! 🛡️`);
    pushLog(`🛡️ ${p.name} tiêu hao ${cost} MP bật **Tu la kim thân** (chỉ có hiệu lực 1 lần)!`);
    broadcastState();
  });

  // Đồ sát người chơi khác -> bị thiên đạo phản phệ, trừ 1 cấp hiện có
  socket.on('castAttackTechnique', ({ techId, targetId }) => {
    const caster = players[socket.id];
    if (!caster || caster.isDead) return;
    const casterVitals = syncVitals(caster);
    const tech = getTechById(techId);
    if (!tech || tech.type !== 'ATTACK') return;

    if (!caster.learnedTechs.includes(tech.id)) {
      pushLog(`📜 ${caster.name} chưa học công pháp ${tech.name}.`);
      broadcastState();
      return;
    }
    if (casterVitals.level < tech.minLevel) {
      pushLog(`⛔ ${caster.name} cấp ${casterVitals.level} chưa đạt cấp ${tech.minLevel} để tung ${tech.name}!`);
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
      pushVisualEffect({
        kind: 'skill',
        effectKey: tech.effectKey || 'slash',
        casterPlayerId: caster.id,
        targetPlayerId: target.id,
        label: `💥 ${tech.name.toUpperCase()}`,
        durationMs: 2800
      });

      const dealt = damagePlayer(target, tech.damage, caster.name);

      // Khi đồ sát 1 người: bị thiên đạo phản phệ, trừ 1 cấp hiện có
      pushVisualEffect({
        kind: 'lightning',
        targetPlayerId: caster.id,
        label: '⚡ THIÊN ĐẠO PHẢN PHỆ (-1 CẤP)',
        durationMs: 3000
      });
      dropByLevels(caster, 1, `đồ sát ${target.name} bằng ${tech.name}`);
      const afterCasterLevel = getRealmIndexByExp(caster.exp || 0);
      pushLog(
        `⚡ ${caster.name} đồ sát ${target.name} bằng **${tech.name}** (gây ${dealt} HP) — bị **thiên đạo phản phệ trừ 1 cấp** (còn Cấp ${afterCasterLevel} - ${caster.realmName})!`
      );
    } else {
      pushVisualEffect({
        kind: 'skill',
        effectKey: tech.effectKey || 'slash',
        casterPlayerId: caster.id,
        targetPlayerId: null,
        label: `✨ ${tech.name.toUpperCase()}`,
        durationMs: 2600
      });
      pushLog(`💥 ${caster.name} vận công tung **${tech.name}** (-${tech.mpCost} MP, uy lực ${tech.damage}) chấn động tiên hồ!`);
    }
    broadcastState();
  });

  // Tính năng "Ta chịu hết nổi rồi" -> nút "Ta muốn giết ngươi" (PK sòng phẳng)
  socket.on('challengeKillRival', (rivalId) => {
    const challenger = players[socket.id];
    const rival = players[rivalId];
    if (!challenger || !rival || challenger.id === rival.id) return;
    if (challenger.isDead || rival.isDead) return;

    const challengerLevel = getRealmIndexByExp(challenger.exp || 0);
    const rivalLevel = getRealmIndexByExp(rival.exp || 0);
    const stolenCount = (challenger.stolenFromBy && challenger.stolenFromBy[rival.id]) || 0;

    // Chỉ cho PK khi người cấp thấp hơn bị cướp trên 5 con cá bởi người cao hơn
    if (challengerLevel >= rivalLevel || rivalLevel <= challengerLevel) {
      pushLog(`⛔ ${challenger.name} chỉ có thể dùng "Ta muốn giết ngươi" khi bản thân cấp thấp hơn và đối thủ cấp cao hơn!`);
      broadcastState();
      return;
    }
    if (stolenCount <= 5) {
      pushLog(`⛔ ${challenger.name} mới bị ${rival.name} cướp ${stolenCount} con cá — cần bị cướp **trên 5 con cá** mới được bật PK sòng phẳng!`);
      broadcastState();
      return;
    }

    // Bỏ toàn bộ giới hạn cấp công pháp, loại bỏ kim thân cả 2 bên, đánh nhau thuần PK
    challenger.tuLaKimThanActive = false;
    challenger.tuLaKimThanUsed = true;
    rival.tuLaKimThanActive = false;
    rival.tuLaKimThanUsed = true;

    const challengerCombatScore =
      challengerLevel * 18 +
      (challenger.hp || 0) * 0.25 +
      (challenger.mp || 0) * 0.2 +
      (challenger.learnedTechs?.length || 1) * 15 +
      Math.random() * 60;

    const rivalCombatScore =
      rivalLevel * 18 +
      (rival.hp || 0) * 0.25 +
      (rival.mp || 0) * 0.2 +
      (rival.learnedTechs?.length || 1) * 15 +
      Math.random() * 60;

    // Reset bộ đếm bị cướp của cặp này sau khi quyết chiến
    challenger.stolenFromBy[rival.id] = 0;

    pushVisualEffect({
      kind: 'skill',
      effectKey: 'dao',
      casterPlayerId: challenger.id,
      targetPlayerId: rival.id,
      label: '⚔️ TA MUỐN GIẾT NGƯƠI — THUẦN PK!',
      durationMs: 3400
    });

    if (challengerCombatScore >= rivalCombatScore) {
      dropByLevels(rival, 1, `thua trận thuần PK "Ta muốn giết ngươi" trước ${challenger.name}`);
      challenger.hp = Math.max(40, Math.floor(getMaxHp(challengerLevel) * 0.65));
      triggerSkillBanner(
        challenger.name,
        `⚔️ "${challenger.name.toUpperCase()} — TA MUỐN GIẾT NGƯƠI!" THẮNG THUẦN PK, ${rival.name.toUpperCase()} BỊ TRỪ 1 CẤP! ⚔️`,
        5200
      );
      pushLog(
        `⚔️ **TA MUỐN GIẾT NGƯƠI**: ${challenger.name} (Cấp ${challengerLevel}) đánh bại ${rival.name} (Cấp ${rivalLevel}) trong trận thuần PK (bỏ giới hạn cấp công pháp, loại bỏ kim thân) — ${rival.name} bị **trừ 1 cấp**!`
      );
    } else {
      dropByLevels(challenger, 1, `thua trận thuần PK "Ta muốn giết ngươi" trước ${rival.name}`);
      rival.hp = Math.max(40, Math.floor(getMaxHp(rivalLevel) * 0.65));
      triggerSkillBanner(
        rival.name,
        `⚔️ TRẬN PK "TA MUỐN GIẾT NGƯƠI" KẾT THÚC — ${challenger.name.toUpperCase()} THẤT BẠI BỊ TRỪ 1 CẤP! ⚔️`,
        5200
      );
      pushLog(
        `⚔️ **TA MUỐN GIẾT NGƯƠI**: ${challenger.name} (Cấp ${challengerLevel}) thất bại trước ${rival.name} (Cấp ${rivalLevel}) trong trận thuần PK — ${challenger.name} bị **trừ 1 cấp**!`
      );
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
    if (!p || p.isDead) return;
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
    if (!p || p.isDead) return;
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
    if (!p || p.isDead) return;
    const alreadyFishing = Object.values(pendingCatches).some(c => c.ownerId === p.id && !c.stolen);
    if (alreadyFishing) return;
    const fish = rollFishForPlayer(p);
    const droppedTech = maybeRollTechniqueDrop(p);
    const catchId = 'c_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    const now = Date.now();
    p.lastActionAt = now;

    pushVisualEffect({
      kind: 'fish_cast',
      targetPlayerId: p.id,
      icon: fish.icon,
      label: `${fish.icon} ${fish.name} LÊN BỜ!`,
      durationMs: 2400
    });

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

  // Cướp cá: không cướp khi cùng cấp, tốn nhiều MP hơn
  socket.on('stealCatch', (catchId) => {
    const thief = players[socket.id];
    const targetCatch = pendingCatches[catchId];
    if (!thief || thief.isDead || !targetCatch || targetCatch.stolen) return;
    if (targetCatch.ownerId === thief.id) return;
    if (Date.now() > targetCatch.expiresAt) return;

    const owner = players[targetCatch.ownerId];
    const thiefVitals = syncVitals(thief);
    const ownerLevel = owner ? getRealmIndexByExp(owner.exp || 0) : 0;

    // Không cướp cá khi cùng cấp hoặc cấp thấp hơn
    if (thiefVitals.level <= ownerLevel) {
      pushLog(`⛔ ${thief.name} (Cấp ${thiefVitals.level}) không thể cướp cá của ${targetCatch.ownerName} (Cấp ${ownerLevel}) — không cướp khi cùng cấp!`);
      broadcastState();
      return;
    }

    if (owner && consumeTuLaKimThanIfActive(owner, `cướp cá từ ${thief.name}`)) {
      broadcastState();
      return;
    }

    // Tốn nhiều MP hơn: cơ bản 40% maxMp, mỗi cấp hơn giảm 4% MP (tối thiểu 18% MP)
    const levelAdvantage = thiefVitals.level - ownerLevel;
    const mpLossPct = Math.max(18, 40 - (levelAdvantage - 1) * 4);
    const mpCost = Math.max(15, Math.floor(thiefVitals.maxMp * (mpLossPct / 100)));

    if (thief.mp < mpCost) {
      pushLog(`⚡ ${thief.name} không đủ linh lực (cần ${mpCost} MP / ${mpLossPct}% MP) để cướp cá!`);
      broadcastState();
      return;
    }

    const thiefPower = getPlayerPower(thief);
    if (thiefPower < targetCatch.ownerPower) {
      thief.mp = Math.max(0, thief.mp - mpCost);
      damagePlayer(thief, 35, targetCatch.ownerName);
      pushLog(`🛡️ ${thief.name} cướp cá của ${targetCatch.ownerName} thất bại (-${mpCost} MP / ${mpLossPct}%, -35 HP)!`);
      broadcastState();
      return;
    }

    thief.mp = Math.max(0, thief.mp - mpCost);
    targetCatch.stolen = true;
    delete pendingCatches[catchId];

    if (owner) {
      owner.stolenFromBy = owner.stolenFromBy || {};
      owner.stolenFromBy[thief.id] = (owner.stolenFromBy[thief.id] || 0) + 1;
    }

    // Người bị cướp KHÔNG mất HP
    awardFishToPlayer(thief, targetCatch.fish);
    pushVisualEffect({
      kind: 'skill',
      effectKey: 'slash',
      casterPlayerId: thief.id,
      targetPlayerId: owner ? owner.id : null,
      label: `⚔️ CƯỚP ${targetCatch.fish.icon} ${targetCatch.fish.name.toUpperCase()}!`,
      durationMs: 2600
    });
    triggerSkillBanner(thief.name, `⚔️ "${targetCatch.ownerName} ĐẠO HỮU, VẬT NÀY CÓ CƠ DUYÊN VỚI TA!" ⚔️`);
    pushLog(
      `⚔️ ${thief.name} (Cấp ${thiefVitals.level}) cướp thành công ${targetCatch.fish.icon} ${targetCatch.fish.name} từ ${targetCatch.ownerName} (Cấp ${ownerLevel}) — tốn ${mpCost} MP (${mpLossPct}%), ${targetCatch.ownerName} không mất HP!`
    );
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
  console.log(`Game Hồ Tiên Giới chạy tại cổng ${PORT}`);
});

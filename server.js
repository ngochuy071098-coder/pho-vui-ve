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
    const rarityBoost = idx >=

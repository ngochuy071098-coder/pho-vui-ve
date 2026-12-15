const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

const REALMS = [
  { level: 0, name: 'Phàm nhân nhập đạo', power: 1, expReq: 0 },
  { level: 1, name: 'Luyện khí', power: 2, expReq: 100 },
  { level: 2, name: 'Trúc cơ', power: 3, expReq: 250 },
  { level: 3, name: 'Kim đan', power: 4, expReq: 500 },
  { level: 4, name: 'Nguyên anh', power: 5, expReq: 850 },
  { level: 5, name: 'Độ kiếp', power: 6, expReq: 1350 },
  { level: 6, name: 'Hoá thần', power: 7, expReq: 2000 },
  { level: 7, name: 'Hợp thể', power: 8, expReq: 2900 },
  { level: 8, name: 'Đạo thừa', power: 9, expReq: 4100 },
  { level: 9, name: 'Địa tiên', power: 10, expReq: 5700 },
  { level: 10, name: 'Thái ất kim tiên', power: 11, expReq: 7800 },
  { level: 11, name: 'Đại la kim tiên', power: 12, expReq: 10500 },
  { level: 12, name: 'Thái cổ tiên', power: 13, expReq: 14000 },
  { level: 13, name: 'Chuẩn đế', power: 14, expReq: 18500 },
  { level: 14, name: 'Chuẩn thánh', power: 15, expReq: 24500 },
  { level: 15, name: 'Đạo tổ', power: 16, expReq: 32000 }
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
    color: '#cbd5e1',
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
    color: '#fb923c',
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
  { id: 0, name: 'Bậc 1 • Thanh Tuyền Thạch Đài', tierLabel: 'Thanh Tuyền', rateBonus: 0.01 },
  { id: 1, name: 'Bậc 2 • Hàn Ngọc Băng Đàm', tierLabel: 'Hàn Ngọc', rateBonus: 0.03 },
  { id: 2, name: 'Bậc 3 • Huyền Hải San Hô Đài', tierLabel: 'Huyền Hải', rateBonus: 0.05 },
  { id: 3, name: 'Bậc 4 • Vân Tiêu Kim Loan Đài', tierLabel: 'Kim Loan', rateBonus: 0.07 },
  { id: 4, name: 'Bậc 5 • Vạn Đạo Liên Hoa Tiên Tọa', tierLabel: 'Chí Tôn Tiên Tọa', rateBonus: 0.09 }
];

// Các gói trang phục xịn sò chi tiết có phụ kiện (phi kiếm, cánh, hào quang) & cộng chỉ số
const OUTFIT_PACKS = [
  {
    id: 'pack_basic',
    packName: 'Gói Nhập Môn Đạo Bào',
    rarity: 'Phàm Phẩm',
    price: 0,
    rateBonus: 0,
    powerBonus: 0,
    accessory: 'Đai ngọc thanh trúc & dải lụa cơ bản',
    maleId: 'm1',
    femaleId: 'f1'
  },
  {
    id: 'pack_sword_immortal',
    packName: 'Gói Tử Hà Kiếm Tiên (4 Phi Kiếm)',
    rarity: 'Linh Bảo',
    price: 1800,
    rateBonus: 0.04,
    powerBonus: 8,
    accessory: '4 thanh linh kiếm xoay sau lưng + dải lụa tử hà',
    maleId: 'm5',
    femaleId: 'f2'
  },
  {
    id: 'pack_asura_war',
    packName: 'Gói Huyết Chiến Tu La Giáp',
    rarity: 'Tiên Khí',
    price: 5500,
    rateBonus: 0.07,
    powerBonus: 18,
    accessory: 'Giáp vai chiến thần + huyền dực hắc ám + ấn ký Tu La',
    maleId: 'm2',
    femaleId: 'f5'
  },
  {
    id: 'pack_nine_heavens',
    packName: 'Gói Cửu Thiên Thần Đế / Phượng Hoàng',
    rarity: 'Thần Khí',
    price: 16000,
    rateBonus: 0.11,
    powerBonus: 32,
    accessory: 'Cánh thần quang 6 vũ + mũ miện đế vương + trận đồ chân',
    maleId: 'm6',
    femaleId: 'f6'
  },
  {
    id: 'pack_chaos_supreme',
    packName: 'Gói Hỗn Độn Chí Tôn Vạn Đạo',
    rarity: 'Chí Bảo',
    price: 45000,
    rateBonus: 0.16,
    powerBonus: 55,
    accessory: '6 thần kiếm hộ thể + vòng thái cực hỗn độn + quang trụ vàng',
    maleId: 'm4',
    femaleId: 'f4'
  }
];

const OUTFITS = {
  male: [
    { id: 'm1', packId: 'pack_basic', label: 'Thanh Vân Nhập Môn Bào' },
    { id: 'm2', packId: 'pack_asura_war', label: 'Huyết Chiến Thần Tướng Giáp' },
    { id: 'm3', packId: 'pack_basic', label: 'Thiên Dực Thanh Minh Tiên Y' },
    { id: 'm4', packId: 'pack_chaos_supreme', label: 'Hỗn Độn Chí Tôn Đạo Bào' },
    { id: 'm5', packId: 'pack_sword_immortal', label: 'Thái Sơ Kiếm Tôn Bào' },
    { id: 'm6', packId: 'pack_nine_heavens', label: 'Cửu Thiên Thần Đế Bào' }
  ],
  female: [
    { id: 'f1', packId: 'pack_basic', label: 'Thanh Ngọc Lưu Ly Sam' },
    { id: 'f2', packId: 'pack_sword_immortal', label: 'Tử Hà Kiếm Tiên Thường' },
    { id: 'f3', packId: 'pack_basic', label: 'Xích Lân Chiến Cơ Giáp' },
    { id: 'f4', packId: 'pack_chaos_supreme', label: 'Băng Phách Nghê Thường Vũ' },
    { id: 'f5', packId: 'pack_asura_war', label: 'Hắc Dực Ma Tôn Tiên Y' },
    { id: 'f6', packId: 'pack_nine_heavens', label: 'Vạn Đạo Tiên Hậu Phượng Bào' }
  ]
};

const TECHNIQUES = [
  {
    id: 'bat_cuc_bang',
    name: 'Bát cực Băng',
    type: 'ATTACK',
    effectKey: 'ice',
    minLevel: 0,
    mpCost: 18,
    damage: 45,
    dropChance: 5.0,
    bannerText: '❄️ BÁT CỰC BĂNG — VẠN LÝ HÀN SƯƠNG PHONG THIÊN! ❄️'
  },
  {
    id: 'binh_dia_chuong',
    name: 'Bình địa chưởng',
    type: 'ATTACK',
    effectKey: 'earth',
    minLevel: 2,
    mpCost: 42,
    damage: 110,
    dropChance: 3.2,
    bannerText: '🌋 BÌNH ĐỊA CHƯỞNG — CHẤN PHÁ ĐẠI ĐỊA! 🌋'
  },
  {
    id: 'tu_la_than_tram',
    name: 'Tu la thần trảm',
    type: 'ATTACK',
    effectKey: 'slash',
    minLevel: 4,
    mpCost: 75,
    damage: 210,
    dropChance: 2.2,
    bannerText: '⚔️ TU LA THẦN TRẢM — MỘT ĐAO PHÂN SINH TỬ! ⚔️'
  },
  {
    id: 'nhu_lai_than_chuong',
    name: 'Như lai thần chưởng',
    type: 'ATTACK',
    effectKey: 'buddha',
    minLevel: 6,
    mpCost: 120,
    damage: 360,
    dropChance: 1.5,
    bannerText: '🪷 NHƯ LAI THẦN CHƯỞNG — PHẬT QUANG PHỔ CHIẾU! 🪷'
  },
  {
    id: 'tich_diet_kiem_quyet',
    name: 'Tịch diệt kiếm quyết',
    type: 'ATTACK',
    effectKey: 'sword',
    minLevel: 8,
    mpCost: 185,
    damage: 620,
    dropChance: 0.9,
    bannerText: '⚡ TỊCH DIỆT KIẾM QUYẾT — VẠN KIẾM QUY TỊCH DIỆT! ⚡'
  },
  {
    id: 'thien_dao_than_chi',
    name: 'Thiên đạo thần chỉ',
    type: 'ATTACK',
    effectKey: 'dao',
    minLevel: 10,
    mpCost: 270,
    damage: 1050,
    dropChance: 0.5,
    bannerText: '🌌 THIÊN ĐẠO THẦN CHỈ — MỘT CHỈ HÁO THIÊN ĐẠO! 🌌'
  },
  {
    id: 'can_khon_dai_na_di',
    name: 'Càn khôn đại na di',
    type: 'ATTACK',
    effectKey: 'cosmos',
    minLevel: 0,
    mpCost: 90,
    damage: 320,
    dropChance: 0.35,
    bannerText: '🌀 CÀN KHÔN ĐẠI NA DI — ĐẢO LỘN CÀN KHÔN, NA DI VẠN PHÁP! 🌀'
  },
  {
    id: 'thien_hoa_tam_huyen_bien',
    name: 'Thiên hoả tam huyền biến',
    type: 'ATTACK',
    effectKey: 'fire',
    minLevel: 0,
    mpCost: 105,
    damage: 380,
    dropChance: 0.32,
    bannerText: '🔥 THIÊN HOẢ TAM HUYỀN BIẾN — TAM HUYỀN HỎA DIỄM THIÊU THIÊN! 🔥'
  },
  {
    id: 'xuan_thu_thien',
    name: 'Xuân thu thiền',
    type: 'ATTACK',
    effectKey: 'seasons',
    minLevel: 0,
    mpCost: 85,
    damage: 295,
    dropChance: 0.38,
    bannerText: '🍃 XUÂN THU THIỀN — XUÂN THU LUÂN CHUYỂN, TỊNH TÂM TRẢM VẠN VẬT! 🍃'
  },
  {
    id: 'dai_loi_bien',
    name: 'Đại lôi biến',
    type: 'ATTACK',
    effectKey: 'lightning',
    minLevel: 0,
    mpCost: 115,
    damage: 420,
    dropChance: 0.3,
    bannerText: '⚡ ĐẠI LÔI BIẾN — CỬU THIÊN LÔI ĐỘNG, VẠN LÔI QUY NHẤT! ⚡'
  },
  {
    id: 'tu_la_kim_than',
    name: 'Tu la kim thân',
    type: 'DEFENSE',
    effectKey: 'shield',
    oneTime: true,
    minLevel: 0,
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
const activeTribulations = {};
let worldLogs = [];
let skillEffectBanner = null;
let visualEffects = [];

function pushLog(text) {
  worldLogs.unshift({ id: Date.now() + '-' + Math.random().toString(36).slice(2, 6), text });
  if (worldLogs.length > 18) worldLogs.pop();
}

function addVisualEffect(fx) {
  visualEffects.push({
    id: 'fx_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    createdAt: Date.now(),
    durationMs: fx.durationMs || 2800,
    ...fx
  });
  if (visualEffects.length > 28) {
    visualEffects = visualEffects.slice(-28);
  }
}

function triggerSkillBanner(casterName, text, durationMs = 4600) {
  skillEffectBanner = {
    id: Date.now() + '-' + Math.random().toString(36).slice(2, 6),
    casterName,
    text,
    durationMs,
    createdAt: Date.now()
  };
}

function getRealmByLevel(level) {
  return REALMS.find(r => r.level === level) || REALMS[0];
}

function getMaxHp(level) {
  return 200 + level * 120;
}

function getMaxMp(level) {
  return 100 + level * 65;
}

function getOutfitPackById(packId) {
  return OUTFIT_PACKS.find(pk => pk.id === packId) || OUTFIT_PACKS[0];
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

// Kiểm tra xem tu sĩ đã tích đủ linh khí để bước lên Đài Phi Thăng độ kiếp chưa
function canAscendNow(p) {
  if (!p || p.isDead || p.isAscensionTribulation) return false;
  const curLevel = p.level ?? 0;
  if (curLevel >= REALMS.length - 1) return false;
  const nextRealm = REALMS[curLevel + 1];
  return (p.exp || 0) >= nextRealm.expReq;
}

function deductOneLevel(p, reasonText) {
  const curLevel = p.level ?? 0;
  const nextLevel = Math.max(0, curLevel - 1);
  p.level = nextLevel;
  p.exp = REALMS[nextLevel].expReq;
  p.realmName = getRealmByLevel(nextLevel).name;
  const maxHp = getMaxHp(nextLevel);
  const maxMp = getMaxMp(nextLevel);
  if (!p.isDead) {
    p.hp = Math.max(20, Math.min(p.hp ?? maxHp, maxHp));
    p.mp = Math.min(p.mp ?? maxMp, maxMp);
  }
  pushLog(`📉 ${p.name} bị trừ 1 cấp (xuống Cấp ${nextLevel} - ${p.realmName}) do ${reasonText}!`);
  return nextLevel;
}

function resetAllLevelsToZero(p, causeText = '') {
  p.level = 0;
  p.exp = 0;
  p.realmName = REALMS[0].name;
  p.hp = 0;
  p.mp = 0;
  p.isDead = true;
  p.isAscensionTribulation = false;
  p.tuLaKimThanActive = false;

  addVisualEffect({
    kind: 'lightning',
    effectKey: 'lightning',
    targetPlayerId: p.id,
    onAscensionPlatform: true,
    label: `☠️ ${p.name} THÂN TỬ ĐẠO TIÊU (VỀ CẤP 0)`,
    durationMs: 3200
  });

  const deathBannerText = `${p.name} đạo hữu không tranh nổi với thiên đạo, âu cũng là số — toàn bộ cấp độ reset về Cấp 0!`;
  triggerSkillBanner(p.name, deathBannerText, 5500);
  pushLog(`☠️ ${deathBannerText} (${causeText || 'HP về 0'}).`);
}

function syncVitals(p) {
  const level = Math.max(0, Math.min(REALMS.length - 1, p.level ?? 0));
  p.level = level;
  const maxHp = getMaxHp(level);
  const maxMp = getMaxMp(level);
  if (typeof p.hp !== 'number') p.hp = maxHp;
  if (typeof p.mp !== 'number') p.mp = maxMp;
  p.hp = Math.max(0, Math.min(maxHp, p.hp));
  p.mp = Math.max(0, Math.min(maxMp, p.mp));
  if (p.hp <= 0 && !p.isDead) {
    resetAllLevelsToZero(p, 'HP cạn kiệt');
  }
  const finalLevel = p.level ?? 0;
  const nextRealm = finalLevel < REALMS.length - 1 ? REALMS[finalLevel + 1] : null;
  return {
    level: finalLevel,
    maxHp: getMaxHp(finalLevel),
    maxMp: getMaxMp(finalLevel),
    nextLevelReq: nextRealm ? nextRealm.expReq : null,
    readyToAscend: canAscendNow(p)
  };
}

// Khởi động nghi thức Độ Kiếp trên Đài Phi Thăng (3.5 giây sấm sét giáng xuống để toàn server thấy)
function startAscensionTribulation(p) {
  if (!canAscendNow(p)) return false;
  const targetLevel = (p.level ?? 0) + 1;
  const targetRealm = getRealmByLevel(targetLevel);
  const now = Date.now();

  p.isAscensionTribulation = true;
  activeTribulations[p.id] = {
    playerId: p.id,
    playerName: p.name,
    fromLevel: p.level ?? 0,
    targetLevel,
    targetRealmName: targetRealm.name,
    startedAt: now,
    resolvesAt: now + 3500
  };

  addVisualEffect({
    kind: 'ascension_beam',
    effectKey: 'lightning',
    casterPlayerId: p.id,
    targetPlayerId: p.id,
    onAscensionPlatform: true,
    label: `⚡ ${p.name} BƯỚC LÊN ĐÀI PHI THĂNG ĐỘ KIẾP LÊN CẤP ${targetLevel}!`,
    durationMs: 3600
  });

  triggerSkillBanner(
    p.name,
    `⚡ ĐÀI PHI THĂNG KHỞI ĐỘNG — ${p.name.toUpperCase()} ĐANG ĐỘ LÔI KIẾP LÊN CẤP ${targetLevel} (${targetRealm.name.toUpperCase()})! ⚡`,
    4500
  );
  pushLog(`⚡ ${p.name} bước lên **Đài Phi Thăng** dẫn thiên lôi độ kiếp lên Cấp ${targetLevel} (${targetRealm.name})!`);
  return true;
}

// Kết quả Độ Kiếp trên Đài Phi Thăng: 40% thành công, 40% thất bại trừ 400 linh khí, 20% thân tử đạo tiêu
function resolveAscensionTribulation(trib) {
  const p = players[trib.playerId];
  delete activeTribulations[trib.playerId];
  if (!p) return;

  p.isAscensionTribulation = false;
  const targetRealm = getRealmByLevel(trib.targetLevel);
  const roll = Math.random() * 100;

  if (roll < 40) {
    p.level = trib.targetLevel;
    p.realmName = targetRealm.name;
    p.hp = getMaxHp(p.level);
    p.mp = getMaxMp(p.level);

    addVisualEffect({
      kind: 'ascension_success',
      effectKey: 'buddha',
      casterPlayerId: p.id,
      targetPlayerId: p.id,
      onAscensionPlatform: true,
      label: `🌟 PHI THĂNG THÀNH CÔNG: CẤP ${p.level} (${targetRealm.name})!`,
      durationMs: 3200
    });
    triggerSkillBanner(
      p.name,
      `🌟 PHI THĂNG THÀNH CÔNG (40%) — ${p.name.toUpperCase()} ĐỘT PHÁ CẤP ${p.level} (${targetRealm.name.toUpperCase()})! 🌟`,
      5000
    );
    pushLog(`🌟 ${p.name} vượt qua thiên lôi trên **Đài Phi Thăng** (40%), chính thức đột phá **Cấp ${p.level} - ${targetRealm.name}**!`);
  } else if (roll < 80) {
    p.exp = Math.max(REALMS[p.level ?? 0].expReq, (p.exp || 0) - 400);
    addVisualEffect({
      kind: 'lightning',
      effectKey: 'lightning',
      targetPlayerId: p.id,
      onAscensionPlatform: true,
      label: `🌩️ ĐỘ KIẾP THẤT BẠI (-400 LINH KHÍ)`,
      durationMs: 2800
    });
    triggerSkillBanner(
      p.name,
      `🌩️ ĐỘ KIẾP THẤT BẠI (40%) — ${p.name.toUpperCase()} BỊ LÔI PHẠT TRỪ 400 LINH KHÍ! 🌩️`,
      4800
    );
    pushLog(`🌩️ ${p.name} độ kiếp thất bại (40%) trên Đài Phi Thăng, bị lôi phạt trừ 400 linh khí (còn ${p.exp} linh khí)!`);
  } else {
    resetAllLevelsToZero(p, 'Độ kiếp trên Đài Phi Thăng thất bại 20% — thân tử đạo tiêu');
  }
}

function getPlayerPower(p) {
  const level = p.level ?? 0;
  const rodIdx = RODS.findIndex(r => r.id === p.rodId);
  const pack = getOutfitPackById(p.equippedPackId);
  return level * 12 + 10 + (rodIdx >= 0 ? rodIdx * 3 : 0) + (pack.powerBonus || 0);
}

function rollFishForPlayer(p) {
  const rod = getRodById(p.rodId);
  const dojo = getDojoBySpot(p.dojoSpot);
  const pack = getOutfitPackById(p.equippedPackId);
  const bonusRate = rod.rateBonus + dojo.rateBonus + (pack.rateBonus || 0);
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
  const pack = getOutfitPackById(p.equippedPackId);
  const luckScale = 1 + (rod.rateBonus + (pack.rateBonus || 0)) * 2 + dojo.rateBonus * 3;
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
  p.exp = (p.exp || 0) + fish.exp;
  p.fishCount = (p.fishCount || 0) + 1;
  p.lastCatch = fish;
  p.lastActionAt = Date.now();
  const vitals = syncVitals(p);
  if (!p.isDead) {
    p.mp = Math.min(vitals.maxMp, p.mp + 15);
  }
  if (vitals.readyToAscend) {
    const nextLvl = (p.level ?? 0) + 1;
    pushLog(`⚡ ${p.name} đã tích đủ linh khí! Hãy bấm **Độ Kiếp Phi Thăng** lên Cấp ${nextLvl} (${getRealmByLevel(nextLvl).name})!`);
  }
}

function damagePlayer(target, amount, attackerName, options = {}) {
  syncVitals(target);
  if (!options.ignoreKimThan && target.tuLaKimThanActive) {
    target.tuLaKimThanActive = false;
    target.tuLaKimThanUsed = true;
    addVisualEffect({
      kind: 'skill',
      effectKey: 'shield',
      targetPlayerId: target.id,
      label: `🛡️ ${target.name} KIM THÂN HÓA GIẢI!`,
      durationMs: 2200
    });
    pushLog(`🛡️ **Tu la kim thân** của ${target.name} hóa giải 1 đòn từ ${attackerName} (hết lượt bật)!`);
    return 0;
  }
  const actualDmg = Math.max(0, Math.floor(amount));
  target.hp = Math.max(0, (target.hp || 0) - actualDmg);
  if (target.hp <= 0) {
    resetAllLevelsToZero(target, `bị ${attackerName} đánh trọng thương`);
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

  const prevFxCount = visualEffects.length;
  visualEffects = visualEffects.filter(fx => now - fx.createdAt < (fx.durationMs || 2800));
  if (visualEffects.length !== prevFxCount) {
    changed = true;
  }

  for (const [pid, trib] of Object.entries(activeTribulations)) {
    if (now >= trib.resolvesAt) {
      resolveAscensionTribulation(trib);
      changed = true;
    }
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
        pushLog(`🧺 ${owner.name} (Cấp ${owner.level ?? 0} - ${owner.realmName}) bỏ giỏ thành công ${item.fish.icon} ${item.fish.name} (+${item.fish.price.toLocaleString('vi-VN')} xu, +${item.fish.exp} linh khí).`);
      }
      delete pendingCatches[catchId];
      changed = true;
    }
  }

  if (changed) {
    broadcastState();
  }
}, 400);

function getPublicState() {
  const now = Date.now();
  const activeCatches = Object.values(pendingCatches)
    .filter(c => !c.stolen && c.expiresAt > now)
    .map(c => ({
      ...c,
      secondsLeft: Math.max(0, Math.ceil((c.expiresAt - now) / 1000))
    }));

  const tribulationsList = Object.values(activeTribulations).map(t => ({
    ...t,
    secondsLeft: Math.max(0, Math.ceil((t.resolvesAt - now) / 1000))
  }));

  const enrichedPlayers = {};
  for (const [id, p] of Object.entries(players)) {
    const vitals = syncVitals(p);
    const realm = getRealmByLevel(vitals.level);
    enrichedPlayers[id] = {
      ...p,
      isAdmin: id === adminId,
      level: vitals.level,
      maxHp: vitals.maxHp,
      maxMp: vitals.maxMp,
      nextLevelReq: vitals.nextLevelReq,
      readyToAscend: vitals.readyToAscend,
      realmName: realm.name,
      realmPower: realm.power,
      powerScore: getPlayerPower(p)
    };
  }

  return {
    adminId,
    players: enrichedPlayers,
    activeCatches,
    activeTribulations: tribulationsList,
    skillEffectBanner,
    visualEffects,
    worldLogs,
    catalog: {
      realms: REALMS,
      rods: RODS,
      dojos: DOJO_SPOTS,
      outfits: OUTFITS,
      outfitPacks: OUTFIT_PACKS,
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
    const outfitObj = validOutfits.find(o => o.id === cleanOutfit) || validOutfits[0];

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
      equippedPackId: outfitObj.packId || 'pack_basic',
      ownedPacks: ['pack_basic'],
      hairColor: hairColor || '#1e293b',
      coins: 500,
      level: 0,
      exp: 0,
      hp: getMaxHp(0),
      mp: getMaxMp(0),
      isDead: false,
      isAscensionTribulation: false,
      tuLaKimThanActive: false,
      tuLaKimThanUsed: false,
      learnedTechs: ['bat_cuc_bang', 'tu_la_kim_than'],
      stolenFromBy: {},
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

  // Bấm nút Độ Kiếp Phi Thăng lên Đài Phi Thăng
  socket.on('triggerAscension', () => {
    const p = players[socket.id];
    if (!p || p.isDead) return;
    if (!canAscendNow(p)) {
      pushLog(`⚠️ ${p.name} chưa đủ linh khí để bước lên Đài Phi Thăng độ kiếp!`);
      broadcastState();
      return;
    }
    startAscensionTribulation(p);
    broadcastState();
  });

  // Mua hoặc mặc gói trang phục xịn sò
  socket.on('buyOrEquipPack', (packId) => {
    const p = players[socket.id];
    if (!p || p.isDead) return;
    const pack = OUTFIT_PACKS.find(pk => pk.id === packId);
    if (!pack) return;

    p.ownedPacks = p.ownedPacks || ['pack_basic'];
    if (!p.ownedPacks.includes(pack.id)) {
      if ((p.coins || 0) < pack.price) return;
      p.coins -= pack.price;
      p.ownedPacks.push(pack.id);
      pushLog(`👘 ${p.name} mở khóa **${pack.packName}** (${pack.rarity})!`);
    }

    p.equippedPackId = pack.id;
    p.outfitId = p.gender === 'female' ? pack.femaleId : pack.maleId;
    p.lastActionAt = Date.now();
    addVisualEffect({
      kind: 'ascension_success',
      effectKey: 'buddha',
      casterPlayerId: p.id,
      targetPlayerId: p.id,
      label: `👘 ${p.name} TRANG BỊ ${pack.packName.toUpperCase()}`,
      durationMs: 2200
    });
    broadcastState();
  });

  socket.on('revivePlayer', () => {
    const p = players[socket.id];
    if (!p || !p.isDead) return;
    p.level = 0;
    p.exp = 0;
    p.realmName = REALMS[0].name;
    p.isDead = false;
    p.hp = getMaxHp(0);
    p.mp = getMaxMp(0);
    pushLog(`🌱 ${p.name} tụ linh tái sinh ở Cấp 0 (${p.realmName}), hồi đầy HP & MP!`);
    broadcastState();
  });

  socket.on('adminBlessExp', (targetId) => {
    if (socket.id !== adminId) return;
    const target = players[targetId];
    if (!target) return;
    target.exp = (target.exp || 0) + 500;
    const vitals = syncVitals(target);
    if (!target.isDead) {
      target.hp = vitals.maxHp;
      target.mp = vitals.maxMp;
    }
    triggerSkillBanner('Tiên Đạo', `✨ TIÊN ĐẠO BAN PHƯỚC — ${target.name.toUpperCase()} NHẬN 500 LINH KHÍ! ✨`);
    pushLog(`✨ Tiên đạo ban phước cho ${target.name}, nhận +500 linh khí${vitals.readyToAscend ? ' (đã đủ linh khí để Độ Kiếp Phi Thăng!)' : ''}!`);
    broadcastState();
  });

  socket.on('recoverMpWithExp', () => {
    const p = players[socket.id];
    if (!p || p.isDead) return;
    const vitals = syncVitals(p);
    const missingMp = vitals.maxMp - p.mp;
    if (missingMp <= 0) return;
    const minExpFloor = REALMS[p.level ?? 0].expReq;
    const expCost = 40;
    if ((p.exp || 0) - expCost < minExpFloor) {
      pushLog(`⚠️ ${p.name} cần giữ tối thiểu ${minExpFloor} linh khí của cấp hiện tại (không đủ dư ${expCost} linh khí để hồi MP).`);
      broadcastState();
      return;
    }
    p.exp -= expCost;
    const restoreAmount = Math.min(missingMp, 60);
    p.mp = Math.min(vitals.maxMp, p.mp + restoreAmount);
    pushLog(`🔋 ${p.name} tiêu hao ${expCost} linh khí hồi phục +${restoreAmount} linh lực (MP: ${p.mp}/${vitals.maxMp}).`);
    broadcastState();
  });

  socket.on('activateTuLaKimThan', () => {
    const p = players[socket.id];
    if (!p || p.isDead) return;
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
    const cost = tech.mpCost || 45;
    if (p.mp < cost) {
      pushLog(`⚡ ${p.name} không đủ linh lực (cần ${cost} MP) để bật Tu la kim thân!`);
      broadcastState();
      return;
    }
    p.mp -= cost;
    p.tuLaKimThanActive = true;
    addVisualEffect({
      kind: 'skill',
      effectKey: 'shield',
      casterPlayerId: p.id,
      targetPlayerId: p.id,
      label: `🛡️ ${p.name} BẬT TU LA KIM THÂN`,
      durationMs: 2400
    });
    triggerSkillBanner(p.name, `🛡️ ${p.name.toUpperCase()} BẬT TU LA KIM THÂN (CHỈ DÙNG 1 LẦN, -${cost} MP)! 🛡️`);
    pushLog(`🛡️ ${p.name} tiêu hao ${cost} MP bật **Tu la kim thân** (chỉ có hiệu lực 1 lần)!`);
    broadcastState();
  });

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
      pushLog(`⛔ ${caster.name} Cấp ${casterVitals.level} chưa đạt Cấp ${tech.minLevel} để tung ${tech.name}!`);
      broadcastState();
      return;
    }
    if (caster.mp < tech.mpCost) {
      pushLog(`⚡ ${caster.name} không đủ linh lực (cần ${tech.mpCost} MP) để tung ${tech.name}!`);
      broadcastState();
      return;
    }

    caster.mp -= tech.mpCost;
    const target = targetId && players[targetId] && targetId !== caster.id ? players[targetId] : null;

    addVisualEffect({
      kind: 'skill',
      effectKey: tech.effectKey || 'slash',
      casterPlayerId: caster.id,
      targetPlayerId: target ? target.id : caster.id,
      label: `${tech.name} (-${tech.damage} HP)`,
      durationMs: 2600
    });
    triggerSkillBanner(caster.name, `${tech.bannerText} (${caster.name})`);

    if (target) {
      const dealt = damagePlayer(target, tech.damage, caster.name);
      const prevCasterLevel = caster.level ?? 0;
      const afterPenaltyLevel = deductOneLevel(caster, `đồ sát ${target.name} bằng ${tech.name}`);
      addVisualEffect({
        kind: 'lightning',
        effectKey: 'lightning',
        targetPlayerId: caster.id,
        label: `⚡ THIÊN ĐẠO PHẢN PHỆ (-1 CẤP: ${prevCasterLevel} → ${afterPenaltyLevel})`,
        durationMs: 2800
      });
      pushLog(
        `💥 ${caster.name} tung **${tech.name}** đánh ${target.name} gây ${dealt} sát thương — đồng thời đồ sát bị thiên đạo phản phệ trừ 1 cấp (Cấp ${prevCasterLevel} → Cấp ${afterPenaltyLevel})!`
      );
    } else {
      pushLog(`💥 ${caster.name} vận công tung **${tech.name}** (-${tech.mpCost} MP, uy lực ${tech.damage}) chấn động Hồ Tiên Giới!`);
    }
    broadcastState();
  });

  socket.on('challengeKillRival', (rivalId) => {
    const challenger = players[socket.id];
    const rival = players[rivalId];
    if (!challenger || !rival || challenger.id === rival.id) return;
    if (challenger.isDead || rival.isDead) return;

    const cLevel = challenger.level ?? 0;
    const rLevel = rival.level ?? 0;
    const stolenCount = (challenger.stolenFromBy && challenger.stolenFromBy[rival.id]) || 0;

    if (!(cLevel < rLevel && stolenCount >= 2)) {
      pushLog(`⛔ Chưa đủ điều kiện thách đấu "Ta muốn giết ngươi" với ${rival.name} (cần cấp thấp hơn và bị cướp từ 2 con cá trở lên).`);
      broadcastState();
      return;
    }

    challenger.tuLaKimThanActive = false;
    rival.tuLaKimThanActive = false;

    const cScore = getPlayerPower(challenger) + (challenger.hp || 0) * 0.25 + (challenger.mp || 0) * 0.15 + Math.random() * 45;
    const rScore = getPlayerPower(rival) + (rival.hp || 0) * 0.25 + (rival.mp || 0) * 0.15 + Math.random() * 45;

    const challengerWon = cScore >= rScore;
    const winner = challengerWon ? challenger : rival;
    const loser = challengerWon ? rival : challenger;

    challenger.mp = Math.max(0, Math.floor((challenger.mp || 0) * 0.5));
    rival.mp = Math.max(0, Math.floor((rival.mp || 0) * 0.5));
    challenger.stolenFromBy[rival.id] = 0;

    addVisualEffect({
      kind: 'skill',
      effectKey: 'sword',
      casterPlayerId: challenger.id,
      targetPlayerId: rival.id,
      label: `⚔️ TU TIÊN ĐÀI QUYẾT CHIẾN: ${winner.name} THẮNG!`,
      durationMs: 3200
    });

    const loserPrevLevel = loser.level ?? 0;
    const loserNewLevel = deductOneLevel(loser, `thua trận quyết chiến "Ta muốn giết ngươi" trước ${winner.name}`);

    triggerSkillBanner(
      winner.name,
      `⚔️ TU TIÊN ĐÀI — "${challenger.name.toUpperCase()}: TA MUỐN GIẾT NGƯƠI!" • ${winner.name.toUpperCase()} THẮNG, ${loser.name.toUpperCase()} -1 CẤP (${loserPrevLevel}→${loserNewLevel})! ⚔️`,
      5200
    );
    pushLog(
      `⚔️ Trên **Tu Tiên Đài**, ${challenger.name} hô "Ta muốn giết ngươi!" quyết đấu thuần PK với ${rival.name}. **${winner.name}** thắng; **${loser.name}** thua bị trừ 1 cấp (Cấp ${loserPrevLevel} → Cấp ${loserNewLevel})!`
    );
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
    if (validOutfits.some(o => o.id === outfitId)) {
      p.outfitId = outfitId;
      const found = validOutfits.find(o => o.id === outfitId);
      if (found?.packId && p.ownedPacks?.includes(found.packId)) {
        p.equippedPackId = found.packId;
      }
    } else {
      const curPack = getOutfitPackById(p.equippedPackId);
      p.outfitId = cleanGender === 'female' ? curPack.femaleId : curPack.maleId;
    }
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
    const dojo = DOJO_SPOTS.find(d => d.id === spotId);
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
      pushLog(`💥 ${p.name} đẩy ${currentHolder.name} giành lấy **${dojo.name}** (+${Math.round(dojo.rateBonus * 100)}% tỉ lệ)!`);
    } else {
      p.dojoSpot = dojo.id;
      p.lastActionAt = Date.now();
      pushLog(`🧘 ${p.name} ngồi vào **${dojo.name}** (+${Math.round(dojo.rateBonus * 100)}% tỉ lệ).`);
    }
    broadcastState();
  });

  socket.on('castLine', () => {
    const p = players[socket.id];
    if (!p || p.isDead) return;
    if (p.dojoSpot === null || p.dojoSpot === undefined) {
      p.dojoSpot = 0;
    }
    const alreadyFishing = Object.values(pendingCatches).some(c => c.ownerId === p.id && !c.stolen);
    if (alreadyFishing) return;

    const vitals = syncVitals(p);
    const currentDojo = getDojoBySpot(p.dojoSpot);
    const fish = rollFishForPlayer(p);
    const droppedTech = maybeRollTechniqueDrop(p);
    const catchId = 'c_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    const now = Date.now();
    p.lastActionAt = now;

    addVisualEffect({
      kind: 'catch',
      effectKey: 'seasons',
      casterPlayerId: p.id,
      targetPlayerId: p.id,
      label: `${fish.icon} ${fish.name} NHẢY LÊN!`,
      durationMs: 2400
    });

    pendingCatches[catchId] = {
      catchId,
      ownerId: p.id,
      ownerName: p.name,
      ownerLevel: vitals.level,
      ownerPower: getPlayerPower(p),
      dojoId: currentDojo.id,
      dojoName: currentDojo.name,
      fish,
      droppedTech,
      createdAt: now,
      expiresAt: now + 5000,
      stolen: false
    };

    if (droppedTech) {
      triggerSkillBanner(
        p.name,
        `📜 CƠ DUYÊN CÂU ĐƯỢC CÔNG PHÁP: ${droppedTech.name.toUpperCase()} (${droppedTech.minLevel === 0 ? 'KHÔNG CẦN CẤP' : 'CẤP ' + droppedTech.minLevel + '+'})! 📜`
      );
      pushLog(`📜 ${p.name} câu lên ${fish.icon} ${fish.name} tại ${currentDojo.name} kèm bí kíp **${droppedTech.name}**!`);
    } else {
      pushLog(`🎣 ${p.name} kéo lên ${fish.icon} ${fish.name} tại ${currentDojo.name} — 5 giây trước khi bỏ giỏ!`);
    }
    broadcastState();
  });

  socket.on('stealCatch', (catchId) => {
    const thief = players[socket.id];
    const targetCatch = pendingCatches[catchId];
    if (!thief || thief.isDead || !targetCatch || targetCatch.stolen) return;
    if (targetCatch.ownerId === thief.id) return;
    if (Date.now() > targetCatch.expiresAt) return;

    const owner = players[targetCatch.ownerId];
    if (!owner || owner.isDead) return;

    const thiefVitals = syncVitals(thief);
    const ownerVitals = syncVitals(owner);

    if (thiefVitals.level <= ownerVitals.level) {
      pushLog(
        `⛔ ${thief.name} (Cấp ${thiefVitals.level}) không thể cướp cá của ${owner.name} (Cấp ${ownerVitals.level}) vì cùng cấp hoặc thấp cấp hơn!`
      );
      broadcastState();
      return;
    }

    const levelDiff = thiefVitals.level - ownerVitals.level;
    const mpLossPct = Math.max(18, 40 - (levelDiff - 1) * 4);
    const mpCost = Math.max(15, Math.floor(thiefVitals.maxMp * (mpLossPct / 100)));

    if (thief.mp < mpCost) {
      pushLog(`⚡ ${thief.name} không đủ linh lực (cần ${mpCost} MP / ${mpLossPct}% MP) để cướp cá!`);
      broadcastState();
      return;
    }

    thief.mp = Math.max(0, thief.mp - mpCost);

    addVisualEffect({
      kind: 'skill',
      effectKey: 'cosmos',
      casterPlayerId: thief.id,
      targetPlayerId: owner.id,
      label: `🌀 CƯỚP ${targetCatch.fish.name} (-${mpCost} MP)`,
      durationMs: 2500
    });

    if (owner.tuLaKimThanActive) {
      owner.tuLaKimThanActive = false;
      owner.tuLaKimThanUsed = true;
      targetCatch.stolen = true;
      delete pendingCatches[catchId];
      awardFishToPlayer(owner, targetCatch.fish);
      triggerSkillBanner(
        owner.name,
        `🛡️ ${owner.name.toUpperCase()} BẬT TU LA KIM THÂN (1 LẦN) CHẶN ĐỨNG CÚ CƯỚP CỦA ${thief.name.toUpperCase()}! 🛡️`
      );
      pushLog(
        `🛡️ ${owner.name} kích hoạt **Tu la kim thân** (hết lượt bật) chống cú cướp của ${thief.name} (-${mpCost} MP) và giữ trọn ${targetCatch.fish.icon} ${targetCatch.fish.name}!`
      );
      broadcastState();
      return;
    }

    targetCatch.stolen = true;
    delete pendingCatches[catchId];
    owner.stolenFromBy = owner.stolenFromBy || {};
    owner.stolenFromBy[thief.id] = (owner.stolenFromBy[thief.id] || 0) + 1;

    awardFishToPlayer(thief, targetCatch.fish);
    triggerSkillBanner(
      thief.name,
      `⚔️ "${owner.name.toUpperCase()} ĐẠO HỮU, VẬT NÀY CÓ CƠ DUYÊN VỚI TA!" — CƯỚP THÀNH CÔNG (-${mpCost} MP)! ⚔️`
    );
    pushLog(
      `⚔️ ${thief.name} (Cấp ${thiefVitals.level}, -${mpCost} MP) cướp thành công ${targetCatch.fish.icon} ${targetCatch.fish.name} từ ${owner.name} (Cấp ${ownerVitals.level}, bị cướp lần ${owner.stolenFromBy[thief.id]}, không mất HP)!`
    );
    broadcastState();
  });

  socket.on('disconnect', () => {
    delete players[socket.id];
    delete activeTribulations[socket.id];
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

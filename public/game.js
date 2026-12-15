import { createImmortalPond3D } from './pond3d.js';

window.openAvatarModal = (...args) => openAvatarModal(...args);
window.enterWorld = (...args) => enterWorld(...args);
window.syncOutfitOptions = (...args) => syncOutfitOptions(...args);
window.updatePreviewAvatar = (...args) => updatePreviewAvatar(...args);
window.triggerAscension = (...args) => triggerAscension(...args);
window.buyOrEquipPack = (...args) => buyOrEquipPack(...args);
window.revivePlayer = (...args) => revivePlayer(...args);
window.adminBlessExp = (...args) => adminBlessExp(...args);
window.recoverMpWithExp = (...args) => recoverMpWithExp(...args);
window.activateTuLaKimThan = (...args) => activateTuLaKimThan(...args);
window.castAttackTechnique = (...args) => castAttackTechnique(...args);
window.challengeKillRival = (...args) => challengeKillRival(...args);
window.buyOrEquipRod = (...args) => buyOrEquipRod(...args);
window.claimDojoSpot = (...args) => claimDojoSpot(...args);
window.castLine = (...args) => castLine(...args);
window.stealCatch = (...args) => stealCatch(...args);
window.setTechFilter = (...args) => setTechFilter(...args);
window.updatePkButtonState = (...args) => updatePkButtonState(...args);
import { createImmortalPond3D } from './pond3d.js';
const socket = io();

const RARE_4_IDS = new Set([
  'can_khon_dai_na_di',
  'thien_hoa_tam_huyen_bien',
  'xuan_thu_thien',
  'dai_loi_bien'
]);

const OUTFITS_CLIENT = {
  male: [
    { id: 'm1', packId: 'pack_basic', label: 'Thanh Vân Nhập Môn Bào', color: '#0f766e', trim: '#99f6e4', cape: '#115e59', swords: 0, wings: false, halo: false },
    { id: 'm2', packId: 'pack_asura_war', label: 'Huyết Chiến Thần Tướng Giáp', color: '#1e293b', trim: '#f87171', cape: '#991b1b', swords: 2, wings: true, halo: false },
    { id: 'm3', packId: 'pack_basic', label: 'Thiên Dực Thanh Minh Tiên Y', color: '#1d4ed8', trim: '#bae6fd', cape: '#1e3a8a', swords: 0, wings: true, halo: false },
    { id: 'm4', packId: 'pack_chaos_supreme', label: 'Hỗn Độn Chí Tôn Đạo Bào', color: '#4c1d95', trim: '#fde047', cape: '#1e1b4b', swords: 6, wings: true, halo: true },
    { id: 'm5', packId: 'pack_sword_immortal', label: 'Thái Sơ Kiếm Tôn Bào', color: '#4338ca', trim: '#e0e7ff', cape: '#312e81', swords: 4, wings: false, halo: false },
    { id: 'm6', packId: 'pack_nine_heavens', label: 'Cửu Thiên Thần Đế Bào', color: '#b91c1c', trim: '#fef08a', cape: '#7f1d1d', swords: 4, wings: true, halo: true }
  ],
  female: [
    { id: 'f1', packId: 'pack_basic', label: 'Thanh Ngọc Lưu Ly Sam', color: '#f8fafc', trim: '#6ee7b7', cape: '#059669', swords: 0, wings: false, halo: false },
    { id: 'f2', packId: 'pack_sword_immortal', label: 'Tử Hà Kiếm Tiên Thường', color: '#7e22ce', trim: '#f3e8ff', cape: '#581c87', swords: 4, wings: false, halo: false },
    { id: 'f3', packId: 'pack_basic', label: 'Xích Lân Chiến Cơ Giáp', color: '#fef2f2', trim: '#f87171', cape: '#dc2626', swords: 0, wings: false, halo: false },
    { id: 'f4', packId: 'pack_chaos_supreme', label: 'Băng Phách Nghê Thường Vũ', color: '#0284c7', trim: '#fef08a', cape: '#0c4a6e', swords: 6, wings: true, halo: true },
    { id: 'f5', packId: 'pack_asura_war', label: 'Hắc Dực Ma Tôn Tiên Y', color: '#1e1b4b', trim: '#e879f9', cape: '#4c1d95', swords: 2, wings: true, halo: false },
    { id: 'f6', packId: 'pack_nine_heavens', label: 'Vạn Đạo Tiên Hậu Phượng Bào', color: '#be185d', trim: '#fde047', cape: '#831843', swords: 4, wings: true, halo: true }
  ]
};

const ROD_VISUALS = {
  thanh_truc: { main: '#4ade80', trim: '#bbf7d0', tip: '#86efac' },
  huyen_thiet: { main: '#cbd5e1', trim: '#64748b', tip: '#f8fafc' },
  long_cot: { main: '#fb923c', trim: '#fed7aa', tip: '#fbbf24' },
  cuu_thien: { main: '#38bdf8', trim: '#e0f2fe', tip: '#7dd3fc' },
  hon_don: { main: '#c084fc', trim: '#fae8ff', tip: '#f472b6' }
};

const SPOT_STYLES = [
  {
    cardClass: 'bg-slate-950/75 border-emerald-500/35',
    badgeClass: 'bg-emerald-500/20 text-emerald-300',
    platformFill: '#1e293b',
    platformStroke: '#34d399',
    waterTint: 'rgba(16, 185, 129, 0.28)',
    fxName: '🌿 Bọt ngọc & lá trôi'
  },
  {
    cardClass: 'bg-slate-950/80 border-cyan-500/45',
    badgeClass: 'bg-cyan-500/20 text-cyan-300',
    platformFill: '#0f172a',
    platformStroke: '#22d3ee',
    waterTint: 'rgba(34, 211, 238, 0.32)',
    fxName: '❄️ Tinh thể sương băng'
  },
  {
    cardClass: 'bg-indigo-950/55 border-indigo-400/50',
    badgeClass: 'bg-indigo-500/25 text-indigo-200',
    platformFill: '#1e1b4b',
    platformStroke: '#818cf8',
    waterTint: 'rgba(129, 140, 248, 0.36)',
    fxName: '🔮 Vòng linh huyền hải'
  },
  {
    cardClass: 'bg-amber-950/35 border-amber-400/60 shadow-lg shadow-amber-900/20',
    badgeClass: 'bg-amber-400/20 text-amber-200',
    platformFill: '#451a03',
    platformStroke: '#fbbf24',
    waterTint: 'rgba(251, 191, 36, 0.38)',
    fxName: '✨ Vân khí kim loan'
  },
  {
    cardClass: 'bg-gradient-to-b from-purple-950/80 via-fuchsia-950/55 to-amber-950/45 border-2 border-amber-300 shadow-xl shadow-fuchsia-600/25',
    badgeClass: 'bg-gradient-to-r from-amber-400/30 to-fuchsia-400/30 text-amber-200 border border-amber-300/50',
    platformFill: '#4c1d95',
    platformStroke: '#f5d0fe',
    waterTint: 'rgba(232, 121, 249, 0.44)',
    fxName: '🪷 Liên hoa & hào quang tiên tọa'
  }
];

const CANVAS_SPOT_COORDS = [
  { x: 0.14, y: 0.78 },
  { x: 0.25, y: 0.56 },
  { x: 0.50, y: 0.84 },
  { x: 0.75, y: 0.56 },
  { x: 0.86, y: 0.78 }
];

let myId = null;
let latestState = null;
let hasEntered = false;
let lastBannerId = null;
let techFilter = 'all';

const pondParticles = Array.from({ length: 42 }, (_, i) => ({
  x: Math.random(),
  y: Math.random(),
  r: 1.5 + (i % 3) * 1.1,
  vx: (Math.random() - 0.5) * 0.0003,
  vy: -0.00018 - Math.random() * 0.00024,
  alpha: 0.35 + Math.random() * 0.65
}));

const swimmingFishes = Array.from({ length: 14 }, (_, i) => ({
  x: 0.16 + (i * 0.06) % 0.68,
  y: 0.54 + (i % 4) * 0.075,
  dir: i % 2 === 0 ? 1 : -1,
  speed: 0.00045 + (i % 4) * 0.00014,
  phase: i * 1.15,
  color: i % 3 === 0 ? '#fde047' : (i % 3 === 1 ? '#67e8f9' : '#f472b6')
}));

const ASSET_PACKS = {
  outfits: {
    basePath: '/assets/outfits/',
    // Khai báo sẵn đường dẫn file ảnh thật (.png / .webp) cho từng đạo bào / tiên y
    items: {
      m1: { card: 'm1_card.png', sprite: 'm1_sprite.png', aura: '#2dd4bf', motif: 'bamboo' },
      m2: { card: 'm2_card.png', sprite: 'm2_sprite.png', aura: '#f87171', motif: 'blade' },
      m3: { card: 'm3_card.png', sprite: 'm3_sprite.png', aura: '#38bdf8', motif: 'wing' },
      m4: { card: 'm4_card.png', sprite: 'm4_sprite.png', aura: '#facc15', motif: 'chaos' },
      m5: { card: 'm5_card.png', sprite: 'm5_sprite.png', aura: '#818cf8', motif: 'sword4' },
      m6: { card: 'm6_card.png', sprite: 'm6_sprite.png', aura: '#fb7185', motif: 'emperor' },
      f1: { card: 'f1_card.png', sprite: 'f1_sprite.png', aura: '#34d399', motif: 'jade' },
      f2: { card: 'f2_card.png', sprite: 'f2_sprite.png', aura: '#c084fc', motif: 'sword4' },
      f3: { card: 'f3_card.png', sprite: 'f3_sprite.png', aura: '#f43f5e', motif: 'flame' },
      f4: { card: 'f4_card.png', sprite: 'f4_sprite.png', aura: '#67e8f9', motif: 'ice' },
      f5: { card: 'f5_card.png', sprite: 'f5_sprite.png', aura: '#e879f9', motif: 'demon' },
      f6: { card: 'f6_card.png', sprite: 'f6_sprite.png', aura: '#fde047', motif: 'phoenix' }
    }
  },
  ascension: {
    basePath: '/assets/ascension/',
    files: {
      platformBg: 'platform_bg.png',
      baguaArray: 'bagua_array.png',
      tribulationClouds: 'tribulation_clouds.png',
      lightPillar: 'light_pillar.png',
      thunderBolt: 'thunder_bolt.png'
    }
  }
};

const loadedImages = {};
const proceduralCanvasCache = {};

function loadAssetImage(key, url) {
  const img = new Image();
  img.onload = () => {
    loadedImages[key] = { img, ready: true };
  };
  img.onerror = () => {
    loadedImages[key] = { img: null, ready: false, failed: true };
  };
  img.src = url;
}

function preloadGameAssetPacks() {
  for (const [outfitId, cfg] of Object.entries(ASSET_PACKS.outfits.items)) {
    loadAssetImage(`outfit_card_${outfitId}`, `${ASSET_PACKS.outfits.basePath}${cfg.card}`);
    loadAssetImage(`outfit_sprite_${outfitId}`, `${ASSET_PACKS.outfits.basePath}${cfg.sprite}`);
  }
  for (const [key, fileName] of Object.entries(ASSET_PACKS.ascension.files)) {
    loadAssetImage(`ascension_${key}`, `${ASSET_PACKS.ascension.basePath}${fileName}`);
  }
}

// Sinh Trận Đồ Bát Quái 2.5D trên offscreen canvas để quay mượt và không nhàm chán
function getProceduralBaguaCanvas() {
  if (proceduralCanvasCache.bagua) return proceduralCanvasCache.bagua;
  const c = document.createElement('canvas');
  c.width = 220;
  c.height = 120;
  const g = c.getContext('2d');
  g.save();
  g.translate(110, 60);
  g.scale(1, 0.52);

  g.strokeStyle = 'rgba(250, 204, 21, 0.85)';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(0, 0, 86, 0, Math.PI * 2);
  g.stroke();

  g.strokeStyle = 'rgba(56, 189, 248, 0.75)';
  g.lineWidth = 2;
  g.beginPath();
  g.arc(0, 0, 64, 0, Math.PI * 2);
  g.stroke();

  // 8 quẻ / tia bát quái
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    g.save();
    g.rotate(ang);
    g.strokeStyle = i % 2 === 0 ? '#fde047' : '#f472b6';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(66, 0);
    g.lineTo(84, 0);
    g.stroke();
    g.restore();
  }

  // Biểu tượng âm dương thu nhỏ ở tâm
  g.fillStyle = '#fef08a';
  g.beginPath();
  g.arc(0, 0, 22, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#1e1b4b';
  g.beginPath();
  g.arc(0, 0, 22, 0, Math.PI);
  g.fill();
  g.restore();

  proceduralCanvasCache.bagua = c;
  return c;
}

preloadGameAssetPacks();

function fmt(n) {
  return Number(n || 0).toLocaleString('vi-VN');
}

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getOutfitObj(gender, outfitId) {
  const list = OUTFITS_CLIENT[gender === 'female' ? 'female' : 'male'];
  return list.find(o => o.id === outfitId) || list[0];
}

function setTechFilter(mode) {
  techFilter = mode;
  const map = {
    all: 'filterAllBtn',
    rare4: 'filterRare4Btn',
    learned: 'filterLearnedBtn'
  };
  for (const [k, id] of Object.entries(map)) {
    const el = document.getElementById(id);
    if (!el) continue;
    el.className = k === mode
      ? 'px-2.5 py-1 rounded-lg bg-rose-600 text-white transition'
      : 'px-2.5 py-1 rounded-lg text-slate-300 hover:text-white transition';
  }
  if (latestState) renderAll(latestState);
}

// Vẽ SVG / ảnh nhân vật 2.5D chi tiết: cánh thần quang, phi kiếm hộ thể sau lưng, đạo bào đa lớp
function renderDetailedCultivatorSvg(gender, outfitId, hairColor, size = 68, rodId = null, spotId = 0) {
  const outfit = getOutfitObj(gender, outfitId);
  const outfitAsset = ASSET_PACKS.outfits.items[outfitId];
  const cardImgState = loadedImages[`outfit_card_${outfitId}`];
  const spriteImgState = loadedImages[`outfit_sprite_${outfitId}`];
  const chosenImg = (spriteImgState?.ready && spriteImgState.img)
    ? spriteImgState.img
    : ((cardImgState?.ready && cardImgState.img) ? cardImgState.img : null);

  if (chosenImg) {
    return `
      <div class="relative inline-flex items-center justify-center shrink-0" style="width:${size}px;height:${size}px;">
        <img src="${chosenImg.src}" alt="${escapeHtml(outfit.label)}"
          class="w-full h-full object-cover rounded-2xl border-2 shadow-md"
          style="border-color:${escapeHtml(outfitAsset?.aura || outfit.trim)}" />
        <span class="absolute -bottom-1 right-0 px-1.5 py-0.2 rounded bg-slate-950/90 text-[9px] font-black text-amber-300 border border-amber-400/40">
          ${escapeHtml(outfit.label.split(' ')[0])}
        </span>
      </div>
    `;
  }

  const rod = rodId ? (ROD_VISUALS[rodId] || ROD_VISUALS.thanh_truc) : null;
  const spotStyle = SPOT_STYLES[spotId] || SPOT_STYLES[0];
  const hc = escapeHtml(hairColor || '#1e293b');
  const isFemale = gender === 'female';

  const swordFanSvg = outfit.swords > 0
    ? Array.from({ length: outfit.swords }, (_, idx) => {
        const ang = -52 + (idx * 104) / Math.max(1, outfit.swords - 1);
        return `<g transform="translate(32 42) rotate(${ang})">
          <rect x="-1.5" y="-26" width="3" height="22" rx="1" fill="#e0f2fe" stroke="${outfit.trim}" stroke-width="0.7"/>
          <rect x="-4" y="-6" width="8" height="2.2" fill="#fbbf24"/>
        </g>`;
      }).join('')
    : '';

  const wingsSvg = outfit.wings
    ? `<g opacity="0.9">
        <path d="M26 42 Q6 24 14 14 Q24 22 28 38 Z" fill="${outfit.trim}" stroke="#fef08a" stroke-width="1"/>
        <path d="M38 42 Q58 24 50 14 Q40 22 36 38 Z" fill="${outfit.trim}" stroke="#fef08a" stroke-width="1"/>
      </g>`
    : '';

  const haloSvg = outfit.halo
    ? `<circle cx="32" cy="34" r="24" fill="none" stroke="#fde047" stroke-width="1.3" stroke-dasharray="4 3" opacity="0.8"/>`
    : '';

  return `
    <svg width="${size}" height="${size}" viewBox="0 0 80 80" class="shrink-0 overflow-visible">
      ${rod ? `<ellipse cx="34" cy="64" rx="24" ry="7" fill="${spotStyle.platformFill}" stroke="${spotStyle.platformStroke}" stroke-width="1.8"/>` : ''}
      ${haloSvg}
      ${wingsSvg}
      ${swordFanSvg}
      <path d="M16 62 L24 40 L40 40 L48 62 Z" fill="${outfit.cape}" opacity="0.92"/>
      <path d="M19 62 Q32 39 45 62 Z" fill="${outfit.color}" stroke="${outfit.trim}" stroke-width="1.8"/>
      <line x1="25" y1="49" x2="39" y2="49" stroke="#fde047" stroke-width="2.4"/>
      <circle cx="32" cy="49" r="2.2" fill="#38bdf8"/>
      <circle cx="32" cy="27" r="9.5" fill="#fde68a"/>
      ${isFemale
        ? `<path d="M22 26 C22 13, 42 13, 42 26 L45 42 L19 42 Z" fill="${hc}"/><circle cx="32" cy="15" r="3" fill="#fde047"/>`
        : `<path d="M22 25 C22 13, 42 13, 42 25 C40 19, 24 19, 22 25 Z" fill="${hc}"/><rect x="29" y="12" width="6" height="4" rx="1" fill="#fde047"/>`
      }
      <circle cx="29" cy="27" r="1.4" fill="#0f172a"/>
      <circle cx="35" cy="27" r="1.4" fill="#0f172a"/>
      ${rod ? `
        <line x1="36" y1="45" x2="72" y2="16" stroke="${rod.main}" stroke-width="3" stroke-linecap="round"/>
        <circle cx="72" cy="16" r="3.4" fill="${rod.tip}"/>
        <line x1="72" y1="16" x2="72" y2="68" stroke="#f8fafc" stroke-width="1.2" stroke-dasharray="3 2"/>
      ` : ''}
    </svg>
  `;
}

function getTierCardStyle(tier) {
  if (tier === 'jackpot') return 'bg-gradient-to-br from-amber-500/30 to-rose-600/30 border-amber-400 shadow-amber-500/30';
  if (tier === 'mythic') return 'bg-purple-950/60 border-purple-400/70';
  if (tier === 'rare') return 'bg-cyan-950/50 border-cyan-400/50';
  return 'bg-slate-900/90 border-slate-700';
}

function syncOutfitOptions(selectedId) {
  const gender = document.getElementById('genderSelect').value;
  const sel = document.getElementById('outfitSelect');
  const list = OUTFITS_CLIENT[gender] || OUTFITS_CLIENT.male;
  sel.innerHTML = list.map(o => `<option value="${escapeHtml(o.id)}">${escapeHtml(o.label)}</option>`).join('');
  if (selectedId && list.some(o => o.id === selectedId)) {
    sel.value = selectedId;
  }
  updatePreviewAvatar();
}

function updatePreviewAvatar() {
  const gender = document.getElementById('genderSelect').value;
  const outfitId = document.getElementById('outfitSelect').value;
  const hairColor = document.getElementById('hairColorInput').value;
  document.getElementById('previewAvatarBox').innerHTML = renderDetailedCultivatorSvg(gender, outfitId, hairColor, 76);
}

function openAvatarModal() {
  const me = latestState?.players?.[myId];
  if (me) {
    document.getElementById('nameInput').value = me.name;
    document.getElementById('genderSelect').value = me.gender || 'male';
    document.getElementById('hairColorInput').value = me.hairColor || '#1e293b';
    syncOutfitOptions(me.outfitId);
  }
  document.getElementById('avatarModal').classList.remove('hidden');
}

function enterWorld() {
  const name = document.getElementById('nameInput').value.trim() || 'Tu Sĩ';
  const gender = document.getElementById('genderSelect').value;
  const outfitId = document.getElementById('outfitSelect').value;
  const hairColor = document.getElementById('hairColorInput').value;
  if (!hasEntered) {
    socket.emit('enterWorld', { name, gender, outfitId, hairColor });
    hasEntered = true;
  } else {
    socket.emit('updateAvatar', { name, gender, outfitId, hairColor });
  }
  document.getElementById('avatarModal').classList.add('hidden');
}

socket.on('entered', ({ id }) => {
  myId = id;
});

function triggerAscension() { socket.emit('triggerAscension'); }
function buyOrEquipPack(packId) { socket.emit('buyOrEquipPack', packId); }
function revivePlayer() { socket.emit('revivePlayer'); }
function adminBlessExp() {
  const targetId = document.getElementById('blessTargetSelect')?.value;
  if (targetId) socket.emit('adminBlessExp', targetId);
}
function recoverMpWithExp() { socket.emit('recoverMpWithExp'); }
function activateTuLaKimThan() { socket.emit('activateTuLaKimThan'); }
function castAttackTechnique(techId) {
  const targetId = document.getElementById('attackTargetSelect')?.value || null;
  socket.emit('castAttackTechnique', { techId, targetId });
}
function challengeKillRival() {
  const rivalId = document.getElementById('pkTargetSelect')?.value;
  if (rivalId) socket.emit('challengeKillRival', rivalId);
}
function buyOrEquipRod(rodId) { socket.emit('buyOrEquipRod', rodId); }
function claimDojoSpot(spotId) { socket.emit('claimDojoSpot', spotId); }
function castLine() { socket.emit('castLine'); }
function stealCatch(catchId) { socket.emit('stealCatch', catchId); }

function getEffectColor(effectKey) {
  const colors = {
    ice: '#38bdf8',
    earth: '#d97706',
    slash: '#fb7185',
    buddha: '#fbbf24',
    sword: '#a855f7',
    dao: '#e879f9',
    cosmos: '#2dd4bf',
    fire: '#f97316',
    seasons: '#4ade80',
    lightning: '#facc15',
    shield: '#c084fc'
  };
  return colors[effectKey] || '#38bdf8';
}

function getEffectBadge(effectKey) {
  const map = {
    ice: '❄️ HÀN BĂNG PHONG THIÊN',
    earth: '🌋 ĐỊA CHẤN BÌNH ĐỊA',
    slash: '⚔️ TU LA ĐAO QUANG',
    buddha: '🪷 PHẬT QUANG CHƯỞNG ẢNH',
    sword: '⚡ VẠN KIẾM TỊCH DIỆT',
    dao: '🌌 THIÊN ĐẠO THẦN CHỈ',
    cosmos: '🌀 CÀN KHÔN ĐẠI NA DI',
    fire: '🔥 TAM HUYỀN HOẢ DIỄM',
    seasons: '🍃 XUÂN THU THIỀN CẢNH',
    lightning: '⚡ ĐẠI LÔI BIẾN THIÊN LÔI',
    shield: '🛡️ TU LA KIM THÂN'
  };
  return map[effectKey] || '✨ LINH KHÍ BÙNG NỔ';
}

// Vẽ nhân vật 2.5D trực tiếp trên Canvas (ưu tiên sprite ảnh nếu có, fallback vẽ tay có cánh/phi kiếm/hào quang)
function drawCultivator25D(ctx, p, x, y, t, scale = 1, onPlatform = false) {
  const outfit = getOutfitObj(p.gender, p.outfitId);
  const spriteImgEntry = loadedImages[`outfit_sprite_${p.outfitId}`];
  const cardImgEntry = loadedImages[`outfit_card_${p.outfitId}`];
  const imgObj = (spriteImgEntry?.ready && spriteImgEntry.img)
    ? spriteImgEntry.img
    : ((cardImgEntry?.ready && cardImgEntry.img) ? cardImgEntry.img : null);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (outfit.halo || onPlatform || p.readyToAscend) {
    ctx.strokeStyle = onPlatform ? '#facc15' : '#fde047';
    ctx.lineWidth = onPlatform ? 2.5 : 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 14, 24 + Math.sin(t * 4) * 3, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (imgObj) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, -10, 22, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(imgObj, -22, -32, 44, 44);
    ctx.restore();
    ctx.strokeStyle = outfit.trim || '#fde047';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -10, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (outfit.wings) {
    const flap = Math.sin(t * 5) * 4;
    ctx.fillStyle = outfit.trim;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.moveTo(-4, -8);
    ctx.quadraticCurveTo(-28, -26 + flap, -20, -2);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(4, -8);
    ctx.quadraticCurveTo(28, -26 + flap, 20, -2);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  if (outfit.swords > 0) {
    for (let i = 0; i < outfit.swords; i++) {
      const ang = -1.1 + (i * 2.2) / Math.max(1, outfit.swords - 1) + Math.sin(t * 3 + i) * 0.08;
      ctx.save();
      ctx.translate(0, -10);
      ctx.rotate(ang);
      ctx.fillStyle = '#e0f2fe';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1;
      ctx.fillRect(-2, -30, 4, 24);
      ctx.strokeRect(-2, -30, 4, 24);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-5, -8, 10, 2.5);
      ctx.restore();
    }
  }

  ctx.fillStyle = outfit.cape;
  ctx.beginPath();
  ctx.moveTo(-14, 13);
  ctx.lineTo(-7, -11);
  ctx.lineTo(7, -11);
  ctx.lineTo(14, 13);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = outfit.color;
  ctx.strokeStyle = outfit.trim;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-11, 13);
  ctx.lineTo(0, -12);
  ctx.lineTo(11, 13);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.arc(0, -20, 8.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = p.hairColor || '#1e293b';
  ctx.beginPath();
  ctx.arc(0, -22, 8.8, Math.PI, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#facc15';
  ctx.fillRect(-3.5, -31, 7, 3.5);

  ctx.restore();
}

function drawSpotEnvironmentEffect(ctx, spotIdx, sx, sy, t) {
  ctx.save();
  if (spotIdx === 0) {
    for (let k = 0; k < 4; k++) {
      const ang = t * 1.8 + k * 1.57;
      ctx.fillStyle = 'rgba(52, 211, 153, 0.55)';
      ctx.beginPath();
      ctx.arc(sx + Math.cos(ang) * 28, sy + 18 + Math.sin(ang) * 9, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (spotIdx === 1) {
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.65)';
    ctx.lineWidth = 1.4;
    const rad = 18 + ((t * 14) % 18);
    ctx.beginPath();
    ctx.ellipse(sx, sy + 18, rad * 1.3, rad * 0.45, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (spotIdx === 2) {
    ctx.strokeStyle = 'rgba(129, 140, 248, 0.7)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(sx, sy - 10, 24 + Math.sin(t * 3) * 3, 0, Math.PI * 2);
    ctx.stroke();
  } else if (spotIdx === 3) {
    ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
    ctx.beginPath();
    ctx.ellipse(sx, sy - 6, 36 + Math.sin(t * 2.5) * 4, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (spotIdx === 4) {
    for (let p = 0; p < 6; p++) {
      const ang = t * 1.3 + (p * Math.PI) / 3;
      const px = sx + Math.cos(ang) * 34;
      const py = sy + 14 + Math.sin(ang) * 11;
      ctx.fillStyle = 'rgba(244, 114, 182, 0.72)';
      ctx.beginPath();
      ctx.ellipse(px, py, 6, 3, ang, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawTechniqueVisual(ctx, fx, progress, startPt, endPt, centerX, centerY) {
  const alpha = 1 - progress;
  const col = getEffectColor(fx.effectKey);
  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);

  if (fx.kind === 'ascension_beam' || fx.kind === 'ascension_success') {
    const bx = fx.onAscensionPlatform ? centerX : endPt.x;
    const by = fx.onAscensionPlatform ? centerY - 22 : endPt.y;

    const pillarImgEntry = loadedImages['ascension_lightPillar'];
    if (pillarImgEntry?.ready && pillarImgEntry.img) {
      ctx.drawImage(pillarImgEntry.img, bx - 42, 0, 84, by + 16);
    } else {
      const beamGrad = ctx.createLinearGradient(bx, 0, bx, by + 20);
      beamGrad.addColorStop(0, 'rgba(254, 240, 138, 0.1)');
      beamGrad.addColorStop(0.5, 'rgba(250, 204, 21, 0.55)');
      beamGrad.addColorStop(1, 'rgba(254, 249, 195, 0.9)');
      ctx.fillStyle = beamGrad;
      ctx.fillRect(bx - 28, 0, 56, by + 16);
    }

    const boltImgEntry = loadedImages['ascension_thunderBolt'];
    if (boltImgEntry?.ready && boltImgEntry.img) {
      ctx.drawImage(boltImgEntry.img, bx - 36, 0, 72, by + 10);
    } else {
      for (let b = -1; b <= 1; b++) {
        ctx.strokeStyle = b === 0 ? '#fef08a' : '#38bdf8';
        ctx.lineWidth = b === 0 ? 4.5 : 2.5;
        ctx.beginPath();
        ctx.moveTo(bx + b * 24, 0);
        ctx.lineTo(bx + b * 8, by * 0.36);
        ctx.lineTo(bx - b * 14, by * 0.64);
        ctx.lineTo(bx + b * 4, by);
        ctx.stroke();
      }
    }
  } else if (fx.kind === 'lightning') {
    const lx = fx.onAscensionPlatform ? centerX : (fx.targetPlayerId ? endPt.x : centerX);
    const ly = fx.onAscensionPlatform ? centerY - 22 : (fx.targetPlayerId ? endPt.y - 10 : centerY - 10);
    const boltImgEntry = loadedImages['ascension_thunderBolt'];
    if (boltImgEntry?.ready && boltImgEntry.img) {
      ctx.drawImage(boltImgEntry.img, lx - 30, 4, 60, ly);
    } else {
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(lx - 22, 8);
      ctx.lineTo(lx + 10, ly * 0.35);
      ctx.lineTo(lx - 14, ly * 0.58);
      ctx.lineTo(lx + 6, ly * 0.78);
      ctx.lineTo(lx, ly);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
    ctx.beginPath();
    ctx.arc(lx, ly, 14 + progress * 42, 0, Math.PI * 2);
    ctx.fill();
  } else if (fx.kind === 'skill') {
    ctx.strokeStyle = col;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(startPt.x, startPt.y - 10);
    ctx.lineTo(endPt.x, endPt.y - 10);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(endPt.x, endPt.y - 10, 12 + progress * 38, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (fx.label) {
    const bx = fx.onAscensionPlatform ? centerX : (fx.targetPlayerId ? endPt.x : centerX);
    const by = Math.max(26, (fx.onAscensionPlatform ? centerY - 30 : (fx.targetPlayerId ? endPt.y : centerY)) - 54 - progress * 12);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.fillRect(bx - 125, by - 13, 250, 22);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(bx - 125, by - 13, 250, 22);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 10.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(fx.label, bx, by + 2);
  }

  ctx.restore();
}

function drawImmortalPondFrame(nowMs) {
  const canvas = document.getElementById('immortalPondCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const t = nowMs * 0.001;

  const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.34);
  skyGrad.addColorStop(0, '#0f172a');
  skyGrad.addColorStop(0.55, '#1e3a8a');
  skyGrad.addColorStop(1, '#38bdf8');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h * 0.34);

  const floatY = Math.sin(t * 1.6) * 5;
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.moveTo(75, 62 + floatY);
  ctx.lineTo(185, 62 + floatY);
  ctx.lineTo(135, 112 + floatY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#15803d';
  ctx.fillRect(72, 54 + floatY, 116, 10);

  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.moveTo(w - 195, 68 - floatY);
  ctx.lineTo(w - 75, 68 - floatY);
  ctx.lineTo(w - 130, 120 - floatY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#15803d';
  ctx.fillRect(w - 198, 60 - floatY, 126, 10);

  const hallW = 340;
  const hallX = w * 0.5 - hallW * 0.5;
  ctx.fillStyle = '#451a03';
  ctx.fillRect(hallX + 20, 46, hallW - 40, 66);
  ctx.fillStyle = '#065f46';
  ctx.beginPath();
  ctx.moveTo(hallX - 16, 52);
  ctx.quadraticCurveTo(w * 0.5, 22, hallX + hallW + 16, 52);
  ctx.lineTo(hallX + hallW - 8, 62);
  ctx.lineTo(hallX + 8, 62);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#78350f';
  ctx.fillRect(w * 0.5 - 48, 34, 96, 18);
  ctx.strokeStyle = '#facc15';
  ctx.strokeRect(w * 0.5 - 48, 34, 96, 18);
  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('VẠN ĐẠO TIÊN TÔNG', w * 0.5, 46);

  ctx.fillStyle = '#475569';
  ctx.fillRect(0, h * 0.30, w, 16);

  const waterGrad = ctx.createLinearGradient(0, h * 0.34, 0, h);
  waterGrad.addColorStop(0, '#0ea5e9');
  waterGrad.addColorStop(0.45, '#0369a1');
  waterGrad.addColorStop(1, '#082f49');
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, h * 0.34, w, h * 0.66);

  const centerX = w * 0.5;
  const centerY = h * 0.54;

  ctx.save();
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.ellipse(centerX, h * 0.66, w * 0.43, h * 0.28, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 4. ĐÀI PHI THĂNG TRUNG TÂM HỒ (Hỗ trợ ảnh /assets/ascension/* + trận đồ xoay + mây lôi kiếp)
  const tribulations = latestState?.activeTribulations || [];
  const hasTribulation = tribulations.length > 0;
  const shakeX = hasTribulation ? Math.sin(t * 38) * 3.5 : 0;
  const shakeY = hasTribulation ? Math.cos(t * 31) * 2.5 : 0;

  ctx.save();
  ctx.translate(centerX + shakeX, centerY + shakeY);

  const platformImgEntry = loadedImages['ascension_platformBg'];
  if (platformImgEntry?.ready && platformImgEntry.img) {
    ctx.drawImage(platformImgEntry.img, -96, -38, 192, 76);
  } else {
    ctx.fillStyle = '#1e1b4b';
    ctx.strokeStyle = hasTribulation ? '#facc15' : '#38bdf8';
    ctx.lineWidth = hasTribulation ? 4 : 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 84, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Lớp Trận Đồ Bát Quái (ưu tiên ảnh baguaArray.png, fallback offscreen canvas xoay)
  const baguaImgEntry = loadedImages['ascension_baguaArray'];
  ctx.save();
  ctx.rotate(t * (hasTribulation ? 2.4 : 0.55));
  if (baguaImgEntry?.ready && baguaImgEntry.img) {
    ctx.globalAlpha = hasTribulation ? 0.95 : 0.7;
    ctx.drawImage(baguaImgEntry.img, -74, -26, 148, 52);
  } else {
    ctx.globalAlpha = hasTribulation ? 0.9 : 0.65;
    ctx.drawImage(getProceduralBaguaCanvas(), -88, -48, 176, 96);
  }
  ctx.restore();

  // Mây lôi kiếp cuộn phía trên khi có người độ kiếp
  if (hasTribulation) {
    const cloudImgEntry = loadedImages['ascension_tribulationClouds'];
    if (cloudImgEntry?.ready && cloudImgEntry.img) {
      ctx.drawImage(cloudImgEntry.img, -120, -135 + Math.sin(t * 5) * 4, 240, 62);
    } else {
      ctx.fillStyle = 'rgba(30, 27, 75, 0.85)';
      for (let m = -2; m <= 2; m++) {
        ctx.beginPath();
        ctx.arc(m * 32 + Math.sin(t * 4 + m) * 4, -112, 22 + (Math.abs(m) % 2) * 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-72, -124, 144, 22);
    }
  }

  ctx.fillStyle = hasTribulation ? '#fef08a' : '#bae6fd';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(hasTribulation ? '⚡ ĐÀI PHI THĂNG ĐANG ĐỘ KIẾP ⚡' : '🏛️ ĐÀI PHI THĂNG', 0, 44);
  ctx.restore();
  ctx.restore();

  for (const sf of swimmingFishes) {
    sf.x += sf.dir * sf.speed;
    if (sf.x > 0.86) sf.dir = -1;
    if (sf.x < 0.14) sf.dir = 1;
    const fx = sf.x * w;
    const fy = sf.y * h + Math.sin(t * 3 + sf.phase) * 5;

    ctx.save();
    ctx.translate(fx, fy);
    ctx.scale(sf.dir, 1);
    ctx.fillStyle = sf.color;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-9, 0);
    ctx.lineTo(-15, -5);
    ctx.lineTo(-15, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  for (const pt of pondParticles) {
    pt.x += pt.vx;
    pt.y += pt.vy;
    if (pt.y < 0.08) { pt.y = 0.92; pt.x = Math.random(); }
    if (pt.x < 0) pt.x = 1;
    if (pt.x > 1) pt.x = 0;
    ctx.save();
    ctx.globalAlpha = pt.alpha * (0.65 + 0.35 * Math.sin(t * 3 + pt.x * 10));
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(pt.x * w, pt.y * h, pt.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const playersMap = latestState?.players || {};
  const playerList = Object.values(playersMap);
  const activeCatches = latestState?.activeCatches || [];
  const spotScreenCoords = {};

  CANVAS_SPOT_COORDS.forEach((coord, idx) => {
    const sx = coord.x * w;
    const sy = coord.y * h + Math.sin(t * 2 + idx) * 2;
    spotScreenCoords[idx] = { x: sx, y: sy };

    const style = SPOT_STYLES[idx] || SPOT_STYLES[0];
    ctx.save();
    ctx.fillStyle = style.platformFill;
    ctx.strokeStyle = style.platformStroke;
    ctx.lineWidth = idx === 4 ? 3 : 2;
    ctx.beginPath();
    ctx.ellipse(sx, sy + 18, 42 + idx * 3.5, 13 + idx * 1.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    drawSpotEnvironmentEffect(ctx, idx, sx, sy, t);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Bậc ${idx + 1}`, sx, sy + 36);
    ctx.restore();
  });

  for (const p of playerList) {
    const isAscending = Boolean(p.isAscensionTribulation);
    const sc = isAscending
      ? { x: centerX, y: centerY - 12 + Math.sin(t * 8) * 3 }
      : (spotScreenCoords[p.dojoSpot ?? 0] || spotScreenCoords[0]);
    const rod = ROD_VISUALS[p.rodId] || ROD_VISUALS.thanh_truc;
    const isCatchingNow = activeCatches.some(c => c.ownerId === p.id);

    drawCultivator25D(ctx, p, sc.x, sc.y, t, isAscending ? 1.2 : 1.0, isAscending);

    if (!isAscending) {
      const bob = Math.sin(t * (isCatchingNow ? 9 : 3.2) + p.dojoSpot) * (isCatchingNow ? 0.18 : 0.08);
      const tipX = sc.x + Math.cos(-0.6 + bob) * 44;
      const tipY = sc.y - 10 + Math.sin(-0.6 + bob) * 44;
      ctx.save();
      ctx.strokeStyle = rod.main;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(sc.x + 6, sc.y - 6);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();

      const floatX = tipX + 6;
      const floatY = isCatchingNow ? sc.y - 10 : sc.y + 22;
      ctx.setLineDash([3, 2]);
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(tipX, tipY);
      ctx.quadraticCurveTo(tipX + 12, (tipY + floatY) * 0.5, floatX, floatY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = isCatchingNow ? '#facc15' : '#f43f5e';
      ctx.beginPath();
      ctx.arc(floatX, floatY, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.fillStyle = isAscending ? '#fde047' : '#ffffff';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      isAscending ? `⚡ ${p.name} (ĐANG ĐỘ KIẾP)` : `${p.name} (Cấp ${p.level ?? 0})`,
      sc.x,
      sc.y - 38
    );
    ctx.restore();
  }

  const effects = latestState?.visualEffects || [];
  for (const fx of effects) {
    const progress = Math.min(1, (nowMs - (fx.createdAt || nowMs)) / Math.max(400, fx.durationMs || 2800));
    const caster = fx.casterPlayerId ? playersMap[fx.casterPlayerId] : null;
    const target = fx.targetPlayerId ? playersMap[fx.targetPlayerId] : null;
    const startPt = caster ? (spotScreenCoords[caster.dojoSpot ?? 0] || { x: centerX, y: centerY }) : { x: centerX, y: centerY };
    const endPt = target ? (spotScreenCoords[target.dojoSpot ?? 0] || { x: centerX, y: centerY }) : { x: centerX, y: centerY };
    drawTechniqueVisual(ctx, fx, progress, startPt, endPt, centerX, centerY);
  }

  requestAnimationFrame(drawImmortalPondFrame);
}

function updatePkButtonState() {
  const playersMap = latestState?.players || {};
  const me = myId ? playersMap[myId] : null;
  const rivalId = document.getElementById('pkTargetSelect')?.value;
  const rival = rivalId ? playersMap[rivalId] : null;
  const btn = document.getElementById('killRivalBtn');
  const infoEl = document.getElementById('pkEligibilityText');

  if (!me || !rival) {
    btn.disabled = true;
    infoEl.textContent = 'Mở khi cấp thấp hơn bị đối thủ cấp cao hơn cướp từ 2 con cá trở lên. Bỏ giới hạn cấp công pháp & loại bỏ kim thân; người thua bị trừ 1 cấp.';
    return;
  }

  const stolenCount = (me.stolenFromBy && me.stolenFromBy[rival.id]) || 0;
  const isLowerLevel = (me.level ?? 0) < (rival.level ?? 0);
  const eligible = Boolean(!me.isDead && !rival.isDead && isLowerLevel && stolenCount >= 2);

  btn.disabled = !eligible;
  infoEl.innerHTML = `Đã bị <b>${escapeHtml(rival.name)}</b> (Cấp ${rival.level}) cướp: <b class="${stolenCount >= 2 ? 'text-emerald-300' : 'text-amber-300'}">${stolenCount}/2+ cá</b> • Cấp của bạn: <b>Cấp ${me.level}</b> ${isLowerLevel ? '(Thấp hơn — hợp lệ)' : '(Cần cấp thấp hơn)'}`;
}

function renderSkillBanner(banner) {
  const overlay = document.getElementById('skillBannerOverlay');
  const box = document.getElementById('skillBannerBox');
  if (!banner) {
    overlay.classList.add('hidden');
    lastBannerId = null;
    return;
  }
  overlay.classList.remove('hidden');
  box.textContent = banner.text;
  if (banner.id !== lastBannerId) {
    lastBannerId = banner.id;
    box.classList.remove('anim-skill-banner');
    void box.offsetWidth;
    box.classList.add('anim-skill-banner');
  }
}

function renderAll(state) {
  latestState = state;
  const playersMap = state.players || {};
  const playerList = Object.values(playersMap);
  const me = myId ? playersMap[myId] : null;
  const catalog = state.catalog || {};
  const realms = catalog.realms || [];
  const rods = catalog.rods || [];
  const dojos = catalog.dojos || [];
  const outfitPacks = catalog.outfitPacks || [];
  const techniques = catalog.techniques || [];
  const fishList = catalog.fishList || [];
  const activeCatches = state.activeCatches || [];
  const activeTribulations = state.activeTribulations || [];

  renderSkillBanner(state.skillEffectBanner);

  const headerAscendBtn = document.getElementById('headerAscendBtn');
  const stageAscendBtn = document.getElementById('stageAscendBtn');
  if (me && me.readyToAscend && !me.isAscensionTribulation) {
    const nextLvl = (me.level ?? 0) + 1;
    headerAscendBtn.classList.remove('hidden');
    stageAscendBtn.classList.remove('hidden');
    headerAscendBtn.textContent = `⚡ ĐỘ KIẾP PHI THĂNG LÊN CẤP ${nextLvl}!`;
    stageAscendBtn.textContent = `⚡ LÊN ĐÀI PHI THĂNG ĐỘ KIẾP (CẤP ${nextLvl})`;
  } else {
    headerAscendBtn.classList.add('hidden');
    stageAscendBtn.classList.add('hidden');
  }

  const catchFeed = document.getElementById('pondCatchFeed');
  if (catchFeed) {
    const tribBadges = activeTribulations.map(tr =>
      `<div class="px-3 py-1 rounded-xl bg-amber-950/90 border border-amber-400 text-amber-200 text-[11px] font-black shadow-lg">⚡ ${escapeHtml(tr.playerName)} đang độ kiếp lên Cấp ${tr.targetLevel} (${tr.secondsLeft}s)...</div>`
    );
    const recentCatchLogs = (state.worldLogs || [])
      .filter(l => l.text.includes('câu lên') || l.text.includes('bỏ giỏ') || l.text.includes('Đài Phi Thăng'))
      .slice(0, 1)
      .map(l => `<div class="px-3 py-1 rounded-xl bg-slate-950/85 border border-cyan-400/40 text-cyan-100 text-[11px] font-bold shadow">${escapeHtml(l.text)}</div>`);
    catchFeed.innerHTML = [...tribBadges, ...recentCatchLogs].join('');
  }

  const pondOverlay = document.getElementById('pondCatchesOverlay');
  if (pondOverlay) {
    pondOverlay.innerHTML = activeCatches.map(c => {
      const canStealHere = me && !me.isDead && c.ownerId !== me.id && (me.level ?? 0) > (playersMap[c.ownerId]?.level ?? 0);
      return `
        <button ${canStealHere ? `onclick="stealCatch('${escapeHtml(c.catchId)}')"` : 'disabled'}
          class="anim-fish-fly pointer-events-auto flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-slate-950/90 border-2 ${
            c.fish.tier === 'jackpot' ? 'border-amber-400' : 'border-cyan-300'
          } text-xs font-black shadow-xl ${canStealHere ? 'hover:scale-105 cursor-pointer' : 'cursor-default'}">
          <span class="text-lg">${escapeHtml(c.fish.icon)}</span>
          <span class="text-amber-300">${escapeHtml(c.fish.name)}</span>
          <span class="text-rose-300">${c.secondsLeft}s</span>
        </button>
      `;
    }).join('');
  }

  const tribEl = document.getElementById('tribulationStatusText');
  if (tribEl) {
    if (activeTribulations.length > 0) {
      tribEl.innerHTML = `<span class="text-amber-300 font-black">⚡ ${activeTribulations.map(t => `${escapeHtml(t.playerName)} đang độ kiếp lên Cấp ${t.targetLevel} (${t.secondsLeft}s)`).join(', ')} — thiên lôi giáng xuống Đài Phi Thăng!</span>`;
    } else if (me?.readyToAscend) {
      tribEl.innerHTML = `<span class="text-amber-300 font-black">🌟 Bạn đã tích đủ linh khí! Hãy bấm nút ĐỘ KIẾP PHI THĂNG để bước lên Đài Phi Thăng vượt thiên lôi!</span>`;
    } else {
      tribEl.textContent = 'Đủ linh khí hãy bấm Độ Kiếp Phi Thăng lên Đài Phi Thăng: 40% thành công, 40% thất bại trừ 400 linh khí, 20% thân tử đạo tiêu';
    }
  }

  const deathModal = document.getElementById('deathModal');
  if (me && (me.isDead || (me.hp || 0) <= 0)) {
    const deathMsgEl = document.getElementById('deathModalMessage');
    if (deathMsgEl) {
      deathMsgEl.textContent = `${me.name} đạo hữu không tranh nổi với thiên đạo, âu cũng là số`;
    }
    deathModal.classList.remove('hidden');
  } else {
    deathModal.classList.add('hidden');
  }

  if (me) {
    const outfitObj = getOutfitObj(me.gender, me.outfitId);
    document.getElementById('headerAvatarBox').innerHTML = renderDetailedCultivatorSvg(me.gender, me.outfitId, me.hairColor, 52);
    document.getElementById('myNameText').textContent = `${me.name} • ${outfitObj.label}`;
    document.getElementById('myLevelBadge').textContent = `Cấp ${me.level ?? 0}`;
    document.getElementById('myRealmBadge').textContent = me.realmName;
    document.getElementById('myPowerBadge').textContent = `Chiến lực: ${me.powerScore}`;
    document.getElementById('myExpText').textContent = fmt(me.exp);
    document.getElementById('myNextReqText').textContent = me.nextLevelReq ? fmt(me.nextLevelReq) : 'Tối đa';
    document.getElementById('myFishCountText').textContent = fmt(me.fishCount);
    document.getElementById('myCoinsText').textContent = `${fmt(me.coins)} xu`;
    const hpPct = Math.max(0, Math.min(100, Math.round(((me.hp || 0) / Math.max(1, me.maxHp || 200)) * 100)));
    const mpPct = Math.max(0, Math.min(100, Math.round(((me.mp || 0) / Math.max(1, me.maxMp || 100)) * 100)));
    document.getElementById('myHpText').textContent = `${fmt(me.hp)} / ${fmt(me.maxHp)}`;
    document.getElementById('myMpText').textContent = `${fmt(me.mp)} / ${fmt(me.maxMp)}`;
    document.getElementById('myHpBar').style.width = `${hpPct}%`;
    document.getElementById('myMpBar').style.width = `${mpPct}%`;
  }

  document.getElementById('outfitPacksGrid').innerHTML = outfitPacks.map(pk => {
    const owned = me?.ownedPacks?.includes(pk.id);
    const equipped = me?.equippedPackId === pk.id;
    const canAfford = me && (me.coins || 0) >= pk.price;
    const previewOutfitId = me?.gender === 'female' ? pk.femaleId : pk.maleId;
    return `
      <div class="bg-slate-950/85 border ${equipped ? 'border-amber-400 shadow-lg shadow-amber-500/20' : 'border-slate-800'} rounded-2xl p-3 flex flex-col justify-between space-y-2">
        <div class="space-y-1.5">
          <div class="flex items-center justify-between gap-1">
            <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-black text-[10px]">${escapeHtml(pk.rarity)}</span>
            <span class="font-black text-cyan-300 text-[10px]">+${Math.round((pk.rateBonus || 0) * 100)}% cá • +${pk.powerBonus || 0} lực</span>
          </div>
          <div class="flex justify-center py-1">
            ${renderDetailedCultivatorSvg(me?.gender || 'male', previewOutfitId, me?.hairColor || '#1e293b', 64)}
          </div>
          <div class="font-black text-white text-xs text-center">${escapeHtml(pk.packName)}</div>
          <p class="text-[10px] text-slate-400 text-center leading-snug">${escapeHtml(pk.accessory)}</p>
        </div>
        <button onclick="buyOrEquipPack('${escapeHtml(pk.id)}')" ${!me || me.isDead || equipped || (!owned && !canAfford) ? 'disabled' : ''}
          class="w-full py-1.5 rounded-xl font-black text-[11px] bg-gradient-to-r from-amber-400 to-yellow-300 hover:brightness-105 text-slate-950 shadow active:scale-95 transition disabled:opacity-40">
          ${equipped ? '✓ Đang mặc gói này' : (owned ? '👘 Mặc gói này' : (canAfford ? `🛒 Mua (${fmt(pk.price)} xu)` : `Cần ${fmt(pk.price)} xu`))}
        </button>
      </div>
    `;
  }).join('');

  const castBtn = document.getElementById('castBtn');
  if (castBtn) {
    const alreadyFishing = me ? activeCatches.some(c => c.ownerId === me.id) : false;
    castBtn.disabled = Boolean(!me || me.isDead || me.isAscensionTribulation || alreadyFishing);
  }

  const adminPanel = document.getElementById('adminPanel');
  const blessSelect = document.getElementById('blessTargetSelect');
  if (me && me.isAdmin) {
    adminPanel.classList.remove('hidden');
    const prevBless = blessSelect.value;
    blessSelect.innerHTML = playerList
      .map(p => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)} (Cấp ${p.level} • ${fmt(p.exp)} linh khí)</option>`)
      .join('');
    if (prevBless && playersMap[prevBless]) blessSelect.value = prevBless;
  } else {
    adminPanel.classList.add('hidden');
  }

  const attackSelect = document.getElementById('attackTargetSelect');
  const pkSelect = document.getElementById('pkTargetSelect');
  const prevTarget = attackSelect.value;
  const prevPkTarget = pkSelect.value;
  const otherPlayers = playerList.filter(p => p.id !== myId);

  attackSelect.innerHTML = otherPlayers.length > 0
    ? otherPlayers.map(p => `<option value="${escapeHtml(p.id)}">Mục tiêu: ${escapeHtml(p.name)} (Cấp ${p.level} • HP ${fmt(p.hp)})</option>`).join('')
    : '<option value="">Tụ lực xung quanh</option>';
  if (prevTarget && otherPlayers.some(p => p.id === prevTarget)) attackSelect.value = prevTarget;

  pkSelect.innerHTML = otherPlayers.length > 0
    ? otherPlayers.map(p => {
        const stolenCnt = (me?.stolenFromBy && me.stolenFromBy[p.id]) || 0;
        return `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)} (Cấp ${p.level} • Bị cướp: ${stolenCnt})</option>`;
      }).join('')
    : '<option value="">Chưa có đối thủ</option>';
  if (prevPkTarget && otherPlayers.some(p => p.id === prevPkTarget)) pkSelect.value = prevPkTarget;
  updatePkButtonState();

  const shieldBtn = document.getElementById('tuLaShieldBtn');
  if (!me) {
    shieldBtn.disabled = true;
  } else if (me.tuLaKimThanActive) {
    shieldBtn.textContent = '🛡️ Tu la kim thân: ĐANG BẬT (1 LẦN)';
    shieldBtn.disabled = true;
    shieldBtn.className = 'px-3.5 py-1.5 rounded-xl bg-amber-400 text-slate-950 font-black text-xs shadow opacity-80';
  } else if (me.tuLaKimThanUsed) {
    shieldBtn.textContent = '🛡️ Tu la kim thân: ĐÃ DÙNG (HẾT LƯỢT)';
    shieldBtn.disabled = true;
    shieldBtn.className = 'px-3.5 py-1.5 rounded-xl bg-slate-800 text-slate-400 font-black text-xs border border-slate-700 opacity-60';
  } else {
    shieldBtn.textContent = '🛡️ Bật Tu la kim thân (1 lần • -45 MP)';
    shieldBtn.disabled = false;
    shieldBtn.className = 'px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:brightness-110 text-white font-black text-xs shadow active:scale-95 transition';
  }

  const attackTechs = techniques.filter(t => t.type === 'ATTACK').filter(t => {
    if (techFilter === 'rare4') return RARE_4_IDS.has(t.id);
    if (techFilter === 'learned') return Boolean(me?.learnedTechs?.includes(t.id));
    return true;
  });
  const defenseTechs = techFilter === 'all' ? techniques.filter(t => t.type === 'DEFENSE') : [];

  document.getElementById('techniquesGrid').innerHTML = [
    ...attackTechs.map(t => {
      const learned = me?.learnedTechs?.includes(t.id);
      const enoughLevel = (me?.level ?? 0) >= t.minLevel;
      const enoughMp = (me?.mp || 0) >= t.mpCost;
      const canCast = Boolean(me && !me.isDead && learned && enoughLevel && enoughMp);
      const isRare4 = RARE_4_IDS.has(t.id);
      return `
        <div class="bg-slate-950/85 border ${isRare4 ? 'border-amber-400/60' : (learned ? 'border-rose-500/50' : 'border-slate-800')} rounded-2xl p-3 flex flex-col justify-between space-y-2">
          <div>
            <div class="flex items-center justify-between gap-1">
              <span class="font-black ${isRare4 ? 'text-amber-300' : 'text-rose-300'}">${escapeHtml(t.name)}</span>
              <span class="px-2 py-0.5 rounded bg-slate-800 text-cyan-200 font-black text-[10px]">${t.minLevel === 0 ? 'Không cần cấp' : `Cấp ${t.minLevel}+`}</span>
            </div>
            <div class="text-[11px] text-slate-300 mt-1">Uy lực: <b class="text-rose-400">${t.damage}</b> • Tiêu hao: <b class="text-sky-300">${t.mpCost} MP</b></div>
            <div class="text-[10px] text-cyan-300/90 mt-0.5">${escapeHtml(getEffectBadge(t.effectKey))}</div>
            <div class="text-[10px] text-slate-400 mt-0.5">Rơi: ${t.dropChance}% • ${learned ? '<span class="text-emerald-300">Đã học</span>' : '<span class="text-slate-500">Chưa có</span>'}</div>
          </div>
          <button onclick="castAttackTechnique('${escapeHtml(t.id)}')" ${canCast ? '' : 'disabled'}
            class="w-full py-1.5 rounded-xl font-black text-[11px] bg-gradient-to-r from-rose-600 to-red-500 hover:brightness-110 text-white shadow active:scale-95 transition disabled:opacity-35">
            ${!learned ? 'Chưa có công pháp' : (!enoughLevel ? `Cần cấp ${t.minLevel}` : (!enoughMp ? 'Thiếu linh lực' : `⚔️ Tung ${escapeHtml(t.name)}`))}
          </button>
        </div>
      `;
    }),
    ...defenseTechs.map(t => {
      const learned = me?.learnedTechs?.includes(t.id);
      const canUse = Boolean(me && !me.isDead && learned && !me.tuLaKimThanActive && !me.tuLaKimThanUsed);
      return `
        <div class="bg-slate-950/85 border border-purple-500/50 rounded-2xl p-3 flex flex-col justify-between space-y-2">
          <div>
            <div class="flex items-center justify-between gap-1">
              <span class="font-black text-purple-300">🛡️ ${escapeHtml(t.name)} (1 Lần)</span>
              <span class="px-2 py-0.5 rounded bg-slate-800 text-amber-300 font-black text-[10px]">Không cần cấp</span>
            </div>
            <div class="text-[11px] text-slate-300 mt-1">Chống 1 đòn tấn công/cướp • Tiêu tốn: <b class="text-sky-300">${t.mpCost} MP</b></div>
            <div class="text-[10px] text-slate-400 mt-0.5">${me?.tuLaKimThanUsed ? '<b class="text-rose-300">Đã dùng hết lượt</b>' : (me?.tuLaKimThanActive ? '<b class="text-amber-300">Đang bật (1 lần)</b>' : '<b class="text-emerald-300">Sẵn sàng bật 1 lần</b>')}</div>
          </div>
          <button onclick="activateTuLaKimThan()" ${canUse ? '' : 'disabled'}
            class="w-full py-1.5 rounded-xl font-black text-[11px] bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:brightness-110 text-white shadow active:scale-95 transition disabled:opacity-35">
            ${me?.tuLaKimThanUsed ? 'Đã dùng (1/1)' : (me?.tuLaKimThanActive ? 'Đang bật (1/1)' : '🛡️ Bật Tu la kim thân (-45 MP)')}
          </button>
        </div>
      `;
    })
  ].join('');

  document.getElementById('fishingStageGrid').innerHTML = dojos.map((d, idx) => {
    const spotStyle = SPOT_STYLES[idx] || SPOT_STYLES[0];
    const holder = playerList.find(p => p.dojoSpot === d.id);
    const catchItem = holder ? activeCatches.find(c => c.ownerId === holder.id) : null;

    if (!holder) {
      return `
        <div class="${spotStyle.cardClass} border border-dashed rounded-2xl p-2.5 flex flex-col items-center justify-between min-h-[148px] text-center">
          <span class="px-2 py-0.5 rounded-full text-[10px] font-black ${spotStyle.badgeClass}">${escapeHtml(d.tierLabel)}</span>
          <div class="my-1">
            <div class="text-[11px] font-black text-cyan-200">${escapeHtml(d.name)}</div>
            <div class="text-[10px] text-slate-400 mt-0.5">Chỗ trống (+${Math.round(d.rateBonus * 100)}%)</div>
          </div>
          <span class="text-[10px] text-cyan-200/80">${escapeHtml(spotStyle.fxName)}</span>
        </div>
      `;
    }

    const outfitObj = getOutfitObj(holder.gender, holder.outfitId);
    const flyingFishHtml = catchItem
      ? `
        <div class="anim-fish-fly flex flex-col items-center justify-center bg-slate-950/95 border-2 ${
          catchItem.fish.tier === 'jackpot' ? 'border-amber-400' : 'border-cyan-300'
        } rounded-xl px-2 py-1 shadow-lg">
          <span class="text-2xl leading-none">${escapeHtml(catchItem.fish.icon)}</span>
          <span class="text-[9px] font-black text-amber-300 mt-0.5 truncate max-w-[84px]">${escapeHtml(catchItem.fish.name)}</span>
          <span class="text-[9px] font-bold text-rose-300">${catchItem.secondsLeft}s</span>
        </div>
      `
      : `
        <div class="text-[9px] text-cyan-100/85 bg-slate-950/55 border border-slate-800/90 rounded-xl px-1.5 py-1 text-center leading-tight">
          <div class="truncate max-w-[82px]">${escapeHtml(outfitObj.label)}</div>
          <div class="text-rose-300 font-bold mt-0.5">HP ${fmt(holder.hp)}</div>
          <div class="text-sky-300 font-bold">MP ${fmt(holder.mp)}</div>
        </div>
      `;

    return `
      <div class="${spotStyle.cardClass} border rounded-2xl p-2 flex flex-col justify-between min-h-[148px]">
        <div class="flex items-center justify-between text-[10px] font-black gap-1">
          <span class="text-cyan-200 truncate">${escapeHtml(d.name)}</span>
          <span class="text-amber-300 shrink-0">Cấp ${holder.level}</span>
        </div>
        <div class="flex items-center justify-between gap-1 my-0.5">
          ${renderDetailedCultivatorSvg(holder.gender, holder.outfitId, holder.hairColor, 64, holder.rodId, idx)}
          ${flyingFishHtml}
        </div>
        <div class="flex items-center justify-between text-[10px] gap-1">
          <span class="font-bold text-white truncate">${holder.isAdmin ? '👑 ' : ''}${escapeHtml(holder.name)}</span>
          <span class="font-black text-amber-300 shrink-0">${fmt(holder.coins)} xu</span>
        </div>
      </div>
    `;
  }).join('');

  const stealTargets = activeCatches.filter(c => c.ownerId !== myId);
  const stealSection = document.getElementById('stealAlertSection');
  if (stealTargets.length > 0 && me && !me.isDead) {
    stealSection.classList.remove('hidden');
    document.getElementById('activeCatchesList').innerHTML = stealTargets.map(c => {
      const ownerObj = playersMap[c.ownerId];
      const ownerShielded = Boolean(ownerObj?.tuLaKimThanActive);
      const ownerLevel = ownerObj?.level ?? 0;
      const myLevel = me.level ?? 0;
      const isHigherLevel = myLevel > ownerLevel;
      const levelDiff = Math.max(1, myLevel - ownerLevel);
      const mpLossPct = Math.max(18, 40 - (levelDiff - 1) * 4);
      const estMpCost = Math.max(15, Math.floor((me.maxMp || 100) * (mpLossPct / 100)));
      const canSteal = isHigherLevel && (me.mp || 0) >= estMpCost;

      return `
        <div class="flex items-center justify-between gap-2 bg-slate-900/95 border border-rose-500/50 rounded-xl p-2.5">
          <div class="flex items-center gap-2">
            <span class="text-2xl anim-fish-fly">${escapeHtml(c.fish.icon)}</span>
            <div>
              <div class="font-bold text-white">${escapeHtml(c.fish.name)} (${fmt(c.fish.price)} xu)</div>
              <div class="text-[11px] text-rose-200">Của: <b>${escapeHtml(c.ownerName)}</b> (Cấp ${ownerLevel}) • Còn <b>${c.secondsLeft}s</b></div>
              <div class="text-[10px] text-sky-300">
                ${isHigherLevel ? `Tốn <b>${estMpCost} MP</b> (${mpLossPct}% MP)` : '<span class="text-amber-300">Không thể cướp khi cùng cấp hoặc thấp cấp hơn</span>'} • Chủ cá không mất HP
              </div>
            </div>
          </div>
          <button onclick="stealCatch('${escapeHtml(c.catchId)}')" ${canSteal ? '' : 'disabled'}
            class="px-3 py-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:brightness-110 text-white font-black text-[11px] shrink-0 shadow active:scale-95 transition disabled:opacity-40">
            ${!isHigherLevel ? 'Cần cao cấp hơn' : (ownerShielded ? 'Kim thân đỡ (1 lần)' : '⚔️ Đạo hữu, vật này có cơ duyên với ta!')}
          </button>
        </div>
      `;
    }).join('');
  } else {
    stealSection.classList.add('hidden');
  }

  document.getElementById('dojoSpotsGrid').innerHTML = dojos.map((d, idx) => {
    const spotStyle = SPOT_STYLES[idx] || SPOT_STYLES[0];
    const holder = playerList.find(p => p.dojoSpot === d.id);
    const isMine = holder && holder.id === myId;
    const canPush = me && !me.isDead && holder && !isMine && me.powerScore > holder.powerScore;
    return `
      <div class="${spotStyle.cardClass} border rounded-2xl p-2.5 flex flex-col justify-between space-y-2">
        <div>
          <div class="flex items-center justify-between gap-1">
            <span class="font-black text-cyan-200 truncate">${escapeHtml(d.name)}</span>
            <span class="px-1.5 py-0.5 rounded-full ${spotStyle.badgeClass} font-black shrink-0">+${Math.round(d.rateBonus * 100)}%</span>
          </div>
          <div class="text-[10px] text-cyan-200/80 mt-0.5">${escapeHtml(spotStyle.fxName)}</div>
          <div class="mt-1.5 text-[11px] text-slate-300">
            ${holder
              ? `<b class="text-white">${escapeHtml(holder.name)}</b> <span class="text-purple-300">[Cấp ${holder.level} • Lực ${holder.powerScore}]</span>`
              : '<span class="text-slate-400">Chỗ trống</span>'}
          </div>
        </div>
        <button onclick="claimDojoSpot(${d.id})" ${!me || me.isDead || isMine || (holder && !canPush) ? 'disabled' : ''}
          class="w-full py-1.5 rounded-xl font-black text-[11px] shadow active:scale-95 transition disabled:opacity-40 ${
            !holder ? 'bg-gradient-to-r from-cyan-400 to-teal-300 text-slate-950 hover:brightness-105' : 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 hover:brightness-105'
          }">
          ${isMine ? '✓ Đang ngồi' : (!holder ? '🪷 Ngồi chỗ này' : (canPush ? '💥 Đẩy & Giành' : 'Tu vi chưa đủ'))}
        </button>
      </div>
    `;
  }).join('');

  document.getElementById('rodsGrid').innerHTML = rods.map(r => {
    const owned = me?.ownedRods?.includes(r.id);
    const equipped = me?.rodId === r.id;
    const canAfford = me && me.coins >= r.price;
    const vis = ROD_VISUALS[r.id] || ROD_VISUALS.thanh_truc;
    return `
      <div class="bg-slate-950/80 border ${equipped ? 'border-amber-400' : 'border-slate-800'} rounded-2xl p-3 flex flex-col justify-between space-y-2">
        <div class="space-y-1">
          <div class="flex items-center justify-between gap-1">
            <span class="font-black" style="color:${escapeHtml(r.color)}">${escapeHtml(r.name)}</span>
            <span class="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-200 font-black">+${Math.round(r.rateBonus * 100)}%</span>
          </div>
          <svg width="100%" height="22" viewBox="0 0 220 22" class="my-1">
            <rect x="4" y="12" width="26" height="5" rx="2" fill="${vis.trim}"/>
            <line x1="30" y1="14" x2="204" y2="5" stroke="${vis.main}" stroke-width="3.2" stroke-linecap="round"/>
            <circle cx="95" cy="11" r="2" fill="#f8fafc"/>
            <circle cx="150" cy="8" r="2" fill="#f8fafc"/>
            <circle cx="205" cy="5" r="4.5" fill="${vis.tip}"/>
          </svg>
          <div class="text-[10px] font-bold text-purple-300">${escapeHtml(r.grade)} • ${r.price === 0 ? 'Khởi đầu' : fmt(r.price) + ' xu'}</div>
          <p class="text-[11px] text-slate-400"><b>Chất liệu:</b> ${escapeHtml(r.material)}</p>
          <p class="text-[11px] text-slate-300"><b>Năng lực:</b> ${escapeHtml(r.ability)}</p>
          <p class="text-[11px] text-slate-400"><b>Đặc điểm:</b> ${escapeHtml(r.trait)}</p>
        </div>
        <button onclick="buyOrEquipRod('${escapeHtml(r.id)}')" ${!me || me.isDead || equipped || (!owned && !canAfford) ? 'disabled' : ''}
          class="w-full py-1.5 rounded-xl font-black text-[11px] bg-gradient-to-r from-amber-400 to-yellow-300 hover:brightness-105 text-slate-950 shadow active:scale-95 transition disabled:opacity-40">
          ${equipped ? '✓ Đang trang bị' : (owned ? '🪄 Trang bị cần này' : (canAfford ? `🛒 Mua (${fmt(r.price)} xu)` : `Cần ${fmt(r.price)} xu`))}
        </button>
      </div>
    `;
  }).join('');

  const myExp = me?.exp || 0;
  document.getElementById('realmsList').innerHTML = realms.map(r => {
    const reached = myExp >= r.expReq;
    const isCurrent = (me?.level ?? 0) === r.level;
    return `
      <div class="flex items-center justify-between px-2.5 py-1 rounded-lg ${
        isCurrent ? 'bg-purple-600/30 border border-purple-400 text-white font-black' : (reached ? 'bg-slate-800/80 text-emerald-300' : 'bg-slate-950/60 text-slate-500')
      }">
        <span>Cấp ${r.level}. ${escapeHtml(r.name)}</span>
        <span>${fmt(r.expReq)} linh khí</span>
      </div>
    `;
  }).join('');

  document.getElementById('worldLogsBox').innerHTML = (state.worldLogs || [])
    .map(l => `<div class="bg-slate-950/70 px-2.5 py-1.5 rounded-lg border border-slate-800/80">${escapeHtml(l.text)}</div>`)
    .join('') || '<div class="text-slate-500">Chưa có biến động mới.</div>';

  document.getElementById('fish30Grid').innerHTML = fishList.map(f => `
    <div class="border ${getTierCardStyle(f.tier)} rounded-xl p-2 space-y-0.5">
      <div class="flex items-center justify-between">
        <span class="text-xl">${escapeHtml(f.icon)}</span>
        <span class="font-black text-amber-300">${fmt(f.price)}</span>
      </div>
      <div class="font-bold text-white truncate" title="${escapeHtml(f.name)}">${f.id}. ${escapeHtml(f.name)}</div>
      <div class="text-[10px] text-cyan-300">Tỉ lệ: ${f.chance}% • +${f.exp} EXP</div>
    </div>
  `).join('');
}

syncOutfitOptions();
socket.on('stateUpdate', renderAll);
const pond3dContainer = document.getElementById('pond3dContainer');
if (pond3dContainer) {
  createImmortalPond3D(pond3dContainer, () => latestState);
}

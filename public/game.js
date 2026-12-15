const socket = io();

const RARE_4_IDS = new Set([
  'can_khon_dai_na_di',
  'thien_hoa_tam_huyen_bien',
  'xuan_thu_thien',
  'dai_loi_bien'
]);

const OUTFITS_CLIENT = {
  male: [
    { id: 'm1', label: 'Đạo bào thanh phong', color: '#0284c7', trim: '#bae6fd', cape: '#0369a1' },
    { id: 'm2', label: 'Huyền giáp hộ thể', color: '#334155', trim: '#94a3b8', cape: '#0f172a' },
    { id: 'm3', label: 'Tiên bào vân long', color: '#d97706', trim: '#fde68a', cape: '#92400e' },
    { id: 'm4', label: 'Hỗn độn chí tôn bào', color: '#6d28d9', trim: '#e9d5ff', cape: '#4c1d95' },
    { id: 'm5', label: 'Thái sơ kiếm tôn bào', color: '#0f766e', trim: '#99f6e4', cape: '#115e59' },
    { id: 'm6', label: 'Cửu thiên thần đế bào', color: '#b91c1c', trim: '#fef08a', cape: '#7f1d1d' }
  ],
  female: [
    { id: 'f1', label: 'Váy tiên lưu vân', color: '#06b6d4', trim: '#cffafe', cape: '#0e7490' },
    { id: 'f2', label: 'Phượng vũ chiến y', color: '#be123c', trim: '#fecdd3', cape: '#881337' },
    { id: 'f3', label: 'Ngọc liên linh sam', color: '#059669', trim: '#a7f3d0', cape: '#065f46' },
    { id: 'f4', label: 'Cửu thiên huyền nữ y', color: '#9333ea', trim: '#f3e8ff', cape: '#581c87' },
    { id: 'f5', label: 'Băng phách nghê thường', color: '#2563eb', trim: '#dbeafe', cape: '#1e40af' },
    { id: 'f6', label: 'Vạn đạo tiên hậu y', color: '#db2777', trim: '#fbcfe8', cape: '#9d174d' }
  ]
};

const ROD_VISUALS = {
  thanh_truc: { main: '#4ade80', trim: '#bbf7d0', tip: '#86efac' },
  huyen_thiet: { main: '#cbd5e1', trim: '#64748b', tip: '#f8fafc' },
  long_cot: { main: '#f97316', trim: '#fed7aa', tip: '#fbbf24' },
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

// 5 vị trí câu bố trí quanh bờ hồ & lối đi đá
const CANVAS_SPOT_COORDS = [
  { x: 0.16, y: 0.78 },
  { x: 0.25, y: 0.48 },
  { x: 0.50, y: 0.38 },
  { x: 0.75, y: 0.48 },
  { x: 0.84, y: 0.78 }
];

let myId = null;
let latestState = null;
let hasEntered = false;
let lastBannerId = null;
let techFilter = 'all';

// Hạt linh khí trôi nổi
const pondParticles = Array.from({ length: 36 }, (_, i) => ({
  x: Math.random(),
  y: Math.random(),
  r: 1.5 + (i % 3) * 1.1,
  vx: (Math.random() - 0.5) * 0.00032,
  vy: -0.00015 - Math.random() * 0.00022,
  alpha: 0.3 + Math.random() * 0.65
}));

// Đàn cá bơi lượn dưới mặt hồ
const swimmingFishes = Array.from({ length: 11 }, (_, i) => ({
  x: 0.15 + (i * 0.07) % 0.7,
  y: 0.54 + (i % 4) * 0.085,
  dir: i % 2 === 0 ? 1 : -1,
  speed: 0.00045 + (i % 4) * 0.00014,
  phase: i * 1.1,
  color: i % 3 === 0 ? '#fde047' : (i % 3 === 1 ? '#67e8f9' : '#f472b6')
}));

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
      ? 'px-2.5 py-1 rounded-lg bg-rose-600 text-white'
      : 'px-2.5 py-1 rounded-lg text-slate-300 hover:text-white';
  }
  if (latestState) renderAll(latestState);
}

function renderSeatedAnglerSvg(player, spotId = 0, size = 70) {
  const outfit = getOutfitObj(player?.gender, player?.outfitId);
  const rod = ROD_VISUALS[player?.rodId] || ROD_VISUALS.thanh_truc;
  const spotStyle = SPOT_STYLES[spotId] || SPOT_STYLES[0];
  const hairColor = escapeHtml(player?.hairColor || '#1e293b');
  const isFemale = player?.gender === 'female';

  return `
    <svg width="${size}" height="${size}" viewBox="0 0 88 88" class="shrink-0 overflow-visible">
      <ellipse cx="32" cy="64" rx="22" ry="7" fill="${spotStyle.platformFill}" stroke="${spotStyle.platformStroke}" stroke-width="1.8"/>
      ${spotId >= 3 ? `<path d="M14 64 L32 71 L50 64" fill="none" stroke="${spotStyle.platformStroke}" stroke-width="1.4"/>` : ''}
      ${spotId === 4 ? `<circle cx="32" cy="40" r="24" fill="none" stroke="#e879f9" stroke-width="1.2" opacity="0.6"/>` : ''}
      <ellipse cx="58" cy="74" rx="24" ry="6" fill="${spotStyle.waterTint}"/>
      <path d="M14 60 L24 41 L40 41 L46 60 Z" fill="${outfit.cape}" opacity="0.85"/>
      <path d="M18 60 Q28 42 38 60 Z" fill="${outfit.color}" stroke="${outfit.trim}" stroke-width="1.6"/>
      <path d="M24 59 L40 62" stroke="${outfit.color}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="30" cy="27" r="9.5" fill="#fde68a"/>
      ${isFemale
        ? `<path d="M20 26 C20 13, 40 13, 40 26 L42 40 L19 40 Z" fill="${hairColor}"/>`
        : `<path d="M20 25 C20 13, 40 13, 40 25 C38 19, 22 19, 20 25 Z" fill="${hairColor}"/>`
      }
      <circle cx="27" cy="27" r="1.4" fill="#0f172a"/>
      <circle cx="34" cy="27" r="1.4" fill="#0f172a"/>
      <line x1="33" y1="45" x2="48" y2="33" stroke="${outfit.trim}" stroke-width="4.2" stroke-linecap="round"/>
      <line x1="48" y1="33" x2="76" y2="14" stroke="${rod.main}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="76" cy="14" r="3.4" fill="${rod.tip}"/>
      <line x1="76" y1="14" x2="76" y2="70" stroke="#e2e8f0" stroke-width="1.3" stroke-dasharray="3 2"/>
    </svg>
  `;
}

function renderAvatarBadgeSvg(gender, outfitId, hairColor, size = 46) {
  const outfit = getOutfitObj(gender, outfitId);
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 64 64" class="rounded-2xl bg-slate-800 border border-slate-700 shrink-0">
      <circle cx="32" cy="22" r="10" fill="#fde68a"/>
      <path d="M21 20 C21 10, 43 10, 43 20 C41 15, 23 15, 21 20 Z" fill="${escapeHtml(hairColor || '#1e293b')}"/>
      <path d="M16 54 C16 38, 48 38, 48 54 Z" fill="${outfit.color}" stroke="${outfit.trim}" stroke-width="2"/>
      <circle cx="28" cy="22" r="1.5" fill="#0f172a"/>
      <circle cx="36" cy="22" r="1.5" fill="#0f172a"/>
      <path d="M28 27 Q32 30 36 27" stroke="#92400e" stroke-width="2" fill="none" stroke-linecap="round"/>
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
  document.getElementById('previewAvatarBox').innerHTML = renderAvatarBadgeSvg(gender, outfitId, hairColor, 72);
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

// Vẽ hiệu ứng riêng cho từng vị trí câu trên mặt hồ
function drawSpotEnvironmentEffect(ctx, spotIdx, sx, sy, t) {
  ctx.save();
  if (spotIdx === 0) {
    // Bọt xanh ngọc quanh đá
    for (let k = 0; k < 4; k++) {
      const ang = t * 1.8 + k * 1.57;
      ctx.fillStyle = 'rgba(52, 211, 153, 0.55)';
      ctx.beginPath();
      ctx.arc(sx + Math.cos(ang) * 28, sy + 18 + Math.sin(ang) * 9, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (spotIdx === 1) {
    // Tinh thể sương băng
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.65)';
    ctx.lineWidth = 1.4;
    const rad = 18 + ((t * 14) % 18);
    ctx.beginPath();
    ctx.ellipse(sx, sy + 18, rad * 1.3, rad * 0.45, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (spotIdx === 2) {
    // Vòng linh huyền hải
    ctx.strokeStyle = 'rgba(129, 140, 248, 0.7)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(sx, sy - 10, 24 + Math.sin(t * 3) * 3, 0, Math.PI * 2);
    ctx.stroke();
  } else if (spotIdx === 3) {
    // Vân khí vàng kim loan đài
    ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
    ctx.beginPath();
    ctx.ellipse(sx, sy - 6, 36 + Math.sin(t * 2.5) * 4, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (spotIdx === 4) {
    // Liên hoa tiên tọa & cánh hoa xoay quanh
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

// Vẽ hiệu ứng chiêu thức đặc thù
function drawTechniqueVisual(ctx, fx, progress, startPt, endPt, centerX, centerY) {
  const alpha = 1 - progress;
  const col = getEffectColor(fx.effectKey);
  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);

  if (fx.kind === 'lightning') {
    const lx = fx.targetPlayerId ? endPt.x : centerX;
    const ly = fx.targetPlayerId ? endPt.y - 10 : centerY - 10;
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(lx - 22, 8);
    ctx.lineTo(lx + 10, ly * 0.35);
    ctx.lineTo(lx - 14, ly * 0.58);
    ctx.lineTo(lx + 6, ly * 0.78);
    ctx.lineTo(lx, ly);
    ctx.stroke();

    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
    ctx.beginPath();
    ctx.arc(lx, ly, 14 + progress * 42, 0, Math.PI * 2);
    ctx.fill();
  } else if (fx.kind === 'skill') {
    const k = fx.effectKey;
    if (k === 'fire' || k === 'thien_hoa_tam_huyen_bien') {
      // 3 vòng hỏa diễm
      for (let r = 1; r <= 3; r++) {
        ctx.strokeStyle = r === 1 ? '#f97316' : (r === 2 ? '#ef4444' : '#facc15');
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(endPt.x, endPt.y - 10, r * 10 + progress * 24, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (k === 'sword' || k === 'slash' || k === 'tich_diet_kiem_quyet') {
      // Đường kiếm/đao khí chém ngang
      ctx.strokeStyle = col;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(endPt.x - 36, endPt.y - 26 + progress * 14);
      ctx.lineTo(endPt.x + 36, endPt.y + 6 + progress * 14);
      ctx.stroke();
    } else if (k === 'cosmos' || k === 'can_khon_dai_na_di') {
      // Xoáy càn khôn
      ctx.strokeStyle = '#2dd4bf';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(endPt.x, endPt.y - 10, 10 + progress * 34, progress * Math.PI * 4, progress * Math.PI * 4 + Math.PI * 1.6);
      ctx.stroke();
    } else {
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
  }

  if (fx.label) {
    const bx = fx.targetPlayerId ? endPt.x : centerX;
    const by = Math.max(24, (fx.targetPlayerId ? endPt.y : centerY) - 46 - progress * 14);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(bx - 88, by - 12, 176, 20);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(bx - 88, by - 12, 176, 20);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(fx.label, bx, by + 2);
  }

  ctx.restore();
}

// Vòng lặp hoạt ảnh Canvas phong cách hồ câu 2D + tiên giới
function drawImmortalPondFrame(nowMs) {
  const canvas = document.getElementById('immortalPondCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const t = nowMs * 0.001;

  // Bầu trời & đường chân trời tiên sơn + mặt hồ
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.28);
  skyGrad.addColorStop(0, '#1e1b4b');
  skyGrad.addColorStop(0.6, '#0284c7');
  skyGrad.addColorStop(1, '#7dd3fc');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h * 0.28);

  // Dải tiên sơn & cây xanh ở xa
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(0, h * 0.24, w, h * 0.06);
  for (let tx = 16; tx < w; tx += 44) {
    const th = 10 + Math.sin(tx * 0.05) * 4;
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.arc(tx, h * 0.245, th, Math.PI, 0);
    ctx.fill();
  }

  // Mặt hồ rộng
  const waterGrad = ctx.createLinearGradient(0, h * 0.28, 0, h);
  waterGrad.addColorStop(0, '#38bdf8');
  waterGrad.addColorStop(0.35, '#0284c7');
  waterGrad.addColorStop(1, '#082f49');
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, h * 0.28, w, h * 0.72);

  // Vẽ đàn cá bơi lượn dưới mặt nước
  for (const sf of swimmingFishes) {
    sf.x += sf.dir * sf.speed;
    if (sf.x > 0.92) sf.dir = -1;
    if (sf.x < 0.08) sf.dir = 1;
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

  // Bờ cỏ & lối đi lát đá kiểu retro ở trung tâm hồ
  const centerX = w * 0.5;
  const centerY = h * 0.62;
  ctx.save();
  ctx.fillStyle = '#166534';
  ctx.strokeStyle = '#4ade80';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(centerX, centerY, 175, 72, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Đường lát đá ở trung tâm
  ctx.fillStyle = '#94a3b8';
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.2;
  for (let row = -1; row <= 2; row++) {
    for (let col = -2; col <= 2; col++) {
      const px = centerX + col * 24 - 10;
      const py = centerY + row * 16 - 6;
      ctx.fillRect(px, py, 20, 12);
      ctx.strokeRect(px, py, 20, 12);
    }
  }

  // Đài Phi Thăng ở tâm bãi đá
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(centerX, centerY - 4, 42 + Math.sin(t * 3) * 4, 15, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Gợn sóng trên mặt hồ
  ctx.save();
  ctx.strokeStyle = 'rgba(224, 242, 254, 0.34)';
  ctx.lineWidth = 1.4;
  for (let r = 0; r < 5; r++) {
    const wy = h * 0.34 + r * 56;
    ctx.beginPath();
    for (let x = 20; x < w - 20; x += 28) {
      const y = wy + Math.sin(x * 0.02 + t * 2.4 + r) * 3;
      if (x === 20) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();

  // Hạt linh khí bay lơ lửng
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

  // 5 vị trí câu quanh hồ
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
    ctx.ellipse(sx, sy + 18, 40 + idx * 3.5, 12 + idx * 1.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    drawSpotEnvironmentEffect(ctx, idx, sx, sy, t);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Vị trí ${idx + 1}`, sx, sy + 35);
    ctx.restore();
  });

  // Vẽ người chơi & dây câu
  for (const p of playerList) {
    const sc = spotScreenCoords[p.dojoSpot ?? 0] || spotScreenCoords[0];
    const outfit = getOutfitObj(p.gender, p.outfitId);
    const rod = ROD_VISUALS[p.rodId] || ROD_VISUALS.thanh_truc;
    const isCatchingNow = activeCatches.some(c => c.ownerId === p.id);

    ctx.save();
    ctx.strokeStyle = p.tuLaKimThanActive ? '#c084fc' : outfit.trim;
    ctx.lineWidth = p.tuLaKimThanActive ? 3 : 1.5;
    ctx.beginPath();
    ctx.arc(sc.x, sc.y - 12, 21, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = outfit.color;
    ctx.beginPath();
    ctx.moveTo(sc.x - 12, sc.y + 12);
    ctx.lineTo(sc.x, sc.y - 12);
    ctx.lineTo(sc.x + 12, sc.y + 12);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(sc.x, sc.y - 20, 8, 0, Math.PI * 2);
    ctx.fill();

    const bob = Math.sin(t * (isCatchingNow ? 9 : 3.2) + p.dojoSpot) * (isCatchingNow ? 0.18 : 0.08);
    const tipX = sc.x + Math.cos(-0.6 + bob) * 44;
    const tipY = sc.y - 10 + Math.sin(-0.6 + bob) * 44;
    ctx.strokeStyle = rod.main;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(sc.x + 6, sc.y - 6);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();

    // Dây câu cong mềm & phao nổi
    const floatX = tipX + 6;
    const floatY = isCatchingNow ? sc.y - 8 : sc.y + 22;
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

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${p.name} (Cấp ${p.level ?? 0})`, sc.x, sc.y - 34);
    ctx.restore();
  }

  // Hiệu ứng chiêu thức & độ kiếp
  const effects = latestState?.visualEffects || [];
  for (const fx of effects) {
    const progress = Math.min(1, (nowMs - (fx.createdAt || nowMs)) / Math.max(400, fx.durationMs || 2400));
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
    infoEl.textContent = 'Mở khi bạn cấp thấp hơn và bị đối thủ cấp cao hơn cướp trên 5 con cá. Bỏ giới hạn cấp công pháp & loại bỏ kim thân; người thua bị trừ 1 cấp.';
    return;
  }

  const stolenCount = (me.stolenFromBy && me.stolenFromBy[rival.id]) || 0;
  const isLowerLevel = (me.level ?? 0) < (rival.level ?? 0);
  const eligible = Boolean(!me.isDead && !rival.isDead && isLowerLevel && stolenCount > 5);

  btn.disabled = !eligible;
  infoEl.innerHTML = `Đã bị <b>${escapeHtml(rival.name)}</b> (Cấp ${rival.level}) cướp: <b class="${stolenCount > 5 ? 'text-emerald-300' : 'text-amber-300'}">${stolenCount}/6+ cá</b> • Cấp của bạn: <b>Cấp ${me.level}</b> ${isLowerLevel ? '(Thấp hơn — hợp lệ)' : '(Cần cấp thấp hơn)'}`;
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
  const techniques = catalog.techniques || [];
  const fishList = catalog.fishList || [];
  const activeCatches = state.activeCatches || [];

  renderSkillBanner(state.skillEffectBanner);

  // Dòng thông báo câu được cá mới nhất trên góc hồ
  const catchFeed = document.getElementById('pondCatchFeed');
  if (catchFeed) {
    const recentCatchLogs = (state.worldLogs || [])
      .filter(l => l.text.includes('câu lên') || l.text.includes('bỏ giỏ') || l.text.includes('cướp thành công'))
      .slice(0, 1);
    catchFeed.innerHTML = recentCatchLogs
      .map(l => `<div class="px-3 py-1 rounded-xl bg-slate-950/85 border border-cyan-400/40 text-cyan-100 text-[11px] font-bold shadow">${escapeHtml(l.text)}</div>`)
      .join('');
  }

  // Cá đang bay lên trên hồ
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

  // Trạng thái độ kiếp
  const tribulationPlayers = playerList.filter(p => p.isAscensionTribulation);
  const tribEl = document.getElementById('tribulationStatusText');
  if (tribEl) {
    if (tribulationPlayers.length > 0) {
      tribEl.innerHTML = `<span class="text-amber-300 font-black">⚡ ${tribulationPlayers.map(p => `${escapeHtml(p.name)} (Cấp ${p.level})`).join(', ')} đang độ kiếp — thiên lôi giáng xuống!</span>`;
    } else {
      tribEl.textContent = 'Mặt hồ linh khí dạt dào • Độ kiếp: 40% thành công, 40% trừ 400 linh khí, 20% thân tử đạo tiêu';
    }
  }

  // Modal khi HP về 0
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

  // Header
  if (me) {
    const outfitObj = getOutfitObj(me.gender, me.outfitId);
    document.getElementById('headerAvatarBox').innerHTML = renderAvatarBadgeSvg(me.gender, me.outfitId, me.hairColor, 46);
    document.getElementById('myNameText').textContent = `${me.name} • ${outfitObj.label}`;
    document.getElementById('myLevelBadge').textContent = `Cấp ${me.level ?? 0}`;
    document.getElementById('myRealmBadge').textContent = me.realmName;
    document.getElementById('myPowerBadge').textContent = `Lực: ${me.powerScore}`;
    document.getElementById('myExpText').textContent = fmt(me.exp);
    document.getElementById('myFishCountText').textContent = fmt(me.fishCount);
    document.getElementById('myCoinsText').textContent = `${fmt(me.coins)} xu`;
    const hpPct = Math.max(0, Math.min(100, Math.round(((me.hp || 0) / Math.max(1, me.maxHp || 200)) * 100)));
    const mpPct = Math.max(0, Math.min(100, Math.round(((me.mp || 0) / Math.max(1, me.maxMp || 100)) * 100)));
    document.getElementById('myHpText').textContent = `${fmt(me.hp)} / ${fmt(me.maxHp)}`;
    document.getElementById('myMpText').textContent = `${fmt(me.mp)} / ${fmt(me.maxMp)}`;
    document.getElementById('myHpBar').style.width = `${hpPct}%`;
    document.getElementById('myMpBar').style.width = `${mpPct}%`;
  }

  const castBtn = document.getElementById('castBtn');
  if (castBtn) {
    const alreadyFishing = me ? activeCatches.some(c => c.ownerId === me.id) : false;
    castBtn.disabled = Boolean(!me || me.isDead || alreadyFishing);
  }

  // Admin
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

  // Dropdown mục tiêu tấn công & PK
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

  // Tu la kim thân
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
    shieldBtn.className = 'px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs shadow';
  }

  // Công pháp đầy đủ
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
            class="w-full py-1.5 rounded-xl font-black text-[11px] bg-rose-600 hover:bg-rose-500 text-white disabled:opacity-35">
            ${!learned ? 'Chưa có công pháp' : (!enoughLevel ? `Cần cấp ${t.minLevel}` : (!enoughMp ? 'Thiếu linh lực' : `Tung ${escapeHtml(t.name)}`))}
          </button>
        </div>
      `;
    }),
    ...defenseTechs.map(t => {
      const learned = me?.learnedTechs?.includes(t.id);
      const enoughLevel = (me?.level ?? 0) >= t.minLevel;
      const canUse = Boolean(me && !me.isDead && learned && enoughLevel && !me.tuLaKimThanActive && !me.tuLaKimThanUsed);
      return `
        <div class="bg-slate-950/85 border border-purple-500/50 rounded-2xl p-3 flex flex-col justify-between space-y-2">
          <div>
            <div class="flex items-center justify-between gap-1">
              <span class="font-black text-purple-300">🛡️ ${escapeHtml(t.name)} (1 Lần)</span>
              <span class="px-2 py-0.5 rounded bg-slate-800 text-amber-300 font-black text-[10px]">Cấp ${t.minLevel}+</span>
            </div>
            <div class="text-[11px] text-slate-300 mt-1">Chống 1 đòn tấn công/cướp • Tiêu tốn: <b class="text-sky-300">${t.mpCost} MP</b></div>
            <div class="text-[10px] text-slate-400 mt-0.5">${me?.tuLaKimThanUsed ? '<b class="text-rose-300">Đã dùng hết lượt</b>' : (me?.tuLaKimThanActive ? '<b class="text-amber-300">Đang bật (1 lần)</b>' : '<b class="text-emerald-300">Sẵn sàng bật 1 lần</b>')}</div>
          </div>
          <button onclick="activateTuLaKimThan()" ${canUse ? '' : 'disabled'}
            class="w-full py-1.5 rounded-xl font-black text-[11px] bg-purple-600 hover:bg-purple-500 text-white disabled:opacity-35">
            ${me?.tuLaKimThanUsed ? 'Đã dùng (1/1)' : (me?.tuLaKimThanActive ? 'Đang bật (1/1)' : 'Bật Tu la kim thân (-45 MP)')}
          </button>
        </div>
      `;
    })
  ].join('');

  // Sân khấu 5 chỗ ngồi quanh hồ
  document.getElementById('fishingStageGrid').innerHTML = dojos.map((d, idx) => {
    const spotStyle = SPOT_STYLES[idx] || SPOT_STYLES[0];
    const holder = playerList.find(p => p.dojoSpot === d.id);
    const catchItem = holder ? activeCatches.find(c => c.ownerId === holder.id) : null;

    if (!holder) {
      return `
        <div class="${spotStyle.cardClass} border border-dashed rounded-2xl p-2.5 flex flex-col items-center justify-between min-h-[146px] text-center">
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
      <div class="${spotStyle.cardClass} border rounded-2xl p-2 flex flex-col justify-between min-h-[146px]">
        <div class="flex items-center justify-between text-[10px] font-black gap-1">
          <span class="text-cyan-200 truncate">${escapeHtml(d.name)}</span>
          <span class="text-amber-300 shrink-0">Cấp ${holder.level}</span>
        </div>
        <div class="flex items-center justify-between gap-1 my-0.5">
          ${renderSeatedAnglerSvg(holder, idx, 66)}
          ${flyingFishHtml}
        </div>
        <div class="flex items-center justify-between text-[10px] gap-1">
          <span class="font-bold text-white truncate">${holder.isAdmin ? '👑 ' : ''}${escapeHtml(holder.name)}</span>
          <span class="font-black text-amber-300 shrink-0">${fmt(holder.coins)} xu</span>
        </div>
      </div>
    `;
  }).join('');

  // Cửa sổ cướp cá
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
      const canSteal = isHigherLevel && me.powerScore >= c.ownerPower && (me.mp || 0) >= estMpCost;

      return `
        <div class="flex items-center justify-between gap-2 bg-slate-900/95 border border-rose-500/50 rounded-xl p-2.5">
          <div class="flex items-center gap-2">
            <span class="text-2xl anim-fish-fly">${escapeHtml(c.fish.icon)}</span>
            <div>
              <div class="font-bold text-white">${escapeHtml(c.fish.name)} (${fmt(c.fish.price)} xu)</div>
              <div class="text-[11px] text-rose-200">Của: <b>${escapeHtml(c.ownerName)}</b> (Cấp ${ownerLevel} • Lực ${c.ownerPower}) • Còn <b>${c.secondsLeft}s</b></div>
              <div class="text-[10px] text-sky-300">
                ${isHigherLevel ? `Tốn <b>${estMpCost} MP</b> (${mpLossPct}% MP)` : '<span class="text-amber-300">Không thể cướp khi cùng cấp hoặc thấp cấp hơn</span>'} • Chủ cá không mất HP
              </div>
            </div>
          </div>
          <button onclick="stealCatch('${escapeHtml(c.catchId)}')" ${canSteal ? '' : 'disabled'}
            class="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-[11px] shrink-0 disabled:opacity-40">
            ${!isHigherLevel ? 'Cần cao cấp hơn' : (ownerShielded ? 'Kim thân đỡ (1 lần)' : 'Đạo hữu, vật này có cơ duyên với ta!')}
          </button>
        </div>
      `;
    }).join('');
  } else {
    stealSection.classList.add('hidden');
  }

  // 5 Chỗ câu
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
          class="w-full py-1.5 rounded-xl font-black text-[11px] transition disabled:opacity-40 ${
            !holder ? 'bg-cyan-400 text-slate-950 hover:bg-cyan-300' : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
          }">
          ${isMine ? '✓ Đang ngồi' : (!holder ? 'Ngồi chỗ này' : (canPush ? '💥 Đẩy & Giành' : 'Tu vi chưa đủ'))}
        </button>
      </div>
    `;
  }).join('');

  // 5 Cần câu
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
          <svg width="100%" height="20" viewBox="0 0 220 20" class="my-1">
            <rect x="4" y="11" width="24" height="5" rx="2" fill="${vis.trim}"/>
            <line x1="28" y1="13" x2="205" y2="5" stroke="${vis.main}" stroke-width="3" stroke-linecap="round"/>
            <circle cx="206" cy="5" r="4" fill="${vis.tip}"/>
          </svg>
          <div class="text-[10px] font-bold text-purple-300">${escapeHtml(r.grade)} • ${r.price === 0 ? 'Khởi đầu' : fmt(r.price) + ' xu'}</div>
          <p class="text-[11px] text-slate-400"><b>Chất liệu:</b> ${escapeHtml(r.material)}</p>
          <p class="text-[11px] text-slate-300"><b>Năng lực:</b> ${escapeHtml(r.ability)}</p>
          <p class="text-[11px] text-slate-400"><b>Đặc điểm:</b> ${escapeHtml(r.trait)}</p>
        </div>
        <button onclick="buyOrEquipRod('${escapeHtml(r.id)}')" ${!me || me.isDead || equipped || (!owned && !canAfford) ? 'disabled' : ''}
          class="w-full py-1.5 rounded-xl font-black text-[11px] bg-amber-400 hover:bg-amber-300 text-slate-950 disabled:opacity-40">
          ${equipped ? '✓ Đang trang bị' : (owned ? 'Trang bị cần này' : (canAfford ? `Mua (${fmt(r.price)} xu)` : `Cần ${fmt(r.price)} xu`))}
        </button>
      </div>
    `;
  }).join('');

  // Cảnh giới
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

  // Nhật ký
  document.getElementById('worldLogsBox').innerHTML = (state.worldLogs || [])
    .map(l => `<div class="bg-slate-950/70 px-2.5 py-1.5 rounded-lg border border-slate-800/80">${escapeHtml(l.text)}</div>`)
    .join('') || '<div class="text-slate-500">Chưa có biến động mới.</div>';

  // 30 loại cá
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
requestAnimationFrame(drawImmortalPondFrame);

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
    waterTint: 'rgba(16, 185, 129, 0.28)'
  },
  {
    cardClass: 'bg-slate-950/80 border-cyan-500/45',
    badgeClass: 'bg-cyan-500/20 text-cyan-300',
    platformFill: '#0f172a',
    platformStroke: '#22d3ee',
    waterTint: 'rgba(34, 211, 238, 0.32)'
  },
  {
    cardClass: 'bg-indigo-950/55 border-indigo-400/50',
    badgeClass: 'bg-indigo-500/25 text-indigo-200',
    platformFill: '#1e1b4b',
    platformStroke: '#818cf8',
    waterTint: 'rgba(129, 140, 248, 0.36)'
  },
  {
    cardClass: 'bg-amber-950/35 border-amber-400/60 shadow-lg shadow-amber-900/20',
    badgeClass: 'bg-amber-400/20 text-amber-200',
    platformFill: '#451a03',
    platformStroke: '#fbbf24',
    waterTint: 'rgba(251, 191, 36, 0.38)'
  },
  {
    cardClass: 'bg-gradient-to-b from-purple-950/80 via-fuchsia-950/55 to-amber-950/45 border-2 border-amber-300 shadow-xl shadow-fuchsia-600/25',
    badgeClass: 'bg-gradient-to-r from-amber-400/30 to-fuchsia-400/30 text-amber-200 border border-amber-300/50',
    platformFill: '#4c1d95',
    platformStroke: '#f5d0fe',
    waterTint: 'rgba(232, 121, 249, 0.44)'
  }
];

// Tọa độ tương đối trên Canvas (0..1) cho 5 chỗ ngồi quanh Hồ Tiên Giới
const CANVAS_SPOT_COORDS = [
  { x: 0.14, y: 0.72 },
  { x: 0.28, y: 0.42 },
  { x: 0.50, y: 0.30 },
  { x: 0.72, y: 0.42 },
  { x: 0.86, y: 0.72 }
];

let myId = null;
let latestState = null;
let hasEntered = false;
let lastBannerId = null;
let techFilter = 'all';

// Hạt linh khí trôi nổi trên Hồ Tiên Giới
const pondParticles = Array.from({ length: 34 }, (_, i) => ({
  x: Math.random(),
  y: Math.random(),
  r: 1.5 + (i % 3) * 1.1,
  vx: (Math.random() - 0.5) * 0.00035,
  vy: -0.00018 - Math.random() * 0.00025,
  alpha: 0.3 + Math.random() * 0.65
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

// Vòng lặp hoạt ảnh 60fps trên Canvas Hồ Tiên Giới
function drawImmortalPondFrame(nowMs) {
  const canvas = document.getElementById('immortalPondCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const t = nowMs * 0.001;

  // Bầu trời & mặt hồ tiên giới
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.42);
  skyGrad.addColorStop(0, '#1e1b4b');
  skyGrad.addColorStop(0.6, '#164e63');
  skyGrad.addColorStop(1, '#0f766e');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h * 0.42);

  const waterGrad = ctx.createLinearGradient(0, h * 0.36, 0, h);
  waterGrad.addColorStop(0, '#0e7490');
  waterGrad.addColorStop(0.5, '#083344');
  waterGrad.addColorStop(1, '#041726');
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, h * 0.36, w, h * 0.64);

  // Vòng sáng Đài Phi Thăng giữa hồ
  const centerX = w * 0.5;
  const centerY = h * 0.58;
  ctx.save();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
  ctx.lineWidth = 2;
  for (let ring = 1; ring <= 3; ring++) {
    const rad = 28 + ring * 22 + ((t * 14) % 22);
    ctx.globalAlpha = Math.max(0.08, 0.55 - ring * 0.14);
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, rad * 1.45, rad * 0.52, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Gợn sóng nước chuyển động
  ctx.save();
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.25)';
  ctx.lineWidth = 1.5;
  for (let row = 0; row < 6; row++) {
    const baseY = h * 0.44 + row * 28;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 24) {
      const y = baseY + Math.sin(x * 0.015 + t * 2.2 + row) * 3.5;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();

  // Hạt linh khí trôi nổi
  for (const pt of pondParticles) {
    pt.x += pt.vx;
    pt.y += pt.vy;
    if (pt.y < 0.08) { pt.y = 0.92; pt.x = Math.random(); }
    if (pt.x < 0) pt.x = 1;
    if (pt.x > 1) pt.x = 0;
    ctx.save();
    ctx.globalAlpha = pt.alpha * (0.65 + 0.35 * Math.sin(t * 3 + pt.x * 10));
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(pt.x * w, pt.y * h, pt.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Vẽ 5 chỗ ngồi quanh hồ & người chơi trên Canvas
  const playersMap = latestState?.players || {};
  const playerList = Object.values(playersMap);
  const spotScreenCoords = {};

  CANVAS_SPOT_COORDS.forEach((coord, idx) => {
    const sx = coord.x * w;
    const sy = coord.y * h + Math.sin(t * 2 + idx) * 2.5;
    spotScreenCoords[idx] = { x: sx, y: sy };

    const style = SPOT_STYLES[idx] || SPOT_STYLES[0];
    ctx.save();
    ctx.fillStyle = style.platformFill;
    ctx.strokeStyle = style.platformStroke;
    ctx.lineWidth = idx === 4 ? 3 : 2;
    ctx.beginPath();
    ctx.ellipse(sx, sy + 18, 42 + idx * 4, 13 + idx * 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Bậc ${idx + 1}`, sx, sy + 36);
    ctx.restore();
  });

  for (const p of playerList) {
    const sc = spotScreenCoords[p.dojoSpot ?? 0] || spotScreenCoords[0];
    const outfit = getOutfitObj(p.gender, p.outfitId);
    const rod = ROD_VISUALS[p.rodId] || ROD_VISUALS.thanh_truc;

    ctx.save();
    // Hào quang người chơi
    ctx.strokeStyle = p.tuLaKimThanActive ? '#c084fc' : outfit.trim;
    ctx.lineWidth = p.tuLaKimThanActive ? 3 : 1.5;
    ctx.beginPath();
    ctx.arc(sc.x, sc.y - 12, 22, 0, Math.PI * 2);
    ctx.stroke();

    // Thân đạo bào & đầu
    ctx.fillStyle = outfit.color;
    ctx.beginPath();
    ctx.moveTo(sc.x - 13, sc.y + 12);
    ctx.lineTo(sc.x, sc.y - 12);
    ctx.lineTo(sc.x + 13, sc.y + 12);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(sc.x, sc.y - 20, 8, 0, Math.PI * 2);
    ctx.fill();

    // Cần câu lắc nhẹ trên mặt hồ
    const bob = Math.sin(t * 3.2 + p.dojoSpot) * 0.08;
    const tipX = sc.x + Math.cos(-0.65 + bob) * 44;
    const tipY = sc.y - 10 + Math.sin(-0.65 + bob) * 44;
    ctx.strokeStyle = rod.main;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(sc.x + 6, sc.y - 6);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();

    // Dây câu xuống nước
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = 'rgba(241, 245, 249, 0.7)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(tipX, sc.y + 24);
    ctx.stroke();
    ctx.setLineDash([]);

    // Tên & cấp
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${p.name} (Cấp ${p.level ?? 0})`, sc.x, sc.y - 34);
    ctx.restore();
  }

  // Vẽ hiệu ứng chiêu thức & tia sét độ kiếp
  const effects = latestState?.visualEffects || [];
  effects.forEach((fx, i) => {
    const progress = Math.min(1, (nowMs - (fx.createdAt || nowMs)) / Math.max(400, fx.durationMs || 2400));
    const alpha = 1 - progress;
    const caster = fx.casterPlayerId ? playersMap[fx.casterPlayerId] : null;
    const target = fx.targetPlayerId ? playersMap[fx.targetPlayerId] : null;
    const startPt = caster ? (spotScreenCoords[caster.dojoSpot ?? 0] || { x: centerX, y: centerY }) : { x: centerX, y: centerY };
    const endPt = target ? (spotScreenCoords[target.dojoSpot ?? 0] || { x: centerX, y: centerY }) : { x: centerX, y: centerY };

    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);

    if (fx.kind === 'lightning') {
      // Tia sét độ kiếp hoặc phản phệ giáng xuống
      const lx = target ? endPt.x : centerX;
      const ly = target ? endPt.y - 12 : centerY - 12;
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(lx - 18, 12);
      ctx.lineTo(lx + 8, ly * 0.45);
      ctx.lineTo(lx - 10, ly * 0.55);
      ctx.lineTo(lx, ly);
      ctx.stroke();

      ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
      ctx.beginPath();
      ctx.arc(lx, ly, 16 + progress * 34, 0, Math.PI * 2);
      ctx.fill();
    } else if (fx.kind === 'skill') {
      const col = getEffectColor(fx.effectKey);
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
      const bx = target ? endPt.x : (centerX + ((i - 1) * 90));
      const by = Math.max(26, (target ? endPt.y : centerY) - 48 - progress * 16);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(bx - 75, by - 12, 150, 20);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(bx - 75, by - 12, 150, 20);
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(fx.label, bx, by + 2);
    }

    ctx.restore();
  });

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

  // Hiển thị cá đang bay lên trên mặt hồ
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
      tribEl.innerHTML = `<span class="text-amber-300 font-black">⚡ ${tribulationPlayers.map(p => `${escapeHtml(p.name)} (Cấp ${p.level})`).join(', ')} đang độ kiếp trên Đài Phi Thăng — thiên lôi giáng xuống!</span>`;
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

  // Danh sách công pháp đầy đủ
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
          <span class="text-[10px] text-slate-500">Bậc ${idx + 1}/5</span>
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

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
  { cardClass: 'bg-slate-950/75 border-emerald-500/35', badgeClass: 'bg-emerald-500/20 text-emerald-300', platformFill: '#1e293b', platformStroke: '#34d399', fxName: '🌿 Bọt ngọc & lá trôi' },
  { cardClass: 'bg-slate-950/80 border-cyan-500/45', badgeClass: 'bg-cyan-500/20 text-cyan-300', platformFill: '#0f172a', platformStroke: '#22d3ee', fxName: '❄️ Tinh thể sương băng' },
  { cardClass: 'bg-indigo-950/55 border-indigo-400/50', badgeClass: 'bg-indigo-500/25 text-indigo-200', platformFill: '#1e1b4b', platformStroke: '#818cf8', fxName: '🔮 Vòng linh huyền hải' },
  { cardClass: 'bg-amber-950/35 border-amber-400/60', badgeClass: 'bg-amber-400/20 text-amber-200', platformFill: '#451a03', platformStroke: '#fbbf24', fxName: '✨ Vân khí kim loan' },
  { cardClass: 'bg-gradient-to-b from-purple-950/80 via-fuchsia-950/55 to-amber-950/45 border-2 border-amber-300', badgeClass: 'bg-amber-400/25 text-amber-200', platformFill: '#4c1d95', platformStroke: '#f5d0fe', fxName: '🪷 Liên hoa & tiên tọa' }
];

const SPOT_3D_COORDS = [
  [-6.8, 0.2, 4.2],
  [-4.6, 0.2, -3.2],
  [0.0, 0.2, 6.2],
  [4.6, 0.2, -3.2],
  [6.8, 0.2, 4.2]
];

let myId = null;
let latestState = null;
let hasEntered = false;
let lastBannerId = null;
let techFilter = 'all';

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

function renderDetailedCultivatorSvg(gender, outfitId, hairColor, size = 64, rodId = null, spotId = 0) {
  const outfit = getOutfitObj(gender, outfitId);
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
    </svg>
  `;
}

function getTierCardStyle(tier) {
  if (tier === 'jackpot') return 'bg-gradient-to-br from-amber-500/30 to-rose-600/30 border-amber-400';
  if (tier === 'mythic') return 'bg-purple-950/60 border-purple-400/70';
  if (tier === 'rare') return 'bg-cyan-950/50 border-cyan-400/50';
  return 'bg-slate-900/90 border-slate-700';
}

function syncOutfitOptions(selectedId) {
  const genderEl = document.getElementById('genderSelect');
  const sel = document.getElementById('outfitSelect');
  if (!genderEl || !sel) return;
  const list = OUTFITS_CLIENT[genderEl.value] || OUTFITS_CLIENT.male;
  sel.innerHTML = list.map(o => `<option value="${escapeHtml(o.id)}">${escapeHtml(o.label)}</option>`).join('');
  if (selectedId && list.some(o => o.id === selectedId)) {
    sel.value = selectedId;
  }
  updatePreviewAvatar();
}

function updatePreviewAvatar() {
  const gender = document.getElementById('genderSelect')?.value || 'male';
  const outfitId = document.getElementById('outfitSelect')?.value || 'm1';
  const hairColor = document.getElementById('hairColorInput')?.value || '#1e293b';
  const box = document.getElementById('previewAvatarBox');
  if (box) box.innerHTML = renderDetailedCultivatorSvg(gender, outfitId, hairColor, 76);
}

function openAvatarModal() {
  const me = latestState?.players?.[myId];
  if (me) {
    document.getElementById('nameInput').value = me.name || '';
    document.getElementById('genderSelect').value = me.gender || 'male';
    document.getElementById('hairColorInput').value = me.hairColor || '#1e293b';
    syncOutfitOptions(me.outfitId);
  }
  document.getElementById('avatarModal')?.classList.remove('hidden');
}

function enterWorld() {
  const nameInput = document.getElementById('nameInput');
  const genderEl = document.getElementById('genderSelect');
  const outfitEl = document.getElementById('outfitSelect');
  const hairEl = document.getElementById('hairColorInput');

  const payload = {
    name: (nameInput?.value || '').trim() || 'Tu Sĩ',
    gender: genderEl?.value || 'male',
    outfitId: outfitEl?.value || 'm1',
    hairColor: hairEl?.value || '#1e293b'
  };

  if (!hasEntered) {
    socket.emit('enterWorld', payload);
    hasEntered = true;
  } else {
    socket.emit('updateAvatar', payload);
  }
  document.getElementById('avatarModal')?.classList.add('hidden');
}

socket.on('entered', ({ id }) => {
  myId = id;
  document.getElementById('avatarModal')?.classList.add('hidden');
});

socket.on('connect', () => {
  if (hasEntered) {
    const name = (document.getElementById('nameInput')?.value || '').trim() || 'Tu Sĩ';
    const gender = document.getElementById('genderSelect')?.value || 'male';
    const outfitId = document.getElementById('outfitSelect')?.value || 'm1';
    const hairColor = document.getElementById('hairColorInput')?.value || '#1e293b';
    socket.emit('enterWorld', { name, gender, outfitId, hairColor });
  }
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

function setTechFilter(mode) {
  techFilter = mode;
  const map = { all: 'filterAllBtn', rare4: 'filterRare4Btn', learned: 'filterLearnedBtn' };
  for (const [k, id] of Object.entries(map)) {
    const el = document.getElementById(id);
    if (!el) continue;
    el.className = k === mode
      ? 'px-2.5 py-1 rounded-lg bg-rose-600 text-white transition'
      : 'px-2.5 py-1 rounded-lg text-slate-300 hover:text-white transition';
  }
  if (latestState) renderAll(latestState);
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

function updatePkButtonState() {
  const playersMap = latestState?.players || {};
  const me = myId ? playersMap[myId] : null;
  const rivalId = document.getElementById('pkTargetSelect')?.value;
  const rival = rivalId ? playersMap[rivalId] : null;
  const btn = document.getElementById('killRivalBtn');
  const infoEl = document.getElementById('pkEligibilityText');
  if (!btn || !infoEl) return;

  if (!me || !rival) {
    btn.disabled = true;
    infoEl.textContent = 'Mở khi cấp thấp hơn bị đối thủ cấp cao hơn cướp từ 2 cá trở lên; thua trừ 1 cấp.';
    return;
  }

  const stolenCount = (me.stolenFromBy && me.stolenFromBy[rival.id]) || 0;
  const isLowerLevel = (me.level ?? 0) < (rival.level ?? 0);
  const eligible = Boolean(!me.isDead && !rival.isDead && isLowerLevel && stolenCount >= 2);
  btn.disabled = !eligible;
  infoEl.innerHTML = `Bị <b>${escapeHtml(rival.name)}</b> (Cấp ${rival.level}) cướp: <b>${stolenCount}/2+</b> • Bạn: <b>Cấp ${me.level}</b>`;
}

function renderSkillBanner(banner) {
  const overlay = document.getElementById('skillBannerOverlay');
  const box = document.getElementById('skillBannerBox');
  if (!overlay || !box) return;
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
    headerAscendBtn?.classList.remove('hidden');
    stageAscendBtn?.classList.remove('hidden');
    if (headerAscendBtn) headerAscendBtn.textContent = `⚡ ĐỘ KIẾP PHI THĂNG LÊN CẤP ${nextLvl}!`;
    if (stageAscendBtn) stageAscendBtn.textContent = `⚡ ĐỘ KIẾP (CẤP ${nextLvl})`;
  } else {
    headerAscendBtn?.classList.add('hidden');
    stageAscendBtn?.classList.add('hidden');
  }

  const catchFeed = document.getElementById('pondCatchFeed');
  if (catchFeed) {
    const tribBadges = activeTribulations.map(tr =>
      `<div class="px-3 py-1 rounded-xl bg-amber-950/90 border border-amber-400 text-amber-200 text-[11px] font-black shadow">⚡ ${escapeHtml(tr.playerName)} đang độ kiếp lên Cấp ${tr.targetLevel} (${tr.secondsLeft}s)...</div>`
    );
    const recentCatchLogs = (state.worldLogs || [])
      .filter(l => l.text.includes('câu lên') || l.text.includes('bỏ giỏ') || l.text.includes('Đài Phi Thăng'))
      .slice(0, 1)
      .map(l => `<div class="px-3 py-1 rounded-xl bg-slate-950/85 border border-cyan-400/40 text-cyan-100 text-[11px] font-bold">${escapeHtml(l.text)}</div>`);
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
      tribEl.innerHTML = `<span class="text-amber-300 font-black">⚡ ${activeTribulations.map(t => `${escapeHtml(t.playerName)} đang độ kiếp lên Cấp ${t.targetLevel} (${t.secondsLeft}s)`).join(', ')}</span>`;
    } else if (me?.readyToAscend) {
      tribEl.innerHTML = `<span class="text-amber-300 font-black">🌟 Đã đủ linh khí! Hãy bấm Độ Kiếp Phi Thăng lên Đài Phi Thăng!</span>`;
    } else {
      tribEl.textContent = 'Đủ linh khí hãy bấm Độ Kiếp Phi Thăng lên Đài Phi Thăng: 40% thành công, 40% trừ 400 linh khí, 20% thân tử đạo tiêu.';
    }
  }

  const deathModal = document.getElementById('deathModal');
  if (me && (me.isDead || (me.hp || 0) <= 0)) {
    const deathMsgEl = document.getElementById('deathModalMessage');
    if (deathMsgEl) deathMsgEl.textContent = `${me.name} đạo hữu không tranh nổi với thiên đạo, âu cũng là số`;
    deathModal?.classList.remove('hidden');
  } else {
    deathModal?.classList.add('hidden');
  }

  if (me) {
    const outfitObj = getOutfitObj(me.gender, me.outfitId);
    document.getElementById('headerAvatarBox').innerHTML = renderDetailedCultivatorSvg(me.gender, me.outfitId, me.hairColor, 48);
    document.getElementById('myNameText').textContent = `${me.name} • ${outfitObj.label}`;
    document.getElementById('myLevelBadge').textContent = `Cấp ${me.level ?? 0}`;
    document.getElementById('myRealmBadge').textContent = me.realmName || 'Tu sĩ';
    document.getElementById('myPowerBadge').textContent = `Chiến lực: ${me.powerScore ?? 10}`;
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

  const castBtn = document.getElementById('castBtn');
  if (castBtn) {
    const alreadyFishing = me ? activeCatches.some(c => c.ownerId === me.id) : false;
    castBtn.disabled = Boolean(!me || me.isDead || me.isAscensionTribulation || alreadyFishing);
  }

  const adminPanel = document.getElementById('adminPanel');
  const blessSelect = document.getElementById('blessTargetSelect');
  if (me && me.isAdmin && adminPanel && blessSelect) {
    adminPanel.classList.remove('hidden');
    const prevBless = blessSelect.value;
    blessSelect.innerHTML = playerList.map(p => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)} (Cấp ${p.level})</option>`).join('');
    if (prevBless && playersMap[prevBless]) blessSelect.value = prevBless;
  } else if (adminPanel) {
    adminPanel.classList.add('hidden');
  }

  const attackSelect = document.getElementById('attackTargetSelect');
  const pkSelect = document.getElementById('pkTargetSelect');
  const otherPlayers = playerList.filter(p => p.id !== myId);

  if (attackSelect) {
    const prevTarget = attackSelect.value;
    attackSelect.innerHTML = otherPlayers.length > 0
      ? otherPlayers.map(p => `<option value="${escapeHtml(p.id)}">Mục tiêu: ${escapeHtml(p.name)} (Cấp ${p.level})</option>`).join('')
      : '<option value="">Tụ lực xung quanh</option>';
    if (prevTarget && otherPlayers.some(p => p.id === prevTarget)) attackSelect.value = prevTarget;
  }

  if (pkSelect) {
    const prevPkTarget = pkSelect.value;
    pkSelect.innerHTML = otherPlayers.length > 0
      ? otherPlayers.map(p => {
          const stolenCnt = (me?.stolenFromBy && me.stolenFromBy[p.id]) || 0;
          return `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)} (Cấp ${p.level} • Cướp: ${stolenCnt})</option>`;
        }).join('')
      : '<option value="">Chưa có đối thủ</option>';
    if (prevPkTarget && otherPlayers.some(p => p.id === prevPkTarget)) pkSelect.value = prevPkTarget;
  }
  updatePkButtonState();

  const shieldBtn = document.getElementById('tuLaShieldBtn');
  if (shieldBtn) {
    if (!me) {
      shieldBtn.disabled = true;
    } else if (me.tuLaKimThanActive) {
      shieldBtn.textContent = '🛡️ Tu la kim thân: ĐANG BẬT (1 LẦN)';
      shieldBtn.disabled = true;
    } else if (me.tuLaKimThanUsed) {
      shieldBtn.textContent = '🛡️ Tu la kim thân: ĐÃ DÙNG';
      shieldBtn.disabled = true;
    } else {
      shieldBtn.textContent = '🛡️ Bật Tu la kim thân (1 lần • -45 MP)';
      shieldBtn.disabled = false;
    }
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
      return `
        <div class="bg-slate-950/85 border ${learned ? 'border-rose-500/50' : 'border-slate-800'} rounded-2xl p-3 flex flex-col justify-between space-y-2">
          <div>
            <div class="flex items-center justify-between gap-1">
              <span class="font-black text-rose-300">${escapeHtml(t.name)}</span>
              <span class="px-2 py-0.5 rounded bg-slate-800 text-cyan-200 font-black text-[10px]">Cấp ${t.minLevel}+</span>
            </div>
            <div class="text-[11px] text-slate-300 mt-1">Uy lực: <b class="text-rose-400">${t.damage}</b> • <b class="text-sky-300">${t.mpCost} MP</b></div>
            <div class="text-[10px] text-cyan-300/90 mt-0.5">${escapeHtml(getEffectBadge(t.effectKey))}</div>
          </div>
          <button onclick="castAttackTechnique('${escapeHtml(t.id)}')" ${canCast ? '' : 'disabled'}
            class="w-full py-1.5 rounded-xl font-black text-[11px] bg-gradient-to-r from-rose-600 to-red-500 text-white disabled:opacity-35">
            ${!learned ? 'Chưa có công pháp' : (!enoughLevel ? `Cần cấp ${t.minLevel}` : (!enoughMp ? 'Thiếu MP' : `⚔️ Tung ${escapeHtml(t.name)}`))}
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
            <div class="font-black text-purple-300">🛡️ ${escapeHtml(t.name)}</div>
            <div class="text-[11px] text-slate-300 mt-1">Chống 1 đòn • <b class="text-sky-300">${t.mpCost} MP</b></div>
          </div>
          <button onclick="activateTuLaKimThan()" ${canUse ? '' : 'disabled'}
            class="w-full py-1.5 rounded-xl font-black text-[11px] bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white disabled:opacity-35">
            🛡️ Bật Tu la kim thân
          </button>
        </div>
      `;
    })
  ].join('');

  document.getElementById('fishingStageGrid').innerHTML = dojos.map((d, idx) => {
    const spotStyle = SPOT_STYLES[idx] || SPOT_STYLES[0];
    const holder = playerList.find(p => p.dojoSpot === d.id);
    if (!holder) {
      return `
        <div class="${spotStyle.cardClass} border border-dashed rounded-2xl p-2.5 flex flex-col items-center justify-between min-h-[126px] text-center">
          <span class="px-2 py-0.5 rounded-full text-[10px] font-black ${spotStyle.badgeClass}">${escapeHtml(d.tierLabel)}</span>
          <div class="text-[11px] font-black text-cyan-200">${escapeHtml(d.name)}</div>
          <span class="text-[10px] text-slate-400">Chỗ trống</span>
        </div>
      `;
    }
    return `
      <div class="${spotStyle.cardClass} border rounded-2xl p-2 flex flex-col justify-between min-h-[126px]">
        <div class="flex items-center justify-between text-[10px] font-black">
          <span class="text-cyan-200 truncate">${escapeHtml(d.name)}</span>
          <span class="text-amber-300">Cấp ${holder.level}</span>
        </div>
        <div class="flex items-center gap-2 my-0.5">
          ${renderDetailedCultivatorSvg(holder.gender, holder.outfitId, holder.hairColor, 54, holder.rodId, idx)}
          <div class="text-[10px] leading-tight">
            <div class="font-bold text-white truncate">${escapeHtml(holder.name)}</div>
            <div class="text-rose-300">HP ${fmt(holder.hp)}</div>
            <div class="text-sky-300">MP ${fmt(holder.mp)}</div>
          </div>
        </div>
        <div class="text-[10px] font-black text-amber-300 text-right">${fmt(holder.coins)} xu</div>
      </div>
    `;
  }).join('');

  const stealTargets = activeCatches.filter(c => c.ownerId !== myId);
  const stealSection = document.getElementById('stealAlertSection');
  if (stealTargets.length > 0 && me && !me.isDead) {
    stealSection?.classList.remove('hidden');
    document.getElementById('activeCatchesList').innerHTML = stealTargets.map(c => {
      const ownerObj = playersMap[c.ownerId];
      const isHigherLevel = (me.level ?? 0) > (ownerObj?.level ?? 0);
      return `
        <div class="flex items-center justify-between gap-2 bg-slate-900 border border-rose-500/40 rounded-xl p-2.5">
          <div>
            <div class="font-bold text-white">${escapeHtml(c.fish.icon)} ${escapeHtml(c.fish.name)} (${fmt(c.fish.price)} xu)</div>
            <div class="text-[11px] text-rose-200">Của ${escapeHtml(c.ownerName)} • Còn ${c.secondsLeft}s</div>
          </div>
          <button onclick="stealCatch('${escapeHtml(c.catchId)}')" ${isHigherLevel ? '' : 'disabled'}
            class="px-3 py-1.5 rounded-xl bg-rose-600 text-white font-black text-[11px] disabled:opacity-40">
            ${isHigherLevel ? '⚔️ Cướp cá' : 'Cần cao cấp hơn'}
          </button>
        </div>
      `;
    }).join('');
  } else {
    stealSection?.classList.add('hidden');
  }

  document.getElementById('dojoSpotsGrid').innerHTML = dojos.map((d, idx) => {
    const spotStyle = SPOT_STYLES[idx] || SPOT_STYLES[0];
    const holder = playerList.find(p => p.dojoSpot === d.id);
    const isMine = holder && holder.id === myId;
    const canPush = me && !me.isDead && holder && !isMine && (me.powerScore ?? 0) > (holder.powerScore ?? 0);
    return `
      <div class="${spotStyle.cardClass} border rounded-2xl p-2.5 flex flex-col justify-between space-y-2">
        <div>
          <div class="flex items-center justify-between">
            <span class="font-black text-cyan-200 truncate">${escapeHtml(d.name)}</span>
            <span class="px-1.5 py-0.5 rounded-full ${spotStyle.badgeClass} font-black">+${Math.round((d.rateBonus || 0) * 100)}%</span>
          </div>
          <div class="text-[10px] text-slate-400 mt-1">${holder ? `<b class="text-white">${escapeHtml(holder.name)}</b> (Cấp ${holder.level})` : 'Chỗ trống'}</div>
        </div>
        <button onclick="claimDojoSpot(${d.id})" ${!me || me.isDead || isMine || (holder && !canPush) ? 'disabled' : ''}
          class="w-full py-1.5 rounded-xl font-black text-[11px] bg-amber-400 text-slate-950 disabled:opacity-40">
          ${isMine ? '✓ Đang ngồi' : (!holder ? '🪷 Ngồi chỗ này' : (canPush ? '💥 Đẩy & Giành' : 'Tu vi chưa đủ'))}
        </button>
      </div>
    `;
  }).join('');

  document.getElementById('outfitPacksGrid').innerHTML = outfitPacks.map(pk => {
    const owned = me?.ownedPacks?.includes(pk.id);
    const equipped = me?.equippedPackId === pk.id;
    const canAfford = me && (me.coins || 0) >= pk.price;
    const previewOutfitId = me?.gender === 'female' ? pk.femaleId : pk.maleId;
    return `
      <div class="bg-slate-950/85 border ${equipped ? 'border-amber-400' : 'border-slate-800'} rounded-2xl p-3 flex flex-col justify-between space-y-2">
        <div class="space-y-1">
          <div class="flex justify-center">${renderDetailedCultivatorSvg(me?.gender || 'male', previewOutfitId, me?.hairColor || '#1e293b', 56)}</div>
          <div class="font-black text-white text-center">${escapeHtml(pk.packName)}</div>
          <div class="text-[10px] text-cyan-300 text-center">+${Math.round((pk.rateBonus || 0) * 100)}% cá • +${pk.powerBonus || 0} lực</div>
        </div>
        <button onclick="buyOrEquipPack('${escapeHtml(pk.id)}')" ${!me || me.isDead || equipped || (!owned && !canAfford) ? 'disabled' : ''}
          class="w-full py-1.5 rounded-xl font-black text-[11px] bg-amber-400 text-slate-950 disabled:opacity-40">
          ${equipped ? '✓ Đang mặc' : (owned ? '👘 Mặc gói này' : (canAfford ? `🛒 Mua (${fmt(pk.price)} xu)` : `${fmt(pk.price)} xu`))}
        </button>
      </div>
    `;
  }).join('');

  document.getElementById('rodsGrid').innerHTML = rods.map(r => {
    const owned = me?.ownedRods?.includes(r.id);
    const equipped = me?.rodId === r.id;
    const canAfford = me && (me.coins || 0) >= r.price;
    return `
      <div class="bg-slate-950/80 border ${equipped ? 'border-amber-400' : 'border-slate-800'} rounded-2xl p-3 flex flex-col justify-between space-y-2">
        <div>
          <div class="font-black" style="color:${escapeHtml(r.color || '#38bdf8')}">${escapeHtml(r.name)}</div>
          <div class="text-[10px] text-cyan-300">+${Math.round((r.rateBonus || 0) * 100)}% cá • ${r.price === 0 ? 'Khởi đầu' : fmt(r.price) + ' xu'}</div>
          <p class="text-[11px] text-slate-400 mt-1">${escapeHtml(r.ability || '')}</p>
        </div>
        <button onclick="buyOrEquipRod('${escapeHtml(r.id)}')" ${!me || me.isDead || equipped || (!owned && !canAfford) ? 'disabled' : ''}
          class="w-full py-1.5 rounded-xl font-black text-[11px] bg-amber-400 text-slate-950 disabled:opacity-40">
          ${equipped ? '✓ Đang dùng' : (owned ? '🪄 Trang bị' : (canAfford ? `🛒 Mua (${fmt(r.price)} xu)` : `${fmt(r.price)} xu`))}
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
        isCurrent ? 'bg-purple-600/30 border border-purple-400 text-white font-black' : (reached ? 'text-emerald-300' : 'text-slate-500')
      }">
        <span>Cấp ${r.level}. ${escapeHtml(r.name)}</span>
        <span>${fmt(r.expReq)}</span>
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
      <div class="font-bold text-white truncate">${f.id}. ${escapeHtml(f.name)}</div>
      <div class="text-[10px] text-cyan-300">${f.chance}% • +${f.exp} EXP</div>
    </div>
  `).join('');
}

// Khởi tạo 3D bằng Three.js (tự động fallback sang 2D canvas nếu CDN lỗi)
async function initPond3DScene() {
  const container = document.getElementById('pond3dContainer');
  if (!container) return;

  try {
    const [THREE, { OrbitControls }] = await Promise.all([
      import('https://unpkg.com/three@0.170.0/build/three.module.js'),
      import('https://unpkg.com/three@0.170.0/examples/jsm/controls/OrbitControls.js')
    ]);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#070d1f');
    scene.fog = new THREE.FogExp2('#070d1f', 0.02);

    const w = container.clientWidth || 960;
    const h = container.clientHeight || 390;
    const camera = new THREE.PerspectiveCamera(48, w / h, 0.1, 120);
    camera.position.set(0, 11.5, 16.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI * 0.46;
    controls.target.set(0, 0.8, 0);

    scene.add(new THREE.AmbientLight('#bae6fd', 0.9));
    const dirLight = new THREE.DirectionalLight('#fef08a', 1.6);
    dirLight.position.set(8, 18, 10);
    scene.add(dirLight);

    const water = new THREE.Mesh(
      new THREE.CircleGeometry(9.2, 64),
      new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.25, metalness: 0.3 })
    );
    water.rotation.x = -Math.PI / 2;
    scene.add(water);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(9.3, 0.35, 12, 64),
      new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.6 })
    );
    rim.rotation.x = -Math.PI / 2;
    rim.position.y = 0.15;
    scene.add(rim);

    const altarBase = new THREE.Mesh(
      new THREE.CylinderGeometry(2.3, 2.8, 0.55, 32),
      new THREE.MeshStandardMaterial({ color: '#1e1b4b', emissive: '#312e81', emissiveIntensity: 0.4 })
    );
    altarBase.position.y = 0.28;
    scene.add(altarBase);

    const altarRing = new THREE.Mesh(
      new THREE.RingGeometry(1.4, 2.05, 32),
      new THREE.MeshBasicMaterial({ color: '#facc15', side: THREE.DoubleSide })
    );
    altarRing.rotation.x = -Math.PI / 2;
    altarRing.position.y = 0.58;
    scene.add(altarRing);

    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.4, 18, 24, 1, true),
      new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.28, side: THREE.DoubleSide })
    );
    pillar.position.set(0, 9, 0);
    pillar.visible = false;
    scene.add(pillar);

    SPOT_3D_COORDS.forEach(([x, y, z], idx) => {
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(1.0, 1.2, 0.28, 20),
        new THREE.MeshStandardMaterial({ color: idx === 4 ? '#7e22ce' : '#1e293b' })
      );
      pad.position.set(x, y, z);
      scene.add(pad);
    });

    const meshes = new Map();
    function getCultivatorMesh(p) {
      if (meshes.has(p.id)) return meshes.get(p.id);
      const grp = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.ConeGeometry(0.46, 1.2, 16),
        new THREE.MeshStandardMaterial({ color: p.gender === 'female' ? '#ec4899' : '#0ea5e9' })
      );
      body.position.y = 0.9;
      grp.add(body);
      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 16, 16),
        new THREE.MeshStandardMaterial({ color: '#fde68a' })
      );
      head.position.y = 1.68;
      grp.add(head);
      scene.add(grp);
      meshes.set(p.id, grp);
      return grp;
    }

    window.addEventListener('resize', () => {
      const nw = container.clientWidth || 960;
      const nh = container.clientHeight || 390;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });

    const clock = new THREE.Clock();
    function loop3D() {
      requestAnimationFrame(loop3D);
      const t = clock.getElapsedTime();
      const playersMap = latestState?.players || {};
      const activeIds = new Set(Object.keys(playersMap));

      for (const [id, m] of meshes.entries()) {
        if (!activeIds.has(id)) {
          scene.remove(m);
          meshes.delete(id);
        }
      }

      let anyAsc = false;
      for (const p of Object.values(playersMap)) {
        const m = getCultivatorMesh(p);
        if (p.isAscensionTribulation) {
          anyAsc = true;
          m.position.set(0, 1.3 + Math.sin(t * 7) * 0.2, 0);
          m.rotation.y = t * 2.2;
        } else {
          const [sx, sy, sz] = SPOT_3D_COORDS[p.dojoSpot ?? 0] || SPOT_3D_COORDS[0];
          m.position.set(sx, sy + 0.15, sz);
          m.rotation.y = Math.atan2(-sx, -sz);
        }
      }

      altarRing.rotation.z = t * (anyAsc ? 2.5 : 0.5);
      pillar.visible = anyAsc;
      controls.update();
      renderer.render(scene, camera);
    }
    loop3D();
  } catch (e) {
    console.warn('Fallback 2D pond:', e);
    const c = document.createElement('canvas');
    c.width = container.clientWidth || 960;
    c.height = container.clientHeight || 390;
    c.className = 'w-full h-full block';
    container.innerHTML = '';
    container.appendChild(c);
    const ctx = c.getContext('2d');
    function loop2D(now) {
      requestAnimationFrame(loop2D);
      const t = (now || 0) * 0.001;
      ctx.fillStyle = '#071329';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = '#0369a1';
      ctx.beginPath();
      ctx.ellipse(c.width * 0.5, c.height * 0.56, c.width * 0.38, c.height * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(c.width * 0.5, c.height * 0.52, 62 + Math.sin(t * 2) * 3, 24, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    loop2D(0);
  }
}

syncOutfitOptions();
initPond3DScene();
socket.on('stateUpdate', renderAll);

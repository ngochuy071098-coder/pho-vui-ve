const socket = io();

const OUTFITS_CLIENT = {
  male: [
    { id: 'm1', label: 'Đạo bào thanh phong', color: '#0284c7', trim: '#bae6fd' },
    { id: 'm2', label: 'Huyền giáp hộ thể', color: '#334155', trim: '#94a3b8' },
    { id: 'm3', label: 'Tiên bào vân long', color: '#d97706', trim: '#fde68a' },
    { id: 'm4', label: 'Hỗn độn chí tôn bào', color: '#6d28d9', trim: '#e9d5ff' }
  ],
  female: [
    { id: 'f1', label: 'Váy tiên lưu vân', color: '#06b6d4', trim: '#cffafe' },
    { id: 'f2', label: 'Phượng vũ chiến y', color: '#be123c', trim: '#fecdd3' },
    { id: 'f3', label: 'Ngọc liên linh sam', color: '#059669', trim: '#a7f3d0' },
    { id: 'f4', label: 'Cửu thiên huyền nữ y', color: '#9333ea', trim: '#f3e8ff' }
  ]
};

const ROD_COLORS = {
  thanh_truc: '#4ade80',
  huyen_thiet: '#cbd5e1',
  long_cot: '#fb923c',
  cuu_thien: '#38bdf8',
  hon_don: '#c084fc'
};

let myId = null;
let latestState = null;
let hasEntered = false;
let lastBannerId = null;

function fmt(n) {
  return Number(n || 0).toLocaleString('vi-VN');
}

function getOutfitObj(gender, outfitId) {
  const list = OUTFITS_CLIENT[gender === 'female' ? 'female' : 'male'];
  return list.find(o => o.id === outfitId) || list[0];
}

function renderSeatedAnglerSvg(player, size = 66) {
  const outfit = getOutfitObj(player?.gender, player?.outfitId);
  const rodColor = ROD_COLORS[player?.rodId] || '#4ade80';
  const hairColor = player?.hairColor || '#1e293b';
  const isFemale = player?.gender === 'female';
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 80 80" class="shrink-0">
      <ellipse cx="42" cy="70" rx="28" ry="6" fill="#0ea5e9" fill-opacity="0.35" class="anim-ripple"/>
      <ellipse cx="42" cy="70" rx="18" ry="3.5" fill="#7dd3fc" fill-opacity="0.5" class="anim-ripple"/>
      <path d="M16 58 Q26 42 36 58 Z" fill="${outfit.color}" stroke="${outfit.trim}" stroke-width="1.5"/>
      <path d="M22 58 L38 62" stroke="${outfit.color}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="28" cy="26" r="9.5" fill="#fde68a"/>
      ${isFemale
        ? `<path d="M18 25 C18 13, 38 13, 38 25 L40 38 L17 38 Z" fill="${hairColor}"/>`
        : `<path d="M18 24 C18 13, 38 13, 38 24 C36 18, 20 18, 18 24 Z" fill="${hairColor}"/>`
      }
      <circle cx="25" cy="26" r="1.4" fill="#0f172a"/>
      <circle cx="32" cy="26" r="1.4" fill="#0f172a"/>
      <g class="anim-rod-bob">
        <line x1="30" y1="44" x2="68" y2="18" stroke="${rodColor}" stroke-width="3" stroke-linecap="round"/>
        <line x1="68" y1="18" x2="68" y2="68" stroke="#e2e8f0" stroke-width="1.2" stroke-dasharray="3 2"/>
      </g>
    </svg>
  `;
}

function renderAvatarBadgeSvg(gender, outfitId, hairColor, size = 46) {
  const outfit = getOutfitObj(gender, outfitId);
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 64 64" class="rounded-2xl bg-slate-800 border border-slate-700 shrink-0">
      <circle cx="32" cy="22" r="10" fill="#fde68a"/>
      <path d="M21 20 C21 10, 43 10, 43 20 C41 15, 23 15, 21 20 Z" fill="${hairColor || '#1e293b'}"/>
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
  sel.innerHTML = list.map(o => `<option value="${o.id}">${o.label}</option>`).join('');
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

function revivePlayer() {
  socket.emit('revivePlayer');
}

function adminBlessExp() {
  const targetId = document.getElementById('blessTargetSelect')?.value;
  if (!targetId) return;
  socket.emit('adminBlessExp', targetId);
}

function recoverMpWithExp() {
  socket.emit('recoverMpWithExp');
}

function activateTuLaKimThan() {
  socket.emit('activateTuLaKimThan');
}

function castAttackTechnique(techId) {
  const targetId = document.getElementById('attackTargetSelect')?.value || null;
  socket.emit('castAttackTechnique', { techId, targetId });
}

function buyOrEquipRod(rodId) {
  socket.emit('buyOrEquipRod', rodId);
}

function claimDojoSpot(spotId) {
  socket.emit('claimDojoSpot', spotId);
}

function castLine() {
  socket.emit('castLine');
}

function stealCatch(catchId) {
  socket.emit('stealCatch', catchId);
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

  // Bảng thông báo khi HP về 0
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

  // Header & thanh HP / MP
  if (me) {
    const outfitObj = getOutfitObj(me.gender, me.outfitId);
    document.getElementById('headerAvatarBox').innerHTML = renderAvatarBadgeSvg(me.gender, me.outfitId, me.hairColor, 46);
    document.getElementById('myNameText').textContent = `${me.name} • ${outfitObj.label}`;
    document.getElementById('myLevelBadge').textContent = `Cấp ${me.level || 1}`;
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

  // Bảng Admin: Tiên đạo ban phước (+500 linh khí)
  const adminPanel = document.getElementById('adminPanel');
  const blessSelect = document.getElementById('blessTargetSelect');
  if (me && me.isAdmin) {
    adminPanel.classList.remove('hidden');
    const prevBless = blessSelect.value;
    blessSelect.innerHTML = playerList
      .map(p => `<option value="${p.id}">${p.name} (Cấp ${p.level} • ${fmt(p.exp)} linh khí)</option>`)
      .join('');
    if (prevBless && playersMap[prevBless]) blessSelect.value = prevBless;
  } else {
    adminPanel.classList.add('hidden');
  }

  // Mục tiêu tung công pháp
  const attackSelect = document.getElementById('attackTargetSelect');
  const prevTarget = attackSelect.value;
  const otherPlayers = playerList.filter(p => p.id !== myId);
  attackSelect.innerHTML = otherPlayers.length > 0
    ? otherPlayers.map(p => `<option value="${p.id}">Mục tiêu: ${p.name} (Cấp ${p.level} • HP ${fmt(p.hp)})</option>`).join('')
    : '<option value="">Tụ lực xung quanh</option>';
  if (prevTarget && otherPlayers.some(p => p.id === prevTarget)) attackSelect.value = prevTarget;

  // Nút bật Tu la kim thân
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

  // Danh sách 6 công pháp tấn công + 1 công pháp phòng ngự
  const attackTechs = techniques.filter(t => t.type === 'ATTACK');
  const defenseTechs = techniques.filter(t => t.type === 'DEFENSE');
  document.getElementById('techniquesGrid').innerHTML = [
    ...attackTechs.map(t => {
      const learned = me?.learnedTechs?.includes(t.id);
      const enoughLevel = (me?.level || 1) >= t.minLevel;
      const enoughMp = (me?.mp || 0) >= t.mpCost;
      const canCast = Boolean(me && !me.isDead && learned && enoughLevel && enoughMp);
      return `
        <div class="bg-slate-950/80 border ${learned ? 'border-rose-500/50' : 'border-slate-800'} rounded-2xl p-3 flex flex-col justify-between space-y-2">
          <div>
            <div class="flex items-center justify-between gap-1">
              <span class="font-black text-rose-300">${t.name}</span>
              <span class="px-2 py-0.5 rounded bg-slate-800 text-amber-300 font-black text-[10px]">Cấp ${t.minLevel}+</span>
            </div>
            <div class="text-[11px] text-slate-300 mt-1">Uy lực: <b class="text-rose-400">${t.damage}</b> • Tiêu hao: <b class="text-sky-300">${t.mpCost} MP</b></div>
            <div class="text-[10px] text-slate-400 mt-0.5">Câu rơi: ${t.dropChance}% • ${learned ? '<span class="text-emerald-300">Đã học</span>' : '<span class="text-slate-500">Chưa câu được</span>'}</div>
          </div>
          <button onclick="castAttackTechnique('${t.id}')" ${canCast ? '' : 'disabled'}
            class="w-full py-1.5 rounded-xl font-black text-[11px] bg-rose-600 hover:bg-rose-500 text-white disabled:opacity-35">
            ${!learned ? 'Chưa có công pháp' : (!enoughLevel ? `Cần cấp ${t.minLevel}` : (!enoughMp ? 'Thiếu linh lực' : `Tung ${t.name}`))}
          </button>
        </div>
      `;
    }),
    ...defenseTechs.map(t => {
      const learned = me?.learnedTechs?.includes(t.id);
      const enoughLevel = (me?.level || 1) >= t.minLevel;
      const canUse = Boolean(me && !me.isDead && learned && enoughLevel && !me.tuLaKimThanActive && !me.tuLaKimThanUsed);
      return `
        <div class="bg-slate-950/80 border border-purple-500/50 rounded-2xl p-3 flex flex-col justify-between space-y-2">
          <div>
            <div class="flex items-center justify-between gap-1">
              <span class="font-black text-purple-300">🛡️ ${t.name} (1 Lần)</span>
              <span class="px-2 py-0.5 rounded bg-slate-800 text-amber-300 font-black text-[10px]">Cấp ${t.minLevel}+</span>
            </div>
            <div class="text-[11px] text-slate-300 mt-1">Chống 1 đòn tấn công/cướp • Tiêu tốn: <b class="text-sky-300">${t.mpCost} MP</b></div>
            <div class="text-[10px] text-slate-400 mt-0.5">Trạng thái: ${me?.tuLaKimThanUsed ? '<b class="text-rose-300">Đã dùng hết lượt</b>' : (me?.tuLaKimThanActive ? '<b class="text-amber-300">Đang bật (chờ đỡ 1 đòn)</b>' : '<b class="text-emerald-300">Sẵn sàng bật 1 lần</b>')}</div>
          </div>
          <button onclick="activateTuLaKimThan()" ${canUse ? '' : 'disabled'}
            class="w-full py-1.5 rounded-xl font-black text-[11px] bg-purple-600 hover:bg-purple-500 text-white disabled:opacity-35">
            ${me?.tuLaKimThanUsed ? 'Đã dùng (1/1)' : (me?.tuLaKimThanActive ? 'Đang bật (1/1)' : 'Bật Tu la kim thân (-45 MP)')}
          </button>
        </div>
      `;
    })
  ].join('');

  // Sân khấu hoạt ảnh 5 chỗ câu + cá bay lên
  const stageGrid = document.getElementById('fishingStageGrid');
  stageGrid.innerHTML = dojos.map(d => {
    const holder = playerList.find(p => p.dojoSpot === d.id);
    const catchItem = holder ? activeCatches.find(c => c.ownerId === holder.id) : null;
    if (!holder) {
      return `
        <div class="bg-slate-950/65 border border-dashed border-slate-700 rounded-2xl p-2.5 flex flex-col items-center justify-center min-h-[138px] text-center">
          <div class="text-[11px] font-black text-cyan-300/80">${d.name}</div>
          <div class="text-[10px] text-slate-500 mt-1">Chỗ trống (+${Math.round(d.rateBonus * 100)}%)</div>
        </div>
      `;
    }
    const outfitObj = getOutfitObj(holder.gender, holder.outfitId);
    const flyingFishHtml = catchItem
      ? `
        <div key="${catchItem.catchId}" class="anim-fish-fly flex flex-col items-center justify-center bg-slate-950/90 border-2 ${
          catchItem.fish.tier === 'jackpot' ? 'border-amber-400' : 'border-cyan-400'
        } rounded-xl px-2 py-1 shadow-lg">
          <span class="text-2xl leading-none">${catchItem.fish.icon}</span>
          <span class="text-[9px] font-black text-amber-300 mt-0.5 truncate max-w-[85px]">${catchItem.fish.name}</span>
          <span class="text-[9px] font-bold text-rose-300">${catchItem.secondsLeft}s</span>
        </div>
      `
      : `
        <div class="text-[9px] text-cyan-200/75 bg-slate-950/50 border border-slate-800 rounded-xl px-1.5 py-1 text-center leading-tight">
          <div class="truncate max-w-[82px]">${outfitObj.label}</div>
          <div class="text-rose-300 font-bold mt-0.5">HP ${fmt(holder.hp)}</div>
          <div class="text-sky-300 font-bold">MP ${fmt(holder.mp)}</div>
        </div>
      `;
    return `
      <div class="bg-slate-950/75 border ${holder.tuLaKimThanActive ? 'border-purple-400' : (holder.id === myId ? 'border-cyan-400' : 'border-slate-800')} rounded-2xl p-2 flex flex-col justify-between min-h-[138px]">
        <div class="flex items-center justify-between text-[10px] font-black gap-1">
          <span class="text-cyan-300 truncate">${d.name}</span>
          <span class="text-purple-300 shrink-0">Cấp ${holder.level}</span>
        </div>
        <div class="flex items-center justify-between gap-1 my-0.5">
          ${renderSeatedAnglerSvg(holder, 62)}
          ${flyingFishHtml}
        </div>
        <div class="flex items-center justify-between text-[10px] gap-1">
          <span class="font-bold text-white truncate">${holder.isAdmin ? '👑 ' : ''}${holder.name}</span>
          <span class="font-black text-amber-300 shrink-0">${fmt(holder.coins)} xu</span>
        </div>
      </div>
    `;
  }).join('');

  // Cửa sổ cướp cá trong 5 giây
  const stealTargets = activeCatches.filter(c => c.ownerId !== myId);
  const stealSection = document.getElementById('stealAlertSection');
  if (stealTargets.length > 0 && me && !me.isDead) {
    stealSection.classList.remove('hidden');
    document.getElementById('activeCatchesList').innerHTML = stealTargets.map(c => {
      const ownerObj = playersMap[c.ownerId];
      const ownerShielded = Boolean(ownerObj?.tuLaKimThanActive);
      const ownerLevel = ownerObj?.level || 1;
      const myLevel = me.level || 1;
      const levelDiff = Math.max(0, myLevel - ownerLevel);
      const mpLossPct = Math.max(0, 10 - levelDiff);
      const estMpCost = Math.floor((me.maxMp || 100) * (mpLossPct / 100));
      const canSteal = me.powerScore >= c.ownerPower && (me.mp || 0) >= estMpCost;
      return `
        <div class="flex items-center justify-between gap-2 bg-slate-900/95 border border-rose-500/50 rounded-xl p-2.5">
          <div class="flex items-center gap-2">
            <span class="text-2xl anim-fish-fly">${c.fish.icon}</span>
            <div>
              <div class="font-bold text-white">${c.fish.name} (${fmt(c.fish.price)} xu)</div>
              <div class="text-[11px] text-rose-200">Của: <b>${c.ownerName}</b> (Cấp ${ownerLevel} • Lực ${c.ownerPower}) • Còn <b>${c.secondsLeft}s</b></div>
              <div class="text-[10px] text-sky-300">Tốn <b>${estMpCost} MP</b> (${mpLossPct}% MP) • Chủ cá không mất HP</div>
            </div>
          </div>
          <button onclick="stealCatch('${c.catchId}')" ${canSteal ? '' : 'disabled'}
            class="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-[11px] shrink-0 disabled:opacity-40">
            ${ownerShielded ? 'Kim thân đỡ (1 lần)' : 'Đạo hữu, vật này có cơ duyên với ta!'}
          </button>
        </div>
      `;
    }).join('');
  } else {
    stealSection.classList.add('hidden');
  }

  // 5 Chỗ câu
  document.getElementById('dojoSpotsGrid').innerHTML = dojos.map(d => {
    const holder = playerList.find(p => p.dojoSpot === d.id);
    const isMine = holder && holder.id === myId;
    const canPush = me && !me.isDead && holder && !isMine && me.powerScore > holder.powerScore;
    return `
      <div class="bg-slate-950/80 border ${isMine ? 'border-cyan-400' : 'border-slate-800'} rounded-2xl p-2.5 flex flex-col justify-between space-y-2">
        <div>
          <div class="flex items-center justify-between gap-1">
            <span class="font-black text-cyan-300 truncate">${d.name}</span>
            <span class="px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-black shrink-0">+${Math.round(d.rateBonus * 100)}%</span>
          </div>
          <div class="mt-1.5 text-[11px] text-slate-300">
            ${holder
              ? `<b class="text-white">${holder.name}</b> <span class="text-purple-300">[Cấp ${holder.level} • Lực ${holder.powerScore}]</span>`
              : '<span class="text-slate-500">Chỗ trống</span>'}
          </div>
        </div>
        <button onclick="claimDojoSpot(${d.id})" ${!me || me.isDead || isMine || (holder && !canPush) ? 'disabled' : ''}
          class="w-full py-1.5 rounded-xl font-black text-[11px] transition disabled:opacity-40 ${
            !holder ? 'bg-cyan-500 text-slate-950 hover:bg-cyan-400' : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
          }">
          ${isMine ? '✓ Đang ngồi' : (!holder ? 'Ngồi chỗ này' : (canPush ? '💥 Đẩy & Giành' : 'Tu vi chưa đủ'))}
        </button>
      </div>
    `;
  }).join('');

  // 5 loại cần câu
  document.getElementById('rodsGrid').innerHTML = rods.map(r => {
    const owned = me?.ownedRods?.includes(r.id);
    const equipped = me?.rodId === r.id;
    const canAfford = me && me.coins >= r.price;
    return `
      <div class="bg-slate-950/80 border ${equipped ? 'border-amber-400' : 'border-slate-800'} rounded-2xl p-3 flex flex-col justify-between space-y-2">
        <div class="space-y-1">
          <div class="flex items-center justify-between gap-1">
            <span class="font-black" style="color:${r.color}">${r.name}</span>
            <span class="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-200 font-black">+${Math.round(r.rateBonus * 100)}%</span>
          </div>
          <div class="text-[10px] font-bold text-purple-300">${r.grade} • ${r.price === 0 ? 'Khởi đầu' : fmt(r.price) + ' xu'}</div>
          <p class="text-[11px] text-slate-400"><b>Chất liệu:</b> ${r.material}</p>
          <p class="text-[11px] text-slate-300"><b>Năng lực:</b> ${r.ability}</p>
          <p class="text-[11px] text-slate-400"><b>Đặc điểm:</b> ${r.trait}</p>
        </div>
        <button onclick="buyOrEquipRod('${r.id}')" ${!me || me.isDead || equipped || (!owned && !canAfford) ? 'disabled' : ''}
          class="w-full py-1.5 rounded-xl font-black text-[11px] bg-amber-500 hover:bg-amber-400 text-slate-950 disabled:opacity-40">
          ${equipped ? '✓ Đang trang bị' : (owned ? 'Trang bị cần này' : (canAfford ? `Mua (${fmt(r.price)} xu)` : `Cần ${fmt(r.price)} xu`))}
        </button>
      </div>
    `;
  }).join('');

  // 15 cảnh giới tu luyện
  const myExp = me?.exp || 0;
  document.getElementById('realmsList').innerHTML = realms.map((r, i) => {
    const reached = myExp >= r.expReq;
    const isCurrent = me?.realmName === r.name;
    return `
      <div class="flex items-center justify-between px-2.5 py-1 rounded-lg ${
        isCurrent ? 'bg-purple-600/30 border border-purple-400 text-white font-black' : (reached ? 'bg-slate-800/80 text-emerald-300' : 'bg-slate-950/60 text-slate-500')
      }">
        <span>Cấp ${i + 1}. ${r.name}</span>
        <span>${fmt(r.expReq)} linh khí</span>
      </div>
    `;
  }).join('');

  // Nhật ký thế giới
  document.getElementById('worldLogsBox').innerHTML = (state.worldLogs || [])
    .map(l => `<div class="bg-slate-950/70 px-2.5 py-1.5 rounded-lg border border-slate-800/80">${l.text}</div>`)
    .join('') || '<div class="text-slate-500">Chưa có biến động mới.</div>';

  // 30 loại cá
  document.getElementById('fish30Grid').innerHTML = fishList.map(f => `
    <div class="border ${getTierCardStyle(f.tier)} rounded-xl p-2 space-y-0.5">
      <div class="flex items-center justify-between">
        <span class="text-xl">${f.icon}</span>
        <span class="font-black text-amber-300">${fmt(f.price)}</span>
      </div>
      <div class="font-bold text-white truncate" title="${f.name}">${f.id}. ${f.name}</div>
      <div class="text-[10px] text-cyan-300">Tỉ lệ: ${f.chance}% • +${f.exp} EXP</div>
    </div>
  `).join('');
}

syncOutfitOptions();
socket.on('stateUpdate', renderAll);

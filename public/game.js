const socket = io();

const OUTFITS_CLIENT = {
  male: [
    { id: 'm1', label: 'Đạo bào thanh phong', color: '#0284c7' },
    { id: 'm2', label: 'Huyền giáp hộ thể', color: '#475569' },
    { id: 'm3', label: 'Tiên bào vân long', color: '#d97706' },
    { id: 'm4', label: 'Hỗn độn chí tôn bào', color: '#7e22ce' }
  ],
  female: [
    { id: 'f1', label: 'Váy tiên lưu vân', color: '#06b6d4' },
    { id: 'f2', label: 'Phượng vũ chiến y', color: '#e11d48' },
    { id: 'f3', label: 'Ngọc liên linh sam', color: '#10b981' },
    { id: 'f4', label: 'Cửu thiên huyền nữ y', color: '#a855f7' }
  ]
};

let myId = null;
let latestState = null;
let hasEntered = false;

function fmt(n) {
  return Number(n || 0).toLocaleString('vi-VN');
}

function renderAvatarSvg(gender, outfitId, hairColor, size = 56) {
  const list = OUTFITS_CLIENT[gender === 'female' ? 'female' : 'male'];
  const outfit = list.find(o => o.id === outfitId) || list[0];
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 64 64" class="rounded-2xl bg-slate-800 border border-slate-700 shrink-0">
      <circle cx="32" cy="22" r="10" fill="#fde68a"/>
      <path d="M21 20 C21 10, 43 10, 43 20 C41 15, 23 15, 21 20 Z" fill="${hairColor || '#1e293b'}"/>
      <path d="M16 54 C16 38, 48 38, 48 54 Z" fill="${outfit.color}"/>
      <circle cx="28" cy="22" r="1.5" fill="#0f172a"/>
      <circle cx="36" cy="22" r="1.5" fill="#0f172a"/>
      <path d="M28 27 Q32 30 36 27" stroke="#92400e" stroke-width="2" fill="none" stroke-linecap="round"/>
    </svg>
  `;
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
  document.getElementById('previewAvatarBox').innerHTML = renderAvatarSvg(gender, outfitId, hairColor, 72);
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

function renderAll(state) {
  latestState = state;
  const playersMap = state.players || {};
  const playerList = Object.values(playersMap);
  const me = myId ? playersMap[myId] : null;
  const catalog = state.catalog || {};
  const realms = catalog.realms || [];
  const rods = catalog.rods || [];
  const dojos = catalog.dojos || [];
  const fishList = catalog.fishList || [];

  // Header
  if (me) {
    document.getElementById('headerAvatarBox').innerHTML = renderAvatarSvg(me.gender, me.outfitId, me.hairColor, 46);
    document.getElementById('myNameText').textContent = `${me.name} (${me.gender === 'female' ? 'Nữ' : 'Nam'})`;
    document.getElementById('myRealmBadge').textContent = me.realmName;
    document.getElementById('myPowerBadge').textContent = `Lực: ${me.powerScore}`;
    document.getElementById('myExpText').textContent = fmt(me.exp);
    document.getElementById('myFishCountText').textContent = fmt(me.fishCount);
    document.getElementById('myCoinsText').textContent = `${fmt(me.coins)} xu`;

    if (me.lastCatch) {
      document.getElementById('lastCatchBanner').innerHTML =
        `🎣 Chiến lợi phẩm gần nhất: <b class="text-white">${me.lastCatch.icon} ${me.lastCatch.name}</b> — Giá trị <b class="text-amber-300">+${fmt(me.lastCatch.price)} xu</b>, nhận <b class="text-emerald-300">+${fmt(me.lastCatch.exp)} linh khí</b>`;
    }
  }

  // Cửa sổ cướp cá trong 5 giây
  const catches = (state.activeCatches || []).filter(c => c.ownerId !== myId);
  const stealSection = document.getElementById('stealAlertSection');
  if (catches.length > 0 && me) {
    stealSection.classList.remove('hidden');
    document.getElementById('activeCatchesList').innerHTML = catches.map(c => {
      const canSteal = me.powerScore >= c.ownerPower;
      return `
        <div class="flex items-center justify-between gap-2 bg-slate-900/90 border border-rose-500/50 rounded-xl p-2.5">
          <div>
            <div class="font-bold text-white">${c.fish.icon} ${c.fish.name} (${fmt(c.fish.price)} xu)</div>
            <div class="text-[11px] text-rose-200">Đang của: <b>${c.ownerName}</b> (Lực ${c.ownerPower}) • Còn <b>${c.secondsLeft}s</b></div>
          </div>
          <button onclick="stealCatch('${c.catchId}')" ${canSteal ? '' : 'disabled'}
            class="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-[11px] shrink-0 disabled:opacity-40">
            Đạo hữu, vật này có cơ duyên với ta!
          </button>
        </div>
      `;
    }).join('');
  } else {
    stealSection.classList.add('hidden');
  }

  // 3 Đạo tràng (+1%, +4%, +9%) & tranh chỗ ngồi
  document.getElementById('dojoSpotsGrid').innerHTML = dojos.map(d => {
    const holder = playerList.find(p => p.dojoSpot === d.id);
    const isMine = holder && holder.id === myId;
    const canPush = me && holder && !isMine && me.powerScore > holder.powerScore;

    return `
      <div class="bg-slate-950/80 border ${isMine ? 'border-cyan-400' : 'border-slate-800'} rounded-2xl p-3 flex flex-col justify-between space-y-2">
        <div>
          <div class="flex items-center justify-between">
            <span class="font-black text-cyan-300">${d.name}</span>
            <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-black">+${Math.round(d.rateBonus * 100)}%</span>
          </div>
          <div class="mt-2 text-slate-300">
            ${holder
              ? `Đang ngồi: <b class="text-white">${holder.name}</b> <span class="text-purple-300">[${holder.realmName} • Lực ${holder.powerScore}]</span>`
              : '<span class="text-slate-500">Chỗ trống</span>'}
          </div>
        </div>
        <button onclick="claimDojoSpot(${d.id})" ${!me || isMine || (holder && !canPush) ? 'disabled' : ''}
          class="w-full py-1.5 rounded-xl font-black text-[11px] transition disabled:opacity-40 ${
            !holder ? 'bg-cyan-500 text-slate-950 hover:bg-cyan-400' : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
          }">
          ${isMine ? '✓ Đang ngồi đây' : (!holder ? 'Ngồi đạo tràng này' : (canPush ? '💥 Đẩy & Giành chỗ' : 'Tu vi chưa đủ để đẩy'))}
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
            <span class="font-black text-amber-300">${r.name}</span>
            <span class="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-200 font-black">+${Math.round(r.rateBonus * 100)}%</span>
          </div>
          <div class="text-[10px] font-bold text-purple-300">${r.grade} • ${r.price === 0 ? 'Khởi đầu' : fmt(r.price) + ' xu'}</div>
          <p class="text-[11px] text-slate-400"><b>Chất liệu:</b> ${r.material}</p>
          <p class="text-[11px] text-slate-300"><b>Năng lực:</b> ${r.ability}</p>
          <p class="text-[11px] text-slate-400"><b>Đặc điểm:</b> ${r.trait}</p>
        </div>
        <button onclick="buyOrEquipRod('${r.id}')" ${!me || equipped || (!owned && !canAfford) ? 'disabled' : ''}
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
        <span>${i + 1}. ${r.name}</span>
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
    <div class="bg-slate-950/80 border ${f.id === 30 ? 'border-amber-400' : 'border-slate-800'} rounded-xl p-2 space-y-0.5">
      <div class="flex items-center justify-between">
        <span class="text-lg">${f.icon}</span>
        <span class="font-black text-amber-300">${fmt(f.price)}</span>
      </div>
      <div class="font-bold text-white truncate" title="${f.name}">${f.id}. ${f.name}</div>
      <div class="text-[10px] text-cyan-300">Tỉ lệ: ${f.chance}% • +${f.exp} EXP</div>
    </div>
  `).join('');
}

syncOutfitOptions();
socket.on('stateUpdate', renderAll);

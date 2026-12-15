const socket = io();

const ITEMS = [
  { key: 'nai', label: 'NAI', icon: '🦌' },
  { key: 'bau', label: 'BẦU', icon: '🍐' },
  { key: 'ga', label: 'GÀ', icon: '🐓' },
  { key: 'ca', label: 'CÁ', icon: '🐟' },
  { key: 'cua', label: 'CUA', icon: '🦀' },
  { key: 'tom', label: 'TÔM', icon: '🦐' }
];

const FATE_LIST = [
  { key: 'commoner', label: 'Thường dân', short: 'x1', icon: '🧑' },
  { key: 'destiny_child', label: 'Khí vận chi tử', short: 'Buff x3', icon: '⚡' },
  { key: 'heaven_bane', label: 'Thiên sát tinh', short: 'Debuff /3', icon: '☄️' },
  { key: 'buddha_statue', label: 'Vớ được tượng phật', short: 'Buff x3', icon: '🪷' }
];

const ICON_MAP = Object.fromEntries(ITEMS.map(i => [i.key, i.icon]));

let myId = null;
let selectedChip = 500;
let latestState = null;

function fmt(n) {
  return Number(n || 0).toLocaleString('vi-VN');
}

function joinTable() {
  const name = document.getElementById('nameInput').value.trim() || 'Người chơi';
  const wantDealer = document.getElementById('wantDealerCheckbox').checked;
  socket.emit('joinTable', { name, wantDealer });
  document.getElementById('joinModal').classList.add('hidden');
}

socket.on('joined', ({ id }) => {
  myId = id;
});

function selectChip(amount) {
  selectedChip = amount;
  document.querySelectorAll('.chip-btn').forEach(btn => {
    const val = Number(btn.textContent.replaceAll('.', ''));
    btn.classList.toggle('ring-2', val === amount);
    btn.classList.toggle('ring-amber-400', val === amount);
  });
}

function placeBet(itemKey) {
  socket.emit('placeBet', { item: itemKey, amount: selectedChip });
}

function clearMyBets() {
  socket.emit('clearMyBets');
}

function requestRefill() {
  socket.emit('requestRefill');
}

function resolveRefill(targetId, approved) {
  socket.emit('resolveRefill', { targetId, approved });
}

function setPlayerFate(targetId, fateKey) {
  socket.emit('setPlayerFate', { targetId, fateKey });
}

function randomizePlayerFate(targetId) {
  socket.emit('randomizePlayerFate', targetId);
}

function randomizeAllFates() {
  socket.emit('randomizeAllFates');
}

function claimDealer() {
  socket.emit('claimDealer');
}

function openDice() {
  socket.emit('openDice');
}

function newRound() {
  socket.emit('newRound');
}

function getFateBadgeStyle(fate) {
  if (!fate || fate.kind === 'NONE') {
    return 'bg-stone-800 border-stone-700 text-stone-200';
  }
  if (fate.kind === 'BUFF') {
    return 'bg-emerald-500/20 border-emerald-400 text-emerald-300 font-black';
  }
  return 'bg-rose-500/20 border-rose-400 text-rose-300 font-black';
}

function buildWeightInputs(weights) {
  const box = document.getElementById('weightInputs');
  if (!box) return;
  if (document.activeElement && box.contains(document.activeElement)) return;

  box.innerHTML = ITEMS.map(item => `
    <div class="flex items-center justify-between bg-stone-800 px-2 py-1 rounded-lg border border-stone-700">
      <span>${item.icon}</span>
      <input type="number" min="0" max="1000" step="10" data-weight-key="${item.key}"
        value="${weights[item.key] ?? 100}"
        class="w-12 bg-transparent text-right font-bold text-amber-300 focus:outline-none" />
    </div>
  `).join('');
}

function saveOdds() {
  const multVal = Number(document.getElementById('payoutMultiplierInput').value);
  const weights = {};
  document.querySelectorAll('[data-weight-key]').forEach(inp => {
    weights[inp.dataset.weightKey] = Number(inp.value);
  });
  socket.emit('updateOdds', { payoutMultiplier: multVal, weights });
}

function renderAll(state) {
  latestState = state;
  const playersMap = state.players || {};
  const playerList = Object.values(playersMap);
  const fatesMap = state.fates || {};
  const me = myId ? playersMap[myId] : null;
  const isDealer = Boolean(me && me.isDealer);
  const pendingList = state.pendingRefills || [];

  // Header
  if (me) {
    const myFate = fatesMap[me.fateKey] || { icon: '🧑', name: 'Thường dân', kind: 'NONE' };
    document.getElementById('myRoleBadge').textContent = isDealer ? `👑 Admin Cái: ${me.name}` : `🙋 ${me.name}`;
    document.getElementById('myRoleBadge').className = isDealer
      ? 'text-xs font-black px-2.5 py-1 rounded-full bg-amber-500 text-stone-950'
      : 'text-xs font-black px-2.5 py-1 rounded-full bg-stone-800 text-stone-200';

    const fateEl = document.getElementById('myFateBadge');
    fateEl.textContent = `${myFate.icon} ${myFate.name}`;
    fateEl.className = `text-xs px-2.5 py-1 rounded-full border ${getFateBadgeStyle(myFate)}`;

    document.getElementById('myCoinsText').textContent = `${fmt(me.coins)} xu`;
  }

  const refillBtn = document.getElementById('refillBtn');
  const refillStatusText = document.getElementById('refillStatusText');
  if (isDealer) {
    refillBtn.textContent = '+10K xu';
    refillStatusText.textContent = '';
  } else {
    refillBtn.textContent = 'Xin +10K xu';
    const waitingMe = pendingList.some(r => r.id === myId);
    refillStatusText.textContent = waitingMe ? 'Đang chờ Admin duyệt...' : '';
  }

  const claimBtn = document.getElementById('claimDealerBtn');
  if (!state.dealerId && me) {
    claimBtn.classList.remove('hidden');
  } else {
    claimBtn.classList.add('hidden');
  }

  // Bảng điều khiển Admin Nhà Cái
  const dealerPanel = document.getElementById('dealerPanel');
  if (isDealer) {
    dealerPanel.classList.remove('hidden');
    const multInp = document.getElementById('payoutMultiplierInput');
    if (document.activeElement !== multInp) {
      multInp.value = state.oddsConfig.payoutMultiplier;
    }
    buildWeightInputs(state.oddsConfig.weights || {});

    const pendingBox = document.getElementById('pendingRefillsList');
    if (pendingList.length === 0) {
      pendingBox.innerHTML = '<span class="text-stone-400">Không có yêu cầu nào đang chờ.</span>';
    } else {
      pendingBox.innerHTML = pendingList.map(req => `
        <div class="flex items-center justify-between bg-stone-800 px-3 py-1.5 rounded-lg border border-amber-500/30">
          <span><b>${req.name}</b> xin nạp <b>+${fmt(req.amount)} xu</b></span>
          <div class="flex gap-1.5">
            <button onclick="resolveRefill('${req.id}', true)" class="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold">Duyệt</button>
            <button onclick="resolveRefill('${req.id}', false)" class="px-2.5 py-1 rounded bg-rose-700 hover:bg-rose-600 text-white font-bold">Từ chối</button>
          </div>
        </div>
      `).join('');
    }
  } else {
    dealerPanel.classList.add('hidden');
  }

  // Trạng thái ván
  const isBetting = state.roundState.status === 'BETTING';
  const statusBadge = document.getElementById('roundStatusBadge');
  statusBadge.textContent = isBetting ? 'Đang nhận cược' : 'Đã mở bát';
  statusBadge.className = isBetting
    ? 'text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-600 text-white'
    : 'text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-600 text-white';

  document.getElementById('currentOddsInfo').textContent =
    `Hệ số thắng hiện tại: ${state.oddsConfig.payoutMultiplier}x • Buff x3 / Debuff chia 3`;

  // Xúc xắc
  const diceRow = document.getElementById('diceRow');
  const diceCaption = document.getElementById('diceCaption');
  if (isBetting) {
    diceRow.textContent = '🥣 🥣 🥣';
    diceCaption.textContent = isDealer
      ? 'Chỉnh mệnh cách thủ công hoặc quay ngẫu nhiên, chờ cược rồi bấm "XỔ / MỞ BÁT"'
      : 'Chọn ô linh vật để đặt cược!';
  } else {
    diceRow.textContent = (state.roundState.lastDice || []).map(k => ICON_MAP[k] || '🎲').join(' ');
    diceCaption.textContent = isDealer
      ? 'Đã xổ xong! Bấm "VÁN MỚI" để nhận cược tiếp'
      : 'Kết quả ván này! Chờ Admin mở ván mới';
  }

  // Tổng kết thắng thua ván vừa mở
  const summaryBox = document.getElementById('roundSummaryBox');
  if (!isBetting && state.roundState.lastRoundSummary && state.roundState.lastRoundSummary.length > 0) {
    summaryBox.innerHTML = state.roundState.lastRoundSummary.map(s => {
      const sign = s.net >= 0 ? '+' : '';
      const fateColor = s.fateKind === 'BUFF'
        ? 'text-emerald-300'
        : (s.fateKind === 'DEBUFF' ? 'text-rose-300' : 'text-stone-300');
      return `<div><b>${s.name}</b> <span class="${fateColor}">[${s.fateIcon} ${s.fateName}]</span>: cược ${fmt(s.totalBet)} → lãi/lỗ <b class="${s.net >= 0 ? 'text-amber-300' : 'text-rose-400'}">${sign}${fmt(s.net)} xu</b></div>`;
    }).join('');
  } else {
    summaryBox.innerHTML = '';
  }

  // Danh sách người chơi trên bàn + điều khiển mệnh cách thủ công & ngẫu nhiên
  document.getElementById('playerCount').textContent = playerList.length;
  const playersBox = document.getElementById('playersOnTable');
  if (playerList.length === 0) {
    playersBox.innerHTML = '<div class="text-stone-400">Chưa có ai ngồi trên bàn.</div>';
  } else {
    playersBox.innerHTML = playerList.map(p => {
      const fate = fatesMap[p.fateKey] || { icon: '🧑', name: 'Thường dân', kind: 'NONE' };
      const activeBets = ITEMS
        .filter(i => (p.bets?.[i.key] || 0) > 0)
        .map(i => `${i.icon} ${fmt(p.bets[i.key])}`)
        .join(', ');

      const fateControls = (isDealer && !p.isDealer)
        ? `
          <div class="mt-2 flex flex-wrap items-center gap-1.5">
            ${FATE_LIST.map(f => {
              const active = p.fateKey === f.key;
              return `
                <button onclick="setPlayerFate('${p.id}', '${f.key}')"
                  class="px-2 py-0.5 rounded-lg text-[10px] font-bold border transition ${
                    active
                      ? 'bg-amber-400 text-stone-950 border-amber-300'
                      : 'bg-stone-700/90 hover:bg-stone-600 text-stone-200 border-stone-600'
                  }">
                  ${f.icon} ${f.label} (${f.short})
                </button>
              `;
            }).join('')}
            <button onclick="randomizePlayerFate('${p.id}')"
              class="px-2 py-0.5 rounded-lg text-[10px] font-black bg-purple-600 hover:bg-purple-500 text-white">
              🎲 Ngẫu nhiên
            </button>
          </div>
        `
        : '';

      return `
        <div class="bg-stone-800/90 border ${
          fate.kind === 'BUFF'
            ? 'border-emerald-500/60'
            : (fate.kind === 'DEBUFF' ? 'border-rose-500/60' : (p.id === myId ? 'border-amber-400/70' : 'border-stone-700'))
        } rounded-xl px-3 py-2">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div class="font-bold text-white flex items-center flex-wrap gap-1">
                <span>${p.isDealer ? '👑 ' : '🙋 '}${p.name}</span>
                ${p.id === myId ? '<span class="text-[10px] text-amber-300">(Bạn)</span>' : ''}
                <span class="px-1.5 py-0.5 rounded border text-[10px] ${getFateBadgeStyle(fate)}">${fate.icon} ${fate.name}</span>
              </div>
              <div class="text-[11px] text-amber-200/90 mt-0.5">
                ${activeBets ? 'Đặt: ' + activeBets : 'Chưa đặt cược'}
              </div>
            </div>
            <div class="text-right font-black text-amber-300">${fmt(p.coins)} xu</div>
          </div>
          ${fateControls}
        </div>
      `;
    }).join('');
  }

  // Bàn 6 ô bầu cua
  const boardGrid = document.getElementById('boardGrid');
  boardGrid.innerHTML = ITEMS.map(item => {
    const myBet = me?.bets?.[item.key] || 0;
    const totalBet = playerList.reduce((sum, p) => sum + (p.bets?.[item.key] || 0), 0);
    const betters = playerList
      .filter(p => (p.bets?.[item.key] || 0) > 0)
      .map(p => {
        const f = fatesMap[p.fateKey];
        const tag = (f && f.kind !== 'NONE') ? f.icon : '';
        return `${p.name}${tag}: ${fmt(p.bets[item.key])}`;
      });

    return `
      <button onclick="placeBet('${item.key}')" ${!isBetting || isDealer ? 'disabled' : ''}
        class="bg-amber-50 text-stone-900 rounded-2xl p-3 border-4 border-amber-400 flex flex-col items-center justify-between min-h-[124px] shadow active:scale-95 transition disabled:opacity-75">
        <div class="w-full flex justify-between text-[10px] font-black">
          <span class="bg-stone-800 text-amber-300 px-1.5 py-0.5 rounded-full">Tổng ${fmt(totalBet)}</span>
          <span class="bg-rose-600 text-white px-1.5 py-0.5 rounded-full ${myBet > 0 ? '' : 'opacity-40'}">Bạn ${fmt(myBet)}</span>
        </div>
        <div class="text-4xl my-1">${item.icon}</div>
        <div class="font-black text-xs tracking-wide">${item.label}</div>
        <div class="w-full text-[10px] text-stone-700 truncate mt-0.5" title="${betters.join(' | ')}">
          ${betters.length > 0 ? betters.join(', ') : '—'}
        </div>
      </button>
    `;
  }).join('');
}

socket.on('stateUpdate', renderAll);

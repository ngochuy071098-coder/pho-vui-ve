const socket = io();

const ITEMS = [
  { key: 'nai', label: 'NAI', icon: '🦌' },
  { key: 'bau', label: 'BẦU', icon: '🍐' },
  { key: 'ga', label: 'GÀ', icon: '🐓' },
  { key: 'ca', label: 'CÁ', icon: '🐟' },
  { key: 'cua', label: 'CUA', icon: '🦀' },
  { key: 'tom', label: 'TÔM', icon: '🦐' }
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

function refillCoins() {
  socket.emit('refillCoins');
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
  const me = myId ? playersMap[myId] : null;
  const isDealer = Boolean(me && me.isDealer);

  // Header
  if (me) {
    document.getElementById('myRoleBadge').textContent = isDealer ? `👑 Nhà cái: ${me.name}` : `🙋 ${me.name}`;
    document.getElementById('myRoleBadge').className = isDealer
      ? 'text-xs font-black px-2.5 py-1 rounded-full bg-amber-500 text-stone-950'
      : 'text-xs font-black px-2.5 py-1 rounded-full bg-stone-800 text-stone-200';
    document.getElementById('myCoinsText').textContent = `${fmt(me.coins)} xu`;
  }

  const claimBtn = document.getElementById('claimDealerBtn');
  if (!state.dealerId && me) {
    claimBtn.classList.remove('hidden');
  } else {
    claimBtn.classList.add('hidden');
  }

  // Bảng điều khiển nhà cái
  const dealerPanel = document.getElementById('dealerPanel');
  if (isDealer) {
    dealerPanel.classList.remove('hidden');
    const multInp = document.getElementById('payoutMultiplierInput');
    if (document.activeElement !== multInp) {
      multInp.value = state.oddsConfig.payoutMultiplier;
    }
    buildWeightInputs(state.oddsConfig.weights || {});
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
    `Hệ số trả thưởng thắng: ${state.oddsConfig.payoutMultiplier}x`;

  // Xúc xắc
  const diceRow = document.getElementById('diceRow');
  const diceCaption = document.getElementById('diceCaption');
  if (isBetting) {
    diceRow.textContent = '🥣 🥣 🥣';
    diceCaption.textContent = isDealer
      ? 'Chờ người chơi đặt tiền rồi bấm "XỔ / MỞ BÁT"'
      : 'Chọn ô linh vật để đặt cược!';
  } else {
    diceRow.textContent = (state.roundState.lastDice || []).map(k => ICON_MAP[k] || '🎲').join(' ');
    diceCaption.textContent = isDealer
      ? 'Đã xổ xong! Bấm "VÁN MỚI" để nhận cược tiếp'
      : 'Kết quả ván này! Chờ nhà cái mở ván mới';
  }

  // Tổng kết thắng thua ván vừa mở
  const summaryBox = document.getElementById('roundSummaryBox');
  if (!isBetting && state.roundState.lastRoundSummary && state.roundState.lastRoundSummary.length > 0) {
    summaryBox.innerHTML = state.roundState.lastRoundSummary.map(s => {
      const sign = s.net >= 0 ? '+' : '';
      return `<div><b>${s.name}</b>: cược ${fmt(s.totalBet)} → lãi/lỗ <b class="${s.net >= 0 ? 'text-amber-300' : 'text-rose-400'}">${sign}${fmt(s.net)} xu</b></div>`;
    }).join('');
  } else {
    summaryBox.innerHTML = '';
  }

  // Danh sách người chơi trên bàn (nhìn thấy nhau)
  document.getElementById('playerCount').textContent = playerList.length;
  const playersBox = document.getElementById('playersOnTable');
  if (playerList.length === 0) {
    playersBox.innerHTML = '<div class="text-stone-400">Chưa có ai ngồi trên bàn.</div>';
  } else {
    playersBox.innerHTML = playerList.map(p => {
      const activeBets = ITEMS
        .filter(i => (p.bets?.[i.key] || 0) > 0)
        .map(i => `${i.icon} ${fmt(p.bets[i.key])}`)
        .join(', ');
      return `
        <div class="flex items-center justify-between bg-stone-800/90 border ${p.id === myId ? 'border-amber-400/70' : 'border-stone-700'} rounded-xl px-3 py-2">
          <div>
            <div class="font-bold text-white">
              ${p.isDealer ? '👑 ' : '🙋 '}${p.name}
              ${p.id === myId ? '<span class="text-[10px] text-amber-300">(Bạn)</span>' : ''}
            </div>
            <div class="text-[11px] text-amber-200/90 mt-0.5">
              ${activeBets ? 'Đặt: ' + activeBets : 'Chưa đặt cược'}
            </div>
          </div>
          <div class="text-right font-black text-amber-300">${fmt(p.coins)} xu</div>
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
      .map(p => `${p.name}: ${fmt(p.bets[item.key])}`);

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

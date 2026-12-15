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

const VN_BILLS = [
  { amount: 250, label: '250₫', bg: 'from-stone-200 to-stone-400', text: 'text-stone-900', border: 'border-stone-500' },
  { amount: 500, label: '500₫', bg: 'from-amber-100 to-amber-300', text: 'text-amber-950', border: 'border-amber-500' },
  { amount: 1000, label: '1.000₫', bg: 'from-emerald-100 to-emerald-300', text: 'text-emerald-950', border: 'border-emerald-600' },
  { amount: 5000, label: '5.000₫', bg: 'from-cyan-100 to-sky-300', text: 'text-sky-950', border: 'border-sky-600' },
  { amount: 10000, label: '10.000₫', bg: 'from-amber-200 to-yellow-400', text: 'text-amber-950', border: 'border-amber-600' }
];

const ICON_MAP = Object.fromEntries(ITEMS.map(i => [i.key, i.icon]));
const LABEL_MAP = Object.fromEntries(ITEMS.map(i => [i.key, i.label]));

let myId = null;
let selectedChip = 500;
let latestState = null;

function fmt(n) {
  return Number(n || 0).toLocaleString('vi-VN');
}

function renderBanknotesVisual() {
  const strip = document.getElementById('vnBanknotesStrip');
  if (!strip) return;
  strip.innerHTML = VN_BILLS.map(b => `
    <button onclick="selectChip(${b.amount})" type="button"
      class="w-20 h-11 rounded-xl bg-gradient-to-br ${b.bg} ${b.text} border-2 ${b.border} shadow flex flex-col justify-between px-2 py-1 select-none active:scale-95 transition">
      <div class="flex items-center justify-between text-[8px] font-black opacity-80">
        <span>VNĐ</span>
        <span>🏦</span>
      </div>
      <div class="text-center font-black text-[11px] tracking-tight">${b.label}</div>
    </button>
  `).join('');
}

function renderDiceVisual(diceList, isBetting) {
  const row = document.getElementById('diceRow');
  if (!row) return;
  if (isBetting) {
    row.innerHTML = [0, 1, 2].map(() => `
      <div class="w-16 h-16 rounded-2xl bg-stone-800 border-2 border-amber-500/50 flex flex-col items-center justify-center shadow-inner">
        <span class="text-2xl">🥣</span>
        <span class="text-[9px] font-bold text-amber-300">Đang lắc</span>
      </div>
    `).join('');
    return;
  }

  row.innerHTML = (diceList || []).map(k => `
    <div class="w-16 h-16 rounded-2xl bg-amber-50 text-stone-900 border-4 border-amber-400 flex flex-col items-center justify-center shadow-lg">
      <span class="text-3xl leading-none">${ICON_MAP[k] || '🎲'}</span>
      <span class="text-[10px] font-black mt-0.5">${LABEL_MAP[k] || ''}</span>
    </div>
  `).join('');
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

function toggleOpenMode() {
  socket.emit('toggleOpenMode');
}

function selectGodCell(cellKey) {
  socket.emit('selectGodCell', cellKey);
}

function placeBet(itemKey) {
  socket.emit('placeBet', { item: itemKey, amount: selectedChip });
}

function followAllBets() {
  socket.emit('followAllBets');
}

function clearMyBets() {
  socket.emit('clearMyBets');
}

function buyItem(itemKey) {
  socket.emit('buyItem', { itemKey });
}

function useItem(itemKey) {
  socket.emit('useItem', { itemKey });
}

function useSeal() {
  const sel = document.getElementById('sealTargetSelect');
  const targetId = sel ? sel.value : null;
  if (!targetId) return;
  socket.emit('useItem', { itemKey: 'seal_charm', targetId });
}

function giftItem(targetId, itemKey) {
  socket.emit('giftItem', { targetId, itemKey });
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

function getFateBadgeStyle(fateKey, fatesMap, isOpened, isDealer) {
  if (fateKey === 'hidden' || (!isOpened && !isDealer)) {
    return 'bg-stone-800 border-stone-700 text-stone-300';
  }
  const fate = fatesMap[fateKey];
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
      <input type="number" min="0" max="2000" step="10" data-weight-key="${item.key}"
        value="${weights[item.key] ?? 100}"
        class="w-12 bg-transparent text-right font-bold text-amber-300 focus:outline-none" />
    </div>
  `).join('');
}

function saveOdds() {
  const maxBetVal = Number(document.getElementById('maxBetInput').value);
  const multVal = Number(document.getElementById('payoutMultiplierInput').value);
  const weights = {};
  document.querySelectorAll('[data-weight-key]').forEach(inp => {
    weights[inp.dataset.weightKey] = Number(inp.value);
  });
  socket.emit('updateOdds', { maxBetPerCell: maxBetVal, payoutMultiplier: multVal, weights });
}

function renderAll(state) {
  latestState = state;
  const playersMap = state.players || {};
  const playerList = Object.values(playersMap);
  const fatesMap = state.fates || {};
  const me = myId ? playersMap[myId] : null;
  const isDealer = Boolean(me && me.isDealer);
  const isSealed = Boolean(me && me.sealed);
  const hasWard = Boolean(me && me.wardCharm);
  const hasGodBuff = Boolean(me && me.godBuffActive);
  const pendingList = state.pendingRefills || [];
  const maxBetPerCell = state.oddsConfig?.maxBetPerCell ?? 500000;
  const mode = state.roundState?.mode || 'AUTO';
  const isAuto = mode === 'AUTO';
  const isBetting = state.roundState.status === 'BETTING';
  const timerSec = state.roundState.timer ?? 15;

  // Header
  if (me) {
    const showFate = isDealer || !isBetting;
    const fateObj = fatesMap[me.fateKey];
    const fateText = showFate && fateObj ? `${fateObj.icon} ${fateObj.name}` : '❓ Buff/Debuff ẩn (xổ mới hiện)';

    document.getElementById('myRoleBadge').textContent = isDealer
      ? `👑 Admin Cái: ${me.name}`
      : `${me.isGodGambler ? '👑 ' : '🙋 '}${me.name}`;
    document.getElementById('myRoleBadge').className = isDealer
      ? 'text-xs font-black px-2.5 py-1 rounded-full bg-amber-500 text-stone-950'
      : 'text-xs font-black px-2.5 py-1 rounded-full bg-stone-800 text-stone-200';

    const fateEl = document.getElementById('myFateBadge');
    fateEl.textContent = fateText;
    fateEl.className = `text-xs px-2.5 py-1 rounded-full border ${getFateBadgeStyle(me.fateKey, fatesMap, !isBetting, isDealer)}`;

    const statusArr = [];
    if (hasGodBuff) {
      statusArr.push('<span class="px-2 py-0.5 rounded-full bg-amber-500/25 border border-amber-400 text-amber-200 text-[10px] font-black">⚡ Buff Thần bài x2</span>');
    }
    if (isSealed) {
      statusArr.push('<span class="px-2 py-0.5 rounded-full bg-rose-600/30 border border-rose-400 text-rose-200 text-[10px] font-black">🔒 Bị phong ấn</span>');
    }
    if (hasWard) {
      statusArr.push('<span class="px-2 py-0.5 rounded-full bg-sky-600/30 border border-sky-400 text-sky-200 text-[10px] font-black">🛡️ Hộ đạo</span>');
    }
    document.getElementById('myStatusBadges').innerHTML = statusArr.join('');
    document.getElementById('myCoinsText').textContent = `${fmt(me.coins)} xu`;
  }

  // Bảng xếp hạng vinh danh Thần bài (mốc 1.000.000 xu)
  const gods = playerList
    .filter(p => !p.isDealer && (p.isGodGambler || p.coins >= 1000000))
    .sort((a, b) => b.coins - a.coins);

  const leaderBox = document.getElementById('godLeaderboard');
  if (gods.length > 0) {
    leaderBox.innerHTML = gods.map((g, idx) => `
      <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-400 text-amber-200 font-black">
        <span>#${idx + 1} 👑</span>
        <span>${g.name}</span>
        <span class="text-amber-300">(${fmt(g.coins)} xu)</span>
        ${g.godBuffActive ? '<span class="text-[10px] bg-amber-400 text-stone-950 px-1.5 rounded">Buff x2</span>' : ''}
      </span>
    `).join('');
  } else {
    leaderBox.innerHTML = '<span class="text-stone-400 text-[11px]">Chưa có người chơi đạt mốc 1.000.000 xu.</span>';
  }

  const refillBtn = document.getElementById('refillBtn');
  const refillStatusText = document.getElementById('refillStatusText');
  if (isDealer) {
    refillBtn.textContent = '+10K xu';
    refillBtn.disabled = false;
    refillStatusText.textContent = '';
  } else {
    refillBtn.textContent = 'Xin +10K xu';
    refillBtn.disabled = isSealed;
    const waitingMe = pendingList.some(r => r.id === myId);
    refillStatusText.textContent = isSealed ? 'Đang bị phong ấn' : (waitingMe ? 'Đang chờ Admin duyệt...' : '');
  }

  const claimBtn = document.getElementById('claimDealerBtn');
  if (!state.dealerId && me) {
    claimBtn.classList.remove('hidden');
  } else {
    claimBtn.classList.add('hidden');
  }

  // Cửa hàng & túi đồ vật phẩm
  const otherPlayers = playerList.filter(p => p.id !== myId && !p.isDealer);
  const sealSelect = document.getElementById('sealTargetSelect');
  const prevSelectedTarget = sealSelect.value;
  sealSelect.innerHTML = otherPlayers.length > 0
    ? otherPlayers.map(p => `<option value="${p.id}">${p.name} (${fmt(p.coins)} xu)</option>`).join('')
    : '<option value="">Không có người chơi khác</option>';
  if (prevSelectedTarget && otherPlayers.some(p => p.id === prevSelectedTarget)) {
    sealSelect.value = prevSelectedTarget;
  }

  const godCellSelect = document.getElementById('godCellSelect');
  if (me && me.chosenCell && document.activeElement !== godCellSelect) {
    godCellSelect.value = me.chosenCell;
  }

  const inv = me?.inventory || { seal_charm: 0, thief_mask: 0, ward_charm: 0 };
  document.getElementById('cnt-seal').textContent = inv.seal_charm || 0;
  document.getElementById('cnt-thief').textContent = inv.thief_mask || 0;
  document.getElementById('cnt-ward').textContent = inv.ward_charm || 0;

  const canBuy = Boolean(me && !isDealer && !isSealed);
  const canUseInBetting = Boolean(me && !isDealer && !isSealed && isBetting);

  document.getElementById('buySealBtn').disabled = !canBuy || me.coins < 25000;
  document.getElementById('buyThiefBtn').disabled = !canBuy || me.coins < 70000;
  document.getElementById('buyWardBtn').disabled = !canBuy || me.coins < 90000;

  document.getElementById('useSealBtn').disabled = !canUseInBetting || !otherPlayers.length || (inv.seal_charm || 0) <= 0;
  document.getElementById('useThiefBtn').disabled = !canUseInBetting || (inv.thief_mask || 0) <= 0;
  document.getElementById('useWardBtn').disabled = !canUseInBetting || (inv.ward_charm || 0) <= 0;

  document.getElementById('shopLockHint').textContent = isSealed
    ? '🔒 Bạn bị phong ấn nên bị khóa vật phẩm!'
    : (!isBetting ? 'Chỉ được dùng vật phẩm trong thời gian đặt cược' : 'Đang nhận cược — có thể dùng vật phẩm 1 lần');

  document.getElementById('followAllBtn').disabled = !me || isDealer || !isBetting || isSealed;

  // Bảng điều khiển Admin Nhà Cái
  const dealerPanel = document.getElementById('dealerPanel');
  if (isDealer) {
    dealerPanel.classList.remove('hidden');

    const modeBtn = document.getElementById('toggleModeBtn');
    modeBtn.textContent = isAuto ? 'Chế độ: AUTO (Bấm để đổi Thủ công)' : 'Chế độ: THỦ CÔNG (Bấm để đổi Auto)';
    modeBtn.className = isAuto
      ? 'px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs shadow'
      : 'px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-stone-950 font-black text-xs shadow';

    const maxInp = document.getElementById('maxBetInput');
    if (document.activeElement !== maxInp) {
      maxInp.value = maxBetPerCell;
    }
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

  // Đồng hồ / trạng thái AUTO hoặc THỦ CÔNG
  const timerBadge = document.getElementById('roundTimerBadge');
  if (isAuto) {
    if (isBetting) {
      timerBadge.textContent = `AUTO • Đặt cược: ${timerSec}s`;
      timerBadge.className = 'text-xs font-black px-3 py-0.5 rounded-full bg-emerald-600 text-white';
    } else {
      timerBadge.textContent = `AUTO • Mở bát / Ván sau: ${timerSec}s`;
      timerBadge.className = 'text-xs font-black px-3 py-0.5 rounded-full bg-amber-500 text-stone-950';
    }
  } else {
    timerBadge.textContent = isBetting
      ? 'THỦ CÔNG • Đang nhận cược (Chờ Admin mở bát)'
      : 'THỦ CÔNG • Đã mở bát (Chờ Admin mở ván mới)';
    timerBadge.className = isBetting
      ? 'text-xs font-black px-3 py-0.5 rounded-full bg-sky-600 text-white'
      : 'text-xs font-black px-3 py-0.5 rounded-full bg-rose-600 text-white';
  }

  document.getElementById('currentOddsInfo').textContent =
    `Chế độ: ${isAuto ? 'AUTO' : 'THỦ CÔNG'} • Hệ số thắng: ${state.oddsConfig.payoutMultiplier}x • Cược tối đa/ô: ${fmt(maxBetPerCell)} xu • Mốc Thần bài: 1.000.000 xu`;

  renderDiceVisual(state.roundState.lastDice, isBetting);
  const diceCaption = document.getElementById('diceCaption');
  if (isBetting) {
    diceCaption.textContent = isAuto
      ? `Chế độ AUTO — Đang nhận cược (${timerSec}s) • Buff/Debuff ẩn tới khi mở bát`
      : 'Chế độ THỦ CÔNG — Đang nhận cược • Buff/Debuff ẩn tới khi mở bát';
  } else {
    diceCaption.textContent = isAuto
      ? `Chế độ AUTO — Đã mở bát • Chuẩn bị ván sau (${timerSec}s)`
      : 'Chế độ THỦ CÔNG — Đã mở bát • Chờ Admin bấm "VÁN MỚI"';
  }

  // Tổng kết thắng thua ván vừa mở
  const summaryBox = document.getElementById('roundSummaryBox');
  if (!isBetting && state.roundState.lastRoundSummary && state.roundState.lastRoundSummary.length > 0) {
    summaryBox.innerHTML = state.roundState.lastRoundSummary.map(s => {
      const sign = s.net >= 0 ? '+' : '';
      const fateColor = s.fateKind === 'BUFF'
        ? 'text-emerald-300'
        : (s.fateKind === 'DEBUFF' ? 'text-rose-300' : 'text-stone-300');
      const crownTag = s.crowned ? ' <span class="text-amber-300 font-black">[👑 THẦN BÀI]</span>' : '';
      const nextGodTag = (!s.isDealer && s.net > 0) ? ' <span class="text-sky-300">[⚡ Ván sau Buff x2 ô chọn]</span>' : '';
      return `<div><b>${s.name}</b>${crownTag} <span class="${fateColor}">[${s.fateIcon} ${s.fateName}]</span>: cược ${fmt(s.totalBet)} → lãi/lỗ <b class="${s.net >= 0 ? 'text-amber-300' : 'text-rose-400'}">${sign}${fmt(s.net)} xu</b>${nextGodTag}</div>`;
    }).join('');
  } else {
    summaryBox.innerHTML = '';
  }

  // Nhật ký sự kiện
  const logsBox = document.getElementById('actionLogsBox');
  const logs = state.actionLogs || [];
  if (logs.length > 0) {
    logsBox.classList.remove('hidden');
    logsBox.innerHTML = logs.map(l => `<div>• ${l.text}</div>`).join('');
  } else {
    logsBox.classList.add('hidden');
  }

  // Danh sách người chơi trên bàn
  document.getElementById('playerCount').textContent = playerList.length;
  const playersBox = document.getElementById('playersOnTable');
  if (playerList.length === 0) {
    playersBox.innerHTML = '<div class="text-stone-400">Chưa có ai ngồi trên bàn.</div>';
  } else {
    playersBox.innerHTML = playerList.map(p => {
      const showFate = isDealer || !isBetting;
      const fateObj = fatesMap[p.fateKey];
      const fateLabel = showFate && fateObj
        ? `${fateObj.icon} ${fateObj.name}`
        : '❓ Bí ẩn';

      const activeBets = ITEMS
        .filter(i => (p.bets?.[i.key] || 0) > 0)
        .map(i => `${i.icon} ${fmt(p.bets[i.key])}`)
        .join(', ');

      const tags = [];
      if (p.isGodGambler || p.coins >= 1000000) {
        tags.push('<span class="px-1.5 py-0.5 rounded bg-amber-500 text-stone-950 text-[10px] font-black">👑 Thần bài</span>');
      }
      if (p.godBuffActive) {
        tags.push(`<span class="px-1.5 py-0.5 rounded bg-amber-400/20 border border-amber-400 text-amber-200 text-[10px] font-black">⚡ Buff x2 ${ICON_MAP[p.chosenCell] || ''}</span>`);
      }
      if (p.sealed) {
        tags.push('<span class="px-1.5 py-0.5 rounded bg-rose-600/30 border border-rose-400 text-rose-200 text-[10px] font-black">🔒 Phong ấn</span>');
      }
      if (p.wardCharm) {
        tags.push('<span class="px-1.5 py-0.5 rounded bg-sky-600/30 border border-sky-400 text-sky-200 text-[10px] font-black">🛡️ Hộ đạo</span>');
      }

      const adminControls = (isDealer && !p.isDealer)
        ? `
          <div class="mt-2 flex flex-wrap items-center gap-1.5">
            ${FATE_LIST.map(f => {
              const active = p.fateKey === f.key;
              const disabledBySeal = p.sealed && f.kind === 'BUFF';
              return `
                <button onclick="setPlayerFate('${p.id}', '${f.key}')" ${disabledBySeal ? 'disabled' : ''}
                  class="px-2 py-0.5 rounded-lg text-[10px] font-bold border transition disabled:opacity-35 ${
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
          <div class="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span class="text-[10px] text-amber-200 font-bold">🎁 Tặng đồ (1 lần):</span>
            <button onclick="giftItem('${p.id}', 'seal_charm')" class="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-rose-800/80 hover:bg-rose-700 text-rose-100">🔒 Phong ấn</button>
            <button onclick="giftItem('${p.id}', 'thief_mask')" class="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-purple-800/80 hover:bg-purple-700 text-purple-100">🎭 Đạo chích</button>
            <button onclick="giftItem('${p.id}', 'ward_charm')" class="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-sky-800/80 hover:bg-sky-700 text-sky-100">🛡️ Hộ đạo</button>
          </div>
        `
        : '';

      return `
        <div class="bg-stone-800/90 border ${
          (p.isGodGambler || p.coins >= 1000000)
            ? 'border-amber-400'
            : (p.sealed ? 'border-rose-500/70' : (p.id === myId ? 'border-amber-400/70' : 'border-stone-700'))
        } rounded-xl px-3 py-2">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div class="font-bold text-white flex items-center flex-wrap gap-1">
                <span>${p.isDealer ? '👑 ' : ((p.isGodGambler || p.coins >= 1000000) ? '👑 ' : '🙋 ')}${p.name}</span>
                ${p.id === myId ? '<span class="text-[10px] text-amber-300">(Bạn)</span>' : ''}
                <span class="px-1.5 py-0.5 rounded border text-[10px] ${getFateBadgeStyle(p.fateKey, fatesMap, !isBetting, isDealer)}">${fateLabel}</span>
                ${tags.join('')}
              </div>
              <div class="text-[11px] text-amber-200/90 mt-0.5">
                ${activeBets ? 'Đặt: ' + activeBets : 'Chưa đặt cược'}
              </div>
            </div>
            <div class="text-right font-black text-amber-300">${fmt(p.coins)} xu</div>
          </div>
          ${adminControls}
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

    const isMyGodTarget = Boolean(me && me.godBuffActive && me.chosenCell === item.key);

    return `
      <button onclick="placeBet('${item.key}')" ${!isBetting || isDealer ? 'disabled' : ''}
        class="bg-amber-50 text-stone-900 rounded-2xl p-3 border-4 ${isMyGodTarget ? 'border-emerald-500 ring-2 ring-emerald-400' : 'border-amber-400'} flex flex-col items-center justify-between min-h-[124px] shadow active:scale-95 transition disabled:opacity-75">
        <div class="w-full flex justify-between text-[10px] font-black">
          <span class="bg-stone-800 text-amber-300 px-1.5 py-0.5 rounded-full">Tổng ${fmt(totalBet)}</span>
          <span class="bg-rose-600 text-white px-1.5 py-0.5 rounded-full ${myBet > 0 ? '' : 'opacity-40'}">Bạn ${fmt(myBet)}</span>
        </div>
        <div class="text-4xl my-1">${item.icon}</div>
        <div class="font-black text-xs tracking-wide">${item.label} ${isMyGodTarget ? '<span class="text-emerald-700">[x2]</span>' : ''}</div>
        <div class="w-full text-[10px] text-stone-700 truncate mt-0.5" title="${betters.join(' | ')}">
          ${betters.length > 0 ? betters.join(', ') : '—'}
        </div>
      </button>
    `;
  }).join('');
}

renderBanknotesVisual();
socket.on('stateUpdate', renderAll);

const socket = io();
let myId = null;
let allPlayers = {};
let selectedChip = 100;

const ICONS = { nai: '🦌', bau: '🍐', ga: '🐓', ca: '🐟', cua: '🦀', tom: '🦐' };

// 1. TẠO NHÂN VẬT
function enterTown() {
  const name = document.getElementById('playerName').value.trim() || 'Dân Chơi';
  const hairColor = document.getElementById('hairColor').value;
  const outfitColor = document.getElementById('outfitColor').value;
  const accessory = document.getElementById('accessory').value;

  socket.emit('joinGame', { name, hairColor, outfitColor, accessory });
  document.getElementById('avatarScreen').classList.add('hidden');
}

socket.on('initSelf', (me) => {
  myId = me.id;
  document.getElementById('hudName').textContent = `${me.accessory} ${me.name}`;
  updateCoinHUD(me.coins);
});

socket.on('updateCoins', updateCoinHUD);
function updateCoinHUD(coins) {
  document.getElementById('hudCoins').textContent = coins.toLocaleString('vi-VN') + ' xu';
}

socket.on('updatePlayers', (players) => {
  allPlayers = players;
  if (myId && players[myId]) updateCoinHUD(players[myId].coins);
});

// 2. CHUYỂN TAB MINI-GAME
function switchTab(tab) {
  ['town', 'baucua', 'fishing', 'chess'].forEach(t => {
    const el = document.getElementById('tab-' + t);
    el.classList.add('hidden');
    el.classList.remove('flex');
  });
  const active = document.getElementById('tab-' + tab);
  active.classList.remove('hidden');
  active.classList.add('flex');
}

// 3. VẼ KHU PHỐ 2D TRÊN CANVAS
const canvas = document.getElementById('townCanvas');
const ctx = canvas.getContext('2d');

canvas.addEventListener('pointerdown', (e) => {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const x = (e.clientX - rect.left) * scaleX;
  const y = (e.clientY - rect.top) * scaleY;
  socket.emit('move', { x, y });
});

function sendChat() {
  const input = document.getElementById('chatInput');
  if (!input.value.trim()) return;
  socket.emit('chat', input.value.trim());
  input.value = '';
}

function drawTown() {
  // Nền trời & các cửa tiệm
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(0, 0, 800, 210);

  // Tiệm Thời Trang / Sới Bầu Cua
  ctx.fillStyle = '#f472b6';
  ctx.fillRect(60, 40, 240, 170);
  ctx.fillStyle = '#be185d';
  ctx.fillRect(75, 55, 210, 36);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('🎲 SỚI BẦU CUA', 110, 79);

  // Hồ Câu Cá
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(340, 70, 200, 140);
  ctx.fillStyle = '#0369a1';
  ctx.fillRect(355, 85, 170, 34);
  ctx.fillStyle = '#fff';
  ctx.fillText('🎣 HỒ CÂU CÁ', 385, 108);

  // Kỳ Đài Cờ Tướng
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(575, 50, 180, 160);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(590, 65, 150, 34);
  ctx.fillStyle = '#fff';
  ctx.fillText('♟️ KỲ ĐÀI CỜ', 612, 88);

  // Vỉa hè lát gạch
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(0, 210, 800, 170);
  ctx.strokeStyle = '#fde68a';
  for (let gx = 0; gx < 800; gx += 50) {
    ctx.beginPath(); ctx.moveTo(gx, 210); ctx.lineTo(gx, 380); ctx.stroke();
  }

  // Vẽ từng người chơi
  Object.values(allPlayers).forEach(p => {
    // Bóng dưới chân
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 34, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Thân áo
    ctx.fillStyle = p.outfitColor;
    ctx.beginPath();
    ctx.roundRect(p.x - 14, p.y + 4, 28, 26, 8);
    ctx.fill();

    // Đầu & Tóc
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(p.x, p.y - 10, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = p.hairColor;
    ctx.beginPath();
    ctx.arc(p.x, p.y - 15, 16, Math.PI, Math.PI * 2);
    ctx.fill();

    // Phụ kiện trên đầu
    ctx.font = '18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(p.accessory, p.x, p.y - 28);

    // Bảng tên
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.beginPath();
    ctx.roundRect(p.x - 42, p.y - 54, 84, 18, 9);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(p.name, p.x, p.y - 41);

    // Bong bóng chat (hiện 5 giây)
    if (p.chat && Date.now() - p.chatTime < 5000) {
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.roundRect(p.x - 65, p.y - 82, 130, 22, 10);
      ctx.fill();
      ctx.fillStyle = '#111827';
      ctx.font = '11px sans-serif';
      ctx.fillText(p.chat, p.x, p.y - 67);
    }
  });

  requestAnimationFrame(drawTown);
}
drawTown();

// 4. LOGIC BẦU CUA
function selectChip(val) {
  selectedChip = val;
  document.querySelectorAll('.chip-btn').forEach(btn => {
    btn.classList.toggle('ring-2', Number(btn.textContent.replace('K', '000')) === val);
    btn.classList.toggle('ring-white', Number(btn.textContent.replace('K', '000')) === val);
  });
}

function betItem(item) {
  socket.emit('placeBet', { item, amount: selectedChip });
}

socket.on('betSuccess', (myBets) => {
  for (const [k, v] of Object.entries(myBets)) {
    const badge = document.getElementById('bet-' + k);
    if (badge) {
      badge.textContent = v >= 1000 ? (v / 1000) + 'K' : v;
      badge.classList.remove('hidden');
    }
  }
});

socket.on('bauCuaTick', (state) => {
  document.getElementById('bcTimer').textContent = state.timer + 's';
  if (state.phase === 'BETTING') {
    document.getElementById('bcDiceDisplay').textContent = '🥣 Đang lắc bát...';
    document.getElementById('bcStatusText').textContent = 'Chọn phỉnh và đặt cửa bên dưới!';
    if (state.timer === 15) {
      Object.keys(ICONS).forEach(k => document.getElementById('bet-' + k).classList.add('hidden'));
    }
  } else {
    document.getElementById('bcDiceDisplay').textContent = state.lastResult.map(i => ICONS[i]).join(' ');
    document.getElementById('bcStatusText').textContent = 'Mở bát!';
  }

  document.getElementById('bcHistory').innerHTML = state.history
    .map(h => `<span class="bg-emerald-800 px-1.5 py-0.5 rounded">${h.map(x => ICONS[x]).join('')}</span>`)
    .join('');
});

socket.on('bauCuaPayout', ({ winTotal, coins }) => {
  updateCoinHUD(coins);
  if (winTotal > 0) {
    document.getElementById('bcStatusText').textContent = `🎉 Bạn thắng +${winTotal.toLocaleString('vi-VN')} xu!`;
  }
});

// 5. LOGIC CÂU CÁ
function castRod() {
  const btn = document.getElementById('fishBtn');
  btn.disabled = true;
  document.getElementById('fishIcon').textContent = '🎣';
  document.getElementById('fishMsg').textContent = 'Phao đang nhấp nháy...';
  setTimeout(() => {
    socket.emit('fishCatch');
    btn.disabled = false;
  }, 1200);
}

socket.on('fishResult', ({ caught, coins }) => {
  updateCoinHUD(coins);
  document.getElementById('fishIcon').textContent = caught.icon;
  document.getElementById('fishMsg').textContent = `Câu được ${caught.name} (+${caught.price.toLocaleString('vi-VN')} xu)!`;
});

// 6. LOGIC CỜ TƯỚNG ĐƠN GIẢN ĐỒNG BỘ 2 NGƯỜI
const INIT_BOARD = [
  ['車','馬','象','士','將','士','象','馬','車'],
  ['','','','','','','','',''],
  ['','砲','','','','','','砲',''],
  ['卒','','卒','','卒','','卒','','卒'],
  ['','','','','','','','',''],
  ['','','','','','','','',''],
  ['兵','','兵','','兵','','兵','','兵'],
  ['','炮','','','','','','炮',''],
  ['','','','','','','','',''],
  ['俥','傌','相','仕','帥','仕','相','傌','俥']
];
let boardState = JSON.parse(JSON.stringify(INIT_BOARD));
let selectedCell = null;

function renderXiangqi() {
  const container = document.getElementById('xiangqiBoard');
  container.innerHTML = '';
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const piece = boardState[r][c];
      const cell = document.createElement('button');
      const isSelected = selectedCell && selectedCell.r === r && selectedCell.c === c;
      cell.className = `flex items-center justify-center border border-amber-700/40 text-sm font-black rounded ${
        isSelected ? 'bg-emerald-400' : 'bg-amber-100/80'
      }`;
      if (piece) {
        const isRed = '俥傌相仕帥炮兵'.includes(piece);
        cell.innerHTML = `<span class="w-7 h-7 rounded-full flex items-center justify-center bg-amber-50 border-2 ${
          isRed ? 'border-red-600 text-red-600' : 'border-gray-900 text-gray-900'
        }">${piece}</span>`;
      }
      cell.onclick = () => onCellClick(r, c);
      container.appendChild(cell);
    }
  }
}

function onCellClick(r, c) {
  if (!selectedCell) {
    if (boardState[r][c]) {
      selectedCell = { r, c };
      renderXiangqi();
    }
    return;
  }
  if (selectedCell.r === r && selectedCell.c === c) {
    selectedCell = null;
    renderXiangqi();
    return;
  }
  boardState[r][c] = boardState[selectedCell.r][selectedCell.c];
  boardState[selectedCell.r][selectedCell.c] = '';
  selectedCell = null;
  renderXiangqi();
  socket.emit('xiangqiMove', { boardState });
}

function resetXiangqi() {
  boardState = JSON.parse(JSON.stringify(INIT_BOARD));
  selectedCell = null;
  renderXiangqi();
  socket.emit('xiangqiMove', { boardState });
}

socket.on('xiangqiSync', ({ by, boardState: newBoard }) => {
  boardState = newBoard;
  document.getElementById('chessStatus').textContent = `Nước đi mới từ: ${by || 'Đối thủ'}`;
  renderXiangqi();
});

renderXiangqi();

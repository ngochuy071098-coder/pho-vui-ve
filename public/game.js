const socket = io();

let myId = null;
let latestState = null;
let hasEntered = false;

const MOUNTAIN_3D_POS = [
  [-9.5, 2.2, -3.5],
  [-6.2, 3.0, -7.2],
  [-2.2, 3.8, -9.2],
  [2.2, 3.8, -9.2],
  [6.2, 3.0, -7.2],
  [9.5, 2.2, -3.5]
];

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

function enterWorld() {
  const name = (document.getElementById('nameInput')?.value || '').trim() || 'Đạo Hữu';
  const outfitId = document.getElementById('outfitSelect')?.value || 'o1';
  socket.emit('enterWorld', { name, outfitId });
  hasEntered = true;
  document.getElementById('entryModal')?.classList.add('hidden');
}

socket.on('entered', ({ id }) => {
  myId = id;
  document.getElementById('entryModal')?.classList.add('hidden');
});

function digTreasure() { socket.emit('digTreasure'); }
function stealDrop(dropId) { socket.emit('stealDrop', dropId); }
function equipSlot(type, slotIdx, itemId) { socket.emit('equipSlot', { type, slotIdx, itemId }); }
function claimMountain(mntId) { socket.emit('claimMountain', mntId); }
function castArtifactPk(slotIdx) {
  const targetId = document.getElementById('pkTargetSelect')?.value;
  if (targetId) socket.emit('castArtifactPk', { slotIdx, targetId });
}
function castTechniqueSkill(slotIdx) {
  const targetId = document.getElementById('pkTargetSelect')?.value || null;
  socket.emit('castTechniqueSkill', { slotIdx, targetId });
}
function triggerAscension() { socket.emit('triggerAscension'); }
function buyPickaxe(pickId) { socket.emit('buyPickaxe', pickId); }
function buyOutfit(outfitId) { socket.emit('buyOutfit', outfitId); }
function adminBlessGodTier() {
  const targetId = document.getElementById('adminTargetSelect')?.value;
  if (targetId) socket.emit('adminBlessGodTier', targetId);
}
function revivePlayer() { socket.emit('revivePlayer'); }

function renderAll(state) {
  latestState = state;
  const playersMap = state.players || {};
  const playerList = Object.values(playersMap);
  const me = myId ? playersMap[myId] : null;
  const catalog = state.catalog || {};
  const techniques = catalog.techniques || [];
  const artifacts = catalog.artifacts || [];
  const mountains = catalog.mountains || [];
  const pickaxes = catalog.pickaxes || [];
  const outfits = catalog.outfits || [];
  const activeDrops = state.activeDrops || [];

  const bannerOverlay = document.getElementById('skillBannerOverlay');
  const bannerBox = document.getElementById('skillBannerBox');
  if (state.skillEffectBanner) {
    bannerOverlay?.classList.remove('hidden');
    if (bannerBox) bannerBox.textContent = state.skillEffectBanner.text;
  } else {
    bannerOverlay?.classList.add('hidden');
  }

  const deathModal = document.getElementById('deathModal');
  if (me && me.isDead) deathModal?.classList.remove('hidden');
  else deathModal?.classList.add('hidden');

  if (me) {
    document.getElementById('myNameText').textContent = `${me.isAdmin ? '👑 ' : ''}${me.name}`;
    document.getElementById('myLevelBadge').textContent = `Cấp ${me.level}`;
    document.getElementById('myRealmBadge').textContent = me.realmName;
    document.getElementById('myPowerBadge').textContent = `Chiến lực: ${fmt(me.powerScore)}`;
    document.getElementById('myExpText').textContent = fmt(me.exp);
    document.getElementById('myNextReqText').textContent = me.nextLevelReq ? fmt(me.nextLevelReq) : 'Tối đa';
    document.getElementById('myExpRateText').textContent = `+${fmt(me.expPerSec)}/s`;
    document.getElementById('myCoinsText').textContent = fmt(me.coins);
    document.getElementById('myHpText').textContent = `${fmt(me.hp)}/${fmt(me.maxHp)}`;
    document.getElementById('myMpText').textContent = `${fmt(me.mp)}/${fmt(me.maxMp)}`;

    const ascBtn = document.getElementById('ascendBtn');
    if (me.readyToAscend && !me.isAscensionTribulation) ascBtn?.classList.remove('hidden');
    else ascBtn?.classList.add('hidden');

    const digBtn = document.getElementById('digBtn');
    if (digBtn) {
      digBtn.disabled = Boolean(me.isDead || me.isAscensionTribulation || activeDrops.some(d => d.ownerId === me.id));
    }

    [0, 1].forEach(slotIdx => {
      const sel = document.getElementById(`techSlot${slotIdx}`);
      if (sel) {
        const cur = me.equippedTechs[slotIdx] || '';
        sel.innerHTML = `<option value="">-- Trống --</option>` + me.ownedTechs.map(tid => {
          const t = techniques.find(x => x.id === tid);
          return t ? `<option value="${t.id}" ${cur === t.id ? 'selected' : ''}>[${t.tierName}] ${escapeHtml(t.name)} (+${t.expPerSec}/s)</option>` : '';
        }).join('');
      }

      const artSel = document.getElementById(`artSlot${slotIdx}`);
      if (artSel) {
        const curA = me.equippedArtifacts[slotIdx] || '';
        artSel.innerHTML = `<option value="">-- Trống --</option>` + me.ownedArtifacts.map(aid => {
          const a = artifacts.find(x => x.id === aid);
          return a ? `<option value="${a.id}" ${curA === a.id ? 'selected' : ''}>[${a.tierName}] ${escapeHtml(a.name)} (Công ${a.damage})</option>` : '';
        }).join('');
      }
    });
  }

  const dropsOverlay = document.getElementById('activeDropsOverlay');
  if (dropsOverlay) {
    dropsOverlay.innerHTML = activeDrops.map(d => {
      const canSteal = me && !me.isDead && d.ownerId !== me.id && (me.mp || 0) >= 25;
      return `
        <button ${canSteal ? `onclick="stealDrop('${escapeHtml(d.dropId)}')"` : 'disabled'}
          class="anim-drop pointer-events-auto flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-slate-950/95 border-2 border-amber-400 text-xs font-black shadow-xl ${canSteal ? 'hover:scale-105 cursor-pointer' : 'cursor-default'}">
          <span>${d.itemType === 'tech' ? '📜' : '⚔️'}</span>
          <span class="text-amber-300">[${escapeHtml(d.item.tierName)}] ${escapeHtml(d.item.name)}</span>
          <span class="text-slate-400">(${escapeHtml(d.ownerName)})</span>
          <span class="text-rose-400">${d.secondsLeft}s ${canSteal ? '• Bấm Đoạt Bảo!' : ''}</span>
        </button>
      `;
    }).join('');
  }

  const pkSel = document.getElementById('pkTargetSelect');
  const others = playerList.filter(p => p.id !== myId);
  if (pkSel) {
    const prev = pkSel.value;
    pkSel.innerHTML = others.length
      ? others.map(p => `<option value="${p.id}">${escapeHtml(p.name)} (Cấp ${p.level} • HP ${fmt(p.hp)})</option>`).join('')
      : '<option value="">Chưa có đạo hữu khác</option>';
    if (prev && others.some(x => x.id === prev)) pkSel.value = prev;
  }

  document.getElementById('mountainsGrid').innerHTML = mountains.map(m => {
    const holder = playerList.find(p => p.mountainId === m.id);
    const isMine = holder && holder.id === myId;
    return `
      <button onclick="claimMountain(${m.id})" ${isMine ? 'disabled' : ''}
        class="p-2 rounded-xl border text-left transition ${isMine ? 'bg-amber-500/20 border-amber-400' : 'bg-slate-950/80 border-slate-800 hover:border-cyan-400'}">
        <div class="font-black truncate" style="color:${m.color}">☁️ ${escapeHtml(m.name)} (x${m.mult})</div>
        <div class="text-[10px] text-slate-300 truncate">${holder ? `Đang tọa: ${escapeHtml(holder.name)}` : 'Đỉnh núi trống'}</div>
      </button>
    `;
  }).join('');

  document.getElementById('pickaxesGrid').innerHTML = pickaxes.map(pk => {
    const owned = me?.ownedPickaxes?.includes(pk.id);
    const equipped = me?.pickaxeId === pk.id;
    return `
      <div class="bg-slate-950/80 border ${equipped ? 'border-amber-400' : 'border-slate-800'} rounded-2xl p-2.5 flex flex-col justify-between space-y-1.5">
        <div>
          <div class="font-black" style="color:${pk.color}">⛏️ ${escapeHtml(pk.name)}</div>
          <div class="text-[10px] text-slate-400">${escapeHtml(pk.desc)}</div>
        </div>
        <button onclick="buyPickaxe('${pk.id}')" ${equipped || (!owned && (me?.coins || 0) < pk.price) ? 'disabled' : ''}
          class="w-full py-1 rounded-lg bg-amber-400 text-slate-950 font-black text-[11px] disabled:opacity-40">
          ${equipped ? '✓ Đang dùng' : (owned ? 'Trang bị' : `Mua (${fmt(pk.price)} linh thạch)`)}
        </button>
      </div>
    `;
  }).join('');

  document.getElementById('outfitsGrid').innerHTML = outfits.map(o => {
    const owned = me?.ownedOutfits?.includes(o.id);
    const equipped = me?.outfitId === o.id;
    return `
      <div class="bg-slate-950/80 border ${equipped ? 'border-amber-400' : 'border-slate-800'} rounded-2xl p-2.5 flex flex-col justify-between space-y-1.5">
        <div>
          <div class="font-black text-white">👘 ${escapeHtml(o.name)}</div>
          <div class="text-[10px] text-slate-400">${escapeHtml(o.desc)}</div>
        </div>
        <button onclick="buyOutfit('${o.id}')" ${equipped || (!owned && (me?.coins || 0) < o.price) ? 'disabled' : ''}
          class="w-full py-1 rounded-lg bg-fuchsia-400 text-slate-950 font-black text-[11px] disabled:opacity-40">
          ${equipped ? '✓ Đang mặc' : (owned ? 'Mặc trang phục' : `Mua (${fmt(o.price)} linh thạch)`)}
        </button>
      </div>
    `;
  }).join('');

  const adminPanel = document.getElementById('adminPanel');
  if (me && me.isAdmin && adminPanel) {
    adminPanel.classList.remove('hidden');
    const admSel = document.getElementById('adminTargetSelect');
    if (admSel) {
      const prevA = admSel.value;
      admSel.innerHTML = playerList.map(p => `<option value="${p.id}">${escapeHtml(p.name)} (Cấp ${p.level})</option>`).join('');
      if (prevA && playersMap[prevA]) admSel.value = prevA;
    }
  }

  document.getElementById('worldLogsBox').innerHTML = (state.worldLogs || [])
    .map(l => `<div class="bg-slate-950/70 px-2.5 py-1.5 rounded-lg border border-slate-800">${escapeHtml(l.text)}</div>`)
    .join('');

  document.getElementById('allTechsCatalog').innerHTML = techniques.map(t => {
    const has = me?.ownedTechs?.includes(t.id);
    return `<div class="px-2 py-1.5 rounded-lg border ${has ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200' : 'bg-slate-950/60 border-slate-800 text-slate-400'}">
      <b>${t.rank}. ${escapeHtml(t.name)}</b> <span class="text-[10px]">(${t.tierName} • +${t.expPerSec}/s)</span>
    </div>`;
  }).join('');

  document.getElementById('allArtifactsCatalog').innerHTML = artifacts.map(a => {
    const has = me?.ownedArtifacts?.includes(a.id);
    return `<div class="px-2 py-1.5 rounded-lg border ${has ? 'bg-amber-950/40 border-amber-500/50 text-amber-200' : 'bg-slate-950/60 border-slate-800 text-slate-400'}">
      <b>${a.rank}. ${escapeHtml(a.name)}</b> <span class="text-[10px]">(${a.tierName} • Công ${a.damage})</span>
      <div class="text-[10px] opacity-80">${escapeHtml(a.desc)}</div>
    </div>`;
  }).join('');
}

async function initImmortalMountain3D() {
  const container = document.getElementById('pond3dContainer');
  if (!container) return;

  try {
    const [THREE, { OrbitControls }] = await Promise.all([
      import('https://unpkg.com/three@0.170.0/build/three.module.js'),
      import('https://unpkg.com/three@0.170.0/examples/jsm/controls/OrbitControls.js')
    ]);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#09132c');
    scene.fog = new THREE.FogExp2('#09132c', 0.018);

    const w = container.clientWidth || 960;
    const h = container.clientHeight || 430;
    const camera = new THREE.PerspectiveCamera(48, w / h, 0.1, 150);
    camera.position.set(0, 13, 21);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.target.set(0, 2.2, -3);

    scene.add(new THREE.AmbientLight('#dbeafe', 0.95));
    const sun = new THREE.DirectionalLight('#fef08a', 1.7);
    sun.position.set(10, 25, 14);
    scene.add(sun);

    const cloudSea = new THREE.Mesh(
      new THREE.CircleGeometry(32, 48),
      new THREE.MeshStandardMaterial({ color: '#1e3a8a', roughness: 0.9 })
    );
    cloudSea.rotation.x = -Math.PI / 2;
    cloudSea.position.y = -1.5;
    scene.add(cloudSea);

    const plaza = new THREE.Mesh(
      new THREE.CylinderGeometry(4.6, 5.4, 0.7, 48),
      new THREE.MeshStandardMaterial({ color: '#1e1b4b', emissive: '#78350f', emissiveIntensity: 0.4 })
    );
    plaza.position.set(0, 0.2, 2.5);
    scene.add(plaza);

    const plazaRing = new THREE.Mesh(
      new THREE.RingGeometry(2.6, 4.1, 48),
      new THREE.MeshBasicMaterial({ color: '#facc15', side: THREE.DoubleSide })
    );
    plazaRing.rotation.x = -Math.PI / 2;
    plazaRing.position.set(0, 0.58, 2.5);
    scene.add(plazaRing);

    const centralBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 1.5, 22, 24, 1, true),
      new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.24, side: THREE.DoubleSide })
    );
    centralBeam.position.set(0, 11, 2.5);
    scene.add(centralBeam);

    const OUTFIT_COLORS = {
      o1: 0x0f766e,
      o2: 0xf8fafc,
      o3: 0x1e293b,
      o4: 0x15803d,
      o5: 0x7e22ce,
      o6: 0x991b1b,
      o7: 0x1d4ed8,
      o8: 0xe11d48,
      o9: 0xb45309
    };

    function createLabelSprite(text, bgColor = 'rgba(15,23,42,0.85)', textColor = '#fef08a') {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 64;
      const g = c.getContext('2d');
      g.fillStyle = bgColor;
      g.beginPath();
      g.roundRect(8, 10, 240, 44, 12);
      g.fill();
      g.strokeStyle = textColor;
      g.lineWidth = 2;
      g.stroke();
      g.fillStyle = textColor;
      g.font = 'bold 20px sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(text, 128, 33);
      const tex = new THREE.CanvasTexture(c);
      const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
      const sp = new THREE.Sprite(mat);
      sp.scale.set(3.4, 0.85, 1);
      return sp;
    }

    const mntColors = ['#22c55e', '#38bdf8', '#c084fc', '#f97316', '#e0f2fe', '#facc15'];
    const mntLabels = ['Phàm Phẩm', 'Hoàng Phẩm', 'Huyền Phẩm', 'Địa Phẩm', 'Thiên Phẩm', 'Thánh Phẩm'];
    const cloudGroups = [];

    MOUNTAIN_3D_POS.forEach(([mx, my, mz], idx) => {
      const peak = new THREE.Mesh(
        new THREE.ConeGeometry(2.8, my + 3.0, 8),
        new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.82 })
      );
      peak.position.set(mx, (my - 1.5) * 0.5, mz);
      scene.add(peak);

      const grotto = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 1.0, 0.4),
        new THREE.MeshStandardMaterial({ color: '#0f172a', emissive: mntColors[idx], emissiveIntensity: 0.45 })
      );
      grotto.position.set(mx + 0.75, my * 0.45, mz + 1.15);
      scene.add(grotto);

      const cloudGrp = new THREE.Group();
      const cloudMat = new THREE.MeshStandardMaterial({
        color: '#f8fafc',
        emissive: mntColors[idx],
        emissiveIntensity: 0.35,
        roughness: 0.4
      });
      for (let c = 0; c < 6; c++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.75 + (c % 2) * 0.25, 16, 16), cloudMat);
        puff.position.set(Math.cos(c * 1.05) * 0.95, 0, Math.sin(c * 1.05) * 0.95);
        puff.scale.y = 0.55;
        cloudGrp.add(puff);
      }
      cloudGrp.position.set(mx, my + 0.3, mz);
      scene.add(cloudGrp);
      cloudGroups.push(cloudGrp);

      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.26, 1.35, 8),
        new THREE.MeshStandardMaterial({ color: '#78350f' })
      );
      trunk.position.set(mx - 0.65, my + 0.95, mz - 0.45);
      scene.add(trunk);

      const foliage = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.8),
        new THREE.MeshStandardMaterial({ color: mntColors[idx], emissive: mntColors[idx], emissiveIntensity: 0.3 })
      );
      foliage.position.set(mx - 0.65, my + 1.75, mz - 0.45);
      scene.add(foliage);

      const lbl = createLabelSprite(`☁️ ${mntLabels[idx]}`, 'rgba(15,23,42,0.85)', mntColors[idx]);
      lbl.position.set(mx, my + 2.95, mz);
      scene.add(lbl);
    });

    const playerMeshes = new Map();
    function getOrCreateCultivator3D(p) {
      if (playerMeshes.has(p.id)) return playerMeshes.get(p.id);
      const grp = new THREE.Group();

      const robeMat = new THREE.MeshStandardMaterial({ color: OUTFIT_COLORS[p.outfitId] || 0x38bdf8 });
      const robe = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.95, 16), robeMat);
      robe.position.y = 0.5;
      grp.add(robe);
      grp.userData.robeMat = robeMat;

      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 16, 16),
        new THREE.MeshStandardMaterial({ color: '#fde68a' })
      );
      head.position.y = 1.15;
      grp.add(head);

      const auraShield = new THREE.Mesh(
        new THREE.TorusGeometry(0.75, 0.03, 8, 32),
        new THREE.MeshBasicMaterial({ color: '#38bdf8' })
      );
      auraShield.position.y = 0.85;
      auraShield.rotation.x = Math.PI / 3;
      grp.add(auraShield);
      grp.userData.auraShield = auraShield;

      const nameSprite = createLabelSprite(`${p.name} • C${p.level}`, 'rgba(2,6,23,0.8)', '#38bdf8');
      nameSprite.position.set(0, 1.95, 0);
      nameSprite.scale.set(2.4, 0.6, 1);
      grp.add(nameSprite);

      scene.add(grp);
      playerMeshes.set(p.id, grp);
      return grp;
    }

    window.addEventListener('resize', () => {
      const nw = container.clientWidth || 960;
      const nh = container.clientHeight || 430;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });

    const clock = new THREE.Clock();
    function animate3D() {
      requestAnimationFrame(animate3D);
      const t = clock.getElapsedTime();
      const playersMap = latestState?.players || {};
      const activeIds = new Set(Object.keys(playersMap));

      for (const [id, mesh] of playerMeshes.entries()) {
        if (!activeIds.has(id)) {
          scene.remove(mesh);
          playerMeshes.delete(id);
        }
      }

      cloudGroups.forEach((cg, idx) => {
        cg.position.y = MOUNTAIN_3D_POS[idx][1] + 0.3 + Math.sin(t * 1.6 + idx) * 0.12;
      });

      let anyAsc = false;
      for (const p of Object.values(playersMap)) {
        const grp = getOrCreateCultivator3D(p);
        if (grp.userData.robeMat) {
          grp.userData.robeMat.color.setHex(OUTFIT_COLORS[p.outfitId] || 0x38bdf8);
        }
        if (grp.userData.auraShield) {
          grp.userData.auraShield.rotation.z = t * 2.5;
          grp.userData.auraShield.rotation.y = t * 1.5;
        }

        if (p.isAscensionTribulation) {
          anyAsc = true;
          grp.position.set(0, 1.4 + Math.sin(t * 7) * 0.25, 2.5);
          grp.rotation.y = t * 2.5;
        } else {
          const [mx, my, mz] = MOUNTAIN_3D_POS[p.mountainId ?? 0] || MOUNTAIN_3D_POS[0];
          grp.position.set(mx + 0.2, my + 0.55, mz + 0.25);
          grp.rotation.y = 0;
        }
      }

      plazaRing.rotation.z = t * (anyAsc ? 2.4 : 0.45);
      centralBeam.material.opacity = anyAsc ? 0.55 : 0.22;

      controls.update();
      renderer.render(scene, camera);
    }
    animate3D();
  } catch (err) {
    console.warn('3D init error, fallback canvas:', err);
    const canvas = document.createElement('canvas');
    canvas.width = container.clientWidth || 960;
    canvas.height = container.clientHeight || 430;
    canvas.className = 'w-full h-full block';
    container.innerHTML = '';
    container.appendChild(canvas);
    const ctx = canvas.getContext('2d');

    function renderFallback(now) {
      requestAnimationFrame(renderFallback);
      const t = (now || 0) * 0.001;
      const cw = canvas.width;
      const ch = canvas.height;

      const grad = ctx.createLinearGradient(0, 0, 0, ch);
      grad.addColorStop(0, '#09132c');
      grad.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, cw, ch);

      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(cw * 0.5, ch * 0.68, 95, 32, 0, 0, Math.PI * 2);
      ctx.stroke();

      const colors = ['#22c55e', '#38bdf8', '#c084fc', '#f97316', '#e0f2fe', '#facc15'];
      for (let i = 0; i < 6; i++) {
        const mx = cw * (0.14 + i * 0.144);
        const my = ch * (0.42 - Math.sin((i / 5) * Math.PI) * 0.14) + Math.sin(t * 2 + i) * 3;
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.moveTo(mx - 42, ch * 0.62);
        ctx.lineTo(mx, my);
        ctx.lineTo(mx + 42, ch * 0.62);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = colors[i];
        ctx.beginPath();
        ctx.ellipse(mx, my, 24, 9, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      const plist = Object.values(latestState?.players || {});
      plist.forEach((p, idx) => {
        const px = cw * (0.14 + ((p.mountainId ?? idx) % 6) * 0.144);
        const py = ch * (0.38 - Math.sin((((p.mountainId ?? idx) % 6) / 5) * Math.PI) * 0.14);
        ctx.fillStyle = '#fef08a';
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`🧘 ${p.name} (Cấp ${p.level})`, px, py - 14);
      });
    }
    renderFallback(0);
  }
}

initImmortalMountain3D();
socket.on('stateUpdate', renderAll);

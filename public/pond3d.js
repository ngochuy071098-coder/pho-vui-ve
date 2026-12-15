import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const SPOT_3D_COORDS = [
  [-6.8, 0.2, 4.2],
  [-4.6, 0.2, -3.2],
  [0.0, 0.2, 6.2],
  [4.6, 0.2, -3.2],
  [6.8, 0.2, 4.2]
];

export function createImmortalPond3D(containerEl, getStateFn) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#070d1f');
  scene.fog = new THREE.FogExp2('#070d1f', 0.022);

  const width = containerEl.clientWidth || 960;
  const height = containerEl.clientHeight || 400;

  const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 120);
  camera.position.set(0, 11.5, 16.5);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  containerEl.innerHTML = '';
  containerEl.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI * 0.46;
  controls.minDistance = 7;
  controls.maxDistance = 30;
  controls.target.set(0, 0.8, 0);

  scene.add(new THREE.AmbientLight('#bae6fd', 0.85));
  const sunLight = new THREE.DirectionalLight('#fef08a', 1.6);
  sunLight.position.set(8, 18, 10);
  scene.add(sunLight);

  const pointGlow = new THREE.PointLight('#38bdf8', 2.2, 24);
  pointGlow.position.set(0, 3.5, 0);
  scene.add(pointGlow);

  // Mặt hồ 3D
  const waterMesh = new THREE.Mesh(
    new THREE.CircleGeometry(9.2, 64),
    new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.22, metalness: 0.35 })
  );
  waterMesh.rotation.x = -Math.PI / 2;
  scene.add(waterMesh);

  // Vành hồ & điện tông môn
  const rimMesh = new THREE.Mesh(
    new THREE.TorusGeometry(9.3, 0.35, 12, 64),
    new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.6 })
  );
  rimMesh.rotation.x = -Math.PI / 2;
  rimMesh.position.y = 0.15;
  scene.add(rimMesh);

  const hallMesh = new THREE.Mesh(
    new THREE.BoxGeometry(7.5, 2.4, 2.4),
    new THREE.MeshStandardMaterial({ color: '#451a03', roughness: 0.7 })
  );
  hallMesh.position.set(0, 1.2, -9.5);
  scene.add(hallMesh);

  const roofMesh = new THREE.Mesh(
    new THREE.ConeGeometry(6.2, 2.3, 4),
    new THREE.MeshStandardMaterial({ color: '#065f46', roughness: 0.5 })
  );
  roofMesh.position.set(0, 3.5, -9.5);
  roofMesh.rotation.y = Math.PI / 4;
  scene.add(roofMesh);

  // Đài Phi Thăng 3D ở giữa hồ
  const altarGroup = new THREE.Group();
  const altarBase = new THREE.Mesh(
    new THREE.CylinderGeometry(2.3, 2.8, 0.55, 32),
    new THREE.MeshStandardMaterial({ color: '#1e1b4b', emissive: '#312e81', emissiveIntensity: 0.4 })
  );
  altarBase.position.y = 0.28;
  altarGroup.add(altarBase);

  const altarRing = new THREE.Mesh(
    new THREE.RingGeometry(1.4, 2.05, 32),
    new THREE.MeshBasicMaterial({ color: '#facc15', side: THREE.DoubleSide })
  );
  altarRing.rotation.x = -Math.PI / 2;
  altarRing.position.y = 0.58;
  altarGroup.add(altarRing);
  scene.add(altarGroup);

  // Cột sáng & tia sét khi độ kiếp
  const pillarMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.4, 18, 24, 1, true),
    new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.28, side: THREE.DoubleSide })
  );
  pillarMesh.position.set(0, 9, 0);
  pillarMesh.visible = false;
  scene.add(pillarMesh);

  const lightningMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.25, 16, 8),
    new THREE.MeshBasicMaterial({ color: '#7dd3fc' })
  );
  lightningMesh.position.set(0, 8, 0);
  lightningMesh.visible = false;
  scene.add(lightningMesh);

  // 5 bục ngồi câu quanh hồ
  SPOT_3D_COORDS.forEach(([x, y, z], idx) => {
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(1.05, 1.25, 0.3, 24),
      new THREE.MeshStandardMaterial({
        color: idx === 4 ? '#7e22ce' : '#1e293b',
        emissive: idx === 4 ? '#c084fc' : '#0f172a',
        emissiveIntensity: 0.35
      })
    );
    pad.position.set(x, y, z);
    scene.add(pad);
  });

  const cultivatorMeshes = new Map();

  function getOrCreateCultivator(playerId, gender) {
    if (cultivatorMeshes.has(playerId)) return cultivatorMeshes.get(playerId);
    const grp = new THREE.Group();
    const robeColor = gender === 'female' ? '#ec4899' : '#0ea5e9';
    const body = new THREE.Mesh(
      new THREE.ConeGeometry(0.48, 1.25, 16),
      new THREE.MeshStandardMaterial({ color: robeColor, roughness: 0.45 })
    );
    body.position.y = 0.95;
    grp.add(body);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.3, 16, 16),
      new THREE.MeshStandardMaterial({ color: '#fde68a', roughness: 0.5 })
    );
    head.position.y = 1.75;
    grp.add(head);

    scene.add(grp);
    cultivatorMeshes.set(playerId, grp);
    return grp;
  }

  window.addEventListener('resize', () => {
    const w = containerEl.clientWidth || 960;
    const h = containerEl.clientHeight || 400;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();
    const state = getStateFn?.() || {};
    const playersMap = state.players || {};
    const activeIds = new Set(Object.keys(playersMap));

    for (const [id, mesh] of cultivatorMeshes.entries()) {
      if (!activeIds.has(id)) {
        scene.remove(mesh);
        cultivatorMeshes.delete(id);
      }
    }

    let anyAscending = false;
    for (const p of Object.values(playersMap)) {
      const grp = getOrCreateCultivator(p.id, p.gender);
      if (p.isAscensionTribulation) {
        anyAscending = true;
        grp.position.set(0, 1.35 + Math.sin(elapsed * 7) * 0.2, 0);
        grp.rotation.y = elapsed * 2.2;
      } else {
        const [sx, sy, sz] = SPOT_3D_COORDS[p.dojoSpot ?? 0] || SPOT_3D_COORDS[0];
        grp.position.set(sx, sy + 0.15, sz);
        grp.rotation.y = Math.atan2(-sx, -sz);
      }
    }

    altarRing.rotation.z = elapsed * (anyAscending ? 2.5 : 0.5);
    pillarMesh.visible = anyAscending;
    lightningMesh.visible = anyAscending && Math.sin(elapsed * 26) > -0.2;
    if (lightningMesh.visible) {
      lightningMesh.position.x = Math.sin(elapsed * 35) * 0.35;
      lightningMesh.position.z = Math.cos(elapsed * 31) * 0.35;
    }
    pointGlow.intensity = anyAscending ? 4.5 + Math.sin(elapsed * 20) * 1.5 : 2.0;

    controls.update();
    renderer.render(scene, camera);
  }

  animate();
}

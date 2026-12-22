// The site is intentionally content-first. This small script only adds a
// convenience: close the mobile navigation after a visitor follows a link.
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const openMenu = document.querySelector('.mobile-menu[open]');
  if (!openMenu) return;
  openMenu.removeAttribute('open');
  openMenu.querySelector('summary')?.focus();
});

document.addEventListener('click', (event) => {
  const link = event.target.closest('.mobile-menu a');
  if (!link) return;
  const menu = link.closest('.mobile-menu');
  if (menu) menu.removeAttribute('open');
});

// Replace unavailable third-party event images with bundled, branded artwork.
// The fallback is applied once per image so a missing asset can never loop.
document.addEventListener('error', (event) => {
  const image = event.target;
  if (!(image instanceof HTMLImageElement)) return;
  const fallback = image.dataset.fallback;
  if (!fallback || image.dataset.fallbackApplied === 'true') {
    image.classList.add('image-unavailable');
    return;
  }
  image.dataset.fallbackApplied = 'true';
  image.src = fallback;
}, true);


// Interactive sport artwork: switch scenes without navigating away.
(() => {
  const visual = document.querySelector('[data-sport-visual]');
  if (!visual) return;

  const sports = {
    badminton: { title: 'Badminton', description: 'Fast footwork. Sharp timing.', index: '01 / 04' },
    'table-tennis': { title: 'Table tennis', description: 'Quick reactions. Clean returns.', index: '02 / 04' },
    chess: { title: 'Chess', description: 'Think ahead. Stay composed.', index: '03 / 04' },
    athletics: { title: 'Athletics', description: 'Find your pace. Keep moving.', index: '04 / 04' }
  };

  const buttons = Array.from(visual.querySelectorAll('[data-sport-select]'));
  const scenes = Array.from(visual.querySelectorAll('[data-sport-art]'));
  const title = visual.querySelector('[data-sport-title]');
  const description = visual.querySelector('[data-sport-description]');
  const index = visual.querySelector('[data-sport-index]');

  function activateSport(key, moveFocus = false) {
    const sport = sports[key];
    if (!sport) return;
    visual.dataset.activeSport = key;
    if (title) title.textContent = sport.title;
    if (description) description.textContent = sport.description;
    if (index) index.textContent = sport.index;
    buttons.forEach((button) => {
      const active = button.dataset.sportSelect === key;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
      if (active && moveFocus) button.focus();
    });
    scenes.forEach((scene) => {
      scene.classList.toggle('is-active', scene.dataset.sportArt === key);
    });
  }

  buttons.forEach((button, buttonIndex) => {
    button.addEventListener('click', () => activateSport(button.dataset.sportSelect));
    button.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      let nextIndex = buttonIndex;
      if (event.key === 'ArrowRight') nextIndex = (buttonIndex + 1) % buttons.length;
      if (event.key === 'ArrowLeft') nextIndex = (buttonIndex - 1 + buttons.length) % buttons.length;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = buttons.length - 1;
      activateSport(buttons[nextIndex].dataset.sportSelect, true);
    });
  });

  activateSport(visual.dataset.activeSport || 'badminton');
})();


// Real 3D sports playground. The illustrated SVG remains the fallback.
(() => {
  const visual = document.querySelector('[data-sport-visual]');
  if (!visual) return;

  const THREE_CDN = 'https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.js';
  const sportNames = {
    badminton: { title: 'Badminton', description: 'Fast footwork. Sharp timing.', index: '01 / 04' },
    'table-tennis': { title: 'Table tennis', description: 'Quick reactions. Clean returns.', index: '02 / 04' },
    chess: { title: 'Chess', description: 'Think ahead. Stay composed.', index: '03 / 04' },
    athletics: { title: 'Athletics', description: 'Find your pace. Keep moving.', index: '04 / 04' }
  };

  const stage = visual.querySelector('.sport-visual-stage');
  const title = visual.querySelector('[data-sport-title]');
  const description = visual.querySelector('[data-sport-description]');
  const index = visual.querySelector('[data-sport-index]');
  const resetButton = visual.querySelector('[data-3d-reset]');
  const buttons = Array.from(visual.querySelectorAll('[data-sport-select]'));
  let attempted = false;
  let activeKey = visual.dataset.activeSport || 'badminton';
  let renderer = null;
  let scene = null;
  let camera = null;
  let modelRoot = null;
  let sceneGroups = {};
  let activeGroup = null;
  let animationFrame = 0;
  let resizeObserver = null;
  let dragging = false;
  let pointerId = null;
  let lastX = 0;
  let lastY = 0;
  let rotationX = -0.22;
  let rotationY = -0.52;
  let targetRotationX = rotationX;
  let targetRotationY = rotationY;
  let velocityY = 0;
  let velocityX = 0;
  let disposed = false;
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function makeMaterial(THREE, color, roughness, metalness) {
    return new THREE.MeshStandardMaterial({
      color: color,
      roughness: roughness === undefined ? 0.62 : roughness,
      metalness: metalness === undefined ? 0.02 : metalness
    });
  }

  function addBox(THREE, parent, width, height, depth, x, y, z, material, rotationY) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
    mesh.position.set(x, y, z);
    if (rotationY) mesh.rotation.y = rotationY;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function addCylinder(THREE, parent, radiusTop, radiusBottom, height, x, y, z, material, radialSegments) {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(radiusTop, radiusBottom, height, radialSegments || 24),
      material
    );
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function addSphere(THREE, parent, radius, x, y, z, material, widthSegments, heightSegments) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(radius, widthSegments || 24, heightSegments || 16),
      material
    );
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function addSegment(THREE, parent, start, end, radius, material) {
    const a = new THREE.Vector3(start[0], start[1], start[2]);
    const b = new THREE.Vector3(end[0], end[1], end[2]);
    const direction = new THREE.Vector3().subVectors(b, a);
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, direction.length(), 16),
      material
    );
    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function addLine(THREE, parent, points, color, opacity, lineWidth) {
    const geometry = new THREE.BufferGeometry().setFromPoints(
      points.map(function (point) { return new THREE.Vector3(point[0], point[1], point[2]); })
    );
    const material = new THREE.LineBasicMaterial({
      color: color,
      transparent: opacity !== undefined && opacity < 1,
      opacity: opacity === undefined ? 1 : opacity,
      linewidth: lineWidth || 1
    });
    const line = new THREE.Line(geometry, material);
    parent.add(line);
    return line;
  }

  function makePlatform(THREE, parent, accent) {
    const stone = makeMaterial(THREE, 0xeee4d5, 0.8, 0.02);
    const porcelain = makeMaterial(THREE, 0xfffbf4, 0.42, 0.08);
    const trim = makeMaterial(THREE, accent, 0.34, 0.36);
    addCylinder(THREE, parent, 3.02, 3.12, 0.22, 0, 0, 0, stone, 88);
    addCylinder(THREE, parent, 2.98, 2.98, 0.035, 0, 0.126, 0, porcelain, 88);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.0, 0.025, 8, 100), trim);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.12;
    ring.castShadow = true;
    parent.add(ring);
    const dotMaterial = makeMaterial(THREE, 0xd5b889, 0.45, 0.18);
    [[-2.72, 0.15, -2.0], [2.72, 0.15, -2.0], [-2.72, 0.15, 2.0], [2.72, 0.15, 2.0]].forEach(function (p) {
      addSphere(THREE, parent, 0.035, p[0], p[1], p[2], dotMaterial, 12, 8);
    });
  }

  function buildBadminton(THREE, parent, materials) {
    makePlatform(THREE, parent, 0xa83f3d);
    const court = makeMaterial(THREE, 0xc8ddc9, 0.78, 0);
    const white = makeMaterial(THREE, 0xfffdf8, 0.42, 0.02);
    const netMat = new THREE.MeshStandardMaterial({
      color: 0xf8f3e9,
      roughness: 0.9,
      transparent: true,
      opacity: 0.68,
      side: THREE.DoubleSide
    });
    const red = makeMaterial(THREE, 0xa83f3d, 0.4, 0.12);
    const gold = makeMaterial(THREE, 0xd4aa6f, 0.42, 0.18);
    addBox(THREE, parent, 4.85, 0.075, 2.64, 0, 0.19, 0, court);
    const lineY = 0.232;
    addBox(THREE, parent, 4.68, 0.012, 0.018, 0, lineY, -1.19, white);
    addBox(THREE, parent, 4.68, 0.012, 0.018, 0, lineY, 1.19, white);
    addBox(THREE, parent, 0.018, 0.012, 2.38, -2.27, lineY, 0, white);
    addBox(THREE, parent, 0.018, 0.012, 2.38, 2.27, lineY, 0, white);
    addBox(THREE, parent, 0.014, 0.012, 2.38, -1.58, lineY, 0, white);
    addBox(THREE, parent, 0.014, 0.012, 2.38, 1.58, lineY, 0, white);
    addBox(THREE, parent, 0.014, 0.012, 2.38, 0, lineY, 0, white);
    addBox(THREE, parent, 1.38, 0.012, 0.014, -1.58, lineY, 0, white);
    addBox(THREE, parent, 1.38, 0.012, 0.014, 1.58, lineY, 0, white);
    addBox(THREE, parent, 0.025, 0.72, 2.72, 0, 0.59, 0, netMat);
    addBox(THREE, parent, 0.055, 0.055, 2.78, 0, 0.96, 0, white);
    [-1.38, 1.38].forEach(function (z) {
      addCylinder(THREE, parent, 0.035, 0.045, 1.0, 0, 0.61, z, gold, 18);
      addSphere(THREE, parent, 0.06, 0, 1.13, z, red, 16, 12);
    });
    const racket = new THREE.Group();
    racket.position.set(-1.26, 0.35, 0.72);
    racket.rotation.y = -0.38;
    parent.add(racket);
    const frame = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.042, 12, 64), red);
    frame.scale.set(0.82, 1.16, 1);
    frame.rotation.x = Math.PI / 2;
    frame.castShadow = true;
    racket.add(frame);
    const grip = addCylinder(THREE, racket, 0.035, 0.048, 0.82, -0.48, 0, 0, gold, 16);
    grip.rotation.z = Math.PI / 2;
    const stringPoints = [];
    for (let n = -3; n <= 3; n += 1) {
      const offset = n * 0.085;
      stringPoints.push([-0.23, 0, offset], [0.23, 0, offset]);
      stringPoints.push([offset * 0.7, 0, -0.39], [offset * 0.7, 0, 0.39]);
    }
    const strings = new THREE.BufferGeometry().setFromPoints(
      stringPoints.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); })
    );
    const stringLines = new THREE.LineSegments(strings, new THREE.LineBasicMaterial({ color: 0xe5d2b8, transparent: true, opacity: 0.88 }));
    racket.add(stringLines);
    const shuttle = new THREE.Group();
    shuttle.position.set(1.35, 0.8, -0.48);
    shuttle.rotation.z = -0.68;
    parent.add(shuttle);
    const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 12, 1, true), makeMaterial(THREE, 0xfff8ec, 0.65, 0));
    skirt.castShadow = true;
    shuttle.add(skirt);
    const cork = addCylinder(THREE, shuttle, 0.105, 0.13, 0.15, 0, 0.23, 0, gold, 20);
    const seam = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.012, 6, 24), red);
    seam.position.y = 0.19;
    shuttle.add(seam);
    const arc = [];
    for (let i = 0; i <= 28; i += 1) {
      const t = i / 28;
      arc.push([-1.3 + t * 2.65, 0.36 + Math.sin(t * Math.PI) * 0.88, 0.72 - t * 1.2]);
    }
    const curve = new THREE.CatmullRomCurve3(arc.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); }));
    const trajectory = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.012, 6, false), gold);
    parent.add(trajectory);
    return { moving: shuttle, racket: racket };
  }

  function buildTableTennis(THREE, parent) {
    makePlatform(THREE, parent, 0x9b7650);
    const green = makeMaterial(THREE, 0x9dbda9, 0.48, 0.04);
    const edge = makeMaterial(THREE, 0x8c9d8a, 0.42, 0.1);
    const white = makeMaterial(THREE, 0xfffdf8, 0.36, 0.04);
    const legs = makeMaterial(THREE, 0x9f7854, 0.47, 0.12);
    const red = makeMaterial(THREE, 0xa83f3d, 0.4, 0.1);
    addBox(THREE, parent, 4.62, 0.13, 2.5, 0, 0.77, 0, edge);
    addBox(THREE, parent, 4.55, 0.075, 2.43, 0, 0.87, 0, green);
    [-1, 1].forEach(function (x) {
      [-1, 1].forEach(function (z) {
        addBox(THREE, parent, 0.12, 0.76, 0.12, x * 1.88, 0.37, z * 0.91, legs);
      });
    });
    addBox(THREE, parent, 0.04, 0.78, 0.08, 0, 0.4, 0, legs);
    addBox(THREE, parent, 4.42, 0.018, 0.018, 0, 0.92, -1.17, white);
    addBox(THREE, parent, 4.42, 0.018, 0.018, 0, 0.92, 1.17, white);
    addBox(THREE, parent, 0.018, 0.018, 2.34, -2.2, 0.92, 0, white);
    addBox(THREE, parent, 0.018, 0.018, 2.34, 2.2, 0.92, 0, white);
    addBox(THREE, parent, 0.018, 0.018, 2.34, 0, 0.92, 0, white);
    const net = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.58, 2.48), new THREE.MeshStandardMaterial({
      color: 0xf8f4eb, roughness: 0.95, transparent: true, opacity: 0.84
    }));
    net.position.set(0, 1.2, 0);
    net.castShadow = true;
    parent.add(net);
    addBox(THREE, parent, 0.055, 0.045, 2.52, 0, 1.5, 0, white);
    [-1.28, 1.28].forEach(function (z) {
      addCylinder(THREE, parent, 0.025, 0.03, 0.7, 0, 1.19, z, legs, 16);
    });
    const paddle = new THREE.Group();
    paddle.position.set(-1.36, 0.5, 1.14);
    paddle.rotation.x = -0.22;
    paddle.rotation.z = -0.28;
    parent.add(paddle);
    const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.075, 48), red);
    blade.rotation.x = Math.PI / 2;
    blade.position.y = 0.14;
    blade.castShadow = true;
    paddle.add(blade);
    const bladeInset = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.018, 48), makeMaterial(THREE, 0xe9b77b, 0.5, 0.05));
    bladeInset.rotation.x = Math.PI / 2;
    bladeInset.position.y = 0.19;
    paddle.add(bladeInset);
    const handle = addCylinder(THREE, paddle, 0.055, 0.06, 0.48, 0, -0.08, 0, legs, 18);
    handle.rotation.z = Math.PI / 2;
    const ball = addSphere(THREE, parent, 0.105, 1.12, 1.37, -0.82, white, 24, 16);
    const ballHighlight = addSphere(THREE, ball, 0.025, -0.045, 0.035, 0.055, gold, 12, 8);
    return { moving: ball, paddle: paddle };
  }

  function buildChess(THREE, parent) {
    makePlatform(THREE, parent, 0xa83f3d);
    const wood = makeMaterial(THREE, 0xb88b5c, 0.5, 0.08);
    const lightTile = makeMaterial(THREE, 0xf8efe1, 0.6, 0.02);
    const darkTile = makeMaterial(THREE, 0xcda982, 0.62, 0.02);
    const ivory = makeMaterial(THREE, 0xfff9ee, 0.34, 0.08);
    const red = makeMaterial(THREE, 0x9f3e39, 0.36, 0.1);
    const gold = makeMaterial(THREE, 0xd8ae73, 0.36, 0.22);
    addBox(THREE, parent, 3.18, 0.16, 3.18, 0, 0.22, 0, wood);
    const square = 0.365;
    const start = -1.46;
    for (let row = 0; row < 8; row += 1) {
      for (let col = 0; col < 8; col += 1) {
        addBox(THREE, parent, square, 0.045, square,
          start + col * square + square / 2, 0.323, start + row * square + square / 2,
          (row + col) % 2 === 0 ? lightTile : darkTile);
      }
    }
    const profile = [
      new THREE.Vector2(0, 0), new THREE.Vector2(0.12, 0.018),
      new THREE.Vector2(0.16, 0.055), new THREE.Vector2(0.12, 0.09),
      new THREE.Vector2(0.085, 0.16), new THREE.Vector2(0.12, 0.21),
      new THREE.Vector2(0.075, 0.25), new THREE.Vector2(0.055, 0.32),
      new THREE.Vector2(0.095, 0.35), new THREE.Vector2(0, 0.39)
    ];
    const pieceGeometry = new THREE.LatheGeometry(profile, 28);
    const pawnGeometry = new THREE.SphereGeometry(0.09, 20, 14);
    function addPiece(x, z, material, accent, heightScale, crown) {
      const group = new THREE.Group();
      group.position.set(x, 0.35, z);
      group.scale.y = heightScale || 1;
      parent.add(group);
      const body = new THREE.Mesh(pieceGeometry, material);
      body.castShadow = true;
      body.receiveShadow = true;
      group.add(body);
      const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.016, 7, 28), accent);
      baseRing.rotation.x = Math.PI / 2;
      baseRing.position.y = 0.055;
      group.add(baseRing);
      if (crown) {
        const head = new THREE.Mesh(pawnGeometry, accent);
        head.position.y = 0.43;
        head.scale.set(0.82, 1.15, 0.82);
        head.castShadow = true;
        group.add(head);
        if (crown === 'king') {
          addBox(THREE, group, 0.035, 0.16, 0.035, 0, 0.59, 0, accent);
          addBox(THREE, group, 0.12, 0.035, 0.035, 0, 0.61, 0, accent);
        } else if (crown === 'queen') {
          const crownRing = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.018, 7, 24), accent);
          crownRing.position.y = 0.53;
          crownRing.rotation.x = Math.PI / 2;
          group.add(crownRing);
        }
      }
      return group;
    }
    const files = [];
    for (let i = 0; i < 8; i += 1) files.push(start + square * (i + 0.5));
    files.forEach(function (x, i) {
      addPiece(x, -1.08, red, gold, 0.9, i === 3 ? 'queen' : i === 4 ? 'king' : null);
      addPiece(x, 1.08, ivory, gold, 0.9, i === 3 ? 'queen' : i === 4 ? 'king' : null);
      if (i !== 0 && i !== 7) {
        addPiece(x, -0.715, red, gold, 0.74, null);
        addPiece(x, 0.715, ivory, gold, 0.74, null);
      }
    });
    const corner = makeMaterial(THREE, 0xb88b5c, 0.45, 0.15);
    [[-1.08, -1.08], [1.08, -1.08], [-1.08, 1.08], [1.08, 1.08]].forEach(function (p) {
      const marker = addSphere(THREE, parent, 0.045, p[0], 0.38, p[1], corner, 12, 8);
    });
  }

  function buildAthletics(THREE, parent) {
    makePlatform(THREE, parent, 0xa83f3d);
    const trackMat = new THREE.MeshStandardMaterial({
      color: 0xd98d7b, roughness: 0.72, metalness: 0.01, side: THREE.DoubleSide
    });
    const outer = new THREE.Shape();
    outer.absellipse(0, 0, 2.48, 1.62, 0, Math.PI * 2, false, 0);
    const inner = new THREE.Path();
    inner.absellipse(0, 0, 1.58, 0.76, 0, Math.PI * 2, true, 0);
    outer.holes.push(inner);
    const trackMesh = new THREE.Mesh(new THREE.ShapeGeometry(outer, 80), trackMat);
    trackMesh.rotation.x = -Math.PI / 2;
    trackMesh.position.y = 0.19;
    trackMesh.receiveShadow = true;
    parent.add(trackMesh);
    const laneMat = new THREE.LineBasicMaterial({ color: 0xfffaf2, transparent: true, opacity: 0.96 });
    [1.78, 2.06, 2.33].forEach(function (radiusX, idx) {
      const radiusZ = [1.0, 1.26, 1.51][idx];
      const pts = [];
      for (let i = 0; i < 100; i += 1) {
        const a = (i / 100) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * radiusX, 0.205, Math.sin(a) * radiusZ));
      }
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      parent.add(new THREE.LineLoop(lineGeo, laneMat));
    });
    const grass = makeMaterial(THREE, 0xd5e1cf, 0.85, 0);
    addCylinder(THREE, parent, 1.5, 1.5, 0.035, 0, 0.17, 0, grass, 64);
    const runner = new THREE.Group();
    runner.position.set(0.12, 0.22, 0.02);
    parent.add(runner);
    const red = makeMaterial(THREE, 0xa83f3d, 0.36, 0.08);
    const skin = makeMaterial(THREE, 0xd9ad82, 0.48, 0.02);
    const shoe = makeMaterial(THREE, 0x8e6045, 0.45, 0.06);
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.54, 5, 10), red);
    torso.position.set(0.0, 1.1, 0);
    torso.rotation.z = -0.22;
    torso.castShadow = true;
    runner.add(torso);
    const head = addSphere(THREE, runner, 0.17, 0.12, 1.62, 0, skin, 24, 16);
    const neck = addCylinder(THREE, runner, 0.07, 0.08, 0.14, 0.07, 1.44, 0, skin, 14);
    const armLeft = new THREE.Group();
    armLeft.position.set(-0.15, 1.31, 0);
    runner.add(armLeft);
    addSegment(THREE, armLeft, [0, 0, 0], [-0.34, -0.23, 0], 0.07, red);
    addSphere(THREE, armLeft, 0.075, -0.34, -0.23, 0, skin, 12, 10);
    const armRight = new THREE.Group();
    armRight.position.set(0.16, 1.3, 0);
    runner.add(armRight);
    addSegment(THREE, armRight, [0, 0, 0], [0.31, 0.25, 0], 0.07, red);
    addSphere(THREE, armRight, 0.075, 0.31, 0.25, 0, skin, 12, 10);
    const legLeft = new THREE.Group();
    legLeft.position.set(-0.05, 0.82, 0);
    runner.add(legLeft);
    addSegment(THREE, legLeft, [0, 0, 0], [-0.3, -0.44, 0], 0.095, red);
    addSegment(THREE, legLeft, [-0.3, -0.44, 0], [-0.53, -0.56, 0.06], 0.075, skin);
    addBox(THREE, legLeft, 0.27, 0.09, 0.12, -0.57, -0.59, 0.07, shoe, 0.08);
    const legRight = new THREE.Group();
    legRight.position.set(0.07, 0.82, 0);
    runner.add(legRight);
    addSegment(THREE, legRight, [0, 0, 0], [0.28, -0.34, 0], 0.095, red);
    addSegment(THREE, legRight, [0.28, -0.34, 0], [0.56, -0.23, -0.05], 0.075, skin);
    addBox(THREE, legRight, 0.27, 0.09, 0.12, 0.63, -0.26, -0.06, shoe, -0.12);
    const finish = makeMaterial(THREE, 0xfffdf8, 0.45, 0.06);
    addBox(THREE, parent, 0.045, 0.045, 2.1, 2.28, 0.24, 0, finish);
    addBox(THREE, parent, 0.07, 0.62, 0.07, 2.28, 0.52, -1.0, goldMaterial(THREE));
    addBox(THREE, parent, 0.07, 0.62, 0.07, 2.28, 0.52, 1.0, goldMaterial(THREE));
    return { runner: runner, arms: [armLeft, armRight], legs: [legLeft, legRight] };
  }

  function goldMaterial(THREE) {
    return makeMaterial(THREE, 0xd4aa6f, 0.4, 0.25);
  }

  function init3D(THREE) {
    if (disposed || !stage || !stage.isConnected) return;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'low-power',
        stencil: false,
        depth: true
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.1;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    } catch (error) {
      console.warn('Shuttle Slicers 3D is unavailable; keeping the illustrated fallback.', error);
      return;
    }

    const canvas = renderer.domElement;
    canvas.className = 'sport-3d-canvas';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', 'Interactive 3D sports display. Drag to rotate the model. Use the sport buttons to change scenes.');
    canvas.tabIndex = 0;
    stage.appendChild(canvas);

    scene = new THREE.Scene();
    scene.background = null;
    camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60);
    camera.position.set(6.2, 6.1, 8.6);
    camera.lookAt(0, 0.62, 0);

    scene.add(new THREE.HemisphereLight(0xfffbf2, 0xc2b39d, 2.1));
    const keyLight = new THREE.DirectionalLight(0xfff6e9, 3.1);
    keyLight.position.set(-4.5, 8, 5.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 7;
    keyLight.shadow.camera.bottom = -5;
    keyLight.shadow.bias = -0.00018;
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xe9cda4, 1.35);
    fillLight.position.set(5, 4, -4);
    scene.add(fillLight);
    const rimLight = new THREE.DirectionalLight(0xffffff, 0.65);
    rimLight.position.set(0, 5, 7);
    scene.add(rimLight);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(200, 200),
      new THREE.MeshBasicMaterial({ color: 0xf8f1e7 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.14;
    ground.position.z = -0.8;
    scene.add(ground);

    modelRoot = new THREE.Group();
    modelRoot.rotation.set(rotationX, rotationY, 0);
    scene.add(modelRoot);

    sceneGroups = {
      badminton: new THREE.Group(),
      'table-tennis': new THREE.Group(),
      chess: new THREE.Group(),
      athletics: new THREE.Group()
    };
    Object.keys(sceneGroups).forEach(function (key) {
      sceneGroups[key].visible = false;
      modelRoot.add(sceneGroups[key]);
    });

    const animationParts = {
      badminton: buildBadminton(THREE, sceneGroups.badminton, {}),
      'table-tennis': buildTableTennis(THREE, sceneGroups['table-tennis']),
      chess: (buildChess(THREE, sceneGroups.chess), {}),
      athletics: buildAthletics(THREE, sceneGroups.athletics)
    };

    function resize() {
      if (!renderer || !stage) return;
      const width = Math.max(1, stage.clientWidth);
      const height = Math.max(1, stage.clientHeight);
      camera.aspect = width / height;
      camera.position.z = width < 420 ? 10.1 : width < 700 ? 9.4 : 8.6;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    }

    function selectScene(key) {
      if (!sceneGroups[key]) return;
      activeKey = key;
      Object.keys(sceneGroups).forEach(function (name) {
        const next = name === key;
        sceneGroups[name].visible = next;
        if (next) sceneGroups[name].scale.setScalar(0.94);
      });
      activeGroup = sceneGroups[key];
      visual.dataset.activeSport = key;
      if (title) title.textContent = sportNames[key].title;
      if (description) description.textContent = sportNames[key].description;
      if (index) index.textContent = sportNames[key].index;
      buttons.forEach(function (button) {
        const active = button.dataset.sportSelect === key;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
      });
    }

    function resetView() {
      targetRotationX = -0.22;
      targetRotationY = -0.52;
      velocityX = 0;
      velocityY = 0;
      camera.position.set(6.2, 6.1, stage.clientWidth < 420 ? 10.1 : stage.clientWidth < 700 ? 9.4 : 8.6);
      camera.lookAt(0, 0.62, 0);
    }

    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        selectScene(button.dataset.sportSelect);
      });
    });
    if (resetButton) resetButton.addEventListener('click', resetView);

    canvas.addEventListener('pointerdown', function (event) {
      if (event.button !== undefined && event.button !== 0) return;
      dragging = true;
      pointerId = event.pointerId;
      lastX = event.clientX;
      lastY = event.clientY;
      velocityX = 0;
      velocityY = 0;
      canvas.classList.add('is-dragging');
      try { canvas.setPointerCapture(event.pointerId); } catch (error) {}
    });
    canvas.addEventListener('pointermove', function (event) {
      if (!dragging || (pointerId !== null && event.pointerId !== pointerId)) return;
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      lastX = event.clientX;
      lastY = event.clientY;
      targetRotationY += dx * 0.008;
      targetRotationX = Math.max(-0.48, Math.min(0.42, targetRotationX + dy * 0.004));
      velocityY = dx * 0.0014;
      velocityX = dy * 0.00045;
    });
    function endDrag(event) {
      if (pointerId !== null && event && event.pointerId !== undefined && event.pointerId !== pointerId) return;
      dragging = false;
      pointerId = null;
      canvas.classList.remove('is-dragging');
    }
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('lostpointercapture', endDrag);
    canvas.addEventListener('keydown', function (event) {
      const step = 0.16;
      if (event.key === 'ArrowLeft') targetRotationY -= step;
      else if (event.key === 'ArrowRight') targetRotationY += step;
      else if (event.key === 'ArrowUp') targetRotationX = Math.min(0.42, targetRotationX + step);
      else if (event.key === 'ArrowDown') targetRotationX = Math.max(-0.48, targetRotationX - step);
      else if (event.key.toLowerCase() === 'r') resetView();
      else return;
      event.preventDefault();
    });
    canvas.addEventListener('webglcontextlost', function (event) {
      event.preventDefault();
      disposed = true;
      visual.classList.remove('is-3d-ready');
      if (animationFrame) cancelAnimationFrame(animationFrame);
    });

    resize();
    if (window.ResizeObserver) {
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(stage);
    } else {
      window.addEventListener('resize', resize, { passive: true });
    }

    selectScene(activeKey);
    visual.classList.add('is-3d-ready');
    visual.dataset.renderer = 'threejs';

    const startTime = performance.now();
    function animate(now) {
      if (disposed) return;
      animationFrame = requestAnimationFrame(animate);
      if (document.hidden) return;
      const elapsed = (now - startTime) * 0.001;
      if (!dragging) {
        if (!reducedMotion) targetRotationY += 0.0012;
        targetRotationY += velocityY;
        targetRotationX += velocityX;
        velocityY *= 0.92;
        velocityX *= 0.9;
      }
      modelRoot.rotation.y += (targetRotationY - modelRoot.rotation.y) * 0.075;
      modelRoot.rotation.x += (targetRotationX - modelRoot.rotation.x) * 0.075;
      if (activeGroup) {
        activeGroup.scale.lerp(new THREE.Vector3(1, 1, 1), 0.08);
      }
      if (!reducedMotion) {
        const badminton = animationParts.badminton;
        if (badminton && badminton.moving) {
          badminton.moving.position.y = 0.8 + Math.sin(elapsed * 2.0) * 0.08;
          badminton.moving.rotation.z = -0.68 + Math.sin(elapsed * 1.3) * 0.05;
        }
        const table = animationParts['table-tennis'];
        if (table && table.moving) {
          table.moving.position.y = 1.37 + Math.sin(elapsed * 3.2) * 0.11;
          table.moving.position.x = 1.12 + Math.sin(elapsed * 1.9) * 0.08;
        }
        const athletics = animationParts.athletics;
        if (athletics && athletics.arms) {
          athletics.arms[0].rotation.z = Math.sin(elapsed * 5) * 0.28;
          athletics.arms[1].rotation.z = -Math.sin(elapsed * 5) * 0.28;
          athletics.legs[0].rotation.z = -Math.sin(elapsed * 5) * 0.2;
          athletics.legs[1].rotation.z = Math.sin(elapsed * 5) * 0.2;
        }
      }
      renderer.render(scene, camera);
    }
    animationFrame = requestAnimationFrame(animate);
  }

  async function load3D() {
    if (attempted || disposed) return;
    attempted = true;
    try {
      const THREE = await import(THREE_CDN);
      init3D(THREE);
    } catch (error) {
      console.warn('Shuttle Slicers 3D module could not load; using the illustrated fallback.', error);
    }
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function (entries) {
      if (entries.some(function (entry) { return entry.isIntersecting; })) {
        observer.disconnect();
        load3D();
      }
    }, { rootMargin: '420px 0px' });
    observer.observe(visual);
  } else {
    load3D();
  }

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && renderer && !disposed && !animationFrame) {
      animationFrame = requestAnimationFrame(function tick(now) {
        if (disposed) return;
        animationFrame = requestAnimationFrame(tick);
        if (!document.hidden) renderer.render(scene, camera);
      });
    }
  });
})();

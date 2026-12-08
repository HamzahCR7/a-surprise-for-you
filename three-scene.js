import * as THREE from 'three';

// Lightweight 3D blue universe. CSS/2D canvas remains as a graceful fallback
// if WebGL or the network-hosted Three.js module is unavailable.
const canvas = document.querySelector('#threeScene');
if (canvas && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  try {
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, .1, 100);
    camera.position.z = 9;

    const starCount = Math.min(1900, Math.floor(window.innerWidth * window.innerHeight / 420));
    const positions = new Float32Array(starCount * 3);
    const velocities = new Float32Array(starCount);
    const colors = new Float32Array(starCount * 3);
    const blueTones = [new THREE.Color('#6aaeff'), new THREE.Color('#b9e5ff'), new THREE.Color('#75e6ff'), new THREE.Color('#368bff')];
    for (let i = 0; i < starCount; i += 1) {
      positions[i * 3] = (Math.random() - .5) * 24;
      positions[i * 3 + 1] = (Math.random() - .5) * 14;
      positions[i * 3 + 2] = (Math.random() - .5) * 18 - 2;
      velocities[i] = .001 + Math.random() * .009;
      const color = blueTones[Math.floor(Math.random() * blueTones.length)];
      colors[i * 3] = color.r; colors[i * 3 + 1] = color.g; colors[i * 3 + 2] = color.b;
    }
    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    starGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const starMaterial = new THREE.PointsMaterial({ size: .035, vertexColors: true, transparent: true, opacity: .8, sizeAttenuation: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);

    const universe = new THREE.Group();
    scene.add(universe);

    const orb = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.35, 3),
      new THREE.MeshBasicMaterial({ color: '#1879e8', wireframe: true, transparent: true, opacity: .13, blending: THREE.AdditiveBlending })
    );
    universe.add(orb);
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(1.13, 32, 32),
      new THREE.MeshBasicMaterial({ color: '#1687ff', transparent: true, opacity: .045, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    universe.add(halo);
    const rings = [];
    for (let i = 0; i < 3; i += 1) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(2.1 + i * .48, .009, 4, 180),
        new THREE.MeshBasicMaterial({ color: blueTones[i], transparent: true, opacity: .3 - i * .06, blending: THREE.AdditiveBlending })
      );
      ring.rotation.set(.45 + i * .56, .4 + i * .8, i * .35);
      universe.add(ring); rings.push(ring);
    }

    // Birthday balloons float at the edges so the message stays easy to read.
    const balloons = [];
    const balloonColors = ['#3a91ff', '#71dcff', '#91b8ff', '#8b7cff', '#b9e5ff', '#ff8fcb'];
    const balloonSpots = [
      [-6.2, 2.4], [6.1, 2.1], [-7.1, -.2], [7.2, -.5], [-5.8, -2.6], [5.7, -2.8],
      [-8.2, 1.4], [8.1, 1.1], [-8.3, -2], [8.4, -2.2], [-3.8, 3.4], [3.9, 3.3]
    ];
    balloonSpots.forEach(([x, y], index) => {
      const group = new THREE.Group();
      const scale = .42 + (index % 3) * .12;
      group.position.set(x, y, -1.5 - (index % 4) * .7);
      group.scale.setScalar(scale);
      const material = new THREE.MeshBasicMaterial({ color: balloonColors[index % balloonColors.length], transparent: true, opacity: .82, side: THREE.DoubleSide });
      const body = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 14), material);
      body.scale.set(.68, .88, .55);
      group.add(body);
      const knot = new THREE.Mesh(new THREE.ConeGeometry(.12, .2, 5), material);
      knot.position.y = -.94; knot.rotation.z = Math.PI;
      group.add(knot);
      const stringCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -1, 0), new THREE.Vector3(.08, -1.35, 0), new THREE.Vector3(-.06, -1.7, 0), new THREE.Vector3(.04, -2.05, 0)
      ]);
      const string = new THREE.Mesh(new THREE.TubeGeometry(stringCurve, 8, .012, 4, false), new THREE.MeshBasicMaterial({ color: '#d4edff', transparent: true, opacity: .42 }));
      group.add(string); scene.add(group); balloons.push({ group, baseY: y, phase: index * .9, direction: index % 2 ? -1 : 1 });
    });

    // Small, individually animated paper pieces add a gentle confetti fall.
    const confetti = [];
    const confettiColors = ['#75e6ff', '#368bff', '#b9e5ff', '#948dff', '#f29bd3', '#fff2b8'];
    const confettiGeometry = new THREE.PlaneGeometry(.055, .12);
    for (let i = 0; i < 92; i += 1) {
      const material = new THREE.MeshBasicMaterial({ color: confettiColors[i % confettiColors.length], side: THREE.DoubleSide, transparent: true, opacity: .82 });
      const piece = new THREE.Mesh(confettiGeometry, material);
      piece.position.set((Math.random() - .5) * 21, (Math.random() - .5) * 13, (Math.random() - .5) * 8 - 1);
      piece.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      scene.add(piece);
      confetti.push({ mesh: piece, speed: .006 + Math.random() * .012, drift: (Math.random() - .5) * .009, phase: Math.random() * 6.28, spin: (Math.random() - .5) * .018 });
    }

    let pointerX = 0, pointerY = 0, visible = !document.hidden, lit = false, blown = false, frame = 0, elapsed = 0;
    const onPointer = (event) => { pointerX = (event.clientX / innerWidth - .5) * 2; pointerY = (event.clientY / innerHeight - .5) * 2; };
    const onResize = () => {
      camera.aspect = innerWidth / innerHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
      renderer.setSize(innerWidth, innerHeight, false);
    };
    const onVisibility = () => { visible = !document.hidden; if (visible && lit) start(); else if (frame) { cancelAnimationFrame(frame); frame = 0; } };
    function animate() {
      if (!visible) { frame = 0; return; }
      elapsed += .006;
      const coords = starGeometry.attributes.position.array;
      for (let i = 0; i < starCount; i += 1) {
        const j = i * 3;
        coords[j + 2] += blown ? velocities[i] * 2.6 : velocities[i] * .22;
        if (coords[j + 2] > 8) coords[j + 2] = -11;
      }
      starGeometry.attributes.position.needsUpdate = true;
      stars.rotation.y += .00035;
      stars.rotation.x += .00008;
      universe.rotation.y += .0022;
      universe.rotation.x = Math.sin(elapsed * .36) * .16;
      universe.position.x += (pointerX * .18 - universe.position.x) * .025;
      universe.position.y += (-pointerY * .13 - universe.position.y) * .025;
      balloons.forEach((balloon) => {
        balloon.group.position.y = balloon.baseY + Math.sin(elapsed * .85 + balloon.phase) * .23;
        balloon.group.rotation.z = Math.sin(elapsed * .7 + balloon.phase) * .07 * balloon.direction;
      });
      confetti.forEach((piece) => {
        const mesh = piece.mesh;
        mesh.position.y -= piece.speed * (blown ? 1.45 : .3);
        mesh.position.x += piece.drift + Math.sin(elapsed + piece.phase) * .002;
        mesh.rotation.x += piece.spin; mesh.rotation.y += piece.spin * .7; mesh.rotation.z += piece.spin * .45;
        if (mesh.position.y < -7) { mesh.position.y = 7; mesh.position.x = (Math.random() - .5) * 21; }
      });
      orb.rotation.x += .002; orb.rotation.y -= .003;
      halo.scale.setScalar(1 + Math.sin(elapsed * 1.8) * .04);
      rings.forEach((ring, index) => { ring.rotation.z += (index % 2 ? -1 : 1) * .0018; });
      renderer.render(scene, camera);
      frame = requestAnimationFrame(animate);
    }
    function start() { if (visible && !frame) frame = requestAnimationFrame(animate); }
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('pointermove', onPointer, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('birthday-blown', () => { lit = true; blown = true; universe.scale.setScalar(1.65); setTimeout(() => universe.scale.setScalar(1), 850); start(); });
    document.addEventListener('chapterchange', (event) => {
      const palette = ['#1879e8', '#368bff', '#75baff', '#71d9ff', '#458fff', '#56caff', '#6aaeff', '#9edcff', '#579bff'];
      const color = new THREE.Color(palette[event.detail.index] || palette[0]);
      orb.material.color.copy(color); halo.material.color.copy(color);
      rings.forEach((ring, index) => ring.material.color.copy(color).lerp(blueTones[index], .22));
      if (event.detail.id === 'finale') blown = true;
    });
  } catch (error) {
    canvas.hidden = true;
    console.warn('3D scene unavailable; using the CSS and canvas backdrop instead.', error);
  }
}

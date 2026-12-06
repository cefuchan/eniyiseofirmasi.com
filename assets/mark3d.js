const mounted = new WeakSet();

export function mountHeroMark(canvas) {
  if (mounted.has(canvas)) return;
  mounted.add(canvas);
  const hero = canvas.closest('.page-hero');
  if (!hero || innerWidth < 960 || (navigator.hardwareConcurrency <= 4 && innerWidth < 1200)) {
    canvas.remove();
    return;
  }

  async function start() {
    if (!canvas.isConnected) return;
    if (innerWidth < 960 || (navigator.hardwareConcurrency <= 4 && innerWidth < 1200)) {
      canvas.remove();
      return;
    }
    let renderer;
    try {
      const [THREE, { RoomEnvironment }] = await Promise.all([
        import('three'),
        import('three/addons/environments/RoomEnvironment.js')
      ]);
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, .04);
  scene.environment = environment.texture;
  room.dispose();
  pmrem.dispose();
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 100);
  camera.position.set(0, 0, 3);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f78, 1.2));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(3, 5, 6);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xC8F05A, 1.6);
  rim.position.set(-5, 2, -4);
  scene.add(rim);
  const flight = new THREE.Group();
  const tilt = new THREE.Group();
  const holder = new THREE.Group();
  scene.add(flight); flight.add(tilt); tilt.add(holder);
  const inkMetal = new THREE.MeshPhysicalMaterial({ color:0x15171c, metalness:.7, roughness:.28, clearcoat:1, clearcoatRoughness:.15 });
  const limeMat = new THREE.MeshPhysicalMaterial({ color:0xC8F05A, metalness:.1, roughness:.35, clearcoat:.6, emissive:0xC8F05A, emissiveIntensity:.18 });
  const glass = new THREE.MeshPhysicalMaterial({ color:0xeef6ff, metalness:0, roughness:.04, clearcoat:1, transparent:true, opacity:.22, depthWrite:false, envMapIntensity:1.4, side:THREE.DoubleSide });
  holder.add(new THREE.Mesh(new THREE.TorusGeometry(1, .16, 48, 160), inkMetal));
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, .06, 96), glass);
  lens.rotateX(Math.PI / 2);
  holder.add(lens);
  const shape = new THREE.Shape();
  shape.moveTo(.11, .5);
  shape.lineTo(.11, -.5); shape.lineTo(-.11, -.5); shape.lineTo(-.11, .25);
  shape.lineTo(-.30, .14); shape.lineTo(-.30, .36); shape.lineTo(-.04, .5); shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, { depth:.16, bevelEnabled:true, bevelThickness:.03, bevelSize:.025, bevelSegments:4 });
  geometry.center();
  const one = new THREE.Mesh(geometry, limeMat);
  one.scale.setScalar(1.15);
  holder.add(one);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(.21, .21, .22, 48), limeMat);
  collar.rotation.z = Math.PI / 4;
  collar.position.set(.898, -.898, 0);
  holder.add(collar);
  const handle = new THREE.Mesh(new THREE.CapsuleGeometry(.17, .95, 8, 24), inkMetal);
  handle.rotation.z = Math.PI / 4;
  handle.position.set(1.276, -1.276, 0);
  holder.add(handle);
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = glowCanvas.height = 256;
  const context = glowCanvas.getContext('2d');
  const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128);
  gradient.addColorStop(0, 'rgba(200,240,90,.9)');
  gradient.addColorStop(1, 'rgba(200,240,90,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 256, 256);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map:new THREE.CanvasTexture(glowCanvas), transparent:true, opacity:.35, depthWrite:false }));
  glow.scale.set(3.4, 3.4, 1);
  glow.position.set(0, 0, -.4);
  holder.add(glow);
  const box = new THREE.Box3().setFromObject(holder);
  const size = box.getSize(new THREE.Vector3());
  holder.scale.setScalar(1 / Math.max(size.x, size.y, size.z));
  box.setFromObject(holder);
  holder.position.sub(box.getCenter(new THREE.Vector3()));
  holder.traverse(object => { if (object.isMesh) object.frustumCulled = false; });


      const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
      const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
      const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
      let frame = 0;
      let visible = false;
      let elapsed = 0;
      let lastTime = 0;
      let staticRendered = false;
      const rad = THREE.MathUtils.degToRad;

      function resize() {
        const card = hero.querySelector('.hero-visual');
        if (card) {
          const heroBox = hero.getBoundingClientRect();
          const cardBox = card.getBoundingClientRect();
          const width = Math.min(170, Math.max(120, innerWidth * .11));
          canvas.style.left = `${cardBox.right - heroBox.left - width * 2 / 3}px`;
          const breadcrumb = hero.querySelector('.breadcrumb');
          const minimumTop = breadcrumb ? breadcrumb.getBoundingClientRect().bottom + 12 : heroBox.top;
          canvas.style.top = `${Math.max(cardBox.top - width * 2 / 3, minimumTop) - heroBox.top}px`;
        }
        const box = canvas.getBoundingClientRect();
        if (!box.width || !box.height) return;
        renderer.setSize(box.width, box.height, false);
        camera.aspect = box.width / box.height;
        camera.updateProjectionMatrix();
        // Keep the complete normalized symbol and its glow inside the local box.
        flight.scale.setScalar(Math.tan(rad(camera.fov / 2)) * camera.position.z * 1.8);
        if (reducedMotion.matches && !staticRendered && visible && !document.hidden) render(0);
      }

      function render(time) {
        frame = 0;
        if (!visible || document.hidden || !canvas.isConnected) return;
        if (reducedMotion.matches && staticRendered) return;
        const dt = lastTime ? Math.min((time - lastTime) / 1000, .05) : 0;
        lastTime = time;
        elapsed += dt;
        const t = reducedMotion.matches ? 0 : elapsed;
        const progress = reducedMotion.matches ? 0 : THREE.MathUtils.clamp(
          -hero.getBoundingClientRect().top / hero.getBoundingClientRect().height, 0, 1
        );
        mouse.sx = THREE.MathUtils.lerp(mouse.sx, reducedMotion.matches ? 0 : mouse.x, 1 - Math.exp(-dt * 2));
        mouse.sy = THREE.MathUtils.lerp(mouse.sy, reducedMotion.matches ? 0 : mouse.y, 1 - Math.exp(-dt * 2));
        flight.position.y = Math.sin(t * 1.6) * .025 - progress * .18;
        flight.rotation.y = rad(Math.sin(t * .35) * 25 + mouse.sx * 8 + progress * 12);
        tilt.rotation.set(rad(8 + mouse.sy * 6), 0, rad(-10 + Math.sin(t * 1.3) * 3 - progress * 8));
        one.position.z = .04 + Math.sin(t * 2.2) * .03;
        one.rotation.y = Math.sin(t * 1.4) * .12;
        glass.opacity = .20 + Math.sin(t * 1.8) * .04;
        glow.material.opacity = .30;
        canvas.style.setProperty('--hero-mark-opacity', String(1 - progress));
        renderer.render(scene, camera);
        canvas.classList.add('ready');
        staticRendered = reducedMotion.matches;
        if (!reducedMotion.matches) frame = requestAnimationFrame(render);
      }

      function sync() {
        cancelAnimationFrame(frame);
        frame = 0;
        lastTime = 0;
        if (visible && !document.hidden && !(reducedMotion.matches && staticRendered)) {
          frame = requestAnimationFrame(render);
        }
      }

      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(canvas);
      const card = hero.querySelector('.hero-visual');
      if (card) resizeObserver.observe(card);
      const intersectionObserver = new IntersectionObserver(entries => {
        visible = entries[0].isIntersecting;
        sync();
      });
      intersectionObserver.observe(canvas);
      document.addEventListener('visibilitychange', sync);
      reducedMotion.addEventListener('change', () => {
        staticRendered = false;
        mouse.sx = mouse.sy = 0;
        sync();
      });
      window.addEventListener('pointermove', event => {
        if (!finePointer.matches || event.pointerType === 'touch' || reducedMotion.matches) return;
        const box = canvas.getBoundingClientRect();
        mouse.x = THREE.MathUtils.clamp((event.clientX - box.left) / box.width * 2 - 1, -1, 1);
        mouse.y = THREE.MathUtils.clamp(1 - (event.clientY - box.top) / box.height * 2, -1, 1);
      }, { passive: true });
      window.addEventListener('resize', resize, { passive: true });
      resize();
    } catch {
      renderer?.dispose();
      canvas.remove();
    }
  }

  function schedule() {
    if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 1500 });
    else setTimeout(start, 0);
  }
  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule, { once: true });
}

document.querySelectorAll('canvas.hero-mark').forEach(mountHeroMark);

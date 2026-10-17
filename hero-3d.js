import * as THREE from 'three';

const stage = document.querySelector('#hero-stage');
const canvas = document.querySelector('#hero-canvas');

if (stage && canvas) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let renderer;

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'low-power',
    });
  } catch {
    stage.classList.add('scene-unavailable');
  }

  if (renderer) {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 40);
    camera.position.set(0, 0, 9.2);

    scene.add(new THREE.AmbientLight(0xffffff, 1.7));
    const keyLight = new THREE.DirectionalLight(0xf2fff3, 3.5);
    keyLight.position.set(-4, 5, 7);
    scene.add(keyLight);
    const edgeLight = new THREE.DirectionalLight(0xdce879, 1.8);
    edgeLight.position.set(5, -3, 4);
    scene.add(edgeLight);

    const object = new THREE.Group();
    scene.add(object);

    const materials = [];
    const geometries = [];
    const material = (options) => {
      const result = new THREE.MeshStandardMaterial(options);
      materials.push(result);
      return result;
    };
    const box = (width, height, depth, surface, x, y, z, rotation) => {
      const geometry = new THREE.BoxGeometry(width, height, depth);
      geometries.push(geometry);
      const mesh = new THREE.Mesh(geometry, surface);
      mesh.position.set(x, y, z);
      mesh.rotation.z = rotation;
      object.add(mesh);
      return mesh;
    };

    const deepPanel = material({ color: 0x244b43, metalness: 0.28, roughness: 0.55 });
    const citronPanel = material({ color: 0xe3e87a, metalness: 0.06, roughness: 0.53 });
    const sidePanel = material({ color: 0x83a595, metalness: 0.22, roughness: 0.48 });
    const facePanel = material({ color: 0xc9dccf, metalness: 0.06, roughness: 0.71 });

    box(4.18, 4.18, 0.16, deepPanel, -0.3, 0.27, -0.74, -0.08);
    box(4.12, 4.12, 0.12, citronPanel, 0.3, -0.26, -0.43, 0.07);
    box(4, 4, 0.3, [sidePanel, sidePanel, sidePanel, sidePanel, facePanel, sidePanel], 0, 0, 0, 0);

    let logoTexture;
    const logoGeometry = new THREE.PlaneGeometry(3.75, 3.75);
    geometries.push(logoGeometry);

    const render = () => renderer.render(scene, camera);
    const resize = () => {
      const { width, height } = stage.getBoundingClientRect();
      if (!width || !height) return;
      camera.position.z = width < 560 ? 11.5 : width < 760 ? 10.2 : 9.2;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      render();
    };

    const baseRotation = { x: -0.16, y: -0.28, z: -0.035 };
    object.rotation.set(baseRotation.x, baseRotation.y, baseRotation.z);
    resize();

    const pointer = { x: 0, y: 0 };
    let visible = true;
    let frame = 0;
    let previousTime = 0;
    let elapsed = 0;
    const frameDuration = window.matchMedia('(max-width: 760px)').matches ? 1000 / 30 : 1000 / 45;

    const shouldAnimate = () => visible && document.visibilityState === 'visible' && !reducedMotion.matches;
    const animate = (time) => {
      frame = window.requestAnimationFrame(animate);
      if (time - previousTime < frameDuration) return;
      const delta = Math.min(time - previousTime || frameDuration, 50);
      previousTime = time;
      elapsed += delta * 0.001;

      const targetX = baseRotation.x + Math.sin(elapsed * 0.68) * 0.07 + pointer.y * 0.13;
      const targetY = baseRotation.y + Math.sin(elapsed * 0.45) * 0.16 + pointer.x * 0.17;
      object.rotation.x += (targetX - object.rotation.x) * 0.055;
      object.rotation.y += (targetY - object.rotation.y) * 0.055;
      object.rotation.z = baseRotation.z + Math.sin(elapsed * 0.37) * 0.018;
      object.position.y = Math.sin(elapsed * 0.85) * 0.12;
      render();
    };

    const syncAnimation = () => {
      if (shouldAnimate() && !frame) {
        previousTime = 0;
        frame = window.requestAnimationFrame(animate);
      } else if (!shouldAnimate() && frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
        if (reducedMotion.matches) {
          object.rotation.set(baseRotation.x, baseRotation.y, baseRotation.z);
          object.position.y = 0;
          render();
        }
      }
    };

    stage.addEventListener('pointermove', (event) => {
      if (reducedMotion.matches) return;
      const bounds = stage.getBoundingClientRect();
      pointer.x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
      pointer.y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
    });
    stage.addEventListener('pointerleave', () => {
      pointer.x = 0;
      pointer.y = 0;
    });

    new ResizeObserver(resize).observe(stage);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncAnimation();
    }, { threshold: 0.05 }).observe(stage);
    document.addEventListener('visibilitychange', syncAnimation);
    reducedMotion.addEventListener('change', syncAnimation);

    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      visible = false;
      stage.classList.add('scene-unavailable');
      syncAnimation();
    });

    new THREE.TextureLoader().load('/assets/dynamic-geek-mark.png', (texture) => {
      logoTexture = texture;
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
      const logoMaterial = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      materials.push(logoMaterial);
      const logo = new THREE.Mesh(logoGeometry, logoMaterial);
      logo.position.z = 0.157;
      object.add(logo);
      stage.classList.add('scene-ready');
      render();
      syncAnimation();
    }, undefined, () => {
      stage.classList.add('scene-unavailable');
    });

    window.addEventListener('pagehide', () => {
      if (frame) window.cancelAnimationFrame(frame);
      logoTexture?.dispose();
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((entry) => entry.dispose());
      renderer.dispose();
    }, { once: true });
  }
}

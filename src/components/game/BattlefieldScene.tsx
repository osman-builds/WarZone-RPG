'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { SoldierCharacter } from './SoldierCharacter';

interface BattlefieldSceneProps {
  className?: string;
  mode?: 'slow' | 'active';
}

// ─── Patrol path definitions ──────────────────────────────────────────────────

function v3(x: number, y: number, z: number) {
  return new THREE.Vector3(x, y, z);
}

const FRIENDLY_PATROLS = [
  // Soldier 1 — patrols along the front perimeter
  {
    points: [v3(-8, 0, 10), v3(-2, 0, 8), v3(4, 0, 10), v3(8, 0, 7)],
    speed: 2.2,
  },
  // Soldier 2 — tighter loop near centre-left
  {
    points: [v3(-6, 0, 4), v3(-10, 0, 0), v3(-6, 0, -4), v3(-2, 0, 0)],
    speed: 1.8,
  },
  // Soldier 3 — right flank
  {
    points: [v3(6, 0, 5), v3(10, 0, 0), v3(8, 0, -5), v3(5, 0, 0)],
    speed: 2.0,
  },
];

const ENEMY_PATROLS = [
  // Enemy 1 — far left corner loop
  {
    points: [v3(-14, 0, -6), v3(-10, 0, -10), v3(-6, 0, -6), v3(-10, 0, -2)],
    speed: 1.6,
  },
  // Enemy 2 — rear centre
  {
    points: [v3(-3, 0, -14), v3(3, 0, -16), v3(8, 0, -12), v3(2, 0, -10)],
    speed: 1.9,
  },
  // Enemy 3 — right rear
  {
    points: [v3(10, 0, -6), v3(14, 0, -10), v3(10, 0, -14), v3(6, 0, -10)],
    speed: 1.7,
  },
  // Enemy 4 — lone sniper, slow patrol
  {
    points: [v3(-1, 0, -18), v3(4, 0, -20), v3(0, 0, -22)],
    speed: 1.1,
  },
];

export function BattlefieldScene({ className = '', mode = 'slow' }: BattlefieldSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    // ── Renderer ──────────────────────────────────────────────────────────
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    // ── Scene ─────────────────────────────────────────────────────────────
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0d1017, 0.028);

    // ── Camera ────────────────────────────────────────────────────────────
    const camera = new THREE.PerspectiveCamera(55, mount.clientWidth / mount.clientHeight, 0.1, 300);
    camera.position.set(0, 8, 28);
    camera.lookAt(0, 1, 0);

    // ── Lighting ──────────────────────────────────────────────────────────
    scene.add(new THREE.AmbientLight(0x1a2030, 1.0));

    const moonLight = new THREE.DirectionalLight(0x4466aa, 1.4);
    moonLight.position.set(-20, 30, 10);
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.set(1024, 1024);
    moonLight.shadow.camera.near = 0.5;
    moonLight.shadow.camera.far = 100;
    moonLight.shadow.camera.left = -40;
    moonLight.shadow.camera.right = 40;
    moonLight.shadow.camera.top = 40;
    moonLight.shadow.camera.bottom = -40;
    scene.add(moonLight);

    const goldLight = new THREE.PointLight(0xc5a028, 2.5, 25);
    goldLight.position.set(5, 4, 8);
    scene.add(goldLight);

    const redLight = new THREE.PointLight(0xe63535, 1.0, 20);
    redLight.position.set(-8, 3, -5);
    scene.add(redLight);

    // ── Ground ────────────────────────────────────────────────────────────
    const gridHelper = new THREE.GridHelper(80, 40, 0xc5a028, 0x1a2535);
    (gridHelper.material as THREE.LineBasicMaterial).opacity = 0.3;
    (gridHelper.material as THREE.LineBasicMaterial).transparent = true;
    scene.add(gridHelper);

    const groundGeo = new THREE.PlaneGeometry(80, 80, 32, 32);
    const posArr = groundGeo.attributes.position.array as Float32Array;
    for (let i = 0; i < posArr.length; i += 3) {
      posArr[i + 1] = Math.sin(posArr[i] * 0.3) * 0.4 + Math.cos(posArr[i + 2] * 0.25) * 0.5 + (Math.random() - 0.5) * 0.2;
    }
    groundGeo.computeVertexNormals();
    const ground = new THREE.Mesh(
      groundGeo,
      new THREE.MeshLambertMaterial({ color: 0x0e1520, transparent: true, opacity: 0.8 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // ── Ruined structures ─────────────────────────────────────────────────
    const wallMat = new THREE.MeshLambertMaterial({ color: 0x1c2535 });
    const addWall = (x: number, z: number, w: number, h: number, d: number, ry = 0) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
      mesh.position.set(x, h / 2, z);
      mesh.rotation.y = ry;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
    };
    addWall(-15, -8, 1, 4, 8);
    addWall(-11, -8, 6, 2.5, 1);
    addWall(12, -5, 1, 5, 10);
    addWall(12, -10, 8, 3, 1);
    addWall(0, -18, 12, 2, 1, 0.3);
    addWall(-5, 2, 1, 3, 5);
    addWall(18, 5, 1, 2.5, 7, -0.2);
    // Extra rubble blocks
    addWall(-3, -7, 1.5, 1, 1.5);
    addWall(2, -6, 1, 0.8, 1);
    addWall(-8, 5, 2, 1.2, 0.8, 0.5);

    // ── Soldiers ──────────────────────────────────────────────────────────
    const soldiers: SoldierCharacter[] = [];

    FRIENDLY_PATROLS.forEach((patrol, i) => {
      const s = new SoldierCharacter('friendly', patrol, i * 2.1);
      s.addTo(scene);
      soldiers.push(s);
    });

    ENEMY_PATROLS.forEach((patrol, i) => {
      const s = new SoldierCharacter('enemy', patrol, i * 1.7 + 0.5);
      s.addTo(scene);
      soldiers.push(s);
    });

    // ── Particles ─────────────────────────────────────────────────────────
    const COUNT = 500;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(COUNT * 3);
    const pVel = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      pPos[i * 3]     = (Math.random() - 0.5) * 60;
      pPos[i * 3 + 1] = Math.random() * 12;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 60;
      pVel[i * 3]     = (Math.random() - 0.5) * 0.007;
      pVel[i * 3 + 1] = Math.random() * 0.005 + 0.002;
      pVel[i * 3 + 2] = (Math.random() - 0.5) * 0.007;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ color: 0xc5a028, size: 0.1, transparent: true, opacity: 0.45, sizeAttenuation: true }),
    );
    scene.add(particles);

    // ── Holographic rings ─────────────────────────────────────────────────
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xc5a028, transparent: true, opacity: 0.15, wireframe: true });
    const rings: THREE.Mesh[] = [];
    [{ x: 0, y: 1.5, z: 0, r: 6 }, { x: -10, y: 2, z: -5, r: 3.5 }, { x: 10, y: 1, z: -8, r: 4 }]
      .forEach(({ x, y, z, r }) => {
        const mesh = new THREE.Mesh(new THREE.TorusGeometry(r, 0.06, 6, 48), ringMat);
        mesh.position.set(x, y, z);
        mesh.rotation.x = Math.PI / 2.2;
        scene.add(mesh);
        rings.push(mesh);
      });

    // ── Explosion flares ──────────────────────────────────────────────────
    const flares: { mesh: THREE.Mesh; phase: number; speed: number }[] = [];
    [{ x: -20, z: -25 }, { x: 15, z: -30 }, { x: -8, z: -20 }].forEach(({ x, z }) => {
      const mat = new THREE.MeshBasicMaterial({ color: 0xe63535, transparent: true, opacity: 0 });
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.6, 8, 8), mat);
      mesh.position.set(x, 1.5, z);
      scene.add(mesh);
      flares.push({ mesh, phase: Math.random() * Math.PI * 2, speed: 0.4 + Math.random() * 0.6 });
    });

    // ── Camera state ──────────────────────────────────────────────────────
    const camRadius = mode === 'active' ? 30 : 28;
    const camSpeed  = mode === 'active' ? 0.00045 : 0.0002;
    const camHeight = mode === 'active' ? 8 : 7;

    // ── Resize ────────────────────────────────────────────────────────────
    const handleResize = () => {
      if (!mount) return;
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    // ── Animation loop ────────────────────────────────────────────────────
    let animId: number;
    let last = performance.now();
    let time = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const now = performance.now();
      const dt  = Math.min((now - last) / 1000, 0.05); // delta seconds, cap at 50ms
      last = now;
      time += dt;

      // ── Camera smooth orbit ──────────────────────────────────────────
      const angle   = time * camSpeed * 60; // keep same speed regardless of dt
      const tCamX   = Math.sin(angle) * camRadius;
      const tCamZ   = Math.cos(angle) * camRadius;
      camera.position.x += (tCamX - camera.position.x) * 0.03;
      camera.position.z += (tCamZ - camera.position.z) * 0.03;
      camera.position.y = camHeight + Math.sin(time * 0.5) * 1.0;
      camera.lookAt(0, 1.2, 0);

      // ── Soldiers ─────────────────────────────────────────────────────
      soldiers.forEach(s => s.update(dt, time));

      // ── Particles ────────────────────────────────────────────────────
      const pp = particles.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < COUNT; i++) {
        pp[i * 3]     += pVel[i * 3];
        pp[i * 3 + 1] += pVel[i * 3 + 1];
        pp[i * 3 + 2] += pVel[i * 3 + 2];
        if (pp[i * 3 + 1] > 14) {
          pp[i * 3 + 1] = 0;
          pp[i * 3]     = (Math.random() - 0.5) * 60;
          pp[i * 3 + 2] = (Math.random() - 0.5) * 60;
        }
      }
      particles.geometry.attributes.position.needsUpdate = true;

      // ── Rings ────────────────────────────────────────────────────────
      rings.forEach((ring, i) => {
        ring.rotation.z += 0.002 * (i % 2 === 0 ? 1 : -1);
      });

      // ── Flares ───────────────────────────────────────────────────────
      flares.forEach(({ mesh, phase, speed }) => {
        const mat = mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.max(0, Math.sin(time * speed * 3 + phase)) * 0.6;
        const s = 1 + Math.sin(time * speed * 3 + phase) * 0.4;
        mesh.scale.set(s, s, s);
      });

      // ── Lights pulse ─────────────────────────────────────────────────
      goldLight.intensity = 2.0 + Math.sin(time * 1.2) * 0.5;
      redLight.intensity  = 0.6 + Math.sin(time * 2.1 + 1) * 0.5;

      renderer.render(scene, camera);
    };
    animate();

    // ── Cleanup ───────────────────────────────────────────────────────────
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      soldiers.forEach(s => s.removeFrom(scene));
      renderer.dispose();
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [mode]);

  return (
    <div ref={mountRef} className={`w-full h-full ${className}`} style={{ background: 'transparent' }} />
  );
}

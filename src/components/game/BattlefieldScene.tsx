'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface BattlefieldSceneProps {
  className?: string;
  /** 'slow' for landing page, 'active' for game page (more movement) */
  mode?: 'slow' | 'active';
}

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
    scene.fog = new THREE.FogExp2(0x0d1017, 0.035);

    // ── Camera ────────────────────────────────────────────────────────────
    const camera = new THREE.PerspectiveCamera(
      55,
      mount.clientWidth / mount.clientHeight,
      0.1,
      300,
    );
    // Start at a dramatic low angle looking across the battlefield
    camera.position.set(0, 6, 28);
    camera.lookAt(0, 0, 0);

    // ── Lighting ──────────────────────────────────────────────────────────
    const ambientLight = new THREE.AmbientLight(0x1a2030, 0.8);
    scene.add(ambientLight);

    // Key light — moonlight blue
    const moonLight = new THREE.DirectionalLight(0x4466aa, 1.2);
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

    // Fill light — gold tactical glow
    const goldLight = new THREE.PointLight(0xc5a028, 2.5, 25);
    goldLight.position.set(5, 4, 8);
    scene.add(goldLight);

    // Danger red flash light (subtle, pulsing)
    const redLight = new THREE.PointLight(0xe63535, 1.0, 20);
    redLight.position.set(-8, 3, -5);
    scene.add(redLight);

    // ── Terrain grid plane ────────────────────────────────────────────────
    const gridHelper = new THREE.GridHelper(80, 40, 0xc5a028, 0x1a2535);
    gridHelper.position.y = 0;
    (gridHelper.material as THREE.LineBasicMaterial).opacity = 0.35;
    (gridHelper.material as THREE.LineBasicMaterial).transparent = true;
    scene.add(gridHelper);

    // Ground plane
    const groundGeo = new THREE.PlaneGeometry(80, 80, 32, 32);
    // Displace vertices for uneven terrain
    const posArr = groundGeo.attributes.position.array as Float32Array;
    for (let i = 0; i < posArr.length; i += 3) {
      const x = posArr[i];
      const z = posArr[i + 2];
      posArr[i + 1] = Math.sin(x * 0.3) * 0.4 + Math.cos(z * 0.25) * 0.5 + (Math.random() - 0.5) * 0.3;
    }
    groundGeo.computeVertexNormals();
    const groundMat = new THREE.MeshLambertMaterial({
      color: 0x0e1520,
      transparent: true,
      opacity: 0.7,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // ── Ruined structures ─────────────────────────────────────────────────
    const wallMat = new THREE.MeshLambertMaterial({ color: 0x1c2535 });
    const addWall = (x: number, z: number, w: number, h: number, d: number, ry = 0) => {
      const geo = new THREE.BoxGeometry(w, h, d);
      const mesh = new THREE.Mesh(geo, wallMat);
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

    // ── Particle system — dust / smoke ────────────────────────────────────
    const particleCount = 600;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 60;
      positions[i * 3 + 1] = Math.random() * 12;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 60;
      velocities[i * 3]     = (Math.random() - 0.5) * 0.008;
      velocities[i * 3 + 1] = Math.random() * 0.005 + 0.002;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.008;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xc5a028,
      size: 0.12,
      transparent: true,
      opacity: 0.5,
      sizeAttenuation: true,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // ── Floating holographic rings ────────────────────────────────────────
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xc5a028,
      transparent: true,
      opacity: 0.18,
      wireframe: true,
    });
    const rings: THREE.Mesh[] = [];
    [
      { x: 0, y: 1.5, z: 0, r: 6 },
      { x: -10, y: 2, z: -5, r: 3.5 },
      { x: 10, y: 1, z: -8, r: 4 },
    ].forEach(({ x, y, z, r }) => {
      const geo = new THREE.TorusGeometry(r, 0.06, 6, 48);
      const mesh = new THREE.Mesh(geo, ringMat);
      mesh.position.set(x, y, z);
      mesh.rotation.x = Math.PI / 2.2;
      scene.add(mesh);
      rings.push(mesh);
    });

    // ── Distant explosion flares ──────────────────────────────────────────
    const flareMat = new THREE.MeshBasicMaterial({
      color: 0xe63535,
      transparent: true,
      opacity: 0,
    });
    const flares: { mesh: THREE.Mesh; phase: number; speed: number }[] = [];
    [
      { x: -20, z: -25 },
      { x: 15, z: -30 },
      { x: -8, z: -20 },
    ].forEach(({ x, z }) => {
      const geo = new THREE.SphereGeometry(0.6, 8, 8);
      const mat = flareMat.clone();
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, 1.5, z);
      scene.add(mesh);
      flares.push({ mesh, phase: Math.random() * Math.PI * 2, speed: 0.4 + Math.random() * 0.6 });
    });

    // ── Camera animation state ────────────────────────────────────────────
    let time = 0;
    const camRadius = mode === 'active' ? 30 : 28;
    const camSpeed  = mode === 'active' ? 0.0004 : 0.00018;
    const camHeight = mode === 'active' ? 7 : 6;

    // Smooth lerp targets
    let targetCamX = camera.position.x;
    let targetCamZ = camera.position.z;

    // ── Resize handler ────────────────────────────────────────────────────
    const handleResize = () => {
      if (!mount) return;
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    // ── Animation loop ────────────────────────────────────────────────────
    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      time += 1;

      // Smooth orbit camera around scene
      const angle = time * camSpeed;
      targetCamX = Math.sin(angle) * camRadius;
      targetCamZ = Math.cos(angle) * camRadius;

      camera.position.x += (targetCamX - camera.position.x) * 0.03;
      camera.position.z += (targetCamZ - camera.position.z) * 0.03;
      camera.position.y = camHeight + Math.sin(time * 0.0008) * 1.2;
      camera.lookAt(0, 1, 0);

      // Animate particles — drift upward, wrap when too high
      const pos = particles.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        pos[i * 3]     += velocities[i * 3];
        pos[i * 3 + 1] += velocities[i * 3 + 1];
        pos[i * 3 + 2] += velocities[i * 3 + 2];
        if (pos[i * 3 + 1] > 14) {
          pos[i * 3 + 1] = 0;
          pos[i * 3]     = (Math.random() - 0.5) * 60;
          pos[i * 3 + 2] = (Math.random() - 0.5) * 60;
        }
      }
      particles.geometry.attributes.position.needsUpdate = true;

      // Rotate rings slowly
      rings.forEach((ring, i) => {
        ring.rotation.z += 0.002 * (i % 2 === 0 ? 1 : -1);
        ring.position.y = ring.position.y + Math.sin(time * 0.01 + i) * 0.001;
      });

      // Pulse explosion flares
      flares.forEach(({ mesh, phase, speed }) => {
        const mat = mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.max(0, Math.sin(time * speed * 0.05 + phase)) * 0.6;
        const s = 1 + Math.sin(time * speed * 0.05 + phase) * 0.4;
        mesh.scale.set(s, s, s);
      });

      // Pulse gold light
      goldLight.intensity = 2.0 + Math.sin(time * 0.02) * 0.5;
      redLight.intensity  = 0.6 + Math.sin(time * 0.035 + 1) * 0.5;

      renderer.render(scene, camera);
    };
    animate();

    // ── Cleanup ───────────────────────────────────────────────────────────
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [mode]);

  return (
    <div
      ref={mountRef}
      className={`w-full h-full ${className}`}
      style={{ background: 'transparent' }}
    />
  );
}

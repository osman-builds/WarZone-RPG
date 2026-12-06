'use client';

import { useEffect, useRef, useCallback } from 'react';
import * as THREE from 'three';
import { SoldierCharacter } from './SoldierCharacter';

// ─── Types ────────────────────────────────────────────────────────────────────

interface EnemySoldier {
  char: SoldierCharacter;
  hp: number;
  maxHp: number;
  dead: boolean;
  hitFlash: number;        // frames remaining of red flash
  deathTimer: number;      // countdown before removal
  patrolPoints: THREE.Vector3[];
  patrolIndex: number;
  patrolSpeed: number;
  phase: number;
}

interface MuzzleFlash {
  mesh: THREE.Mesh;
  ttl: number;
}

interface BulletTracer {
  line: THREE.Line;
  ttl: number;
}

export interface BattlefieldCallbacks {
  onKill: () => void;
  onDamage: (dmg: number) => void;
  onScout: (location: string, enemyCount: number) => void;
  onRest: () => void;
  playerHealth: number;
  playerMaxHealth: number;
  playerLevel: number;
}

interface InteractiveBattlefieldProps {
  callbacks: BattlefieldCallbacks;
  className?: string;
}

function v3(x: number, y: number, z: number) { return new THREE.Vector3(x, y, z); }

const ENEMY_SPAWNS = [
  { pos: v3(-8, 0, -8),  patrol: [v3(-8,0,-8), v3(-4,0,-8), v3(-4,0,-4), v3(-8,0,-4)], speed: 1.8 },
  { pos: v3(7, 0, -7),   patrol: [v3(7,0,-7),  v3(10,0,-5), v3(10,0,-10),v3(7,0,-10)], speed: 1.6 },
  { pos: v3(0, 0, -12),  patrol: [v3(0,0,-12), v3(4,0,-12), v3(4,0,-16), v3(0,0,-16)], speed: 2.0 },
  { pos: v3(-10, 0, -4), patrol: [v3(-10,0,-4),v3(-6,0,-4), v3(-6,0,-8), v3(-10,0,-8)],speed: 1.5 },
  { pos: v3(5, 0, -3),   patrol: [v3(5,0,-3),  v3(8,0,-3),  v3(8,0,-7),  v3(5,0,-7)],  speed: 1.9 },
];

const LOCATION_NAMES = [
  'Abandoned Factory', 'Ruined Village', 'Mountain Pass', 'Coastal Docks', 'Dense Forest',
];

export function InteractiveBattlefield({ callbacks, className = '' }: InteractiveBattlefieldProps) {
  const mountRef      = useRef<HTMLDivElement>(null);
  const cbRef         = useRef(callbacks);
  cbRef.current = callbacks; // always latest without re-creating the effect

  const setupScene = useCallback(() => {
    const mount = mountRef.current;
    if (!mount) return;

    // ── Renderer ────────────────────────────────────────────────────────────
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.setClearColor(0x0d1017, 1);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    // ── Scene ────────────────────────────────────────────────────────────────
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0d1017, 0.04);

    // ── Camera — isometric-ish top-down angle ────────────────────────────────
    const camera = new THREE.PerspectiveCamera(50, mount.clientWidth / mount.clientHeight, 0.1, 200);
    camera.position.set(0, 18, 14);
    camera.lookAt(0, 0, -2);

    // ── Lighting ─────────────────────────────────────────────────────────────
    scene.add(new THREE.AmbientLight(0x1a2030, 1.2));
    const moon = new THREE.DirectionalLight(0x5577bb, 1.5);
    moon.position.set(-10, 20, 10);
    moon.castShadow = true;
    moon.shadow.mapSize.set(1024, 1024);
    moon.shadow.camera.left = -25; moon.shadow.camera.right = 25;
    moon.shadow.camera.top  =  25; moon.shadow.camera.bottom = -25;
    scene.add(moon);
    const goldFill = new THREE.PointLight(0xc5a028, 1.8, 30);
    goldFill.position.set(0, 8, 2);
    scene.add(goldFill);

    // ── Ground ───────────────────────────────────────────────────────────────
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 40),
      new THREE.MeshLambertMaterial({ color: 0x0e1520 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    ground.name = 'ground';
    scene.add(ground);

    const grid = new THREE.GridHelper(40, 20, 0xc5a028, 0x1a2535);
    (grid.material as THREE.LineBasicMaterial).opacity = 0.25;
    (grid.material as THREE.LineBasicMaterial).transparent = true;
    scene.add(grid);

    // ── Walls / cover ────────────────────────────────────────────────────────
    const wallMat = new THREE.MeshLambertMaterial({ color: 0x1c2535 });
    const walls: THREE.Mesh[] = [];
    const addWall = (x: number, z: number, w: number, h: number, d: number, name: string) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
      m.position.set(x, h / 2, z);
      m.castShadow = true;
      m.receiveShadow = true;
      m.name = name;
      scene.add(m);
      walls.push(m);
      return m;
    };
    addWall(-6, -6, 1, 3, 6, 'wall');
    addWall(-3, -6, 5, 2, 1, 'wall');
    addWall(6, -5, 1, 4, 8, 'wall');
    addWall(6, -9, 7, 2.5, 1, 'wall');
    addWall(0, -14, 10, 1.5, 1, 'wall');
    addWall(-2, 2, 1, 2.5, 4, 'cover');
    addWall(4, 1, 4, 1.5, 1, 'cover');

    // ── Move-target marker ───────────────────────────────────────────────────
    const markerGeo = new THREE.RingGeometry(0.3, 0.5, 16);
    const markerMat = new THREE.MeshBasicMaterial({ color: 0x00ff88, side: THREE.DoubleSide, transparent: true, opacity: 0.8 });
    const moveMarker = new THREE.Mesh(markerGeo, markerMat);
    moveMarker.rotation.x = -Math.PI / 2;
    moveMarker.position.y = 0.05;
    moveMarker.visible = false;
    scene.add(moveMarker);

    // ── Player soldier ───────────────────────────────────────────────────────
    const playerPatrol = { points: [v3(0, 0, 4)], speed: 3.5 };
    const player = new SoldierCharacter('friendly', playerPatrol, 0);
    player.root.position.set(0, 0, 4);
    player.addTo(scene);

    // Player highlight ring
    const playerRingGeo = new THREE.RingGeometry(0.55, 0.75, 20);
    const playerRingMat = new THREE.MeshBasicMaterial({ color: 0x00ff88, side: THREE.DoubleSide, transparent: true, opacity: 0.5 });
    const playerRing = new THREE.Mesh(playerRingGeo, playerRingMat);
    playerRing.rotation.x = -Math.PI / 2;
    playerRing.position.y = 0.06;
    scene.add(playerRing);

    // Player move target
    let playerTarget: THREE.Vector3 | null = null;

    // ── Enemies ──────────────────────────────────────────────────────────────
    const enemies: EnemySoldier[] = ENEMY_SPAWNS.map((s, i) => {
      const char = new SoldierCharacter('enemy', { points: s.patrol, speed: s.speed }, i * 1.3);
      char.root.position.copy(s.pos);
      char.addTo(scene);
      return { char, hp: 3, maxHp: 3, dead: false, hitFlash: 0, deathTimer: 0, patrolPoints: s.patrol, patrolIndex: 0, patrolSpeed: s.speed, phase: i * 1.3 };
    });

    // ── Health bar sprites (canvas textures) ─────────────────────────────────
    function makeHpBar(hp: number, maxHp: number): THREE.Sprite {
      const canvas = document.createElement('canvas');
      canvas.width = 64; canvas.height = 10;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#1a1a1a';
      ctx.fillRect(0, 0, 64, 10);
      const pct = hp / maxHp;
      ctx.fillStyle = pct > 0.5 ? '#22cc55' : pct > 0.25 ? '#ddaa00' : '#cc2222';
      ctx.fillRect(1, 1, Math.round(62 * pct), 8);
      const tex = new THREE.CanvasTexture(canvas);
      const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
      const sprite = new THREE.Sprite(mat);
      sprite.scale.set(1.2, 0.2, 1);
      return sprite;
    }

    // Add hp bars to enemies
    const hpBars: THREE.Sprite[] = enemies.map(e => {
      const bar = makeHpBar(e.hp, e.maxHp);
      bar.position.set(0, 2.4, 0);
      e.char.root.add(bar);
      return bar;
    });

    // Player hp bar
    const playerHpBar = makeHpBar(callbacks.playerHealth, callbacks.playerMaxHealth);
    playerHpBar.position.set(0, 2.4, 0);
    player.root.add(playerHpBar);

    // ── Muzzle flashes & tracers ─────────────────────────────────────────────
    const muzzleFlashes: MuzzleFlash[] = [];
    const tracers: BulletTracer[] = [];

    function spawnMuzzleFlash(pos: THREE.Vector3) {
      const geo = new THREE.SphereGeometry(0.18, 6, 6);
      const mat = new THREE.MeshBasicMaterial({ color: 0xffcc44, transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(pos).add(new THREE.Vector3(0, 1.3, 0.3));
      scene.add(mesh);
      muzzleFlashes.push({ mesh, ttl: 6 });
    }

    function spawnBulletTracer(from: THREE.Vector3, to: THREE.Vector3) {
      const points = [from.clone().add(v3(0, 1.3, 0)), to.clone().add(v3(0, 1.0, 0))];
      const geo = new THREE.BufferGeometry().setFromPoints(points);
      const mat = new THREE.LineBasicMaterial({ color: 0xffee88, transparent: true, opacity: 0.7 });
      const line = new THREE.Line(geo, mat);
      scene.add(line);
      tracers.push({ line, ttl: 8 });
    }

    function spawnHitSpark(pos: THREE.Vector3) {
      for (let i = 0; i < 6; i++) {
        const geo = new THREE.SphereGeometry(0.07, 4, 4);
        const mat = new THREE.MeshBasicMaterial({ color: 0xff4422, transparent: true, opacity: 1 });
        const spark = new THREE.Mesh(geo, mat);
        spark.position.copy(pos).add(v3(
          (Math.random() - 0.5) * 0.6,
          0.8 + Math.random() * 0.8,
          (Math.random() - 0.5) * 0.6,
        ));
        scene.add(spark);
        muzzleFlashes.push({ mesh: spark, ttl: 10 });
      }
    }

    // ── Raycaster & click ────────────────────────────────────────────────────
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handleClick = (e: MouseEvent) => {
      const rect = mount.getBoundingClientRect();
      mouse.x =  ((e.clientX - rect.left) / rect.width)  * 2 - 1;
      mouse.y = -((e.clientY - rect.top)  / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);

      // Priority 1: did we click an enemy?
      const enemyRoots = enemies.filter(e => !e.dead).map(e => e.char.root);
      const enemyHits = raycaster.intersectObjects(enemyRoots, true);
      if (enemyHits.length > 0) {
        // Find which enemy
        let root: THREE.Object3D | null = enemyHits[0].object;
        while (root && !enemyRoots.includes(root as THREE.Group)) root = root.parent;
        const idx = enemies.findIndex(e => e.char.root === root);
        if (idx >= 0 && !enemies[idx].dead) {
          const enemy = enemies[idx];
          const hitChance = 0.6 + cbRef.current.playerLevel * 0.05;
          if (Math.random() < hitChance) {
            // Hit!
            enemy.hp -= 1;
            enemy.hitFlash = 12;
            spawnMuzzleFlash(player.root.position);
            spawnBulletTracer(player.root.position, enemy.char.root.position);
            spawnHitSpark(enemy.char.root.position);

            // Update hp bar
            const bar = hpBars[idx];
            const canvas = document.createElement('canvas');
            canvas.width = 64; canvas.height = 10;
            const ctx = canvas.getContext('2d')!;
            ctx.fillStyle = '#1a1a1a';
            ctx.fillRect(0, 0, 64, 10);
            const pct = Math.max(0, enemy.hp / enemy.maxHp);
            ctx.fillStyle = pct > 0.5 ? '#22cc55' : pct > 0.25 ? '#ddaa00' : '#cc2222';
            ctx.fillRect(1, 1, Math.round(62 * pct), 8);
            (bar.material as THREE.SpriteMaterial).map!.image = canvas;
            (bar.material as THREE.SpriteMaterial).map!.needsUpdate = true;

            if (enemy.hp <= 0) {
              enemy.dead = true;
              enemy.deathTimer = 60;
              cbRef.current.onKill();
            }
          } else {
            // Miss — player takes counter-fire
            const dmg = Math.floor(Math.random() * 12) + 4;
            cbRef.current.onDamage(dmg);
            spawnMuzzleFlash(enemy.char.root.position);
            spawnBulletTracer(enemy.char.root.position, player.root.position);
          }
        }
        return;
      }

      // Priority 2: click on ground → move player
      const groundHits = raycaster.intersectObject(ground);
      if (groundHits.length > 0) {
        const pt = groundHits[0].point;
        // Clamp to playfield
        pt.x = Math.max(-15, Math.min(15, pt.x));
        pt.z = Math.max(-18, Math.min(8, pt.z));
        pt.y = 0;
        playerTarget = pt.clone();
        moveMarker.position.set(pt.x, 0.05, pt.z);
        moveMarker.visible = true;

        // Scout: tell game which area we moved to
        const dist = (x: number, z: number, px: number, pz: number) =>
          Math.sqrt((x - px) ** 2 + (z - pz) ** 2);
        const nearbyEnemy = enemies.filter(e => !e.dead && dist(e.char.root.position.x, e.char.root.position.z, pt.x, pt.z) < 7);
        if (nearbyEnemy.length > 0) {
          const locIdx = Math.floor(Math.random() * LOCATION_NAMES.length);
          cbRef.current.onScout(LOCATION_NAMES[locIdx], nearbyEnemy.length);
        }
      }
    };

    mount.addEventListener('click', handleClick);

    // Hover cursor change
    const handleMouseMove = (e: MouseEvent) => {
      const rect = mount.getBoundingClientRect();
      mouse.x =  ((e.clientX - rect.left) / rect.width)  * 2 - 1;
      mouse.y = -((e.clientY - rect.top)  / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(enemies.filter(e => !e.dead).map(e => e.char.root), true);
      mount.style.cursor = hits.length > 0 ? 'crosshair' : 'pointer';
    };
    mount.addEventListener('mousemove', handleMouseMove);

    // ── Resize ───────────────────────────────────────────────────────────────
    const handleResize = () => {
      if (!mount) return;
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    // ── Animation loop ───────────────────────────────────────────────────────
    let animId: number;
    let last = performance.now();
    let time = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      time += dt;

      // Move player toward target
      if (playerTarget) {
        const dir = new THREE.Vector3().subVectors(playerTarget, player.root.position);
        const dist = dir.length();
        if (dist < 0.15) {
          playerTarget = null;
          moveMarker.visible = false;
        } else {
          dir.normalize();
          player.root.position.addScaledVector(dir, 3.5 * dt);
          const targetAngle = Math.atan2(dir.x, dir.z);
          let delta = targetAngle - player.root.rotation.y;
          while (delta >  Math.PI) delta -= Math.PI * 2;
          while (delta < -Math.PI) delta += Math.PI * 2;
          player.root.rotation.y += delta * 0.15;
        }
      }
      player.update(dt, time);

      // Update player ring
      playerRing.position.set(player.root.position.x, 0.06, player.root.position.z);

      // Pulse move marker
      if (moveMarker.visible) {
        (moveMarker.material as THREE.MeshBasicMaterial).opacity = 0.5 + Math.sin(time * 8) * 0.3;
        moveMarker.rotation.z += 0.04;
      }

      // Enemy AI
      enemies.forEach((enemy, i) => {
        if (enemy.dead) {
          enemy.deathTimer -= 1;
          if (enemy.deathTimer <= 0) {
            enemy.char.removeFrom(scene);
            hpBars[i].visible = false;
            // Sink into ground
          } else {
            enemy.char.root.position.y = -((60 - enemy.deathTimer) / 60) * 1.5;
            enemy.char.root.scale.setScalar(Math.max(0.1, enemy.deathTimer / 60));
          }
          return;
        }

        // Hit flash — tint enemy red
        if (enemy.hitFlash > 0) {
          enemy.hitFlash--;
          enemy.char.root.traverse(obj => {
            if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshLambertMaterial) {
              obj.material.emissive.set(enemy.hitFlash > 0 ? 0xff2200 : 0x000000);
              obj.material.emissiveIntensity = enemy.hitFlash / 12;
            }
          });
        }

        enemy.char.update(dt, time);
      });

      // Muzzle flashes & tracers fade out
      for (let i = muzzleFlashes.length - 1; i >= 0; i--) {
        const f = muzzleFlashes[i];
        f.ttl--;
        (f.mesh.material as THREE.MeshBasicMaterial).opacity = f.ttl / 6;
        f.mesh.scale.addScalar(0.08);
        if (f.ttl <= 0) { scene.remove(f.mesh); muzzleFlashes.splice(i, 1); }
      }
      for (let i = tracers.length - 1; i >= 0; i--) {
        const t = tracers[i];
        t.ttl--;
        (t.line.material as THREE.LineBasicMaterial).opacity = t.ttl / 8;
        if (t.ttl <= 0) { scene.remove(t.line); tracers.splice(i, 1); }
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      mount.removeEventListener('click', handleClick);
      mount.removeEventListener('mousemove', handleMouseMove);
      renderer.dispose();
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
    };
  }, []); // only run once

  useEffect(() => {
    const cleanup = setupScene();
    return cleanup;
  }, [setupScene]);

  return (
    <div className={`relative w-full h-full ${className}`}>
      <div ref={mountRef} className="w-full h-full" />
      {/* Overlay instructions */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-4 pointer-events-none">
        <span className="text-[10px] font-brand uppercase tracking-widest text-[#C5A028]/70 bg-background/60 backdrop-blur-sm px-3 py-1 rounded border border-[#C5A028]/20">
          Click ground → Move
        </span>
        <span className="text-[10px] font-brand uppercase tracking-widest text-red-400/70 bg-background/60 backdrop-blur-sm px-3 py-1 rounded border border-red-400/20">
          Click enemy → Shoot
        </span>
      </div>
    </div>
  );
}

import * as THREE from 'three';

// ─── Material palette ─────────────────────────────────────────────────────────

const MAT_BODY    = new THREE.MeshLambertMaterial({ color: 0x2d3f2d }); // dark olive
const MAT_ENEMY   = new THREE.MeshLambertMaterial({ color: 0x3f2020 }); // dark red
const MAT_HELMET  = new THREE.MeshLambertMaterial({ color: 0x1a2410 }); // very dark green
const MAT_FACE    = new THREE.MeshLambertMaterial({ color: 0x8b7355 }); // skin
const MAT_BOOT    = new THREE.MeshLambertMaterial({ color: 0x1a1a1a }); // black
const MAT_RIFLE   = new THREE.MeshLambertMaterial({ color: 0x222222 }); // gunmetal
const MAT_VISOR   = new THREE.MeshLambertMaterial({ color: 0xc5a028, transparent: true, opacity: 0.5 }); // gold visor

function box(w: number, h: number, d: number, mat: THREE.Material): THREE.Mesh {
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
}
function cyl(rt: number, rb: number, h: number, seg: number, mat: THREE.Material): THREE.Mesh {
  return new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
}
function sphere(r: number, mat: THREE.Material): THREE.Mesh {
  return new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), mat);
}

// ─── SoldierCharacter ─────────────────────────────────────────────────────────

export type SoldierRole = 'friendly' | 'enemy';

export interface PatrolPath {
  points: THREE.Vector3[];
  speed: number;
}

export class SoldierCharacter {
  root: THREE.Group;
  role: SoldierRole;

  // Limb references for animation
  private torso!:     THREE.Mesh;
  private head!:      THREE.Group;
  private leftArm!:   THREE.Group;
  private rightArm!:  THREE.Group;
  private leftLeg!:   THREE.Group;
  private rightLeg!:  THREE.Group;
  private rifle!:     THREE.Group;

  // Patrol state
  private patrol: PatrolPath;
  private patrolIndex = 0;
  private phase: number;           // walk cycle phase offset per soldier
  private state: 'walk' | 'idle' | 'turn' = 'idle';
  private idleTimer = 0;
  private idleMax = 0;

  constructor(role: SoldierRole, patrol: PatrolPath, phaseOffset = 0) {
    this.role    = role;
    this.patrol  = patrol;
    this.phase   = phaseOffset;
    this.root    = new THREE.Group();
    this.build();
    // Start at first patrol point
    const start = patrol.points[0];
    this.root.position.copy(start);
  }

  // ── Build articulated figure ───────────────────────────────────────────────

  private build() {
    const bodyMat = this.role === 'friendly' ? MAT_BODY : MAT_ENEMY;

    // ── Torso ──────────────────────────────────────────────────────────
    this.torso = box(0.5, 0.65, 0.3, bodyMat);
    this.torso.position.y = 1.15;
    this.torso.castShadow = true;
    this.root.add(this.torso);

    // ── Head group ─────────────────────────────────────────────────────
    this.head = new THREE.Group();
    this.head.position.y = 1.6;

    const helmet = box(0.42, 0.22, 0.42, MAT_HELMET);
    helmet.position.y = 0.08;
    this.head.add(helmet);

    const face = box(0.36, 0.28, 0.38, MAT_FACE);
    face.position.y = -0.1;
    this.head.add(face);

    // Gold visor strip
    const visor = box(0.34, 0.07, 0.4, MAT_VISOR);
    visor.position.set(0, -0.02, 0.01);
    this.head.add(visor);

    this.head.castShadow = true;
    this.root.add(this.head);

    // ── Neck ───────────────────────────────────────────────────────────
    const neck = cyl(0.08, 0.09, 0.12, 6, MAT_FACE);
    neck.position.y = 1.44;
    this.root.add(neck);

    // ── Arms ───────────────────────────────────────────────────────────
    this.leftArm  = this.buildArm(bodyMat, false);
    this.rightArm = this.buildArm(bodyMat, true);
    this.leftArm.position.set(-0.35,  1.35, 0);
    this.rightArm.position.set( 0.35, 1.35, 0);
    this.root.add(this.leftArm, this.rightArm);

    // ── Legs ───────────────────────────────────────────────────────────
    this.leftLeg  = this.buildLeg(bodyMat, false);
    this.rightLeg = this.buildLeg(bodyMat, true);
    this.leftLeg.position.set(-0.15, 0.82, 0);
    this.rightLeg.position.set( 0.15, 0.82, 0);
    this.root.add(this.leftLeg, this.rightLeg);

    // ── Rifle (right hand attachment) ──────────────────────────────────
    this.rifle = new THREE.Group();
    // Stock
    const stock = box(0.07, 0.07, 0.35, MAT_RIFLE);
    stock.position.z = 0.17;
    this.rifle.add(stock);
    // Barrel
    const barrel = cyl(0.025, 0.025, 0.55, 6, MAT_RIFLE);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.02, 0.5);
    this.rifle.add(barrel);
    // Scope
    const scope = box(0.06, 0.06, 0.18, MAT_HELMET);
    scope.position.set(0, 0.065, 0.28);
    this.rifle.add(scope);

    // Attach rifle to right forearm
    this.rifle.position.set(0.08, -0.35, 0.1);
    this.rifle.rotation.x = -0.3;
    this.rightArm.add(this.rifle);
  }

  private buildArm(mat: THREE.Material, isRight: boolean): THREE.Group {
    const g = new THREE.Group();
    const upper = box(0.18, 0.4, 0.2, mat);
    upper.position.y = -0.2;
    g.add(upper);

    // Elbow pivot
    const elbow = new THREE.Group();
    elbow.position.y = -0.42;
    const forearm = box(0.15, 0.36, 0.17, mat);
    forearm.position.y = -0.18;
    elbow.add(forearm);

    // Glove
    const glove = box(0.14, 0.14, 0.14, MAT_BOOT);
    glove.position.y = -0.38;
    elbow.add(glove);

    g.add(elbow);
    g.userData.elbow = elbow;
    // Right arm carries the rifle at rest angle
    if (isRight) g.rotation.x = -0.3;
    return g;
  }

  private buildLeg(mat: THREE.Material, isRight: boolean): THREE.Group {
    const g = new THREE.Group();
    const upper = box(0.22, 0.44, 0.23, mat);
    upper.position.y = -0.22;
    g.add(upper);

    // Knee pivot
    const knee = new THREE.Group();
    knee.position.y = -0.46;
    const shin = box(0.19, 0.42, 0.2, mat);
    shin.position.y = -0.21;
    knee.add(shin);

    // Boot
    const boot = box(0.21, 0.15, 0.3, MAT_BOOT);
    boot.position.set(0, -0.46, 0.04);
    knee.add(boot);

    g.add(knee);
    g.userData.knee = knee;
    return g;
  }

  // ── Walk cycle animation ───────────────────────────────────────────────────

  update(dt: number, time: number) {
    const t = time + this.phase;

    // ── Patrol movement ────────────────────────────────────────────────
    if (this.state === 'idle') {
      this.idleTimer -= dt;
      if (this.idleTimer <= 0) {
        this.patrolIndex = (this.patrolIndex + 1) % this.patrol.points.length;
        this.state = 'walk';
      }
    }

    if (this.state === 'walk') {
      const target = this.patrol.points[this.patrolIndex];
      const dir    = new THREE.Vector3().subVectors(target, this.root.position);
      const dist   = dir.length();

      if (dist < 0.2) {
        // Reached waypoint — idle briefly
        this.state    = 'idle';
        this.idleTimer = 1.5 + Math.random() * 2.0;
        this.idleMax   = this.idleTimer;
      } else {
        // Move toward target
        dir.normalize();
        this.root.position.addScaledVector(dir, this.patrol.speed * dt);

        // Smooth look-at rotation
        const targetAngle = Math.atan2(dir.x, dir.z);
        const currentAngle = this.root.rotation.y;
        let delta = targetAngle - currentAngle;
        // Shortest path
        while (delta >  Math.PI) delta -= Math.PI * 2;
        while (delta < -Math.PI) delta += Math.PI * 2;
        this.root.rotation.y += delta * 0.12;
      }
    }

    // ── Walk / idle animation ──────────────────────────────────────────
    const walking = this.state === 'walk';
    const freq    = walking ? 8.0 : 1.2;
    const legAmp  = walking ? 0.5 : 0.04;
    const armAmp  = walking ? 0.4 : 0.03;
    const bobAmp  = walking ? 0.04 : 0.01;
    const sw      = Math.sin(t * freq);

    // Leg swing — opposite phase
    this.leftLeg.rotation.x  =  sw * legAmp;
    this.rightLeg.rotation.x = -sw * legAmp;

    // Knee bend — always slightly bent, more when walking
    const kneeL = this.leftLeg.userData.knee  as THREE.Group;
    const kneeR = this.rightLeg.userData.knee as THREE.Group;
    if (kneeL) kneeL.rotation.x = walking ? Math.max(0, sw) * 0.4 : 0.05;
    if (kneeR) kneeR.rotation.x = walking ? Math.max(0, -sw) * 0.4 : 0.05;

    // Arm swing — opposite to legs
    this.leftArm.rotation.x  = -sw * armAmp - 0.1;
    this.rightArm.rotation.x =  sw * armAmp - 0.3; // right arm raised holding rifle

    // Body bob
    this.torso.position.y = 1.15 + Math.abs(sw) * bobAmp;
    this.head.position.y  = 1.6  + Math.abs(sw) * bobAmp;

    // Idle head sway
    if (!walking) {
      this.head.rotation.y = Math.sin(t * 0.4) * 0.08;
      this.head.rotation.x = Math.sin(t * 0.3) * 0.03;
    } else {
      this.head.rotation.y *= 0.9; // smooth back to 0
    }

    // Torso slight lean forward when walking
    this.torso.rotation.x = walking ? 0.1 : 0;
  }

  addTo(scene: THREE.Scene) {
    scene.add(this.root);
  }

  removeFrom(scene: THREE.Scene) {
    scene.remove(this.root);
  }
}

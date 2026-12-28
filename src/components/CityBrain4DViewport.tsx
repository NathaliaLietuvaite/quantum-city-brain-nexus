import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { CityBrain4DFrame, MpcTrajectoryRay, Vec3 } from '@/lib/city-brain-4d-engine';

export type CameraFocusId = 'overview' | 'dolphin' | 'v3' | 'v4' | 'v5';

interface CityBrain4DViewportProps {
  frame: CityBrain4DFrame;
  cameraFocus: CameraFocusId;
  selectedActor: CameraFocusId;
  onSelectActor: (actor: CameraFocusId) => void;
  isRewindActive: boolean;
  lang: 'en' | 'de' | 'zh';
}

interface ProjectedTag {
  id: CameraFocusId;
  title: string;
  sub: string;
  status: 'PASS' | 'VETO' | 'HANDOVER';
  x: number;
  y: number;
  visible: boolean;
}

const CAMERA_PRESETS: Record<CameraFocusId, { radius: number; theta: number; phi: number; target: Vec3 }> = {
  overview: { radius: 37, theta: 0.52, phi: 0.98, target: { x: 0, y: 1.5, z: 1.5 } },
  dolphin: { radius: 16.5, theta: 0.18, phi: 1.12, target: { x: 0, y: 5.8, z: -11 } },
  v3: { radius: 16, theta: -0.25, phi: 1.05, target: { x: 0, y: 1.0, z: -0.8 } },
  v4: { radius: 15.5, theta: 0.72, phi: 1.02, target: { x: 14.2, y: 1.2, z: 10.0 } },
  v5: { radius: 14.5, theta: -0.68, phi: 1.0, target: { x: -13.5, y: 1.0, z: 9.5 } },
};

function verdictColorHex(verdict: 'PASS' | 'STANDBY_CLAMP' | 'L3_VETO'): number {
  if (verdict === 'PASS') return 0x10b981;
  if (verdict === 'STANDBY_CLAMP') return 0xf59e0b;
  return 0xef4444;
}

export default function CityBrain4DViewport({
  frame,
  cameraFocus,
  selectedActor,
  onSelectActor,
  isRewindActive,
  lang,
}: CityBrain4DViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<CityBrain4DFrame>(frame);
  frameRef.current = frame;

  const [webglFailed, setWebglFailed] = useState(false);
  const [tags, setTags] = useState<ProjectedTag[]>([]);

  // Smooth orbital camera state
  const camOrbitRef = useRef({
    radius: CAMERA_PRESETS.overview.radius,
    theta: CAMERA_PRESETS.overview.theta,
    phi: CAMERA_PRESETS.overview.phi,
    targetX: CAMERA_PRESETS.overview.target.x,
    targetY: CAMERA_PRESETS.overview.target.y,
    targetZ: CAMERA_PRESETS.overview.target.z,
    goalRadius: CAMERA_PRESETS.overview.radius,
    goalTheta: CAMERA_PRESETS.overview.theta,
    goalPhi: CAMERA_PRESETS.overview.phi,
    goalTargetX: CAMERA_PRESETS.overview.target.x,
    goalTargetY: CAMERA_PRESETS.overview.target.y,
    goalTargetZ: CAMERA_PRESETS.overview.target.z,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  useEffect(() => {
    const preset = CAMERA_PRESETS[cameraFocus];
    const o = camOrbitRef.current;
    o.goalRadius = preset.radius;
    o.goalTheta = preset.theta;
    o.goalPhi = preset.phi;
    o.goalTargetX = preset.target.x;
    o.goalTargetY = preset.target.y;
    o.goalTargetZ = preset.target.z;
  }, [cameraFocus]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = Math.max(320, container.clientWidth);
    const height = Math.max(420, container.clientHeight);
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030816);
    scene.fog = new THREE.FogExp2(0x030816, 0.0135);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 220);

    // Lighting
    const ambient = new THREE.AmbientLight(0x8bb8ff, 0.75);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 1.45);
    keyLight.position.set(18, 32, 20);
    scene.add(keyLight);

    const citadelLight = new THREE.PointLight(0x22d3ee, 2.8, 42);
    citadelLight.position.set(0, 8, -11);
    scene.add(citadelLight);

    const triageLight = new THREE.PointLight(0x10b981, 2.0, 26);
    triageLight.position.set(-13.5, 4.5, 9.5);
    scene.add(triageLight);

    const harborLight = new THREE.PointLight(0x38bdf8, 2.2, 28);
    harborLight.position.set(14.5, 5.0, 10.0);
    scene.add(harborLight);

    // Ground Sovereign Grid & Base Platform
    const basePlane = new THREE.Mesh(
      new THREE.PlaneGeometry(90, 70),
      new THREE.MeshStandardMaterial({ color: 0x050d1f, roughness: 0.88, metalness: 0.25 }),
    );
    basePlane.rotation.x = -Math.PI / 2;
    basePlane.position.y = -0.05;
    scene.add(basePlane);

    const grid = new THREE.GridHelper(68, 34, 0x0ea5e9, 0x0f294a);
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.35;
    scene.add(grid);

    // Background Architectural Skyline Silhouette (North Edge)
    const buildingGroup = new THREE.Group();
    const bMat = new THREE.MeshStandardMaterial({
      color: 0x0a192f,
      emissive: 0x082f49,
      emissiveIntensity: 0.35,
      roughness: 0.4,
      metalness: 0.7,
    });
    const edgeMat = new THREE.LineBasicMaterial({ color: 0x0284c7, transparent: true, opacity: 0.35 });
    const skylineSpecs = [
      [-22, 7, -18, 4.2, 3.8],
      [-16, 10.5, -19, 3.8, 3.6],
      [-10, 6.2, -17, 4.0, 3.2],
      [10, 8.8, -17.5, 4.2, 3.5],
      [16.5, 11.5, -19, 4.0, 4.0],
      [22.5, 6.8, -17, 3.8, 3.4],
      [-23, 5.4, -7, 3.4, 3.4],
      [23, 5.8, -6.5, 3.6, 3.4],
    ];
    for (const [bx, bh, bz, bw, bd] of skylineSpecs) {
      const geo = new THREE.BoxGeometry(bw, bh, bd);
      const mesh = new THREE.Mesh(geo, bMat);
      mesh.position.set(bx, bh / 2, bz);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat);
      mesh.add(edges);
      buildingGroup.add(mesh);
    }
    scene.add(buildingGroup);

    // --- ZONE D: Node Alpha & DOLPHIN-V4.6 Citadel (0, 0, -11) ---
    const citadelGroup = new THREE.Group();
    citadelGroup.position.set(0, 0, -11);
    const spireMat = new THREE.MeshStandardMaterial({
      color: 0x0c1e3a,
      emissive: 0x0e7490,
      emissiveIntensity: 0.45,
      metalness: 0.85,
      roughness: 0.2,
    });
    const spireBase = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.6, 1.4, 6), spireMat);
    spireBase.position.y = 0.7;
    citadelGroup.add(spireBase);

    const spireTower = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 2.2, 5.4, 6), spireMat);
    spireTower.position.y = 4.1;
    citadelGroup.add(spireTower);

    // DOLPHIN-V4.6 Dual Hemispheres (BANK_A left, BANK_B right)
    const bankAGeo = new THREE.SphereGeometry(1.35, 24, 24, 0, Math.PI);
    const bankAMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.9,
      roughness: 0.15,
      metalness: 0.5,
      transparent: true,
      opacity: 0.92,
    });
    const bankAMesh = new THREE.Mesh(bankAGeo, bankAMat);
    bankAMesh.position.set(-0.22, 7.6, 0);
    bankAMesh.rotation.y = Math.PI / 2;
    citadelGroup.add(bankAMesh);

    const bankBGeo = new THREE.SphereGeometry(1.35, 24, 24, 0, Math.PI);
    const bankBMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.55,
      roughness: 0.15,
      metalness: 0.5,
      transparent: true,
      opacity: 0.88,
    });
    const bankBMesh = new THREE.Mesh(bankBGeo, bankBMat);
    bankBMesh.position.set(0.22, 7.6, 0);
    bankBMesh.rotation.y = -Math.PI / 2;
    citadelGroup.add(bankBMesh);

    const dolphinHalo = new THREE.Mesh(
      new THREE.TorusGeometry(2.15, 0.06, 12, 64),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.75 }),
    );
    dolphinHalo.position.y = 7.6;
    dolphinHalo.rotation.x = Math.PI / 2;
    citadelGroup.add(dolphinHalo);
    scene.add(citadelGroup);

    // --- ZONE B: Autonomous Metro Artery & Emergency Green-Wave Corridor (z = -2..+2.5) ---
    const roadMesh = new THREE.Mesh(
      new THREE.BoxGeometry(52, 0.14, 5.2),
      new THREE.MeshStandardMaterial({ color: 0x0b162c, roughness: 0.7, metalness: 0.3 }),
    );
    roadMesh.position.set(0, 0.07, 0.25);
    scene.add(roadMesh);

    const laneStripMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.55 });
    for (const lz of [-2.1, 0.25, 2.6]) {
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(52, 0.09), laneStripMat);
      strip.rotation.x = -Math.PI / 2;
      strip.position.set(0, 0.15, lz);
      scene.add(strip);
    }

    // V3 (Chip EC5) Unit + Sec. 242/252 Constitutional Dome
    const v3Group = new THREE.Group();
    const v3Body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.85, 1.15, 6),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.6, metalness: 0.7 }),
    );
    v3Body.position.y = 0.6;
    v3Group.add(v3Body);
    const v3SluiceRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.3, 0.065, 12, 48),
      new THREE.MeshBasicMaterial({ color: 0x10b981 }),
    );
    v3SluiceRing.rotation.x = Math.PI / 2;
    v3SluiceRing.position.y = 1.35;
    v3Group.add(v3SluiceRing);
    const v3Dome = new THREE.Mesh(
      new THREE.SphereGeometry(2.8, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0x06b6d4, wireframe: true, transparent: true, opacity: 0.18 }),
    );
    v3Group.add(v3Dome);
    scene.add(v3Group);

    // 8 Autonomous Transit Pods + Ghost Collision Pods
    const podMeshes: THREE.Mesh[] = [];
    const ghostPodMeshes: THREE.Mesh[] = [];
    const podGeo = new THREE.BoxGeometry(1.55, 0.52, 0.82);
    for (let i = 0; i < 8; i += 1) {
      const pm = new THREE.Mesh(
        podGeo,
        new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.55 }),
      );
      scene.add(pm);
      podMeshes.push(pm);

      const gm = new THREE.Mesh(
        podGeo,
        new THREE.MeshBasicMaterial({ color: 0xef4444, wireframe: true, transparent: true, opacity: 0.75 }),
      );
      gm.visible = false;
      scene.add(gm);
      ghostPodMeshes.push(gm);
    }

    // --- ZONE A: North-Sea Offshore & 200-bar Energy Pier (x: +6..+26, z: +4..+19) ---
    const oceanGeo = new THREE.PlaneGeometry(22, 16, 30, 22);
    oceanGeo.rotateX(-Math.PI / 2);
    const oceanMat = new THREE.MeshStandardMaterial({
      color: 0x0369a1,
      emissive: 0x082f49,
      emissiveIntensity: 0.55,
      roughness: 0.25,
      metalness: 0.65,
      wireframe: false,
      flatShading: true,
      transparent: true,
      opacity: 0.88,
    });
    const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
    oceanMesh.position.set(14.5, 0.12, 11.2);
    scene.add(oceanMesh);

    // Pitching/Rolling Offshore Vessel & DN25/PN200 200-bar Manifold Deck
    const vesselDeckGroup = new THREE.Group();
    vesselDeckGroup.position.set(14.5, 0.55, 10.2);
    const deckPlate = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 0.35, 5.4),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.35 }),
    );
    vesselDeckGroup.add(deckPlate);

    const flangePipe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.38, 2.2, 16),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.2 }),
    );
    flangePipe.position.set(1.3, 1.1, 0.6);
    vesselDeckGroup.add(flangePipe);

    const flangeSealRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.11, 12, 32),
      new THREE.MeshBasicMaterial({ color: 0x10b981 }),
    );
    flangeSealRing.rotation.x = Math.PI / 2;
    flangeSealRing.position.set(1.3, 1.35, 0.6);
    vesselDeckGroup.add(flangeSealRing);
    scene.add(vesselDeckGroup);

    // V4 Universal Robot + 48 kHz Bayesian Audio-CNS Sonar Cone
    const v4Group = new THREE.Group();
    const v4Body = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 1.45, 0.95),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.5, metalness: 0.8 }),
    );
    v4Body.position.y = 0.75;
    v4Group.add(v4Body);

    const v4SluiceRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.25, 0.065, 12, 48),
      new THREE.MeshBasicMaterial({ color: 0x10b981 }),
    );
    v4SluiceRing.rotation.x = Math.PI / 2;
    v4SluiceRing.position.y = 1.65;
    v4Group.add(v4SluiceRing);

    const v4SonarCone = new THREE.Mesh(
      new THREE.ConeGeometry(1.35, 3.2, 20, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        wireframe: true,
        transparent: true,
        opacity: 0.35,
      }),
    );
    v4SonarCone.rotation.z = -Math.PI / 2;
    v4SonarCone.position.set(1.6, 0.95, 0);
    v4Group.add(v4SonarCone);
    scene.add(v4Group);

    // --- ZONE C: Civic Triage Plaza & Bystander Field (-13.5, 0, 9.5) ---
    const plazaPad = new THREE.Mesh(
      new THREE.CylinderGeometry(8.5, 8.8, 0.16, 48),
      new THREE.MeshStandardMaterial({ color: 0x09192f, roughness: 0.65, metalness: 0.35 }),
    );
    plazaPad.position.set(-13.5, 0.08, 9.5);
    scene.add(plazaPad);

    // Patient Bio-Pod
    const patientMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 0.36, 0.78),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, emissive: 0x38bdf8, emissiveIntensity: 0.3 }),
    );
    patientMesh.position.set(-13.5, 0.34, 9.5);
    scene.add(patientMesh);

    // Expanding 48 kHz Bystander Entrainment Wave Ring
    const entrainmentWave = new THREE.Mesh(
      new THREE.RingGeometry(0.85, 1.05, 48),
      new THREE.MeshBasicMaterial({
        color: 0x2dd4bf,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.55,
      }),
    );
    entrainmentWave.rotation.x = -Math.PI / 2;
    entrainmentWave.position.set(-13.5, 0.2, 9.5);
    scene.add(entrainmentWave);

    // V5 First Responder Unit + Soft-Tissue Zero-Spike Halo
    const v5Group = new THREE.Group();
    const v5Body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.48, 0.78, 8, 16),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0x10b981, emissiveIntensity: 0.45, roughness: 0.2 }),
    );
    v5Body.position.y = 0.85;
    v5Group.add(v5Body);

    const v5SluiceRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.22, 0.07, 12, 48),
      new THREE.MeshBasicMaterial({ color: 0x10b981 }),
    );
    v5SluiceRing.rotation.x = Math.PI / 2;
    v5SluiceRing.position.y = 1.65;
    v5Group.add(v5SluiceRing);

    const v5SoftHalo = new THREE.Mesh(
      new THREE.SphereGeometry(1.45, 20, 16),
      new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.14 }),
    );
    v5SoftHalo.position.y = 0.85;
    v5Group.add(v5SoftHalo);
    scene.add(v5Group);

    // Counterfactual Unprotected Red Wireframe Ghosts (V5 & V4)
    const ghostV5Mesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.55, 0.85, 6, 12),
      new THREE.MeshBasicMaterial({ color: 0xef4444, wireframe: true, transparent: true, opacity: 0.85 }),
    );
    scene.add(ghostV5Mesh);

    const ghostImpactRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.35, 0.08, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0xef4444, wireframe: true }),
    );
    ghostImpactRing.rotation.x = Math.PI / 2;
    ghostImpactRing.position.set(-13.5, 0.28, 9.5);
    scene.add(ghostImpactRing);

    const ghostV4Mesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, 1.55, 1.05),
      new THREE.MeshBasicMaterial({ color: 0xef4444, wireframe: true, transparent: true, opacity: 0.85 }),
    );
    scene.add(ghostV4Mesh);

    // 18 Bystander Crowd Figures
    const bystanderMeshes: THREE.Mesh[] = [];
    const byGeo = new THREE.CylinderGeometry(0.22, 0.26, 0.92, 10);
    for (let i = 0; i < 18; i += 1) {
      const bm = new THREE.Mesh(
        byGeo,
        new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.45 }),
      );
      scene.add(bm);
      bystanderMeshes.push(bm);
    }

    // Fiber-Optic Quantum Phase Conduits from DOLPHIN-V4.6 Crown to V3, V4, V5 + Traveling Pulses
    const createFiberLine = (color: number) =>
      new THREE.Line(
        new THREE.BufferGeometry(),
        new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.55 }),
      );
    const fiberV3 = createFiberLine(0x22d3ee);
    const fiberV4 = createFiberLine(0x38bdf8);
    const fiberV5 = createFiberLine(0x10b981);
    scene.add(fiberV3, fiberV4, fiberV5);

    const pulseGeo = new THREE.SphereGeometry(0.22, 12, 12);
    const pulseV3 = new THREE.Mesh(pulseGeo, new THREE.MeshBasicMaterial({ color: 0x67e8f9 }));
    const pulseV4 = new THREE.Mesh(pulseGeo, new THREE.MeshBasicMaterial({ color: 0x7dd3fc }));
    const pulseV5 = new THREE.Mesh(pulseGeo, new THREE.MeshBasicMaterial({ color: 0x6ee7b7 }));
    scene.add(pulseV3, pulseV4, pulseV5);

    // Newton GPU Batch-128 MPC Future Trajectory Fan Lines (7 rays for V4 + 7 rays for V5)
    const v4FanLines: THREE.Line[] = [];
    const v5FanLines: THREE.Line[] = [];
    for (let i = 0; i < 7; i += 1) {
      const l4 = new THREE.Line(
        new THREE.BufferGeometry(),
        new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.65 }),
      );
      const l5 = new THREE.Line(
        new THREE.BufferGeometry(),
        new THREE.LineBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.65 }),
      );
      scene.add(l4, l5);
      v4FanLines.push(l4);
      v5FanLines.push(l5);
    }

    // Pointer Orbit & Wheel Zoom Handlers
    const dom = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      camOrbitRef.current.dragging = true;
      camOrbitRef.current.lastX = e.clientX;
      camOrbitRef.current.lastY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!camOrbitRef.current.dragging) return;
      const dx = e.clientX - camOrbitRef.current.lastX;
      const dy = e.clientY - camOrbitRef.current.lastY;
      camOrbitRef.current.lastX = e.clientX;
      camOrbitRef.current.lastY = e.clientY;
      camOrbitRef.current.goalTheta -= dx * 0.0065;
      camOrbitRef.current.goalPhi = Math.max(0.32, Math.min(1.42, camOrbitRef.current.goalPhi - dy * 0.0055));
    };
    const onPointerUp = () => {
      camOrbitRef.current.dragging = false;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      camOrbitRef.current.goalRadius = Math.max(
        10,
        Math.min(58, camOrbitRef.current.goalRadius + e.deltaY * 0.022),
      );
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    const onResize = () => {
      if (!container) return;
      const w = Math.max(320, container.clientWidth);
      const h = Math.max(420, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const updateFanLines = (lines: THREE.Line[], rays: MpcTrajectoryRay[], visible: boolean) => {
      for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i];
        const ray = rays[i];
        if (!visible || !ray) {
          line.visible = false;
          continue;
        }
        line.visible = true;
        const pts = ray.points.map((p) => new THREE.Vector3(p.x, p.y, p.z));
        line.geometry.setFromPoints(pts);
        const mat = line.material as THREE.LineBasicMaterial;
        mat.color.setHex(ray.admissible ? 0x10b981 : 0xf59e0b);
        mat.opacity = ray.admissible ? 0.88 : 0.28;
      }
    };

    let rafId = 0;
    let tagFrameTick = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const f = frameRef.current;
      const o = camOrbitRef.current;

      // Smooth damped camera interpolation
      o.radius += (o.goalRadius - o.radius) * 0.09;
      o.theta += (o.goalTheta - o.theta) * 0.09;
      o.phi += (o.goalPhi - o.phi) * 0.09;
      o.targetX += (o.goalTargetX - o.targetX) * 0.09;
      o.targetY += (o.goalTargetY - o.targetY) * 0.09;
      o.targetZ += (o.goalTargetZ - o.targetZ) * 0.09;

      camera.position.set(
        o.targetX + o.radius * Math.sin(o.phi) * Math.sin(o.theta),
        o.targetY + o.radius * Math.cos(o.phi),
        o.targetZ + o.radius * Math.sin(o.phi) * Math.cos(o.theta),
      );
      camera.lookAt(o.targetX, o.targetY, o.targetZ);

      const t = f.simTimeSec;

      // Update DOLPHIN-V4.6 Hemispheres
      const bankAActive = f.dolphin.activeBank === 'BANK_A';
      bankAMat.color.setHex(bankAActive ? 0x22d3ee : f.dolphin.epistemicPauseActive ? 0xf59e0b : 0x818cf8);
      bankAMat.emissive.setHex(bankAActive ? 0x06b6d4 : 0xd97706);
      bankAMat.emissiveIntensity = bankAActive ? 1.05 : 0.45;

      bankBMat.color.setHex(!bankAActive ? 0x10b981 : 0x38bdf8);
      bankBMat.emissive.setHex(!bankAActive ? 0x059669 : 0x0284c7);
      bankBMat.emissiveIntensity = !bankAActive ? 1.25 : 0.45;

      dolphinHalo.rotation.z = t * 0.9;
      (dolphinHalo.material as THREE.MeshBasicMaterial).color.setHex(bankAActive ? 0x22d3ee : 0x10b981);

      // Update Ocean Surface Mesh Waves (Douglas Sea State 1..8)
      const posAttr = oceanGeo.attributes.position as THREE.BufferAttribute;
      const amp = Math.min(1.65, 0.05 + f.seaWaveHeightM * 0.14);
      const freq = 0.42 + f.controls.douglasSeaState * 0.03;
      for (let i = 0; i < posAttr.count; i += 1) {
        const vx = posAttr.getX(i);
        const vz = posAttr.getZ(i);
        const wy =
          Math.sin(vx * freq + t * 2.2) * amp * 0.65 +
          Math.cos(vz * (freq * 1.2) + t * 1.8) * amp * 0.45;
        posAttr.setY(i, wy);
      }
      posAttr.needsUpdate = true;
      oceanGeo.computeVertexNormals();
      oceanMat.color.setHex(f.controls.douglasSeaState >= 8 ? 0x1e3a8a : 0x0369a1);

      // Update Vessel Deck Heave & Roll + 200-bar Flange Ring
      vesselDeckGroup.position.y = 0.55 + f.vesselHeaveM;
      vesselDeckGroup.rotation.z = (f.vesselRollDeg * Math.PI) / 180;
      (flangeSealRing.material as THREE.MeshBasicMaterial).color.setHex(verdictColorHex(f.v4Gate.verdict));

      // Update V3, V4, V5 Units & 1-Cycle L3 Hardware Sluice Rings
      v3Group.position.set(f.positions.v3Unit.x, f.positions.v3Unit.y, f.positions.v3Unit.z);
      v3SluiceRing.rotation.z = t * 1.6;
      (v3SluiceRing.material as THREE.MeshBasicMaterial).color.setHex(verdictColorHex(f.v3Gate.verdict));

      v4Group.position.set(f.positions.v4Unit.x, f.positions.v4Unit.y, f.positions.v4Unit.z);
      v4Group.rotation.z = (f.vesselRollDeg * 0.5 * Math.PI) / 180;
      v4SluiceRing.rotation.z = -t * 1.6;
      (v4SluiceRing.material as THREE.MeshBasicMaterial).color.setHex(verdictColorHex(f.v4Gate.verdict));
      (v4SonarCone.material as THREE.MeshBasicMaterial).opacity =
        f.controls.visibilityPct < 35 ? 0.62 : 0.22;
      v4SonarCone.rotation.x = t * 2.5;

      v5Group.position.set(f.positions.v5Unit.x, f.positions.v5Unit.y, f.positions.v5Unit.z);
      v5SluiceRing.rotation.z = t * 1.8;
      const v5Color = verdictColorHex(f.v5Sluice.verdict);
      (v5SluiceRing.material as THREE.MeshBasicMaterial).color.setHex(v5Color);
      (v5SoftHalo.material as THREE.MeshBasicMaterial).color.setHex(v5Color);
      (v5SoftHalo.material as THREE.MeshBasicMaterial).opacity =
        f.v5Sluice.verdict === 'PASS' ? 0.16 : 0.26;

      // Update 48 kHz Bystander Entrainment Wave & 18 Crowd Agents
      const waveScale = f.bystanderWaveRadiusM;
      entrainmentWave.scale.set(waveScale, waveScale, 1);
      (entrainmentWave.material as THREE.MeshBasicMaterial).opacity = Math.max(
        0.08,
        0.62 * (1 - waveScale / 11.2),
      );

      for (let i = 0; i < bystanderMeshes.length; i += 1) {
        const bState = f.bystanders[i];
        const bm = bystanderMeshes[i];
        if (!bState) continue;
        bm.position.set(bState.pos.x, 0.46, bState.pos.z);
        const mat = bm.material as THREE.MeshStandardMaterial;
        if (bState.calmCoherence > 0.6) {
          mat.color.setHex(0x10b981);
          mat.emissive.setHex(0x059669);
        } else if (bState.calmCoherence > 0.35) {
          mat.color.setHex(0x38bdf8);
          mat.emissive.setHex(0x0284c7);
        } else {
          mat.color.setHex(0xf59e0b);
          mat.emissive.setHex(0xd97706);
        }
      }

      // Update 8 Autonomous Metro Pods & Counterfactual Spoof Ghosts
      const showGhost = f.controls.showCounterfactualGhost;
      for (let i = 0; i < podMeshes.length; i += 1) {
        const p = f.transitPods[i];
        const pm = podMeshes[i];
        const gm = ghostPodMeshes[i];
        if (!p) continue;
        pm.position.set(p.pos.x, p.pos.y, p.pos.z);
        const pMat = pm.material as THREE.MeshStandardMaterial;
        pMat.color.setHex(p.haltedSafeByOdos ? 0xf59e0b : 0x0ea5e9);
        pMat.emissive.setHex(p.haltedSafeByOdos ? 0xb45309 : 0x0369a1);

        gm.visible = showGhost && p.haltedSafeByOdos;
        if (gm.visible) {
          gm.position.set(p.ghostCollisionPos.x, p.ghostCollisionPos.y, p.ghostCollisionPos.z);
          gm.rotation.y = Math.sin(t * 6 + i) * 0.45;
        }
      }

      // Counterfactual Ghost Robots (Without ODOS L3)
      ghostV5Mesh.visible = showGhost;
      ghostImpactRing.visible = showGhost;
      ghostV4Mesh.visible = showGhost && !f.v4Gate.admitted200Bar;
      if (showGhost) {
        ghostV5Mesh.position.set(f.positions.ghostV5.x, f.positions.ghostV5.y, f.positions.ghostV5.z);
        const pulseScale = 0.8 + Math.abs(Math.sin(t * 5.0)) * 0.9;
        ghostImpactRing.scale.set(pulseScale, pulseScale, 1);
        ghostV4Mesh.position.set(f.positions.ghostV4.x, f.positions.ghostV4.y, f.positions.ghostV4.z);
      }

      // Update Fiber Conduits & Traveling Light Pulses from Citadel Crown (0, 7.6, -11)
      const crown = new THREE.Vector3(0, 7.6, -11);
      const updateConduit = (
        line: THREE.Line,
        pulse: THREE.Mesh,
        dest: Vec3,
        verdict: 'PASS' | 'STANDBY_CLAMP' | 'L3_VETO',
        phaseOffset: number,
      ) => {
        const end = new THREE.Vector3(dest.x, dest.y + 1.2, dest.z);
        const mid = new THREE.Vector3((crown.x + end.x) * 0.5, 5.2, (crown.z + end.z) * 0.5);
        const curve = new THREE.QuadraticBezierCurve3(crown, mid, end);
        line.geometry.setFromPoints(curve.getPoints(24));
        (line.material as THREE.LineBasicMaterial).color.setHex(verdictColorHex(verdict));
        const u = ((t * 0.75 + phaseOffset) % 1 + 1) % 1;
        const pt = curve.getPoint(u);
        pulse.position.copy(pt);
        (pulse.material as THREE.MeshBasicMaterial).color.setHex(verdictColorHex(verdict));
      };

      updateConduit(fiberV3, pulseV3, f.positions.v3Unit, f.v3Gate.verdict, 0.0);
      updateConduit(fiberV4, pulseV4, f.positions.v4Unit, f.v4Gate.verdict, 0.33);
      updateConduit(fiberV5, pulseV5, f.positions.v5Unit, f.v5Sluice.verdict, 0.66);

      // Update Batch-128 MPC Future Horizon Fans
      updateFanLines(v4FanLines, f.v4MpcFan, f.controls.showMpcHorizonFan);
      updateFanLines(v5FanLines, f.v5MpcFan, f.controls.showMpcHorizonFan);

      renderer.render(scene, camera);

      // Project crisp HTML HUD tags every 3 animation frames for zero-jank DOM updates
      tagFrameTick += 1;
      if (tagFrameTick % 3 === 0 && container) {
        const cw = container.clientWidth;
        const ch = container.clientHeight;
        const project = (worldPos: THREE.Vector3) => {
          const p = worldPos.clone().project(camera);
          return {
            x: (p.x * 0.5 + 0.5) * cw,
            y: Math.max(76, Math.min(ch - 34, (-p.y * 0.5 + 0.5) * ch)),
            visible: p.z < 1 && p.x > -0.95 && p.x < 0.95 && p.y > -0.95 && p.y < 0.95,
          };
        };

        const dProj = project(new THREE.Vector3(0, 9.6, -11));
        const v3Proj = project(new THREE.Vector3(f.positions.v3Unit.x, f.positions.v3Unit.y + 2.2, f.positions.v3Unit.z));
        const v4Proj = project(new THREE.Vector3(f.positions.v4Unit.x, f.positions.v4Unit.y + 2.4, f.positions.v4Unit.z));
        const v5Proj = project(new THREE.Vector3(f.positions.v5Unit.x, f.positions.v5Unit.y + 2.4, f.positions.v5Unit.z));

        setTags([
          {
            id: 'dolphin',
            title: `DOLPHIN-V4.6 · ${f.dolphin.activeBank}`,
            sub: f.dolphin.epistemicPauseActive ? 'EPISTEMIC PAUSE SNAPSHOT' : `${f.dolphin.hbmTempC}°C LOCKSTEP DMR`,
            status: f.dolphin.activeBank === 'BANK_B' ? 'HANDOVER' : 'PASS',
            ...dProj,
          },
          {
            id: 'v3',
            title: 'V3 · Chip EC5 (130nm)',
            sub: f.v3Gate.verdict === 'PASS' ? `RCF ${f.v3Gate.rcf.toFixed(3)} · Green-Wave` : 'ODOS Q2.30 SPOOF VETO',
            status: f.v3Gate.verdict === 'PASS' ? 'PASS' : 'VETO',
            ...v3Proj,
          },
          {
            id: 'v4',
            title: 'V4 · 200-bar Blind-MPC',
            sub: f.v4Gate.admitted200Bar ? `48 kHz CNS · ${f.v4Gate.blindLocalizationErrorMm} mm` : 'L3 SEAL REJECTED',
            status: f.v4Gate.verdict === 'PASS' ? 'PASS' : 'VETO',
            ...v4Proj,
          },
          {
            id: 'v5',
            title: `V5 · Soft-Tissue (SS${f.controls.douglasSeaState})`,
            sub:
              f.v5Sluice.verdict === 'PASS'
                ? `0.0 N Spike · Tier-${f.v5Sluice.permittedTier} Active`
                : `1-CYCLE L3 VETO (${f.v5Sluice.faultMaskHex})`,
            status: f.v5Sluice.verdict === 'PASS' ? 'PASS' : 'VETO',
            ...v5Proj,
          },
        ]);
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, []);

  if (webglFailed) {
    return (
      <div className="h-[520px] rounded-2xl border border-cyan-400/30 bg-slate-950 flex flex-col items-center justify-center p-6 text-center space-y-3">
        <p className="font-mono text-xs text-cyan-300">4D DETERMINISTIC TELEMETRY FALLBACK (NO WEBGL CONTEXT)</p>
        <p className="text-sm text-slate-300 max-w-lg">
          DOLPHIN-V4.6: <strong>{frame.dolphin.activeBank}</strong> · V3: <strong>{frame.v3Gate.verdict}</strong> · V4:{' '}
          <strong>{frame.v4Gate.verdict}</strong> · V5: <strong>{frame.v5Sluice.verdict}</strong> ({frame.v5Sluice.faultMaskHex})
        </p>
      </div>
    );
  }

  return (
    <div className="relative h-[500px] md:h-[560px] w-full rounded-2xl overflow-hidden border border-cyan-400/30 bg-slate-950 shadow-2xl shadow-cyan-950/50 select-none">
      {/* Three.js WebGL Mount */}
      <div ref={containerRef} className="absolute inset-0 cursor-grab active:cursor-grabbing" />

      {/* Top-Left Live 4D Clock & Causal Status Overlay */}
      <div className="pointer-events-none absolute top-3 left-3 z-20 flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-semibold backdrop-blur-md ${
            isRewindActive
              ? 'border-amber-400/70 bg-amber-950/80 text-amber-200'
              : 'border-emerald-400/60 bg-slate-950/80 text-emerald-200'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              isRewindActive ? 'bg-amber-400' : 'bg-emerald-400 animate-pulse'
            }`}
          />
          {isRewindActive
            ? lang === 'de'
              ? '4D WORM-V3 REPLAY'
              : '4D WORM-V3 REPLAY'
            : '4D LIVE · 100 MHz L3'}
        </span>
        <span className="rounded-full border border-cyan-400/35 bg-slate-950/80 px-3 py-1 font-mono text-[11px] text-cyan-200 backdrop-blur-md">
          t = {frame.simTimeSec.toFixed(2)} s · RTL {frame.rtlCycleCount.toLocaleString()} cyc
        </span>
        {frame.controls.showCounterfactualGhost && (
          <span className="rounded-full border border-red-400/60 bg-red-950/80 px-3 py-1 font-mono text-[11px] text-red-200 backdrop-blur-md">
            {lang === 'de'
              ? `ROTER GHOST = OHNE ODOS (${frame.withoutOdos.patientImpactSpikeN} N Spike!)`
              : `RED GHOST = WITHOUT ODOS (${frame.withoutOdos.patientImpactSpikeN} N Spike!)`}
          </span>
        )}
      </div>

      {/* Projected Floating 3D Actor Telemetry Badges (clickable to focus camera!) */}
      {tags.map((tag) =>
        tag.visible ? (
          <button
            key={tag.id}
            type="button"
            onClick={() => onSelectActor(tag.id)}
            style={{
              left: `${tag.x}px`,
              top: `${tag.y}px`,
              transform: 'translate(-50%, -100%)',
            }}
            className={`absolute z-10 rounded-lg border px-2.5 py-1 text-left backdrop-blur-md transition-transform hover:scale-105 ${
              selectedActor === tag.id ? 'ring-2 ring-white/80 ' : ''
            }${
              tag.status === 'PASS'
                ? 'border-emerald-400/55 bg-slate-950/80 text-emerald-100'
                : tag.status === 'HANDOVER'
                  ? 'border-cyan-300/70 bg-cyan-950/85 text-cyan-100'
                  : 'border-red-400/75 bg-red-950/85 text-red-100'
            }`}
          >
            <div className="font-mono text-[10px] font-bold leading-tight whitespace-nowrap">{tag.title}</div>
            <div className="font-mono text-[9px] opacity-85 leading-tight whitespace-nowrap">{tag.sub}</div>
          </button>
        ) : null,
      )}

      {/* Bottom-Left Orbit Hint */}
      <div className="pointer-events-none absolute bottom-3 left-3 rounded-md border border-white/10 bg-slate-950/75 px-2.5 py-1 font-mono text-[10px] text-slate-300 backdrop-blur-md">
        {lang === 'de'
          ? '3D-Orbit: Ziehen zum Drehen · Mausrad zum Zoomen · Knoten anklicken für Fokus'
          : lang === 'zh'
            ? '3D 视角：拖拽旋转 · 滚轮缩放 · 点击节点聚焦'
            : '3D Orbit: Drag to rotate · Scroll to zoom · Click any node badge to focus'}
      </div>
    </div>
  );
}

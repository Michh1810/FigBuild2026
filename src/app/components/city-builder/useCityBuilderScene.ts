import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { BUILDING_FACTORIES, makePerson } from './threeHelpers';
import type { BuildingType, PersonConfig } from './types';

const GROUND_SIZE = 40;
const CELL = 4;
const ROAD_WIDTH = 4;
const BUILDING_SCALE = 2.16;

const snap = (v: number) => Math.round(v / CELL) * CELL;
const snapP = (v: number) => Math.round(v);
const cellKey = (x: number, z: number) => `${Math.round(x)},${Math.round(z)}`;
const personKey = (x: number, z: number) => `p:${Math.round(x)},${Math.round(z)}`;
const isOnRoad = (x: number, z: number) =>
  Math.abs(z) < ROAD_WIDTH / 2 || Math.abs(x) < ROAD_WIDTH / 2;

function makeGhost(group: THREE.Group): THREE.Group {
  group.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) {
      const mesh = c as THREE.Mesh;
      const mat = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.MeshLambertMaterial;
      mesh.material = mat.clone();
      (mesh.material as THREE.MeshLambertMaterial).transparent = true;
      (mesh.material as THREE.MeshLambertMaterial).opacity = 0.5;
      (mesh.material as THREE.MeshLambertMaterial).depthWrite = false;
    }
  });
  group.visible = false;
  return group;
}

function animateScale(object: THREE.Object3D, targetScale: number) {
  let t = 0;
  const grow = setInterval(() => {
    t = Math.min(t + 0.1, 1);
    object.scale.setScalar(targetScale * (1 - Math.pow(1 - t, 3)));
    if (t >= 1) clearInterval(grow);
  }, 16);
}

export function useCityBuilderScene() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [placeLabel, setPlaceLabel] = useState<string | null>(null);

  // Three.js object refs
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.OrthographicCamera | null>(null);
  const groundRef = useRef<THREE.Mesh | null>(null);
  const ghostRef = useRef<THREE.Group | null>(null);
  const animIdRef = useRef<number>(0);

  // Placement state refs (read by event handlers)
  const pendingTypeRef = useRef<BuildingType | null>(null);
  const pendingPersonRef = useRef<PersonConfig | null>(null);
  const occupiedRef = useRef<Set<string>>(new Set());
  const personOccupiedRef = useRef<Set<string>>(new Set());

  // Ref to latest setter to avoid stale closures in callbacks
  const setPlaceLabelRef = useRef(setPlaceLabel);
  setPlaceLabelRef.current = setPlaceLabel;

  const clearGhost = useCallback(() => {
    if (ghostRef.current && sceneRef.current) {
      sceneRef.current.remove(ghostRef.current);
      ghostRef.current = null;
    }
  }, []);

  const cancelPlacement = useCallback(() => {
    clearGhost();
    pendingTypeRef.current = null;
    pendingPersonRef.current = null;
    setPlaceLabelRef.current(null);
  }, [clearGhost]);

  const startPlacingBuilding = useCallback(
    (type: BuildingType) => {
      clearGhost();
      pendingTypeRef.current = type;
      pendingPersonRef.current = null;

      const ghost = makeGhost(BUILDING_FACTORIES[type]());
      ghost.scale.setScalar(BUILDING_SCALE);
      ghostRef.current = ghost;
      sceneRef.current?.add(ghost);

      const name = type.charAt(0).toUpperCase() + type.slice(1);
      setPlaceLabelRef.current(`Click the ground to place a ${name}  •  Esc to cancel`);
    },
    [clearGhost],
  );

  const startPlacingPerson = useCallback(
    (cfg: PersonConfig) => {
      clearGhost();
      pendingPersonRef.current = { ...cfg };
      pendingTypeRef.current = null;

      const ghost = makeGhost(makePerson({ ...cfg }));
      ghostRef.current = ghost;
      sceneRef.current?.add(ghost);

      setPlaceLabelRef.current('Click the ground to place a Person  •  Esc to cancel');
    },
    [clearGhost],
  );

  useEffect(() => {
    if (!mountRef.current) return;
    const mount = mountRef.current;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;
    mount.appendChild(renderer.domElement);

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#dce9f5');
    sceneRef.current = scene;

    // Camera
    const d = 22;
    let aspect = window.innerWidth / window.innerHeight;
    const camera = new THREE.OrthographicCamera(-d * aspect, d * aspect, d, -d, 0.1, 500);
    camera.position.set(30, 30, 30);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // Lights
    scene.add(new THREE.AmbientLight(0xffffff, 1.0));
    const sun = new THREE.DirectionalLight(0xfffaf0, 2.0);
    sun.position.set(25, 45, 15);
    sun.castShadow = true;
    sun.shadow.mapSize.width = sun.shadow.mapSize.height = 2048;
    sun.shadow.camera.left = -50;
    sun.shadow.camera.right = 50;
    sun.shadow.camera.top = 50;
    sun.shadow.camera.bottom = -50;
    sun.shadow.camera.near = 0.5;
    sun.shadow.camera.far = 250;
    sun.shadow.bias = -0.001;
    scene.add(sun);
    const fill = new THREE.DirectionalLight(0xcce8ff, 0.5);
    fill.position.set(-15, 10, -10);
    scene.add(fill);

    // Ground
    const ground = new THREE.Mesh(
      new THREE.BoxGeometry(GROUND_SIZE, 0.6, GROUND_SIZE),
      new THREE.MeshLambertMaterial({ color: '#7ec850' }),
    );
    ground.position.y = -0.3;
    ground.receiveShadow = true;
    scene.add(ground);
    groundRef.current = ground;

    const edge = new THREE.Mesh(
      new THREE.BoxGeometry(GROUND_SIZE + 0.5, 0.5, GROUND_SIZE + 0.5),
      new THREE.MeshLambertMaterial({ color: '#5fa832' }),
    );
    edge.position.set(0, -0.8, 0);
    scene.add(edge);

    const grid = new THREE.GridHelper(GROUND_SIZE, GROUND_SIZE / CELL, 0x000000, 0x000000);
    (grid.material as THREE.Material).opacity = 0.07;
    (grid.material as THREE.Material).transparent = true;
    grid.position.y = 0.02;
    scene.add(grid);

    // Roads
    const roadMat = new THREE.MeshLambertMaterial({ color: '#111118' });
    const roadEW = new THREE.Mesh(new THREE.BoxGeometry(GROUND_SIZE, 0.3, ROAD_WIDTH), roadMat);
    roadEW.position.set(0, 0.05, 0);
    roadEW.castShadow = true;
    roadEW.receiveShadow = true;
    scene.add(roadEW);

    const roadNS = new THREE.Mesh(new THREE.BoxGeometry(ROAD_WIDTH, 0.3, GROUND_SIZE), roadMat);
    roadNS.position.set(0, 0.09, 0);
    roadNS.castShadow = true;
    roadNS.receiveShadow = true;
    scene.add(roadNS);

    // Road dashes
    const dashMat = new THREE.MeshLambertMaterial({ color: '#ffffff' });
    const dLen = 1.8, dThk = 0.2, dH = 0.08, step = 3.5;
    const skipZone = ROAD_WIDTH / 2 + 1.5;
    for (let v = -(GROUND_SIZE / 2 - 1.5); v <= GROUND_SIZE / 2 - 1.5; v += step) {
      if (Math.abs(v) < skipZone) continue;
      const dew = new THREE.Mesh(new THREE.BoxGeometry(dLen, dH, dThk), dashMat);
      dew.position.set(v, 0.21, 0);
      scene.add(dew);
      const dns = new THREE.Mesh(new THREE.BoxGeometry(dThk, dH, dLen), dashMat);
      dns.position.set(0, 0.25, v);
      scene.add(dns);
    }

    // Pre-block road cells
    for (let v = -GROUND_SIZE / 2; v <= GROUND_SIZE / 2; v += CELL) {
      const sv = snap(v);
      occupiedRef.current.add(cellKey(sv, 0));
      occupiedRef.current.add(cellKey(0, sv));
    }

    // Raycaster
    const raycaster = new THREE.Raycaster();
    const mouseVec = new THREE.Vector2();

    const getGroundHit = (e: MouseEvent): THREE.Vector3 | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouseVec.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseVec.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouseVec, camera);
      const hits = raycaster.intersectObject(ground);
      return hits.length ? hits[0].point : null;
    };

    const handleMouseMove = (e: MouseEvent) => {
      const ghost = ghostRef.current;
      if (!ghost) return;
      const p = getGroundHit(e);
      if (p) {
        if (pendingPersonRef.current) {
          ghost.position.set(snapP(p.x), 0, snapP(p.z));
        } else {
          ghost.position.set(snap(p.x), 0, snap(p.z));
        }
        ghost.visible = true;
      } else {
        ghost.visible = false;
      }
    };

    const handleClick = (e: MouseEvent) => {
      const pType = pendingTypeRef.current;
      const pPerson = pendingPersonRef.current;
      if (!pType && !pPerson) return;
      const p = getGroundHit(e);
      if (!p) return;

      if (pPerson) {
        const sx = snapP(p.x), sz = snapP(p.z);
        const key = personKey(sx, sz);
        if (personOccupiedRef.current.has(key) || isOnRoad(sx, sz)) return;
        personOccupiedRef.current.add(key);

        if (ghostRef.current) { scene.remove(ghostRef.current); ghostRef.current = null; }
        const person = makePerson({ ...pPerson });
        person.position.set(sx, 0, sz);
        person.scale.setScalar(0);
        scene.add(person);

        const targetScale = { short: 0.78, medium: 1.0, tall: 1.28 }[pPerson.height] * 0.85;
        animateScale(person, targetScale);

        pendingPersonRef.current = null;
        setPlaceLabelRef.current(null);
        return;
      }

      if (pType) {
        const sx = snap(p.x), sz = snap(p.z);
        const key = cellKey(sx, sz);
        if (occupiedRef.current.has(key) || isOnRoad(sx, sz)) return;
        occupiedRef.current.add(key);

        if (ghostRef.current) { scene.remove(ghostRef.current); ghostRef.current = null; }
        const building = BUILDING_FACTORIES[pType]();
        building.position.set(sx, 0, sz);
        building.scale.setScalar(0);
        scene.add(building);

        animateScale(building, BUILDING_SCALE);

        pendingTypeRef.current = null;
        setPlaceLabelRef.current(null);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (ghostRef.current) { scene.remove(ghostRef.current); ghostRef.current = null; }
        pendingTypeRef.current = null;
        pendingPersonRef.current = null;
        setPlaceLabelRef.current(null);
      }
    };

    renderer.domElement.addEventListener('mousemove', handleMouseMove);
    renderer.domElement.addEventListener('click', handleClick);
    document.addEventListener('keydown', handleKeyDown);

    const handleResize = () => {
      aspect = window.innerWidth / window.innerHeight;
      camera.left = -d * aspect;
      camera.right = d * aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    const animate = () => {
      animIdRef.current = requestAnimationFrame(animate);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animIdRef.current);
      renderer.domElement.removeEventListener('mousemove', handleMouseMove);
      renderer.domElement.removeEventListener('click', handleClick);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
      renderer.dispose();
      occupiedRef.current.clear();
      personOccupiedRef.current.clear();
    };
  }, []);

  return {
    mountRef,
    placeLabel,
    startPlacingBuilding,
    startPlacingPerson,
    cancelPlacement,
  };
}

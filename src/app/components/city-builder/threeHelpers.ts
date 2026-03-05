import * as THREE from 'three';
import type { PersonConfig } from './types';

function lmat(color: string | number) {
  return new THREE.MeshLambertMaterial({ color });
}

function box(w: number, h: number, dep: number, color: string | number, posY: number): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, dep), lmat(color));
  m.castShadow = true;
  m.receiveShadow = true;
  m.position.y = posY;
  return m;
}

export function makeOffice(): THREE.Group {
  const g = new THREE.Group();
  g.add(box(3.2, 0.5, 3.2, '#5ba8c4', 0.25));
  g.add(box(2.6, 5.5, 2.6, '#69c4e0', 3.25));
  g.add(box(2.7, 0.25, 2.7, '#4a8fa8', 6.12));
  const ac = box(0.8, 0.4, 0.8, '#3d7a94', 6.45);
  ac.position.x = 0.5;
  g.add(ac);
  const winM = new THREE.MeshLambertMaterial({
    color: '#c8eaf5',
    emissive: new THREE.Color('#a8d8f0'),
    emissiveIntensity: 0.2,
  });
  for (let fl = 0; fl < 4; fl++) {
    for (const col of [-1, 1]) {
      const wf = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.7), winM);
      wf.position.set(col * 0.75, 1.3 + fl * 1.2, 1.31);
      g.add(wf);
      const wr = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.7), winM);
      wr.rotation.y = -Math.PI / 2;
      wr.position.set(1.31, 1.3 + fl * 1.2, col * 0.75);
      g.add(wr);
    }
  }
  return g;
}

export function makeSchool(): THREE.Group {
  const g = new THREE.Group();
  g.add(box(4.5, 2.8, 3.2, '#e8d5a0', 1.4));
  g.add(box(4.52, 0.35, 3.22, '#f0a030', 2.97));
  g.add(box(4.7, 0.2, 3.4, '#d4b870', 3.25));
  const ent = box(1.6, 2.8, 0.5, '#d4b870', 1.4);
  ent.position.z = 1.85;
  g.add(ent);
  const entRoof = box(1.7, 0.15, 0.6, '#c0a050', 2.88);
  entRoof.position.z = 1.85;
  g.add(entRoof);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.0), lmat('#8B6914'));
  door.position.set(0, 0.5, 2.11);
  g.add(door);
  const winM = new THREE.MeshLambertMaterial({
    color: '#d0eaff',
    emissive: new THREE.Color('#a0c8ee'),
    emissiveIntensity: 0.15,
  });
  for (let col = -1; col <= 1; col++) {
    for (let row = 0; row < 2; row++) {
      const w = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.75), winM);
      w.position.set(col * 1.35, 0.85 + row * 1.3, 1.62);
      g.add(w);
    }
  }
  const pole = box(0.08, 1.5, 0.08, '#aaaaaa', 4.0);
  pole.position.x = -1.8;
  g.add(pole);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.4), lmat('#e05050'));
  flag.position.set(-1.5, 4.6, 0);
  g.add(flag);
  return g;
}

export function makeHome(): THREE.Group {
  const g = new THREE.Group();
  g.add(box(3.0, 2.2, 2.8, '#f0ebe0', 1.1));
  const roofMesh = new THREE.Mesh(new THREE.CylinderGeometry(0, 2.35, 1.6, 4), lmat('#d94f3d'));
  roofMesh.position.y = 2.95;
  roofMesh.rotation.y = Math.PI / 4;
  roofMesh.castShadow = true;
  g.add(roofMesh);
  const chimney = box(0.35, 1.0, 0.35, '#b5543a', 3.5);
  chimney.position.x = 0.7;
  g.add(chimney);
  const chimneyTop = box(0.45, 0.1, 0.45, '#8a3a28', 4.05);
  chimneyTop.position.x = 0.7;
  g.add(chimneyTop);
  const doorFrame = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.05), lmat('#c49a6c'));
  doorFrame.position.set(0, 0.45, 1.405);
  g.add(doorFrame);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.9), lmat('#7a4f2e'));
  door.position.set(0, 0.45, 1.41);
  g.add(door);
  const winM = new THREE.MeshLambertMaterial({
    color: '#d0eaff',
    emissive: new THREE.Color('#a0c8ee'),
    emissiveIntensity: 0.2,
  });
  for (const x of [-0.85, 0.85]) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), winM);
    w.position.set(x, 1.2, 1.41);
    g.add(w);
    const sill = box(0.72, 0.08, 0.12, '#d4c9b0', 0.87);
    sill.position.set(x, 0.87, 1.46);
    g.add(sill);
  }
  const rw = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), winM);
  rw.rotation.y = -Math.PI / 2;
  rw.position.set(1.51, 1.2, 0);
  g.add(rw);
  g.add(box(3.2, 0.08, 3.0, '#7ec850', -0.02));
  return g;
}

export const BUILDING_FACTORIES = {
  office: makeOffice,
  school: makeSchool,
  home: makeHome,
} as const;

function smesh(geo: THREE.BufferGeometry, mat: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function addHair(g: THREE.Group, gender: string, style: number, mat: THREE.Material) {
  const place = (geo: THREE.BufferGeometry, x: number, y: number, z: number) => {
    const m = smesh(geo, mat);
    m.position.set(x, y, z);
    g.add(m);
  };

  if (gender === 'male') {
    if (style === 0) {
      place(new THREE.BoxGeometry(0.31, 0.07, 0.29), 0, 1.42, 0);
    } else if (style === 1) {
      place(new THREE.BoxGeometry(0.31, 0.07, 0.29), 0, 1.41, 0);
      for (const [x, z] of [[0, 0], [-0.08, -0.06], [0.08, -0.06], [-0.04, 0.07], [0.04, 0.07]]) {
        const spike = smesh(new THREE.ConeGeometry(0.042, 0.2, 4), mat);
        spike.position.set(x, 1.55, z);
        g.add(spike);
      }
    } else {
      place(new THREE.BoxGeometry(0.31, 0.1, 0.29), 0, 1.41, 0);
      place(new THREE.BoxGeometry(0.14, 0.12, 0.28), -0.16, 1.48, 0);
    }
  } else {
    if (style === 0) {
      place(new THREE.BoxGeometry(0.31, 0.1, 0.29), 0, 1.41, 0);
      place(new THREE.BoxGeometry(0.30, 0.56, 0.08), 0, 1.08, -0.16);
      for (const x of [-0.185, 0.185]) place(new THREE.BoxGeometry(0.07, 0.52, 0.08), x, 1.06, 0.04);
    } else if (style === 1) {
      place(new THREE.BoxGeometry(0.31, 0.1, 0.29), 0, 1.41, 0);
      const bun = smesh(new THREE.SphereGeometry(0.115, 7, 7), mat);
      bun.position.set(0, 1.57, -0.04);
      g.add(bun);
      for (const x of [-0.185, 0.185]) place(new THREE.BoxGeometry(0.07, 0.18, 0.08), x, 1.28, 0.04);
    } else {
      place(new THREE.BoxGeometry(0.31, 0.1, 0.29), 0, 1.41, 0);
      const tail = smesh(new THREE.CylinderGeometry(0.055, 0.025, 0.42, 5), mat);
      tail.rotation.x = 0.65;
      tail.position.set(0, 1.18, -0.21);
      g.add(tail);
      for (const x of [-0.185, 0.185]) place(new THREE.BoxGeometry(0.07, 0.22, 0.08), x, 1.28, 0.04);
    }
  }
}

export function makePerson(cfg: PersonConfig): THREE.Group {
  const g = new THREE.Group();
  const skinMat = lmat(cfg.skin);
  const hairMat = lmat('#3a2010');
  const shirtMat = lmat(cfg.gender === 'male' ? '#4a8fd4' : '#d46090');
  const pantsMat = lmat('#3a4a5c');
  const shoesMat = lmat('#1a1a1a');

  for (const x of [-0.1, 0.1]) {
    const shoe = smesh(new THREE.BoxGeometry(0.16, 0.1, 0.22), shoesMat);
    shoe.position.set(x, 0.05, 0.02);
    g.add(shoe);
  }
  for (const x of [-0.1, 0.1]) {
    const leg = smesh(new THREE.BoxGeometry(0.16, 0.45, 0.17), pantsMat);
    leg.position.set(x, 0.32, 0);
    g.add(leg);
  }
  const body = smesh(new THREE.BoxGeometry(0.42, 0.5, 0.26), shirtMat);
  body.position.y = 0.78;
  g.add(body);
  for (const x of [-0.28, 0.28]) {
    const arm = smesh(new THREE.BoxGeometry(0.14, 0.44, 0.14), skinMat);
    arm.position.set(x, 0.76, 0);
    g.add(arm);
  }
  const neck = smesh(new THREE.BoxGeometry(0.13, 0.1, 0.13), skinMat);
  neck.position.y = 1.06;
  g.add(neck);
  const head = smesh(new THREE.BoxGeometry(0.30, 0.30, 0.28), skinMat);
  head.position.y = 1.26;
  g.add(head);
  addHair(g, cfg.gender, cfg.hair, hairMat);

  const hScale = { short: 0.78, medium: 1.0, tall: 1.28 }[cfg.height] * 2.55;
  g.scale.setScalar(hScale);
  g.rotation.y = Math.random() * Math.PI * 2;
  return g;
}

// 3D skills keyboard with a cat peeking over it.
// A plain script (not a module) so it also works when index.html is opened straight from disk.
(async () => {
// [name, simple-icons slug ('' = text), short label, key colour, line]
const skills = [
  ['Python', 'python', 'Py', '#1f6fc4', 'Data pipelines, models and servers.'],
  ['C++', 'cplusplus', 'C++', '#14468c', 'What I teach, and compete with.'],
  ['JavaScript', 'javascript', 'JS', '#f07c0a', 'Runs in every browser, surprises in most.'],
  ['TypeScript', 'typescript', 'TS', '#0d86d8', 'JavaScript that reads the contract.'],
  ['SQL', '', 'SQL', '#e8a317', 'SELECT answers FROM data.'],
  ['Angular', 'angular', 'Ng', '#d80032', 'The front end of my MEAN apps.'],
  ['Node.js', 'nodedotjs', 'Node', '#1f8a2c', 'APIs with JWT and role-based access.'],
  ['FastAPI', 'fastapi', 'API', '#0b9c80', 'Serves the AstroVitals dashboard.'],
  ['MongoDB', 'mongodb', 'DB', '#12753a', 'Documents all the way down.'],
  ['Socket.IO', 'socketdotio', 'IO', '#2c2f38', 'Live kitchen screens for Qflip.'],
  ['Apache Spark', 'apachespark', 'Spark', '#e2561a', '2.83 million flows, no sweat.'],
  ['Power BI', '', 'BI', '#c99500', 'Turns tables into decisions.'],
  ['scikit-learn', 'scikitlearn', 'ML', '#e07b12', 'Churn and intrusion classifiers.'],
  ['Arduino', 'arduino', 'Ard', '#00929c', 'Robots, gateways and late nights.'],
  ['ESP32', 'espressif', 'ESP', '#c22f24', 'A wearable on a very small chip.'],
  ['Linux', 'linux', 'Lx', '#1c1e24', 'The terminal is home.'],
  ['Wireshark', 'wireshark', 'WS', '#1679c9', 'Every packet tells on someone.'],
  ['TCP/IP', '', 'TCP', '#0fa3a6', 'SYN, SYN-ACK, ACK. Manners first.'],
  ['Firewalls', '', 'FW', '#e0261b', 'Studied in IT training. Default deny.'],
  ['CVSS', '', 'CVSS', '#7b22c4', 'Scoring how bad the bad news is.']
];
const physical = '12345qwertasdfgzxcvb';
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const section = $('skills'), stage = $('stage');

let press3d = () => {};
function choose(i) {
  $('skill-name').textContent = skills[i][0];
  $('skill-line').textContent = skills[i][4];
  press3d(i);
}

const buttons = skills.map(([name], i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'btn';
  b.textContent = name;
  b.addEventListener('click', () => choose(i));
  b.addEventListener('focus', () => choose(i));
  $('keylist').append(b);
  return b;
});

let visible = false;
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: .15 }).observe(section);
addEventListener('keydown', e => {
  if (!visible || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea')) return;
  const i = physical.indexOf(e.key.toLowerCase());
  if (i > -1) choose(i);
});

try {
  const THREE = await import('three');
  const { RoundedBoxGeometry } = await import('three/addons/geometries/RoundedBoxGeometry.js');
  build(THREE, RoundedBoxGeometry);
} catch (error) {
  console.error('3D keyboard unavailable', error);
  section.classList.add('no3d');
}

function build(THREE, RoundedBoxGeometry) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.domElement.setAttribute('aria-hidden', 'true');
  stage.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 100);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x223044, 1.5));
  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(-4, 9, 5);
  const rim = new THREE.DirectionalLight(0x6f8cff, 1.1);
  rim.position.set(7, 3, -4);
  scene.add(sun, rim);

  const rig = new THREE.Group();
  rig.rotation.y = .48;
  scene.add(rig);
  const mat = (color, roughness = .45) => new THREE.MeshStandardMaterial({ color, roughness });
  const mesh = (geometry, material, x = 0, y = 0, z = 0, parent = rig) => {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };

  // ---- keyboard ----
  mesh(new RoundedBoxGeometry(5.85, .5, 4.75, 5, .22), mat(0x15161b, .6), 0, -.3, 0);

  // keycap: a rounded box pinched in towards the top
  const cap = new RoundedBoxGeometry(1, .66, 1, 6, .15);
  const pos = cap.attributes.position;
  for (let v = 0; v < pos.count; v++) {
    const k = 1 - .2 * (pos.getY(v) + .33) / .66;
    pos.setX(v, pos.getX(v) * k);
    pos.setZ(v, pos.getZ(v) * k);
  }
  cap.computeVertexNormals();

  function legend(slug, label) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const g = canvas.getContext('2d');
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    const text = () => {
      g.clearRect(0, 0, 256, 256);
      g.fillStyle = '#fff';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = `800 ${label.length > 3 ? 72 : 104}px system-ui, sans-serif`;
      g.fillText(label, 128, 134);
      texture.needsUpdate = true;
    };
    text();
    if (slug) {
      const icon = new Image(256, 256);
      icon.crossOrigin = 'anonymous';
      icon.onload = () => {
        g.clearRect(0, 0, 256, 256);
        g.drawImage(icon, 40, 40, 176, 176);
        texture.needsUpdate = true;
      };
      icon.src = `https://cdn.simpleicons.org/${slug}/white`;
    }
    return texture;
  }

  const face = new THREE.PlaneGeometry(.66, .66).rotateX(-Math.PI / 2);
  const keys = skills.map(([, slug, label, colour], i) => {
    const key = new THREE.Group();
    key.position.set((i % 5 - 2) * 1.1, .28, (Math.floor(i / 5) - 1.5) * 1.1);
    const body = mesh(cap, mat(colour, .35), 0, 0, 0, key);
    mesh(face, new THREE.MeshBasicMaterial({ map: legend(slug, label), transparent: true }), 0, .336, 0, key);
    body.userData.i = i;
    key.userData = { body, until: 0 };
    rig.add(key);
    return key;
  });

  // ---- the cat, peeking over the back edge ----
  const cat = new THREE.Group();
  cat.position.set(.3, .1, -3.3);
  rig.add(cat);
  const fur = mat(0xf7f5f2, .85), ink = mat(0x17171b, .6), pink = mat(0xf59bb0, .8);
  const ball = new THREE.SphereGeometry(1, 40, 28);
  const blob = (material, x, y, z, sx, sy, sz, parent) => {
    const m = mesh(ball, material, x, y, z, parent);
    m.scale.set(sx, sy, sz);
    return m;
  };
  blob(fur, 0, .1, -.35, 1.9, 1.25, .9, cat);            // body
  const head = new THREE.Group();
  head.position.set(0, 1.45, 0);
  cat.add(head);
  blob(fur, 0, 0, 0, 1.62, 1.12, 1, head);
  [-1, 1].forEach(side => {
    const ear = mesh(new THREE.ConeGeometry(.52, .85, 32), fur, side * 1.02, .95, 0, head);
    ear.rotation.z = -side * .45;
    const inner = mesh(new THREE.ConeGeometry(.27, .5, 24), pink, side * 1.02, .93, .27, head);
    inner.rotation.z = -side * .45;
    inner.scale.z = .5;
    blob(pink, side * 1.05, -.22, .76, .2, .11, .06, head);   // cheek
  });
  const eyes = [-1, 1].map(side => {
    const eye = blob(ink, side * .58, .08, .93, .11, .15, .07, head);
    blob(mat(0xffffff, .2), .3, .35, .9, .28, .24, .3, eye);  // glint
    return eye;
  });
  blob(pink, 0, -.1, 1, .09, .06, .05, head);                // nose
  const arc = new THREE.TorusGeometry(.13, .028, 10, 24, Math.PI);
  [-1, 1].forEach(side => { mesh(arc, ink, side * .13, -.24, .985, head).rotation.z = Math.PI; });
  [-1, 1].forEach(side => [-.09, .09].forEach(lift => {
    const whisker = mesh(new THREE.CylinderGeometry(.012, .012, .7, 8), ink, side * 1.45, -.12 + lift, .66, head);
    whisker.rotation.z = Math.PI / 2 + side * lift * 1.6;
    whisker.rotation.y = side * .5;
  }));
  const paws = [-1, 1].map(side => {
    const paw = new THREE.Group();
    paw.position.set(side * 1.25, .62, .72);
    cat.add(paw);
    blob(fur, 0, 0, 0, .46, .3, .55, paw);
    [-.17, 0, .17].forEach(x => blob(pink, x, .05, .5, .06, .06, .04, paw));
    paw.userData.until = 0;
    return paw;
  });

  // ---- pressing ----
  let selected = -1, hand = 0;
  press3d = i => {
    selected = i;
    keys[i].userData.until = performance.now() + 200;
    paws[hand ^= 1].userData.until = performance.now() + 200;
  };

  const ray = new THREE.Raycaster(), pointer = new THREE.Vector2(), look = { x: 0, y: 0 };
  let over = -1;
  const hit = e => {
    const box = renderer.domElement.getBoundingClientRect();
    pointer.set((e.clientX - box.left) / box.width * 2 - 1, -(e.clientY - box.top) / box.height * 2 + 1);
    ray.setFromCamera(pointer, camera);
    const found = ray.intersectObjects(keys.map(k => k.userData.body))[0];
    return found ? found.object.userData.i : -1;
  };
  renderer.domElement.addEventListener('pointermove', e => {
    const i = hit(e);
    look.x = pointer.x; look.y = pointer.y;
    if (i !== over && i > -1) choose(i);
    over = i;
  });
  renderer.domElement.addEventListener('pointerdown', e => {
    const i = hit(e);
    if (i > -1) choose(i);
  });
  renderer.domElement.addEventListener('pointerleave', () => { over = -1; look.x = look.y = 0; });

  // ---- sizing and drawing ----
  let turn = .48;
  const resize = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const tall = camera.aspect < 1.1;   // phones: straighten the board so keys are bigger, and sit it under the text
    turn = tall ? .28 : .48;
    rig.rotation.y = turn;
    const distance = tall ? 12.9 / camera.aspect : Math.max(15.5, 13.8 / camera.aspect);
    camera.position.set(0, distance * .66, distance * .75);
    camera.lookAt(0, tall ? 2.15 : .55, -.5);
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(stage);
  resize();

  renderer.setAnimationLoop(now => {
    if (!visible) return;
    const t = calm ? 0 : now / 1000;
    rig.position.y = Math.sin(t * 1.3) * .12;
    rig.rotation.y += (turn + look.x * .1 - rig.rotation.y) * .06;
    rig.rotation.x += (-look.y * .05 + Math.sin(t * .9) * .015 - rig.rotation.x) * .06;
    cat.rotation.y = -.22;
    head.rotation.z = Math.sin(t * 1.1) * .05;
    const blink = !calm && t % 3.4 < .12 ? .02 : .15;
    eyes.forEach(eye => { eye.scale.y = blink; });
    keys.forEach((key, i) => {
      const y = now < key.userData.until ? -.02 : i === selected ? .14 : .28;
      key.position.y += (y - key.position.y) * .35;
    });
    paws.forEach(paw => {
      const y = now < paw.userData.until ? .34 : .66;
      paw.position.y += (y - paw.position.y) * .4;
    });
    renderer.render(scene, camera);
  });
}
})();

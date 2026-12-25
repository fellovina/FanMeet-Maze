import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// Free the GPU memory of an avatar we no longer use.
export function disposeObject(obj) {
  obj.traverse((child) => {
    if (child.isMesh) {
      child.geometry.dispose();
      if (child.material.map) child.material.map.dispose();   // photo texture, if any
      child.material.dispose();
    }
  });
}

// Turn a photo into a round texture for the face patch.
function makeFaceTexture(img) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const c = canvas.getContext("2d");
  c.beginPath();
  c.arc(size / 2, size / 2, size / 2 - 2, 0, Math.PI * 2);
  c.clip();
  const s = Math.min(img.width, img.height);
  const sy = (img.height - s) * 0.25;               // faces sit in the upper part of portraits
  c.drawImage(img, (img.width - s) / 2, sy, s, s, 0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Average color of the middle of a portrait, used as the head's skin color.
export function averageSkin(img) {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    const c = canvas.getContext("2d");
    const s = Math.min(img.width, img.height);
    const sx = (img.width - s) / 2 + s * 0.35;
    const sy = (img.height - s) * 0.25 + s * 0.35;
    c.drawImage(img, sx, sy, s * 0.3, s * 0.3, 0, 0, 1, 1);   // squash the area into 1 pixel
    const [r, g, b] = c.getImageData(0, 0, 1, 1).data;
    return `rgb(${r}, ${g}, ${b})`;
  } catch (err) {
    return "#ffe0bd";
  }
}

// Assemble a little low-poly person from basic shapes.
// Feet are at y = 0, the person faces +z (towards the camera by default).
// faceImg (optional) = a photo shown as a round patch on the face.
export function buildAvatar(data, faceImg = null) {
  const g = new THREE.Group();
  const mat = (color) => new THREE.MeshStandardMaterial({ color });

  const skin = mat(data.skin);
  const hair = mat(data.hair);
  const outfit = mat(data.outfit);

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.3, 4, 12), outfit);
  body.position.y = 0.35;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 20, 16), skin);
  head.position.y = 0.88;
  g.add(body, head);

  // face: a photo patch if there is one, otherwise simple eyes + rosy cheeks
  if (faceImg) {
    const span = data.faceSpan || 1.6;                                 // size of the patch, in radians
    const start = Math.PI / 2 - span / 2;             // centered on the front of the head
    const patch = new THREE.Mesh(
      new THREE.SphereGeometry(0.193, 28, 20, start, span, start, span),
      new THREE.MeshBasicMaterial({ map: makeFaceTexture(faceImg), transparent: true })
    );
    patch.position.y = 0.88;
    g.add(patch);
  } else {
    const eyeMat = mat("#2b1b2b");
    const cheekMat = new THREE.MeshStandardMaterial({
      color: "#ff8fab",
      transparent: true,
      opacity: 0.55,
    });
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), eyeMat);
      eye.position.set(side * 0.07, 0.89, 0.168);
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), cheekMat);
      cheek.scale.set(1, 0.7, 0.4);
      cheek.position.set(side * 0.12, 0.85, 0.145);
      g.add(eye, cheek);
    }
  }

  // hair
  if (data.hairStyle !== "bald") {
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.205, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.47),
      hair
    );
    cap.position.y = 0.88;
    cap.rotation.x = -0.25;                      // tilt back so the forehead shows
    g.add(cap);

    if (data.hairStyle === "long") {
      const back = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.22, 4, 10), hair);
      back.scale.set(1.1, 1, 0.6);
      back.position.set(0, 0.74, -0.13);
      g.add(back);
    } else if (data.hairStyle === "bun") {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), hair);
      bun.position.set(0, 1.1, -0.04);
      g.add(bun);
    } else if (data.hairStyle === "twin") {
      for (const side of [-1, 1]) {
        const tail = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), hair);
        tail.scale.set(1, 1.5, 1);
        tail.position.set(side * 0.22, 0.78, -0.02);
        g.add(tail);
      }
    }
  }

  // accessory
  if (data.accessory === "ribbon") {
    const pink = mat("#ff4d8d");
    const bow = new THREE.Group();
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), pink);
    for (const side of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), pink);
      wing.scale.set(1.2, 0.8, 0.5);
      wing.position.x = side * 0.07;
      bow.add(wing);
    }
    bow.add(knot);
    bow.position.set(0.1, 1.04, 0.1);
    bow.rotation.set(0.3, 0, -0.4);
    g.add(bow);
  } else if (data.accessory === "crown") {
    const gold = mat("#fbbf24");
    const crown = new THREE.Group();
    crown.add(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.06, 16), gold));
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 6), gold);
      spike.position.set(Math.cos(angle) * 0.12, 0.07, Math.sin(angle) * 0.12);
      crown.add(spike);
    }
    crown.position.y = 1.08;
    g.add(crown);
  } else if (data.accessory === "glasses") {
    const frame = mat("#1f2937");
    for (const side of [-1, 1]) {
      const lens = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.008, 8, 20), frame);
      lens.position.set(side * 0.07, 0.89, 0.183);
      g.add(lens);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.008, 0.008), frame);
    bridge.position.set(0, 0.895, 0.185);
    g.add(bridge);
  } else if (data.accessory === "cap") {
    const capMat = mat(data.outfit);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.46),
      capMat
    );
    dome.position.y = 0.9;
    dome.rotation.x = -0.15;
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.14), capMat);
    brim.position.set(0, 0.96, 0.27);
    brim.rotation.x = 0.1;
    g.add(dome, brim);
  }

  // optional prop: a glowing lightstick held at the side
  if (data.prop === "lightstick") {
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), skin);
    hand.position.set(0.27, 0.5, 0.08);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.3, 8), mat("#e5e7eb"));
    stick.position.set(0.27, 0.62, 0.08);
    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 14, 10),
      new THREE.MeshBasicMaterial({ color: "#ff4d8d" })
    );
    glow.position.set(0.27, 0.82, 0.08);
    g.add(hand, stick, glow);
  }

  return g;
}

// A small spinning preview for the avatar creator screen.
export function createAvatarPreview(container) {
  const size = 320;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(size, size);
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
  camera.position.set(0, 0.95, 2.4);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0.55, 0);
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 3;
  controls.update();

  scene.add(new THREE.AmbientLight(0xffffff, 1.0));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(3, 5, 4);
  scene.add(sun);

  let current = null;
  function update(data, faceImg = null) {
    if (current) {
      scene.remove(current);
      disposeObject(current);
    }
    current = buildAvatar(data, faceImg);
    scene.add(current);
  }

  function loop() {
    requestAnimationFrame(loop);
    if (container.clientWidth === 0) return;      // screen is hidden: skip drawing
    controls.update();
    renderer.render(scene, camera);
  }
  loop();

  return { update };
}
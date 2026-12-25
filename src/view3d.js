import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { ROWS, COLS, start, goal } from "./grid.js";
import { buildAvatar, disposeObject } from "./avatar3d.js";
import { idolLook } from "./idolLook.js";

const COLOR = {
  empty: "#fafafa",
  wall: "#8e6bb0",
  crowd: "#ffe0b2",
  start: "#4caf50",
  goalBackground: "#fce4ec",
  trail: "#f8bbd0",
  rivalTrail: "#bbdefb",
  hint: "#fbc02d",
};

// One shared material per color, so 900 tiles do not create 900 materials.
const materials = new Map();
function tileMaterial(color) {
  if (!materials.has(color)) {
    materials.set(color, new THREE.MeshStandardMaterial({ color }));
  }
  return materials.get(color);
}

// Shared shapes (geometry) reused by every tile / wall / crowd member.
const tileGeo = new THREE.BoxGeometry(0.96, 0.2, 0.96);
const wallGeo = new THREE.BoxGeometry(0.96, 0.6, 0.96);
const crowdGeo = new THREE.CapsuleGeometry(0.09, 0.18, 4, 8);
const hintGeo = new THREE.SphereGeometry(0.14, 12, 8);
const IDOL_SCALE = 1.5;                              // the idol is bigger than the other characters
const IDOL_HEAD_Y = 0.08 + 0.88 * IDOL_SCALE;        // where the idol's face is
const BANNER_SIZE = 2.4;                             // big photo poster behind the idol (0 = none)
const BANNER_Y = 1.6;                                // height of the poster's center
const crowdMats = ["#f472b6", "#60a5fa", "#fbbf24"].map(
  (color) => new THREE.MeshStandardMaterial({ color })
);

// Draw the idol's photo onto a 2D canvas, then use it as a texture.
function makeArtistTexture(artist) {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const g = canvas.getContext("2d");

  if (artist.hasil) {
    g.drawImage(artist.hasil, 0, 0, size, size);       // decorated PNG as-is
  } else if (artist.img) {
    const img = artist.img;
    const s = Math.min(img.width, img.height);
    const sy = (img.height - s) * 0.25;                // faces sit in the upper part of portraits
    g.beginPath();
    g.arc(size / 2, size / 2, size / 2 - 8, 0, Math.PI * 2);
    g.clip();
    g.drawImage(img, (img.width - s) / 2, sy, s, s, 0, 0, size, size);
  } else {
    g.font = "380px serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(artist.emoji, size / 2, size / 2 + 16);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Everything that draws the board in 3D lives here.
// Same idea as view2d.js: it only READS data (grid, artist, game).
export function createView3D(container) {
  // ----- the "theatre": renderer, scene, camera, lights -----
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(600, 600);
  container.appendChild(renderer.domElement);

  const banner = document.createElement("div");      // 3-2-1-GO! overlay
  banner.className = "banner3d";
  banner.hidden = true;
  container.appendChild(banner);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#fdf2f8");
  scene.fog = new THREE.Fog("#fdf2f8", 40, 100);

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 300);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI / 2.1;            // cannot go under the floor

  scene.add(new THREE.AmbientLight(0xffffff, 1.0));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(10, 20, 8);
  scene.add(sun);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(400, 400),
    new THREE.MeshStandardMaterial({ color: "#fbcfe8" })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.21;
  scene.add(ground);

  // ----- things that are rebuilt on every render() -----
  const world = new THREE.Group();
  scene.add(world);
  let tiles = [];       // tiles[r][c] = the floor mesh of that cell
  let standee = null;   // the idol character (on a podium) at the goal
  let celebrating = false;

  // ----- things that stay (so they can walk smoothly) -----
  // The rival is a simple capsule person.
  function makeRival() {
    const token = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.2, 0.3, 4, 12),
      new THREE.MeshStandardMaterial({ color: "#60a5fa" })
    );
    body.position.y = 0.35;
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.19, 16, 12),
      new THREE.MeshStandardMaterial({ color: "#ffe0bd" })
    );
    head.position.y = 0.88;
    token.add(body, head);
    token.scale.setScalar(0.8);
    token.visible = false;
    scene.add(token);
    return token;
  }

  // The player is an empty holder; setAvatar() puts the avatar inside it.
  const player = new THREE.Group();
  player.scale.setScalar(0.8);
  player.visible = false;
  scene.add(player);
  let playerLook = null;

  function setAvatar(data) {
    if (playerLook) {
      player.remove(playerLook);
      disposeObject(playerLook);
    }
    playerLook = buildAvatar(data);
    player.add(playerLook);
  }

  const rival = makeRival();
  const playerTarget = new THREE.Vector3();
  const rivalTarget = new THREE.Vector3();

  function cellPos(r, c) {
    return new THREE.Vector3(c - COLS / 2 + 0.5, 0, r - ROWS / 2 + 0.5);
  }

  function placeToken(token, target, pos, offset) {
    const p = cellPos(pos[0], pos[1]);
    const atGoal = pos[0] === goal[0] && pos[1] === goal[1];
    target.set(p.x + (atGoal ? offset : 0), 0, p.z + (atGoal ? offset : 0));
    if (!token.visible) {          // first appearance: no sliding from nowhere
      token.position.copy(target);
      token.visible = true;
    }
  }

  function isStartOrGoal(r, c) {
    return (r === start[0] && c === start[1]) || (r === goal[0] && c === goal[1]);
  }

  function setTile(r, c, color) {
    if (tiles[r] && tiles[r][c]) tiles[r][c].material = tileMaterial(color);
  }

  function addCrowd(x, z) {
    const offsets = [[-0.2, -0.1], [0.2, -0.1], [0, 0.2]];
    offsets.forEach(([dx, dz], i) => {
      const person = new THREE.Mesh(crowdGeo, crowdMats[i]);
      person.position.set(x + dx, 0.18, z + dz);
      world.add(person);
    });
  }

  // The goal: the idol as a little character on a golden podium.
  function addIdol(artist) {
    const p = cellPos(goal[0], goal[1]);
    const faceImg = artist.hasil || artist.img || null;       // the decorated photo wins
    const character = buildAvatar(idolLook(artist), faceImg);
    character.scale.setScalar(IDOL_SCALE);
    character.position.y = 0.08;

    const podium = new THREE.Mesh(
        new THREE.CylinderGeometry(0.3, 0.34, 0.08, 24),
        new THREE.MeshStandardMaterial({ color: "#fbbf24" })

    );
    podium.position.y = 0.04;

    standee = new THREE.Group();
    standee.add(podium, character);
    standee.position.set(p.x, 0, p.z);
    standee.userData.character = character;

    const posterOn = !(artist.look && artist.look.poster === false);
    if (BANNER_SIZE > 0 && posterOn) {                                    // big photo poster behind the idol
      const portrait = new THREE.Mesh(
        new THREE.PlaneGeometry(BANNER_SIZE, BANNER_SIZE),
        new THREE.MeshBasicMaterial({
          map: makeArtistTexture(artist),
          transparent: true,
          side: THREE.DoubleSide,
        })
      );
      portrait.position.set(0, BANNER_Y, -0.5);
      standee.add(portrait);
    }
    standee.userData.dispose = () => disposeObject(standee);
    world.add(standee);
  }

  function clearWorld() {
    if (standee) standee.userData.dispose();
    standee = null;
    world.clear();
    tiles = [];
  }

  let lastSize = 0;
  function frameCamera() {
    lastSize = ROWS;
    camera.position.set(0, ROWS * 1.4, ROWS * 1.2);   // high and far enough to fit the board
    controls.target.set(0, 0, 0);
    controls.update();
    scene.fog.near = ROWS * 3;                        // fog starts behind the board
    scene.fog.far = ROWS * 7;
  }

  // Rebuild the whole board. `game` is optional (null = visualizer mode).
  function render(grid, artist, game = null) {
    banner.hidden = true;
    if (ROWS !== lastSize) frameCamera();
    clearWorld();

    for (let r = 0; r < ROWS; r++) {
      const row = [];
      for (let c = 0; c < COLS; c++) {
        const value = grid[r][c];
        const x = c - COLS / 2 + 0.5;
        const z = r - ROWS / 2 + 0.5;

        const color = value === 1 ? COLOR.wall : value === 2 ? COLOR.crowd : COLOR.empty;
        const tile = new THREE.Mesh(tileGeo, tileMaterial(color));
        tile.position.set(x, -0.1, z);
        world.add(tile);
        row.push(tile);

        if (value === 1) {
          const wall = new THREE.Mesh(wallGeo, tileMaterial(COLOR.wall));
          wall.position.set(x, 0.3, z);
          world.add(wall);
        } else if (value === 2) {
          addCrowd(x, z);
        }
      }
      tiles.push(row);
    }

    setTile(start[0], start[1], COLOR.start);
    setTile(goal[0], goal[1], COLOR.goalBackground);
    addIdol(artist);

    celebrating = false;
    if (game) {
      if (game.rival) {
        for (const [r, c] of game.rival.trail) {
          if (!isStartOrGoal(r, c)) setTile(r, c, COLOR.rivalTrail);
        }
      }
      for (const [r, c] of game.trail) {
        if (!isStartOrGoal(r, c)) setTile(r, c, COLOR.trail);
      }
      if (game.hintPath) {
        for (const [r, c] of game.hintPath) {
          const dot = new THREE.Mesh(hintGeo, tileMaterial(COLOR.hint));
          const p = cellPos(r, c);
          dot.position.set(p.x, 0.15, p.z);
          world.add(dot);
        }
      }
      
      placeToken(player, playerTarget, game.pos, 0.33);
      if (game.rival) placeToken(rival, rivalTarget, game.rival.pos, -0.33);
      else rival.visible = false;
      celebrating = game.finished && game.winner === "player";
    } else {
      placeToken(player, playerTarget, start, 0.33);   // your avatar waits at the start
      rival.visible = false;
      celebrating = false;
    }
  }

  // The search animation paints one cell at a time (same name as view2d).
  function markCell(grid, r, c, color) {
    setTile(r, c, color);
  }

  function drawBanner(text) {
    banner.textContent = text;
    banner.hidden = false;
  }

  // ----- animation loop: runs only while the 3D view is on screen -----
  let active = false;
  function loop() {
    requestAnimationFrame(loop);
    if (!active || container.clientWidth === 0) return;

    for (const [token, target] of [[player, playerTarget], [rival, rivalTarget]]) {
      if (!token.visible) continue;

      const dx = target.x - token.position.x;
      const dz = target.z - token.position.z;
      const moving = Math.hypot(dx, dz) > 0.03;

      token.position.x += dx * 0.25;
      token.position.z += dz * 0.25;
      if (token === player && celebrating) {
        token.position.y = Math.abs(Math.sin(performance.now() / 150)) * 0.45;   // victory hops
      } else {
        token.position.y = moving ? Math.abs(Math.sin(performance.now() / 60)) * 0.15 : 0;
      }

      // turn to face the walking direction (or back to the camera when idle)
      const heading = moving ? Math.atan2(dx, dz) : 0;
      let diff = heading - token.rotation.y;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));      // shortest way around
      token.rotation.y += diff * 0.25;
    }

    if (standee) {          // the idol faces the camera and dances a little
      standee.rotation.y = Math.atan2(
        camera.position.x - standee.position.x,
        camera.position.z - standee.position.z
      );
      const t = performance.now();
      const character = standee.userData.character;
      character.position.y = 0.08 + Math.abs(Math.sin(t / 280)) * 0.06;   // little hops
      character.rotation.z = Math.sin(t / 400) * 0.06;                    // gentle sway
    }

    controls.update();
    renderer.render(scene, camera);
  }
  loop();

    // ----- camera shots: fly close to the idol (t = 1) and back (t = 0) -----
  const focus = {
    active: false,
    savedPos: new THREE.Vector3(),
    savedTarget: new THREE.Vector3(),
  };

  function setFocus(t, mode = "face") {
    if (t <= 0) {
      if (focus.active) {                     // return to exactly where the camera was
        camera.position.copy(focus.savedPos);
        controls.target.copy(focus.savedTarget);
        controls.enabled = true;
        controls.update();
        focus.active = false;
      }
      return;
    }
    if (!focus.active) {
      focus.active = true;
      focus.savedPos.copy(camera.position);
      focus.savedTarget.copy(controls.target);
      controls.enabled = false;               // no mouse orbiting during the shot
    }

    const gp = cellPos(goal[0], goal[1]);
    const party = mode === "party";
    const aim = new THREE.Vector3(gp.x, party ? 0.6 : IDOL_HEAD_Y, gp.z);
    // approach from the side the camera was on, so we see the idol's front
    const away = new THREE.Vector3(focus.savedPos.x - gp.x, 0, focus.savedPos.z - gp.z).normalize();
    const dist = party ? 3 : 1.5;
    const close = new THREE.Vector3(
      gp.x + away.x * dist,
      party ? 1.2 : IDOL_HEAD_Y + 0.1,
      gp.z + away.z * dist
    );
    camera.position.lerpVectors(focus.savedPos, close, t);
    controls.target.lerpVectors(focus.savedTarget, aim, t);
    controls.update();
  }

  return {
    render,
    markCell,
    drawBanner,
    setAvatar,
    setFocus,
    getCellFromEvent: () => null,      // painting is 2D-only for now
    setActive(on) { active = on; },
  };
}
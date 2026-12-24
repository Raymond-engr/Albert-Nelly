"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
// three@0.128 on purpose: the same version and lighting as the Stage (StageGL), so these objects look like the rest of the 3D.
import * as THREE from "three-r128";
import { useMotionMode } from "@/hooks/useMotionMode";
import { loadGLTFLoader, type GLTFLoaderLike } from "@/lib/gltf";
import { forcedMotionMode, reportFps } from "@/lib/motion";
import { isDarkTheme } from "@/lib/theme";
import type { SceneId } from "@/types/scene";
import { glbUrl } from "./scenes";
import { buildEasel } from "./serviceArt";

/** One piece of an object. Its place in the finished object is `home`; `from` is where it starts when the object is scattered. */
type Piece = { m: THREE.Mesh; mat: THREE.MeshStandardMaterial; home: THREE.Vector3; from: THREE.Vector3; spin: THREE.Vector3; delay: number };
type Item = { holder: THREE.Group; pieces: Piece[]; reach: number; lite: boolean; e: number; hv: number; wire: boolean };

const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// How the objects join and scatter as a card crosses the screen (used by `joined` and `kept` in the frame loop).
const NAV_H = 64; // the fixed top bar, Nav.module.css
// Rising: the card's distance from the middle of the screen (0 = middle, 1 = screen edge) where the object is fully
// assembled (IN_FROM) and fully scattered (IN_TO). A wider gap is a slower fly-in.
const IN_FROM = 0.15, IN_TO = 1.08;
// Leaving: the same, in screen heights, measured from where the card's top edge meets the Nav (negative = already under it).
const OUT_FROM = -0.26, OUT_TO = 0.21;

/** Small seeded random generator, so an object scatters the same way every time (and after a mode change). */
const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const FOV = 35, DIST = 9; // same camera as the Stage
const PAD_X = 40, PAD_Y = 80; // the canvas reaches this far past the row, so scattered pieces are not cut off at the card edge
const FILL = 0.94; // how much of its art box an assembled object fills
const REACH = 1.1; // how far pieces start from home, in object sizes

/**
 * The 3D of the What we do row. One canvas lies over the row; each card has an art box ([data-svc-art]) and the object for
 * that card is drawn on it. Every object is made of pieces. As a card's centre moves toward the middle of the screen its
 * pieces fly in and join, and as it moves away they scatter again, so the motion follows the scroll in both directions.
 *
 * Full: pixel ratio up to 2, idle float, pointer tilt, the full models. Light and Still: the Light models, pixel ratio 1, 30 fps,
 * no float or tilt, and a frame is drawn only while something moves. The assemble and scatter is the same in all three.
 * Reduced motion (the visitor's own setting) shows every object assembled and still.
 */
export default function ServicesGL({ row, ids, lit, onReady }: { row: RefObject<HTMLElement | null>; ids: SceneId[]; lit: RefObject<number>; onReady: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const engine = useMotionMode();
  const [weak] = useState(() => (navigator.hardwareConcurrency || 8) <= 4); // 4 cores or fewer top out at Light, as in the Stage
  const mode = !forcedMotionMode() && weak && engine === "full" ? "light" : engine;
  const full = mode === "full";
  const fullRef = useRef(full);
  const liteRef = useRef(!full);
  const hooks = useRef<{ resync: () => void; resize: () => void; dirty: () => void } | null>(null);
  const idsKey = ids.join(",");

  useEffect(() => {
    const canvas = ref.current, rowEl = row.current;
    if (!canvas || !rowEl) return;
    const list = idsKey.split(",") as SceneId[];
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: matchMedia("(pointer: fine)").matches });
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50);
    cam.position.z = DIST;
    const sun = new THREE.DirectionalLight(0xffffff, 0.8);
    sun.position.set(2, 3, 5);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xbfe8d3, 0.95), sun);

    const items: (Item | undefined)[] = [];
    let dead = false, raf = 0, epoch = 0, ready = false, inView = false, dirty = true, last = 0, lastDraw = 0;
    let cw = 1, ch = 1, upp = 0.01, loader: GLTFLoaderLike | null = null;
    let px = 0, py = 0, tx = 0, ty = 0, fl = 0, dark = isDarkTheme();
    let fa = 0, fn = 0, warm = 1; // frame-rate window for the adaptive engine
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");

    const drop = (it: Item) => {
      scene.remove(it.holder);
      it.pieces.forEach((p) => { p.m.geometry.dispose(); p.mat.dispose(); });
    };

    /** Turn a loaded or built group into an item: each top-level child is a piece, pivoting on its own centre. */
    const prepare = (root: THREE.Group, id: SceneId, seed: number, lite: boolean): Item => {
      const rand = rng(seed);
      const pieces: Piece[] = [];
      root.children.forEach((child) => {
        const m = child as THREE.Mesh;
        if (!m.isMesh) return;
        const g = m.geometry as THREE.BufferGeometry;
        g.computeBoundingBox();
        const c = g.boundingBox!.getCenter(new THREE.Vector3());
        g.translate(-c.x, -c.y, -c.z);
        m.position.add(c);
        const mat = (m.material as THREE.MeshStandardMaterial).clone();
        mat.transparent = true;
        mat.flatShading = true;
        mat.side = THREE.DoubleSide;
        if (id === "wire") mat.emissive.set(0xe9f8f0); // lines turn pale on a dark theme (intensity is set per frame)
        mat.needsUpdate = true;
        m.material = mat;
        pieces.push({
          m, mat, home: m.position.clone(),
          from: new THREE.Vector3((rand() - 0.5) * 2 * REACH, (rand() - 0.5) * 1.7 * REACH, 0.3 + rand() * 1.4),
          spin: new THREE.Vector3((rand() - 0.5) * 3.2, (rand() - 0.5) * 3.2, (rand() - 0.5) * 2.4),
          delay: rand() * 0.45,
        });
      });
      // Fit: the object is centred and scaled so its longest side is 1 unit. The holder is then sized to the card's art box.
      root.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(root);
      const size = box.getSize(new THREE.Vector3()), centre = box.getCenter(new THREE.Vector3());
      const reach = Math.max(size.x, size.y, 0.001);
      pieces.forEach((p) => p.from.multiplyScalar(reach));
      root.position.copy(centre).negate();
      const wrap = new THREE.Group();
      wrap.scale.setScalar(1 / reach);
      wrap.add(root);
      const holder = new THREE.Group();
      holder.add(wrap);
      return { holder, pieces, reach, lite, e: 0, hv: 0, wire: id === "wire" };
    };

    const sync = async () => {
      const mine = ++epoch;
      try {
        loader ??= new (await loadGLTFLoader())();
      } catch { return; }
      const ld = loader;
      for (let i = 0; i < list.length; i++) {
        if (dead || mine !== epoch) return;
        const lt = liteRef.current, id = list[i], have = items[i];
        if (have && have.lite === lt) continue;
        try {
          const root = id === "cv" ? buildEasel(lt) : (await new Promise<{ scene: THREE.Group }>((res, rej) => ld.load(glbUrl(id, lt), res, undefined, rej))).scene;
          if (dead || mine !== epoch) { root.traverse((o) => (o as THREE.Mesh).geometry?.dispose()); return; }
          const it = prepare(root, id, 7919 * (i + 1), lt);
          if (have) { it.e = have.e; it.hv = have.hv; drop(have); }
          scene.add(it.holder);
          items[i] = it;
          dirty = true;
          if (!ready) { ready = true; onReady(); }
        } catch {
          /* a missing file leaves that card with its flat icon (or with the set it already had) */
        }
        await new Promise((r) => setTimeout(r, 100));
      }
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      cw = Math.max(1, r.width);
      ch = Math.max(1, r.height);
      const pr = Math.min(fullRef.current ? Math.min(devicePixelRatio || 1, 2) : 1, 4096 / Math.max(cw, ch)); // stay inside the GPU's texture size on tall phone rows
      renderer.setPixelRatio(pr);
      renderer.setSize(cw, ch, false);
      cam.aspect = cw / ch;
      cam.updateProjectionMatrix();
      upp = (2 * DIST * Math.tan((FOV / 2) * (Math.PI / 180))) / ch; // world units per CSS pixel on the z = 0 plane
      dirty = true;
    };

    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; } };
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (fine) addEventListener("pointermove", move);

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      if (!inView || document.hidden) { fa = 0; fn = 0; last = 0; return; }
      const fullNow = fullRef.current;
      if (!fullNow && t - lastDraw < 30) return; // Light and Still: 30 fps at most
      lastDraw = t;
      const dt = last ? Math.min(0.1, (t - last) / 1000) : 0.016;
      last = t;

      const still = reduced.matches; // the visitor asked for no motion: everything stays assembled
      const crect = canvas.getBoundingClientRect();
      const arts = [...rowEl.querySelectorAll<HTMLElement>("[data-svc-art]")];
      const rects = arts.map((a) => a.getBoundingClientRect());
      const vh = innerHeight;
      const k = 1 - Math.exp(-dt * 8);
      let moving = false;

      const isDark = isDarkTheme();
      if (isDark !== dark) { dark = isDark; dirty = true; }
      const flGoal = fullNow && !still ? 1 : 0;
      fl += (flGoal - fl) * (1 - Math.exp(-dt * 3));
      if (Math.abs(flGoal - fl) > 0.002) moving = true; else fl = flGoal;
      const pxGoal = fullNow && !still ? tx : 0, pyGoal = fullNow && !still ? ty : 0;
      px += (pxGoal - px) * 0.08;
      py += (pyGoal - py) * 0.08;
      if (Math.abs(pxGoal - px) + Math.abs(pyGoal - py) > 0.001) moving = true;

      items.forEach((it, i) => {
        const r = rects[i];
        if (!it || !r) return;
        // How joined together this card's object should be, from 0 (scattered) to 1 (assembled). Cards later in the same row lag
        // a little, so the row joins left to right as it rises and scatters right to left as it leaves.
        const cy = r.top + r.height / 2;
        const col = rects.filter((o, j) => j < i && Math.abs(o.top + o.height / 2 - cy) < 20).length;
        const mid = vh * 0.5;
        // Rising into view: starts with the card's middle about 93% of the way down the screen and has landed at about 78%, so
        // the fly-in takes about 15% of the screen height of scrolling (before: about 9%). Widen the gap to slow it down.
        const joined = cy >= mid ? 1 - smooth(IN_FROM, IN_TO, (cy - mid) / mid + col * 0.05) : 1;
        // Leaving: measured from the moment the card's top edge reaches the Nav, so the scatter starts as the card begins to
        // slide under it (before it only started once the card was already hidden) and is mostly done when it is half hidden.
        const kept = smooth(OUT_FROM, OUT_TO, (cy - (NAV_H + r.height / 2)) / vh - col * 0.025);
        const goal = still ? 1 : Math.min(joined, kept);
        it.e = still ? 1 : it.e + (goal - it.e) * k;
        if (Math.abs(goal - it.e) > 0.0004) moving = true; else it.e = goal;
        const hvGoal = lit.current === i ? 1 : 0;
        it.hv += (hvGoal - it.hv) * (1 - Math.exp(-dt * 9));
        if (Math.abs(hvGoal - it.hv) > 0.002) moving = true; else it.hv = hvGoal;

        // Where this card's art box is, in world units, and how big the object is there.
        const h = it.holder;
        h.position.set((r.left + r.width / 2 - crect.left - cw / 2) * upp, -(cy - crect.top - ch / 2) * upp + Math.sin(t / 1400 + i * 0.9) * 0.08 * fl, 0);
        h.scale.setScalar(Math.min(r.width, r.height) * FILL * upp * (1 + 0.07 * it.hv));
        h.rotation.set(-(12 - py * 8) * (Math.PI / 180), (-16 + 8 * Math.sin(i * 0.8 + 0.4) + px * 14) * (Math.PI / 180), 0);

        // Pieces below the middle of the screen fly in from below, pieces above it from above. Each piece has its own small delay.
        const dir = clamp((cy - vh * 0.5) / (vh * 0.5), -1, 1);
        const lift = it.reach * 0.9 * dir;
        for (const p of it.pieces) {
          const pe = 1 - Math.pow(1 - clamp((it.e - p.delay) / 0.55), 3);
          const u = 1 - pe;
          p.m.visible = pe > 0.01;
          p.m.position.set(p.home.x + p.from.x * u, p.home.y + (p.from.y - lift) * u, p.home.z + p.from.z * u);
          p.m.rotation.set(p.spin.x * u, p.spin.y * u, p.spin.z * u);
          p.m.scale.setScalar(0.5 + 0.5 * pe);
          p.mat.opacity = clamp(pe * 1.6);
          if (it.wire) p.mat.emissiveIntensity = dark ? 0.7 : 0;
        }
      });

      if (!(fullNow || moving || dirty)) { fa = 0; fn = 0; return; }
      dirty = false;
      renderer.render(scene, cam);
      // Frame rate: in Full a slow device steps down by itself (src/lib/motion.ts). The first window is warm-up (models still loading).
      if (fullNow && ready) {
        fn++;
        if (!fa) fa = t;
        else if (t - fa >= 2000) {
          if (warm > 0) warm--;
          else reportFps((fn * 1000) / (t - fa));
          fa = t;
          fn = 0;
        }
      } else { fa = 0; fn = 0; }
    };

    const ro = new ResizeObserver(resize);
    ro.observe(rowEl);
    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; dirty = true; }, { rootMargin: "200px 0px" });
    io.observe(rowEl);
    const onMotion = () => { dirty = true; };
    reduced.addEventListener("change", onMotion);
    hooks.current = { resync: () => { void sync(); }, resize, dirty: () => { dirty = true; } };
    resize();
    raf = requestAnimationFrame(frame);
    void sync();

    return () => {
      dead = true;
      hooks.current = null;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      reduced.removeEventListener("change", onMotion);
      removeEventListener("pointermove", move);
      items.forEach((it) => it && drop(it));
      renderer.dispose();
    };
  }, [row, idsKey, lit, onReady]);

  // A mode change: the other set of models loads in the background and is swapped in place, and the pixel ratio follows.
  useEffect(() => {
    fullRef.current = full;
    liteRef.current = !full;
    hooks.current?.resize();
    hooks.current?.resync();
  }, [full]);

  return <canvas ref={ref} aria-hidden="true" style={{ position: "absolute", left: -PAD_X, top: -PAD_Y, width: `calc(100% + ${2 * PAD_X}px)`, height: `calc(100% + ${2 * PAD_Y}px)`, pointerEvents: "none", zIndex: 2 }} />;
}

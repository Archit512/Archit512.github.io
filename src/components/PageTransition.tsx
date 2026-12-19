"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Cube-flip page transition, used for these moves only:
 *   home ⇄ all projects, all projects ⇄ one project, and home ⇄ one project.
 * A grid of diagonal cubes appears over the page and flips outwards from a
 * point: the screen centre, or the clicked card / link for home ⇄ project. The route changes while
 * the cubes are covering the screen.
 * The back of each cube is a window onto the real new page, so its content
 * appears on the cubes as they turn.
 */

const LIGHT = "#fbfbf9";
const DARK = "#0b0f0e";
const SQ = Math.SQRT1_2;
const BACKDROP = "#09100d";

const CFG = {
  duration: 1900,
  gridEnd: 0.19,
  navigateAt: 0.12,
  flipSpan: 0.72,
  fadeFrom: 0.88, // the outlines fade out at the end
  delay: 0.47, // how much later the outermost cubes start
  rotFrom: 0.12,
  rotSpan: 0.76,
  lift: 1.57,
  wobble: 0.3,
};
type Config = typeof CFG;

const isHome = (p: string) => p === "/" || p === "";
const isList = (p: string) => /^\/projects\/?$/.test(p);
const isProject = (p: string) => /^\/projects\/[^/]+\/?$/.test(p) && !isList(p);
const pageColor = (p: string) => (isList(p) ? DARK : LIGHT);

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => {
  x = clamp(x);
  return x * x * (3 - 2 * x);
};

type Tile = { x: number; y: number; phase: number; seed: number };
type Pt = [number, number];

const FACES = [
  { ids: [0, 1, 2, 3], n: [0, 0, 1], kind: "front" },
  { ids: [4, 7, 6, 5], n: [0, 0, -1], kind: "back" },
  { ids: [0, 4, 5, 1], n: [0, -1, 0], kind: "side" },
  { ids: [1, 5, 6, 2], n: [1, 0, 0], kind: "side" },
  { ids: [2, 6, 7, 3], n: [0, 1, 0], kind: "side" },
  { ids: [3, 7, 4, 0], n: [-1, 0, 0], kind: "side" },
] as const;

function buildTiles(w: number, h: number, size: number, ox: number, oy: number) {
  const raw: (Omit<Tile, "phase"> & { dist: number })[] = [];
  const reach = Math.ceil(Math.hypot(w, h) / size) + 2;
  for (let j = -reach; j <= reach; j++) {
    for (let i = -reach; i <= reach; i++) {
      const u = (i + 0.5) * size;
      const v = (j + 0.5) * size;
      const x = w / 2 + (u - v) * SQ;
      const y = h / 2 + (u + v) * SQ;
      if (x < -size || x > w + size || y < -size || y > h + size) continue;
      raw.push({ x, y, seed: Math.sin(i * 12.9898 + j * 78.233), dist: Math.hypot(x - ox, y - oy) });
    }
  }
  // The tile nearest the origin is phase 0, the farthest is phase 1.
  let minDist = Infinity;
  let maxDist = 0;
  for (const t of raw) {
    minDist = Math.min(minDist, t.dist);
    maxDist = Math.max(maxDist, t.dist);
  }
  const span = Math.max(1, maxDist - minDist);
  const tiles: Tile[] = raw.map((t) => ({
    x: t.x,
    y: t.y,
    seed: t.seed,
    phase: clamp((t.dist - minDist) / span),
  }));
  return { tiles, minDist, maxDist };
}

function diamond(t: Tile, size: number): Pt[] {
  const h = size / 2;
  return [
    [-h, -h],
    [h, -h],
    [h, h],
    [-h, h],
  ].map(([u, v]) => [t.x + (u - v) * SQ, t.y + (u + v) * SQ] as Pt);
}

function trace(ctx: CanvasRenderingContext2D, p: Pt[]) {
  ctx.beginPath();
  ctx.moveTo(p[0][0], p[0][1]);
  for (let i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]);
  ctx.closePath();
}

export function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pathRef = useRef(pathname);
  const busy = useRef(false);

  useEffect(() => {
    pathRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    function play(to: string, href: string, origin?: Pt) {
      const el = canvasRef.current;
      const ctx = el?.getContext("2d");
      if (!el || !ctx) {
        router.push(href);
        return;
      }
      busy.current = true;
      const cfg = CFG;
      const fromColor = pageColor(pathRef.current);
      const toColor = pageColor(to);

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      el.style.display = "block";
      el.style.opacity = "1";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const size = Math.max(64, Math.min(110, Math.min(w, h) / 7));
      const ox = origin ? Math.min(Math.max(origin[0], 0), w) : w / 2;
      const oy = origin ? Math.min(Math.max(origin[1], 0), h) : h / 2;
      const { tiles, minDist, maxDist } = buildTiles(w, h, size, ox, oy);
      const scene: Scene = {
        w, h, size, cfg, fromColor, toColor, ox, oy, minDist, maxDist,
        depth: size * 0.35,
        focal: Math.max(w, 700) * 0.85,
      };
      let navigated = false;
      const start = performance.now();

      const frame = (now: number) => {
        const t = clamp((now - start) / cfg.duration);
        ctx.clearRect(0, 0, w, h);

        if (t >= cfg.navigateAt && !navigated) {
          navigated = true;
          router.push(href);
        }

        if (t < cfg.gridEnd) {
          // Grid lines spread outward while the old page is covered.
          const g = ease(t / cfg.gridEnd);
          const cover = ease((t - cfg.gridEnd * 0.4) / (cfg.gridEnd * 0.6));
          ctx.fillStyle = fromColor;
          ctx.globalAlpha = cover;
          ctx.fillRect(0, 0, w, h);
          ctx.globalAlpha = 1;
          ctx.strokeStyle = "rgba(40,235,142,0.9)";
          ctx.lineWidth = 1.4;
          ctx.shadowColor = "#39ff9f";
          ctx.shadowBlur = 8;
          for (const tile of tiles) {
            if (tile.phase > g * 1.1) continue;
            trace(ctx, diamond(tile, size));
            ctx.stroke();
          }
          ctx.shadowBlur = 0;
          energyWave(ctx, scene, g, Math.sin(Math.PI * g) * 0.8);
        } else {
          drawCubes(ctx, tiles, (t - cfg.gridEnd) / cfg.flipSpan, scene);
          el.style.opacity = String(1 - ease((t - cfg.fadeFrom) / (1 - cfg.fadeFrom)));
        }

        if (t < 1) {
          requestAnimationFrame(frame);
        } else {
          el.style.display = "none";
          ctx.clearRect(0, 0, w, h);
          busy.current = false;
        }
      };
      requestAnimationFrame(frame);
    }

    function onClick(e: MouseEvent) {
      if (busy.current || reduced.matches) return;
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      const from = pathRef.current;
      const to = url.pathname;
      const wanted =
        (isHome(from) && isList(to)) ||
        (isList(from) && isProject(to)) ||
        (isList(from) && isHome(to)) ||
        (isProject(from) && isList(to));
      const viaPoint = (isHome(from) && isProject(to)) || (isProject(from) && isHome(to));
      if (!wanted && !viaPoint) return;
      e.preventDefault(); // next/link then skips its own navigation, but onClick handlers still run
      let origin: Pt | undefined;
      if (viaPoint) {
        // Start the flip at the clicked card or link (also right for keyboard use).
        const r = a.getBoundingClientRect();
        origin = [r.left + r.width / 2, r.top + r.height / 2];
      }
      play(to, url.pathname + url.search + url.hash, origin);
    }

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-auto fixed inset-0 z-[100] h-screen w-screen"
      style={{ display: "none" }}
    />
  );
}

type Scene = {
  w: number;
  h: number;
  size: number;
  depth: number;
  focal: number;
  cfg: Config;
  fromColor: string;
  toColor: string;
  /** Where the flip starts, and the distances of the nearest/farthest tile from it. */
  ox: number;
  oy: number;
  minDist: number;
  maxDist: number;
};

/** Soft neon halo that travels outward with the flip. */
function energyWave(ctx: CanvasRenderingContext2D, s: Scene, phase: number, strength: number) {
  if (strength <= 0) return;
  const { w, h, size, ox, oy } = s;
  const radius = s.minDist + (s.maxDist - s.minDist) * clamp(phase);
  const width = Math.max(40, size * 0.7);
  const grad = ctx.createRadialGradient(ox, oy, Math.max(0, radius - width), ox, oy, radius + width);
  grad.addColorStop(0, "rgba(68,255,158,0)");
  grad.addColorStop(0.28, `rgba(68,255,158,${0.035 * strength})`);
  grad.addColorStop(0.5, `rgba(101,234,170,${0.19 * strength})`);
  grad.addColorStop(0.66, `rgba(68,255,158,${0.055 * strength})`);
  grad.addColorStop(1, "rgba(68,255,158,0)");
  ctx.save();
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

function drawCubes(ctx: CanvasRenderingContext2D, tiles: Tile[], g: number, s: Scene) {
  const { w, h, size, depth, focal, cfg, ox, oy } = s;
  const polys: { p: Pt[]; z: number; fill: string; kind: string; glow: number; emit: number }[] = [];

  ctx.fillStyle = BACKDROP;
  ctx.fillRect(0, 0, w, h);

  for (const tile of tiles) {
    // Tiles nearest the origin start first; the rest follow outward.
    const local = (g - tile.phase * cfg.delay) / (1 - cfg.delay);
    const f = clamp(local);
    const rot = ease((f - cfg.rotFrom) / cfg.rotSpan);
    const pulse = Math.sin(Math.PI * ease(f));
    const gap = 1 - 0.26 * pulse;
    const emit = Math.exp(-Math.pow((local - 0.5) / 0.145, 2)) * Math.sin(Math.PI * f);

    const ay = Math.PI * rot;
    const ax = 0.47 * Math.sin(Math.PI * rot) * (tile.seed > 0 ? 1 : -1);
    const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
    const rotate = (x: number, y: number, z: number): [number, number, number] => {
      const y1 = y * cx - z * sx;
      const z1 = y * sx + z * cx;
      const x2 = x * cy + z1 * sy;
      const z2 = -x * sy + z1 * cy;
      return [(x2 - y1) * SQ, (x2 + y1) * SQ, z2];
    };

    const tx = tile.x;
    const ty = tile.y;
    const tz = -depth / 2 - size * cfg.lift * pulse + tile.seed * size * cfg.wobble * pulse;

    const hh = (size / 2) * gap;
    const d = depth / 2;
    const verts = [
      [-hh, -hh, d], [hh, -hh, d], [hh, hh, d], [-hh, hh, d],
      [-hh, -hh, -d], [hh, -hh, -d], [hh, hh, -d], [-hh, hh, -d],
    ].map(([x, y, z]) => {
      const q = rotate(x, y, z);
      const X = tx + q[0], Y = ty + q[1], Z = tz + q[2];
      const k = focal / (focal - Z);
      return { x: X, y: Y, z: Z, p: [ox + (X - ox) * k, oy + (Y - oy) * k] as Pt };
    });

    for (const face of FACES) {
      const v = face.ids.map((i) => verts[i]);
      const n = rotate(face.n[0], face.n[1], face.n[2]);
      const mx = v.reduce((a, o) => a + o.x, 0) / 4;
      const my = v.reduce((a, o) => a + o.y, 0) / 4;
      const mz = v.reduce((a, o) => a + o.z, 0) / 4;
      if (n[0] * (ox - mx) + n[1] * (oy - my) + n[2] * (focal - mz) <= 0) continue;
      polys.push({
        p: v.map((o) => o.p),
        z: mz,
        fill: face.kind === "front" ? s.fromColor : face.kind === "back" ? s.toColor : n[1] < 0 ? "#294b39" : "#11291e",
        kind: face.kind,
        glow: pulse,
        emit,
      });
    }
  }

  polys.sort((a, b) => a.z - b.z);
  for (const o of polys) {
    trace(ctx, o.p);
    if (o.kind === "back") {
      // Cut a hole: the real page underneath shows through the cube's back.
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "#000";
      ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = o.fill;
      ctx.fill();
    }
    ctx.strokeStyle = `rgba(75,240,153,${0.64 + 0.3 * o.glow})`;
    ctx.lineWidth = 1 + 1.05 * o.glow;
    ctx.stroke();
    if (o.emit > 0.04) {
      // Edges light up where the flip is happening right now.
      ctx.save();
      ctx.strokeStyle = `rgba(117,255,182,${0.92 * o.emit})`;
      ctx.shadowColor = "#36ff99";
      ctx.shadowBlur = 15 * o.emit;
      ctx.lineWidth = 1.5 + 1.3 * o.emit;
      ctx.stroke();
      ctx.restore();
    }
  }
  const wp = (g - 0.265) / 0.47;
  energyWave(ctx, s, wp, ease((wp + 0.16) / 0.22) * (1 - ease((wp - 0.87) / 0.28)));
}

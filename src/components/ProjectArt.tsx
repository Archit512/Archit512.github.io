import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Decorative drawing for each project, keyed by slug. A project without one
 * gets the plain diamond grid, so new GitHub repos still look finished.
 */

const MINT = "#5ee6a8";
const LINE = "#3c6b58";
const PANEL = "#0f1a16";

const diamond = (x: number, y: number, r: number) => `M${x} ${y - r}L${x + r} ${y}L${x} ${y + r}L${x - r} ${y}Z`;

/** Four hospitals, each with five data slices, around one server. */
function Federated() {
  const sites = [
    [110, 80],
    [370, 80],
    [110, 220],
    [370, 220],
  ];
  return (
    <>
      {sites.map(([x, y]) => (
        <path
          key={`${x}-${y}`}
          d={`M${x} ${y}L240 150`}
          stroke={MINT}
          strokeWidth="2.5"
          strokeDasharray="2 8"
          strokeLinecap="round"
        />
      ))}
      <path d={diamond(240, 150, 54)} fill="#17352a" stroke={MINT} strokeWidth="2" />
      <path d={diamond(240, 150, 30)} fill={MINT} />
      {sites.map(([x, y]) => (
        <g key={`${x}-${y}`} transform={`translate(${x - 45} ${y - 39})`}>
          <rect width="90" height="78" rx="10" fill="#1d3a2f" stroke={LINE} strokeWidth="1.5" />
          <path d="M45 11v26M32 24h26" stroke="#e6f0ec" strokeWidth="7" />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={12 + i * 14} y="52" width="10" height="14" rx="2" fill={MINT} opacity={0.35 + i * 0.15} />
          ))}
        </g>
      ))}
    </>
  );
}

/** Candlesticks: [open, close, high, low] in drawing units, not real prices. */
const CANDLES = [
  [196, 178, 168, 206],
  [178, 188, 170, 200],
  [188, 160, 150, 194],
  [160, 140, 128, 170],
  [140, 154, 132, 166],
  [154, 172, 146, 184],
  [172, 150, 142, 180],
  [150, 122, 112, 158],
  [122, 132, 110, 146],
  [132, 104, 92, 140],
  [104, 118, 96, 132],
  [118, 140, 108, 150],
  [140, 116, 106, 148],
  [116, 88, 76, 124],
];

function Market() {
  return (
    <>
      {[70, 120, 170, 220].map((y) => (
        <path key={y} d={`M0 ${y}H480`} stroke={LINE} strokeOpacity="0.45" />
      ))}
      {CANDLES.map(([open, close, high, low], i) => {
        const x = 45 + i * 30;
        const up = close < open;
        const body = Math.abs(open - close);
        return (
          <g key={x}>
            <path d={`M${x} ${high}V${low}`} stroke={up ? MINT : "#7d9a8f"} strokeWidth="2" />
            <rect x={x - 8} y={Math.min(open, close)} width="16" height={body} rx="2" fill={up ? MINT : "#48665a"} />
            <rect x={x - 8} y={268 - body} width="16" height={body} fill={LINE} opacity="0.55" />
          </g>
        );
      })}
    </>
  );
}

/** Stock on hand running down and being refilled at the reorder line. */
function Inventory() {
  const level = "M0 120L70 205V75L165 205V75L245 205V75L350 205V75L430 205V75L480 137";
  return (
    <>
      <path d={`${level}V300H0Z`} fill="#1d4a39" />
      {[60, 110, 160, 260].map((y) => (
        <path key={y} d={`M0 ${y}H480`} stroke={LINE} strokeOpacity="0.4" />
      ))}
      <path d={level} fill="none" stroke={MINT} strokeWidth="3" strokeLinejoin="round" />
      <path d="M0 205H480" stroke="#e6f0ec" strokeWidth="2" strokeDasharray="8 7" />
      {[70, 165, 245, 350, 430].map((x) => (
        <path key={x} d={diamond(x, 205, 8)} fill="#e6f0ec" />
      ))}
    </>
  );
}

const HILL =
  "M-150 10C-160 -60 -90 -112 -20 -104C40 -98 70 -120 118 -78C164 -38 150 34 104 70C62 102 20 84 -30 98C-92 114 -142 74 -150 10Z";
const HILL_LEVELS = [
  { scale: 1.75, fill: "#152c23" },
  { scale: 1.4, fill: "#19362b" },
  { scale: 1.08, fill: "#1e4234" },
  { scale: 0.78, fill: "#24503f" },
  { scale: 0.5, fill: "#2b5f4b" },
  { scale: 0.25, fill: "#347059" },
];
const PHOTOS = [
  [110, 220],
  [110, 165],
  [110, 110],
  [110, 55],
  [175, 55],
  [175, 110],
  [175, 165],
  [175, 220],
  [240, 220],
  [240, 165],
];

/** A drone part-way through a survey, with the photos it has taken so far. */
function Survey() {
  return (
    <>
      <rect width="480" height="300" fill="#12241d" />
      {HILL_LEVELS.map(({ scale, fill }, i) => (
        <path
          key={scale}
          d={HILL}
          transform={`translate(${232 + i * 9} ${158 - i * 5}) rotate(${i * 7}) scale(${scale})`}
          fill={fill}
          stroke="#4d8a72"
          strokeOpacity="0.55"
          vectorEffect="non-scaling-stroke"
        />
      ))}
      <g transform="rotate(-14 240 150)">
        <path
          d="M240 120V50H305V250H370V50"
          fill="none"
          stroke="#e6f0ec"
          strokeOpacity="0.5"
          strokeWidth="2"
          strokeDasharray="5 6"
        />
        {PHOTOS.map(([x, y]) => (
          <rect
            key={`${x}-${y}`}
            x={x - 36}
            y={y - 31}
            width="72"
            height="62"
            fill={MINT}
            fillOpacity="0.1"
            stroke={MINT}
            strokeOpacity="0.45"
          />
        ))}
        <path d="M110 250V50H175V250H240V120" fill="none" stroke={MINT} strokeWidth="3" strokeLinejoin="round" />
        <g transform="translate(240 112)">
          <rect x="-36" y="-31" width="72" height="62" fill={MINT} fillOpacity="0.28" stroke={MINT} strokeWidth="2" />
          <path d="M-19 -19L19 19M19 -19L-19 19" stroke="#f4faf7" strokeWidth="5" strokeLinecap="round" />
          {[-19, 19].flatMap((x) =>
            [-19, 19].map((y) => (
              <circle
                key={`${x},${y}`}
                cx={x}
                cy={y}
                r="11"
                fill="#0b0f0e"
                fillOpacity="0.55"
                stroke="#f4faf7"
                strokeWidth="2.5"
              />
            )),
          )}
          <rect x="-9" y="-12" width="18" height="24" rx="6" fill="#f4faf7" />
        </g>
      </g>
    </>
  );
}

/** A detected face, with the kind of histogram LBPH compares. */
function Face() {
  return (
    <>
      <path d="M78 300C82 236 118 214 170 208C222 214 258 236 262 300Z" fill="#24503f" />
      <path d="M150 176h40v42c-10 14-30 14-40 0Z" fill="#5d8f7b" />
      <ellipse cx="170" cy="134" rx="46" ry="58" fill="#86b5a2" />
      <path d="M122 128C118 78 144 62 172 64C204 64 222 84 218 128C208 112 198 100 170 100C144 100 130 112 122 128Z" fill="#17352a" />
      <path d="M150 134h.01M190 134h.01" stroke={PANEL} strokeWidth="8" strokeLinecap="round" />
      <path d="M155 164Q170 174 185 164" fill="none" stroke={PANEL} strokeWidth="3" strokeLinecap="round" />
      <path
        d="M100 82V54H128M212 54H240V82M240 184V212H212M128 212H100V184"
        fill="none"
        stroke={MINT}
        strokeWidth="4"
      />
      {[34, 62, 48, 92, 70, 118, 54, 80, 40, 66].map((h, i) => (
        <rect key={h} x={300 + i * 14} y={212 - h} width="9" height={h} fill={MINT} opacity={h > 90 ? 1 : 0.5} />
      ))}
      <path d="M296 213H440" stroke={LINE} strokeWidth="2" />
    </>
  );
}

function Grid() {
  return (
    <>
      {Array.from({ length: 28 }, (_, i) => (
        <path
          key={i}
          d={diamond(42 + (i % 7) * 66, 51 + Math.floor(i / 7) * 66, 30)}
          fill={i % 5 === 0 ? "#24503f" : "none"}
          stroke={LINE}
          strokeWidth="1.5"
        />
      ))}
    </>
  );
}

const ART: Record<string, () => ReactNode> = {
  "privacy-preserving-federated-healthcare": Federated,
  "stock-prediction-reinforcement-learning": Market,
  "operations-research": Inventory,
  "automated-aerial-photogrammetry": Survey,
  "face-recognition-opencv": Face,
};

export function ProjectArt({ slug, className }: { slug: string; className?: string }) {
  const Art = ART[slug] ?? Grid;
  return (
    <svg
      viewBox="0 0 480 300"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={cn("block w-full", className)}
      style={{ background: PANEL }}
    >
      <Art />
    </svg>
  );
}

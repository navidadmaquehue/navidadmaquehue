"use client";
import { useEffect, useRef, useState } from "react";
import { House, Pine, Santa } from "./art";
import { Layers, Plus, Minus, LocateFixed, MapPin } from "lucide-react";
import type { CardMessage } from "./Cards";
export type Mission = {
  house: number;
  lit: number;
  mine: number;
  stamp: number;
  team?: string;
};
export const num = (n: number) => String(n).padStart(2, "0");
export const sector = (n: number) => (n < 15 ? 1 : 2);
// Projected Web Mercator pixels relative to tile 4886, 10108 at zoom 14. Illustrative markers only.
const spots = [
  [465, 140],
  [505, 110],
  [545, 85],
  [581, 111],
  [427, 179],
  [468, 191],
  [514, 162],
  [564, 157],
  [451, 237],
  [497, 222],
  [549, 209],
  [427, 302],
  [475, 317],
  [521, 275],
  [622, 181],
  [644, 224],
  [687, 223],
  [733, 223],
  [778, 235],
  [593, 241],
  [638, 270],
  [692, 277],
  [745, 275],
  [557, 303],
  [598, 313],
  [645, 315],
  [577, 346],
];
const center = [600, 222];
// Posiciones adicionales ilustrativas sobre Padre Las Casas para las Casitas de Bendición que se van sumando
const blessingSpots: [number, number][] = [
  [444, 159], [486, 132], [527, 106], [563, 134], [600, 152],
  [407, 206], [449, 211], [492, 188], [536, 181], [583, 198],
  [432, 267], [474, 255], [518, 241], [566, 266], [615, 212],
  [453, 336], [501, 302], [543, 331], [591, 366], [634, 344],
  [666, 196], [711, 199], [755, 207], [796, 256], [666, 249],
  [719, 252], [768, 265], [618, 293], [671, 303], [723, 302],
  [396, 178], [418, 126], [474, 92],  [595, 92],  [646, 118],
  [392, 292], [411, 332], [480, 351], [556, 363], [673, 336],
  [705, 169], [752, 169], [798, 212], [766, 315], [733, 336],
  [625, 138], [534, 134], [476, 162],
];
function getBlessingSpot(index: number): [number, number] {
  if (index < blessingSpots.length) return blessingSpots[index];
  const extra = index - blessingSpots.length + 1;
  const angle = extra * 2.39996;
  const radius = 38 + Math.sqrt(extra) * 28;
  return [
    Math.max(380, Math.min(820, Math.round(center[0] + Math.cos(angle) * radius))),
    Math.max(60, Math.min(375, Math.round(center[1] + Math.sin(angle) * radius * 0.65))),
  ];
}
const trees = [
  [399, 155],
  [415, 133],
  [443, 109],
  [401, 246],
  [405, 264],
  [385, 275],
  [458, 279],
  [483, 268],
  [486, 74],
  [522, 63],
  [608, 65],
  [641, 69],
  [688, 146],
  [679, 160],
  [699, 140],
  [717, 153],
  [774, 173],
  [796, 192],
  [811, 228],
  [801, 282],
  [782, 300],
  [713, 319],
  [681, 345],
  [615, 364],
  [515, 344],
  [496, 365],
  [447, 364],
  [428, 353],
  [377, 137],
  [372, 200],
  [546, 243],
  [550, 250],
  [568, 128],
  [709, 253],
  [532, 370],
  [825, 134],
  [356, 329],
  [367, 338],
  [462, 62],
  [744, 354],
  [584, 270],
  [513, 189],
  [641, 143],
  [729, 95],
  [744, 115],
  [757, 127],
];
const dist = (a: number, b: number) => Math.hypot(a, b);
export default function MapBoard({
  missions,
  cards = [],
  open,
  openCard,
  placingCard,
  onPlaceCard,
  onCancelPlace,
  fly,
  focus,
}: {
  missions: Mission[];
  cards?: CardMessage[];
  open: (n: number) => void;
  openCard?: (c: CardMessage) => void;
  placingCard?: CardMessage | null;
  onPlaceCard?: (coords: [number, number]) => void;
  onCancelPlace?: () => void;
  fly: number;
  focus: number;
}) {
  const root = useRef<HTMLDivElement>(null),
    [size, setSize] = useState([1120, 690]),
    [area, setArea] = useState(0),
    [zoom, setZoom] = useState(1),
    [pos, setPos] = useState(center),
    [streets, setStreets] = useState(false),
    [error, setError] = useState(false);
  const drag = useRef<number[]>([]),
    [W, H] = size;
  const small = W < 680;
  useEffect(() => {
    const el = root.current!;
    const ro = new ResizeObserver(() =>
      setSize([el.clientWidth, el.clientHeight]),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const targets = [center, [509, 204], [670, 252]];
  function view(i: number) {
    setPos(targets[i]);
    setZoom(1);
    setArea(i);
  }
  useEffect(() => {
    if (focus) {
      view(sector(focus));
      setPos(spots[focus - 1]);
    }
  }, [focus]);
  useEffect(() => {
    if (fly) {
      view(0);
      if (small) setPos(spots[fly - 1]);
    }
  }, [fly, small]);
  const unit =
    Math.max(
      small ? (area ? 1.25 : Math.min(1.05, (W - 42) / 356)) : 0.91,
      Math.min(
        (W - (small ? 55 : 148)) / (area ? 220 : 412),
        (H - (small ? 125 : 145)) / (area === 2 ? 199 : 300),
      ),
    ) * zoom;
  const x = (v: number) => (v - pos[0]) * unit + W / 2,
    y = (v: number) => (v - pos[1]) * unit + H / 2 - (small ? 7 : 15);
  const at = ([a, b]: number[]) => ({ left: x(a), top: y(b) });
  const zoomLevel = Math.max(
      13,
      Math.min(17, 14 + Math.floor(Math.log2(unit) + 0.35)),
    ),
    factor = 2 ** (zoomLevel - 14),
    tile = 256 / factor;

  const tiles = [];
  for (let a = Math.floor((pos[0] - W / 2 / unit) / tile); x(a * tile) < W; a++)
    for (
      let b = Math.floor((pos[1] - (H / 2 + 16) / unit) / tile);
      y(b * tile) < H;
      b++
    ) {
      const url =
        "https://tile.openstreetmap.org/" +
        zoomLevel +
        "/" +
        (4886 * factor + a) +
        "/" +
        (10108 * factor + b) +
        ".png";
      tiles.push(
        <img
          key={url}
          alt=""
          draggable={false}
          src={url}
          onError={() => setError(true)}
          style={{
            left: Math.floor(x(a * tile)),
            top: Math.floor(y(b * tile)),
            width: Math.ceil(tile * unit) + 1,
            height: Math.ceil(tile * unit) + 1,
          }}
        />,
      );
    }
  const change = (v: number) => {
    setError(false);
    setZoom((z) => Math.min(5, Math.max(small ? 0.68 : 0.82, z * v)));
  };
  const s = Math.max(
      small && !area && W < 375 ? 27 : 32,
      Math.min(80, unit * 25.5),
    ),
    ox = small ? W / 2 : x(660),
    oy = small ? Math.max(48, y(-35)) : y(105),
    fx = fly ? x(spots[fly - 1][0]) : ox,
    fy = fly ? y(spots[fly - 1][1]) - 36 : oy;
  const curve =
    "M" +
    ox +
    " " +
    oy +
    " Q" +
    (ox + fx) / 2 +
    " " +
    Math.max(25, Math.min(fy, oy) - H * 0.15) +
    " " +
    fx +
    " " +
    fy;
  return (
    <main
      ref={root}
      className={
        "stage " + (streets ? "streets " : "") + (placingCard ? "placing" : "")
      }
    >
      <div
        className="surface"
        onWheel={(e) => change(e.deltaY > 0 ? 0.88 : 1.12)}
        onPointerDown={(e) => {
          if ((e.target as Element).closest("button")) return;
          drag.current = [e.clientX, e.clientY, ...pos, 0];
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drag.current.length) return;
          const [u, v, p, q] = drag.current;
          if (Math.hypot(e.clientX - u, e.clientY - v) > 6) {
            drag.current[4] = 1;
          }
          setPos([
            Math.max(365, Math.min(838, p - (e.clientX - u) / unit)),
            Math.max(30, Math.min(410, q - (e.clientY - v) / unit)),
          ]);
        }}
        onPointerUp={(e) => {
          const moved = drag.current[4];
          drag.current = [];
          if (placingCard && !moved && onPlaceCard && root.current) {
            const rect = root.current.getBoundingClientRect();
            const cx = e.clientX - rect.left;
            const cy = e.clientY - rect.top;
            const mx = Math.max(
              345,
              Math.min(855, Math.round((cx - W / 2) / unit + pos[0])),
            );
            const my = Math.max(
              25,
              Math.min(
                425,
                Math.round((cy - H / 2 + (small ? 7 : 15)) / unit + pos[1]),
              ),
            );
            onPlaceCard([mx, my]);
          }
        }}
        onLostPointerCapture={() => (drag.current = [])}
      >
        <div className="tiles">{tiles}</div>
        <div className="shade" />
        {cards
          .slice()
          .reverse()
          .map((c, idx) => {
            const pt: [number, number] =
              typeof c.pos_x === "number" && typeof c.pos_y === "number"
                ? [c.pos_x, c.pos_y]
                : getBlessingSpot(idx);
            const shortName =
              c.sender.length > 14 ? c.sender.slice(0, 13) + "…" : c.sender;
            return (
              <button
                key={"card-" + c.id}
                style={{ ...at(pt), width: s * 0.84 }}
                className="mark lit blessing-mark"
                aria-label={"Casita de bendición de " + c.sender}
                title={c.sender + ": " + c.message}
                onClick={() => {
                  if (!placingCard) openCard?.(c);
                }}
              >
                <House n={(idx % 27) + 1} lit taken={false} />
                <b>✦ {shortName}</b>
              </button>
            );
          })}
        {!streets &&
          trees.map((p, i) => (
            <div
              className="pine"
              key={i}
              style={{ ...at(p), width: s * (0.36 + (i % 5) * 0.068) }}
            >
              <Pine />
            </div>
          ))}
        {cards
          .slice()
          .reverse()
          .map((c, idx) => {
            const pt: [number, number] =
              typeof c.pos_x === "number" && typeof c.pos_y === "number"
                ? [c.pos_x, c.pos_y]
                : getBlessingSpot(idx);
            const shortName =
              c.sender.length > 14 ? c.sender.slice(0, 13) + "…" : c.sender;
            return (
              <button
                key={"card-" + c.id}
                style={{ ...at(pt), width: s * 0.84 }}
                className="mark lit blessing-mark"
                aria-label={"Casita de bendición de " + c.sender}
                title={c.sender + ": " + c.message}
                onClick={() => {
                  if (!placingCard) openCard?.(c);
                }}
              >
                <House n={(idx % 27) + 1} lit taken={false} />
                <b>✦ {shortName}</b>
              </button>
            );
          })}
        {!streets && (
          <svg className="route" width={W} height={H} aria-hidden="true">
            <path
              d={
                "M " +
                x(427) +
                " " +
                y(302) +
                " C " +
                x(325) +
                " " +
                y(170) +
                " " +
                x(585) +
                " " +
                y(128) +
                " " +
                ox +
                " " +
                oy +
                " S " +
                x(811) +
                " " +
                y(87) +
                " " +
                x(778) +
                " " +
                y(235)
              }
              stroke="#ffdd84"
              strokeDasharray="3 9"
              strokeWidth="2.3"
              strokeLinecap="round"
              fill="none"
              opacity=".85"
            />
          </svg>
        )}
        {(small && !area
          ? [
              [495, 40],
              [696, 146],
            ]
          : [
              [431, 89],
              [726, 183],
            ]
        ).map((p, i) => (
          <div
            className="region"
            key={i}
            style={{ ...at(p), fontSize: Math.min(20, Math.max(13, s * 0.29)) }}
          >
            <span>✦</span> Maquehue {i + 1} <span>✦</span>
          </div>
        ))}
        {spots.map((p, i) => {
          const n = i + 1,
            m = missions.find((k) => k.house === n),
            lit = !!m?.lit && fly !== n,
            description = lit ? "iluminada" : m ? "asignada" : "disponible";
          return (
            <button
              key={i}
              style={{ ...at(p), width: s }}
              className={"mark " + (lit ? "lit" : m ? "held" : "")}
              aria-label={"Casita " + num(n) + ", " + description}
              onClick={() => open(n)}
            >
              <House n={n} lit={lit} taken={!!m && !lit} />
              <b>
                {lit ? "✓ " : ""}
                {num(n)}
              </b>
            </button>
          );
        })}
        {cards
          .slice()
          .reverse()
          .map((c, idx) => {
            const pt: [number, number] =
              typeof c.pos_x === "number" && typeof c.pos_y === "number"
                ? [c.pos_x, c.pos_y]
                : getBlessingSpot(idx);
            const shortName =
              c.sender.length > 14 ? c.sender.slice(0, 13) + "…" : c.sender;
            return (
              <button
                key={"card-" + c.id}
                style={{ ...at(pt), width: s * 0.84 }}
                className="mark lit blessing-mark"
                aria-label={"Casita de bendición de " + c.sender}
                title={c.sender + ": " + c.message}
                onClick={() => {
                  if (!placingCard) openCard?.(c);
                }}
              >
                <House n={(idx % 27) + 1} lit taken={false} />
                <b>✦ {shortName}</b>
              </button>
            );
          })}
        {!streets &&
          !fly &&
          area === 0 &&
          zoom === 1 &&
          dist(pos[0] - center[0], pos[1] - center[1]) < 5 && (
            <div
              className="sleigh"
              style={{ left: ox, top: oy, width: small ? 115 : s * 3.05 }}
            >
              <Santa />
            </div>
          )}
        {fly > 0 && (
          <>
            <svg className="flight" width={W} height={H}>
              <path
                d={curve}
                stroke="#ffe093"
                strokeWidth="3"
                fill="none"
                strokeDasharray="4 8"
                strokeLinecap="round"
              />
            </svg>
            <div
              key={fly}
              className="flying"
              style={{ offsetPath: 'path("' + curve + '")' }}
            >
              <Santa />
            </div>
          </>
        )}
      </div>
      <div className="snow">
        {Array.from({ length: 105 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 79) % 101) + "%",
              animationDuration: 9 + ((i * 23) % 11) + "s",
              animationDelay: -((i * 37) % 23) + "s",
              width: 2 + (i % 4),
              opacity: 0.2 + (i % 6) * 0.1,
            }}
          />
        ))}
      </div>
      <div className="zoom">
        <button
          title="Acercar"
          aria-label="Acercar"
          onClick={() => change(1.25)}
        >
          <Plus />
        </button>
        <button title="Alejar" aria-label="Alejar" onClick={() => change(0.8)}>
          <Minus />
        </button>
        <button
          title="Centrar mapa"
          aria-label="Centrar mapa"
          onClick={() => view(0)}
        >
          <LocateFixed />
        </button>
      </div>
      <button
        className="layers"
        onClick={() => setStreets(!streets)}
        aria-label={streets ? "Vista navideña" : "Ver calles"}
      >
        <Layers />
        <span>{streets ? "Vista navideña" : "Ver calles"}</span>
      </button>
      <nav>
        {["Todo el mapa", "Maquehue 1", "Maquehue 2"].map((t, i) => (
          <button key={i} aria-pressed={area === i} onClick={() => view(i)}>
            {i === 0 && <MapPin />}
            {t}
          </button>
        ))}
      </nav>
      {placingCard && (
        <div className="place-banner" role="status">
          <span>
            📍 Toca el lugar del mapa donde quieres ubicar la casita de{" "}
            <strong>{placingCard.sender}</strong>
          </span>
          <button type="button" className="danger" onClick={onCancelPlace}>
            Cancelar
          </button>
        </div>
      )}
      {error && (
        <div className="maperror">
          No se cargaron todas las calles.{" "}
          <button onClick={() => location.reload()}>Recargar</button>
        </div>
      )}
      <a
        className="credit"
        target="_blank"
        rel="noreferrer"
        href="https://www.openstreetmap.org/copyright"
      >
        © OpenStreetMap
      </a>
      <span className="sample">Ubicaciones de ejemplo</span>
    </main>
  );
}

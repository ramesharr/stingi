import { useEffect, useRef, useState } from "react";
import type { LiveFlyer, Spot } from "@/lib/live-types";

type Cam = { x: number; y: number; z: number };

function tiled(flyer: LiveFlyer) {
  return Boolean(flyer.path && flyer.width > 0 && flyer.height > 0 && flyer.resolutions.length);
}

export function FlyerStage({ flyer, focus }: { flyer: LiveFlyer; focus?: Spot | null }) {
  if (!tiled(flyer)) {
    const src = flyer.spread || flyer.image;
    return src ? <PictureZoom src={src} label={flyer.merchant} /> : null;
  }
  return <TileZoom key={flyer.id} flyer={flyer} focus={focus} />;
}

function TileZoom({ flyer, focus }: { flyer: LiveFlyer; focus?: Spot | null }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const camRef = useRef<Cam>({ x: 0, y: 0, z: 1 });
  const [cam, setCam] = useState<Cam>({ x: 0, y: 0, z: 1 });
  const [box, setBox] = useState({ w: 0, h: 0 });
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const drag = useRef<{ px: number; py: number; cx: number; cy: number; z: number; dist: number } | null>(null);

  function limits(sw: number, sh: number) {
    const minZ = Math.min(sw / flyer.width, sh / flyer.height);
    return { minZ: Math.max(minZ, 0.01), maxZ: 4 };
  }

  function clamp(x: number, y: number, z: number, sw = box.w, sh = box.h): Cam {
    if (!sw || !sh) return { x, y, z };
    const { minZ, maxZ } = limits(sw, sh);
    const zz = Math.min(maxZ, Math.max(minZ, z));
    const viewW = sw / zz;
    const viewH = sh / zz;
    const xx = viewW >= flyer.width ? (flyer.width - viewW) / 2 : Math.min(flyer.width - viewW, Math.max(0, x));
    const yy = viewH >= flyer.height ? (flyer.height - viewH) / 2 : Math.min(flyer.height - viewH, Math.max(0, y));
    return { x: xx, y: yy, z: zz };
  }

  function commit(next: Cam) {
    camRef.current = next;
    setCam(next);
  }

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    let fitted = false;
    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      setBox({ w, h });
      if (!w || !h || fitted) return;
      fitted = true;
      if (focus && focus.w > 8 && focus.h > 8) {
        const z = Math.min(w / focus.w, h / focus.h) * 0.72;
        const cx = focus.x + focus.w / 2;
        const cy = focus.y + focus.h / 2;
        commit(clamp(cx - w / z / 2, cy - h / z / 2, z, w, h));
        return;
      }
      const z = h / flyer.height;
      commit(clamp(0, 0, z, w, h));
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, [flyer.id, flyer.width, flyer.height, focus?.x, focus?.y, focus?.w, focus?.h]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const rect = el.getBoundingClientRect();
      const current = camRef.current;
      const fx = current.x + (event.clientX - rect.left) / current.z;
      const fy = current.y + (event.clientY - rect.top) / current.z;
      const z = current.z * (event.deltaY < 0 ? 1.12 : 1 / 1.12);
      commit(clamp(fx - (event.clientX - rect.left) / z, fy - (event.clientY - rect.top) / z, z, rect.width, rect.height));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [box.w, box.h, flyer.width, flyer.height]);

  function levelFor(z: number) {
    const dpr = Math.min(3, Math.max(1, window.devicePixelRatio || 1));
    const want = 1 / (z * dpr);
    let chosen = flyer.resolutions.length - 1;
    for (let index = 0; index < flyer.resolutions.length; index += 1) {
      if (flyer.resolutions[index] <= want * 1.15) {
        chosen = index;
        break;
      }
    }
    return chosen;
  }

  const level = box.w && cam.z ? levelFor(cam.z) : 0;
  const tileWorld = 256 * (flyer.resolutions[level] || 1);
  const tiles: { x: number; y: number; left: number; top: number }[] = [];
  if (box.w && tileWorld > 0 && cam.z > 0) {
    const viewLeft = cam.x;
    const viewTop = cam.y;
    const viewRight = cam.x + box.w / cam.z;
    const viewBottom = cam.y + box.h / cam.z;
    const maxX = Math.ceil(flyer.width / tileWorld);
    const maxY = Math.ceil(flyer.height / tileWorld) + 1;
    for (let y = 0; y <= maxY; y += 1) {
      const top = flyer.height - (y + 1) * tileWorld;
      const bottom = top + tileWorld;
      if (bottom <= 0 || top >= flyer.height) continue;
      if (bottom < viewTop || top > viewBottom) continue;
      for (let x = 0; x <= maxX; x += 1) {
        const left = x * tileWorld;
        if (left >= flyer.width) continue;
        if (left + tileWorld < viewLeft || left > viewRight) continue;
        tiles.push({ x, y, left, top });
      }
    }
  }

  return (
    <div
      ref={stageRef}
      className="relative h-[26rem] overflow-hidden rounded-2xl bg-paper"
      style={{ touchAction: "none" }}
      role="img"
      aria-label={`${flyer.merchant} weekly flyer. Pinch to zoom, drag to move.`}
      onPointerDown={(event) => {
        stageRef.current?.setPointerCapture(event.pointerId);
        pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
        const pts = [...pointers.current.values()];
        const current = camRef.current;
        if (pts.length >= 2) {
          drag.current = {
            px: (pts[0].x + pts[1].x) / 2,
            py: (pts[0].y + pts[1].y) / 2,
            cx: current.x,
            cy: current.y,
            z: current.z,
            dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1,
          };
        } else {
          drag.current = { px: event.clientX, py: event.clientY, cx: current.x, cy: current.y, z: current.z, dist: 0 };
        }
      }}
      onPointerMove={(event) => {
        if (!pointers.current.has(event.pointerId) || !drag.current || !stageRef.current) return;
        pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
        const pts = [...pointers.current.values()];
        const start = drag.current;
        const rect = stageRef.current.getBoundingClientRect();
        if (pts.length >= 2 && start.dist) {
          const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
          const mx = (pts[0].x + pts[1].x) / 2 - rect.left;
          const my = (pts[0].y + pts[1].y) / 2 - rect.top;
          const fx = start.cx + (start.px - rect.left) / start.z;
          const fy = start.cy + (start.py - rect.top) / start.z;
          const z = start.z * (dist / start.dist);
          commit(clamp(fx - mx / z, fy - my / z, z, rect.width, rect.height));
          return;
        }
        const dx = event.clientX - start.px;
        const dy = event.clientY - start.py;
        commit(clamp(start.cx - dx / start.z, start.cy - dy / start.z, start.z, rect.width, rect.height));
      }}
      onPointerUp={(event) => {
        pointers.current.delete(event.pointerId);
        const pts = [...pointers.current.values()];
        const current = camRef.current;
        if (pts.length === 1) {
          drag.current = { px: pts[0].x, py: pts[0].y, cx: current.x, cy: current.y, z: current.z, dist: 0 };
        } else drag.current = null;
      }}
      onPointerCancel={(event) => {
        pointers.current.delete(event.pointerId);
        drag.current = null;
      }}
    >
      {tiles.map((tile) => {
        const clipL = Math.max(tile.left, 0);
        const clipT = Math.max(tile.top, 0);
        const clipR = Math.min(tile.left + tileWorld, flyer.width);
        const clipB = Math.min(tile.top + tileWorld, flyer.height);
        if (clipR <= clipL || clipB <= clipT) return null;
        return (
          <div
            key={`${level}:${tile.x}:${tile.y}`}
            className="pointer-events-none absolute overflow-hidden"
            style={{
              left: (clipL - cam.x) * cam.z,
              top: (clipT - cam.y) * cam.z,
              width: (clipR - clipL) * cam.z,
              height: (clipB - clipT) * cam.z,
            }}
          >
            <img
              src={`https://f.wishabi.net/${flyer.path}${level}_${tile.x}_${tile.y}.jpg`}
              alt=""
              draggable={false}
              className="absolute max-w-none select-none"
              style={{
                left: (tile.left - clipL) * cam.z,
                top: (tile.top - clipT) * cam.z,
                width: tileWorld * cam.z,
                height: tileWorld * cam.z,
              }}
              onError={(event) => {
                event.currentTarget.style.visibility = "hidden";
              }}
            />
          </div>
        );
      })}
    </div>
  );
}

function PictureZoom({ src, label }: { src: string; label: string }) {
  const [scale, setScale] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const drag = useRef<{ px: number; py: number; x: number; y: number; scale: number; dist: number } | null>(null);

  return (
    <div
      className="relative flex h-[26rem] items-center justify-center overflow-hidden rounded-2xl bg-paper"
      style={{ touchAction: "none" }}
      role="img"
      aria-label={`${label} weekly flyer. Pinch to zoom, drag to move.`}
      onPointerDown={(event) => {
        pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
        const pts = [...pointers.current.values()];
        drag.current =
          pts.length >= 2
            ? {
                px: (pts[0].x + pts[1].x) / 2,
                py: (pts[0].y + pts[1].y) / 2,
                x: pos.x,
                y: pos.y,
                scale,
                dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1,
              }
            : { px: event.clientX, py: event.clientY, x: pos.x, y: pos.y, scale, dist: 0 };
      }}
      onPointerMove={(event) => {
        if (!pointers.current.has(event.pointerId) || !drag.current) return;
        pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
        const pts = [...pointers.current.values()];
        const start = drag.current;
        if (pts.length >= 2 && start.dist) {
          const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
          setScale(Math.min(4, Math.max(1, start.scale * (dist / start.dist))));
          return;
        }
        setPos({ x: start.x + event.clientX - start.px, y: start.y + event.clientY - start.py });
      }}
      onPointerUp={(event) => {
        pointers.current.delete(event.pointerId);
        drag.current = null;
      }}
    >
      <img
        src={src}
        alt=""
        draggable={false}
        className="max-h-full max-w-full select-none"
        style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})` }}
      />
    </div>
  );
}

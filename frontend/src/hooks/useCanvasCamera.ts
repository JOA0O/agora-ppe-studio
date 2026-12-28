import { useCallback, useRef, useState } from 'react';

export interface CameraState {
  readonly x: number;
  readonly y: number;
  readonly k: number;
}

export function useCanvasCamera(autoFly: boolean) {
  const [cam, setCam] = useState<CameraState>({ x: 0, y: 0, k: 1 });
  const camRef = useRef<CameraState>({ x: 0, y: 0, k: 1 });
  const animRef = useRef<number | null>(null);

  const commitCam = useCallback((next: CameraState) => {
    camRef.current = next;
    setCam(next);
  }, []);

  const flyTo = useCallback(
    (
      svgEl: SVGSVGElement | null,
      worldX: number,
      worldY: number,
      inspectorOpen: boolean,
      targetK?: number,
      animate = true,
    ) => {
      if (!svgEl) return;
      const rect = svgEl.getBoundingClientRect();
      const rightReserve = inspectorOpen ? 364 : 0;
      const viewCx = (rect.width - rightReserve) / 2;
      const viewCy = rect.height / 2 + 12;
      const k = targetK ?? camRef.current.k;
      const tx = viewCx - worldX * k;
      const ty = viewCy - worldY * k;

      if (!animate || !autoFly) {
        commitCam({ x: tx, y: ty, k });
        return;
      }
      if (animRef.current) cancelAnimationFrame(animRef.current);
      const start = { ...camRef.current };
      const t0 = performance.now();
      const dur = 420;
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / dur);
        const ease = 1 - Math.pow(1 - p, 3);
        commitCam({
          x: start.x + (tx - start.x) * ease,
          y: start.y + (ty - start.y) * ease,
          k: start.k + (k - start.k) * ease,
        });
        if (p < 1) {
          animRef.current = requestAnimationFrame(step);
        }
      };
      animRef.current = requestAnimationFrame(step);
    },
    [autoFly, commitCam],
  );

  const fitPoints = useCallback(
    (
      svgEl: SVGSVGElement | null,
      pts: readonly { readonly x: number; readonly y: number }[],
      inspectorOpen: boolean,
      animate = true,
    ) => {
      if (!svgEl || pts.length === 0) return;
      const minX = Math.min(...pts.map((p) => p.x)) - 80;
      const maxX = Math.max(...pts.map((p) => p.x)) + 80;
      const minY = Math.min(...pts.map((p) => p.y)) - 80;
      const maxY = Math.max(...pts.map((p) => p.y)) + 100;
      const rect = svgEl.getBoundingClientRect();
      const availW = Math.max(300, rect.width - (inspectorOpen ? 376 : 40));
      const availH = Math.max(280, rect.height - 150);
      const k = Math.max(0.24, Math.min(1.16, Math.min(availW / (maxX - minX), availH / (maxY - minY))));
      flyTo(svgEl, (minX + maxX) / 2, (minY + maxY) / 2, inspectorOpen, k, animate);
    },
    [flyTo],
  );

  const zoomAtPoint = useCallback(
    (factor: number, clientX: number, clientY: number, svgEl: SVGSVGElement | null) => {
      if (!svgEl) return;
      const rect = svgEl.getBoundingClientRect();
      const mx = clientX - rect.left;
      const my = clientY - rect.top;
      const cur = camRef.current;
      const newK = Math.max(0.24, Math.min(2.4, cur.k * factor));
      const ratio = newK / cur.k;
      commitCam({
        x: mx - (mx - cur.x) * ratio,
        y: my - (my - cur.y) * ratio,
        k: newK,
      });
    },
    [commitCam],
  );

  const zoomCenter = useCallback(
    (factor: number, svgEl: SVGSVGElement | null) => {
      if (!svgEl) return;
      const rect = svgEl.getBoundingClientRect();
      zoomAtPoint(factor, rect.left + rect.width / 2, rect.top + rect.height / 2, svgEl);
    },
    [zoomAtPoint],
  );

  const panBy = useCallback(
    (dx: number, dy: number) => {
      const cur = camRef.current;
      commitCam({ ...cur, x: cur.x + dx, y: cur.y + dy });
    },
    [commitCam],
  );

  return { cam, camRef, flyTo, fitPoints, zoomAtPoint, zoomCenter, panBy };
}

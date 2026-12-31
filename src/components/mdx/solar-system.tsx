import { useCallback, useEffect, useRef, useState } from "react";

interface Planet {
  dist: number;
  size: number;
  speed: number;
  color: string;
}

interface Star {
  x: number;
  y: number;
  r: number;
  a: number;
  tw: number;
}

const PLANETS: Planet[] = [
  { dist: 42, size: 2.8, speed: 4.2, color: "#c0c0c0" },
  { dist: 62, size: 4.5, speed: 1.62, color: "#e6c89a" },
  { dist: 88, size: 5.5, speed: 1.0, color: "#6a9ad8" },
  { dist: 112, size: 4.2, speed: 0.53, color: "#c1440e" },
  { dist: 160, size: 13, speed: 0.084, color: "#d4c48a" },
  { dist: 205, size: 11, speed: 0.034, color: "#f0d090" },
];

const VIEWS = [
  {
    phase: "Tata surya mengorbit Sagittarius A*",
    text: "Matahari membawa planet-planetnya mengelilingi Bima Sakti di dalam heliosfer, sambil mengorbit lubang hitam supermasif di pusat galaksi.",
  },
  {
    phase: "Heliosfer dari dekat",
    text: "Di dalam gelembung yang dibentuk angin Matahari, planet-planet mengorbit Matahari. Perisai ini membantu melindungi kita dari sinar kosmik.",
  },
  {
    phase: "Gelembung Fermi",
    text: "Gelembung Fermi adalah dua struktur gas berenergi tinggi yang menjulang sekitar 25.000 tahun cahaya di atas dan di bawah Bima Sakti. Teleskop Fermi NASA menemukannya lewat sinar gamma pada 2010.",
  },
];

export function SolarSystem() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(false);
  const viewRef = useRef(0);
  const timeRef = useRef(0);
  const [paused, setPaused] = useState(false);
  const [view, setView] = useState(0);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    viewRef.current = view;
  }, [view]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPaused(true);
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let stars: Star[] = [];
    let visible = true;
    let frame = 0;
    let last = performance.now();

    const initStars = () => {
      const count = Math.floor((width * height) / 2800);
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.3 + 0.25,
        a: Math.random() * 0.55 + 0.2,
        tw: Math.random() * Math.PI * 2,
      }));
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initStars();
      draw();
    };

    const drawStars = () => {
      const t = timeRef.current;
      for (const s of stars) {
        const tw = 0.45 + 0.55 * Math.sin(t * 0.0018 + s.tw);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(230,240,255,${s.a * tw})`;
        ctx.fill();
      }
    };

    const drawGalaxy = (gx: number, gy: number, scale: number) => {
      const disk = ctx.createRadialGradient(gx, gy, 0, gx, gy, 320 * scale);
      disk.addColorStop(0, "rgba(180,160,255,0.07)");
      disk.addColorStop(0.45, "rgba(100,120,200,0.035)");
      disk.addColorStop(1, "rgba(0,0,0,0)");
      ctx.beginPath();
      ctx.ellipse(gx, gy, 340 * scale, 140 * scale, -0.15, 0, Math.PI * 2);
      ctx.fillStyle = disk;
      ctx.fill();

      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(-0.2);
      for (let arm = 0; arm < 2; arm++) {
        ctx.beginPath();
        for (let a = 0; a < 5.5; a += 0.08) {
          const r = 50 * scale + a * 48 * scale;
          const ang = a + arm * Math.PI;
          const x = Math.cos(ang) * r;
          const y = Math.sin(ang) * r * 0.42;
          if (a === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = "rgba(160,180,255,0.16)";
        ctx.lineWidth = 2 * scale;
        ctx.stroke();
      }
      ctx.restore();

      const bh = 18 * scale;

      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(-0.35);
      const diskGrad = ctx.createRadialGradient(0, 0, bh * 0.6, 0, 0, bh * 3.2);
      diskGrad.addColorStop(0, "rgba(255,220,100,0)");
      diskGrad.addColorStop(0.25, "rgba(255,160,40,0.35)");
      diskGrad.addColorStop(0.55, "rgba(255,90,20,0.2)");
      diskGrad.addColorStop(1, "rgba(180,40,10,0)");
      ctx.beginPath();
      ctx.ellipse(0, 0, bh * 2.8, bh * 0.85, 0, 0, Math.PI * 2);
      ctx.fillStyle = diskGrad;
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, 0, bh * 1.7, bh * 0.5, 0, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,200,80,0.55)";
      ctx.lineWidth = 2.5 * scale;
      ctx.stroke();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(gx, gy, bh, 0, Math.PI * 2);
      ctx.fillStyle = "#000";
      ctx.fill();

      const photon = ctx.createRadialGradient(gx, gy, bh * 0.9, gx, gy, bh * 1.6);
      photon.addColorStop(0, "rgba(255,180,60,0)");
      photon.addColorStop(0.4, "rgba(255,140,40,0.45)");
      photon.addColorStop(1, "rgba(255,80,0,0)");
      ctx.beginPath();
      ctx.arc(gx, gy, bh * 1.55, 0, Math.PI * 2);
      ctx.fillStyle = photon;
      ctx.fill();
    };

    const drawHeliosphere = (x: number, y: number, radius: number) => {
      const g = ctx.createRadialGradient(x, y, radius * 0.35, x, y, radius);
      g.addColorStop(0, "rgba(90,170,255,0.03)");
      g.addColorStop(0.65, "rgba(70,140,255,0.07)");
      g.addColorStop(1, "rgba(50,110,220,0.16)");
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = "rgba(130,200,255,0.4)";
      ctx.lineWidth = 1.4;
      ctx.stroke();
    };

    const drawSun = (x: number, y: number, s: number) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, 26 * s);
      g.addColorStop(0, "#fff8e8");
      g.addColorStop(0.35, "#ffcc44");
      g.addColorStop(1, "rgba(255,140,0,0)");
      ctx.beginPath();
      ctx.arc(x, y, 24 * s, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, 10 * s, 0, Math.PI * 2);
      ctx.fillStyle = "#ffe066";
      ctx.fill();
    };

    const drawPlanets = (sx: number, sy: number, scale: number) => {
      for (const p of PLANETS) {
        const angle = timeRef.current * 0.001 * p.speed;
        const px = sx + Math.cos(angle) * p.dist * scale;
        const py = sy + Math.sin(angle) * p.dist * scale * 0.38;
        ctx.beginPath();
        ctx.arc(px, py, p.size * scale, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(sx, sy, p.dist * scale, p.dist * scale * 0.38, 0, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255,255,255,0.055)";
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }
    };

    const drawFermiBubbles = (gx: number, gy: number, scale: number) => {
      for (const dir of [-1, 1]) {
        const cy = gy + dir * 150 * scale;
        ctx.beginPath();
        ctx.ellipse(gx, cy, 90 * scale, 170 * scale, 0, 0, Math.PI * 2);
        const g = ctx.createRadialGradient(gx, cy, 10, gx, cy, 170 * scale);
        g.addColorStop(0, "rgba(255,90,130,0.06)");
        g.addColorStop(1, "rgba(255,60,100,0.14)");
        ctx.fillStyle = g;
        ctx.fill();
        ctx.strokeStyle = "rgba(255,120,150,0.35)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    };

    const draw = () => {
      if (width === 0) return;
      const t = timeRef.current;
      const centerX = width / 2;
      const centerY = height / 2;

      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, width, height);
      drawStars();

      const mode = viewRef.current;
      if (mode === 0) {
        const gScale = Math.min(width, height) / 620;
        const gx = centerX;
        const gy = centerY;
        drawGalaxy(gx, gy, gScale);

        const orbitR = 210 * gScale;
        const galAngle = t * 0.00012;
        const sx = gx + Math.cos(galAngle) * orbitR;
        const sy = gy + Math.sin(galAngle) * orbitR * 0.4;

        ctx.beginPath();
        ctx.ellipse(gx, gy, orbitR, orbitR * 0.4, 0, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(100,180,255,0.12)";
        ctx.lineWidth = 1;
        ctx.stroke();

        drawHeliosphere(sx, sy, 55 * gScale);
        drawSun(sx, sy, 0.55 * Math.max(gScale, 0.7));
        drawPlanets(sx, sy, 0.32 * gScale);
      } else if (mode === 1) {
        const sx = centerX + Math.sin(t * 0.0002) * 20;
        const sy = centerY;
        const pScale = Math.min(1, width / 520, height / 330);
        drawHeliosphere(sx, sy, Math.min(width, height) * 0.42);
        drawSun(sx, sy, pScale);
        drawPlanets(sx, sy, pScale);
      } else {
        const scale = Math.min(width, height) / 800;
        drawFermiBubbles(centerX, centerY, scale);
        drawGalaxy(centerX, centerY, scale * 0.55);

        const orbitR = 120 * scale;
        const galAngle = t * 0.0001;
        const sx = centerX + Math.cos(galAngle) * orbitR;
        const sy = centerY + Math.sin(galAngle) * orbitR * 0.35;
        drawHeliosphere(sx, sy, 28 * scale);
        drawSun(sx, sy, 0.35 * Math.max(scale, 0.8));
        drawPlanets(sx, sy, 0.18 * scale);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(now - last, 64);
      last = now;
      if (!pausedRef.current) timeRef.current += dt;
      draw();
      frame = visible ? requestAnimationFrame(tick) : 0;
    };

    const start = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    intersectionObserver.observe(canvas);

    resize();
    start();

    return () => {
      visible = false;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
    };
  }, []);

  const reset = useCallback(() => {
    timeRef.current = 0;
    setView(0);
  }, []);

  const current = VIEWS[view];
  const buttonClass =
    "rounded-full border border-border bg-muted/50 px-3 py-1 text-xs text-foreground transition-colors hover:bg-muted";

  return (
    <figure className="not-prose my-6">
      <div className="ring-4 ring-muted overflow-hidden rounded-lg bg-black">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Animasi tata surya mengorbit lubang hitam di pusat galaksi Bima Sakti"
          className="block aspect-square w-full sm:aspect-[16/10]"
        />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" className={buttonClass} onClick={() => setPaused((p) => !p)}>
          {paused ? "Putar" : "Jeda"}
        </button>
        <button type="button" className={buttonClass} onClick={() => setView((v) => (v + 1) % VIEWS.length)}>
          Ganti tampilan
        </button>
        <button type="button" className={buttonClass} onClick={reset}>
          Atur ulang
        </button>
      </div>
      <figcaption className="mt-3 text-sm leading-relaxed text-muted-foreground">
        <span className="block text-xs font-medium uppercase tracking-wider text-foreground/70">
          {current.phase}
        </span>
        {current.text}
      </figcaption>
    </figure>
  );
}

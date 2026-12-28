import { useEffect, useRef } from "react";
import * as THREE from "three";

// soft dot texture drawn on canvas, no image file needed
function makeDotTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,.9)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

// light webgl background: drifting petals/sparkles, kept light for phones
export default function WebGLHero() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const isMobile = window.innerWidth < 640 || coarse;
    const saveData = !!(navigator.connection && navigator.connection.saveData);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      alpha: true,
      powerPreference: "low-power",
      stencil: false,
      depth: false,
    });
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.5),
    );
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      60,
      mount.clientWidth / Math.max(mount.clientHeight, 1),
      0.1,
      100,
    );
    camera.position.set(0, 0, 18);

    const tex = makeDotTexture();
    const palette = ["#ff8fb5", "#e91e63", "#ffc2d4", "#ecd27a", "#ff5c8a"].map(
      (c) => new THREE.Color(c),
    );

    function makeLayer(count, size, opacity) {
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      const base = [];
      for (let i = 0; i < count; i++) {
        const x = (Math.random() - 0.5) * 44;
        const y = (Math.random() - 0.5) * 26;
        const z = (Math.random() - 0.5) * 10 - 1;
        pos.set([x, y, z], i * 3);
        const c = palette[Math.floor(Math.random() * palette.length)];
        col.set([c.r, c.g, c.b], i * 3);
        base.push({
          x,
          y,
          z,
          phase: Math.random() * Math.PI * 2,
          speed: 0.5 + Math.random() * 1.2,
          sway: 0.4 + Math.random() * 1.1,
        });
      }
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
      const mat = new THREE.PointsMaterial({
        size,
        map: tex,
        transparent: true,
        opacity,
        vertexColors: true,
        depthWrite: false,
        sizeAttenuation: true,
      });
      const points = new THREE.Points(geo, mat);
      return { points, geo, base };
    }

    // fewer particles on phones, still looks soft
    const petals = makeLayer(isMobile ? 30 : 90, 0.55, 0.55);
    const sparkles = makeLayer(isMobile ? 10 : 28, 0.28, 0.5);
    scene.add(petals.points, sparkles.points);

    let mx = 0,
      my = 0,
      tx = 0,
      ty = 0;
    const onMove = (e) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (finePointer)
      window.addEventListener("pointermove", onMove, { passive: true });

    let resizeRaf = 0;
    const onResize = () => {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        const w = mount.clientWidth,
          h = mount.clientHeight;
        if (!w || !h) return;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      });
    };
    window.addEventListener("resize", onResize);

    function animateLayer(layer, t, drift) {
      const arr = layer.geo.attributes.position.array;
      for (let i = 0; i < layer.base.length; i++) {
        const b = layer.base[i];
        let yy = b.y + ((t * 0.4 * b.speed * drift) % 26);
        if (yy > 13) yy -= 26;
        arr[i * 3] = b.x + Math.sin(t * b.speed + b.phase) * b.sway;
        arr[i * 3 + 1] = yy + Math.sin(t * 0.5 * b.speed + b.phase) * 0.6;
        arr[i * 3 + 2] = b.z;
      }
      layer.geo.attributes.position.needsUpdate = true;
    }

    function renderFrame(t) {
      animateLayer(petals, t, 1);
      animateLayer(sparkles, t, 1.6);
      mx += (tx - mx) * 0.04;
      my += (ty - my) * 0.04;
      scene.rotation.y = mx * 0.18;
      scene.rotation.x = my * 0.12;
      petals.points.position.x = mx * 0.6;
      sparkles.points.position.x = mx * 1.1;
      renderer.render(scene, camera);
    }

    if (reduced || saveData) {
      // reduced motion: draw one frame only
      renderFrame(1.5);
    } else {
      // pause when hero is off screen or tab is hidden
      let running = true; // visible on screen
      let raf = 0;
      let last = performance.now();
      let elapsed = 0;
      const fpsCap = isMobile ? 33 : 22; // ms per frame (~30fps phone / ~45fps desktop)

      function tick(now) {
        raf = requestAnimationFrame(tick);
        if (!running || document.hidden) {
          last = now;
          return;
        }
        const dt = now - last;
        if (dt < fpsCap) return; // fps cap keeps cpu/gpu load down
        last = now;
        elapsed += dt / 1000;
        renderFrame(elapsed);
      }
      raf = requestAnimationFrame(tick);

      const io = new IntersectionObserver(
        ([entry]) => {
          running = entry.isIntersecting;
        },
        { threshold: 0.02 },
      );
      io.observe(mount);

      var cleanupLoop = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
      };
    }

    return () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      if (typeof cleanupLoop === "function") cleanupLoop();
      if (finePointer) window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
      [petals, sparkles].forEach((l) => {
        l.geo.dispose();
        l.points.material.dispose();
      });
      tex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount)
        mount.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden pointer-events-none"
    />
  );
}

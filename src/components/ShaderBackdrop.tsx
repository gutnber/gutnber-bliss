import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Fullscreen fragment-shader backdrop inspired by yutaabe.com.
 * Flowing fbm noise field with halftone dots + mouse-reactive ripple.
 * Sits absolutely behind content. Use `className` to position.
 */
export function ShaderBackdrop({
  className = "absolute inset-0 -z-10 opacity-60",
  accent = [0.55, 0.85, 0.45], // soft green to match marker
}: {
  className?: string;
  accent?: [number, number, number];
}) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: false,
      powerPreference: "low-power",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      u_time: { value: 0 },
      u_res: { value: new THREE.Vector2(1, 1) },
      u_mouse: { value: new THREE.Vector2(0.5, 0.5) },
      u_accent: { value: new THREE.Vector3(...accent) },
    };

    const material = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main(){
          vUv = uv;
          gl_Position = vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        varying vec2 vUv;
        uniform float u_time;
        uniform vec2 u_res;
        uniform vec2 u_mouse;
        uniform vec3 u_accent;

        // hash + value noise + fbm
        float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
        float noise(vec2 p){
          vec2 i = floor(p); vec2 f = fract(p);
          float a = hash(i);
          float b = hash(i + vec2(1.0,0.0));
          float c = hash(i + vec2(0.0,1.0));
          float d = hash(i + vec2(1.0,1.0));
          vec2 u = f*f*(3.0-2.0*f);
          return mix(a,b,u.x) + (c-a)*u.y*(1.0-u.x) + (d-b)*u.x*u.y;
        }
        float fbm(vec2 p){
          float v = 0.0; float a = 0.5;
          for(int i=0;i<5;i++){ v += a*noise(p); p *= 2.02; a *= 0.5; }
          return v;
        }

        void main(){
          vec2 uv = vUv;
          vec2 p = (gl_FragCoord.xy / u_res.xy);
          float aspect = u_res.x / u_res.y;
          vec2 q = vec2((p.x - 0.5) * aspect, p.y - 0.5);

          // flow field
          float t = u_time * 0.08;
          vec2 fp = q * 2.4 + vec2(t, -t*0.6);
          float n = fbm(fp + fbm(fp + t));

          // mouse ripple
          vec2 m = vec2((u_mouse.x - 0.5) * aspect, u_mouse.y - 0.5);
          float d = distance(q, m);
          float ripple = exp(-d * 4.0) * 0.35;
          n += ripple;

          // halftone dot grid
          float scale = 90.0;
          vec2 g = fract(p * vec2(scale * aspect, scale)) - 0.5;
          float dot_ = 1.0 - smoothstep(0.18, 0.38, length(g));
          float mask = smoothstep(0.35, 0.85, n);
          float dots = dot_ * mask;

          // contour lines from noise
          float lines = smoothstep(0.48, 0.5, fract(n * 6.0));
          lines *= 0.18;

          vec3 col = u_accent * (dots * 0.9 + lines);
          float a = clamp(dots * 0.85 + lines * 0.4 + ripple * 0.4, 0.0, 1.0);

          gl_FragColor = vec4(col, a);
        }
      `,
    });

    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    scene.add(mesh);

    function resize() {
      if (!mount) return;
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      renderer.setSize(w, h, false);
      uniforms.u_res.value.set(w, h);
    }
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    const onMove = (e: PointerEvent) => {
      const rect = mount.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = 1 - (e.clientY - rect.top) / rect.height;
      uniforms.u_mouse.value.set(x, y);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let raf = 0;
    const start = performance.now();
    let visible = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0 },
    );
    io.observe(mount);

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      uniforms.u_time.value = (performance.now() - start) / 1000;
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      mesh.geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [accent]);

  return <div ref={mountRef} className={className} aria-hidden />;
}

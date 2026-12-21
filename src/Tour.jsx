import React, { useEffect, useRef, useState } from "react";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { pg } from "./property";
import { finish } from "./finish";

export default function Tour({ hero = false, controller, motion = false }) {
  const auto = useRef(motion);
  auto.current = motion;
  const mount = useRef(),
    reset = useRef(),
    [status, set] = useState("loading");
  useEffect(() => {
    const host = mount.current,
      scene = new T.Scene(),
      camera = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 60);
    let renderer,
      disposed = false,
      frame = 0;
    function fallback() {
      if (!disposed) set("offline");
    }
    try {
      renderer = new T.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
    } catch {
      fallback();
      return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    host.appendChild(renderer.domElement);
    const orbit = new OrbitControls(camera, renderer.domElement);
    orbit.target.set(0, 1.15, 0);
    orbit.enablePan = false;
    orbit.enableZoom = !hero;
    orbit.minZoom = 0.77;
    orbit.maxZoom = 2.2;
    orbit.minPolarAngle = 0.08;
    orbit.maxPolarAngle = 1.44;
    orbit.minAzimuthAngle = -0.66;
    orbit.maxAzimuthAngle = 1.55;
    if (hero) renderer.domElement.style.touchAction = "pan-y";
    const place = (theta = 0.64, phi = 1.02) => {
      camera.position.setFromSphericalCoords(12, phi, theta).add(orbit.target);
      orbit.update();
    };
    place();
    const light = new T.DirectionalLight(0xfff4df, 2.35);
    light.position.set(4, 7, 4);
    light.castShadow = true;
    light.shadow.mapSize.set(1024, 1024);
    light.shadow.normalBias = 0.012;
    light.shadow.bias = -0.00015;
    const rim = new T.DirectionalLight(0xc6e9ff, 1.1);
    rim.position.set(-4, 2, -4);
    scene.add(light, rim, new T.HemisphereLight(0xfffcf0, 0xd6d4e7, 1.35));
    const draw = () => renderer.render(scene, camera);
    orbit.addEventListener("change", draw);
    const resize = new ResizeObserver(() => {
      const w = host.clientWidth,
        h = host.clientHeight;
      if (!w || !h) return;
      const aspect = w / h;
      const half = Math.max(3.4 / aspect, hero ? 3.57 : 3.47);
      Object.assign(camera, {
        left: -half * aspect,
        right: half * aspect,
        top: half,
        bottom: -half,
      });
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      draw();
    });
    resize.observe(host);
    let ready = false,
      visible = false,
      dragging = false,
      last = 0,
      idleUntil = 0,
      phase = 0,
      drift = 0,
      previous = 0;
    const observer = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
    });
    observer.observe(host);
    function glide(now) {
      if (disposed) return;
      drift = requestAnimationFrame(glide);
      if (
        !ready ||
        !visible ||
        !auto.current ||
        document.hidden ||
        dragging ||
        now < idleUntil ||
        now - last < 40
      ) {
        if (!auto.current) last = now;
        return;
      }
      phase += Math.min(now - last, 65) / 3100;
      last = now;
      const offset = 0.22 * Math.sin(phase);
      place(
        T.MathUtils.clamp(
          orbit.getAzimuthalAngle() + offset - previous,
          -0.65,
          1.54,
        ),
        orbit.getPolarAngle(),
      );
      previous = offset;
    }
    if (hero) drift = requestAnimationFrame(glide);
    orbit.addEventListener("start", () => {
      dragging = true;
    });
    orbit.addEventListener("end", () => {
      dragging = false;
      idleUntil = performance.now() + 3500;
    });
    function stop() {
      idleUntil = performance.now() + 3500;
      cancelAnimationFrame(frame);
    }
    function rotate(delta) {
      stop();
      const a = orbit.getAzimuthalAngle(),
        b = orbit.getPolarAngle();
      let target =
        delta === 0 ? 0.64 : T.MathUtils.clamp(a + delta, -0.64, 1.54);
      if (delta !== 0 && Math.abs(target - a) < 0.03) target = 0.64;
      if (!delta) {
        camera.zoom = 1;
        camera.updateProjectionMatrix();
      }
      const start = performance.now();
      const duration = matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 1
        : 430;
      function animate(now) {
        const t = Math.min(1, Math.max(0, (now - start) / duration)),
          v = t * t * (3 - 2 * t);
        place(a + (target - a) * v, b + ((delta ? b : 1.02) - b) * v);
        draw();
        if (t < 1) frame = requestAnimationFrame(animate);
      }
      frame = requestAnimationFrame(animate);
    }
    reset.current = () => rotate(0);
    if (controller) controller.current = rotate;
    orbit.addEventListener("start", stop);
    const release = (group) =>
      group.traverse((o) => {
        if (o.isMesh) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
    new GLTFLoader().load(
      pg.model,
      ({ scene: room }) => {
        if (disposed) return release(room);
        finish(room);
        room.traverse((o) => {
          if (o.isMesh) o.castShadow = o.receiveShadow = true;
        });
        scene.add(room);
        renderer.shadowMap.needsUpdate = true;
        draw();
        ready = true;
        set("ready");
      },
      undefined,
      fallback,
    );
    return () => {
      disposed = true;
      observer.disconnect();
      cancelAnimationFrame(drift);
      stop();
      if (controller) controller.current = null;
      resize.disconnect();
      orbit.dispose();
      release(scene);
      light.shadow.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [hero, controller]);
  return (
    <>
      <div
        ref={mount}
        className={hero ? "room-canvas" : "viewer"}
        hidden={status === "offline"}
        data-state={status}
      />
      {status !== "ready" && (
        <img
          src="media/room-poster.png"
          className="model-poster"
          alt="Twin room layout"
        />
      )}
      {!hero && status === "ready" && (
        <div className="spread">
          <small>Drag to rotate · Pinch or scroll to zoom</small>
          <button onClick={() => reset.current()}>Reset view</button>
        </div>
      )}
      {!hero && status === "offline" && (
        <p>3D is unavailable on this device. Showing the room layout.</p>
      )}
    </>
  );
}

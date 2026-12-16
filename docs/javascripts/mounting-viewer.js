// Interactive 3D assembly animation of a mounting accessory (LRS4000 and picoScan100 Mounting pages).
// Three.js and the model load when a viewer approaches the viewport. The GIF remains the fallback.
// Rendering follows the reviewed cad_to_gif review page: model, rotating beam, and moving parts.
(() => {
  const viewers = Array.from(document.querySelectorAll("[data-mounting-viewer]"));
  if (!viewers.length) {
    return;
  }
  const script = document.currentScript || document.querySelector('script[src*="mounting-viewer.js"]');
  const vendor = (file) => new URL(`vendor/three/${file}`, script.src).href;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let threePromise;
  const loadThree = () =>
    threePromise ||
    (threePromise = Promise.all([
      import(vendor("three.module.min.js")),
      import(vendor("OrbitControls.js")),
      import(vendor("GLTFLoader.js")),
      import(vendor("meshopt_decoder.module.js")),
    ]).then(([THREE, orbit, gltf, meshopt]) => ({
      THREE,
      OrbitControls: orbit.OrbitControls,
      GLTFLoader: gltf.GLTFLoader,
      MeshoptDecoder: meshopt.MeshoptDecoder,
    })));

  const hasWebGL = () => {
    try {
      const canvas = document.createElement("canvas");
      return Boolean(window.WebGLRenderingContext && (canvas.getContext("webgl2") || canvas.getContext("webgl")));
    } catch (error) {
      return false;
    }
  };

  const ease = (t) => t * t * (3 - 2 * t);

  // Emitted beam (cone widening with the divergence), receiving path (cylinder), and the vertical
  // apertures of 3D scanners, along the beam direction. Same geometry as the review page.
  function makeBeam(THREE, spec, scene) {
    const SEG = 28;
    const frustum = (d0, d1, dia0, dia1, off, col, op) => {
      const pos = [];
      const idx = [];
      for (const [d, dia] of [[d0, dia0], [d1, dia1]]) {
        for (let i = 0; i < SEG; i++) {
          const f = (i / SEG) * Math.PI * 2;
          pos.push(d, off + (dia / 2) * Math.sin(f), (dia / 2) * Math.cos(f));
        }
      }
      for (let i = 0; i < SEG; i++) {
        const j = (i + 1) % SEG;
        idx.push(i, j, SEG + j, i, SEG + j, SEG + i);
      }
      const g = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      return new THREE.Mesh(
        g,
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false }),
      );
    };
    const circle = (d, dia, off, col) => {
      const pos = [];
      for (let i = 0; i < 32; i++) {
        const f = (i / 32) * Math.PI * 2;
        pos.push(d, off + (dia / 2) * Math.sin(f), (dia / 2) * Math.cos(f));
      }
      return new THREE.LineLoop(
        new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)),
        new THREE.LineBasicMaterial({ color: col }),
      );
    };
    const s = spec.send;
    const rc = spec.receive;
    const R = spec.radius;
    const sendDia = (d) => s.height + Math.max(0, d - s.start) * s.slope;
    const group = new THREE.Group();
    group.matrixAutoUpdate = false;
    if (spec.paths) {
      group.add(frustum(rc.start, R, rc.height, rc.height, rc.offset, spec.colours.receive, spec.opacity.receive));
      group.add(frustum(s.start, R, s.height, sendDia(R), s.offset, spec.colours.send, spec.opacity.send));
      group.add(circle(R, sendDia(R), s.offset, spec.colours.edge));
      group.add(circle(s.start, s.height, s.offset, spec.colours.edge));
    }
    for (const f of spec.fans || []) {
      const L = R - f.apex;
      const pos = [f.apex, 0, 0];
      const idx = [];
      const n = 24;
      for (let i = 0; i < n; i++) {
        const a = THREE.MathUtils.degToRad(-f.down_deg + ((f.up_deg + f.down_deg) * i) / (n - 1));
        pos.push(f.apex + L * Math.cos(a), L * Math.sin(a), 0);
        if (i) {
          idx.push(0, i, i + 1);
        }
      }
      const g = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      group.add(
        new THREE.Mesh(
          g,
          new THREE.MeshBasicMaterial({ color: f.colour, transparent: true, opacity: f.opacity, side: THREE.DoubleSide, depthWrite: false }),
        ),
      );
      const e = new THREE.BufferGeometry().setAttribute(
        "position",
        new THREE.Float32BufferAttribute([...pos.slice(0, 6), ...pos.slice(0, 3), ...pos.slice(-3)], 3),
      );
      group.add(new THREE.LineSegments(e, new THREE.LineBasicMaterial({ color: f.colour })));
    }
    group.children.forEach((o) => {
      o.renderOrder = 2;
      o.frustumCulled = false;
    });
    scene.add(group);
    const V = (a) => new THREE.Vector3(...a);
    const C = V(spec.centre);
    const F = V(spec.forward);
    const S = V(spec.side);
    const N = V(spec.normal);
    const half = THREE.MathUtils.degToRad(spec.fov / 2);
    const dir = new THREE.Vector3();
    const across = new THREE.Vector3();
    const c = new THREE.Vector3();
    return (th, offset) => {
      group.visible = Math.abs(th) <= half + 1e-6;
      if (!group.visible) {
        return;
      }
      dir.copy(F).multiplyScalar(Math.cos(th)).addScaledVector(S, Math.sin(th));
      across.copy(dir).cross(N);
      group.matrix.makeBasis(dir, N, across).setPosition(c.copy(C).add(offset));
      group.matrixWorldNeedsUpdate = true;
    };
  }

  async function createViewer(root, stage, canvas) {
    const configUrl = new URL(root.dataset.mountingViewer, document.baseURI);
    const [lib, cfg] = await Promise.all([
      loadThree(),
      fetch(configUrl).then((r) => {
        if (!r.ok) {
          throw new Error(`Viewer settings not found (${r.status}).`);
        }
        return r.json();
      }),
    ]);
    const { THREE, OrbitControls, GLTFLoader, MeshoptDecoder } = lib;
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    const gltf = await loader.loadAsync(new URL(cfg.model, configUrl).href);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(cfg.background);
    scene.add(gltf.scene);
    const cam = new THREE.PerspectiveCamera(cfg.camera.fov, 1, 5, 8000);
    scene.add(cam);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8f969d, 1.25));
    const head = new THREE.DirectionalLight(0xffffff, 2.2);
    head.position.set(0.3, 0.6, 1);
    cam.add(head);
    const controls = new OrbitControls(cam, canvas);
    controls.enableDamping = !reduceMotion.matches;
    controls.dampingFactor = 0.12;
    controls.enablePan = false;
    controls.minDistance = cfg.camera.dist * 0.35;
    controls.maxDistance = cfg.camera.dist * 3;

    // Model nodes are named "<group>__<n>"; the exploded view moves each group by its offset.
    const V = (a) => new THREE.Vector3(...a);
    const parts = [];
    const groupOrder = Object.keys(cfg.explode);
    gltf.scene.traverse((o) => {
      const m = /^(.+?)__/.exec(o.name || "");
      if (m && cfg.explode[m[1]] && !parts.some((q) => q.obj === o.parent)) {
        parts.push({ obj: o, base: o.position.clone(), off: V(cfg.explode[m[1]]), group: m[1] });
      }
    });
    const sensorOff = V(cfg.explode.sensor || [0, 0, 0]);
    const beam = makeBeam(THREE, cfg.beam, scene);
    let amount = 0;
    let animationElapsed = 0;
    let animation = true;
    let uniformParts = false;
    let from = 0;
    let to = 0;
    let t0 = 0;
    let camFrom = 1;
    let camTo = 1;
    const DUR = 700;
    const tmp = new THREE.Vector3();
    const off = new THREE.Vector3();
    const start = performance.now();

    const pose = (c = cfg.camera) => {
      const a = THREE.MathUtils.degToRad(c.az);
      const e = THREE.MathUtils.degToRad(c.el);
      const f = V(c.focus);
      cam.position.set(f.x + c.dist * Math.sin(a) * Math.cos(e), f.y + c.dist * Math.sin(e), f.z + c.dist * Math.cos(a) * Math.cos(e));
      cam.up.set(0, 1, 0);
      cam.fov = c.fov;
      cam.updateProjectionMatrix();
      controls.target.copy(f);
      controls.update();
    };
    pose();

    // The approved 2D originals mark the holes used to mount the bracket to the
    // application. Project those pixels onto the CAD model once, then attach the
    // green rings to the same mesh so they remain correct while the viewer moves.
    const marks = cfg.mountingMarks;
    if (marks?.pixels?.length) {
      pose(marks.camera || cfg.camera);
      gltf.scene.updateMatrixWorld(true);
      cam.updateMatrixWorld(true);
      const raycaster = new THREE.Raycaster();
      const material = new THREE.MeshBasicMaterial({
        color: 0x18a957,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.95,
        depthTest: false,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      });
      const width = marks.size?.[0] || 640;
      const height = marks.size?.[1] || 640;
      const rayAt = (x, y) => {
        raycaster.setFromCamera(new THREE.Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), cam);
        return raycaster;
      };
      marks.pixels.forEach(([x, y]) => {
        const centerRay = rayAt(x, y).ray.clone();
        let hit;
        for (let radius = 0; radius <= 20 && !hit; radius += 4) {
          const samples = radius ? 16 : 1;
          for (let i = 0; i < samples; i++) {
            const a = (i / samples) * Math.PI * 2;
            const near = rayAt(x + Math.cos(a) * radius, y + Math.sin(a) * radius);
            const found = near.intersectObject(gltf.scene, true)[0];
            if (found?.face) {
              hit = found;
              break;
            }
          }
        }
        if (!hit) {
          console.warn(`Mounting mark at ${x}, ${y} could not be projected onto ${cfg.model}.`);
          return;
        }
        const worldNormal = hit.face.normal
          .clone()
          .applyMatrix3(new THREE.Matrix3().getNormalMatrix(hit.object.matrixWorld))
          .normalize();
        const worldPoint = centerRay.at(hit.distance, new THREE.Vector3()).addScaledVector(worldNormal, 0.6);
        const inverseWorld = new THREE.Matrix4().copy(hit.object.matrixWorld).invert();
        const localNormal = worldNormal.clone().transformDirection(inverseWorld);
        const marker = new THREE.Group();
        marker.name = "application_mounting_mark";
        marker.position.copy(hit.object.worldToLocal(worldPoint));
        marker.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), localNormal);
        marker.scale.set(
          1 / (hit.object.scale.x || 1),
          1 / (hit.object.scale.y || 1),
          1 / (hit.object.scale.z || 1),
        );
        const ring = new THREE.Mesh(new THREE.RingGeometry(5.5, 8.0, 32), material);
        ring.renderOrder = 4;
        marker.add(ring);
        const dot = new THREE.Mesh(new THREE.SphereGeometry(4.5, 16, 12), material);
        dot.renderOrder = 4;
        marker.add(dot);
        hit.object.add(marker);
      });
      pose();
    }

    let running = false;
    let visible = true;
    let previousFrame = performance.now();
    const partAmounts = new Map();
    const progress = (value) => ease(Math.min(1, Math.max(0, value)));
    const assemblyAmounts = (elapsed) => {
      const count = Math.max(1, groupOrder.length);
      const stagger = 650;
      const moveDuration = 1050;
      const assembleEnd = 600 + (count - 1) * stagger + moveDuration;
      const holdEnd = assembleEnd + 1900;
      const cycleDuration = holdEnd + (count - 1) * stagger + moveDuration + 600;
      const phase = elapsed % cycleDuration;
      for (let i = 0; i < count; i++) {
        const group = groupOrder[i];
        const assemble = 1 - progress((phase - 600 - i * stagger) / moveDuration);
        let value = assemble;
        if (phase >= holdEnd) {
          value = progress((phase - holdEnd - (count - 1 - i) * stagger) / moveDuration);
        }
        partAmounts.set(group, value);
      }
      return partAmounts.get("sensor") || 0;
    };
    const frame = (now) => {
      if (animation) {
        animationElapsed += Math.max(0, now - previousFrame);
      }
      previousFrame = now;
      if (animation) {
        amount = assemblyAmounts(animationElapsed);
      } else if (amount !== to) {
        const k = reduceMotion.matches ? 1 : Math.min(1, (now - t0) / DUR);
        const e = ease(k);
        amount = k >= 1 ? to : from + (to - from) * e;
        tmp.copy(cam.position).sub(controls.target).setLength(camFrom + (camTo - camFrom) * e);
        cam.position.copy(controls.target).add(tmp);
      }
      controls.update();
      if (animation || !uniformParts) {
        parts.forEach((p) => p.obj.position.copy(p.base).addScaledVector(p.off, partAmounts.get(p.group) || 0));
      } else {
        parts.forEach((p) => p.obj.position.copy(p.base).addScaledVector(p.off, amount));
      }
      // Reduced motion: the beam stands still in the scan direction.
      const th = reduceMotion.matches ? 0 : -Math.PI + 2 * Math.PI * (((now - start) / 1000 / cfg.beam.period_s) % 1);
      beam(th, off.copy(sensorOff).multiplyScalar(uniformParts ? amount : partAmounts.get("sensor") || 0));
      renderer.render(scene, cam);
    };
    const loop = (now) => {
      if (!running) {
        return;
      }
      frame(now);
      requestAnimationFrame(loop);
    };
    const setRunning = (on) => {
      if (on && !running) {
        running = true;
        requestAnimationFrame(loop);
      } else if (!on) {
        running = false;
      }
    };
    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      setRunning(visible && root.classList.contains("is-3d"));
    }).observe(stage);
    const resize = () => {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      if (!w || !h) {
        return;
      }
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
      frame(performance.now());
    };
    new ResizeObserver(resize).observe(stage);
    resize();

    // Keyboard: arrow keys orbit, + and - zoom, Home or R resets the view.
    const orbit = (dAz, dEl) => {
      tmp.copy(cam.position).sub(controls.target);
      const sph = new THREE.Spherical().setFromVector3(tmp);
      sph.theta += dAz;
      sph.phi = Math.min(Math.PI - 0.05, Math.max(0.05, sph.phi + dEl));
      cam.position.copy(controls.target).add(tmp.setFromSpherical(sph));
    };
    const zoom = (factor) => {
      tmp.copy(cam.position).sub(controls.target);
      const d = Math.min(controls.maxDistance, Math.max(controls.minDistance, tmp.length() * factor));
      cam.position.copy(controls.target).add(tmp.setLength(d));
    };
    canvas.addEventListener("keydown", (event) => {
      const step = THREE.MathUtils.degToRad(10);
      const actions = {
        ArrowLeft: () => orbit(-step, 0),
        ArrowRight: () => orbit(step, 0),
        ArrowUp: () => orbit(0, -step),
        ArrowDown: () => orbit(0, step),
        "+": () => zoom(0.85),
        "=": () => zoom(0.85),
        "-": () => zoom(1 / 0.85),
        Home: () => api.reset(),
        r: () => api.reset(),
        R: () => api.reset(),
      };
      const action = actions[event.key];
      if (action) {
        event.preventDefault();
        action();
        frame(performance.now());
      }
    });

    const api = {
      reset: () => {
        animation = false;
        uniformParts = true;
        animationElapsed = 0;
        amount = from = to = 0;
        pose();
        frame(performance.now());
      },
      start: () => setRunning(visible),
      stop: () => setRunning(false),
      playAnimation: (on) => {
        if (animation === on) return;
        animation = on;
        previousFrame = performance.now();
        if (on) {
          if (uniformParts) animationElapsed = 0;
          uniformParts = false;
          assemblyAmounts(animationElapsed);
        } else {
          uniformParts = false;
        }
        frame(previousFrame);
      },
      explode: (on) => {
        animation = false;
        uniformParts = true;
        from = amount;
        to = on ? 1 : 0;
        t0 = performance.now();
        const d = cam.position.distanceTo(controls.target);
        camFrom = d;
        camTo = on ? d * 1.35 : d / 1.35;
        frame(performance.now());
      },
    };
    return api;
  }

  const button = (label, extra = {}) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "mounting-viewer__button";
    b.textContent = label;
    Object.entries(extra).forEach(([k, v]) => b.setAttribute(k, v));
    return b;
  };

  for (const root of viewers) {
    const figure = root.querySelector(".product-scans");
    const picture = figure && figure.querySelector("picture");
    if (!picture) {
      continue;
    }
    const name = root.dataset.mountingViewerName || "accessory";
    const stage = document.createElement("div");
    stage.className = "mounting-viewer__stage";
    picture.before(stage);
    stage.append(picture);
    const canvas = document.createElement("canvas");
    canvas.className = "mounting-viewer__canvas";
    canvas.tabIndex = 0;
    canvas.hidden = true;
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", `3D view of the ${name}. Arrow keys rotate, plus and minus zoom, R resets the view.`);
    stage.append(canvas);

    const bar = document.createElement("div");
    bar.className = "mounting-viewer__bar";
    const explode = button("Exploded view", { "aria-pressed": "false" });
    const animation = button("Pause animation", { "aria-pressed": "true" });
    const note = document.createElement("p");
    note.className = "mounting-viewer__note";
    note.setAttribute("aria-live", "polite");
    [animation, explode].forEach((b) => (b.hidden = true));
    bar.append(animation, explode);
    stage.after(bar, note);

    if (!hasWebGL()) {
      bar.hidden = true;
      note.textContent = "The 3D view needs WebGL, which this browser does not provide. The animation shows all steps.";
      continue;
    }

    let viewer;
    let loading;
    const show3d = async (focus = false) => {
      if (viewer || loading) return;
      loading = true;
      note.textContent = "Loading the 3D assembly animation…";
      try {
        canvas.hidden = false;
        viewer = await createViewer(root, stage, canvas);
      } catch (error) {
        canvas.hidden = true;
        note.textContent = "The 3D model could not be loaded. The animation shows all steps.";
        console.warn(error);
        loading = false;
        return;
      }
      root.classList.add("is-3d");
      picture.hidden = true;
      [animation, explode].forEach((b) => (b.hidden = false));
      note.textContent = "Drag to rotate while the parts move. Pinch or scroll to zoom; arrow keys rotate, + and − zoom, R resets.";
      viewer.start();
      if (focus) canvas.focus({ preventScroll: true });
      loading = false;
    };
    animation.addEventListener("click", () => {
      const on = animation.getAttribute("aria-pressed") !== "true";
      animation.setAttribute("aria-pressed", String(on));
      animation.textContent = on ? "Pause animation" : "Play animation";
      explode.setAttribute("aria-pressed", "false");
      viewer?.playAnimation(on);
    });
    explode.addEventListener("click", () => {
      const on = explode.getAttribute("aria-pressed") !== "true";
      explode.setAttribute("aria-pressed", String(on));
      animation.setAttribute("aria-pressed", "false");
      animation.textContent = "Play animation";
      viewer?.explode(on);
    });

    if (reduceMotion.matches) {
      bar.hidden = true;
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) {
            observer.disconnect();
            show3d();
          }
        },
        { rootMargin: "300px" },
      );
      observer.observe(stage);
    }
  }
})();

// Roll, pitch, and yaw explainer on the Coordinate System page (shared-features/coordinate-system.md).
// Convention (also used by the Mounting Simulator): right-handed sensor frame, x forward, y left, z up;
// roll about x, pitch about y, yaw about z, in degrees, positive by the right-hand rule;
// R = Rz(yaw) · Ry(pitch) · Rx(roll).
// Layers: world axes (SVG), sensor CAD model (WebGL, optional), body axes (SVG). Without WebGL or the model,
// a drawn cylinder replaces the CAD model.
(() => {
  const rad = (deg) => (deg * Math.PI) / 180;

  // Rotation matrix (row-major 3 x 3) for roll, pitch, yaw in degrees.
  const rotationMatrix = (roll, pitch, yaw) => {
    const [cr, sr] = [Math.cos(rad(roll)), Math.sin(rad(roll))];
    const [cp, sp] = [Math.cos(rad(pitch)), Math.sin(rad(pitch))];
    const [cy, sy] = [Math.cos(rad(yaw)), Math.sin(rad(yaw))];
    return [
      [cy * cp, cy * sp * sr - sy * cr, cy * sp * cr + sy * sr],
      [sy * cp, sy * sp * sr + cy * cr, sy * sp * cr - cy * sr],
      [-sp, cp * sr, cp * cr],
    ];
  };
  const apply = (m, v) => m.map((row) => row[0] * v[0] + row[1] * v[1] + row[2] * v[2]);

  const api = { rotationMatrix, apply };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  if (typeof document === "undefined") {
    return;
  }
  const script = document.currentScript || document.querySelector('script[src*="rpy-explainer.js"]');

  const NS = "http://www.w3.org/2000/svg";
  const el = (name, attrs = {}, text) => {
    const node = document.createElementNS(NS, name);
    Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
    if (text !== undefined) {
      node.textContent = text;
    }
    return node;
  };

  // Fixed oblique camera looking at the origin from the front left and above.
  const AZ = rad(35);
  const EL = rad(22);
  const RIGHT = [-Math.sin(AZ), Math.cos(AZ), 0];
  const UP = [-Math.sin(EL) * Math.cos(AZ), -Math.sin(EL) * Math.sin(AZ), Math.cos(EL)];
  const VIEW = [Math.cos(EL) * Math.cos(AZ), Math.cos(EL) * Math.sin(AZ), Math.sin(EL)];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const SCALE = 86;
  const project = (p) => [160 + SCALE * dot(p, RIGHT), 120 - SCALE * dot(p, UP)];

  // Compact multiScan270-like body. It is generated as a faceted cylinder so every part rotates
  // with the coordinate frame instead of pretending that a product photo is a 3D object.
  const SEGMENTS = 320;
  const point = (radius, angle, z) => [radius * Math.cos(angle), radius * Math.sin(angle), z];
  const SENSOR_FACES = [];
  const addCylinder = (z0, z1, radius, cls) => {
    for (let i = 0; i < SEGMENTS; i++) {
      const a0 = (i / SEGMENTS) * Math.PI * 2;
      const a1 = ((i + 1) / SEGMENTS) * Math.PI * 2;
      const a = (a0 + a1) / 2;
      SENSOR_FACES.push({
        v: [point(radius, a0, z0), point(radius, a1, z0), point(radius, a1, z1), point(radius, a0, z1)],
        normal: [Math.cos(a), Math.sin(a), 0],
        cls,
      });
    }
  };
  addCylinder(-0.5, -0.24, 0.55, "rpy-explainer__base");
  addCylinder(-0.24, -0.1, 0.59, "rpy-explainer__ring");
  addCylinder(-0.1, 0.63, 0.54, "rpy-explainer__face");
  for (const [z, normal, cls] of [[-0.5, [0, 0, -1], "rpy-explainer__base"], [0.63, [0, 0, 1], "rpy-explainer__top"]]) {
    for (let i = 0; i < SEGMENTS; i++) {
      const a0 = (i / SEGMENTS) * Math.PI * 2;
      const a1 = ((i + 1) / SEGMENTS) * Math.PI * 2;
      SENSOR_FACES.push({ v: [[0, 0, z], point(0.54, a0, z), point(0.54, a1, z)], normal, cls });
    }
  }
  const FRONT_SEGMENTS = 50;
  for (let i = 0; i < FRONT_SEGMENTS; i++) {
    const a0 = -0.31 + (i / FRONT_SEGMENTS) * 0.62;
    const a1 = -0.31 + ((i + 1) / FRONT_SEGMENTS) * 0.62;
    SENSOR_FACES.push({
      v: [point(0.551, a0, -0.42), point(0.551, a1, -0.42), point(0.551, a1, -0.14), point(0.551, a0, -0.14)],
      normal: [Math.cos((a0 + a1) / 2), Math.sin((a0 + a1) / 2), 0],
      cls: "rpy-explainer__front",
    });
  }
  const AXES = [
    { name: "x", dir: [1, 0, 0], cls: "x" },
    { name: "y", dir: [0, 1, 0], cls: "y" },
    { name: "z", dir: [0, 0, 1], cls: "z" },
  ];

  const draw = (layers, roll, pitch, yaw, withBody) => {
    const m = rotationMatrix(roll, pitch, yaw);
    layers.under.replaceChildren();
    layers.over.replaceChildren();
    const line = (svg, a, b, cls, label) => {
      const [x1, y1] = project(a);
      const [x2, y2] = project(b);
      svg.append(el("line", { x1, y1, x2, y2, class: cls, "marker-end": "url(#rpy-arrow)" }));
      if (label) {
        const [lx, ly] = project(b.map((c) => c * 1.12));
        svg.append(el("text", { x: lx, y: ly + 4, class: `${cls} rpy-explainer__label` }, label));
      }
    };
    const defs = el("defs");
    const marker = el("marker", { id: "rpy-arrow", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto-start-reverse" });
    marker.append(el("path", { d: "M0 0 10 5 0 10z", fill: "context-stroke" }));
    defs.append(marker);
    layers.under.append(defs);
    // World axes: thin and grey, fixed, behind the sensor.
    AXES.forEach((a) => line(layers.under, [0, 0, 0], a.dir.map((c) => c * 1.25), "rpy-explainer__world", `${a.name}₀`));
    if (withBody) {
      // Fallback body without WebGL: back faces are culled and the facets are painted farthest first.
      const faces = SENSOR_FACES.map((face) => {
        const n = apply(m, face.normal);
        const points = face.v.map((p) => apply(m, p));
        return { ...face, n, points, depth: points.reduce((sum, p) => sum + dot(p, VIEW), 0) / points.length };
      })
        .filter((face) => dot(face.n, VIEW) > 0)
        .sort((a, b) => a.depth - b.depth);
      for (const face of faces) {
        const light = 0.58 + 0.42 * Math.max(0, dot(face.n, [0.4, 0.3, 0.87]));
        const d = face.points.map((p) => project(p).join(" ")).join(" L ");
        layers.under.append(el("path", {
          d: `M ${d} Z`,
          class: face.cls,
          style: `opacity: ${face.cls === "rpy-explainer__front" ? 1 : light.toFixed(2)}`,
        }));
      }
      const front = apply(m, [1, 0, 0]);
      if (dot(front, VIEW) > 0.15) {
        const [x, y] = project(apply(m, [0.556, 0, -0.28]));
        layers.under.append(el("text", { x, y, class: "rpy-explainer__brand" }, "SICK"));
      }
    }
    // Body axes: they turn with the sensor and stay in front of it.
    AXES.forEach((a) => line(layers.over, [0, 0, 0], apply(m, a.dir).map((c) => c * 1.05), `rpy-explainer__axis rpy-explainer__axis--${a.cls}`, a.name));
  };

  // WebGL sensor model (SICK Omniverse CAD, see cad-to-gif usd-to-glb): metres, glTF Y up. It is drawn between
  // the world axes and the body axes with the same orthographic projection as the SVG layers.
  const MODEL_SCALE = 12;
  const loadModel = async (root, canvas) => {
    const vendor = (file) => new URL(`vendor/three/${file}`, script.src).href;
    const [THREE, { GLTFLoader }, { MeshoptDecoder }] = await Promise.all([
      import(vendor("three.module.min.js")),
      import(vendor("GLTFLoader.js")),
      import(vendor("meshopt_decoder.module.js")),
    ]);
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    const gltf = await loader.loadAsync(new URL(root.dataset.rpyModel, document.baseURI).href);
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setClearColor(0x000000, 0);
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-160 / SCALE, 160 / SCALE, 120 / SCALE, -120 / SCALE, -20, 20);
    camera.up.set(...UP);
    camera.position.set(...VIEW.map((c) => c * 5));
    camera.lookAt(0, 0, 0);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x60656b, 1.6));
    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(0.4, 0.3, 0.87);
    const fill = new THREE.DirectionalLight(0xffffff, 0.8);
    fill.position.set(...VIEW);
    scene.add(key, fill);
    gltf.scene.traverse((o) => {
      if (o.material) {
        o.material.metalness = 0;
        o.material.roughness = 0.55;
      }
    });
    const holder = new THREE.Group();
    holder.rotation.x = Math.PI / 2;
    holder.add(gltf.scene);
    const body = new THREE.Group();
    body.matrixAutoUpdate = false;
    body.add(holder);
    scene.add(body);
    let pose = [0, 0, 0];
    let pending = 0;
    const render = () => {
      pending = 0;
      const size = Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2));
      if (size && canvas.width !== size) {
        renderer.setSize(size, Math.round((size * 240) / 320), false);
      }
      const m = rotationMatrix(...pose);
      const s = MODEL_SCALE;
      body.matrix.set(
        m[0][0] * s, m[0][1] * s, m[0][2] * s, 0,
        m[1][0] * s, m[1][1] * s, m[1][2] * s, 0,
        m[2][0] * s, m[2][1] * s, m[2][2] * s, 0,
        0, 0, 0, 1,
      );
      body.matrixWorldNeedsUpdate = true;
      renderer.render(scene, camera);
    };
    new ResizeObserver(() => (pending ||= requestAnimationFrame(render))).observe(canvas);
    return (roll, pitch, yaw) => {
      pose = [roll, pitch, yaw];
      pending ||= requestAnimationFrame(render);
    };
  };

  const hasWebGL = () => {
    try {
      const probe = document.createElement("canvas");
      return Boolean(window.WebGLRenderingContext && (probe.getContext("webgl2") || probe.getContext("webgl")));
    } catch (error) {
      return false;
    }
  };

  for (const root of document.querySelectorAll("[data-rpy-explainer]")) {
    const over = root.querySelector("svg");
    const stage = document.createElement("div");
    stage.className = "rpy-explainer__stage";
    over.before(stage);
    const under = el("svg", { class: "rpy-explainer__view rpy-explainer__view--under", viewBox: over.getAttribute("viewBox"), "aria-hidden": "true" });
    const canvas = document.createElement("canvas");
    canvas.className = "rpy-explainer__canvas";
    canvas.setAttribute("aria-hidden", "true");
    canvas.hidden = true;
    stage.append(under, canvas, over);
    const layers = { under, over };
    let model = null;
    const inputs = {
      roll: root.querySelector('[data-rpy="roll"]'),
      pitch: root.querySelector('[data-rpy="pitch"]'),
      yaw: root.querySelector('[data-rpy="yaw"]'),
    };
    const outputs = Object.fromEntries(Object.keys(inputs).map((k) => [k, root.querySelector(`[data-rpy-value="${k}"]`)]));
    const steppers = [];
    for (const [axis, input] of Object.entries(inputs)) {
      const controls = document.createElement("div");
      controls.className = "rpy-explainer__slider";
      input.before(controls);
      for (const direction of [-1, 1]) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "mounting-viewer__button";
        button.textContent = direction < 0 ? "−" : "+";
        button.setAttribute("aria-label", `${direction < 0 ? "Decrease" : "Increase"} ${axis} by 1 degree`);
        button.setAttribute("aria-controls", input.id);
        button.addEventListener("click", () => {
          if (direction < 0) input.stepDown();
          else input.stepUp();
          input.dispatchEvent(new Event("input", { bubbles: true }));
        });
        controls.append(button);
        if (direction < 0) controls.append(input);
        steppers.push({ button, input, direction });
      }
    }
    const forward = root.querySelector("[data-rpy-forward]");
    const gimbalLock = root.querySelector("[data-rpy-gimbal-lock]");
    const update = () => {
      const v = Object.fromEntries(Object.entries(inputs).map(([k, input]) => [k, Number(input.value)]));
      Object.entries(outputs).forEach(([k, out]) => (out.textContent = `${v[k]}°`));
      for (const { button, input, direction } of steppers) {
        button.disabled = direction < 0
          ? Number(input.value) <= Number(input.min)
          : Number(input.value) >= Number(input.max);
      }
      gimbalLock.hidden = Math.abs(v.pitch) !== 90;
      draw(layers, v.roll, v.pitch, v.yaw, !model);
      if (model) {
        model(v.roll, v.pitch, v.yaw);
      }
      const x = apply(rotationMatrix(v.roll, v.pitch, v.yaw), [1, 0, 0]).map((c) => (Math.abs(c) < 5e-4 ? 0 : c).toFixed(3));
      forward.textContent = `(${x.join(", ")})`;
    };
    Object.values(inputs).forEach((input) => input.addEventListener("input", update));
    root.querySelector("[data-rpy-reset]").addEventListener("click", () => {
      Object.values(inputs).forEach((input) => (input.value = 0));
      update();
    });
    root.hidden = false;
    update();
    // The drawn body stays as the fallback if WebGL or the model is not available.
    if (root.dataset.rpyModel && script && hasWebGL()) {
      canvas.hidden = false;
      loadModel(root, canvas)
        .then((setPose) => {
          model = setPose;
          root.classList.add("rpy-explainer--model");
          update();
        })
        .catch(() => {
          canvas.hidden = true;
        });
    }
  }
})();

import { races, model } from "./race-model.js";

const $ = selector => document.querySelector(selector);
const canvas = $("canvas");
const scene = $(".scene");
const scrub = $("#scrub");
const select = $("select");
const play = $("#play");
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
// toLocaleString loads its language data first, which slow phones feel.
const number = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/, ",");
function clock(t) {
  const tenths = Math.round(t * 10);
  return Math.floor(tenths / 600) + ":" + ((tenths % 600) / 10).toFixed(1).padStart(4, "0");
}
const { sin, cos, PI } = Math;
// Set in the page's head, for phones with little memory or an old Android.
const weak = document.documentElement.classList.contains("lite");
function fill(element, children) {
  element.textContent = "";
  element.append(...children);
}

// Build the static scenery once per course. Positions and colours are interleaved.
// Material 1 adds grass grain, 2 fills the stands, 3 shades the sky.
// It stops at every "yield", so the work can be spread out while the page loads.
function* landscape({ point, lap, straight, turn, radius }, finish) {
  let vertices = new Float32Array(1 << 19);
  let n = 0;
  function vertex(p, colour, material) {
    vertices[n++] = p[0];
    vertices[n++] = p[1];
    vertices[n++] = p[2];
    vertices[n++] = colour >> 16;
    vertices[n++] = (colour >> 8) & 255;
    vertices[n++] = colour & 255;
    vertices[n++] = material;
  }
  function triangle(a, b, c, colour, material = 0) {
    if (n + 50 > vertices.length) {
      const larger = new Float32Array(vertices.length * 2);
      larger.set(vertices);
      vertices = larger;
    }
    vertex(a, colour, material);
    vertex(b, colour, material);
    vertex(c, colour, material);
  }
  function panel(a, b, c, d, colour, material) {
    triangle(a, b, c, colour, material);
    triangle(a, c, d, colour, material);
  }
  const at = (s, offset, height) => {
    const p = point(finish + s, offset);
    return [p.x, p.y + height, p.z];
  };
  function band(s, t, w, h, v, k, colour, material) {
    panel(at(s, w, h), at(t, w, h), at(t, v, k), at(s, v, k), colour, material);
  }
  const stride = weak ? 10 : 5;
  for (let s = 0; s < lap; s += stride) {
    yield;
    const t = Math.min(s + stride, lap);
    band(s, t, -10, 0, 10, 0, s % 20 < 10 ? 0x8acd51 : 0x80c44c, 1);
    for (const side of [-1, 1]) {
      const w = side * 10;
      band(s, t, w, 0, w * 1.8, -0.3, 0x60aa50, 1);
      band(s, t, w * 1.8, -0.3, w * 3, -6, 0x529250);
      band(s, t, w, 0.9, w, 1.09, 0xe9faff);
      band(s, t, w, 1.09, w - 0.15, 1.09, 0xffffff);
      band(s, t, w, 0.41, w, 0.48, 0xc6e2dd);
      band(s, s + 0.13, w, 0, w, 1, 0xf8ffff);
      band(s, t, w - side * 0.65, 0.015, w - side * 0.85, 0.015, 0x64a445);
      band(s, t, w * 1.45, 0, w * 1.45, 1.35, 0x28735a);
      band(s, t, w * 1.45, 1.35, w * 1.6, 1.35, 0x5ba942);
    }
  }
  // The finish line, striped posts, and striped distance poles.
  band(-0.18, 0.18, -10, 0.025, 10, 0.025, 0xffffff);
  for (let s = 0; s < lap; s += 100) {
    for (const w of [-10.4, 10.4]) {
      for (let i = 0; i < (s ? 6 : 12); i++) {
        const colour = i % 2 ? 0xffffff : s ? 0xe55168 : 0x3d3a8c;
        const size = s ? 0.12 : 0.35;
        band(-s - size, -s + size, w, i / 2, w, (i + 1) / 2, colour);
        band(-s, -s, w - size, i / 2, w + size, (i + 1) / 2, colour);
      }
    }
  }
  // Tiered grandstands with glass boxes, cantilevered roofs and pennants.
  for (let s = -straight + 18; s < -20; s += 26) {
    const t = s + 25.7;
    const top = 15 + (s > -straight * 0.75 && s < -straight * 0.2 ? 5 : 0);
    band(s, t, 18, -2, 18, 2, 0xd2e1ea);
    band(s, t, 18, 2, 34, top - 5, 0x31516c, 2);
    band(s, t, 34, top - 5, 34, top, 0x4681a0);
    band(s, t, 33, top - 5, 33, top - 4, 0xfafbff);
    band(s, t, 33, top - 1, 20, top + 2, 0x344966);
    band(s, t, 20, top + 2, 20, top + 3, 0xffffff);
    band(s, t, 20, top + 3, 42, top + 1, 0x98bcd0);
    band(s, s + 0.65, 26, 0, 26, top + 1, 0xffffff);
    band(s, s + 0.25, 26, top, 26, top + 7, 0xf6f9ed);
    band(s, s + 4, 26, top + 5, 26, top + 7, s % 4 ? 0xee60a1 : 0xf0ed41);
  }

  // Faceted trees and overlapping ridgelines.
  let seed = 25;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function crown(x, y, z, r, h, colours) {
    const base = a => [x + cos(a) * r, y, z + sin(a) * r];
    for (let i = 0; i < 7; i++) {
      triangle(base(i * 2 * PI / 7), base((i + 1) * 2 * PI / 7),
        [x, y + h, z], colours[i % colours.length]);
    }
  }
  for (let s = 0; s < lap; s += weak ? 12 : 6) {
    yield;
    const [x, y, z] = at(s, 36 + rand() * 24, -4);
    const h = 8 + rand() * 12;
    crown(x, y, z, 8, h, [0x25766b, 0x369368, 0x4ba264]);
    crown(x, y + h * 0.35, z, 6, h * 0.85, [0x388b65, 0x47a65a, 0x6ebf54]);
    if (s % 48 < 20) {
      const [a, b, c] = at(s, -40 - rand() * 15, -4);
      crown(a, b, c, 9, 11 + rand() * 6, [0x36845a, 0x59a64a, 0x72b34c]);
    }
  }
  for (let i = 0; i < 64; i++) {
    const a = i * PI / 32;
    crown(-straight / 2 + 920 * cos(a), -35, turn * radius + 920 * sin(a),
      140 + 160 * rand(), 68 + 76 * rand(), [0x427d89, 0x5ca8a2, 0x539595]);
  }
  const ground = -0.6;
  panel([-1600, ground, -1600], [-1600, ground, 1600], [1600, ground, 1600], [1600, ground, -1600], 0x78b262, 1);
  // The sky: one triangle over the whole screen, drawn last.
  for (const corner of [[-1, -1, 0], [3, -1, 0], [-1, 3, 0]]) vertex(corner, 0, 3);
  return vertices.subarray(0, n);
}

const pause = () => new Promise(resolve => setTimeout(resolve));

function renderer(gl) {
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  const program = gl.createProgram();
  const shaders = [];
  function shader(type, code) {
    const obj = gl.createShader(type);
    gl.shaderSource(obj, "#version 300 es\nprecision highp float;\n" + code);
    gl.compileShader(obj);
    gl.attachShader(program, obj);
    shaders.push(obj);
  }
  shader(gl.VERTEX_SHADER, `
    in vec3 position, rgb;
    in float material;
    uniform vec3 eye, right, up, forward;
    uniform vec2 scale;
    out vec3 colour, world;
    out float kind, depth;
    void main() {
      kind = material;
      world = position;
      colour = rgb / 255.;
      vec3 p = position - eye;
      depth = dot(p, forward);
      gl_Position = vec4(scale * vec2(dot(p,right), dot(p,up)), depth * 1.0001 - .4, depth);
      if (kind == 3.) gl_Position = vec4(position.xy, 1., 1.);
    }`);
  shader(gl.FRAGMENT_SHADER, `
    in vec3 colour, world;
    in float kind, depth;
    uniform vec3 right, up, forward;
    uniform vec2 scale;
    out vec4 pixel;
    float hash(vec2 p) {
      vec3 q = fract(p.xyx * vec3(.1031,.11369,.13787));
      q += dot(q,q.yzx+19.19);
      return fract((q.x+q.y)*q.z);
    }
    float noise(vec2 p) {
      vec2 f = smoothstep(0.,1.,fract(p));
      vec2 a = floor(p);
      return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),
                 mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);
    }
    void main() {
      vec3 haze = vec3(.80,.94,1.);
      if (kind > 2.5) {
        vec2 uv = world.xy / scale;
        vec3 d = normalize(forward + right*uv.x + up*uv.y);
        vec3 sky = mix(haze,vec3(.15,.63,.98),smoothstep(0.,.38,d.y));
        vec2 p = d.xz / max(.01,d.y) * 1.3;
        float cloud = noise(p) + .4*noise(p*2.8) + .16*noise(p*6.);
        sky = mix(sky,vec3(1.),smoothstep(.82,1.15,cloud)*smoothstep(.02,.16,d.y));
        float sun = max(0., dot(d,normalize(vec3(-1.,.28,.42))));
        pixel = vec4(sky + vec3(1.,.8,.5)*(.45*pow(sun,24.)+pow(sun,600.)),1.);
        return;
      }
      vec3 c = colour;
      if (kind > 1.5) {
        float seat = hash(floor(world.xy * vec2(1.6,2.)));
        c = mix(c,vec3(.95,.53,.68),smoothstep(.58,.81,seat));
        if(seat>.87) c = vec3(1.,.94,.68);
      } else if (kind > .5) {
        float grain = hash(floor(world.xz * vec2(23.,32.)));
        c += (grain-.5)*.095*(1.-smoothstep(9.,38.,depth));
        c *= 1.06 - .16*smoothstep(5.,48.,depth);
      }
      pixel = vec4(mix(c,haze,(1.-exp(-depth*.00125))*(1.-smoothstep(.5,1.,-forward.y))),1.);
    }`);
  gl.linkProgram(program);
  const uniforms = {};
  let previous, count;
  function load(course, data) {
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    count = data.length / 7;
    previous = course;
  }
  // Wait for the shaders without holding up the page, then build the first course a little at a time.
  async function prepare(course, finish) {
    while (parallel && !gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) await pause();
    if (gl.isContextLost()) return false;
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw Error([gl.getProgramInfoLog(program), ...shaders.map(obj => gl.getShaderInfoLog(obj))].join("\n"));
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    for (const [name, size, start] of [["position", 3, 0], ["rgb", 3, 3], ["material", 1, 6]]) {
      const slot = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(slot);
      gl.vertexAttribPointer(slot, size, gl.FLOAT, false, 28, start * 4);
    }
    for (const name of ["eye", "right", "up", "forward", "scale"]) {
      uniforms[name] = gl.getUniformLocation(program, name);
    }
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    const work = landscape(course, finish);
    for (;;) {
      await pause();
      const until = performance.now() + 8;
      let step;
      do step = work.next(); while (!step.done && performance.now() < until);
      if (gl.isContextLost()) return false;
      if (step.done) {
        load(course, step.value);
        return true;
      }
    }
  }
  function paint(course, finish, view) {
    if (previous !== course) {
      const work = landscape(course, finish);
      let step;
      do step = work.next(); while (!step.done);
      load(course, step.value);
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    for (const key of ["eye", "right", "up", "forward"]) gl.uniform3fv(uniforms[key], view[key]);
    gl.uniform2f(uniforms.scale, 2 * view.focal / width, 2 * view.focal / height);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, count);
  }
  return { prepare, paint };
}

const gl = canvas.getContext("webgl2", { antialias: !weak, alpha: false });
let picture;
let ready = !gl;
const flat = !gl && canvas.getContext("2d");
let replay, width, height, sprites, events;
let time = 0, rate = 4, camera = 0, angle = 0, zoom = 0;
let pace = 1;
let frames = 0;
let playing = false, visible = false, frame, lastFrame;

// Use the same camera for the mesh and the screen-facing artwork.
function viewAt(d) {
  const { point, turn, radius, straight } = replay.course;
  const p = point(d);
  // Widen the angle between the two portraits as Rice draws level.
  const gap = d - (replay.runners[1]?.at(time) ?? 0);
  const side = angle * (0.48 + 0.52 * Math.min(1, Math.max(0, gap / 6)));
  const a = p.heading + side * turn;
  const pitch = 0.17 + zoom * (PI / 2 - 0.17);
  const yaw = a + zoom * Math.atan2(-cos(a), -sin(a));
  const focal = height * 1.35;
  const distance = Math.max(12.5, Math.min(20, 16 * focal / width)) + 2 * angle;
  const fit = Math.max((straight + 2 * radius + 160) / width, (2 * radius + 185) / height);
  const mix = (from, to) => from + zoom * (to - from);
  const range = mix(distance / cos(0.17), fit * focal);
  const eye = [
    mix(p.x, -straight / 2) + range * cos(yaw) * cos(pitch),
    mix(p.y + distance * (0.31 - Math.tan(0.17)), 0) + range * sin(pitch),
    mix(p.z, turn * radius) + range * sin(yaw) * cos(pitch),
  ];
  const right = [sin(yaw), 0, -cos(yaw)];
  const up = [-cos(yaw) * sin(pitch), cos(pitch), -sin(yaw) * sin(pitch)];
  const forward = [-cos(yaw) * cos(pitch), -sin(pitch), -sin(yaw) * cos(pitch)];
  function project(p) {
    const dot = v => v[0] * (p.x - eye[0]) + v[1] * (p.y - eye[1]) + v[2] * (p.z - eye[2]);
    const scale = focal / dot(forward);
    return { x: width / 2 + dot(right) * scale, y: height / 2 - dot(up) * scale, scale };
  }
  return { eye, right, up, forward, focal, project };
}

function map2d() {
  const { point, turn, radius, straight, lap } = replay.course;
  const ratio = Math.min((width - 74) / (straight + 2 * radius), (height - 118) / (radius * 2));
  const project = p => ({
    x: width / 2 - (p.x + straight / 2) * ratio,
    y: height / 2 - (p.z - turn * radius) * ratio,
  });
  flat.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
  flat.fillStyle = "#478460";
  flat.fillRect(0, 0, width, height);
  flat.beginPath();
  for (let i = 0; i <= 360; i++) {
    const p = project(point(i * lap / 360));
    flat.lineTo(p.x, p.y);
  }
  flat.closePath();
  for (const [size, colour] of [[38, "white"], [32, "#9ace65"]]) {
    flat.strokeStyle = colour;
    flat.lineWidth = size;
    flat.stroke();
  }
  const finish = project(point(replay.race.metres));
  flat.fillStyle = "#3a1420";
  flat.fillRect(finish.x, finish.y - 20, 4, 40);
  return { project };
}

const styles = {
  "Mihono Bourbon": ["#f0ed41", "racing"],
  "Rice Shower": ["#3d3a8c", "rice"],
  "Kyoei Bowgun": ["#ab245a", "", "diamond"],
  "Narita Taisei": ["#045a5e", "", "disc"],
  "Yamanin Miracle": ["#983914", "", "square"],
};

// Twelve running frames side by side, drawn by scripts/run-cycle.py. Until they arrive the
// standing picture bobs along instead.
const strides = {};
let stride = 0;
function fetchStrides() {
  for (const { name } of replay.runners) {
    const art = styles[name][1];
    if (!art || strides[art]) continue;
    const sheet = strides[art] = new Image();
    sheet.onload = () => {
      sheet.ready = true;
      schedule();
    };
    sheet.src = "assets/run-" + art + ".webp";
  }
}

function sprite({ name }) {
  const [colour, art, shape] = styles[name];
  const element = document.createElement("div");
  element.className = "runner " + (shape || "");
  element.style.setProperty("--silk", colour);
  if (art === "racing") element.style.setProperty("--type", "#3a1420");
  const label = document.createElement("b");
  label.textContent = name;
  const body = document.createElement(art ? "div" : "i");
  if (art) {
    const standing = new Image();
    standing.alt = name + " marker";
    standing.src = "assets/chibi-" + art + ".webp";
    element.run = document.createElement("div");
    element.run.className = "striding";
    element.run.style.backgroundImage = "url(assets/run-" + art + ".webp)";
    element.run.hidden = true;
    element.art = art;
    body.append(standing, element.run);
  }
  element.append(label, body);
  return element;
}

function draw() {
  const { runners, race, course, speed } = replay;
  const d = runners[0].at(time);
  const view = gl ? viewAt(d) : map2d();
  if (gl) picture.paint(course, race.metres, view);
  const map = !gl || zoom > 0.75;
  scene.classList.toggle("map", map);
  const labels = [];
  runners.forEach((runner, i) => {
    const metres = runner.at(time);
    const lane = runners.length === 1 ? 0 : [0, -4.5, width < 600 ? 2.9 : 3.8][i];
    const pos = view.project(course.point(metres, lane));
    if (map) {
      const heading = course.point(metres).heading;
      const offset = [0, -1, 1][i] * (width < 600 ? 24 : 36);
      pos.x -= offset * sin(heading);
      pos.y += offset * cos(heading);
    }
    const el = sprites[i];
    const size = map ? (width < 600 ? 24 : 35) : Math.max(1, Math.min(height * 0.39, pos.scale * 3.6));
    el.hidden = !map && (pos.scale <= 0 || pos.x < 0 || pos.x > width);
    const label = el.firstChild;
    label.style.left = "calc(50% + " + (Math.max(58, Math.min(width - 58, pos.x)) - pos.x) + "px)";
    if (!map && !el.hidden) {
      const x = Math.max(58, Math.min(width - 58, pos.x));
      const top = pos.y - size * (el.lastChild.tagName === "I" ? 0.38 : 1);
      let bottom = top - (i === 2 ? 16 : 5);
      for (const other of labels) {
        if (Math.abs(other.x - x) < 116 && Math.abs(other.bottom - bottom) < 30)
          bottom = other.bottom - 30;
      }
      labels.push({ x, bottom });
      label.style.bottom = "calc(100% + " + (top - bottom) + "px)";
    }
    // Moving with a transform spares the browser a layout on every frame.
    if (Math.abs(size - (el.size || 0)) > 0.4) el.style.width = (el.size = size) + "px";
    el.style.transform = "translate(" + pos.x.toFixed(1) + "px," + (pos.y + (map ? 14 : 0)).toFixed(1) + "px) translate(-50%,-100%)";
    el.style.zIndex = Math.round(size);
    const { art, run } = el;
    const running = art && strides[art] && strides[art].ready && !reduce.matches && !map && time > 0 && time < runner.finish;
    if (art && run.hidden === running) {
      run.hidden = !running;
      run.previousSibling.style.visibility = running ? "hidden" : "";
    }
    if (running) {
      const step = Math.floor((stride + i * 0.37) * 12) % 12;
      if (step !== el.step) run.style.backgroundPosition = (el.step = step) / 11 * 100 + "% 0";
    }
    const bob = running || reduce.matches || map || time >= runner.finish ? 0 : sin(metres * 1.2 + i) * 3;
    // The chibis face right, which is the way they run on clockwise courses. Mirror them on the others.
    el.lastChild.style.transform = (art && course.turn < 0 ? "scaleX(-1) " : "") + "translateY(" + (-Math.abs(bob)) + "%) rotate(" + (bob + (el.classList.contains("diamond") ? 45 : 0)) + "deg)";
  });
  $(".infield").hidden = !map;
  // The picture moves every frame. The clock and the graph can wait for every third.
  if (playing && ++frames % 3) return;
  $("#remaining").textContent = number(Math.ceil(race.metres - d)) + " m to go";
  $("#elapsed").textContent = clock(time);
  scrub.value = time;
  scrub.setAttribute("aria-valuetext", clock(time));
  const x = 32 + 384 * Math.min(1, time / race.time);
  $("#cursor").setAttribute("transform", "translate(" + x + ")");
  $("#dot").setAttribute("cx", x);
  $("#dot").setAttribute("cy", 142 - 6.5 * speed(Math.min(time, race.time)));
  const fact = events.filter(([mark]) => d >= mark).pop()[1];
  if ($("#moment").textContent !== fact) $("#moment").textContent = fact;
}

// The director: open from above, follow the runners, then stand by the rail for the straight.
function direct() {
  const { course, race, runners } = replay;
  const d = runners[0].at(time);
  if (!playing && time === 0) return [0.7, 0, 12];
  if (race.metres - d <= course.straight) return [1.23, 0, 2.2];
  if (d < 130 || Math.abs(d - course.third) < 110) return [0, 1, 1.7];
  return [[0, 0.7, 0.25][Math.floor(d / 420) % 3], 0, 1.8];
}

function schedule() {
  if (ready && visible && !document.hidden && !frame) frame = requestAnimationFrame(tick);
}
function tick(now) {
  frame = null;
  if (document.hidden || !visible || !ready) return;
  const dt = lastFrame == null ? 0 : (now - lastFrame) / 1000;
  lastFrame = now;
  const shot = camera ? [camera === 2 ? 1.23 : 0, camera === 3 ? 1 : 0, 12] : direct();
  // The director slows the last 110 meters down so the finish can be seen.
  const left = replay.race.metres - replay.runners[0].at(time);
  const slow = !camera && !reduce.matches && playing && left < 110 && time < replay.duration;
  pace += ((slow ? Math.min(1, 0.6 / rate) : 1) - pace) * (1 - Math.exp(-dt * 5));
  $("#slow").hidden = !slow;
  if (playing) {
    if (dt) adapt(dt);
    // Faster replays take quicker steps, but never so quick that the legs blur.
    stride += dt * 1.3 * (rate * pace) ** 0.3;
    time = Math.min(replay.duration, time + dt * rate * pace);
    if (time === replay.duration) toggle(false);
  }
  const [side, overhead, swing] = shot;
  const ease = (value, target) => reduce.matches || Math.abs(target - value) < 0.001
    ? target : value + (target - value) * (1 - Math.exp(-dt * swing));
  angle = ease(angle, side);
  zoom = ease(zoom, overhead);
  draw();
  if (playing || angle !== side || zoom !== overhead) schedule();
  else lastFrame = null;
}
function toggle(value) {
  playing = value;
  if (playing && !reduce.matches) fetchStrides();
  play.textContent = playing ? "Pause" : time >= replay.duration ? "Replay" : "Play";
  lastFrame = null;
  schedule();
}
function observe() {
  if (!visible || document.hidden) {
    cancelAnimationFrame(frame);
    frame = lastFrame = null;
  } else schedule();
}
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  observe();
}).observe(scene);
document.addEventListener("visibilitychange", observe);
// Start sharp where that's cheap. If frames keep arriving late, draw fewer pixels.
let quality = weak ? 1 : Math.min(devicePixelRatio, 2);
let late = 0;
function resize() {
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  canvas.width = Math.round(width * quality);
  canvas.height = Math.round(height * quality);
  schedule();
}
function adapt(dt) {
  late = dt > 0.028 && dt < 0.4 ? late + 1 : Math.max(0, late - 0.5);
  if (late < 8 || quality < 0.6) return;
  late = 0;
  quality *= 0.75;
  resize();
}
new ResizeObserver(resize).observe(scene);

function choose(index) {
  select.selectedIndex = index;
  select.classList.toggle("long", index === 2);
  links.forEach((link, i) => link.setAttribute("aria-current", String(i === index)));
  const race = races[index];
  replay = model(race);
  const { runners, course, duration, speed } = replay;
  const { date, name, metres, field, going, gate, last, split } = race;
  const result = ["He won by 1¼ lengths.", "He won by six lengths.", "He won by a nose.",
    "He won by seven lengths.", "He won by 2½ lengths.", "He won by four lengths.",
    "He won by 1½ lengths.", "Rice Shower won by 1¼ lengths. Bourbon was second."][index];
  const start = "Bourbon started from gate " + gate + " in a field of " + field + ".";
  events = [
    [[0, "Bourbon was slow out of the gate."], [course.third, "He was tenth of thirteen at the third corner."],
      [950, "He took the lead with 50 meters left."]],
    [[0, start], [1200, "He went from second to first with 400 meters left."]],
    [[0, start], [metres - course.straight, "Yamanin Miracle closed on him down the straight."]],
    [[0, "Bourbon led on heavy turf."], [metres - course.straight, "He drew further away down the straight."]],
    [[0, start], [1000, "Bourbon ran the first 1,000 meters in 59.8 seconds."]],
    [[0, start], [course.first, "He was two to three lengths clear at the first corner."],
      [1000, "Bourbon ran the first 1,000 meters in 61.2 seconds."]],
    [[0, start], [course.downhill, "Rice Shower got within a length on the downhill at the third corner."]],
    [[0, "Kyoei Bowgun led. Bourbon settled in second."],
      [runners[0].at(59.7), "Kyoei Bowgun ran the first 1,000 meters in 59.7 seconds."],
      [course.downhill, "Bourbon took the lead between the third and fourth corners."],
      [2900, "With 100 meters left, Rice Shower passed him."]],
  ][index];
  events.push([metres, result]);
  $("#meeting").textContent = date + " · " + race.course + "\n" + number(metres) + " m · " + field + " runners";
  $(".infield").textContent = race.course + " · " + (course.turn === 1 ? "Clockwise" : "Counterclockwise") +
    "\n" + number(course.lap) + " m per lap";
  const rows = [
    ["Race", name + ", " + date], ["Course", race.course + ", " + number(metres) + " m"],
    ["Lap", number(course.lap) + " m, " + (course.turn === 1 ? "clockwise" : "counterclockwise")],
    ["Turf", going], ["Field", field + " runners"], ["Gate", gate],
    ...runners.map(r => [r.name, clock(r.finish) + (r !== runners[0] && index !== 7 ? " (estimate)" : "")]),
    ["Last 600 m", "Bourbon took " + last.toFixed(1) + " seconds."],
    ...events.slice(events[0][1] === start ? 1 : 0).map(([mark, text]) => [
      mark === metres ? "Result" : mark === 0 ? "Start" : split && mark === 1000 ? "1,000 m" : "In running", text]),
  ];
  $("#facts tbody").textContent = "";
  for (const [key, value] of rows) {
    const row = $("#facts tbody").insertRow();
    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = key;
    row.append(th);
    row.insertCell().textContent = value;
  }
  sprites = runners.map(sprite);
  fill($(".sprites"), sprites);
  fill($(".legend"), runners.map(({ name }) => {
    const key = document.createElement("span");
    const [colour, , shape] = styles[name];
    key.className = shape || "disc";
    key.style.setProperty("--silk", colour);
    key.textContent = name;
    return key;
  }));
  $("#curve").setAttribute("d", Array.from({ length: 385 }, (_, i) =>
    (i ? "L" : "M") + (32 + i) + " " + (142 - 6.5 * speed(race.time * i / 384))).join(""));
  $("#final").textContent = clock(race.time);
  scrub.max = duration;
  time = reduce.matches ? duration : 0;
  scrub.value = time;
  toggle(false);
}
const slug = race => race.name.toLowerCase().split(" ").join("-");
// The page arrives with the default race filled in, so nothing jumps when this runs.
select.textContent = "";
races.forEach(race => select.add(new Option(race.name)));
// The table of results is plain text until there's a replay to open from it.
const links = [...document.querySelectorAll(".results th span")].map((name, index) => {
  const link = document.createElement("a");
  link.href = "#" + slug(races[index]);
  link.textContent = name.textContent;
  link.onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    pick(index);
    scrollTo({ top: 0, behavior: reduce.matches ? "auto" : "smooth" });
    play.focus({ preventScroll: true });
  };
  name.replaceWith(link);
  return link;
});
function pick(index) {
  choose(index);
  history.replaceState(null, "", "#" + slug(replay.race));
}
select.onchange = () => pick(select.selectedIndex);
$("#previous").onclick = () => pick((select.selectedIndex + 7) % 8);
$("#next").onclick = () => pick((select.selectedIndex + 1) % 8);
// Fetch the running pictures as someone reaches for the button, not while the page loads.
for (const sign of ["pointerenter", "focus"]) play.addEventListener(sign, () => reduce.matches || fetchStrides());
play.onclick = () => {
  if (time >= replay.duration) time = 0;
  toggle(!playing);
};
scrub.oninput = () => {
  time = scrub.valueAsNumber;
  toggle(false);
};
function choices(id, change) {
  const buttons = [...$(id).children];
  buttons.forEach((button, i) => button.onclick = () => {
    buttons.forEach(b => b.setAttribute("aria-pressed", String(button === b)));
    change(i);
    schedule();
  });
}
choices("#speed", i => rate = [1, 4, 10][i]);
if (gl) choices("#camera", i => camera = i);
else {
  camera = 1;
  $("#camera").hidden = true;
}

const player = $(".player");
$("#full").hidden = !document.fullscreenEnabled;
$("#full").onclick = () => document.fullscreenElement ? document.exitFullscreen() : player.requestFullscreen();
document.addEventListener("fullscreenchange", () =>
  $("#full").textContent = document.fullscreenElement ? "Leave full screen" : "Full screen");

// Addresses look like #kikuka-sho or #kikuka-sho@182.5, a race and a moment in it.
$("#share").onclick = async event => {
  const button = event.currentTarget;
  const moment = time > 0 && time < replay.duration ? "@" + time.toFixed(1) : "";
  history.replaceState(null, "", "#" + slug(replay.race) + moment);
  try {
    await navigator.clipboard.writeText(location.href);
    button.textContent = "Copied";
  } catch {
    button.textContent = "It’s in the address bar";
  }
  setTimeout(() => button.textContent = "Copy link", 1800);
};
function address() {
  const [name, moment] = decodeURIComponent(location.hash.slice(1)).split("@");
  const index = races.findIndex(race => slug(race) === name);
  choose(index < 0 ? 7 : index);
  if (index >= 0 && Number(moment) > 0) {
    time = Math.min(replay.duration, Number(moment));
    toggle(false);
  }
}
addEventListener("hashchange", address);
addEventListener("keydown", event => {
  if (event.target.closest("button, a, input, select, summary") || event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.key === " ") play.click();
  else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    time = Math.max(0, Math.min(replay.duration, time + (event.key === "ArrowLeft" ? -5 : 5)));
    toggle(playing && time < replay.duration);
  } else return;
  event.preventDefault();
});
address();
// Start with the camera in place. Swinging into it would redraw the course many times while the page loads.
[angle, zoom] = direct();
async function start() {
  const made = picture = renderer(gl);
  if (!await made.prepare(replay.course, replay.race.metres) || made !== picture) return;
  ready = true;
  if (time > 0 && !reduce.matches) fetchStrides();
  scene.classList.remove("waiting");
  schedule();
}
if (gl) {
  start();
  // Phones may take the graphics memory back while the page is in the background.
  canvas.addEventListener("webglcontextlost", event => {
    event.preventDefault();
    ready = false;
    lastFrame = null;
  });
  canvas.addEventListener("webglcontextrestored", start);
} else scene.classList.remove("waiting");

import { races, model } from "./race-model.js";

const $ = selector => document.querySelector(selector);
const canvas = $("canvas");
const scene = $(".scene");
const scrub = $("#scrub");
const select = $("select");
const play = $("#play");
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const number = n => n.toLocaleString("en-US");
function clock(t) {
  const tenths = Math.round(t * 10);
  return Math.floor(tenths / 600) + ":" + ((tenths % 600) / 10).toFixed(1).padStart(4, "0");
}
const { sin, cos, PI } = Math;

// Build the static scenery once per course. Positions and colours are interleaved.
// Material 1 adds grass grain, 2 fills the stands, 3 shades the sky.
function landscape({ point, lap, straight, turn, radius }, finish) {
  const vertices = [];
  function triangle(a, b, c, colour, material = 0) {
    const rgb = [colour >> 16, (colour >> 8) & 255, colour & 255];
    for (const p of [a, b, c]) vertices.push(...p, ...rgb, material);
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
  for (let s = 0; s < lap; s += 5) {
    const t = Math.min(s + 5, lap);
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
  for (let s = 0; s < lap; s += 6) {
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
  return new Float32Array(vertices);
}

function renderer(gl) {
  const program = gl.createProgram();
  function shader(type, code) {
    const obj = gl.createShader(type);
    gl.shaderSource(obj, "#version 300 es\nprecision highp float;\n" + code);
    gl.compileShader(obj);
    if (!gl.getShaderParameter(obj, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(obj));
    gl.attachShader(program, obj);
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
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  for (const [name, count, start] of [["position", 3, 0], ["rgb", 3, 3], ["material", 1, 6]]) {
    const slot = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(slot);
    gl.vertexAttribPointer(slot, count, gl.FLOAT, false, 28, start * 4);
  }
  const uniforms = {};
  for (const name of ["eye", "right", "up", "forward", "scale"]) {
    uniforms[name] = gl.getUniformLocation(program, name);
  }
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  let previous, count;
  return (course, finish, view) => {
    if (previous !== course) {
      const mesh = landscape(course, finish);
      const data = new Float32Array(mesh.length + 21);
      data.set(mesh);
      data.set([-1,-1,0,0,0,0,3, 3,-1,0,0,0,0,3, -1,3,0,0,0,0,3], mesh.length);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      count = data.length / 7;
      previous = course;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    for (const key of ["eye", "right", "up", "forward"]) gl.uniform3fv(uniforms[key], view[key]);
    gl.uniform2f(uniforms.scale, 2 * view.focal / width, 2 * view.focal / height);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, count);
  };
}

const gl = canvas.getContext("webgl2", { antialias: true, alpha: false });
const paint = gl && renderer(gl);
const flat = !gl && canvas.getContext("2d");
let replay, width, height, sprites, events;
let time = 0, rate = 4, camera = 0, angle = 0, zoom = 0;
let pace = 1;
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

function sprite({ name }) {
  const [colour, art, shape] = styles[name];
  const element = document.createElement("div");
  element.className = "runner " + (shape || "");
  element.style.setProperty("--silk", colour);
  if (art === "racing") element.style.setProperty("--type", "#3a1420");
  const label = document.createElement("b");
  label.textContent = name;
  const body = document.createElement(art ? "img" : "i");
  if (art) {
    body.alt = name + " marker";
    body.src = "assets/chibi-" + art + ".webp";
  }
  element.append(label, body);
  return element;
}

function draw() {
  const { runners, race, course, speed } = replay;
  const d = runners[0].at(time);
  const view = gl ? viewAt(d) : map2d();
  if (gl) paint(course, race.metres, view);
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
    el.style.width = size + "px";
    el.style.left = pos.x + "px";
    el.style.top = pos.y + (map ? 14 : 0) + "px";
    el.style.zIndex = Math.round(size);
    const bob = reduce.matches || map || time >= runner.finish ? 0 : sin(metres * 1.2 + i) * 3;
    el.lastChild.style.transform = "translateY(" + (-Math.abs(bob)) + "%) rotate(" + bob + "deg)";
  });
  $(".infield").hidden = !map;
  $("#remaining").textContent = number(Math.ceil(race.metres - d)) + " m to go";
  $("#elapsed").textContent = clock(time);
  scrub.value = time;
  scrub.setAttribute("aria-valuetext", clock(time));
  const x = 32 + 384 * Math.min(1, time / race.time);
  $("#cursor").setAttribute("transform", "translate(" + x + ")");
  $("#dot").setAttribute("cx", x);
  $("#dot").setAttribute("cy", 142 - 6.5 * speed(Math.min(time, race.time)));
  const fact = events.findLast(([mark]) => d >= mark)[1];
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

// Hoofbeats and a crowd, built from noise the first time someone asks for sound.
let audio;
function listen() {
  const context = new AudioContext();
  const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const master = new GainNode(context, { gain: 0 });
  master.connect(context.destination);
  const crowd = new AudioBufferSourceNode(context, { buffer, loop: true });
  const roar = new GainNode(context, { gain: 0 });
  crowd.connect(new BiquadFilterNode(context, { type: "bandpass", frequency: 720, Q: 0.6 })).connect(roar).connect(master);
  crowd.start();
  return { context, buffer, master, roar, strides: [] };
}
function hoof(at, strength, pan) {
  const { context, buffer, master } = audio;
  const source = new AudioBufferSourceNode(context, { buffer });
  const gain = new GainNode(context, { gain: strength });
  gain.gain.setTargetAtTime(0, at + 0.012, 0.035);
  source.connect(new BiquadFilterNode(context, { type: "lowpass", frequency: 210 + Math.random() * 90, Q: 2.5 }))
    .connect(gain).connect(new StereoPannerNode(context, { pan })).connect(master);
  source.start(at, Math.random(), 0.22);
}
function hear(on) {
  if (!audio) return;
  const { context, master, roar, strides } = audio;
  const now = context.currentTime;
  master.gain.setTargetAtTime(on && sound ? 0.9 : 0, now, 0.08);
  if (!on || !sound) return;
  const { runners, race } = replay;
  const left = race.metres - runners[0].at(time);
  roar.gain.setTargetAtTime(0.03 + 0.3 * Math.max(0, 1 - left / 550) ** 2, now, 0.3);
  runners.forEach((runner, i) => {
    if (time >= runner.finish) return;
    // A racing stride covers about seven metres. Fast playback keeps a believable rhythm.
    const beat = 7 / (17 * Math.min(1.5, Math.max(0.75, rate * pace)));
    if (now < (strides[i] ?? 0)) return;
    strides[i] = now + beat;
    for (const [k, part] of [0, 0.17, 0.32, 0.47].entries())
      hoof(now + 0.02 + beat * part, [0.8, 1, 1, 0.7][k] * (i ? 0.45 : 0.9), [0, -0.5, 0.5][i]);
  });
}
let sound = false;

function schedule() {
  if (visible && !document.hidden && !frame) frame = requestAnimationFrame(tick);
}
function tick(now) {
  frame = null;
  if (document.hidden || !visible) return;
  const dt = lastFrame == null ? 0 : (now - lastFrame) / 1000;
  lastFrame = now;
  const shot = camera ? [camera === 2 ? 1.23 : 0, camera === 3 ? 1 : 0, 12] : direct();
  // The director slows the last 110 metres down so the finish can be seen.
  const left = replay.race.metres - replay.runners[0].at(time);
  const slow = !camera && !reduce.matches && playing && left < 110 && time < replay.duration;
  pace += ((slow ? Math.min(1, 0.6 / rate) : 1) - pace) * (1 - Math.exp(-dt * 5));
  $("#slow").hidden = !slow;
  if (playing) {
    time = Math.min(replay.duration, time + dt * rate * pace);
    if (time === replay.duration) toggle(false);
  }
  const [side, overhead, swing] = shot;
  const ease = (value, target) => reduce.matches || Math.abs(target - value) < 0.001
    ? target : value + (target - value) * (1 - Math.exp(-dt * swing));
  angle = ease(angle, side);
  zoom = ease(zoom, overhead);
  draw();
  hear(playing && !document.hidden);
  if (playing || angle !== side || zoom !== overhead) schedule();
  else lastFrame = null;
}
function toggle(value) {
  playing = value;
  play.textContent = playing ? "Pause" : time >= replay.duration ? "Replay" : "Play";
  lastFrame = null;
  if (!playing) hear(false);
  schedule();
}
function observe() {
  if (!visible || document.hidden) {
    hear(false);
    cancelAnimationFrame(frame);
    frame = lastFrame = null;
  } else schedule();
}
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  observe();
}).observe(scene);
document.addEventListener("visibilitychange", observe);
new ResizeObserver(() => {
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = width * scale;
  canvas.height = height * scale;
  schedule();
}).observe(scene);

function choose(index) {
  select.selectedIndex = index;
  select.classList.toggle("long", index === 2);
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
      [950, "He took the lead with 50 metres left."]],
    [[0, start], [1200, "He went from second to first with 400 metres left."]],
    [[0, start], [metres - course.straight, "Yamanin Miracle closed on him down the straight."]],
    [[0, "Bourbon led on heavy turf."], [metres - course.straight, "He drew further away down the straight."]],
    [[0, start], [1000, "Bourbon ran the first 1,000 metres in 59.8 seconds."]],
    [[0, start], [course.first, "He was two to three lengths clear at the first corner."],
      [1000, "Bourbon ran the first 1,000 metres in 61.2 seconds."]],
    [[0, start], [course.downhill, "Rice Shower got within a length on the downhill at the third corner."]],
    [[0, "Kyoei Bowgun led. Bourbon settled in second."],
      [runners[0].at(59.7), "Kyoei Bowgun ran the first 1,000 metres in 59.7 seconds."],
      [course.downhill, "Bourbon took the lead between the third and fourth corners."],
      [2900, "With 100 metres left, Rice Shower passed him."]],
  ][index];
  events.push([metres, result]);
  $("#meeting").textContent = date + " · " + race.course + "\n" + number(metres) + " m · " + field + " runners";
  $(".infield").textContent = race.course + " · " + (course.turn === 1 ? "Clockwise" : "Anticlockwise") +
    "\n" + number(course.lap) + " m per lap";
  const rows = [
    ["Race", name + ", " + date], ["Course", race.course + ", " + number(metres) + " m"],
    ["Lap", number(course.lap) + " m, " + (course.turn === 1 ? "clockwise" : "anticlockwise")],
    ["Turf", going], ["Field", field + " runners"], ["Gate", gate],
    ...runners.map(r => [r.name, clock(r.finish) + (r !== runners[0] && index !== 7 ? " (estimate)" : "")]),
    ["Last 600 m", "Bourbon took " + last.toFixed(1) + " seconds."],
    ...events.slice(events[0][1] === start ? 1 : 0).map(([mark, text]) => [
      mark === metres ? "Result" : mark === 0 ? "Start" : split && mark === 1000 ? "1,000 m" : "In running", text]),
  ];
  $("tbody").replaceChildren();
  for (const [key, value] of rows) {
    const row = $("tbody").insertRow();
    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = key;
    row.append(th);
    row.insertCell().textContent = value;
  }
  sprites = runners.map(sprite);
  $(".sprites").replaceChildren(...sprites);
  $(".legend").replaceChildren(...runners.map(({ name }) => {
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
races.forEach(race => select.add(new Option(race.name)));
function pick(index) {
  choose(index);
  history.replaceState(null, "", "#" + slug(replay.race));
}
select.onchange = () => pick(select.selectedIndex);
$("#previous").onclick = () => pick((select.selectedIndex + 7) % 8);
$("#next").onclick = () => pick((select.selectedIndex + 1) % 8);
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

$("#sound").onclick = event => {
  sound = !sound;
  audio ??= listen();
  audio.context.resume();
  event.currentTarget.setAttribute("aria-pressed", String(sound));
  schedule();
};
const player = $(".player");
$("#full").hidden = !document.fullscreenEnabled;
$("#full").onclick = () => document.fullscreenElement ? document.exitFullscreen() : player.requestFullscreen();
document.addEventListener("fullscreenchange", () =>
  $("#full").textContent = document.fullscreenElement ? "Leave full screen" : "Full screen");

// Addresses look like #kikuka-sho or #kikuka-sho@182.5, a race and a moment in it.
const slug = race => race.name.toLowerCase().replaceAll(" ", "-");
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

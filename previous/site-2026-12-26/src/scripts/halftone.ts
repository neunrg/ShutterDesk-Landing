// The dotted light of the page. One small shader draws two things: the two blades of the logo,
// opened just wide enough for the words between them, or the name in the footer.
const VERTEX = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FRAGMENT = `precision highp float;
uniform vec2 size, centre, half_open, mouse; uniform float cell, round_by, reach, word, time; uniform vec3 a, b; uniform sampler2D name;
// The logo, stretched around the words: distances in mark units, where the opening is 48 wide.
float blades(vec2 p) {
  vec2 q = abs(p) - half_open + round_by;
  float out_by = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - round_by; // pixels outside the opening
  if (out_by <= 0.) return 0.;
  vec2 m = p / half_open * 24.;
  // The second blade is the first one turned half around. Each ends in the two slanted cuts of the mark.
  float side = m.x - (30.8 - (m.y + 24.) * .575);
  float foot = m.y - (6.6 + (m.x + 24.) * .575);
  if (!(side < 0. && foot < 0.)) {
    side = -m.x - (30.8 - (-m.y + 24.) * .575);
    foot = -m.y - (6.6 + (-m.x + 24.) * .575);
    if (!(side < 0. && foot < 0.)) return 0.;
  }
  return .8 * exp(-out_by / reach) + .45 * exp(-out_by / (cell * 1.6));
}
void main() {
  vec2 px = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
  vec2 dot_at = (floor(px / cell) + .5) * cell;
  float v;
  if (word > .5) {
    v = texture2D(name, dot_at / size).a * (.78 + .22 * sin(dot_at.x / size.x * 9. - time * .8 + dot_at.y / size.y * 2.));
    v = max(v, .07);
  } else v = blades(dot_at - centre);
  float near = length(dot_at - mouse) / reach;
  v *= 1. + .9 * exp(-near * near * 4.);
  float r = min(sqrt(clamp(v, 0., 1.)) * .36, .4) * cell;
  float ink = smoothstep(r + .6, r - .6, length(px - dot_at)) * step(.035, v);
  vec3 c = mix(a, b, smoothstep(.2, .8, dot_at.x / size.x));
  gl_FragColor = vec4(c * ink, ink);
}`;

const still = matchMedia('(prefers-reduced-motion: reduce)');
const rgb = (text: string): number[] => (text.match(/[\d.]+/g) ?? ['0', '0', '0']).slice(0, 3).map((part) => Number(part) / 255);

function start(canvas: HTMLCanvasElement): void {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return; // the page is complete without it
  const program = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const u = { size: at('size'), centre: at('centre'), mouse: at('mouse'), cell: at('cell'), half: at('half_open'), round: at('round_by'), reach: at('reach'), word: at('word'), time: at('time'), a: at('a'), b: at('b') };

  const word = canvas.dataset.word;
  let scale = 1;
  let gap = { x: 0, y: 0, across: 0, down: 0 }; // the middle of the opening and half its size, in CSS pixels
  // The blades stand just clear of the words between them, at every width and in every language.
  const measure = (box: DOMRect): void => {
    const words = canvas.nextElementSibling;
    if (!words) return;
    const spots = [...words.querySelectorAll('a, svg')].map((thing) => thing.getBoundingClientRect());
    const walker = document.createTreeWalker(words, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    while (walker.nextNode()) {
      range.selectNodeContents(walker.currentNode);
      spots.push(...range.getClientRects());
    }
    const seen = spots.filter(({ width, height }) => width > 1 && height > 1);
    if (!seen.length) return;
    const left = Math.min(...seen.map((spot) => spot.left)), right = Math.max(...seen.map((spot) => spot.right));
    const top = Math.min(...seen.map((spot) => spot.top)), bottom = Math.max(...seen.map((spot) => spot.bottom));
    gap = { x: (left + right) / 2 - box.left, y: (top + bottom) / 2 - box.top, across: (right - left) / 2 + Math.min(72, box.width * 0.06), down: (bottom - top) / 2 + 40 };
  };
  let mouse = [-9999, -9999];
  let aim = mouse;
  let born = performance.now();
  let opened = false;

  const fit = (): void => {
    const box = canvas.getBoundingClientRect();
    scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(box.width * scale));
    canvas.height = Math.max(1, Math.round(box.height * scale));
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (!word) measure(box);
    if (word) {
      const paper = document.createElement('canvas');
      paper.width = canvas.width;
      paper.height = canvas.height;
      const pen = paper.getContext('2d')!;
      const family = getComputedStyle(document.querySelector('h1')!).fontFamily;
      pen.font = `600 100px ${family}`;
      pen.font = `600 ${(100 * paper.width * 0.97) / pen.measureText(word).width}px ${family}`;
      pen.textAlign = 'center';
      pen.textBaseline = 'alphabetic';
      const ink = pen.measureText(word);
      pen.fillText(word, paper.width / 2, (paper.height + ink.actualBoundingBoxAscent - ink.actualBoundingBoxDescent) / 2);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paper);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    }
  };

  const tint = (): void => {
    const colours = getComputedStyle(canvas);
    gl.uniform3fv(u.a, rgb(colours.color));
    gl.uniform3fv(u.b, rgb(colours.outlineColor));
  };
  tint();

  const draw = (now: number): void => {
    const seconds = still.matches ? 9 : (now - born) / 1000;
    // Pressed once when the page opens, then it breathes.
    const press = 1 - Math.pow(1 - Math.min(seconds / 1.6, 1), 4);
    const open = 0.3 + 0.7 * press;
    const breath = still.matches ? 0 : (Math.sin(seconds * 0.45) + 1) * 7;
    mouse = mouse.map((value, index) => value + (aim[index] - value) * 0.14);
    gl.uniform2f(u.size, canvas.width, canvas.height);
    gl.uniform2f(u.centre, gap.x * scale, gap.y * scale);
    gl.uniform2f(u.mouse, mouse[0] * scale, mouse[1] * scale);
    // The name needs the same number of dots at every width.
    gl.uniform1f(u.cell, word ? Math.max(canvas.width / 175, 2.4 * scale) : 9 * scale);
    gl.uniform2f(u.half, (gap.across * open + breath) * scale, (gap.down * open + breath) * scale);
    gl.uniform1f(u.round, 56 * scale);
    gl.uniform1f(u.reach, 150 * scale);
    gl.uniform1f(u.word, word ? 1 : 0);
    gl.uniform1f(u.time, seconds);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  // Drawn only while it is on the screen.
  let frame = 0;
  let seen = false;
  const loop = (now: number): void => {
    draw(now);
    frame = seen && !still.matches ? requestAnimationFrame(loop) : 0;
  };
  const wake = (): void => {
    if (seen && !frame) frame = requestAnimationFrame(loop);
  };
  new ResizeObserver(() => {
    fit();
    draw(performance.now());
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    // The shutter opens when somebody is there to see it, not when it was made ready.
    if (seen && !opened) {
      opened = true;
      born = performance.now();
    }
    wake();
  }).observe(canvas);
  still.addEventListener('change', wake);
  canvas.parentElement!.addEventListener('pointermove', (event) => {
    const box = canvas.getBoundingClientRect();
    if (aim[0] < -999) mouse = [event.clientX - box.left, event.clientY - box.top];
    aim = [event.clientX - box.left, event.clientY - box.top];
  });
  canvas.parentElement!.addEventListener('pointerleave', () => { aim = mouse = [-9999, -9999]; });
}

// Each one is made ready only when it comes near the screen, so the page opens light.
const near = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    near.unobserve(target);
    void document.fonts.ready.then(() => requestAnimationFrame(() => start(target as HTMLCanvasElement)));
  }
}, { rootMargin: '400px' });
document.querySelectorAll('canvas.halftone').forEach((canvas) => near.observe(canvas));

export {}; // a module: its names stay its own

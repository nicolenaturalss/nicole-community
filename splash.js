'use strict';

(() => {
  const picture = document.querySelector('.catalog-picture');
  const image = picture?.querySelector('img');
  const canvas = picture?.querySelector('canvas');
  if (!image || !canvas) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const paused = () => reduced.matches || document.documentElement.classList.contains('motion-paused');
  // Coordinates follow the water and its spray in the original photograph.
  // Each entry gives x, y, radius, and horizontal and vertical launch velocity.
  const drops = [
    [.501, .68, 2.8, -30, -21], [.545, .47, 2.2, -26, -36],
    [.573, .83, 3.9, -17, -34], [.616, .69, 2.1, -22, -24],
    [.655, .51, 3.2, -12, -30], [.687, .82, 2.6, -6, -34],
    [.721, .71, 4.5, 14, -29], [.754, .29, 2.1, 21, -28],
    [.798, .53, 2.6, 24, -23], [.837, .24, 3.7, 28, -42],
    [.886, .59, 2.3, 26, -35], [.927, .42, 3.0, 29, -26],
    [.951, .17, 2.4, 33, -33],
  ];

  function makeRenderer() {
    const gl = canvas.getContext('webgl', {
      alpha: true, antialias: false, depth: false, stencil: false,
      failIfMajorPerformanceCaveat: true,
    });
    if (!gl) return null;

    const vertexSource = `
      attribute vec4 a_drop;
      attribute float a_shape;
      uniform vec2 u_size;
      varying vec3 v_drop;
      void main() {
        gl_Position = vec4(a_drop.xy / u_size * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
        gl_PointSize = a_drop.z * 2.45;
        v_drop = vec3(a_drop.z, a_drop.w, a_shape);
      }
    `;
    const fragmentSource = `
      #ifdef GL_FRAGMENT_PRECISION_HIGH
      precision highp float;
      #else
      precision mediump float;
      #endif
      uniform sampler2D u_photo;
      uniform vec2 u_size;
      uniform vec4 u_photoRect;
      varying vec3 v_drop;
      void main() {
        vec2 q = gl_PointCoord * 2.0 - 1.0;
        q = vec2(q.x + 0.13 * q.y, q.y) * vec2(1.23 + v_drop.z, 1.20 - v_drop.z);
        float r2 = dot(q, q);
        if (r2 >= 1.0) discard;
        vec3 surface = vec3(q, sqrt(1.0 - r2));
        vec3 eyeRay = vec3(0.0, 0.0, -1.0);
        vec3 insideRay = refract(eyeRay, surface, 0.7502);
        float depth = -2.0 * dot(surface, insideRay);
        vec3 exitNormal = surface + depth * insideRay;
        vec3 throughRay = refract(insideRay, -exitNormal, 1.333);
        vec2 shift = (depth * insideRay.xy + 2.1 * throughRay.xy / max(.48, -throughRay.z)) * v_drop.x;
        vec2 pixel = vec2(gl_FragCoord.x, u_size.y - gl_FragCoord.y);
        vec3 photo = texture2D(u_photo, (pixel + shift - u_photoRect.xy) / u_photoRect.zw).rgb;

        vec3 reflection = reflect(eyeRay, surface);
        vec3 sun = vec3(-.420, -.501, .757);
        float key = max(0.0, dot(reflection, sun));
        float specular = .62 * pow(key, 76.0) + .13 * pow(key, 15.0);
        float fresnel = .022 + .49 * pow(1.0 - surface.z, 4.5);
        float sky = .19 + .52 * smoothstep(-.31, .87, -reflection.y);
        vec3 reflected = sky * vec3(1.0, .97, .80);
        vec3 color = mix(photo * (.93 + .07 * surface.z), reflected, fresnel);
        color += specular * vec3(1.0, .93, .74);
        float edge = 1.0 - smoothstep(.66, 1.0, r2);
        gl_FragColor = vec4(color, edge * v_drop.y);
      }
    `;

    function compile(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
      gl.deleteShader(shader);
      return null;
    }

    const vertex = compile(gl.VERTEX_SHADER, vertexSource);
    const fragment = compile(gl.FRAGMENT_SHADER, fragmentSource);
    if (!vertex || !fragment) {
      if (vertex) gl.deleteShader(vertex);
      if (fragment) gl.deleteShader(fragment);
      return null;
    }
    const program = gl.createProgram();
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    const linked = gl.getProgramParameter(program, gl.LINK_STATUS);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    if (!linked) {
      gl.deleteProgram(program);
      return null;
    }

    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    const drop = gl.getAttribLocation(program, 'a_drop');
    const shape = gl.getAttribLocation(program, 'a_shape');
    gl.enableVertexAttribArray(drop);
    gl.enableVertexAttribArray(shape);
    gl.vertexAttribPointer(drop, 4, gl.FLOAT, false, 20, 0);
    gl.vertexAttribPointer(shape, 1, gl.FLOAT, false, 20, 16);
    const size = gl.getUniformLocation(program, 'u_size');
    const photoRect = gl.getUniformLocation(program, 'u_photoRect');
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    const points = new Float32Array(drops.length * 5);

    return (view, photo, pixelRatio, progress) => {
      const width = Math.round(view.width * pixelRatio);
      const height = Math.round(view.height * pixelRatio);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(size, width, height);
      gl.uniform4f(photoRect, photo.x * pixelRatio, photo.y * pixelRatio, photo.width * pixelRatio, photo.height * pixelRatio);
      const t = progress - .5;
      const compact = Math.min(1, view.width / 475);
      let count = 0;
      drops.forEach(([u, v, radius, vx, vy], index) => {
        const x = photo.x + u * photo.width + vx * t * compact;
        const y = photo.y + v * photo.height + compact * (vy * t + (42 + (index % 4) * 5) * t * t);
        // Keep the text area clear, with a soft transition into the spray.
        const fade = Math.max(0, Math.min(1, (x / view.width - .52) / .09));
        if (!fade || x > view.width + radius || y < -radius || y > view.height + radius) return;
        points.set([x * pixelRatio, y * pixelRatio, radius * compact * pixelRatio,
          (.46 + (index % 3) * .10) * fade, ((index % 4) - 1.5) * .057], count * 5);
        count++;
      });
      if (!count) return;
      gl.bufferData(gl.ARRAY_BUFFER, points.subarray(0, count * 5), gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.POINTS, 0, count);
    };
  }

  function objectOffset(value, remaining) {
    if (value?.endsWith('%')) return remaining * Number.parseFloat(value) / 100;
    if (value?.endsWith('px')) return Number.parseFloat(value);
    if (value === 'left' || value === 'top') return 0;
    if (value === 'right' || value === 'bottom') return remaining;
    return remaining * .5;
  }

  let visible = false;
  let failed = false;
  let frame = 0;
  let draw;
  canvas.style.visibility = 'hidden';

  function paint() {
    frame = 0;
    if (!visible || failed || paused() || document.hidden || !image.naturalWidth) return;
    const view = canvas.getBoundingClientRect();
    if (!view.width || !view.height) return;
    try {
      if (!draw) draw = makeRenderer();
      if (!draw) {
        failed = true;
        return;
      }
      const box = image.getBoundingClientRect();
      const scale = Math.max(box.width / image.naturalWidth, box.height / image.naturalHeight);
      const width = image.naturalWidth * scale;
      const height = image.naturalHeight * scale;
      const [xPosition, yPosition] = getComputedStyle(image).objectPosition.split(' ');
      const photo = {
        x: box.left - view.left + objectOffset(xPosition, box.width - width),
        y: box.top - view.top + objectOffset(yPosition, box.height - height),
        width, height,
      };
      const progress = Math.max(0, Math.min(1, (innerHeight - view.top) / (innerHeight + view.height)));
      draw(view, photo, Math.min(devicePixelRatio || 1, 1.5), progress);
      canvas.style.visibility = 'visible';
    } catch {
      failed = true;
      canvas.style.visibility = 'hidden';
    }
  }

  function schedule() {
    if (paused() || failed) canvas.style.visibility = 'hidden';
    else if (!frame && visible && !document.hidden) frame = requestAnimationFrame(paint);
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }, {rootMargin: '0px 0px 160px'}).observe(picture);
  new MutationObserver(schedule).observe(document.documentElement, {attributes: true, attributeFilter: ['class']});
  new ResizeObserver(schedule).observe(picture);
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  document.addEventListener('visibilitychange', schedule);
  image.addEventListener('load', schedule);
  reduced.addEventListener('change', schedule);
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    draw = undefined;
    failed = true;
    schedule();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    failed = false;
    schedule();
  });
})();

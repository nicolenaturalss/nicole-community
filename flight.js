'use strict';

(() => {
  const root = document.documentElement;
  const layer = document.querySelector('.fruit-flight');
  const film = document.querySelector('#morning');
  const modal = document.querySelector('#recipe');
  const picker = document.querySelector('#ingredient-picker');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const data = navigator.connection;
  const disabled = () => reduce.matches || data?.saveData || root.classList.contains('motion-paused');
  const clamp = x => Math.max(0, Math.min(1, x));
  const mix = (a, b, t) => a + t * (b - a);
  function ease(a, b, n) {
    const v = clamp((n - a) / (b - a));
    return v * v * (3 - 2 * v);
  }

  // Кадры сняты с тех же моделей, что и основной фильм. На каждый предмет
  // приходится один маленький прозрачный холст, без перерисовки всей страницы.
  const cuts = ['lime', 'orange', 'grapefruit', 'lemon'];
  const sheets = new Map();
  let ready = false, requested = false;
  function preload() {
    if (requested || disabled()) return;
    requested = true;
    for (const key of ['blueberry', 'currant', 'leaf', 'celery', ...cuts]) {
      const image = new Image();
      image.decoding = 'async';
      image.fetchPriority = 'low';
      image.src = 'assets/photos/flight-' + key + '.webp';
      image.decode().then(() => {
        sheets.set(key, image);
        ready = true;
        wake();
      }).catch(() => {}); // Остальные ракурсы и страница остаются доступны.
    }
  }

  // Непрерывная сцена. Период задан в секундах, горизонтальный путь
  // каждого предмета — отдельная квадратичная кривая Безье.
  let scene, lead = 0, time = 0;
  const box = selector => document.querySelector(selector).getBoundingClientRect();
  function compose() {
    const w = root.clientWidth;
    const h = innerHeight;
    const narrow = w <= 760;
    const unit = Math.min(1.22, narrow ? w / 920 : Math.max(.68, w / 1440), h / 770);
    const top = selector => box(selector).top + scrollY;
    const hero = top('#day');
    const end = top('footer');
    const page = document.createDocumentFragment();
    const actors = [];
    // Одинаковая длина центральных дуг удерживает разницу в полпериода
    // между крупным цитрусом и сельдереем при любой скорости прокрутки.
    function arc(model, diameter, path, seconds, delay, depth, twist, tilt,
      {peak = null, soft = false, rotation = tilt * .27, central = false, toss = 0} = {}) {
      const canvas = document.createElement('canvas');
      const pixels = model === 'celery' ? 320 : typeof model === 'number' ? 224 : 96;
      canvas.width = canvas.height = pixels;
      if (soft) canvas.className = 'distant';
      canvas.style.opacity = '0';
      page.append(canvas);
      const size = diameter * unit;
      const margin = ((central ? 404 * unit : size) * .58 + 28) / h;
      actors.push({canvas, ctx: canvas.getContext('2d'), pixels, model, phase: -1,
        path, seconds, delay, depth, twist, tilt, rotation, peak, margin, size, toss, central,
        dx: 0, dy: 0, veil: 1, lag: 0});
    }

    // Дальний план и края композиции.
    arc('leaf', 117, [.96, .67, .37], 9.2, .30, .58, -2.1, 6, {soft: true});
    arc('blueberry', 60, [.63, .28, .04], 7.3, .44, .54, 1.24, 18);
    arc('currant', 49, [.42, .68, 1.02], 6.7, .23, .62, -1.5, 21);
    arc('leaf', 103, [.05, .24, .69], 8.5, .76, .64, -2.35, 12, {soft: true});
    if (!narrow) {
      arc('celery', 285, [.43, .12, -.046], 10.1, .34, .58, -1.25, 26, {rotation: -.48});
      arc(2, 216, [.62, .98, .92], 8.6, .03, .57, 1.8, 24);
    }
    arc(1, 221, narrow ? [.97, .81, 1.1] : [-.05, .16, .37], 8.9, -.165, .62, 1.7, 15);

    // Поочерёдные проходы через середину экрана.
    arc(0, 298, [.14, .44, .94], 9.6, .02, .63, -1.82, 11, {central: true});
    arc('celery', 404, [.88, .53, .095], 9.6, .52, .63, 1.48, 9, {rotation: -.32, central: true});

    // Дуги в замедленной съёмке и более близкие к камере ягоды.
    arc('blueberry', 74, [.02, .38, .92], 8.3, .68, .69, 1.76, 4);
    arc('blueberry', 83, [.96, .62, .26], 7.9, .71, .72, -2.68, 23, {peak: .235});
    arc('currant', 57, [.095, .49, .85], 7.6, .12, .65, 2.45, 9, {peak: .15});
    arc('blueberry', 64, [.94, .88, .69], 7.6, .42, .79, -.98, 26);
    if (!narrow) {
      arc('currant', 54, [.016, .21, .53], 7.8, .91, .70, -2.05, 27, {peak: .34});
      arc('leaf', 121, [.91, .64, .48], 9.7, .98, .61, 2.6, 3, {peak: .20});
      arc('blueberry', 72, [.82, .46, .06], 8.6, .34, .60, -1.25, 17);
    }

    // У самого подвала короткие броски огибают текст снизу. Ягода и лист
    // чередуются даже в портретном окне, где абзац занимает всю ширину.
    arc('blueberry', 87, [.03, .38, .92], 7.8, .03, 0, 2.8, 12, {toss: .54});
    arc('leaf', 119, [.91, .54, .08], 7.8, .53, 0, -2.5, 23, {toss: .45});
    arc('currant', 59, [.24, .79, .84], 6.3, .72, 0, 2.1, 4, {toss: .66});

    const rects = ['.hero-actions', '#catalog-title', '#about-title', '#about p', '#about .button'].map(s => {
      const r = document.createRange();
      r.selectNodeContents(document.querySelector(s));
      const b = r.getBoundingClientRect();
      return { x: b.left, right: b.right, y: b.top + scrollY, bottom: b.bottom + scrollY };
    });
    rects[3].bottom = rects[4].bottom;
    // У дневника защищаем только текст и управление. Над фотографией
    // летящие продукты остаются видимыми и доступными для выбора.
    for (const selector of ['#day .journal-copy', '#choices']) {
      const b = box(selector);
      rects.push({ x: b.left, right: b.right, y: b.top + scrollY, bottom: b.bottom + scrollY });
    }
    const heading = box('#start-title');
    rects.push({ x: heading.left, right: heading.right, y: heading.top + scrollY,
      bottom: box('.suggestions p').bottom + scrollY });
    layer.replaceChildren(page);
    const grid = box('#grid');
    return {actors, w, h, hero, start: Math.max(0, hero - h), end, rects,
      gridTop: grid.top + scrollY, gridBottom: grid.bottom + scrollY,
      clearance: end - (box('#about .button').bottom + scrollY)};
  }

  // Смешивание двух соседних углов с учётом альфа-канала исключает
  // ступенчатый поворот при медленной прокрутке и на границе оборота.
  function turn(actor, angle) {
    const { ctx, pixels, kind } = actor;
    const image = sheets.get(kind);
    if (!ctx || !image?.naturalWidth) return false;
    const frame = Math.round(((angle % 36 + 36) % 36) * 32) / 32;
    if (frame === actor.phase) return true;
    actor.phase = frame;
    const first = Math.floor(frame);
    const blend = frame - first;
    const paint = (index, alpha) => {
      ctx.globalAlpha = alpha;
      ctx.drawImage(image, index % 6 * pixels, Math.floor(index / 6) * pixels,
        pixels, pixels, 0, 0, pixels, pixels);
    };
    ctx.clearRect(0, 0, pixels, pixels);
    ctx.globalCompositeOperation = 'source-over';
    paint(first % 36, 1 - blend);
    if (blend) {
      ctx.globalCompositeOperation = 'lighter';
      paint((first + 1) % 36, blend);
    }
    return true;
  }

  // Одна затухающая пружина для движения камеры. Точное решение за dt
  // даёт одинаковую инерцию на 60 и 120 Гц и не создаёт отскока.
  let position = 0, velocity = 0, last = 0, raf = 0;
  let launched = false;
  function follow(distance, dt, height) {
    if (Math.abs(distance - position) > height * .8) {
      position = distance;
      velocity = 0;
      return;
    }
    const rate = 38;
    const delta = position - distance;
    const drift = (velocity + rate * delta) * dt;
    const decay = Math.exp(-rate * dt);
    position = distance + (delta + drift) * decay;
    velocity = (velocity - rate * drift) * decay;
  }

  // Кадр и положение фиксируем в момент касания. Пока палец поднимается,
  // ягода может пролететь ещё несколько сантиметров.
  const hint = document.querySelector('#pick-hint');
  const cover = document.querySelector('.hero');
  const pointer = {x: 0, y: 0, hover: false, tap: -1, card: null};
  let pressed, aim, hintFrame, lastProbe = 0, lastMove = 0;

  // Проверяем только один пиксель у ближайших к указателю моделей.
  // Инвертируем те же перемещение, поворот и масштаб, что и при выводе.
  function onFruit(actor, x, y) {
    if (+actor.canvas.style.opacity < .21) return false;
    const dx = (x - actor.x) / actor.size, dy = (y - actor.y) / actor.size;
    if (dx * dx + dy * dy > .26) return false;
    const c = Math.cos(actor.angle), s = Math.sin(actor.angle);
    const u = dx*c + dy*s, v = dy*c - dx*s;
    const px = Math.floor((u + .5) * actor.pixels), py = Math.floor((v + .5) * actor.pixels);
    if (px < 0 || py < 0 || px >= actor.pixels || py >= actor.pixels) return false;
    if (!actor.noRead) {
      try { return actor.ctx.getImageData(px, py, 1, 1).data[3] > 45; }
      catch { actor.noRead = true; } // file:// может запрещать чтение пикселей.
    }
    const width = actor.kind === 'celery' ? .14 : actor.kind === 'leaf' ? .18 : .4;
    return (u / width) ** 2 + (v / .42) ** 2 < 1;
  }

  function identify(x, y, target, touch = false) {
    if (!target || modal.open || picker.open || target.closest(
      '.masthead, footer, a, .card-caption, .scene-controls, .filters, .suggestions, .empty, .hero-copy, #day .journal-copy, button:not(.card-link, .dish-preview)'
    )) return null;
    if (target.closest('.card-link:focus-visible, .dish-preview:focus-visible')) return null;
    if (!layer.hidden && scene) {
      for (let i = scene.actors.length - 1; i >= 0; --i) {
        const actor = scene.actors[i];
        if (onFruit(actor, x, y)) return actor;
      }
    }
    if (cover.contains(target)) {
      const kind = window.heroIngredientAt(x, y, touch ? 10 : 0);
      if (kind) return {kind};
    }
    return null;
  }

  function setAim(next) {
    aim = next;
    document.body.classList.toggle('picking-fruit', !!aim);
    hint.hidden = !aim;
    if (!aim) return;
    if (hint.dataset.kind !== aim.kind) {
      const group = ingredientList.find(item => item.kind === aim.kind);
      hint.textContent = group.name + ' · ' + group.count;
      hint.dataset.kind = aim.kind;
    }
    const left = Math.max(8, Math.min(innerWidth - hint.offsetWidth - 10, pointer.x + 15));
    const top = pointer.y > 62 ? pointer.y - 51 : pointer.y + 23;
    hint.style.transform = 'translate3d(' + left + 'px,' + top + 'px,0)';
  }

  function probe(now) {
    hintFrame = 0;
    if (!pointer.hover || modal.open || picker.open || now - lastMove > 2200) {
      setAim(null);
      return;
    }
    if (now - lastProbe > 42 || lastMove > lastProbe) {
      lastProbe = now;
      setAim(identify(pointer.x, pointer.y, document.elementFromPoint(pointer.x, pointer.y)));
    }
    hintFrame = requestAnimationFrame(probe);
  }

  function hoverCard(event) {
    const card = event.pointerType !== 'touch' && event.target.closest('.card, .choice-scene');
    if (card && pointer.card?.element === card) return;
    pointer.card = null;
    if (card) {
      const b = (card.querySelector('.thumb') || card).getBoundingClientRect();
      pointer.card = {element: card, x: b.left, right: b.right,
        y: b.top + scrollY, bottom: b.bottom + scrollY};
    }
  }
  function leave() {
    pointer.hover = false;
    pointer.card = null;
    pressed = null;
    setAim(null);
  }
  addEventListener('pointerover', hoverCard, {passive: true});
  addEventListener('pointermove', event => {
    if (!event.isPrimary) return;
    if (pressed && Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) > 12) pressed = null;
    if (event.pointerType === 'touch' || modal.open || picker.open) return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.hover = true;
    lastMove = performance.now();
    if (!hintFrame) hintFrame = requestAnimationFrame(probe);
  }, {passive: true});
  addEventListener('pointerdown', event => {
    pressed = null;
    if (!event.isPrimary || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey) return;
    const x = event.clientX, y = event.clientY;
    // На сенсорном экране браузер может перенести цель на соседнюю
    // кнопку. Геометрию проверяем в исходной точке касания.
    const touch = event.pointerType === 'touch';
    const target = document.elementFromPoint(x, y);
    const picked = identify(x, y, target, touch);
    const gap = touch && !layer.hidden && target?.closest('main') &&
      !target.closest('a, button') && event.target.closest('.card-link, .dish-preview');
    if (picked || gap) {
      pressed = {x, y, scroll: scrollY, kind: picked?.kind, touch};
    } else if (!layer.hidden) {
      pointer.x = x;
      pointer.y = y;
      pointer.tap = time;
    }
  }, {passive: true, capture: true});
  addEventListener('pointercancel', leave);
  addEventListener('blur', leave);
  // Сенсорный браузер посылает pointerleave сразу после pointerup,
  // до синтетического click. Выбор сохраняем до самого клика.
  root.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') leave();
  });
  // Сам браузер отличает нажатие от прокрутки. Ничего не захватываем
  // при pointerdown, а перехватываем только завершённый клик по продукту.
  addEventListener('click', event => {
    const hit = pressed;
    pressed = null;
    if (!hit || !event.detail || Math.abs(scrollY - hit.scroll) > 3 ||
        Math.hypot(event.clientX - hit.x, event.clientY - hit.y) > (hit.touch ? 28 : 14)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    leave();
    if (hit.kind) showIngredients(hit.kind);
  }, true);

  function breeze(actor, x, y, dt, width, t) {
    const pulse = Math.max(0, 1 - (time - pointer.tap) / .64);
    const reach = Math.min(196, width * .30) + actor.size * .43;
    const dx = x - pointer.x, dy = y - pointer.y;
    const distance = Math.hypot(dx, dy);
    const breezeZone = ease(actor.size * .46 + 18, actor.size * .6 + 62, distance);
    const power = (pointer.hover && actor !== aim ? breezeZone : 0) + 2.2 * pulse * pulse;
    const strength = power * ease(reach, 0, distance) * Math.min(width * .066, 46)
      * ease(0, .12, Math.min(t, 1 - t)) / Math.max(distance, reach * .35);
    const response = 1 - Math.exp(-dt * 10);
    actor.dx = mix(actor.dx, dx * strength, response);
    actor.dy = mix(actor.dy, (dy - reach * .12) * strength, response);
  }

  function distanceTo(rect, x, y) {
    return Math.hypot(Math.max(0, rect.x - x, x - rect.right),
      Math.max(0, rect.y - y, y - rect.bottom));
  }

  function paint(now) {
    raf = 0;
    if (disabled() || modal.open || picker.open || document.hidden) return;
    if (!scene) scene = compose();
    const {w, h, hero, start, end, rects, actors} = scene;
    const goal = Math.max(0, Math.min(scrollY, root.scrollHeight - h));
    if (goal <= start && (!launched || position <= start + .15 || position - goal > h * .8)) {
      layer.hidden = true;
      launched = false;
      pointer.tap = -1;
      time = 0;
      position = goal;
      velocity = last = 0;
      return;
    }
    if (!ready) return;
    if (!launched) {
      lead = root.classList.contains('orchard') ? Math.floor((film.currentTime + 1.35) / 3) % 4 : 0;
      launched = true;
      position = start;
    }
    // Время сцены не зависит от колёсика. После паузы продолжаем
    // с того же кадра, не догоняя время, проведённое на другой вкладке.
    const dt = last ? Math.min((now - last) * .001, .05) : 0;
    last = now;
    time += dt;
    follow(goal, dt || 1 / 60, h);
    const entry = ease(0, Math.min(h * .14, 110), position - start);
    const scroll = (position - start) / h;
    const lift = .08 * Math.tanh((goal - position) / (h * .12));
    layer.hidden = false;
    for (const actor of actors) {
      const {path, seconds, delay, depth, size, margin, twist, tilt, peak, canvas, pixels, model, toss} = actor;
      if (toss && end - goal > h + scene.clearance + size) {
        canvas.style.opacity = '0';
        continue;
      }
      const span = 1 + margin * 2;
      // Под мышью предмет ненадолго замедляется. Накопленное отставание
      // плавно сходит на нет после ухода указателя.
      actor.lag = aim === actor ? Math.min(.95, actor.lag + dt * .86) : actor.lag * Math.exp(-dt * .42);
      const phase = delay + (time - actor.lag) / seconds + (peak === null ? scroll * depth / span : 0);
      const lap = Math.floor(phase);
      const t = phase - lap;
      const rise = 4 * t * (1 - t);
      let y = h * (1 + margin - span * (t + .035 * rise));
      if (peak !== null) y = h * mix(1 + margin, peak - lift * depth, rise);
      if (toss) y = end - goal + mix(size * .64 + 20, -scene.clearance * toss, rise);
      const [from, control, to] = path;
      let x = w * mix(mix(from, control, t), mix(control, to, t), t);
      // В каталоге основная пара проходит между центрами фотографий.
      if (actor.central) {
        const gridY = y + position;
        const nearGrid = ease(scene.gridTop - h * .38, scene.gridTop, gridY)
          * ease(scene.gridBottom + h * .38, scene.gridBottom, gridY);
        x = mix(x, w * .5, nearGrid * .58);
      }
      breeze(actor, x, y, dt, w, t);
      x += actor.dx;
      y += actor.dy;
      if (y < -size * .55 - 18 || y > h + size * .55 + 18) {
        canvas.style.opacity = '0';
        continue;
      }
      const pageY = y + goal;
      // Совмещаем два плана только в нижней части обложки, ниже заголовка.
      const overlap = ease(hero - Math.min(290, h * .34), hero - Math.min(75, h * .095), pageY);
      let alpha = entry * overlap * ease(end + size * .5, end - 8, pageY);
      // Локально смягчаем изображение рядом с буквами, сохраняя траекторию.
      for (const rect of rects) {
        alpha = Math.min(alpha, ease(size * .41, size * .58 + 17, distanceTo(rect, x, pageY)));
      }
      const card = pointer.card;
      // Когда курсор приближается к продукту над фотографией, возвращаем
      // его в полный цвет, чтобы его можно было выбрать и с самой карточки.
      const veil = card && aim !== actor ? Math.max(
        ease(0, size * .54 + 12, distanceTo(card, x, pageY)),
        ease(size * .58 + 110, size * .46 + 25, Math.hypot(pointer.x - x, pointer.y - y))
      ) : 1;
      actor.veil = mix(actor.veil, veil, 1 - Math.exp(-dt * 13));
      alpha *= actor.veil;
      const kind = typeof model === 'number' ? cuts[((model + lead + lap) % cuts.length + cuts.length) % cuts.length] : model;
      if (kind !== actor.kind) {
        actor.kind = kind;
        canvas.dataset.kind = kind;
        actor.phase = -1;
      }
      if (!alpha || !turn(actor, tilt + twist * (t - .5) * 18)) {
        canvas.style.opacity = '0';
        continue;
      }
      const angle = actor.rotation + twist * (t - .5) + actor.dx * .004;
      actor.x = x;
      actor.y = y;
      actor.angle = angle;
      canvas.style.opacity = String(alpha);
      canvas.style.transform = 'translate3d(' + (x - pixels / 2) + 'px,' + (y - pixels / 2) +
        'px,0) rotate(' + angle + 'rad) scale(' + size / pixels + ')';
    }
    raf = requestAnimationFrame(paint);
  }

  function wake() {
    if (document.hidden || disabled() || modal.open || picker.open) {
      leave();
      pointer.tap = -1;
      if (raf) cancelAnimationFrame(raf);
      raf = last = 0;
      layer.hidden = true;
      return;
    }
    if (!requested) preload();
    if (!raf) raf = requestAnimationFrame(paint);
  }
  function resize() {
    pointer.card = null;
    scene = null;
    wake();
  }
  const resizeObserver = new ResizeObserver(resize);
  for (const element of document.querySelectorAll('.hero, #day, #day .journal-copy, #recipes, #start, #about, footer')) {
    resizeObserver.observe(element);
  }
  new MutationObserver(resize).observe(root, {attributes: true, attributeFilter: ['class', 'lang']});
  // Сохраняем холсты и инерцию во время чтения рецепта.
  const dialogs = new MutationObserver(wake);
  for (const element of [modal, picker]) dialogs.observe(element, {attributes: true, attributeFilter: ['open']});
  addEventListener('scroll', wake, {passive: true});
  addEventListener('resize', resize);
  addEventListener('pageshow', resize);
  document.addEventListener('visibilitychange', wake);
  reduce.addEventListener('change', resize);
  data?.addEventListener?.('change', resize);
  wake();
})();

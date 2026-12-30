'use strict';

const $ = selector => document.querySelector(selector);
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#${name}"/></svg>`;
const menu = $('.menu');
const nav = $('#nav');
const navLinks = [...nav.querySelectorAll('a[href^="#"]')];
const sections = navLinks.map(link => $(link.hash));
const grid = $('#grid');
const filters = [...document.querySelectorAll('[data-filter]')];
const dialog = $('#recipe');
const saveButton = $('.modal-controls .save');
const storageKey = 'nicole-naturals.bookmarks.v1';
const saved = new Set();
const languageToggle = $('.language-toggle');
const say = (ru, en) => english ? en : ru;
const filterKeys = new Map(recipesRu.map(recipe => [recipe.id, recipe.category]));
let english = document.documentElement.lang === 'en';
let recipes = english ? recipesEn : recipesRu;
let selected = 'Все';
let openedBy;
let messageTimer;

try {
  const values = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(values)) {
    for (const recipe of recipes) if (values.includes(recipe.id)) saved.add(recipe.id);
  }
} catch {
  // При запрете доступа к хранилищу закладки работают в текущей вкладке.
}

function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? say('Закрыть меню', 'Close menu') : say('Открыть меню', 'Open menu'));
}
menu.addEventListener('click', () => {
  const opening = !nav.classList.contains('open');
  setMenu(opening);
  if (opening) navLinks[0].focus({preventScroll: true});
});
nav.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || !link.hash || !nav.classList.contains('open')) return;
  const target = link.hash === '#home' ? $('main') : $(link.hash);
  target.tabIndex = -1;
  target.focus({preventScroll: true});
});
window.matchMedia('(max-width: 760px)').addEventListener('change', () => setMenu(false));
document.addEventListener('click', event => {
  if (!menu.contains(event.target) && nav.classList.contains('open')) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.masthead') && nav.classList.contains('open')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
function highlightSection() {
  $('.masthead').classList.toggle('scrolled', window.scrollY > 24);
  const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
  const active = bottom ? sections.at(-1) : sections.filter(section =>
    section.getBoundingClientRect().top <= $('.masthead').offsetHeight + 50
  ).at(-1) || sections[0];
  const link = navLinks[sections.indexOf(active)];
  if (link.hasAttribute('aria-current')) return;
  for (const item of navLinks) item.removeAttribute('aria-current');
  link.setAttribute('aria-current', 'location');
}
window.addEventListener('scroll', highlightSection, {passive: true});
window.addEventListener('resize', highlightSection);

const russianPlurals = new Intl.PluralRules('ru');
function quantity(number, one, few, many, singular) {
  const russian = {one, few, many}[russianPlurals.select(number)];
  return number + ' ' + say(russian, number === 1 ? singular : singular + 's');
}

function meta(recipe, detail = false) {
  const count = recipe.ingredients.length;
  const ingredients = quantity(count, 'ингредиент', 'ингредиента', 'ингредиентов', 'ingredient');
  const portions = quantity(recipe.servings, 'порция', 'порции', 'порций', 'serving');
  const extra = detail ? portions :
    `<span class="ingredient-count">${ingredients}</span><span class="serving-count">${portions}</span>`;
  return `<span class="meta">${icon('clock')}<span>${recipe.minutes} ${say('мин', 'min')}</span><span class="dot"></span>${extra}</span>`;
}

function card(recipe) {
  return `<article class="card">
    <button class="card-link" data-recipe="${recipe.id}" aria-haspopup="dialog">
      <span class="thumb"><img src="assets/photos/${recipe.id}.webp" width="622" height="622" loading="lazy" alt=""></span>
      <span class="card-caption">
        <span class="card-title">${recipe.title}</span>
        ${meta(recipe)}
      </span>
    </button>
    <button class="round save" data-save="${recipe.id}">${icon('bookmark')}</button>
  </article>`;
}

function showCards() {
  const items = recipes.filter(recipe => selected === 'saved' ? saved.has(recipe.id) :
    selected === 'Все' || selected === filterKeys.get(recipe.id));
  grid.innerHTML = items.map(card).join('');
  $('.empty').hidden = items.length > 0;
  $('#results').textContent = quantity(items.length, 'рецепт', 'рецепта', 'рецептов', 'recipe');
  refreshBookmarks();
  highlightSection();
}

function filterBy(value) {
  selected = value;
  filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === value)));
  showCards();
}
for (const filter of filters) filter.addEventListener('click', () => filterBy(filter.dataset.filter));
for (const link of document.querySelectorAll('main a[href="#recipes"]')) {
  link.addEventListener('click', () => filterBy('Все'));
}
$('[data-show-all]').addEventListener('click', () => {
  filterBy('Все');
  filters[0].focus({preventScroll: true});
  $('#recipes').scrollIntoView();
});

function refreshBookmarks() {
  for (const button of document.querySelectorAll('[data-save]')) {
    const id = button.dataset.save;
    const active = saved.has(id);
    button.setAttribute('aria-pressed', String(active));
    const action = active ? say('Убрать из избранного', 'Remove from saved recipes') : say('Добавить в избранное', 'Save recipe');
    const title = recipes.find(recipe => recipe.id === id).title;
    button.setAttribute('aria-label', action + say(' «' + title + '»', ' “' + title + '”'));
    button.title = action;
  }
  $('.saved-count').textContent = saved.size;
  $('.saved-count').hidden = !saved.size;
  $('.saved-filter').setAttribute('aria-label', say('Избранное — ', 'Saved recipes — ') + saved.size);
}

function toggleBookmark(button) {
  const id = button.dataset.save;
  if (saved.has(id)) saved.delete(id);
  else saved.add(id);
  let message = saved.has(id) ? say('Рецепт добавлен в избранное', 'Recipe saved') : say('Рецепт убран из избранного', 'Recipe removed from saved recipes');
  try {
    localStorage.setItem(storageKey, JSON.stringify([...saved]));
  } catch {
    message += say(' · Только в этой вкладке', ' · In this tab only');
  }
  const toast = dialog.open ? $('.dialog-message') : $('.toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(messageTimer);
  messageTimer = setTimeout(clearMessage, 2200);

  if (selected === 'saved' && !dialog.open) {
    const index = [...grid.querySelectorAll('.save')].indexOf(button);
    showCards();
    const remaining = grid.querySelectorAll('.save');
    (remaining[Math.min(index, remaining.length-1)] || $('.saved-filter')).focus({preventScroll:true});
  } else refreshBookmarks();
}
function clearMessage() {
  for (const toast of document.querySelectorAll('.toast')) {
    toast.classList.remove('visible');
    toast.textContent = '';
  }
}

const picker = $('#ingredient-picker');
const pickTitle = $('#pick-title');
const pickItems = $('#pick-items');
const pickAll = $('.pick-all');
const pickPortrait = $('.pick-portrait');
let ingredientList;
function groupIngredients() {
  const names = english ? ingredientsByKindEn : ingredientsByKindRu;
  return Object.entries(names).map(([kind, name]) => {
    const dishes = recipes.filter(recipe => recipe.ingredients.some(item => item[2] === kind));
    const count = quantity(dishes.length, 'рецепт', 'рецепта', 'рецептов', 'recipe');
    return {kind, name, dishes, count};
  });
}

function showIngredients(kind) {
  const group = ingredientList.find(item => item.kind === kind);
  picker.dataset.kind = kind || '';
  pickAll.hidden = pickPortrait.hidden = !group;
  $('.pick-note').hidden = !!group;
  $('#pick-count').textContent = group ? group.count : say('Подборка рецептов', 'Recipe finder');
  pickTitle.textContent = group ? group.name : say('Выберите ингредиент', 'Pick an ingredient');
  pickItems.classList.toggle('pick-index', !group);
  if (!group) {
    pickItems.innerHTML = ingredientList.map(item =>
      `<button type="button" class="pick-option" data-ingredient="${item.kind}">
        <span class="pick-portrait" style="background-image:url(assets/photos/flight-${item.kind}.webp)" aria-hidden="true"></span>
        <span>${item.name}<small>${item.count}</small></span>
      </button>`).join('');
  } else {
    pickPortrait.style.backgroundImage = 'url(assets/photos/flight-' + kind + '.webp)';
    pickItems.innerHTML = group.dishes.map(recipe => {
      const [product, quantity] = recipe.ingredients.find(item => item[2] === kind);
      return `<button class="pick-result" type="button" data-recipe="${recipe.id}" aria-haspopup="dialog">
        <img src="assets/photos/${recipe.id}.webp" width="100" height="100" alt="">
        <span>
          <span class="pick-time">${icon('clock')}${recipe.minutes} ${say('мин', 'min')}<span class="dot"></span>${recipe.category}</span>
          <span class="pick-name">${recipe.title}</span>
          <small>${product} — ${quantity}</small>
        </span>
        ${icon('right')}
      </button>`;
    }).join('');
  }
  const pantryId={lime:'P105',orange:'P008',grapefruit:'P041',lemon:'P108',blueberry:'P039',currant:'P213',celery:'P194'}[kind];
  const target=new URLSearchParams({lang:english?'en':'ru'});
  if(params.get('film')==='morning')target.set('film','morning');
  if(pantryId){target.set('product',pantryId);target.set('cook','1');}
  if(kind==='leaf')target.set('herbs','1');
  const link=document.createElement('a');
  link.className='guide-link';
  link.href='ingredients.html?'+target+(pantryId?'':'#directory');
  link.innerHTML=(group?say('Ещё рецепты в гиде','More recipes in the guide'):say('Все продукты и рецепты','All ingredients and recipes'))+icon('right');
  pickItems.parentNode.querySelector('.guide-link')?.remove();
  pickItems.after(link);
  clearMessage();
  if (!picker.open) picker.showModal();
  else pickTitle.focus({preventScroll: true});
  picker.querySelector('.dialog-body').scrollTop = 0;
}
$('.pick-launch').addEventListener('click', () => showIngredients());
pickAll.addEventListener('click', () => {
  const lastKind = picker.dataset.kind;
  showIngredients();
  pickItems.querySelector('[data-ingredient="' + lastKind + '"]')?.focus({preventScroll: true});
});
pickItems.addEventListener('click', event => {
  const button = event.target.closest('[data-ingredient]');
  if (button) showIngredients(button.dataset.ingredient);
});
$('.pick-close').addEventListener('click', () => picker.close());
picker.addEventListener('click', event => {
  if (event.target === picker) picker.close();
});

function openRecipe(button) {
  const recipe = recipes.find(recipe => recipe.id === button.dataset.recipe);
  openedBy = button;
  clearMessage();
  $('#recipe-content').innerHTML = `
    <div class="detail-hero">
      <img src="assets/photos/${recipe.id}.webp" alt="" width="622" height="622">
      <div>
        <span class="category">${recipe.category}</span>
        <h2 id="dish-name">${recipe.title}</h2>
        ${meta(recipe, true)}
      </div>
    </div>
    <h3>${say('Ингредиенты', 'Ingredients')}</h3>
    <dl>${recipe.ingredients.map(([name, qty]) => `<div><dt>${name}</dt><dd>${qty}</dd></div>`).join('')}</dl>
    <h3>${say('Как приготовить', 'Directions')}</h3>
    <ol>${recipe.steps.map(step => `<li>${step}</li>`).join('')}</ol>
    <p class="tip"><strong>${say('Мой совет.', 'My tip.')}</strong> ${recipe.tip}</p>
    <p class="mention">${say('Уже приготовили? Отметьте меня в Instagram', 'Made this recipe? Tag me on Instagram')} <a href="https://www.instagram.com/nicolenaturalss/" rel="noopener noreferrer" target="_blank">@nicolenaturalss</a></p>
    <div class="toast dialog-message" role="status"></div>`;
  saveButton.dataset.save = recipe.id;
  refreshBookmarks();
  dialog.showModal();
  dialog.querySelector('.dialog-body').scrollTop = 0;
}

document.addEventListener('click', event => {
  const openButton = event.target.closest('[data-recipe]');
  const bookmark = event.target.closest('[data-save]');
  if (openButton) openRecipe(openButton);
  else if (bookmark) toggleBookmark(bookmark);
});
$('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => {
  clearMessage();
  if (selected === 'saved') {
    const fromGrid = grid.contains(openedBy);
    const id = openedBy.dataset.recipe;
    showCards();
    if (fromGrid) openedBy = grid.querySelector(`[data-recipe="${id}"]`) || $('.saved-filter');
  }
  openedBy.focus({preventScroll: true});
});

const choices = [
  ['blueberry', 'Есть только пять минут', 'I only have five minutes'],
  ['papaya', 'Хочется чего-то сладкого', 'I’d love something sweet'],
  ['sweet-potato', 'Готовлю ужин на двоих', 'I’m making dinner for two']
];
const dishPhotos = [...document.querySelectorAll('.dish-photo')];
let dishLinks;
let featured = 0;
function previewDish(index) {
  featured = (index + choices.length) % choices.length;
  const [id] = choices[featured];
  const recipe = recipes.find(item => item.id === id);
  dishPhotos.forEach((photo, i) => photo.classList.toggle('active', i === featured));
  dishLinks.forEach((link, i) => link.classList.toggle('previewed', i === featured));
  $('.dish-preview').dataset.recipe = id;
  $('.dish-preview').setAttribute('aria-label', say('Открыть рецепт «' + recipe.title + '»', 'View recipe for ' + recipe.title));
  $('.scene-count').textContent = (featured + 1) + ' / ' + choices.length;
  $('#shown-dish').textContent = recipe.title;
}
function renderChoices() {
  $('#choices').innerHTML = choices.map(([id, ru, en]) => {
    const recipe = recipes.find(item => item.id === id);
    return `<button class="choice" data-recipe="${id}" aria-haspopup="dialog">
      <span><span class="label">${say(ru, en)}</span>
      <span class="sub">${recipe.title} · ${recipe.minutes} ${say('мин', 'min')}</span></span>
      <span class="choice-action"><span>${say('Открыть рецепт', 'View recipe')}</span>${icon('right')}</span>
    </button>`;
  }).join('');
  dishLinks = [...document.querySelectorAll('.choice')];
  dishLinks.forEach((button, i) => {
    button.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') previewDish(i);
    });
    button.addEventListener('focus', () => previewDish(i));
    button.addEventListener('click', () => previewDish(i));
  });
  previewDish(featured);
}
$('.scene-controls .previous').addEventListener('click', () => previewDish(featured - 1));
$('.scene-controls .next').addEventListener('click', () => previewDish(featured + 1));

// Keep the editorial copy next to its translation, including accessible names.
const translations = [];
for (const [source, attribute] of [['data-en', null], ['data-en-label', 'aria-label'],
  ['data-en-title', 'title'], ['data-en-content', 'content'], ['data-en-alt', 'alt']]) {
  for (const element of document.querySelectorAll('[' + source + ']')) {
    const ru = attribute ? element.getAttribute(attribute) : element.textContent;
    translations.push({element, attribute, ru, en: element.getAttribute(source)});
  }
}
function renderLanguage() {
  document.documentElement.lang = english ? 'en' : 'ru';
  document.querySelectorAll('[data-guide]').forEach(link => {
    const guide = new URLSearchParams({lang: document.documentElement.lang});
    if (params.get('film') === 'morning') guide.set('film', 'morning');
    if(link.dataset.guide==='recipes')guide.set('view','recipes');
    link.href = 'ingredients.html?' + guide;
  });
  recipes = english ? recipesEn : recipesRu;
  ingredientList = groupIngredients();
  for (const {element, attribute, ru, en} of translations) {
    if (attribute) element.setAttribute(attribute, say(ru, en));
    else element.textContent = say(ru, en);
  }
  languageToggle.querySelector('span').textContent = say('EN', 'RU');
  languageToggle.title = say('Переключить на английский', 'Switch to Russian');
  languageToggle.setAttribute('aria-label', languageToggle.title);
  languageToggle.hidden = false;
  setMenu(nav.classList.contains('open'));
  clearMessage();
  for (const el of [$('#recipe-content'), pickItems, pickTitle, $('#pick-count'), $('#pick-hint')]) {
    el.replaceChildren();
  }
  $('#pick-hint').hidden = true;
  delete $('#pick-hint').dataset.kind;
  renderChoices();
  showCards();
  document.dispatchEvent(new Event('nicole:language'));
}

languageToggle.addEventListener('click', () => {
  const offset = $('.masthead').offsetHeight;
  const anchor = [...document.querySelectorAll('main > section, #grid article, footer')]
    .filter(node => node.getBoundingClientRect().top <= offset + 10).at(-1);
  const position = anchor?.getBoundingClientRect().top;
  const recipeId = anchor?.querySelector(':scope > .card-link')?.dataset.recipe;
  english = !english;
  renderLanguage();
  const current = recipeId ? grid.querySelector('[data-recipe="' + recipeId + '"]') : anchor;
  if (current) window.scrollBy({top: current.getBoundingClientRect().top - position, behavior: 'instant'});
  const lang = document.documentElement.lang;
  try { localStorage.setItem(languageKey, lang); } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.set('lang', lang);
    history.replaceState(history.state, '', url);
  }
});

const topics = [...document.querySelectorAll('[data-topic]')];
function selectTopic(button) {
  for (const topic of topics) {
    const active = topic === button;
    topic.setAttribute('aria-pressed', String(active));
    document.getElementById(topic.getAttribute('aria-controls')).hidden = !active;
    document.getElementById('photo-' + topic.dataset.topic).classList.toggle('active', active);
  }
}
for (const topic of topics) topic.addEventListener('click', () => selectTopic(topic));
renderLanguage();

// Recipe links from the ingredient guide use the same dialog and bookmarks as the grid.
const linkedRecipe = params.get('recipe');
const linkedCard = linkedRecipe && [...grid.querySelectorAll('[data-recipe]')]
  .find(item => item.dataset.recipe === linkedRecipe);
if (linkedCard) {
  openRecipe(linkedCard);
  dialog.addEventListener('close', () => {
    if (location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.searchParams.delete('recipe');
      url.hash = 'recipes';
      history.replaceState(history.state, '', url);
    }
    linkedCard.scrollIntoView({block: 'center', behavior: 'instant'});
  }, {once: true});
}

// Не запрашиваем фильм до появления обложки в окне. При экономии трафика
// и ограничении движения пользователь может включить его вручную.
function setupCoverFilm() {
  const film = $('#morning');
  const toggle = $('.film-toggle');
  const swap = $('.film-switch');
  const label = $('.note');
  const poster = $('.hero-art img');
  const portraitPoster = $('.hero-art source');
  const portraitQuery = portraitPoster.media;
  const portrait = window.matchMedia(portraitQuery);
  const ring = toggle.querySelector('.elapsed');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = window.matchMedia('(max-width: 760px)');
  const formats = [];
  if (film.canPlayType('video/mp4; codecs="avc1.640028"')) formats.push('mp4');
  if (film.canPlayType('video/webm; codecs="vp9"')) formats.push('webm');
  if (!formats.length) return;
  let citrus = document.documentElement.classList.contains('orchard');
  let wantsPlay = !reduced.matches && !navigator.connection?.saveData;
  let onScreen = false;
  let formatIndex = 0;
  let revision = 0;
  let frame = 0;
  let pipeline;
  let attemptedSeamless = false;
  let pageHidden = false;

  function setControl(playing) {
    const name = playing ? say('Поставить видео на паузу', 'Pause video') : say('Воспроизвести видео', 'Play video');
    toggle.setAttribute('aria-label', name);
    toggle.title = name;
    toggle.classList.toggle('playing', playing);
  }

  function progress() {
    if (citrus || !film.duration) return;
    const t = film.currentTime;
    ring.style.strokeDashoffset = String(1 - t / film.duration);
    // Стрелка указывает на стакан только в исходном общем плане.
    label.classList.toggle('away', t > .45 && t < film.duration - 1.22);
  }

  function tick() {
    progress();
    if (!film.paused) frame = requestAnimationFrame(tick);
  }

  function canAdvance() {
    return onScreen && !document.hidden && !pageHidden && wantsPlay && !dialog.open && !picker.open && formatIndex < formats.length;
  }

  function readFragments(bytes) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let initEnd = 0;
    let fragmentStart = -1;
    const fragments = [];
    for (let offset = 0; offset + 8 <= bytes.length;) {
      const size = view.getUint32(offset) || bytes.length - offset;
      const end = offset + size;
      if (size < 8 || end > bytes.length) throw new Error('Invalid MP4 box');
      const type = String.fromCharCode(...bytes.subarray(offset + 4, offset + 8));
      if (type === 'moof') {
        if (fragmentStart !== -1) throw new Error('Missing media data');
        if (!initEnd) initEnd = offset;
        fragmentStart = offset;
      } else if (type === 'mdat' && fragmentStart !== -1) {
        fragments.push(bytes.subarray(fragmentStart, end));
        fragmentStart = -1;
      }
      offset = end;
    }
    if (!initEnd || !fragments.length || fragmentStart !== -1) throw new Error('Expected fragmented MP4');
    for (let offset = 0; offset + 8 <= initEnd; offset++) {
      // AVCDecoderConfigurationRecord carries the exact profile, flags and level.
      if (view.getUint32(offset) !== 0x61766343 || bytes[offset + 4] !== 1) continue;
      const profile = Array.from(bytes.subarray(offset + 5, offset + 8), part => part.toString(16).padStart(2, '0')).join('');
      return { init: bytes.subarray(0, initEnd), fragments, mime: `video/mp4; codecs="avc1.${profile}"` };
    }
    throw new Error('Missing AVC configuration');
  }

  function releaseMedia() {
    const previous = pipeline;
    pipeline = undefined;
    previous?.controller.abort();
    film.pause();
    if (film.hasAttribute('src')) {
      film.removeAttribute('src');
      film.load();
    }
    if (previous?.url) URL.revokeObjectURL(previous.url);
    film.loop = true;
  }

  function fallback(active) {
    if (pipeline !== active) return;
    ++revision;
    film.classList.remove('ready');
    releaseMedia();
    sync();
  }

  function feed(active) {
    const buffer = active?.buffer;
    if (pipeline !== active || !buffer || buffer.updating || !canAdvance()) return;
    try {
      const ranges = buffer.buffered;
      const time = film.currentTime;
      if (ranges.length && ranges.start(0) < time - 8) {
        buffer.remove(0, time - 6);
        return;
      }
      if (ranges.length && ranges.end(ranges.length - 1) >= time + 3) return;
      buffer.appendBuffer(active.fragments[active.next]);
      active.next = (active.next + 1) % active.fragments.length;
    } catch {
      fallback(active);
    }
  }

  async function startSeamless(url) {
    attemptedSeamless = true;
    const active = { controller: new AbortController(), next: 0 };
    pipeline = active;
    const { signal } = active.controller;
    try {
      const response = await fetch(url, { signal });
      if (!response.ok) throw new Error('Media request failed');
      const data = readFragments(new Uint8Array(await response.arrayBuffer()));
      if (pipeline !== active) return;
      if (!MediaSource.isTypeSupported(data.mime)) throw new Error('MSE codec unsupported');
      const source = new MediaSource();
      active.fragments = data.fragments;
      active.url = URL.createObjectURL(source);
      source.addEventListener('sourceopen', () => {
        try {
          const buffer = source.addSourceBuffer(data.mime);
          // Sequence mode places the next fragment at the current buffered end,
          // even when that fragment belongs to the beginning of the next cycle.
          buffer.mode = 'sequence';
          active.buffer = buffer;
          buffer.addEventListener('updateend', () => feed(active), { signal });
          buffer.addEventListener('error', () => fallback(active), { signal });
          buffer.appendBuffer(data.init);
          sync();
        } catch {
          fallback(active);
        }
      }, { once: true, signal });
      source.addEventListener('sourceclose', () => fallback(active), { once: true, signal });
      film.loop = false;
      film.src = active.url;
      sync();
    } catch {
      fallback(active);
    }
  }

  function sync() {
    // Уход обложки из кадра останавливает только видео. Явная пауза — всю сцену.
    document.documentElement.classList.toggle('motion-paused', !wantsPlay);
    if (!canAdvance()) {
      film.pause();
      setControl(false);
      return;
    }
    if (!film.hasAttribute('src')) {
      if (pipeline) return;
      const file = citrus ? 'citrus' : 'hero';
      const format = formats[formatIndex];
      const vertical = citrus ? portrait.matches : mobile.matches;
      const url = `assets/video/${file}${vertical ? '-mobile' : ''}.${format}${citrus ? '?v=garden' : ''}`;
      film.muted = true;
      if (citrus && format === 'mp4' && !attemptedSeamless && /^https?:$/.test(location.protocol) && window.MediaSource) {
        setControl(true);
        startSeamless(url);
        return;
      }
      film.src = url;
    }
    feed(pipeline);
    if (!film.paused) return;
    const request = revision;
    film.play().catch(error => {
      if (request === revision && error.name === 'NotAllowedError') {
        wantsPlay = false;
        document.documentElement.classList.add('motion-paused');
        setControl(false);
      }
    });
  }

  function updateFilmLabels() {
    swap.querySelector('span').textContent = citrus ? say('Сменить ролик', 'Switch video') : say('3D-версия', '3D video');
    swap.title = citrus ? say('Показать ролик «Сок и лайм»', 'Show the juice and lime video')
      : say('Показать 3D-версию с цитрусами', 'Show the 3D citrus video');
    poster.alt = citrus ? say('Дольки цитрусов, голубика, красная смородина и пучки сельдерея в солнечном свете',
      'Citrus slices, blueberries, red currants and bunches of celery in the sunlight')
      : say('Свежий сок из сельдерея, спелая папайя, лайм и голубика на утреннем солнце',
        'Fresh celery juice, ripe papaya, lime and blueberries in the morning sun');
    setControl(!film.paused);
  }
  document.addEventListener('nicole:language', updateFilmLabels);

  function selectFilm() {
    ++revision;
    cancelAnimationFrame(frame);
    film.classList.remove('ready');
    releaseMedia();
    document.documentElement.classList.toggle('orchard', citrus);
    swap.classList.toggle('citrus', citrus);
    updateFilmLabels();
    portraitPoster.media = citrus ? portraitQuery : 'not all';
    poster.src = citrus ? 'assets/photos/citrus-poster.webp?v=garden' : 'assets/photos/hero.webp';
    label.classList.toggle('away', citrus);
    ring.style.strokeDashoffset = '1';
    setControl(false);
    toggle.hidden = false;
    swap.hidden = false;
    formatIndex = 0;
    attemptedSeamless = false;
    sync();
  }

  toggle.addEventListener('click', () => {
    wantsPlay = !wantsPlay;
    sync();
  });
  swap.addEventListener('click', () => {
    citrus = !citrus;
    selectFilm();
    if (location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.searchParams.set('film', citrus ? 'citrus' : 'morning');
      history.replaceState(history.state, '', url);
    }
  });
  film.addEventListener('seeked', progress);
  film.addEventListener('timeupdate', () => feed(pipeline));
  film.addEventListener('waiting', () => feed(pipeline));
  film.addEventListener('playing', () => {
    film.classList.add('ready');
    setControl(true);
    cancelAnimationFrame(frame);
    if (!citrus) tick();
  });
  film.addEventListener('pause', () => {
    if (!film.paused) return;
    cancelAnimationFrame(frame);
    setControl(false);
    progress();
  });
  film.addEventListener('error', () => {
    if (!film.error) return;
    if (pipeline) {
      fallback(pipeline);
      return;
    }
    ++revision;
    cancelAnimationFrame(frame);
    film.classList.remove('ready');
    label.classList.toggle('away', citrus);
    releaseMedia();
    if (++formatIndex < formats.length) sync();
    else toggle.hidden = true;
  });
  reduced.addEventListener('change', () => {
    wantsPlay = !reduced.matches && !navigator.connection?.saveData;
    selectFilm();
  });
  portrait.addEventListener('change', () => {
    if (citrus) selectFilm();
  });
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', event => {
    pageHidden = true;
    sync();
    if (!event.persisted) releaseMedia();
  });
  window.addEventListener('pageshow', () => {
    pageHidden = false;
    sync();
  });
  dialog.addEventListener('close', sync);
  const syncDialogs = new MutationObserver(sync);
  for (const modal of [dialog, picker]) syncDialogs.observe(modal, {attributes: true, attributeFilter: ['open']});
  selectFilm();
  let visibleCover;
  const header = $('.masthead');
  const observeCover = () => {
    visibleCover?.disconnect();
    visibleCover = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    }, {rootMargin: `-${header.offsetHeight + 2}px 0px 0px`});
    visibleCover.observe($('.hero-art'));
  };
  observeCover();
  new ResizeObserver(observeCover).observe(header);
}
setupCoverFilm();

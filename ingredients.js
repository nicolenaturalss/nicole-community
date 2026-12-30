'use strict';

(() => {
  const $ = sel => document.querySelector(sel);
  const icon = name => '<svg class="icon" aria-hidden="true"><use href="#'+name+'"/></svg>';
  const escape = s => String(s).replaceAll('&', '&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const get = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const set = (key,v) => { try { localStorage.setItem(key,v); return true; } catch { return false; } };
  const loc = new URL(location.href);
  const langKey = 'nicole-naturals.language';
  const gallery = loc.searchParams.get('view')==='recipes';
  document.body.classList.toggle('plates',gallery);
  const saveKey = gallery?'nicole-naturals.plates.v1':'nicole-naturals.pantry.v1';
  const params = loc.searchParams;
  const initialProduct = params.get('product');
  const initialDish = params.get('dish');
  const jumpToFood = params.get('cook')==='1';
  const byDish = new Map(kitchenBook.recipes.map(r=>[r.id,r]));
  const inRecipes = p=>!!kitchenBook.links[p.id];
  const suggestions = p=>kitchenBook.links[p.id]||kitchenBook.other[p.id];
  let dishId='', dishLimit=3;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width:760px)');
  const index = new Map(pantryItems.map(p=>[p.id,p]));
  const search = $('#query'), rail = $('#rail'), list = $('#pantry-list'), letters = $('#letters');
  const dialog = $('#item'), title = $('#section-title'), nav = $('#nav'), menu = $('.menu');
  const switcher = $('.language-toggle');
  const categories = [
    ['Все','All'],['Фрукты и ягоды','Fruit & berries'],['Овощи и зелень','Vegetables'],['Травы','Herbs'],
    ['Орехи и семена','Nuts & seeds'],['Крупы и бобовые','Grains & beans'],['Специи','Spices'],
    ['Грибы','Mushrooms'],['Масла','Oils'],['Сладкое','Sweeteners'],['Водоросли','Seaweed'],
    ['Рыба','Fish'],['Готовые продукты','Prepared foods'],['Другие','Other']
  ];
  const storedState = history.state?.pantry || {};
  let en = (params.get('lang') || get(langKey)) === 'en';
  let category = storedState.category ?? (params.has('herbs')?3:0), letter = storedState.letter || '';
  let recipesOnly = storedState.recipesOnly ?? params.has('herbs'), savedOnly = !!storedState.savedOnly;
  params.delete('herbs');params.delete('cook');
  let shown = storedState.shown || 30, result = [], sorted = [], trail = [], previousFocus;
  const say = (a,b) => en ? b : a;
  const name = p => say(p.ru,p.en);
  const group = id => say(...categories[id]);
  const lang = () => say('ru','en');
  const saved = new Set();
  try {
    const chosen = JSON.parse(get(saveKey));
    if (Array.isArray(chosen)) chosen.forEach(k=>{ if((gallery?byDish:index).has(k)) saved.add(k); });
  } catch {}
  search.value = storedState.query || '';
  function remember() {
    if(trail.length) params.set('product',trail.at(-1));
    else params.delete('product');
    if(dishId) params.set('dish',dishId);
    else params.delete('dish');
    try {
      history.replaceState({pantry:{query:search.value,category,letter,recipesOnly,savedOnly,shown,trail}},'',loc.href);
    } catch { /* Local file previews can restrict the history API. */ }
  }
  function home(hash, recipe) {
    const q = new URLSearchParams({lang:lang()});
    if (params.get('film') === 'morning') q.set('film','morning');
    if (recipe) q.set('recipe',recipe);
    return 'index.html?'+q+'#'+hash;
  }
  function normal(value) {
    return value.toLowerCase().replaceAll('ё','е').replace(/[áâäà]/g,'a')
      .replace(/[èéêë]/g,'e').replace(/['’ʼ]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  }
  const keywords = new Map(pantryItems.map(p=>[p.id,normal([p.ru,p.en,...(p.aliases||[])].join(' '))]));
  const first = p => name(p).charAt(0).toUpperCase().replace('Ё','Е');
  function setMenu(open) {
    nav.classList.toggle('open',open);
    menu.setAttribute('aria-expanded',String(open));
    menu.setAttribute('aria-label',open?say('Закрыть меню','Close menu'):say('Открыть меню','Open menu'));
  }
  menu.addEventListener('click',()=>{
    setMenu(!nav.classList.contains('open'));
    if (nav.classList.contains('open')) nav.querySelector('a').focus({preventScroll:true});
  });
  document.addEventListener('click',e=>{ if(!menu.contains(e.target)) setMenu(false); });
  document.addEventListener('focusin',e=>{ if(!e.target.closest('.masthead')) setMenu(false); });
  document.addEventListener('keydown',e=>{
    if (e.key==='Escape' && nav.classList.contains('open')) {setMenu(false);menu.focus();}
  });
  mobile.addEventListener('change',()=>setMenu(false));
  const updateHeader = () => $('.masthead').classList.toggle('scrolled',scrollY>24);
  window.addEventListener('scroll',updateHeader,{passive:true});
  updateHeader();

  const texts = [];
  for (const [field,attribute] of [['data-en',null],['data-en-label','aria-label'],['data-en-content','content'],['data-en-placeholder','placeholder']]) {
    document.querySelectorAll('['+field+']').forEach(el=>{
      texts.push({el,attribute,ru:attribute ? el.getAttribute(attribute) : el.textContent,en:el.getAttribute(field)});
    });
  }
  function language() {
    document.documentElement.lang=lang();
    texts.forEach(t=>{
      if(t.attribute) t.el.setAttribute(t.attribute,say(t.ru,t.en));
      else t.el.textContent=say(t.ru,t.en);
    });
    document.querySelectorAll('[data-home]').forEach(a=>a.href=home(a.dataset.home));
    const q=new URLSearchParams({lang:lang()});
    if(params.get('film')==='morning')q.set('film','morning');
    $('#foods-view').href='ingredients.html?'+q;
    q.set('view','recipes');
    $('#dishes-view').href='ingredients.html?'+q;
    const active=gallery?'#dishes-view':'#foods-view',other=gallery?'#foods-view':'#dishes-view';
    $(other).removeAttribute('aria-current');
    $(active).setAttribute('aria-current','page');
    if(gallery){
      $('#nav-ingredients').href=$('#foods-view').href;
      $('#nav-ingredients').removeAttribute('aria-current');
      const current=$('#nav [data-home=recipes]');
      current.setAttribute('aria-current','page');
      current.href='#top';
    }
    switcher.querySelector('span').textContent=say('EN','RU');
    switcher.title=say('Переключить на английский','Switch to Russian');
    switcher.setAttribute('aria-label',switcher.title);
    switcher.hidden=false;
    setMenu(false);
    const order = new Intl.Collator(lang(),{sensitivity:'base'});
    sorted=[...pantryItems].sort((a,b)=>order.compare(name(a),name(b)));
    rail.innerHTML=categories.map((c,id)=>'<button type="button" data-cat="'+id+'" aria-pressed="'+(id===category)+'"><span class="etching tile'+id+'" aria-hidden="true"></span><span>'+escape(group(id))+'</span></button>').join('');
    updateRail();
    render();
  }
  function changeLanguage(){
    const onShelf=!gallery && dialog.open && $('#cook-title').getBoundingClientRect().top<=$('#item .modal-controls').getBoundingClientRect().bottom+24;
    en=!en;
    set(langKey,lang());
    params.set('lang',lang());
    letter='';
    language();
    reveal(rail,rail.children[category],false);
    if(dialog.open){
      if(gallery)showPlate(byDish.get(dishId));
      else paintItem(!!dishId||onShelf);
      $('.item-language').focus({preventScroll:true});
    }
  }
  switcher.onclick=changeLanguage;
  $('.item-language').onclick=changeLanguage;
  function reveal(container,el,smooth=true) {
    if(!el)return;
    const rect=el.getBoundingClientRect(), parent=container.getBoundingClientRect();
    let delta=0;
    if(rect.right>parent.right) delta=rect.right-parent.right;
    if(rect.left<parent.left) delta=rect.left-parent.left;
    if(delta)container.scrollBy({left:delta,behavior:!smooth||reduced.matches?'instant':'smooth'});
  }
  function updateRail() {
    $('.shelf .prev').disabled=rail.scrollLeft<2;
    $('.shelf .next').disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-2;
  }
  rail.addEventListener('scroll',updateRail,{passive:true});
  new ResizeObserver(updateRail).observe(rail);
  function shift(direction) {
    const step=rail.firstElementChild.getBoundingClientRect().width;
    const count=Math.max(1,Math.round(rail.clientWidth/step)-1);
    rail.scrollBy({left:step*direction*count,behavior:reduced.matches?'instant':'smooth'});
  }
  $('.prev').onclick=()=>shift(-1);
  $('.next').onclick=()=>shift(1);
  rail.onclick=e=>{
    const button=e.target.closest('[data-cat]');
    if(!button)return;
    category=Number(button.dataset.cat);
    letter=''; shown=30;
    reveal(rail,button);
    render();
  };
  function jump() {
    $('#directory').focus({preventScroll:true});
    $('#directory').scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
  }
  function markName(p) {
    return (saved.has(p.id)?say('Убрать из избранного','Unsave'):say('Сохранить','Save'))+' · '+(gallery?say(...p.title):name(p));
  }
  const caution=new Set('P129 P195 P200 P243 P260 P265 P268 P279 P281 P285 P287 P290 P304 P310 P313 P322 P323 P326 P332'.split(' '));
  const culinary=new Set('P032 P087 P100 P134 P135 P160 P166 P167 P168 P169 P170 P182 P183 P201 P202 P217 P221 P227 P245 P255 P261'.split(' '));
  const picture=(p,large=false)=>'<img src="assets/ingredients/'+p.id+'.webp" width="300" height="300" class="ingredient-image" '+
    (large?'fetchpriority="high" alt="'+escape(name(p))+'"':'loading="lazy" decoding="async" alt=""')+'>';
  function record(p) {
    const dish = inRecipes(p)?'<span class="dish-total" title="'+recipeCount(totalRecipes(p))+'">'+icon('dish')+'<span aria-hidden="true">'+totalRecipes(p)+'</span><span class="sr-only">'+recipeCount(totalRecipes(p))+'</span></span>':'';
    const sub=caution.has(p.id)?say('Меры предосторожности','Safety notes'):group(p.cat);
    return '<article class="food"><button type="button" class="food-open" data-open="'+p.id+'" aria-haspopup="dialog">'+
      picture(p)+'<span class="food-label"><span class="food-title">'+escape(name(p))+'</span><small'+(caution.has(p.id)?' class="warning"':'')+'>'+escape(sub)+'</small></span>'+dish+
      '</button><button type="button" class="mark" data-save="'+p.id+'" aria-label="'+escape(markName(p))+'" aria-pressed="'+saved.has(p.id)+'">'+icon('bookmark')+'</button></article>';
  }
  function more() {
    const left=result.length-shown;
    $('#show-more').hidden=left<=0;
    $('#show-more').textContent=say('Показать ещё ','Show ')+Math.min(30,Math.max(left,0))+say('',' more');
  }
  $('#show-more').onclick=()=>{
    const start=shown;
    shown+=30;
    list.insertAdjacentHTML('beforeend',result.slice(start,shown).map(gallery?galleryRecord:record).join(''));
    list.children[start]?.querySelector('button').focus({preventScroll:true});
    more();remember();
  };
  function savedCount() {
    const badge=$('#onlySaved .number');
    badge.textContent=saved.size;
    badge.hidden=!saved.size;
  }
  // Reuse the same dish IDs, translated ingredients and directions as the ingredient guide.
  const galleryWords = new Map(), quickPicks = [
    'c067','a001','b002','c004','a007','b024','c069','b058',
    'c068','a024','a003','b033','c071','a017','a038','a008'
  ];
  const photos=[...quickPicks.map(id=>byDish.get(id)),...kitchenBook.recipes.filter(r=>!quickPicks.includes(r.id))];
  function gallerySearch() {
    const products=new Map(photos.map(r=>[r.id,[]]));
    for(const [product,ids] of Object.entries(kitchenBook.links)){
      for(const id of ids)products.get(id).push(keywords.get(product));
    }
    for(const r of photos)galleryWords.set(r.id,normal([...r.title,...products.get(r.id),...r.parts.flatMap(([k])=>kitchenBook.forms[k]||[])].join(' ')));
  }
  function galleryRecord(r){
    const id=r.id;
    return '<article class="plate-card"><button class="plate-open" data-plate="'+id+'" type="button" aria-haspopup="dialog">'+
      '<span class="plate-crop"><img loading="lazy" decoding="async" src="assets/dishes/thumb/'+id+'.webp" '+
      'srcset="assets/dishes/thumb/'+id+'.webp 196w, assets/dishes/'+id+'.webp 800w" '+
      'sizes="(min-width:1101px) 21vw, (min-width:701px) 29vw, 45vw" width="800" height="800" alt=""></span>'+
      '<strong>'+escape(say(...r.title))+'</strong><small>'+icon('clock')+cookTime(r.minutes)+' · '+portionCount(r.servings)+'</small></button>'+
      '<button class="mark" data-save="'+id+'" aria-label="'+escape(markName(r))+'" aria-pressed="'+saved.has(id)+'">'+icon('bookmark')+'</button></article>';
  }
  function renderGallery(){
    if(!galleryWords.size)gallerySearch();
    const q=normal(search.value),words=q.split(' ').filter(Boolean);
    result=photos.filter(r=>(!recipesOnly||r.minutes<=20)&&(!savedOnly||saved.has(r.id))&&words.every(w=>galleryWords.get(r.id).includes(w)));
    if(q){
      const exact=pantryItems.find(p=>normal(p.ru)===q||normal(p.en)===q);
      const ids=kitchenBook.links[exact?.id]||[];
      const rank=r=>ids.includes(r.id)?ids.indexOf(r.id):normal(say(...r.title)).includes(q)?ids.length:ids.length+1;
      result.sort((a,b)=>rank(a)-rank(b));
    }
    document.title=say('Книга рецептов','Recipe book')+' | Nicole Naturals';
    $('#guide-title span').textContent=say('Книга','Recipe');
    $('#guide-title em').textContent=say('рецептов','book');
    $('.skip').textContent=say('К блюдам','Skip to dishes');
    search.placeholder=say('Блюдо или ингредиент','Dish or ingredient');
    search.setAttribute('aria-label',search.placeholder);
    $('#hasRecipes span:last-child').textContent=say('До 20 минут','20 min or less');
    title.textContent=q?say('Результаты поиска','Search results'):savedOnly?say('Избранное','Saved recipes'):recipesOnly?say('Быстрые блюда','Quick recipes'):say('Все рецепты','All recipes');
    $('#hasRecipes').setAttribute('aria-checked',String(recipesOnly));
    $('#onlySaved').setAttribute('aria-pressed',String(savedOnly));
    $('.matches').textContent=result.length;
    $('#erase').hidden=!search.value;
    savedCount();
    list.innerHTML=result.slice(0,shown).map(galleryRecord).join('');
    more();
    $('#nothing').hidden=!!result.length;
    const blank=savedOnly&&!saved.size;
    $('#nothing h3').textContent=blank?say('Пока ничего не сохранено','No saved recipes yet'):say('Ничего не нашлось','No matches');
    $('#nothing p').textContent=blank?say('Нажмите на закладку в углу фотографии, чтобы сохранить рецепт.','Use the bookmark in the corner of a photo to save the recipe.'):say('Попробуйте другое название или снимите фильтры.','Try another search or clear the filters.');
    $('#reset').textContent=say('Показать все рецепты','Show all recipes');
    $('.pantry-note').textContent=say('Изображения блюд созданы с помощью ИИ. Время приготовления и порции ориентировочные.','The dish images are AI-generated. Cooking times and servings are estimates.');
    remember();
  }
  function showPlate(r,opener){
    if(!dialog.open)previousFocus=opener;
    dishId=r.id;
    const save=$('#item .mark');
    save.dataset.save=dishId;
    save.setAttribute('aria-label',markName(r));save.setAttribute('aria-pressed',String(saved.has(dishId)));
    $('#item-body').innerHTML='<div class="plate-head"><h2 id="item-title">'+escape(say(...r.title))+'</h2>'+
      '<p>'+icon('clock')+cookTime(r.minutes)+' · '+portionCount(r.servings)+'</p></div>'+dishBody({plate:true},r);
    const panel=$('#item .dialog-body');
    if(!dialog.open){dialog.showModal();panel.scrollTop=0;}
    remember();
  }

  function render() {
    if(gallery)return renderGallery();
    const query=normal(search.value), parts=query.split(' ').filter(Boolean);
    const filtered=sorted.filter(p=>(!category||p.cat===category) && (!recipesOnly||inRecipes(p)) &&
      (!savedOnly||saved.has(p.id)) && parts.every(word=>keywords.get(p.id).includes(word)));
    const alphabet=[...new Set(sorted.map(first))];
    const available=new Set(filtered.map(first));
    letters.innerHTML=['',...alphabet].map(l=>
      '<button data-letter="'+l+'" aria-pressed="'+(l===letter)+'" '+(l&&!available.has(l)?'disabled':'')+'>'+(l||say('Все','All'))+'</button>'
    ).join('');
    result=filtered.filter(p=>!letter||first(p)===letter);
    if(query) {
      const matchRank=p=>normal(name(p))===query?0:normal(name(p)).startsWith(query)?1:2;
      result.sort((a,b)=>matchRank(a)-matchRank(b));
    }
    [...rail.children].forEach((el,i)=>el.setAttribute('aria-pressed',String(i===category)));
    title.textContent=query?say('Результаты поиска','Search results'):category?group(category):
      savedOnly?say('Избранное','Saved ingredients'):recipesOnly?say('Есть в рецептах','Used in recipes'):say('Все продукты','All ingredients');
    $('.matches').textContent=result.length;
    $('#hasRecipes').setAttribute('aria-checked',String(recipesOnly));
    $('#onlySaved').setAttribute('aria-pressed',String(savedOnly));
    $('#erase').hidden=!search.value;
    savedCount();
    list.innerHTML=result.slice(0,shown).map(record).join('');
    more();
    $('#nothing').hidden=!!result.length;
    const blank=savedOnly&&!saved.size;
    $('#nothing h3').textContent=blank?say('Пока ничего не сохранено','No saved ingredients yet'):say('Ничего не нашлось','No matches');
    $('#nothing p').textContent=blank?say('Нажмите на закладку у названия продукта, чтобы сохранить его в этом браузере.','Select the bookmark beside an ingredient to save it in this browser.'):say('Попробуйте другое название или снимите фильтры.','Try another name or clear the filters.');
    remember();
  }
  letters.onclick=e=>{
    const el=e.target.closest('button');
    if(!el||el.disabled)return;
    letter=letter===el.dataset.letter?'':el.dataset.letter;
    shown=30;
    render();
    const active=letters.querySelector('[aria-pressed=true]');
    active.focus({preventScroll:true});reveal(letters,active);
  };
  $('#hasRecipes').onclick=()=>{recipesOnly=!recipesOnly;letter='';shown=30;render();};
  $('#onlySaved').onclick=()=>{savedOnly=!savedOnly;letter='';shown=30;render();};
  function clearFilters() {
    category=0;letter='';shown=30;savedOnly=false;recipesOnly=false;search.value='';
    rail.scrollLeft=0; letters.scrollLeft=0;
  }
  $('#reset').onclick=()=>{clearFilters();render();jump();};
  $('.lookup').onsubmit=e=>{e.preventDefault();render();jump();};
  search.addEventListener('input',()=>{
    letter=''; shown=30;
    render();
  });
  $('#erase').onclick=()=>{search.value='';letter='';shown=30;render();search.focus();};
  document.querySelectorAll('[data-try]').forEach(button=>{
    button.onclick=()=>{
      clearFilters();
      const p=index.get(button.dataset.try);
      search.value=name(p);render();
      if(gallery)jump();else openItem(p,button);
    };
  });

  function previewRecipe(r) {
    return '<a class="dish-shortcut" href="'+escape(home('recipes',r.id))+'"><img src="assets/photos/'+r.id+
      '.webp" width="72" height="72" alt=""><span><strong>'+escape(r.title)+'</strong><small>'+
      escape(r.category)+' · '+r.minutes+say(' мин',' min')+'</small></span>'+icon('right')+'</a>';
  }
  const publishers={
    'fdc.nal.usda.gov':'USDA FoodData Central','ods.od.nih.gov':'NIH · Office of Dietary Supplements',
    'nccih.nih.gov':'NIH · NCCIH','pubmed.ncbi.nlm.nih.gov':'PubMed','pmc.ncbi.nlm.nih.gov':'PubMed Central',
    'fda.gov':'FDA','ema.europa.eu':'European Medicines Agency','mskcc.org':'Memorial Sloan Kettering',
    'dietaryguidelines.gov':'Dietary Guidelines for Americans','heart.org':'American Heart Association',
    'nhs.uk':'NHS','canada.ca':'Canada.ca','who.int':'WHO','cdc.gov':'CDC',
    'mayoclinic.org':'Mayo Clinic','poison.org':'Poison Control','nutritionsource.hsph.harvard.edu':'Harvard · The Nutrition Source',
    'health.clevelandclinic.org':'Cleveland Clinic','medlineplus.gov':'MedlinePlus'
  };
  function sourceList(refs){
    const links=refs.map((id,i)=>{
      const href=guideSources[id];
      const host=new URL(href).hostname.replace(/^www\./,'');
      const source=publishers[host]||host;
      return '<a href="'+escape(href)+'" target="_blank" rel="noopener noreferrer"><span>'+(i+1)+'. '+escape(source)+
        (/\.pdf($|[?#])/i.test(href)?' · PDF':'')+'</span>'+icon('ne')+'</a>';
    });
    return '<details class="references"><summary>'+say('Источники','Sources')+' ('+links.length+')'+icon('chevron')+'</summary>'+links.join('')+'</details>';
  }
  function nutrition(p){
    const [ru,english,refs]=guideNotes[p.id];
    const plant=p.cat===3||p.cat===7||p.id==='P243'||p.id==='P260';
    const warning=caution.has(p.id);
    const label=warning?say('Меры предосторожности','Safety notes'):plant?say('Что важно знать','Good to know'):
      [6,9,12,13].includes(p.cat)||culinary.has(p.id)?say('Об ингредиенте','About this ingredient'):say('Чем полезен продукт','What it offers');
    let html='<section class="benefit'+(warning?' caution':'')+'"><h3>'+label+'</h3><p>'+escape(say(ru,english))+'</p>';
    if(plant)html+='<p class="identification">'+say('Не определяйте вид и съедобность по ИИ-иллюстрации.','Do not use this AI illustration to identify a species or judge whether it is safe to eat.')+'</p>';
    return html+sourceList(refs)+'</section>';
  }
  // Cook from the ingredient card. Selection stays in the URL across reloads and language changes.
  const unitLabels={
    g:['г','g'],kg:['кг','kg'],ml:['мл','ml'],tsp:['ч. л.','tsp'],tbsp:['ст. л.','tbsp'],
    pinch:['щепотка','щепотки','щепоток','pinch','pinches'],leaf:['лист','листа','листьев','leaf','leaves'],
    sprig:['веточка','веточки','веточек','sprig','sprigs'],clove:['зубчик','зубчика','зубчиков','clove','cloves'],
    slice:['ломтик','ломтика','ломтиков','slice','slices'],stalk:['стебель','стебля','стеблей','stalk','stalks'],
    drop:['капля','капли','капель','drop','drops'],cube:['кубик','кубика','кубиков','cube','cubes'],
    pack:['упаковка','упаковки','упаковок','pack','packs'],bag:['пакетик','пакетика','пакетиков','bag','bags'],
    stick:['палочка','палочки','палочек','stick','sticks'],pod:['стручок','стручка','стручков','pod','pods'],
    piece:['шт.','pc','pcs'],head:['кочан','кочана','кочанов','head','heads'],
    bunch:['пучок','пучка','пучков','bunch','bunches'],strip:['полоска','полоски','полосок','strip','strips'],
    sheet:['лист','листа','листов','sheet','sheets'],flower:['цветок','цветка','цветков','flower','flowers'],
    thread:['нить','нити','нитей','thread','threads'],fillet:['филе','филе','филе','fillet','fillets'],
    handful:['горсть','горсти','горстей','handful','handfuls'],wedge:['долька','дольки','долек','wedge','wedges']
  };
  function inflect(n,forms){
    if(forms.length===2)return say(...forms);
    if(forms.length===3)return say(forms[0],forms[n===1?1:2]);
    if(en)return forms[n===1?3:4];
    if(!Number.isInteger(n))return forms[1];
    const ten=n%10,hundred=n%100;
    return forms[hundred>10&&hundred<15?2:ten===1?0:ten>=2&&ten<=4?1:2];
  }
  const totalRecipes=p=>(kitchenBook.links[p.id]?.length||0)+(p.dishes?.length||0);
  const recipeCount=n=>n+' '+inflect(n,['рецепт','рецепта','рецептов','recipe','recipes']);
  const portionCount=n=>n+' '+inflect(n,['порция','порции','порций','serving','servings']);
  function cookTime(n){
    const hours=Math.floor(n/60),minutes=n%60;
    return [hours?hours+say(' ч',' h'):'',minutes?minutes+say(' мин',' min'):''].filter(Boolean).join(' ');
  }
  function amount(n,unit){
    const number=({0.25:'¼',0.5:'½',0.75:'¾',1.5:'1½',2.5:'2½'})[n]||String(n).replace('.',say(',','.'));
    if(!unit)return number+say(' шт.','');
    return number+' '+inflect(n,unitLabels[unit]);
  }
  const priorityNote={
    P032:['В блюдах используется пищевое масло виноградных косточек.','These dishes use culinary grapeseed oil.'],
    P129:['Все рецепты ниже рассчитаны на готовый крахмал тапиоки.','All recipes below use commercially prepared tapioca starch.'],
    P195:['В составе указана масса полностью отваренных проростков брокколи. Сами семена в блюдо не добавляйте.','Quantities refer to thoroughly cooked broccoli sprouts. Do not add the seeds themselves.'],
    P200:['Используйте полностью отваренные проростки люцерны. Вес указан для готовых проростков.','Use thoroughly cooked alfalfa sprouts. The recipe gives their cooked weight.'],
    P279:['Подходят только спелые покупные ягоды съедобной жимолости Lonicera caerulea.','Use only store-bought ripe haskap berries (Lonicera caerulea).'],
    P281:['Используются только отдельные пищевые цветки иссопа. Не добавляйте эфирное масло.','Use individual culinary hyssop blossoms only. Never add essential oil.'],
    P295:['В этих трёх блюдах используются проростки красного клевера. Их необходимо полностью приготовить.','These three recipes use red clover sprouts. Cook them thoroughly.'],
    P316:['Для этих блюд нужно пищевое масло семян расторопши.','These recipes use culinary milk thistle seed oil.'],
    P320:['Для этих блюд нужна готовая безалкогольная газировка с сарсапарилем.','These recipes use ready-to-drink nonalcoholic sarsaparilla soda.'],
    P327:['В составе указана готовая безалкогольная хмелевая вода.','The recipes call for ready-to-drink alcohol-free hop water.'],
    P334:['Используйте готовый пищевой чай из эхинацеи и бузины. Не добавляйте концентраты или сырые ягоды.','Use a commercially prepared echinacea and elderberry tea. Do not add concentrates or raw berries.']
  };
  function prepNotes(r){
    const keys=new Set(r.parts.map(([k])=>k.slice(0,4)));
    const has=(...ids)=>ids.some(id=>keys.has(id));
    const notes=[],sources=[];
    if(has('P279'))notes.push(say(...priorityNote.P279));
    if(has('P281'))notes.push(say(...priorityNote.P281));
    if(has('P271','P276','P282','P296','P299','P302','P307','P315','P317','P325','P328','P330','P331','P243'))
      notes.push(say('Берите только зелень и цветы, которые продаются для еды. Не собирайте растения по картинке.','Use only plants and flowers sold for culinary use. Do not forage using an illustration.'));
    if(has('P132')){
      notes.push(say('Блюда с мёдом не подходят детям до года.','Do not serve food with honey to babies under 12 months.'));
      sources.push('<a href="https://www.cdc.gov/infant-toddler-nutrition/foods-and-drinks/foods-and-drinks-to-avoid-or-limit.html" target="_blank" rel="noopener noreferrer">CDC</a>');
    }
    if(has('P041','P163','P221')){
      notes.push(say('Если в инструкции к вашему лекарству есть запрет на грейпфрут, избегайте также помело и танжело.','If your medicine carries a grapefruit warning, avoid grapefruit, pomelos and tangelos.'));
      sources.push('<a href="https://www.fda.gov/consumers/consumer-updates/grapefruit-juice-and-some-drugs-dont-mix" target="_blank" rel="noopener noreferrer">FDA</a>');
    }
    if(has('P084','P106','P060'))notes.push(say('Проверьте размер порции на этикетке водорослей и не превышайте его.','Check the seaweed serving limit on the label and stay within it.'));
    if(has('P463'))notes.push(say(...priorityNote.P334));
    return notes.length?'<p class="prep-note">'+escape(notes.join(' '))+(sources.length?' '+sources.join(' · '):'')+'</p>':'';
  }
  function dishBody(p,r){
    const key=kitchenBook.via[p.id]||p.id;
    const items=r.parts.map(([form,n,unit])=>{
      const id=form.slice(0,4);
      const title=kitchenBook.forms[form]?say(...kitchenBook.forms[form]):name(index.get(id));
      const label=p.plate?'<a class="ingredient-ref" href="'+escape(ingredientLink(id))+'">'+escape(title)+'</a>':escape(title);
      return '<li'+(id===key?' class="featured-part"':'')+'><span>'+label+'</span><b>'+amount(n,unit)+'</b></li>';
    });
    const steps=say(...r.steps).map(t=>'<li>'+escape(t)+'</li>');
    return '<div class="directions">'+(p.id||p.plate?platePhoto(r):'')+'<h4>'+say('Ингредиенты','Ingredients')+'</h4><ul>'+items.join('')+
      '</ul><h4>'+say('Как приготовить','Method')+'</h4><ol>'+steps.join('')+'</ol>'+prepNotes(r)+'</div>';
  }
  function dishRow(p,id){
    const r=byDish.get(id),open=dishId===id;
    const html='<details class="kitchen-recipe" data-dish="'+id+'" '+(open?'open':'')+'><summary>'+
      '<img class="dish-thumb" src="assets/dishes/thumb/'+id+'.webp" width="196" height="196" decoding="async" loading="lazy" alt="">'+
      '<span><strong>'+escape(say(...r.title))+'</strong><small>'+icon('clock')+
      cookTime(r.minutes)+' · '+portionCount(r.servings)+'</small></span>'+icon('chevron')+'</summary>';
    return html+(open?dishBody(p,r):'')+'</details>';
  }
  function platePhoto(r){
    return '<figure class="recipe-plate"><img src="assets/dishes/'+r.id+'.webp" width="800" height="800" '+
      'fetchpriority="high" decoding="async" alt="'+escape(say(...r.title))+'">'+
      '<figcaption>'+say('Вариант подачи · изображение создано с помощью ИИ','Serving suggestion · AI-generated image')+'</figcaption></figure>';
  }
  function ingredientLink(id){
    const q=new URLSearchParams({lang:lang(),product:id});
    if(params.get('film')==='morning')q.set('film','morning');
    return 'ingredients.html?'+q;
  }
  // The text of the recipe stays usable even if an image cannot be loaded.
  dialog.addEventListener('error',event=>{
    const target=event.target;
    if(target.matches?.('.dish-thumb, .recipe-plate img'))(target.closest('figure')||target).hidden=true;
  },true);
  function moreDishes(p){
    const remaining=suggestions(p).length-dishLimit;
    if(remaining<=0)return '';
    const n=Math.min(remaining,6);
    return '<button type="button" class="dish-more">'+say('Показать ещё '+recipeCount(n),'Show '+n+' more '+(n===1?'recipe':'recipes'))+'</button>';
  }
  function recipeShelf(p,linked){
    const matches=inRecipes(p),ids=suggestions(p);
    const heading=matches?say('Что приготовить','What to make'):say('Идеи без этого ингредиента','Ideas without this ingredient');
    const note=matches?(priorityNote[p.id]?say(...priorityNote[p.id]):''):
      say('В этих блюдах нет ингредиента «'+name(p)+'». Не добавляйте его при приготовлении.',
          'These dishes do not contain '+name(p).toLowerCase()+'. Please leave it out.');
    const section='<section class="kitchen" aria-labelledby="cook-title"><h3 tabindex="-1" id="cook-title">'+heading+'</h3>'+
      (note?'<p class="kitchen-info">'+escape(note)+'</p>':'');
    const extras=linked.length?'<h3>'+say('Рецепты Николь','Nicole’s recipes')+'</h3>'+linked.map(previewRecipe).join(''):'';
    return section+'<div class="dish-rows">'+ids.slice(0,dishLimit).map(id=>dishRow(p,id)).join('')+'</div>'+
      moreDishes(p)+extras+'</section>';
  }
  function bringIntoView(node){
    if(!node||!dialog.open)return;
    const panel=$('#item .dialog-body');
    const diff=node.getBoundingClientRect().top-panel.getBoundingClientRect().top-$('#item .modal-controls').offsetHeight;
    panel.scrollTop+=diff-8;
  }
  $('#item-body').addEventListener('click',e=>{
    const p=index.get(trail.at(-1));
    if(!p)return;
    if(e.target.closest('.jump-to-recipes')){
      $('#cook-title').focus({preventScroll:true});
      bringIntoView($('#cook-title'));return;
    }
    const next=e.target.closest('.dish-more');
    if(next){
      const ids=suggestions(p),start=dishLimit;
      dishLimit+=6;
      $('.dish-rows').insertAdjacentHTML('beforeend',ids.slice(start,dishLimit).map(id=>dishRow(p,id)).join(''));
      next.outerHTML=moreDishes(p);
      const first=$('.dish-rows').children[start];
      first.querySelector('summary').focus({preventScroll:true});bringIntoView(first);return;
    }
    const summary=e.target.closest('.kitchen-recipe summary');
    if(!summary)return;
    e.preventDefault();
    const card=summary.closest('.kitchen-recipe'),expand=!card.open;
    const prev=$('.kitchen-recipe[open]');
    if(prev)prev.open=false;
    dishId=expand?card.dataset.dish:'';
    if(expand){
      if(!card.querySelector('.directions'))card.insertAdjacentHTML('beforeend',dishBody(p,byDish.get(dishId)));
      card.open=true;bringIntoView(card);
    }
    remember();
  });
  function paintItem(jumpToRecipe=false) {
    const p=index.get(trail.at(-1));
    const recipeList=en?recipesEn:recipesRu;
    const linked=recipeList.filter(d=>p.dishes?.includes(d.id));
    const others=p.pairs || sorted.filter(q=>q.cat===p.cat && q.id!==p.id && !trail.includes(q.id)).slice(0,3).map(q=>q.id);
    const jump=inRecipes(p)?'<button type="button" class="jump-to-recipes">'+icon('dish')+recipeCount(totalRecipes(p))+icon('chevron')+'</button>':'';
    let html='<div class="item-intro">'+picture(p,true)+
      '<div><span class="category">'+escape(group(p.cat))+'</span><h2 id="item-title">'+escape(name(p))+'</h2>'+
      '<p lang="'+say('en','ru')+'">'+escape(say(p.en,p.ru))+'</p>'+jump+'</div></div>'+nutrition(p);
    if(p.note&&!caution.has(p.id))html+='<p class="note-copy">'+escape(say(...p.note))+'</p>';
    html+=recipeShelf(p,linked);
    if(others.length)html+='<h3>'+(p.pairs?say('С чем сочетать','Pair with'):say('В этой категории','In this category'))+
      '</h3><div class="related">'+others.map(id=>'<button data-open="'+id+'">'+escape(name(index.get(id)))+'</button>').join('')+'</div>';
    $('#item-body').innerHTML=html;
    const save=$('#item .mark');
    save.dataset.save=p.id;
    save.setAttribute('aria-label',markName(p));save.setAttribute('aria-pressed',String(saved.has(p.id)));
    $('#item .trail').hidden=trail.length<2;
    $('#item .dialog-body').scrollTop=0;
    if(dialog.open)$('#item .dismiss').focus({preventScroll:true});
    else dialog.showModal();
    if(jumpToRecipe){
      const target=$('.kitchen-recipe[open]')||$('#cook-title');
      bringIntoView(target);
    }
    remember();
  }
  function openItem(p,el) {
    if(!dialog.open){previousFocus=el;trail=[];}
    trail.push(p.id);
    dishId='';dishLimit=3;
    paintItem();
  }
  function toggleSave(p) {
    if(saved.has(p.id)) saved.delete(p.id); else saved.add(p.id);
    const persisted=set(saveKey,JSON.stringify([...saved]));
    for(const button of document.querySelectorAll('[data-save="'+p.id+'"]')){
      button.setAttribute('aria-pressed',String(saved.has(p.id)));
      button.setAttribute('aria-label',markName(p));
    }
    savedCount();
    $('#announcement').textContent=!persisted?say('Избранное доступно только до закрытия страницы','Saved for this page only'):
      saved.has(p.id)?say('Добавлено в избранное',gallery?'Recipe saved':'Ingredient saved'):say('Удалено из избранного',gallery?'Recipe removed':'Ingredient removed');
    if(savedOnly&&!dialog.open) {render();$('#onlySaved').focus({preventScroll:true});}
  }
  document.addEventListener('click',e=>{
    const opener=e.target.closest('[data-open]'), save=e.target.closest('[data-save]');
    if(opener)openItem(index.get(opener.dataset.open),opener);
    const plate=e.target.closest('[data-plate]');
    if(plate)showPlate(byDish.get(plate.dataset.plate),plate);
    if(save)toggleSave((gallery?byDish:index).get(save.dataset.save));
    if(e.target===dialog)dialog.close();
  });
  $('.dismiss').onclick=()=>dialog.close();
  $('.trail').onclick=()=>{if(trail.length>1){trail.pop();dishId='';dishLimit=3;paintItem();}};
  dialog.addEventListener('close',()=>{
    const id=gallery?dishId:trail[0];trail=[];dishId='';dishLimit=3;
    if(savedOnly)render();
    const target=previousFocus?.isConnected?previousFocus:list.querySelector((gallery?'[data-plate="':'[data-open="')+id+'"]')||$('#onlySaved');
    target.focus({preventScroll:true});remember();
  });
  language();
  reveal(rail,rail.children[category],false);
  if(gallery&&byDish.has(initialDish))showPlate(byDish.get(initialDish));
  else if(!gallery&&index.has(initialProduct)){
    const p=index.get(initialProduct);
    trail=storedState.trail?.at(-1)===p.id&&storedState.trail.every(id=>index.has(id))?storedState.trail:[p.id];
    const pos=suggestions(p).indexOf(initialDish);
    if(pos>=0){dishId=initialDish;dishLimit=Math.max(3,pos+1);}
    paintItem(jumpToFood||!!dishId);
  }
})();

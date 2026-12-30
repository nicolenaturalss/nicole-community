"use strict";

window.Nicole.club = function createClub({ ui, nav, board, state, save, open }) {
  const { icon, seq, leaf, art, button, cta, link, back, label, title, bullets, seal } = ui;

  const sunshine = `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 32q0-15 15-15c7.5-.5 15 6 15.5 15M4 33l40-.5M10 38l28-.4M20 42h7M23 3v8M4 13l6 6M43 13l-6 6M2 24l3 1M45 24l-3 1M13 8l2 5M34 8l-2 5"/></svg>`;
  const stamp = `<span class="nn-stamp"><b>21</b><small>января</small></span><svg viewBox="0 0 120 125" aria-hidden="true" color="#596d3f"><path d="M121 -8Q56 28 46 123M93 14Q80 48 85 76M73 40Q61 30 23 25" stroke="#718454" fill="none" stroke-width="2.2"/>${leaf(100, 10, -174, 1.55, "#a4b67f") + leaf(77, 34, 78, 1.56, "#8d9f63") + leaf(90, 21, 30, 1.3, "#799751") + leaf(66, 46, 192, 1.35, "#a2b86f") + leaf(72, 40, 130, 1.22, "#94af62") + leaf(54, 85, 50, 1.22, "#abb574") + leaf(46, 111, 170, 1.38, "#819b51") + leaf(32, 26, 143, 1.18, "#b6b974")}</svg>`;
  const dayNames = ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота", "Воскресенье"];
  const short = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
  const habits = [
    [
      "Подготовьте стол",
      "Поставьте на стол любимую чашку и тарелку. Утром останется только приготовить завтрак.",
      2,
    ],
    [
      "Сначала дневной свет",
      "Раздвиньте шторы и несколько минут посмотрите в окно, прежде чем открывать сообщения.",
      3,
    ],
    [
      "Завтрак без телефона",
      "Оставьте телефон в другой комнате. Попробуйте провести первые пять минут завтрака в тишине.",
      5,
    ],
    [
      "Выберите завтрак с вечера",
      "Откройте меню и выберите блюдо на завтра. Соберите нужные продукты на одной полке.",
      5,
    ],
    [
      "Утро без суеты",
      "Оставьте десять минут между завтраком и первым делом. Сами решите, чем их наполнить.",
      10,
    ],
    [
      "Прогулка после завтрака",
      "После завтрака выйдите на короткую прогулку. Заметьте по дороге три детали, мимо которых обычно проходите.",
      10,
    ],
    [
      "Что хочется повторить?",
      "Загляните в дневник. Выберите одну привычку, которую хотите оставить на следующей неделе.",
      5,
    ],
  ];
  const goods = [
    ["Бананы", "шт."],
    ["Черника", "г"],
    ["Овсяные хлопья", "г"],
    ["Яблоки", "шт."],
    ["Корица", "ч. л."],
    ["Апельсины", "шт."],
    ["Груши", "шт."],
    ["Киви", "шт."],
    ["Манго", "шт."],
    ["Финики", "шт."],
  ];
  const dishes = [
    [
      "Смузи с черникой",
      5,
      { 0: 1, 1: 100 },
      "Взбейте банановую мякоть и чернику до однородности. Добавьте по 120 мл воды на порцию и ещё раз взбейте.",
    ],
    [
      "Овсянка с яблоком",
      10,
      { 2: 50, 3: 1, 4: 0.5 },
      "Приготовьте хлопья на воде по инструкции на упаковке. Натрите яблоки, добавьте их в тёплую кашу и посыпьте корицей.",
    ],
    [
      "Салат с апельсином",
      5,
      { 5: 1, 6: 1, 7: 1 },
      "Очистите фрукты. Нарежьте кубиками прямо над миской, чтобы сохранить апельсиновый сок. Перемешайте.",
    ],
    [
      "Крем из манго",
      5,
      { 0: 1, 8: 1, 1: 50 },
      "Взбейте мякоть манго и бананов до кремовой текстуры. Выложите в миску и добавьте ягоды.",
    ],
    [
      "Овсянка с грушей",
      10,
      { 2: 50, 6: 1, 9: 2 },
      "Приготовьте хлопья на воде. Финики без косточек и половину нарезанных груш добавьте в кашу. Оставшиеся ломтики выложите сверху.",
    ],
    [
      "Тёплые яблоки с корицей",
      12,
      { 3: 2, 4: 0.5, 9: 2 },
      "Нарежьте яблоки и финики без косточек. Добавьте корицу и по две ложки воды на порцию. Томите под крышкой на слабом огне до мягкости.",
    ],
    [
      "Фруктовый боул",
      7,
      { 0: 1, 5: 1, 7: 1, 1: 50 },
      "Разомните бананы вилкой. Добавьте кусочки киви и апельсина, сверху выложите ягоды.",
    ],
  ];
  const schedule = [
    ["4 янв.", "Утро без спешки", "Семь завтраков и короткие утренние практики.", "menu"],
    ["11 янв.", "Обеды с собой", "Как собрать обед в контейнер и сделать паузу в середине дня.", "next"],
    ["18 янв.", "Ужин без суеты", "Блюда в одной кастрюле и вечер без рабочих уведомлений."],
    [
      "21 янв.",
      "Встреча с Николь",
      "Групповой эфир о том, как спланировать еду на загруженную неделю.",
      "event",
    ],
    [
      "25 янв.",
      "Одна закупка на неделю",
      "Как взять одни и те же продукты за основу разных блюд и меньше выбрасывать.",
    ],
  ];
  const prompts = [
    "Что приготовить в воскресенье, если в будни есть только 15 минут?",
    "Как из одних продуктов собрать разные обеды для семьи?",
    "Какие завтраки удобно брать с собой без блендера?",
  ];

  const pages = [
    "home",
    "menu",
    "basket",
    "event",
    "agenda",
    "next",
    "diary",
    "profile",
    "wallet",
    "chat",
    "books",
    "sauce",
    "prep",
    "archive",
    "form",
  ];
  let currentPage = "home";
  const saved = state.club || {};
  function flags(key, defaults) {
    const list = saved[key];
    return Array.isArray(list) && list.length === defaults.length ? list.map(Boolean) : defaults;
  }
  function within(value, min, max, fallback) {
    return Number.isInteger(value) && value >= min && value <= max ? value : fallback;
  }
  const st = {
    day: within(saved.day, 0, 6, 2),
    done: flags("done", [true, true, false, false, false, false, false]),
    selected: flags(
      "selected",
      dishes.map(() => true),
    ),
    picked: flags(
      "picked",
      goods.map(() => false),
    ),
    portions: within(saved.portions, 1, 6, 1),
    recipe: within(saved.recipe, -1, dishes.length - 1, -1),
    event: !!saved.event,
    vote: within(saved.vote, -1, prompts.length - 1, -1),
    focus: within(saved.focus, 0, 2, 0),
    read: !!saved.read,
  };
  state.club = st;

  const count = (arr) => arr.filter(Boolean).length;
  const plural = (v, one, few, many) => (v === 1 ? one : v >= 2 && v <= 4 ? few : many);
  const time = (n) => n + " мин";
  const cost = () => (ui.clubPrice ?? 19) + " €";
  const units = (q, i) => (Math.round(q * 100) / 100).toLocaleString("ru-RU") + " " + goods[i][1];
  function totals() {
    const sum = goods.map(() => 0);
    dishes.forEach((v, i) => {
      if (st.selected[i]) for (const [k, q] of Object.entries(v[2])) sum[k] += st.portions * q;
    });
    return sum;
  }
  const itemCount = () => count(totals());
  const pickedCount = () => totals().filter((q, i) => q && st.picked[i]).length;
  const portions = () =>
    `<div class="nn-step" role="group" aria-label="Количество порций">${button("minus", "−", "", 'aria-label="Уменьшить число порций"' + (st.portions === 1 ? " disabled" : ""))}<span>${st.portions} ${plural(st.portions, "порция", "порции", "порций")}</span>${button("plus", "+", "", 'aria-label="Увеличить число порций"' + (st.portions === 6 ? " disabled" : ""))}</div>`;
  function sidebar() {
    const items = [
      ["home", "Мой клуб", "Клуб"],
      ["menu", "Меню недели", "Меню"],
      ["basket", "Покупки", "Покупки"],
      ["books", "Материалы", "Архив"],
      ["chat", "Сообщения", "Почта"],
      ["wallet", "Подписка", "Подписка"],
    ];
    const active =
      {
        agenda: "home",
        event: "home",
        diary: "home",
        next: "home",
        sauce: "books",
        prep: "books",
        archive: "books",
      }[currentPage] || currentPage;
    nav.innerHTML = items
      .map(([id, t, s]) =>
        button(
          id,
          icon(id) +
            `<span class="nn-long">${t}</span><span class="nn-short">${s}</span>` +
            (id === "chat" && !st.read
              ? '<span class="nn-count" aria-label="Одно новое сообщение">1</span>'
              : ""),
          "",
          active === id ? 'aria-current="page"' : "",
        ),
      )
      .join("");
  }
  const tile = (action, t, d, scene) =>
    button(
      action,
      `<span class="nn-scene nn-${scene}-scene" aria-hidden="true">${scene === "call" ? stamp : ""}</span><span class="nn-tile-body"><span><b>${t}</b><small>${d}</small></span>${icon("next")}</span>`,
      "nn-tile",
    );
  function home() {
    const i = st.day,
      d = habits[i],
      done = st.done[i];
    const greet = `<div class="nn-greet"><h1><span class="nn-long">Доброе утро,</span><span class="nn-short">Привет,</span> <em>Анна!</em>${sunshine}</h1>${button("wallet", icon("ok") + `<span class="nn-long">Клуб Nicole · ${cost()}/мес.</span><span class="nn-short">${cost()}/мес.</span>` + icon("next"), "nn-plan", 'aria-label="Подписка на клуб Nicole, ' + cost() + ' в месяц"')}</div>`;
    const days = seq(7, (k) =>
      button(
        "day" + k,
        short[k] + `<span>${st.done[k] ? icon("check") : k + 4}</span>`,
        "nn-day" + (st.done[k] ? " nn-done" : ""),
        `aria-label="${dayNames[k]}, ${k + 4} января${st.done[k] ? ", выполнено" : ""}" aria-pressed="${k === i}"`,
      ),
    );
    const daily = `<section class="nn-feature"><div class="nn-focus">${label((i === 2 ? "Практика дня" : dayNames[i] + ", " + (i + 4) + " января") + "  ·  " + time(d[2]), "sun")}<h2>${d[0]}</h2><p>${d[1]}</p>${button("finish", icon(done ? "ok" : "check") + (done ? "Выполнено" : "Отметить выполнение"), "nn-cta nn-finish", `aria-pressed="${done}" aria-label="${done ? "Отменить отметку" : "Отметить выполнение"}"`)}</div><div class="nn-under"><div><strong>4–10 января</strong>${button("diary", `${count(st.done)} из 7 практик`, "nn-sub", 'aria-label="Открыть дневник практик"')}</div><div class="nn-dates" role="group" aria-label="Практики недели">${days}</div></div></section>`;
    const cards = `<div class="nn-split nn-headline"><h2>Сейчас в клубе</h2>${link("agenda", '<span class="nn-long">План на январь</span><span class="nn-short">Весь январь</span>')}</div>
 <div class="nn-tiles">${tile("menu", "7 завтраков", "Рецепты за 5–12 минут", "menu")}${tile("basket", "Список покупок", itemCount() ? `Собрано ${pickedCount()} из ${itemCount()}` : "Выберите блюда", "basket")}${tile("event", "Встреча с Николь", st.event ? "Вы записаны · 21 января" : "21 января · 18:00 МСК", "call")}</div>`;
    const coming = button(
      "next",
      icon("date") +
        "<span><strong>В следующий понедельник</strong> — обеды с собой и идеи для пауз в работе.</span>" +
        icon("arrow"),
      "nn-coming",
    );
    return greet + daily + cards + coming;
  }
  function menu() {
    return (
      back() +
      title(
        "Завтраки на неделю",
        "Откройте рецепт, нажав на название. Оставьте галочки у тех блюд, которые хотите приготовить. Список покупок обновится сам.",
        "4–10 января · Питание",
      ) +
      `<div class="nn-tools">${portions()}${link("basket", "Список покупок · " + itemCount())}</div><div class="nn-chapter">${dishes
        .map(([t, m, ing, how], i) => {
          const detail = st.recipe === i;
          const recipe = `<div class="nn-recipe"><strong>${t}</strong><p>${Object.entries(ing)
            .map(([k, v]) => goods[k][0] + " — " + units(v * st.portions, k))
            .join(" · ")}</p><p>${how}</p>${link("basket", "К покупкам")}</div>`;
          return `<div class="nn-batch"><input class="nn-check" aria-label="Включить в покупки. ${t}" type="checkbox" data-set="selected" value="${i}" ${st.selected[i] ? "checked" : ""}>${button("food" + i, `<b>${short[i]}</b><span>${t}</span><span class="nn-sub">${time(m)}</span>` + icon(detail ? "up" : "down"), "", `aria-expanded="${detail}"`)}</div>${detail ? recipe : ""}`;
        })
        .join(
          "",
        )}</div><div class="nn-line">${cta("basket", "К списку покупок")}<span class="nn-sub">Выбрано блюд — ${count(st.selected)} из 7</span></div>`
    );
  }
  function basket() {
    const list = totals(),
      all = itemCount(),
      done = pickedCount();
    const amount = count(st.selected);
    return (
      back() +
      title(
        "Список покупок",
        "Отмечайте продукты, которые у вас уже есть. Если поменять меню или число порций, количество продуктов пересчитается.",
        "4–10 января · Моя неделя",
      ) +
      `<div class="nn-tools">${portions()}${link("menu", "Изменить меню · " + amount + " из 7")}</div>` +
      (all
        ? `<div class="nn-memo">${done === all ? "Всё готово для выбранных завтраков." : `Собрано <b>${done} из ${all}</b> · ${amount} ${plural(amount, "завтрак", "завтрака", "завтраков")} ${st.portions === 1 ? "на одного" : "на " + st.portions + " человек"}`}</div><div class="nn-shop">${list.map((q, i) => (q ? `<label><input class="nn-check" type="checkbox" data-set="picked" value="${i}" ${st.picked[i] ? "checked" : ""}><span>${goods[i][0]}</span><b>${units(q, i)}</b></label>` : "")).join("")}</div><div class="nn-line nn-space">${cta("menu", "К рецептам")}${done ? button("clear", "Снять отметки", "nn-link") : ""}</div>`
        : `<div class="nn-box nn-tint"><h3>Какие завтраки вы хотите приготовить?</h3><p>Поставьте галочки в меню. Ингредиенты появятся здесь.</p>${cta("menu", "Выбрать блюда")}</div>`)
    );
  }
  function agenda() {
    return (
      back() +
      title(
        "Январь в клубе",
        "Каждый понедельник открываются семь рецептов, список покупок и семь небольших практик. В этом месяце пробуем сделать будни спокойнее.",
        "Программа месяца",
      ) +
      schedule
        .map(([date, t, d, a]) => {
          const inside = `<span>${date}</span><span><strong>${t}</strong><span class="nn-sub">${d}</span></span>`;
          return a
            ? button(a, inside + icon("next"), "nn-plan-row")
            : `<div class="nn-plan-row">${inside}</div>`;
        })
        .join("") +
      `<div class="nn-line nn-space">${link("books", "Открыть архив клуба")}</div>`
    );
  }
  function next() {
    return (
      back() +
      title(
        "Обеды с собой",
        "Новый выпуск откроется в понедельник, 11 января. А пока можно попробовать одно блюдо из будущего меню.",
        "11–17 января · Следующая неделя",
      ) +
      `<div class="nn-box nn-tint">${art[0]}<div class="nn-maincopy">${label("Первый рецепт", "menu")}<h2>Боул с рисом и манго</h2><p>На одну порцию возьмите 150 г готового риса, половину манго, половину огурца, горсть кинзы и половину лайма.</p></div><p>Нарежьте манго и огурец кубиками. Выложите поверх риса, добавьте зелень. Выжмите лайм перед обедом.</p></div><h3>Что ещё выйдет 11 января</h3>${bullets(["Ещё шесть рецептов и список продуктов под ваше меню.", "Памятка о том, как упаковать обеды, чтобы овощи остались хрустящими.", "Семь способов сделать перерыв между рабочими делами."])}${link("agenda", "Весь январь")}`
    );
  }
  function event() {
    return (
      back() +
      title(
        "Встреча с Николь",
        "Раз в месяц мы встречаемся всей группой. Выберите вопрос для эфира. Запись появится в материалах клуба.",
        "21 января · 18:00 МСК · 45 минут",
      ) +
      `<div class="nn-event">${art[1]}${label("Групповой эфир", "chat")}<h2>Как спланировать еду на загруженную неделю</h2><p>Разберём, что приготовить заранее и как из одной заготовки собрать несколько разных блюд.</p>${button("rsvp", icon(st.event ? "ok" : "date") + (st.event ? "Вы записаны" : "Записаться на эфир"), "nn-cta", `aria-pressed="${st.event}" aria-label="${st.event ? "Отменить демозапись" : "Записаться на эфир"}"`)}<div class="nn-notice">${st.event ? "Нажмите ещё раз, чтобы отменить запись." : "Входит в подписку. Запись в этом примере условная."}</div></div><div class="nn-space"><h3>Какой вопрос обсудим?</h3></div>${prompts.map((q, i) => button("vote" + i, icon(st.vote === i ? "ok" : "circle") + `<span>${q}</span>`, "nn-prompt", `aria-pressed="${st.vote === i}"`)).join("")}<div class="nn-notice">Эфир посвящён общим вопросам. Личный разбор анкеты оплачивается отдельно.</div>`
    );
  }
  function diary() {
    return (
      back() +
      title(
        "Дневник привычек",
        "Отмечайте то, что получилось. К любой практике можно вернуться в другой день.",
        "Образ жизни · 4–10 января",
      ) +
      `<div class="nn-memo">Отмечено практик — <b>${count(st.done)} из 7</b></div><div class="nn-diary">${habits.map(([name, _, m], i) => `<label><input class="nn-check" type="checkbox" data-set="done" value="${i}" ${st.done[i] ? "checked" : ""}><b>${short[i]}</b><span>${name}</span><span class="nn-sub">${time(m)}</span></label>`).join("")}</div><div class="nn-space">${cta("home", "Вернуться к практике")}</div>`
    );
  }
  function books() {
    return (
      back() +
      title("Материалы клуба", "Подборки, памятки и записи доступны, пока действует подписка.") +
      `<div class="nn-duo">${button("menu", label("4–10 января", "menu") + "<h3>Завтраки недели</h3><span class='nn-sub'>7 рецептов и покупки</span>", "nn-box nn-tint")}${button("diary", label("Образ жизни", "sun") + "<h3>Дневник привычек</h3><span class='nn-sub'>" + count(st.done) + " из 7 практик</span>", "nn-box nn-warm")}</div><div class="nn-space"><h2>Из архива Николь</h2></div>${[
        ["sauce", "Рецепты", "Три заправки для салата", "К овощам, рису и зелени"],
        ["prep", "Памятка", "Что оставить на вечер", "Собираем завтрак без утренней суеты"],
        ["archive", "Встреча", "Как не покупать лишнее", "Конспект декабрьского эфира"],
      ]
        .map(([a, k, t, d]) =>
          button(
            a,
            `<span>${k}</span><span><strong>${t}</strong><span class="nn-sub">${d}</span></span>` +
              icon("next"),
            "nn-plan-row",
          ),
        )
        .join("")}<div class="nn-space">${link("agenda", "План новых выпусков")}</div>`
    );
  }
  const library = {
    sauce: [
      "Три заправки для салата",
      "Для одной порции достаточно смешать ингредиенты вилкой или взбить в блендере.",
      [
        [
          "Апельсин и имбирь",
          "Смешайте две ложки апельсинового сока, ложку сока лайма и щепотку тёртого имбиря. Полейте салат из моркови и зелени.",
        ],
        [
          "Манго и кинза",
          "Разомните четверть спелого манго. Добавьте ложку сока лайма и несколько листьев кинзы. Подойдёт к рису и огурцу.",
        ],
        [
          "Помидор и базилик",
          "Натрите спелый помидор на тёрке, добавьте рубленый базилик и ложку лимонного сока. Перемешайте с тёплым картофелем.",
        ],
      ],
    ],
    prep: [
      "Что оставить на вечер",
      "Если утром есть всего пять минут, выберите одно дело, которое можно перенести на вечер.",
      [
        [
          "Достаньте посуду",
          "Поставьте на стол тарелку, ложку и чашку. Если завтрак берёте с собой, подберите контейнер с крышкой.",
        ],
        [
          "Отмерьте сухие ингредиенты",
          "Подготовьте хлопья и корицу в отдельной банке. Проверьте запас фруктов.",
        ],
        ["Упростите утро", "Оставьте на утро только нарезку фруктов и сборку блюда."],
      ],
    ],
    archive: [
      "Как не покупать лишнее",
      "Конспект декабрьской встречи клуба.",
      [
        [
          "Сначала календарь",
          "Посчитайте, сколько раз на неделе вы действительно будете завтракать дома. Уберите из списка продукты для пропущенных дней.",
        ],
        [
          "Проверьте запасы",
          "Посмотрите, какие продукты пора использовать в первую очередь. Найдите два блюда, где они будут к месту.",
        ],
        [
          "Оставьте свободный день",
          "Не планируйте закупку на все семь дней, если в конце недели обычно готовите из остатков.",
        ],
      ],
    ],
  };
  function article() {
    const [name, sub, rows] = library[currentPage];
    return (
      back("books", "В материалы") +
      title(name, sub, "Из архива клуба") +
      rows.map(([t, d]) => `<div class="nn-box"><h3>${t}</h3><p>${d}</p></div>`).join("") +
      link("menu", "Собрать меню недели")
    );
  }
  function wallet() {
    return (
      back() +
      title("Моя подписка", "Оба направления входят в стоимость клуба.") +
      `<div class="nn-event">${art[0]}${label("Клуб Nicole", "ok")}<h2>${cost()} в месяц</h2><p>${state.renew ? "Следующее списание — 4 февраля." : "Автопродление выключено. Доступ до 4 февраля."}</p>${button("renew", state.renew ? "Отключить продление" : "Включить продление", "nn-cta nn-outline")}<div class="nn-notice">Демонстрация. Реальных списаний нет.</div></div><div class="nn-space"><h3>Что входит в клуб</h3></div>${bullets(["Каждый понедельник — новое меню на семь дней и список продуктов с расчётом порций.", "Семь практик недели и дневник привычек.", "Одна групповая встреча с Николь в месяц и голосование за вопросы.", "Архив материалов на весь срок подписки."])}<p>Индивидуальный разбор и личная переписка оплачиваются отдельно.</p><div class="nn-space">${link("agenda", "Посмотреть план месяца")}</div>`
    );
  }
  function chat() {
    return (
      back() +
      `<div class="nn-welcome">${seal}<h1>Письма от Николь</h1></div><div class="nn-chat"><div class="nn-bubble"><b>Николь · 6 января</b>Анна, предлагаю маленький эксперимент. Сегодня оставьте телефон в другой комнате на время завтрака. Вечером вспомните, что изменилось и захотелось ли повторить. ${link("diary", "Посмотреть дневник")}</div><div class="nn-bubble"><b>Николь · 4 января</b>В этом месяце я хочу показать, как планировать еду, если неделя забита делами. Выберите вопрос, который вам было бы интересно обсудить на нашей встрече. ${link("event", "Выбрать вопрос")}</div></div><div class="nn-rule"></div><p>В клубе Николь отвечает на общие вопросы участников на встречах. Личная переписка по анкете входит в отдельный разбор.</p>`
    );
  }
  const preferences = ["Утро без спешки", "Паузы в работе", "Спокойный вечер"];
  function profile() {
    return (
      back() +
      title("Анна", "Участница клуба Nicole с 4 января.") +
      `<div class="nn-box nn-tint">${label("Моя анкета", "form")}<h2>${preferences[st.focus]}</h2><p>Образ жизни · Моя цель на январь</p>${link("form", "Изменить цель")}</div>${button("diary", icon("date") + "Мой дневник", "nn-prompt")}${button("wallet", icon("wallet") + "Подписка и продление", "nn-prompt")}${button("chat", icon("chat") + "Письма от Николь", "nn-prompt")}`
    );
  }
  function form() {
    return (
      back("profile", "В профиль") +
      title(
        "Моя анкета",
        "Что вы хотели бы изменить в январе? Выберите главную цель для себя. Обе темы клуба останутся доступны.",
      ) +
      preferences
        .map((n, i) =>
          button(
            "focus" + i,
            icon(st.focus === i ? "ok" : "circle") + `<span>${n}</span>`,
            "nn-prompt",
            `aria-pressed="${st.focus === i}"`,
          ),
        )
        .join("") +
      `<div class="nn-space">${cta("profile", "Готово", false, "check")}</div>`
    );
  }

  const views = {
    home,
    menu,
    basket,
    diary,
    agenda,
    next,
    event,
    wallet,
    books,
    chat,
    profile,
    form,
    sauce: article,
    prep: article,
    archive: article,
  };

  function render(page) {
    currentPage = pages.includes(page) ? page : "home";
    if (currentPage === "chat" && !st.read) {
      st.read = true;
      save();
    }
    sidebar();
    board.innerHTML = views[currentPage]();
  }

  // A checked quantity is still sufficient when the new menu needs less of it.
  function updateBasket(previous) {
    const needed = totals();
    st.picked = st.picked.map((picked, i) => picked && needed[i] > 0 && needed[i] <= previous[i]);
  }

  function commit(selector) {
    save();
    render(currentPage);
    const control = board.querySelector(selector);
    if (control?.disabled) {
      board.querySelector(".nn-step button:enabled")?.focus({ preventScroll: true });
    } else {
      control?.focus({ preventScroll: true });
    }
  }

  function click(action) {
    if (pages.includes(action)) {
      open("club", action);
      return;
    }
    const i = Number(action.slice(-1));
    if (action === "finish") {
      st.done[st.day] = !st.done[st.day];
    } else if (action === "plus" || action === "minus") {
      const before = totals();
      st.portions = Math.min(6, Math.max(1, st.portions + (action === "plus" ? 1 : -1)));
      updateBasket(before);
    } else if (action === "rsvp") st.event = !st.event;
    else if (action === "renew") state.renew = !state.renew;
    else if (action === "clear") st.picked.fill(false);
    else if (/^day[0-6]$/.test(action)) st.day = i;
    else if (/^food[0-6]$/.test(action)) st.recipe = st.recipe === i ? -1 : i;
    else if (/^vote[0-2]$/.test(action)) st.vote = st.vote === i ? -1 : i;
    else if (/^focus[0-2]$/.test(action)) st.focus = i;
    else return;
    commit(`[data-act="${action}"]`);
  }

  function change(el) {
    const key = el.dataset.set;
    if (!["selected", "picked", "done"].includes(key)) return;
    const i = Number(el.value);
    if (!Number.isInteger(i) || i < 0 || i >= st[key].length) return;
    const before = totals();
    st[key][i] = el.checked;
    if (key === "selected") updateBasket(before);
    commit(`[data-set="${key}"][value="${i}"]`);
  }

  return { render, click, change, pages, defaultPage: "home" };
};

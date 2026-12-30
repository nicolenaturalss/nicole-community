"use strict";
window.Nicole.personal = function createPersonal({ ui, nav, board, state, save, open }) {
  const { icon, leaf, art, button, cta, link, back, label, title, bullets, seal, personalPrice } = ui;
  const stages = ["survey", "waiting", "result", "chat"];
  const titles = ["Анкета", "У Николь", "Рекомендации", "Ваш вопрос"];
  const pages = [...stages, "plan", "books", "wallet", "profile", "meal0", "meal1", "meal2", "groceries"];
  const days = ["Пн", "Вт", "Ср", "Чт", "Пт"],
    dayNames = ["понедельник", "вторник", "среду", "четверг", "пятницу"];

  // Standalone demo and the start screen feed the same questionnaire.
  const choices = [5, 10, 15, 30];
  const validOffice = (a) =>
    Array.isArray(a) && a.length === days.length && a.every((x) => typeof x === "boolean");
  function initial() {
    const intake = state.intake;
    const fromStart = intake?.area === 0 && intake.goal === 0 && Number.isInteger(intake.time);
    return {
      office: [false, true, false, true, false],
      minutes: fromStart ? ([5, 15, 30][intake.time] ?? 5) : 5,
      reply: -1,
      checked: [],
      back: "result",
      draft: null,
    };
  }
  function getState() {
    const s = state.personal;
    if (!s || !validOffice(s.office) || !choices.includes(s.minutes)) {
      return (state.personal = initial());
    }
    if (![0, 1, 2].includes(s.reply)) s.reply = -1;
    if (!Array.isArray(s.checked)) s.checked = [];
    if (!validOffice(s.draft?.office) || !choices.includes(s.draft.minutes)) s.draft = null;
    return s;
  }
  let st;
  let page = "result";
  const officeNames = () => dayNames.filter((n, i) => st.office[i]);
  function words(list) {
    return list.length < 2 ? list.join("") : list.slice(0, -1).join(", ") + " и " + list.at(-1);
  }
  function when() {
    const names = officeNames();
    if (!names.length) return "На этой неделе вы завтракаете дома.";
    if (names.length === 5) return "Все пять будней вы завтракаете в офисе.";
    return (names[0] === "вторник" ? "Во " : "В ") + words(names) + " вы завтракаете в офисе.";
  }
  const price = () => personalPrice + " €";
  const complete = () => st.reply >= 0;
  const paid = () => button("wallet", icon("ok") + `<span>Оплачено · ${price()}</span>`, "rp-paid");
  const twig = (
    klass,
  ) => `<svg class="rp-leaves ${klass}" viewBox="0 0 150 153" fill="none" aria-hidden="true">
<path d="M147 148Q114 111 33 33M125 122Q113 87 126 36M80 80Q62 67 22 72M123 119Q70 110 36 123" stroke="#66704b" stroke-width="2.2"/>
${leaf(113, 108, -134, 1.3, "#859657") + leaf(70, 70, -133, 1.62, "#8a9d57") + leaf(104, 101, -92, 1.6, "#96ac67") + leaf(118, 104, -69, 1.78, "#728d4d") + leaf(119, 87, -85, 1.62, "#8ba85e") + leaf(93, 92, -176, 1.74, "#acc077") + leaf(110, 117, 166, 1.9, "#859851") + leaf(124, 130, 179, 1.3, "#b5c77e")}
</svg>`;
  const grain = `<svg class="rp-grain" width="100%" height="100%" aria-hidden="true"><filter id="rpGrain"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="3" stitchTiles="stitch"/></filter><rect width="100%" height="100%" opacity=".92" filter="url(#rpGrain)"/></svg>`;
  const signature = `<span class="rp-ink">Николь <svg viewBox="0 0 38 32" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 29C9 23 1 14 4 9 8 3 14 10 15 15 20 2 31 -2 32 6 33 14 15 24 11 30"/></svg></span>`;
  const note = (t, k = "ok") => `<div class="rp-note">${icon(k)}<span>${t}</span></div>`;
  const sub = (t, d) => `<div class="rp-detail"><h3>${t}</h3><p>${d}</p></div>`;
  const material = (a, k, t, d) =>
    button(
      a,
      `<span>${icon(k)}</span><span><strong>${t}</strong><span class="nn-sub">${d}</span></span>${icon("next")}`,
      "rp-material",
    );
  function sidebar() {
    const items = [
      ["result", "home", "Мой разбор"],
      ["survey", "form", "Анкета"],
      ["chat", "chat", "Сообщения"],
      ["books", "books", "Материалы"],
      ["wallet", "wallet", "Оплата"],
    ];
    const active = ["waiting", "result"].includes(page)
      ? "result"
      : ["plan", "groceries", "meal0", "meal1", "meal2"].includes(page)
        ? "books"
        : page;
    nav.innerHTML = items
      .map(([a, k, t]) =>
        button(a, icon(k) + `<span>${t}</span>`, "", active === a ? 'aria-current="page"' : ""),
      )
      .join("");
  }
  function progress() {
    const idx = stages.indexOf(page);
    return `<div class="rp-between"><h1>Личный <em>разбор</em></h1>${paid()}</div><div class="rp-steps" role="group" aria-label="Этапы личного разбора">${stages
      .map((a, i) => {
        const done = i < idx || (i === 3 && complete() && idx === 3);
        return (
          (i === 0 ? "" : `<span aria-hidden="true" class="rp-track ${i <= idx ? "active" : ""}"></span>`) +
          button(
            a,
            `<span>${done ? icon("check") : i + 1}</span>${i === 2 ? '<span class="rp-wide">Рекомендации</span><span class="rp-tiny">Разбор</span>' : titles[i]}`,
            done ? "rp-past" : "",
            i === idx ? 'aria-current="step"' : "",
          )
        );
      })
      .join("")}</div>`;
  }
  function intro() {
    const homeMorning =
      st.reply === 1
        ? "Вместо папайи я добавила в план грушу с киви."
        : st.minutes === 5
          ? "Пяти минут хватит на папайю с киви."
          : "За " + st.minutes + " минут вы успеете собрать салат из манго и авокадо.";
    let detail = when() + " Чтобы утром не спешить, соберите овсянку в банке накануне вечером.";
    if (!officeNames().length)
      detail = "На самые занятые дни приготовьте овсянку с вечера. Утром останется добавить ягоды.";
    if (st.reply === 0)
      detail = officeNames().length
        ? "Я обновила план после вашего вопроса. В офис возьмите сухие хлопья, а горячую воду добавьте уже на месте."
        : "Я обновила план после вашего вопроса. Теперь в нём тёплая овсянка, которую можно приготовить в кружке.";
    return `Анна, чтобы не разбудить дочку, давайте обойдёмся без блендера. ${homeMorning} ${detail}`;
  }
  function foods() {
    const warm = st.reply === 0,
      pear = st.reply === 1;
    return [
      {
        name: pear ? "Груша с киви" : "Папайя с киви",
        type: "Дома",
        clock: "5 минут",
        sign: "sun",
        items: pear
          ? [
              [3, 1],
              [1, 1],
              [2, 50],
            ]
          : [
              [0, 0.5],
              [1, 1],
              [2, 50],
            ],
        why: "Для тихого утра дома. Вам хватит ножа и небольшой миски, включать технику не придётся.",
        night: pear
          ? "Положите рядом спелую грушу и киви. Достаньте миску и нож."
          : "Выберите спелую папайю и положите на стол миску с ложкой. Ягоды оставьте в холодильнике.",
        how:
          (pear
            ? "Нарежьте грушу и очищенный киви."
            : "Разрежьте папайю, удалите семена и ложкой выньте мякоть. Нарежьте её вместе с очищенным киви.") +
          " Добавьте чернику и аккуратно перемешайте.",
        tip: pear
          ? "Если груша твёрдая, натрите её на крупной тёрке."
          : "Не нашли папайю? Замените её одной спелой грушей. Остальное оставьте как есть.",
      },
      {
        name: warm ? "Тёплая овсянка" : "Овсянка в банке",
        type: "С собой",
        clock: warm ? "5 минут в офисе" : "3 минуты с вечера",
        sign: "bag",
        items: warm
          ? [
              [4, 45],
              [2, 50],
              [6, 0.5],
            ]
          : [
              [4, 45],
              [5, 120],
              [2, 50],
              [6, 0.5],
            ],
        why: warm
          ? "Я внесла ваше уточнение про чайник. В офисе можно приготовить тёплый завтрак без плиты."
          : "Для дней в офисе. Вечером вы собираете завтрак, а утром берёте готовую банку из холодильника.",
        night: warm
          ? "Отмерьте овсяные хлопья, которые по инструкции можно заливать кипятком. Уберите их в сухую банку с корицей. Чернику возьмите отдельно."
          : "Используйте хлопья, подходящие для холодного замачивания. В банке смешайте хлопья, растительный напиток и корицу. Закройте крышку и оставьте в холодильнике на ночь.",
        how: warm
          ? "В офисе пересыпьте хлопья в большую кружку, залейте кипятком и дайте настояться по инструкции на упаковке. Добавьте чернику."
          : "Добавьте чернику. Возьмите с собой ложку. Если завтрак отложится, поставьте банку в холодильник, когда придёте в офис.",
        tip: warm
          ? "Держите в офисе кружку с широкой горловиной — в ней удобно перемешивать хлопья."
          : "Если вам хочется тёплой каши, возьмите хлопья быстрого приготовления и заварите их в офисе.",
      },
      {
        name: "Салат с манго",
        type: "С зеленью",
        clock: "5 минут",
        sign: "leaf",
        items: [
          [7, 0.5],
          [8, 0.5],
          [9, 0.5],
          [10, 30],
          [11, 0.5],
        ],
        why: "На утро, когда хочется свежих овощей. Сок манго и лайма послужит заправкой.",
        night:
          "Подготовьте зелень и уберите в холодильник. Положите миску, доску и нож рядом, чтобы не искать их утром.",
        how: "Нарежьте огурец, авокадо и манго кубиками. Разложите на рукколе, сбрызните соком лайма и слегка перемешайте.",
        tip: "Если берёте салат с собой, сложите зелень отдельно и смешайте всё перед завтраком.",
      },
    ];
  }
  const products = [
    ["Папайя", "шт."],
    ["Киви", "шт."],
    ["Черника", "г"],
    ["Груша", "шт."],
    ["Овсяные хлопья", "г"],
    ["Растительный напиток", "мл"],
    ["Корица", "ч. л."],
    ["Манго", "шт."],
    ["Огурец", "шт."],
    ["Авокадо", "шт."],
    ["Руккола", "г"],
    ["Лайм", "шт."],
  ];
  const qty = (i, v) => v.toLocaleString("ru-RU") + " " + products[i][1];
  function result() {
    const letter = `<section class="rp-letter">${grain}${twig("")}${twig("rp-top")}<div>${label("Письмо от Николь", "envelope")}<h2>Завтраки без спешки</h2><p>${intro()}</p>${signature}</div><figure class="rp-photo"><span class="rp-snap" role="img" ${st.reply === 1 ? 'style="background-image:var(--fresh)" aria-label="Салат с манго"' : 'aria-label="Миска с папайей, киви и черникой"'}></span><figcaption>Для Анны</figcaption></figure></section>`;
    const listhead = `<div class="rp-listhead"><h2>Ваши завтраки</h2>${link("plan", "План на 5 дней")}</div>`;
    const options = `<div class="rp-meals">${foods()
      .map((f, i) =>
        button(
          "meal" + i,
          `<span class="rp-kind">${icon(f.sign)}${f.type}</span><strong>${f.name}</strong><small><span class="rp-wide">${f.clock}</span>${icon("arrow")}</small>`,
          "rp-meal rp-c" + i,
        ),
      )
      .join("")}</div>`;
    const closer = `<div class="rp-help">${seal}<div><b>${complete() ? "Разбор завершён" : "Хотите что-то уточнить?"}</b><p>${complete() ? "Ответ Николь и ваш план сохранены в материалах." : "Вы можете задать Николь один вопрос по разбору."}</p></div>${cta("chat", complete() ? "Открыть ответ" : "Задать вопрос", false, complete() ? "arrow" : "chat")}</div>`;
    return progress() + letter + listhead + options + closer;
  }
  function survey() {
    const shown = st.draft || st;
    const brief =
      "Утром не включаю блендер, чтобы не будить дочку. Люблю фрукты и салаты с зеленью. В офис хочу брать завтрак с собой.";
    return (
      progress() +
      `<section class="rp-form"><h2>Анна, расскажите о своём утре</h2><p>Я прочитаю ваши ответы и подберу три завтрака под ваш распорядок.</p>
 <fieldset class="nn-question"><legend>Сколько времени есть на завтрак дома?</legend><div class="nn-answers">${choices.map((t) => `<label><input type="radio" name="minutes" value="${t}" ${shown.minutes === t ? "checked" : ""}>${t} минут</label>`).join("")}</div></fieldset>
 <fieldset class="nn-question"><legend>В какие дни вы завтракаете в офисе?</legend><div class="nn-answers rp-checkdays">${days.map((d, i) => `<label><input type="checkbox" name="office" value="${i}" ${shown.office[i] ? "checked" : ""}>${d}</label>`).join("")}</div></fieldset>
 <fieldset class="nn-question"><legend>Что для вас важно?</legend><div class="rp-quote">«${brief}»</div></fieldset>
 <div class="rp-actionbox">${cta("submit", "Передать анкету Николь", false, "send")}<p>Письменный ответ за 3 рабочих дня после получения анкеты.</p></div></section><div class="nn-notice">Пример анкеты Анны. Можно менять дни и время. Данные никому не отправляются.</div>`
    );
  }
  function waiting() {
    return (
      progress() +
      `<section class="nn-box nn-tint">${art[0]}<div class="nn-maincopy">${label("Анкета получена", "check")}<h2>Анкета у Николь</h2><p>Анна, спасибо! Я посмотрю, что можно приготовить за ${st.minutes} минут без блендера, и составлю план на пять будней.</p></div></section>
 <div class="rp-detail"><h3>Ваш запрос</h3><p>${when()} Вы хотите готовить тихо, пока дочка спит, и чередовать фрукты с салатами.</p></div>
 <div class="rp-detail"><h3>Что придёт в кабинет</h3>${bullets(["Моё письмо с пояснением, почему я выбрала эти блюда.", "Три рецепта и план на пять дней с подготовкой накануне.", "Список продуктов и возможность задать один вопрос в чате."])}</div>
 ${note(`Николь подготовит разбор за 3 рабочих дня. Ответ появится в разделе «Мой разбор».`, "time")}
 <div class="rp-actionbox">${cta("result", "Посмотреть пример ответа")}${button("survey", "Открыть анкету", "nn-link")}</div>`
    );
  }
  let selected = -1;
  const questions = [
    [
      "В офисе есть только чайник. Можно сделать овсянку тёплой?",
      "Да, Анна. С вечера отмерьте сухие хлопья быстрого приготовления и корицу в банку. Ягоды положите отдельно. В офисе пересыпьте хлопья в кружку, залейте кипятком по инструкции на упаковке и добавьте ягоды. Я заменила холодную овсянку на тёплую и убрала растительный напиток из списка покупок.",
    ],
    [
      "Не нашла папайю. Чем её заменить?",
      "Анна, возьмите спелую грушу. На один завтрак нужна одна груша, киви и горсть черники. Если груша твёрдая, её можно натереть. Я обновила рецепт и список продуктов.",
    ],
    [
      "С чего начать, если я не хочу сразу менять всю неделю?",
      "Анна, давайте начнём с одного завтрака. Попробуйте фрукты с киви в один из дней. На следующий день решите, удобно ли вам повторить это утром. Остальные варианты останутся в плане, к ним можно вернуться позже.",
    ],
  ];
  const bubble = (t, mine = false, extra = "") =>
    `<div class="nn-bubble ${mine ? "nn-mine" : ""}"><b>${mine ? "Анна" : "Николь"}</b>${t}${extra}</div>`;
  function chat() {
    const answered = complete(),
      opening = bubble(
        "Анна, ваш разбор готов. Если какой-то вариант неудобен, расскажите, что именно мешает. Я помогу его адаптировать.",
        false,
        link("result", "Открыть рекомендации"),
      );
    const message = answered
      ? bubble(questions[st.reply][0], true) +
        bubble(
          questions[st.reply][1],
          false,
          link("plan", st.reply === 2 ? "Посмотреть план" : "Открыть обновлённый план"),
        )
      : "";
    const compose =
      selected < 0
        ? `<div class="rp-detail"><h3>О чём спросить Николь?</h3><p>Выберите пример уточнения от Анны.</p><div class="rp-questions">${questions.map(([q], i) => button("pick" + i, `<span>${q}</span>${icon("next")}`)).join("")}</div></div>`
        : `<div class="rp-form"><div class="nn-caption">Ваш вопрос</div><p>${questions[selected][0]}</p><div class="rp-actionbox">${cta("sendQuestion", "Отправить вопрос", false, "send")}${button("rethink", "Изменить вопрос", "nn-link")}</div><div class="nn-notice">Демонстрация переписки. Сообщение останется здесь.</div></div>`;
    return (
      progress() +
      `<div class="rp-qtitle">${seal}<div><h2>Чат с Николь</h2><small>${answered ? "Вопрос закрыт" : "Один уточняющий вопрос входит в разбор"}</small></div></div>
 <div class="nn-chat">${opening}${message}</div>` +
      (answered
        ? note("Разбор завершён. Переписка и рекомендации сохранены.") +
          `<div class="rp-navbuttons">${link("books", "Открыть материалы")}${button("again", "Другой пример вопроса", "nn-back")}</div>`
        : compose)
    );
  }
  function planIndex() {
    let n = 0;
    const home = [0, 2, 0, 2, 0];
    const officeCount = officeNames().length;
    if (officeCount === 0) return [0, 2, 1, 0, 2];
    let portable = 0;
    // Rotate in every recipe even on weeks with four or five office mornings.
    const officeMeals = officeCount === 5 ? [1, 0, 2, 1, 0] : [1, 1, 1, 2];
    return st.office.map((work) => (work ? officeMeals[portable++] : home[n++]));
  }
  function fromBack() {
    return st.back === "books"
      ? back("books", "К материалам")
      : st.back === "plan"
        ? back("plan", "К плану на 5 дней")
        : back("result", "К разбору");
  }
  function plan() {
    const list = foods();
    const smallText =
      st.reply === 2
        ? "Начните с одного завтрака. Остальные варианты можно оставить на потом."
        : "Я учла дни в офисе. Откройте любой день, чтобы посмотреть рецепт и подготовку с вечера.";
    let countHome = 0;
    return (
      back("result", "К разбору") +
      title("Пять будних дней", smallText, "План для Анны") +
      planIndex()
        .map((id, i) => {
          const f = list[id];
          let line =
            id === 1
              ? st.reply === 0
                ? "В офисе · Залейте хлопья кипятком в кружке."
                : "В офисе · Смешайте хлопья с растительным напитком с вечера."
              : id === 0
                ? st.reply === 1
                  ? "Дома · Нарежьте грушу и киви."
                  : "Дома · Нарежьте папайю и киви, добавьте ягоды."
                : "Дома · Подготовьте зелень с вечера.";
          if (id !== 1) countHome++;
          if (!st.office[i] && id === 1)
            line =
              st.reply === 0
                ? "Дома · Залейте хлопья кипятком в кружке."
                : "Дома · Оставьте банку в холодильнике на ночь.";
          if (countHome > 2 && id === 0) line = "Дома · Разомните часть ягод вилкой и полейте ими фрукты.";
          if (countHome > 3 && id === 2) line = "Дома · Выжмите лайм перед подачей.";
          if (st.office[i] && id !== 1)
            line =
              id === 0
                ? "В офисе · Возьмите фрукты с собой в контейнере."
                : "В офисе · Упакуйте зелень отдельно от овощей.";
          return button(
            "meal" + id,
            `<span>${days[i]}</span><span><strong>${f.name}</strong><span class="nn-sub">${line}</span></span>${icon("next")}`,
            "rp-material rp-day " + (st.office[i] ? "rp-work" : ""),
          );
        })
        .join("") +
      `<div class="rp-navbuttons">${cta("groceries", "Список покупок", false, "basket")}${link("chat", complete() ? "Ответ Николь" : "Уточнить у Николь")}</div>`
    );
  }
  function dish(i) {
    const food = foods()[i];
    const hero =
      i === 1
        ? art[0]
        : `<span class="rp-thumb" role="img" aria-label="${i === 0 ? "Папайя с киви и ягодами" : "Манго, авокадо и огурец"}"></span>`;
    return (
      fromBack() +
      `<section class="rp-figure rp-c${i}">${st.reply === 1 && i === 0 ? art[0] : hero}<div>${label(food.type + " · " + food.clock, food.sign)}<h2>${food.name}</h2><p>${food.why}</p></div></section>` +
      sub("На одну порцию", food.items.map(([k, n]) => products[k][0] + " — " + qty(k, n)).join(" · ")) +
      sub("С вечера", food.night) +
      sub("Утром", food.how) +
      `<div class="rp-mini">${label("От Николь", "heart")}<p>${food.tip}</p></div><div class="rp-navbuttons">${link("plan", "План на 5 дней")}${cta("chat", complete() ? "Открыть чат" : "Задать вопрос", false, "chat")}</div>`
    );
  }
  function groceries() {
    const fs = foods(),
      sum = products.map(() => 0);
    for (const id of planIndex()) for (const [k, q] of fs[id].items) sum[k] += q;
    const active = sum.map((q, i) => (q > 0 ? i : null)).filter((x) => x !== null),
      done = active.filter((k) => st.checked.includes(k));
    return (
      back("plan", "К плану на 5 дней") +
      `<div class="rp-figure"><span class="rp-thumb rp-shopping"></span><div>${label("На одного человека", "basket")}<h2>Список покупок</h2><p>Для пяти завтраков по вашему плану. Отмечайте продукты, которые у вас уже есть.</p></div></div><div class="rp-between"><b>Собрано ${done.length} из ${active.length}</b>${done.length ? button("clear", "Снять отметки", "nn-link") : ""}</div>` +
      `<div class="rp-checks">${active.map((k) => `<label><input type="checkbox" name="shopping" value="${k}" ${done.includes(k) ? "checked" : ""}><span>${products[k][0]}</span><b>${qty(k, products[k][1] === "шт." ? Math.ceil(sum[k]) : sum[k])}</b></label>`).join("")}</div>` +
      `<p class="nn-sub">Фрукты и овощи округлены до целых штук.</p><div class="rp-navbuttons">${link("result", "К рекомендациям")}${link("books", "К материалам")}</div>`
    );
  }
  function books() {
    return (
      back("result", "К разбору") +
      title(
        "Мои материалы",
        "Ваши рекомендации остаются здесь после завершения разбора. Подписка на клуб не нужна.",
      ) +
      material("result", "envelope", "Письмо от Николь", "Завтраки без спешки") +
      material("plan", "date", "План на 5 дней", "Что приготовить дома и взять с собой") +
      material("groceries", "basket", "Список покупок", "Для пяти завтраков по вашему плану") +
      foods()
        .map((f, i) => material("meal" + i, f.sign, f.name, `${f.type} · ${f.clock}`))
        .join("") +
      material(
        "chat",
        "chat",
        complete() ? "Вопрос и ответ Николь" : "Чат с Николь",
        complete() ? "Переписка сохранена" : "Остался один уточняющий вопрос",
      )
    );
  }
  function wallet() {
    return (
      back("result", "К разбору") +
      title("Оплата") +
      `<section class="nn-box nn-tint">${art[1]}<div class="nn-maincopy">${label("Оплачено", "ok")}<h2>Личный разбор · ${price()}</h2><p>Разовая услуга. Следующих списаний нет.</p></div></section><h3>Что включено</h3>` +
      bullets([
        "Николь лично изучает анкету и готовит письменный разбор по одному запросу.",
        "Три варианта завтрака, план на пять дней и список продуктов.",
        "Один уточняющий вопрос по разбору и ответ Николь в чате.",
        "Доступ к готовым материалам без подписки.",
      ]) +
      `<p>Встреча по видеосвязи и ежедневное сопровождение в эту услугу не входят.</p><div class="rp-navbuttons">${cta("result", "Мой разбор")}</div><div class="nn-notice">Пример оплаченного заказа. Настоящего платежа нет.</div>`
    );
  }
  function profile() {
    return (
      back("result", "К разбору") +
      title("Анна", "Личный кабинет Nicole Naturals") +
      material("survey", "form", "Моя анкета", "Завтраки без блендера · " + st.minutes + " минут") +
      material("wallet", "wallet", "Мой заказ", "Индивидуальный разбор · " + price()) +
      material("books", "books", "Материалы", "Ваши рекомендации и план") +
      material(
        "chat",
        "chat",
        "Переписка с Николь",
        complete() ? "Вопрос закрыт" : "Можно задать один вопрос",
      )
    );
  }
  const draw = {
    result,
    survey,
    waiting,
    chat,
    plan,
    meal0: () => dish(0),
    meal1: () => dish(1),
    meal2: () => dish(2),
    groceries,
    profile,
    books,
    wallet,
  };

  function render(nextPage) {
    page = pages.includes(nextPage) ? nextPage : "result";
    st = getState();
    if (page !== "chat") selected = -1;
    sidebar();
    board.innerHTML = draw[page]();
  }

  function click(action) {
    if (action === "home") action = "result";
    if (pages.includes(action)) {
      if (action.startsWith("meal")) {
        st.back = ["plan", "books"].includes(page) ? page : "result";
        save();
      }
      open("personal", action);
      return;
    }
    if (action === "submit") {
      const next = st.draft || st;
      if (st.minutes !== next.minutes || st.office.some((v, i) => v !== next.office[i])) {
        st.reply = -1;
        st.checked = [];
        selected = -1;
      }
      st.minutes = next.minutes;
      st.office = next.office.slice();
      st.draft = null;
      save();
      open("personal", "waiting");
      return;
    }
    if (/^pick[012]$/.test(action) && !complete()) {
      selected = Number(action.at(-1));
    } else if (action === "sendQuestion" && selected !== -1 && !complete()) {
      st.reply = selected;
      selected = -1;
    } else if (action === "rethink") {
      selected = -1;
    } else if (action === "again") {
      selected = -1;
      st.reply = -1;
    } else if (action === "clear") {
      st.checked = [];
    } else return;
    save();
    render(page);
  }

  function change(el) {
    const k = Number(el.value);
    if (!Number.isInteger(k)) return;
    if (el.name === "office" || el.name === "minutes") {
      if (el.name === "minutes" ? !choices.includes(k) : k < 0 || k >= days.length) return;
      if (!st.draft) st.draft = { office: st.office.slice(), minutes: st.minutes };
      if (el.name === "minutes") st.draft.minutes = k;
      else st.draft.office[k] = el.checked;
    } else if (el.name === "shopping" && k >= 0 && k < products.length) {
      st.checked = st.checked.filter((i) => i !== k);
      if (el.checked) st.checked.push(k);
      render(page);
      board.querySelector('input[name="shopping"][value="' + k + '"]')?.focus({ preventScroll: true });
    } else return;
    save();
  }
  return { render, click, change, pages, defaultPage: "result" };
};

"use strict";
window.Nicole.start = function createStart({ ui, nav, board, state: shared, save, open, reset }) {
  const { icon, art, button, cta, link, back, label, title, bullets, seal, esc } = ui;
  const options = { club: ui.clubPrice, personal: ui.personalPrice };
  const pages = [
    "home",
    "form",
    "prepare",
    "chat",
    "books",
    "wallet",
    "profile",
    "join",
    "order",
    "sample",
    "notes",
  ];
  const themes = ["Питание", "Образ жизни"];
  const goals = [
    ["Завтрак без спешки", "Обед с собой", "Ужин после работы"],
    ["Спокойное утро", "Перерывы в работе", "Вечер без телефона"],
  ];
  const available = ["5 минут", "15 минут", "30 минут"];
  const choice = (n) => [0, 1, 2].includes(n);
  function pair(x) {
    return choice(x?.goal) && choice(x?.time) ? { goal: x.goal, time: x.time } : null;
  }
  const old = shared.start || {};
  const state = (shared.start = {
    area: old.area === 1 ? 1 : 0,
    forms: [pair(old.forms?.[0]), pair(old.forms?.[1])],
    asked: !!old.asked,
    read: !!old.read,
    follow: [0, 1].includes(old.follow) ? old.follow : -1,
  });
  const intake = pair(shared.intake);
  shared.intake = intake ? { ...intake, area: shared.intake.area === 1 ? 1 : 0 } : null;
  const breakfast = () => shared.intake?.area === 0 && shared.intake.goal === 0;
  let from = "home",
    page = "home",
    pending = false;
  const draft = [null, null],
    note = ["", ""];
  let custom = "";

  const money = (i) =>
    `<div class="nn-money"><b>${i ? options.personal : options.club} €</b> ${i ? "разово" : "в месяц"}</div>`;
  const notice = `<div class="nn-notice">Это пример оформления. Деньги не спишутся.</div>`;
  const toggle = () =>
    `<div class="nn-choices" role="group" aria-label="Направление">${themes.map((t, i) => button("theme" + i, icon(i ? "sun" : "apple") + t, "", `aria-pressed="${state.area === i}"`)).join("")}</div>`;
  const clubDesc = () =>
    state.area
      ? "Семь новых практик каждую неделю и дневник, чтобы отмечать свои привычки."
      : "Каждую неделю — семь идей для завтрака, пошаговые рецепты и список покупок.";
  const orderDesc = () =>
    state.area
      ? "Николь изучит ваш распорядок, предложит план на день и ответит на вопрос в чате."
      : "Николь изучит вашу анкету, подберёт блюда и ответит на ваш вопрос в чате.";
  const weekTitle = () => (state.area ? "Неделя в своём ритме" : "Семь завтраков на неделю");
  function sidebar() {
    const items = [
      ["home", "Главная"],
      ["form", "Моя анкета"],
      ["chat", "Сообщения"],
      ["books", "Материалы"],
      ["wallet", "Подписка"],
    ];
    const active =
      { prepare: "form", week: "books", notes: "books", sample: "books", join: "wallet", order: "home" }[
        page
      ] || page;
    nav.innerHTML = items
      .map(([name, t]) =>
        button(
          name,
          icon(name) +
            t +
            (name === "chat" && !state.read
              ? '<span class="nn-count" aria-label="Одно новое сообщение">1</span>'
              : ""),
          "",
          active === name ? 'aria-current="page"' : "",
        ),
      )
      .join("");
  }
  function home() {
    const filled = state.forms[state.area],
      done = !!shared.intake;
    const text = filled
      ? `Ваша цель на неделю — «${goals[state.area][filled.goal]}». Вы выбрали ${available[filled.time]} в день.`
      : "Давайте познакомимся поближе. Что хочется изменить в своём дне?";
    const hero = `<section class="nn-hero"><h1>Привет, <em>Анна!</em></h1><p>${text}</p><div class="nn-line">${cta("form", filled ? "Изменить анкету" : "Заполнить анкету")}<span class="nn-sub">${filled ? "" : "~ 2 минуты"}</span></div></section>`;
    const club = `<section class="nn-offer">${art[0]}${label(shared.owned.club ? "Вы в клубе" : "Подписка", shared.owned.club ? "check" : "sprout")}<h2>Клуб Nicole</h2>${shared.owned.club ? `<div class="nn-money"><b>${themes[state.area]}</b></div>` : money(0)}<p>${shared.owned.club ? (state.area ? "Откройте новую практику и отметьте, что получилось сегодня." : "Ваша подборка на неделю готова. Начните с рецепта или загляните в список покупок.") : clubDesc()}</p>${shared.owned.club ? cta("club", "Открыть клуб") : cta("join", "Вступить в клуб")}</section>`;
    const review = `<section class="nn-offer nn-peach">${art[1]}${label(done ? "Оплачено" : "Разовая услуга", done ? "check" : "heart")}<h2>Личный разбор</h2>${done ? `<div class="nn-money"><b>${themes[shared.intake.area]}</b></div>` : money(1)}<p>${done ? "Ваши ответы, рекомендации Николь и уточняющий вопрос по разбору." : orderDesc()}</p>${done ? cta("answer", "Открыть разбор", true) : cta("order", "Заказать разбор", true)}</section>`;
    const letter = button(
      "chat",
      seal +
        `<span class="nn-summary"><strong>${done ? "Ваш личный разбор" : state.asked ? "Чат с Николь" : "Сообщение от Николь"}</strong><span>${done ? "Открыть переписку с Николь" : state.asked ? "Вернуться к переписке" : "Анна, рада вам! Расскажу, чем клуб отличается от личного разбора."}</span></span>` +
        icon("next"),
      "nn-letter",
    );
    return (
      hero +
      `<div class="nn-choice"><h2>${done || shared.owned.club ? "Ваши программы" : "С чего начнём?"}</h2>${toggle()}</div><div class="nn-offers">${club}${review}</div>` +
      letter
    );
  }
  function join() {
    return (
      back(from, from === "home" ? "На главную" : "Назад") +
      title(
        "Клуб Nicole",
        "Одна подписка открывает оба направления. Новая подборка выходит каждый понедельник.",
      ) +
      `<section class="nn-box nn-tint">${art[0]}<div class="nn-maincopy">${label("Ежемесячная подписка", "sprout")}<h2>${options.club} € в месяц</h2>${bullets(["Семь завтраков с рецептами и общим списком покупок.", "Практики для повседневной жизни и дневник привычек.", "Ежемесячная групповая встреча с Николь.", "Доступ ко всем выпускам, пока действует подписка."])}</div>${link("sample", "Посмотреть пример на один день")}<div class="nn-rule"></div><p>Личная переписка с Николь входит только в разовый разбор.</p><p>Подписка продлевается автоматически за ${options.club} € в месяц. Продление можно отключить в разделе «Подписка».</p>${cta("subscribe", `Подписаться за ${options.club} € в месяц`)}${notice}</section>`
    );
  }
  function order() {
    const filled = state.forms[state.area];
    return (
      back() +
      title("Личный разбор", "Один запрос, письменные рекомендации и один уточняющий вопрос Николь.") +
      `<section class="nn-box nn-warm">${art[1]}<div class="nn-maincopy">${label(themes[state.area], "heart")}<h2>${options.personal} € разово</h2>${bullets([filled ? `Ваша цель в анкете — «${goals[state.area][filled.goal]}».` : "Сначала заполните короткую анкету.", state.area ? "Николь предложит три шага под ваш распорядок дня." : "Николь подберёт три блюда с учётом вашего времени.", "Вы получите ответ в чате и сможете задать один вопрос."])}</div><div class="nn-rule"></div><p>Подписка не нужна. Разбор останется в разделе «Материалы».</p><div class="nn-line">${filled ? cta("purchase", `Получить разбор за ${options.personal} €`) : cta("prepare", "Перейти к анкете")}${filled ? link("prepare", "Проверить анкету") : ""}</div>${notice}</section>`
    );
  }
  const radio = (name, txt, items, current) =>
    `<fieldset class="nn-question"><legend>${txt}</legend><div class="nn-answers">${items.map((x, i) => `<label><input type="radio" name="${name}" value="${i}" ${i === current ? "checked" : ""} required>${x}</label>`).join("")}</div></fieldset>`;
  function questionnaire() {
    const a = state.area,
      entry = draft[a] || state.forms[a] || {},
      q = note[a];
    return (
      back(pending ? "order" : "home", pending ? "К условиям разбора" : "На главную") +
      title("Моя анкета", "Выберите одну цель на ближайшую неделю. Анкету можно менять в любое время.") +
      toggle() +
      `<div>${radio("goal", "С чего хочется начать?", goals[a], entry.goal)}${radio("time", a ? "Сколько времени есть на новую привычку?" : "Сколько времени есть на готовку?", available, entry.time)}<label class="nn-caption nn-space" for="nn-pref">Что ещё мне учесть? <span class="nn-sub">Необязательно</span></label><textarea id="nn-pref" maxlength="250" placeholder="${a ? "Например, по вторникам работаю из дома" : "Например, утром не хочется включать блендер"}">${esc(q)}</textarea><p class="nn-sub">Для примера используйте вымышленные данные.</p><div class="nn-line nn-space"><button type="button" class="nn-cta" data-act="saveSurvey">${pending ? "Сохранить и перейти к разбору" : "Сохранить анкету"}${icon("check")}</button><span class="nn-sub" role="alert"></span></div></div>`
    );
  }
  function profile() {
    return (
      back() +
      `<div class="nn-welcome"><span class="nn-avatar">А</span><h1>Анна</h1></div><div class="nn-box">${label("Мой профиль")}<h2>Мои цели</h2>${toggle()}<p>${state.forms[state.area] ? goals[state.area][state.forms[state.area].goal] + " · " + available[state.forms[state.area].time] + " в день" : "По этому направлению вы пока не выбрали цель."}</p>${link("form", state.forms[state.area] ? "Изменить анкету" : "Заполнить анкету")}</div>${link("wallet", "Управление подпиской")}<div class="nn-rule"></div>${button("again", "Повторить первый вход", "nn-back")}`
    );
  }
  const piece = (act, tag, name, desc, papaya = false) =>
    button(
      act,
      `<span class="nn-thumb ${papaya ? "nn-papaya" : ""}"></span><span>${label(tag)}<strong>${name}</strong><span class="nn-sub">${desc}</span></span>${icon("next")}`,
      "nn-piece",
    );
  const previews = [
    [
      "Смузи с черникой",
      "Взбейте банан, горсть черники и полстакана воды. Оставьте несколько ягод для украшения.",
    ],
    [
      "Подготовьте стол",
      "Поставьте на стол любимую чашку и тарелку. Утром останется только приготовить завтрак.",
    ],
  ];
  function books() {
    const a = state.area,
      request = shared.intake;
    const offer = shared.owned.club
      ? link("clubBooks", "Все материалы клуба")
      : `<div class="nn-box nn-tint"><h3>Хотите открыть всю неделю?</h3><p>${clubDesc()}</p>${cta("join", `В клуб за ${options.club} € в месяц`)}</div>`;
    return (
      back() +
      title("Мои материалы", "Ваши подборки и ответы Николь.") +
      toggle() +
      `<div class="nn-space">${shared.owned.club ? piece("week", "Клуб Nicole", weekTitle(), a ? "7 практик и дневник" : "7 рецептов и список покупок", !!a) : piece("sample", "Открытый материал", previews[a][0], "Первый день клуба", !!a)}${request ? piece("personalBooks", "Личный разбор", goals[request.area][request.goal], "Рекомендации Николь", true) : ""}</div>` +
      offer
    );
  }
  function sample() {
    const [name, desc] = previews[state.area];
    return (
      back(from === "join" ? "join" : "books", from === "join" ? "К условиям клуба" : "К материалам") +
      title(weekTitle(), "", "Пример дня в клубе") +
      toggle() +
      `<div class="nn-week"><section><b>Понедельник</b><div><strong>${name}</strong>${desc}</div></section></div>
 <div class="nn-box nn-tint"><h3>Продолжить в клубе</h3><p>${clubDesc()}</p>${shared.owned.club ? cta("club", "Открыть клуб") : cta("join", `Условия подписки · ${options.club} € в месяц`)}</div>`
    );
  }
  function wallet() {
    return (
      back() +
      title("Подписка", "Сейчас у вас нет активной подписки.") +
      `<div class="nn-box nn-tint">${art[0]}<div class="nn-maincopy">${label("Клуб Nicole", "sprout")}<h2>${options.club} € в месяц</h2><p>Новые рецепты, списки покупок и практики каждую неделю.</p></div>${cta("join", "Условия подписки")}</div>` +
      link("books", "Посмотреть открытые материалы")
    );
  }
  const personalSets = [
    [
      ["Банан с ягодами", "Овсяные хлопья с яблоком", "Тёплые яблоки с корицей"],
      ["Фрукты с овсяными хлопьями", "Ролл с овощами и хумусом", "Рис с овощами и зеленью"],
      ["Салат из готовой фасоли и помидоров", "Кускус с овощами", "Паста с кабачками"],
    ],
    [
      ["Откройте шторы", "Выйдите ненадолго на балкон или во двор", "Пройдитесь по любимому маршруту"],
      [
        "Встаньте из-за стола и посмотрите в окно",
        "Выйдите на короткую прогулку",
        "Пообедайте в соседнем парке",
      ],
      ["Оставьте телефон на зарядке за дверью", "Приготовьте одежду на завтра", "Почитайте бумажную книгу"],
    ],
  ];
  function ideas(p) {
    const set = personalSets[p.area][p.goal],
      n = p.time;
    const others = [
      [
        ["Груша с черникой", "Манго с бананом"],
        ["Бутерброд с хумусом", "Салат из готового нута и огурца"],
        ["Тост с авокадо", "Лаваш с готовым хумусом и зеленью"],
      ],
      [
        ["Включите любимую песню", "Запишите одно дело на сегодня"],
        ["Уберите телефон в ящик стола", "Смените обстановку на пару минут"],
        ["Откройте книгу на следующей странице", "Запишите одну приятную вещь за день"],
      ],
    ];
    return [set[n], ...set.slice(0, n), ...others[p.area][p.goal].slice(0, 2 - n)];
  }
  function notes() {
    const p = shared.intake;
    return (
      back("books", "К материалам") +
      title(goals[p.area][p.goal], "", "Личный разбор от Николь") +
      `<section class="nn-box nn-tint"><h3>${p.area ? "Три шага на день" : "Три идеи для вашего меню"}</h3><p>Анна, у вас есть ${available[p.time]}. ${p.area ? "Попробуйте начать с одного шага." : "Выберите один вариант на завтра."}</p>${bullets(ideas(p))}<p>${p.area ? "Привяжите первый шаг к привычному моменту, например к тому, как вы заканчиваете одно дело и переходите к следующему." : "Чтобы не тратить время на поиски продуктов, соберите их на одной полке с вечера."}</p>${cta("chat", state.follow < 0 && !custom ? "Задать вопрос Николь" : "Открыть переписку")}</section>`
    );
  }
  const fromNicole = (txt, act = "") => `<div class="nn-bubble"><b>Николь</b>${txt}${act}</div>`;
  const fromAnna = (txt) => `<div class="nn-bubble nn-mine">${esc(txt)}</div>`;
  function chat() {
    const p = shared.intake;
    let thread = "";
    if (!p) {
      thread = fromNicole(
        "Анна, рада вам! Если хотите пользоваться готовыми подборками в своём темпе, начните с клуба. А если хотите, чтобы я изучила вашу анкету и лично ответила на вопрос, выберите разбор.",
      );
      thread += state.asked
        ? fromAnna("Можно заказать разбор без подписки?") +
          fromNicole(
            "Конечно! Вы оплачиваете разбор один раз. Я пришлю рекомендации сюда, и они останутся в ваших материалах.",
            link("order", "Посмотреть условия"),
          )
        : `<div class="nn-line">${cta("ask", "Можно заказать разбор без подписки?", true, "")}${cta(shared.owned.club ? "books" : "sample", shared.owned.club ? "Мои материалы" : "Посмотреть пример из клуба", true, "")}</div>`;
    } else {
      const first = ideas(p)[0];
      const qs = [
        "С чего начать завтра?",
        p.area ? "А если день очень плотный?" : "Можно подготовиться с вечера?",
      ];
      const answers = [
        p.area
          ? `Завтра попробуйте один шаг. ${first}. Отметьте в конце дня, удобно ли было найти на это время.`
          : `Я бы выбрала первый вариант — «${first}». Проверьте сегодня, всё ли для него есть дома, а остальные идеи оставьте на потом.`,
        p.area
          ? "Даже в плотном графике можно выбрать самый короткий шаг. Поставьте одно напоминание и посмотрите, уместно ли оно в этот момент."
          : "Да. С вечера освободите место на столе, подготовьте посуду и отмерьте сухие ингредиенты. Свежие фрукты и овощи можно нарезать перед едой.",
      ];
      thread = fromNicole(
        `Анна, я прочитала вашу анкету. Вы выбрали «${goals[p.area][p.goal]}» и можете выделить ${available[p.time]}. ${p.area ? "Я подобрала три небольших шага." : "Я подобрала три варианта блюд."}`,
        link("notes", "Открыть рекомендации"),
      );
      if (custom)
        thread +=
          fromAnna(custom) +
          '<p class="nn-sub">Пример отправки. В этом макете сообщение видите только вы.</p>';
      else if (state.follow >= 0)
        thread +=
          fromAnna(qs[state.follow]) +
          fromNicole(answers[state.follow]) +
          '<p class="nn-sub">Разбор завершён. Переписка останется здесь.</p>';
      else
        thread += `<p class="nn-sub">В разбор входит один вопрос. Выберите пример, чтобы увидеть ответ.</p><div class="nn-line">${qs.map((q, i) => cta("reply" + i, q, true, "")).join("")}</div>`;
    }
    return (
      back() +
      `<div class="nn-welcome">${seal}<div><h2>Чат с Николь</h2><span class="nn-sub">Демонстрация переписки</span></div></div><div class="nn-chat">${thread}</div>` +
      (!p
        ? `<div class="nn-box"><p>Для личного вопроса по вашей анкете нужен разбор.</p>${cta("order", "Личный разбор · " + options.personal + " €")}</div>`
        : state.follow < 0 && !custom
          ? `<div><textarea id="nn-msg" maxlength="220" aria-label="Ваш вопрос" placeholder="Или напишите пример вопроса…" required></textarea><div class="nn-line">${cta("submitMsg", "Отправить", false, "send")}<span class="nn-sub">Без реальной отправки</span></div></div>`
          : link("books", "К материалам"))
    );
  }
  const views = {
    home,
    form: questionnaire,
    prepare: questionnaire,
    chat,
    books,
    wallet,
    join,
    order,
    profile,
    notes,
    sample,
  };
  function render(next) {
    page = next;
    pending = page === "prepare";
    if (page === "notes" && !shared.intake) page = "books";
    if (page === "chat") state.read = true;
    sidebar();
    board.innerHTML = views[page]();
  }
  function click(action) {
    if (action === "again") return reset();
    if (action === "theme0" || action === "theme1") {
      state.area = Number(action.at(-1));
      save();
      render(page);
      board.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
      return;
    }
    if (action === "saveSurvey") {
      const goal = board.querySelector('input[name="goal"]:checked'),
        time = board.querySelector('input[name="time"]:checked');
      if (!goal || !time) {
        board.querySelector('[role="alert"]').textContent = "Выберите цель и время.";
        return;
      }
      state.forms[state.area] = { goal: Number(goal.value), time: Number(time.value) };
      draft[state.area] = null;
      if (state.area === 1) shared.club.focus = Number(goal.value);
      save();
      return open("start", pending ? "order" : "home");
    }
    if (action === "subscribe") {
      shared.renew = true;
      return open("club");
    }
    if (action === "purchase") {
      const entry = state.forms[state.area];
      if (!entry) return open("start", "prepare");
      shared.intake = { area: state.area, ...entry };
      shared.owned.personal = true;
      shared.personal = null;
      state.follow = -1;
      custom = "";
      state.read = true;
      save();
      // Breakfast has the full five-day walkthrough. The other sample goals
      // keep their own recommendations rather than showing a breakfast plan.
      return breakfast() ? open("personal", "survey") : open("start", "chat");
    }
    if (action === "club") return open("club");
    if (action === "clubBooks") return open("club", "books");
    if (action === "week") return open("club", state.area ? "diary" : "menu");
    if (action === "wallet" && shared.owned.club) return open("club", "wallet");
    if (action === "answer" || action === "personalBooks") {
      if (breakfast()) return open("personal", action === "answer" ? "result" : "books");
      return open("start", "notes");
    }
    if (action === "chat" && breakfast()) return open("personal", "chat");
    if (action === "submitMsg") {
      const field = board.querySelector("#nn-msg");
      if (!field.value.trim()) {
        field.focus();
        field.placeholder = "Напишите вопрос для примера";
        return;
      }
      custom = field.value.trim();
    } else if (action === "ask") state.asked = true;
    else if (action === "reply0" || action === "reply1") state.follow = Number(action.at(-1));
    else if (pages.includes(action)) {
      if (action === "join") from = ["wallet", "books"].includes(page) ? page : "home";
      if (action === "sample") from = page;
      return open("start", action);
    } else return;
    save();
    render(page);
  }
  function input(el) {
    if (el.id === "nn-pref") note[state.area] = el.value;
  }
  function change(el) {
    if (el.type !== "radio" || !["time", "goal"].includes(el.name)) return;
    const a = state.area;
    draft[a] = { ...(draft[a] || state.forms[a]), [el.name]: Number(el.value) };
  }
  return { pages, defaultPage: "home", render, click, input, change };
};

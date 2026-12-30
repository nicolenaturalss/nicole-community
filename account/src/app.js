"use strict";

(() => {
  const root = document.getElementById("nicole");
  const nav = root.querySelector("nav");
  const board = root.querySelector("main");
  const links = document.querySelectorAll(".demo a[data-screen]");
  const key = "nicole.account.demo.v1";
  const ui = window.Nicole.createUI(root);
  let state, screens, current;
  const labels = { start: "Личный кабинет", club: "Клуб Nicole", personal: "Личный разбор" };

  function load() {
    try {
      const data = JSON.parse(sessionStorage.getItem(key));
      return data && typeof data === "object" ? data : {};
    } catch {
      return {};
    }
  }

  // Free-form notes and chat text stay in memory, outside this demo snapshot.
  function save() {
    try {
      sessionStorage.setItem(key, JSON.stringify(state));
    } catch {
      // The demo still works when storage is disabled.
    }
  }

  function setup(saved) {
    state = {
      owned: { club: !!saved.owned?.club, personal: !!saved.owned?.personal },
      renew: saved.renew !== false,
      start: saved.start,
      club: saved.club,
      personal: saved.personal,
      intake: saved.intake,
    };
    const deps = { ui, root, nav, board, state, open, save, reset };
    screens = {
      start: window.Nicole.start(deps),
      club: window.Nicole.club(deps),
      personal: window.Nicole.personal(deps),
    };
  }

  function reset() {
    setup({});
    open("start");
  }

  function render(focus = true) {
    const [name, slug] = location.hash.slice(1).split("/");
    const view = Object.hasOwn(screens, name) ? name : "start";
    current = screens[view];
    const page = current.pages.includes(slug) ? slug : current.defaultPage;
    if (view === "club") state.owned.club = true;
    if (view === "personal") {
      state.owned.personal = true;
      state.intake ??= { area: 0, goal: 0, time: 0 };
    }
    root.dataset.view = view;
    document.title = labels[view] + " · Nicole Naturals";
    for (const link of links) {
      if (link.dataset.screen === view) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
    current.render(page);
    save();
    if (focus) {
      board.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }

  function open(view, page) {
    const hash = "#" + view + (page && page !== screens[view].defaultPage ? "/" + page : "");
    if (location.hash === hash) render();
    else location.hash = hash;
  }

  root.addEventListener("click", (event) => {
    const control = event.target.closest("button[data-act]");
    if (control) current.click(control.dataset.act);
  });
  root.addEventListener("change", (event) => current.change(event.target));
  root.addEventListener("input", (event) => current.input?.(event.target));
  document.getElementById("restart").addEventListener("click", reset);
  window.addEventListener("hashchange", () => render());
  setup(load());
  render(false);
})();

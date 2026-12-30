const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function createDemo(snapshot = {}) {
  const view = { innerHTML: "", querySelector: () => null };
  const nav = { innerHTML: "" };
  const root = { querySelector: () => ({}) };
  const context = vm.createContext({ window: {} });
  for (const name of ["ui", "start", "club", "personal"]) {
    const file = path.join(__dirname, "..", "src", name + ".js");
    vm.runInContext(fs.readFileSync(file, "utf8"), context, { filename: file });
  }
  const modules = context.window.Nicole;
  const state = { owned: { club: false, personal: false }, renew: true, ...snapshot };
  const shared = { ui: modules.createUI(root), nav, board: view, root, state, save() {}, open };
  const views = {
    start: modules.start(shared),
    club: modules.club(shared),
    personal: modules.personal(shared),
  };
  let current;
  function open(section, page) {
    current = views[section];
    if (section !== "start") state.owned[section] = true;
    current.render(page || current.defaultPage);
  }
  return { state, views, open, view, click: (a) => current.click(a), change: (el) => current.change(el) };
}

test("all views can render with fresh data and local assets", () => {
  const { views, open, view } = createDemo();
  for (const [section, module] of Object.entries(views)) {
    for (const page of module.pages) {
      open(section, page);
      assert.match(view.innerHTML, /<h[123]/, section + "/" + page);
      assert.doesNotMatch(view.innerHTML, /undefined|NaN/);
    }
  }
  const root = path.join(__dirname, "..");
  for (const f of fs.readdirSync(path.join(root, "styles"))) {
    const css = fs.readFileSync(path.join(root, "styles", f), "utf8");
    for (const [, url] of css.matchAll(/url[(]["']?([^"')]+)["']?[)]/g)) {
      assert.ok(fs.existsSync(path.resolve(root, "styles", url)), url);
    }
  }
});

test("club selection updates quantities and survives a reload", () => {
  const demo = createDemo();
  demo.open("start");
  demo.click("join");
  demo.click("subscribe");
  assert.match(demo.view.innerHTML, /Практика дня/);
  demo.click("finish");
  assert.match(demo.view.innerHTML, /3 из 7 практик/);
  demo.click("menu");
  for (let i = 3; i < 7; i++) demo.change({ dataset: { set: "selected" }, value: i, checked: false });
  demo.click("plus");
  demo.click("basket");
  assert.match(demo.view.innerHTML, /200 г/);
  assert.match(demo.view.innerHTML, /0 из 8/);
  demo.click("wallet");
  demo.click("renew");
  const restored = createDemo(JSON.parse(JSON.stringify(demo.state)));
  restored.open("club", "basket");
  assert.match(restored.view.innerHTML, /200 г/);
  assert.equal(restored.state.renew, false);
  restored.open("start");
  assert.match(restored.view.innerHTML, /Открыть клуб/);
});

test("a breakfast order carries over the time and the follow-up updates the shopping list", () => {
  const { open, click, view } = createDemo({ start: { forms: [{ goal: 0, time: 1 }, null] } });
  open("start", "order");
  click("purchase");
  assert.match(view.innerHTML, /15 минут/);
  click("submit");
  assert.match(view.innerHTML, /Анкета у Николь/);
  click("result");
  click("plan");
  click("groceries");
  assert.match(view.innerHTML, /Растительный напиток/);
  click("chat");
  click("pick0");
  click("sendQuestion");
  assert.match(view.innerHTML, /Разбор завершён/);
  click("plan");
  assert.match(view.innerHTML, /Тёплая овсянка/);
  click("groceries");
  assert.doesNotMatch(view.innerHTML, /Растительный напиток/);
});

test("other intake goals keep their own recommendations", () => {
  for (const area of [0, 1])
    for (const goal of [0, 1, 2]) {
      if (area === 0 && goal === 0) continue;
      const { open, click, view, state } = createDemo({
        start: {
          area,
          forms: [
            { goal, time: 1 },
            { goal, time: 1 },
          ],
        },
      });
      open("start", "order");
      click("purchase");
      click("notes");
      assert.equal(state.intake.goal, goal);
      assert.equal(state.intake.area, area);
      assert.match(view.innerHTML, area ? /Три шага/ : /Три идеи/);
      click("chat");
      click("reply1");
      assert.match(view.innerHTML, /Разбор завершён/);
    }
});

"use strict";

window.Nicole = {
  createUI(root) {
    const icons = {
      home: '<path d="m3.3 9.5 7.3-6.1a2.1 2.1 0 0 1 2.8 0l7.3 6.1v10a1.5 1.5 0 0 1-1.5 1.5H15v-7H9v7H4.8a1.5 1.5 0 0 1-1.5-1.5z"/>',
      form: '<rect x="4" y="4.7" width="16" height="17" rx="2.5"/><rect x="8" y="2.1" width="8" height="5" rx="1.7" fill="var(--paper)"/><path d="M8.2 11.6h7.6m-7.6 4.3h5.1"/>',
      chat: '<path d="M21.5 11.7c0 5-4.3 9-9.6 9-1.6 0-3.1-.3-4.5-1L2 21.3l1.5-5a8.6 8.6 0 0 1-1.2-4.6c0-5.1 4.3-9.1 9.6-9.1s9.6 4 9.6 9.1Z"/><path d="M7.3 11.7h.15m4.5 0h.15m4.5 0h.15" stroke-width="2.5"/>',
      books: '<path d="M12 6.4Q7.8 3.2 2 4.6v14.2q5.2-1.5 10 1.8 4.8-3.3 10-1.8V4.6Q16 3.2 12 6.4v14.2"/>',
      wallet: '<rect x="2" y="4.8" width="20" height="14.6" rx="2.5"/><path d="M2 9.3h20M6 15.1h4"/>',
      apple:
        '<path d="M12 7.8C7.2 4.6 2 7.6 3.2 14c.7 4.1 3.5 8.6 6.2 7.5 2-.8 3.4-.8 5.3 0 2.6 1.1 5.4-3.6 6.1-7.5C22 7.6 16.8 4.6 12 7.8ZM11.9 7.4c-.5-2.7-1.6-4-3.1-5M13 5.1c.5-2.7 2-3.6 4.5-3.3-.9 2.1-2.3 3.4-4.5 3.3Z"/>',
      sun: '<circle cx="12" cy="12" r="4.6"/><path d="M12 1.3v2.5m0 16.4v2.5M1.3 12h2.5m16.4 0h2.5M4.4 4.4l1.8 1.8m11.6 11.6 1.8 1.8m0-15.2-1.8 1.8M6.2 17.8l-1.8 1.8"/>',
      arrow: '<path d="M3 12h17m-6.5-6.5L20 12l-6.5 6.5"/>',
      back: '<path d="M21 12H4m6.5-6.5L4 12l6.5 6.5"/>',
      next: '<path d="m9 6 6 6-6 6"/>',
      check: '<path d="m4 12 5 5L20 6" stroke-width="2.1"/>',
      sprout:
        '<path d="M12 21c0-7.7-2.5-13-10-13 0 5.5 4 8.4 9.4 8M12 15C12 8.3 14.6 4 22 3c0 6.6-3.4 9.4-9.7 9.9"/>',
      heart:
        '<path d="M12 20.6C8.7 17.2 2.4 13.7 2.4 8.5a5.4 5.4 0 0 1 9.6-3.2 5.4 5.4 0 0 1 9.6 3.2c0 5.2-6.3 8.7-9.6 12.1Z"/>',
      date: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M7.6 2v6m8.8-6v6M3 10.7h18M7 15h2m4.5 0h3"/>',
      send: '<path d="M21 3 3 10l7.5 3.5L14 21zM10.5 13.5 21 3"/>',
    };
    const icon = (k) => `<svg class="nn-ic" viewBox="0 0 24 24" aria-hidden="true">${icons[k]}</svg>`;
    const seq = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
    const leaf = (x, y, r, k, c, flip = 1) => {
      const edge = "M0 0C11 -17 29 -15 51 -2C34 -3 19 14 0 0Z";
      return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k} ${k * flip})">
 <path d="${edge}" fill="${c}" stroke="currentColor" stroke-width=".66"/>
 <path d="M.6 -.2Q24 -7 50 -2Q34 -2 23 4Q9 6 .6 -.2" fill="currentColor" opacity=".17"/>
 <g fill="none" stroke="currentColor" stroke-linecap="round">
 <path d="M-5 1.2Q22 -7.5 50 -2" stroke-width=".8"/>
 ${seq(10, (i) => {
   let u = i + 1,
     X = u * 3.6,
     Y = -0.25 - 0.31 * X + 0.0055 * X * X,
     A = Math.sin((u + 0.3) * 0.255);
   return `<path stroke-width=".4" opacity=".84" d="M${X} ${Y}q4 ${-1 - A * 1.1} ${6 + A * 2} ${-2 - 5 * A}M${X + 1} ${Y + 0.3}q5 .35 ${6 + A * 1.8} ${6.5 * A}"/>`;
 })}
 </g></g>`;
    };
    const olive = (x, y, r) =>
      `<g transform="translate(${x} ${y}) rotate(${r})" stroke="currentColor" stroke-width=".7"><ellipse rx="7" ry="12" fill="currentColor" fill-opacity=".29"/><path d="M-1 -11C-6 -4 -5 5 -1 11M.5 -11C-4 -1 -2 7 3 10M5 -7Q9 2 2 10M0 -12v-6" fill="none"/></g>`;
    root.querySelector(".nn-flora").innerHTML =
      `<svg viewBox="0 0 190 195" preserveAspectRatio="xMinYMax meet">
 <g stroke="currentColor" fill="none" stroke-linecap="round">
 <path stroke-width="1.6" d="M-7 196Q17 161 39 134C73 94 105 85 143 37"/>
 <path d="M-2 185Q30 142 47 127C67 102 77 63 81 38M27 150Q50 138 89 145T145 130M81 93Q108 80 154 86M103 78Q100 56 113 20M38 138Q46 99 30 71"/>
 <path d="M-5 187Q32 136 53 119T95 85M26 153Q50 139 78 145" stroke-width=".65"/>
 </g>
 ${leaf(33, 147, -130, 1.15, "var(--paper)") + leaf(38, 132, -111, 1.08, "var(--paper)") + leaf(38, 99, -102, 1, "var(--paper)", -1)}
 ${leaf(54, 118, -86, 1.17, "var(--paper)") + leaf(70, 86, -115, 0.98, "var(--paper)") + leaf(76, 60, -78, 0.96, "var(--paper)")}
 ${leaf(84, 94, 5, 1.34, "var(--paper)") + leaf(67, 108, 23, 1.27, "var(--paper)", -1) + leaf(105, 79, -78, 1.23, "var(--paper)") + leaf(120, 63, -11, 1.15, "var(--paper)") + leaf(137, 44, -42, 0.98, "var(--paper)", -1)}
 ${leaf(54, 142, 36, 1.16, "var(--paper)") + leaf(85, 145, 5, 1.43, "var(--paper)", -1) + leaf(120, 142, -25, 1.13, "var(--paper)") + leaf(33, 149, 67, 0.94, "var(--paper)", -1)}
 ${olive(74, 76, 15) + olive(122, 110, -12) + olive(142, 104, 11) + olive(66, 161, -26)}
</svg>`;
    const noise = (n, seed = 1) =>
      seq(n, (i) => {
        const t = i * 2.39996323 + seed,
          d = Math.sqrt(i / n),
          x = 37 * d * Math.cos(t),
          y = 33 * d * Math.sin(t);
        return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.28 + 0.55 * Math.abs(Math.sin(seed * i))).toFixed(2)}" opacity="${(0.15 + 0.3 * Math.pow(d, 3)).toFixed(2)}"/>`;
      });
    function pear() {
      return `<svg class="nn-art" viewBox="0 0 162 150" style="color:#536834" aria-hidden="true"><defs>
<radialGradient id="nn-pear-shade" cx=".28" cy=".35" r=".77"><stop stop-color="#f8eea9"/><stop offset=".47" stop-color="#d5dd7f"/><stop offset=".77" stop-color="#adc560"/><stop offset=".98" stop-color="#93ac4d"/></radialGradient>
</defs>
<path d="M72 54Q82 22 136 -5M81 38Q68 23 45 23M112 10L145 44" fill="none" stroke="#67552c" stroke-width="2.2"/>
${leaf(90, 25, -154, 1.27, "#acbb76") + leaf(78, 31, 168, 1.22, "#94af61", -1) + leaf(88, 26, -76, 0.88, "#9eb460") + leaf(113, 10, 9, 1.25, "#b6bf7c") + leaf(117, 13, 51, 1.44, "#819e50", -1)}
<g transform="translate(78 81) rotate(23)">
<path d="M-4 -43C-4 -52 -5 -63 -14 -71L-10 -74Q1 -60 0 -43" fill="#806644" stroke="#625031" stroke-width="1.1"/>
<path d="M-2 -46C-20 -44 -18 -27 -26 -12C-36 4 -46 13 -40 30C-35 47 -18 50 -5 49C8 52 33 49 40 29C47 8 27 -3 20 -21C16 -30 11 -47 1 -46Z" stroke="#7e8e41" stroke-width="1" fill="url(#nn-pear-shade)"/>
<g fill="#74632b" transform="translate(-.3 14)">${noise(370)}</g>
<path d="M-24 -6C-19 -17 -19 -34 -8 -40M-32 6Q-39 24 -29 34M-24 -3L-29 5" stroke="#fff9b8" opacity=".75" stroke-linecap="round" stroke-width="2.2" fill="none"/>
<g fill="none" opacity=".55" stroke-width=".65" stroke="#627833">${seq(8, (i) => `<path d="M${18 - i * 1.4} ${-21 + i * 4}C${24 - i} -2 ${67 - i * 1.6} 35 ${8 - i} 47"/>`)}</g>
<path d="M-10 48Q-5 40 3 49L-5 47 -6 51Z" fill="#61572c"/></g>
${leaf(103, 21, 80, 1.42, "#839d4c")}</svg>`;
    }
    function orange() {
      return `<svg class="nn-art" viewBox="0 0 162 150" style="color:#596a35" aria-hidden="true">
<defs><radialGradient id="nn-ora-shade" cx=".28" cy=".31" r=".75"><stop stop-color="#ffce78"/><stop offset=".54" stop-color="#f7ad4f"/><stop offset=".84" stop-color="#ef8e38"/><stop offset="1" stop-color="#d8762e"/></radialGradient></defs>
<path d="M88 60Q91 26 145 -8M110 19Q78 21 53 14M124 6Q140 22 153 38" stroke-width="2.2" fill="none" stroke="#70502d"/>
${leaf(98, 26, -156, 1.35, "#a4b067") + leaf(93, 33, 170, 1.4, "#9faf63", -1) + leaf(114, 17, -100, 0.81, "#8c974e") + leaf(116, 14, 24, 1.44, "#849852") + leaf(101, 26, 3, 1.34, "#b8b46b")}
<g transform="translate(94 85) rotate(-17)">
<path d="M-2 -43C22 -48 44 -26 45 0C47 26 27 44 2 44C-26 44 -47 25 -45 -2C-43 -26 -25 -45 -2 -43Z" fill="url(#nn-ora-shade)" stroke="#ce793a" stroke-width="1"/>
<g transform="scale(1.16 1.25)" fill="#b55623">${noise(570, 7)}</g>
<path d="M-14 -39Q-29 -34 -35 -21M-38 -16Q-40 -12 -40 -9" fill="none" stroke="#fff5a2" stroke-width="2" stroke-linecap="round" opacity=".84"/>
<path d="M-11 -41l6 -3 -1 -4 5 4 6 -4 -2 4 9 2 -11 1 -5 5 1 -5Z" fill="#597132"/>
<g fill="none" stroke="#ad522a" stroke-width=".64" opacity=".48">${seq(7, (i) => `<path d="M${39 - i} ${-16 + i}Q${55 - i} 32 ${-5 - i} ${43 - i}"/>`)}</g></g>
${leaf(99, 28, 64, 1.17, "#9eac5c", -1)}
<g transform="translate(37 93) rotate(-24)">
<path d="M-23 -4C-19 29 17 26 26 -6L25 5Q2 40 -21 10Z" fill="#dd782d" stroke="#c77b36"/>
<path d="M-25 -5C-20 27 19 25 26 -5Z" fill="#fff3c8" stroke="#de9b53" stroke-width="1.5"/>
${seq(6, (i) => `<path transform="translate(0 -5) rotate(${i * 30})" d="M4 1L21 1Q20 5 18 10Z" fill="${i % 2 ? "#ef9834" : "#fab450"}" stroke="#fff1bc" stroke-width=".45"/>`)}
</g></svg>`;
    }
    const art = [pear(), orange()];
    Object.assign(icons, {
      basket: '<path d="M2 9h20l-2.7 11H4.7zM6 9l4-6m8 6-4-6M9 13l.5 3.5M15 13l-.5 3.5"/>',
      ok: '<circle cx="12" cy="12" r="9.5"/><path d="m7.7 12.2 2.8 2.7 5.9-6"/>',
      up: '<path d="m6 15 6-6 6 6"/>',
      down: '<path d="m6 9 6 6 6-6"/>',
      play: '<circle cx="12" cy="12" r="9.75"/><path d="m10 8 6 4-6 4z"/>',
      circle: '<circle cx="12" cy="12" r="9.5"/>',
      library: '<path d="M3 4v16M7 4v16m4-16v16M15 5l4-1 3 15-4 1zM3 7h4M3 17h4"/>',
      menu: '<path d="M2 12h20a10.7 10.7 0 0 1-7.5 8.5h-5A10.7 10.7 0 0 1 2 12ZM5 12a5.6 5.6 0 0 1 9-5.3M10 12a5 5 0 0 1 9.8 0M16 7l4-5"/>',
    });
    Object.assign(icons, {
      envelope:
        '<rect x="2" y="4.5" width="20" height="15" rx="3"/><path d="m3 6 8 6.5a1.6 1.6 0 0 0 2 0L21 6M3 18l6-6m12 6-6-6"/>',
      bag: '<path d="M4.5 8h15l1.5 13H3L4.5 8Z"/><path d="M8 11V6a4 4 0 1 1 8 0v5"/>',
      time: '<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
      leaf: '<path d="M20 3C21 9 23 19 13 20A8 8 0 0 1 5 9c3-5 10-2 15-6ZM3 22 15 11"/>',
      note: '<path d="M14 2H5.5A1.5 1.5 0 0 0 4 3.5v17A1.5 1.5 0 0 0 5.5 22h13a1.5 1.5 0 0 0 1.5-1.5V8ZM14 2v6h6M8 12h8m-8 4h5"/>',
    });
    const esc = (s) =>
      String(s)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
    const button = (act, txt, cls = "", attrs = "") =>
      `<button type="button" class="${cls}" data-act="${act}" ${attrs}>${txt}</button>`;
    const cta = (act, txt, secondary = false, end = "arrow") =>
      button(act, txt + (end ? icon(end) : ""), "nn-cta" + (secondary ? " nn-outline" : ""));
    const link = (act, txt) => button(act, txt + icon("arrow"), "nn-link");
    const back = (where = "home", txt = "На главную") => button(where, icon("back") + txt, "nn-back");
    const label = (txt, ic = "") => `<div class="nn-label">${ic ? icon(ic) : ""}${txt}</div>`;
    const title = (name, sub = "", tag = "") =>
      `<div class="nn-title">${tag ? label(tag) : ""}<h1>${name}</h1>${sub ? `<p>${sub}</p>` : ""}</div>`;
    const bullets = (ls) =>
      `<ul class="nn-bullets">${ls.map((t) => `<li>${icon("check")}<span>${t}</span></li>`).join("")}</ul>`;
    const seal = '<span aria-hidden="true" class="nn-seal">N</span>';

    return {
      icons,
      icon,
      seq,
      leaf,
      art,
      button,
      cta,
      link,
      back,
      label,
      title,
      bullets,
      seal,
      esc,
      clubPrice: 19,
      personalPrice: 79,
    };
  },
};

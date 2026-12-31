// Finds text that is hard to read against its background and suggests the nearest colour that works.
// Paste into the browser console, then run: contrastDoctor.check()

globalThis.contrastDoctor = (() => {
  const style = (el, pseudo) => el.ownerDocument.defaultView.getComputedStyle(el, pseudo);

  function name(el) {
    if (el.id) return "#" + el.id;
    const cls = [...el.classList].slice(0, 2).map((c) => "." + c).join("");
    return cls || el.tagName.toLowerCase();
  }

  /* ---------- Colours: [red, green, blue, alpha] ---------- */
  let pen;
  function parse(text) {
    const m = text.match(/^rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)$/);
    if (m) return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]];
    pen ??= Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
    pen.clearRect(0, 0, 1, 1); pen.fillStyle = text; pen.fillRect(0, 0, 1, 1);   // oklch(), color() and others
    const [r, g, b, a] = pen.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a / 255];
  }
  const mix = (under, over, a) => [0, 1, 2].map((i) => under[i] + (over[i] - under[i]) * a);
  const light = (c) => c.slice(0, 3).map((v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  function ratio(a, b) {                         // the WCAG formula, from 1 to 21
    const [x, y] = [light(a), light(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  }
  const hex = (c) => "#" + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");

  // Paint the parents one by one, the way the browser does, with see-through colours and opacity
  function painted(el, colour) {
    const path = [];
    for (let up = el; up; up = up.parentElement) path.unshift(style(up));
    const paint = (i, base) => {
      const s = path[i], back = parse(s.backgroundColor), here = mix(base, back, back[3]);
      const [text, behind] = i === path.length - 1 ? [mix(here, colour, colour[3]), here] : paint(i + 1, here);
      const o = parseFloat(s.opacity);
      return [mix(base, text, o), mix(base, behind, o)];
    };
    return paint(0, [255, 255, 255]);
  }

  // The first photo or gradient behind the text, unless a solid colour comes first
  function picture(el) {
    for (let up = el; up; up = up.parentElement) {
      const s = style(up);
      if (s.backgroundImage !== "none") return up;
      if (parse(s.backgroundColor)[3] === 1) return null;
    }
    return null;
  }

  // Step from the current colour towards black and towards white, and keep the first one that passes
  function better(el, colour, need) {
    for (let t = 0.02; t <= 1.001; t += 0.02) {
      for (const end of [[0, 0, 0], [255, 255, 255]]) {
        const c = mix(colour, end, Math.min(t, 1)).map(Math.round).concat(1);
        if (ratio(...painted(el, c)) >= need) return hex(c);
      }
    }
    return null;
  }

  function check(root = document) {
    const problems = [], unsure = [];
    const scope = root.body || root;
    for (const el of [scope, ...scope.querySelectorAll("*")]) {
      if (/^(SCRIPT|STYLE|NOSCRIPT|OPTION)$/.test(el.tagName) || el.closest("svg")) continue;
      const hint = el.matches("input, textarea") && el.placeholder && !el.value;
      const words = hint ? el.placeholder : [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join(" ").trim();
      if (!words || !el.getClientRects().length || el.matches(":disabled, [aria-disabled=true]")) continue;
      const s = style(el);
      if (s.visibility !== "visible" || parseFloat(s.fontSize) === 0) continue;

      const text = words.replace(/\s+/g, " ").slice(0, 40);
      const photo = picture(el);
      if (photo) { unsure.push({ element: el, name: name(el), text, on: name(photo) }); continue; }

      const colour = parse(style(el, hint ? "::placeholder" : null).color);
      const size = parseFloat(s.fontSize), large = size >= 24 || (size >= 18.66 && parseInt(s.fontWeight) >= 700);
      const need = large ? 3 : 4.5, now = ratio(...painted(el, colour));
      if (now >= need) continue;
      const to = better(el, colour, need);
      problems.push({
        element: el, name: name(el) + (hint ? "::placeholder" : ""), text, ratio: Math.floor(now * 100) / 100, need, colour: to,
        fix: to ? `color: ${to}` : "Remove the opacity, or change the background", hint
      });
    }
    if (problems.length) console.table(problems.map(({ name, text, ratio, need, fix }) => ({ element: name, text, contrast: ratio, needed: need, fix })));
    else console.log("All text on solid colours is readable.");
    if (unsure.length) console.log(`${unsure.length} text(s) lie on a photo or gradient. Look at them yourself:`, unsure.map((u) => u.element));
    return Object.assign(problems, { unsure });
  }

  return { check, ratio: (a, b) => ratio(parse(a), parse(b)) };
})();

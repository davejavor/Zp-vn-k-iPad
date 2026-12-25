"use strict";
const BUILTIN = [
  { id: "oh-susanna", cho: "{title: Oh! Susanna}\n{artist: Stephen Foster (1848)}\n{key: C}\n\n[C]I come from Alabama with my [G7]banjo on my knee,\nI'm [C]going to Louisiana, my [G7]true love for to [C]see.\nIt [C]rained all night the day I left, the [G7]weather it was dry,\nThe [C]sun so hot I froze to death, Su[G7]sanna, don't you [C]cry.\n\n{soc}\n[F]Oh! Susanna, [C]oh don't you [G7]cry for me,\nFor I [C]come from Alabama with my [G7]banjo on my [C]knee.\n{eoc}\n\nI [C]had a dream the other night when [G7]everything was still,\nI [C]thought I saw Susanna a-[G7]coming down the [C]hill.\nThe [C]buckwheat cake was in her mouth, the [G7]tear was in her eye,\nSays [C]I, I'm coming from the South, Su[G7]sanna, don't you [C]cry.\n\n{c: Refrén}" },
  { id: "red-river-valley", cho: "{title: Red River Valley}\n{artist: tradiční (USA)}\n{key: G}\n\nFrom this [G]valley they say you are going,\nWe will miss your bright eyes and sweet [D7]smile,\nFor they say you are taking the [G]sun[G7]shine\nThat has [C]brightened our [D7]pathway a [G]while.\n\n{soc}\nCome and [G]sit by my side if you love me,\nDo not hasten to bid me a[D7]dieu,\nBut re[G]member the Red River [G7]Val[C]ley\nAnd the [G]cowboy who [D7]loved you so [G]true.\n{eoc}\n\nWon't you [G]think of the valley you're leaving,\nOh how lonely, how sad it will [D7]be,\nOh think of the fond heart you're [G]break[G7]ing\nAnd the [C]grief you are [D7]causing to [G]me.\n\n{c: Refrén}" },
  { id: "home-on-the-range", cho: "{title: Home on the Range}\n{artist: tradiční (USA, 1870s)}\n{key: G}\n\nOh [G]give me a [G7]home where the [C]buffalo [Cm]roam,\nWhere the [G]deer and the [A7]antelope [D7]play,\nWhere [G]seldom is [G7]heard a dis[C]couraging [Cm]word,\nAnd the [G]skies are not [D7]cloudy all [G]day.\n\n{soc}\n[D7]Home, [G]home on the [C]range,\nWhere the [G]deer and the [Em]antelope [A7]play,[D7]\nWhere [G]seldom is [G7]heard a dis[C]couraging [Cm]word,\nAnd the [G]skies are not [D7]cloudy all [G]day.\n{eoc}\n\nHow [G]often at [G7]night when the [C]heavens are [Cm]bright\nWith the [G]light from the [A7]glittering [D7]stars,\nHave I [G]stood there a[G7]mazed and [C]asked as I [Cm]gazed\nIf their [G]glory ex[D7]ceeds that of [G]ours.\n\n{c: Refrén}" },
  { id: "clementine", cho: "{title: Clementine}\n{artist: tradiční (USA)}\n{key: G}\n{c: 3/4}\n\nIn a [G]cavern, in a canyon, excavating for a [D7]mine,\nDwelt a [D7]miner, forty-[G]niner, and his [D7]daughter, Clemen[G]tine.\n\n{soc}\nOh my [G]darling, oh my darling, oh my darling Clemen[D7]tine,\nYou are [D7]lost and gone for[G]ever, dreadful [D7]sorry, Clemen[G]tine.\n{eoc}\n\nLight she [G]was and like a fairy, and her shoes were number [D7]nine,\nHerring [D7]boxes without [G]topses, sandals [D7]were for Clemen[G]tine.\n\n{c: Refrén}" },
  { id: "amazing-grace", cho: "{title: Amazing Grace}\n{artist: John Newton (1779)}\n{key: G}\n{c: 3/4}\n\nA[G]mazing [G7]grace, how [C]sweet the [G]sound,\nThat saved a wretch like [D]me.\nI [G]once was [G7]lost, but [C]now am [G]found,\nWas [Em]blind, but [D]now I [G]see.\n\n'Twas [G]grace that [G7]taught my [C]heart to [G]fear,\nAnd grace my fears re[D]lieved;\nHow [G]precious [G7]did that [C]grace ap[G]pear\nThe [Em]hour I [D]first be[G]lieved!" }
];
const LS = {
  get(k, d) {
    try {
      const v = localStorage.getItem(k);
      return v ? JSON.parse(v) : d;
    } catch (e) {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {
    }
  }
};
const st = Object.assign({ fs: 24, notation: "cz", theme: "light", speed: 30, mode: "pages", chords: "all" }, LS.get("zpevnik.settings", {}));
const trMap = LS.get("zpevnik.transpose", {});
let userSongs = LS.get("zpevnik.userSongs", []);
const saveSettings = () => LS.set("zpevnik.settings", st);
function parseCho(src) {
  const s = { title: "", artist: "", key: "", capo: "", lines: [] };
  let chorus = false;
  for (const raw of String(src).replace(/\r/g, "").split("\n")) {
    const line = raw.replace(/\s+$/, "");
    const d = line.match(/^\s*\{\s*([a-z_]+)\s*(?::\s*(.*?))?\s*\}\s*$/i);
    if (d) {
      const k = d[1].toLowerCase(), v = d[2] || "";
      if (k === "title" || k === "t") s.title = v;
      else if (k === "artist" || k === "subtitle" || k === "st") s.artist = v;
      else if (k === "key") s.key = v;
      else if (k === "capo") s.capo = v;
      else if (k === "comment" || k === "c" || k === "ci") s.lines.push({ type: "comment", text: v, chorus });
      else if (k === "start_of_chorus" || k === "soc") chorus = true;
      else if (k === "end_of_chorus" || k === "eoc") chorus = false;
      continue;
    }
    if (line.trim() === "") {
      s.lines.push({ type: "gap", chorus });
      continue;
    }
    if (line.trim().startsWith("#")) continue;
    const segs = [];
    const re = /\[([^\]]*)\]/g;
    let last = 0, m, chord = "";
    while (m = re.exec(line)) {
      if (m.index > last || segs.length || chord) segs.push({ chord, text: line.slice(last, m.index) });
      chord = m[1];
      last = re.lastIndex;
    }
    segs.push({ chord, text: line.slice(last) });
    s.lines.push({ type: "line", segs, chorus });
  }
  if (!s.title) s.title = "Bez názvu";
  return s;
}
const BASE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11, H: 11 };
const SHARP = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const FLAT = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
function rootIdx(str) {
  const m = String(str).match(/^([A-H])(#|b|♯|♭)?/);
  if (!m) return null;
  let i = BASE[m[1]];
  if (m[2] === "#" || m[2] === "♯") i++;
  if (m[2] === "b" || m[2] === "♭") i--;
  return (i + 12) % 12;
}
function noteName(i, flats) {
  let s = (flats ? FLAT : SHARP)[i];
  if (st.notation === "cz") {
    if (s === "B") s = "H";
    else if (s === "Bb" || s === "A#") s = "B";
  }
  return s;
}
function useFlats(key, n) {
  const i = rootIdx(key);
  if (i === null) return false;
  let maj = (i + n + 12) % 12;
  if (/^[A-H](#|b)?m(?!aj)/.test(key)) maj = (maj + 3) % 12;
  return [1, 3, 5, 8, 10].includes(maj);
}
function trChord(ch, n, flats) {
  return ch.split("/").map((part) => {
    const m = part.match(/^([A-H])(#|b|♯|♭)?(.*)$/);
    if (!m) return part;
    return noteName((rootIdx(part) + n + 120) % 12, flats) + m[3];
  }).join("/");
}
function allSongs() {
  const map = /* @__PURE__ */ new Map();
  for (const b of BUILTIN) map.set(b.id, { ...b, builtin: true });
  for (const u of userSongs) map.set(u.id, { ...u, builtin: map.has(u.id) && map.get(u.id).builtin });
  return [...map.values()].map((x) => ({ ...x, parsed: parseCho(x.cho) })).sort((a, b) => a.parsed.title.localeCompare(b.parsed.title, "cs"));
}
let songs = allSongs();
let current = null;
const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};
function flash(t) {
  const f = $("flash");
  f.textContent = t;
  f.classList.add("show");
  clearTimeout(flash.t);
  flash.t = setTimeout(() => f.classList.remove("show"), Math.max(600, String(t).length * 60));
}
function applyTheme() {
  document.documentElement.dataset.mode = st.theme;
  document.documentElement.style.setProperty("--fs", st.fs + "px");
  $("themeBtn").textContent = st.theme === "dark" ? "☀︎ Světlý režim" : "☾ Tmavý režim";
  $("notationBtn").textContent = st.notation === "cz" ? "Značení: H (české)" : "Značení: B (anglické)";
  $("spVal").textContent = st.speed;
  $("modeBtn").textContent = st.mode === "pages" ? "Režim: stránky" : "Režim: posun";
  $("fsVal").textContent = st.fs;
  $("chordsBtn").textContent = st.chords === "first" ? "Akordy: jen poprvé" : "Akordy: všude";
  document.body.classList.toggle("paged", st.mode === "pages" && !!current);
}
function renderList() {
  const q = $("search").value.trim().toLocaleLowerCase("cs");
  const ul = $("songs");
  ul.textContent = "";
  for (const s of songs) {
    const p = s.parsed;
    if (q && !(p.title + " " + p.artist).toLocaleLowerCase("cs").includes(q)) continue;
    const li = el("li");
    const b = el("button", "song-item");
    const left = el("span");
    left.append(el("span", null, p.title));
    if (p.artist) {
      left.append(document.createElement("br"));
      left.append(el("small", null, p.artist));
    }
    b.append(left, el("small", null, p.key ? trChord(p.key, trMap[s.id] || 0, useFlats(p.key, trMap[s.id] || 0)) : ""));
    b.onclick = () => {
      location.hash = "#" + encodeURIComponent(s.id);
    };
    li.append(b);
    ul.append(li);
  }
}
function renderSong() {
  const s = current, p = s.parsed, n = trMap[s.id] || 0, flats = useFlats(p.key, n);
  $("title").textContent = p.title;
  $("trVal").textContent = (n > 0 ? "+" : "") + n;
  const meta = [];
  if (p.artist) meta.push(p.artist);
  if (p.key) meta.push("Tónina: " + trChord(p.key, n, flats));
  if (p.capo) meta.push("Capo " + p.capo);
  $("meta").textContent = meta.join(" · ");
  const sheet = $("sheet");
  sheet.textContent = "";
  const blocks = [];
  let cur = null;
  for (const ln of p.lines) {
    if (ln.type === "gap") {
      if (cur) blocks.push(cur);
      cur = null;
      blocks.push({ gap: true });
      continue;
    }
    if (!cur || cur.chorus !== ln.chorus) {
      if (cur) blocks.push(cur);
      cur = { chorus: ln.chorus, lines: [] };
    }
    cur.lines.push(ln);
  }
  if (cur) blocks.push(cur);
  const lineText = (ln) => ln.type === "line" ? ln.segs.map((x) => x.text).join("").trim() : "";
  const chordSig = (b) => b.lines.filter((l) => l.type === "line" && lineText(l)).map((l) => l.segs.map((x) => x.chord).filter(Boolean).join(" ")).join("|");
  const textSig = (b) => b.lines.map((l) => l.type === "comment" ? "#" + l.text : lineText(l)).join("|");
  const firstOnly = st.chords === "first";
  const seenChords = /* @__PURE__ */ new Set(), seenChorus = /* @__PURE__ */ new Set();
  function renderLine(ln, target, showChords) {
    if (ln.type === "comment") {
      target.append(el("div", "comment", ln.text));
      return;
    }
    const text = lineText(ln), hasChords = ln.segs.some((x) => x.chord);
    if (!hasChords || !showChords && text) {
      target.append(el("div", "line", ln.segs.map((x) => x.text).join("")));
      return;
    }
    const div = el("div", "line chords");
    for (const sg of ln.segs) {
      const words = sg.text.match(/\S*\s*/g).filter(Boolean);
      if (!words.length) words.push("");
      words.forEach((w, i2) => {
        const seg = el("span", "seg");
        seg.append(el("span", "chord", i2 === 0 && sg.chord ? trChord(sg.chord, n, flats) : ""), el("span", "lyr", w));
        div.append(seg);
      });
    }
    target.append(div);
  }
  for (const b of blocks) {
    if (b.gap) {
      sheet.append(el("div", "gap"));
      continue;
    }
    const kind = b.chorus ? "R:" : "S:", cs = chordSig(b), ts = textSig(b);
    if (firstOnly && b.chorus && seenChorus.has(ts)) {
      const box = el("div", "chorus again");
      box.append(el("div", "comment", "Refrén"));
      sheet.append(box);
      continue;
    }
    const showChords = !firstOnly || !cs || !seenChords.has(kind + cs);
    const target = b.chorus ? el("div", "chorus") : sheet;
    if (b.chorus) sheet.append(target);
    for (const ln of b.lines) renderLine(ln, target, showChords);
    if (cs) seenChords.add(kind + cs);
    if (b.chorus) seenChorus.add(ts);
  }
  const i = songs.findIndex((x) => x.id === s.id);
  const prev = songs[i - 1], next = songs[i + 1];
  $("prevBtn").classList.toggle("hidden", !prev);
  $("nextBtn").classList.toggle("hidden", !next);
  if (prev) $("prevName").textContent = prev.parsed.title;
  if (next) $("nextName").textContent = next.parsed.title;
  layoutPages();
}
const GAP = 40;
let page = 0, pages = 1, pageSong = null;
function layoutPages() {
  const sheet = $("sheet");
  document.body.classList.toggle("paged", st.mode === "pages" && !!current);
  if (st.mode !== "pages" || !current) {
    sheet.style.height = "";
    sheet.style.columnCount = "";
    sheet.style.columnGap = "";
    document.documentElement.style.setProperty("--fs", st.fs + "px");
    $("pageNo").textContent = "";
    return;
  }
  if (pageSong !== current.id) {
    page = 0;
    pageSong = current.id;
  }
  window.scrollTo(0, 0);
  const top = sheet.getBoundingClientRect().top;
  const H = Math.max(200, window.innerHeight - top - 30);
  sheet.style.height = H + "px";
  const W = sheet.clientWidth;
  const cols = W >= 900 ? 2 : 1;
  sheet.style.columnCount = cols;
  sheet.style.columnGap = GAP + "px";
  const fits = (fs) => {
    document.documentElement.style.setProperty("--fs", fs + "px");
    return sheet.scrollWidth <= W + 2;
  };
  let best = st.fs;
  if (fits(st.fs)) {
    let lo = st.fs + 1, hi = 64;
    while (lo <= hi) {
      const m = lo + hi >> 1;
      if (fits(m)) {
        best = m;
        lo = m + 1;
      } else hi = m - 1;
    }
  }
  fits(best);
  pages = Math.max(1, Math.round((sheet.scrollWidth + GAP) / (W + GAP)));
  page = Math.min(page, pages - 1);
  showPage();
}
function showPage() {
  const sheet = $("sheet");
  sheet.scrollLeft = page * (sheet.clientWidth + GAP);
  $("pageNo").textContent = pages > 1 ? "strana " + (page + 1) + " / " + pages : "";
}
function turn(d) {
  const np = page + d;
  if (np < 0) return go(-1);
  if (np >= pages) return go(1);
  page = np;
  showPage();
  flash(page + 1 + " / " + pages);
}
$("sheet").addEventListener("click", (e) => {
  if (st.mode !== "pages") return;
  const r = $("sheet").getBoundingClientRect(), x = e.clientX - r.left;
  if (x < r.width / 3) turn(-1);
  else if (x > r.width * 2 / 3) turn(1);
});
let resizeT;
window.addEventListener("resize", () => {
  clearTimeout(resizeT);
  resizeT = setTimeout(layoutPages, 150);
});
function showView() {
  const m = location.hash.match(/^#(.+)$/);
  stopAuto();
  if (m) {
    const id = decodeURIComponent(m[1]);
    current = songs.find((x) => x.id === id);
    if (current) {
      $("listView").classList.add("hidden");
      $("songView").classList.remove("hidden");
      $("songTools").classList.remove("hidden");
      $("backBtn").classList.remove("hidden");
      renderSong();
      window.scrollTo(0, 0);
      keepAwake(true);
      return;
    }
  }
  current = null;
  keepAwake(false);
  layoutPages();
  $("title").textContent = "Zpěvník";
  $("listView").classList.remove("hidden");
  $("songView").classList.add("hidden");
  $("songTools").classList.add("hidden");
  $("backBtn").classList.add("hidden");
  renderList();
}
function go(delta) {
  if (!current) return;
  const i = songs.findIndex((x) => x.id === current.id), t = songs[i + delta];
  if (t) {
    location.hash = "#" + encodeURIComponent(t.id);
    flash(delta > 0 ? "⏭ " + t.parsed.title : "⏮ " + t.parsed.title);
  } else flash(delta > 0 ? "Poslední písnička" : "První písnička");
}
function smoothBy(dy) {
  if ("scrollBehavior" in document.documentElement.style) {
    window.scrollBy({ top: dy, behavior: "smooth" });
    return;
  }
  const y0 = window.pageYOffset;
  let t0 = null;
  const step = (t) => {
    if (t0 === null) t0 = t;
    const k = Math.min(1, (t - t0) / 300);
    window.scrollTo(0, y0 + dy * k * (2 - k));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
const NEXT = ["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"];
const PREV = ["ArrowLeft", "ArrowUp", "PageUp"];
document.addEventListener("keydown", (e) => {
  if (!$("editor").classList.contains("hidden")) {
    if (e.key === "Escape") closeEditor();
    return;
  }
  if (e.target.closest && e.target.closest("input,textarea")) return;
  if (!current) {
    if (NEXT.includes(e.key) && songs[0]) {
      e.preventDefault();
      location.hash = "#" + encodeURIComponent(songs[0].id);
    }
    return;
  }
  if (e.key === "End") {
    e.preventDefault();
    return go(1);
  }
  if (e.key === "Home") {
    e.preventDefault();
    return go(-1);
  }
  if (st.mode === "pages") {
    if (NEXT.includes(e.key)) {
      e.preventDefault();
      turn(1);
    } else if (PREV.includes(e.key)) {
      e.preventDefault();
      turn(-1);
    }
    return;
  }
  const doc = document.documentElement, max = doc.scrollHeight - window.innerHeight;
  if (NEXT.includes(e.key)) {
    e.preventDefault();
    if (window.scrollY >= max - 4) go(1);
    else {
      smoothBy(window.innerHeight * 0.75);
      flash("▼");
    }
  } else if (PREV.includes(e.key)) {
    e.preventDefault();
    if (window.scrollY <= 4) go(-1);
    else {
      smoothBy(-window.innerHeight * 0.75);
      flash("▲");
    }
  }
});
let auto = false, lastT = 0, acc = 0;
function tick(t) {
  if (!auto) return;
  if (lastT) {
    acc += st.speed * (t - lastT) / 1e3;
    const px = Math.floor(acc);
    if (px) {
      window.scrollBy(0, px);
      acc -= px;
    }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      stopAuto();
      return;
    }
  }
  lastT = t;
  requestAnimationFrame(tick);
}
function stopAuto() {
  auto = false;
  lastT = 0;
  acc = 0;
  $("autoBtn").classList.remove("on");
  $("autoBtn").textContent = "▶︎";
}
$("autoBtn").onclick = () => {
  if (auto) return stopAuto();
  auto = true;
  $("autoBtn").classList.add("on");
  $("autoBtn").textContent = "⏸";
  requestAnimationFrame(tick);
};
$("spDown").onclick = () => {
  st.speed = Math.max(5, st.speed - 5);
  saveSettings();
  applyTheme();
};
$("spUp").onclick = () => {
  st.speed = Math.min(150, st.speed + 5);
  saveSettings();
  applyTheme();
};
let lock = null;
async function keepAwake(on) {
  try {
    if (on && "wakeLock" in navigator && !lock) {
      lock = await navigator.wakeLock.request("screen");
      lock.addEventListener("release", () => {
        lock = null;
      });
    }
    if (!on && lock) {
      await lock.release();
      lock = null;
    }
  } catch (e) {
    lock = null;
  }
}
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && current) keepAwake(true);
});
$("backBtn").onclick = () => {
  location.hash = "";
};
$("prevBtn").onclick = () => go(-1);
$("nextBtn").onclick = () => go(1);
$("trDown").onclick = () => {
  trMap[current.id] = (trMap[current.id] || 0) - 1;
  if (trMap[current.id] < -11) trMap[current.id] += 12;
  LS.set("zpevnik.transpose", trMap);
  renderSong();
};
$("trUp").onclick = () => {
  trMap[current.id] = (trMap[current.id] || 0) + 1;
  if (trMap[current.id] > 11) trMap[current.id] -= 12;
  LS.set("zpevnik.transpose", trMap);
  renderSong();
};
$("fsDown").onclick = () => {
  st.fs = Math.max(14, st.fs - 2);
  saveSettings();
  applyTheme();
  layoutPages();
};
$("fsUp").onclick = () => {
  st.fs = Math.min(56, st.fs + 2);
  saveSettings();
  applyTheme();
  layoutPages();
};
$("chordsBtn").onclick = () => {
  st.chords = st.chords === "first" ? "all" : "first";
  saveSettings();
  applyTheme();
  if (current) renderSong();
};
$("modeBtn").onclick = () => {
  stopAuto();
  st.mode = st.mode === "pages" ? "scroll" : "pages";
  saveSettings();
  applyTheme();
  layoutPages();
};
$("themeBtn").onclick = () => {
  st.theme = st.theme === "dark" ? "light" : "dark";
  saveSettings();
  applyTheme();
};
$("notationBtn").onclick = () => {
  st.notation = st.notation === "cz" ? "intl" : "cz";
  saveSettings();
  applyTheme();
  renderList();
};
$("search").oninput = renderList;
let editingId = null;
const TEMPLATE = "{title: Název písničky}\n{artist: Kapela}\n{key: G}\n\n[G]První sloka, akordy [C]přímo v textu,\n[D7]tak jak se [G]hrají.\n\n{soc}\n[C]Refrén [G]tady,\n[D7]a ještě [G]jednou.\n{eoc}\n";
function openEditor(song) {
  editingId = song ? song.id : null;
  $("edTitle").textContent = song ? "Upravit: " + song.parsed.title : "Nová písnička";
  $("cho").value = song ? song.cho : TEMPLATE;
  $("edWarn").classList.add("hidden");
  $("edWarn").textContent = "";
  $("deleteBtn").classList.toggle("hidden", !song || song.builtin && !userSongs.some((u) => u.id === song.id));
  $("deleteBtn").textContent = song && song.builtin ? "Vrátit původní" : "Smazat";
  delete $("deleteBtn").dataset.sure;
  $("editor").classList.remove("hidden");
  $("editor").scrollTop = 0;
}
function closeEditor() {
  $("cho").blur();
  $("editor").classList.add("hidden");
}
$("newBtn").onclick = () => openEditor(null);
$("editBtn").onclick = () => {
  stopAuto();
  openEditor(current);
};
$("cancelBtn").onclick = () => closeEditor();
$("saveBtn").onclick = () => {
  const cho = $("cho").value;
  const id = saveUserSong(cho, editingId);
  songs = allSongs();
  closeEditor();
  location.hash = "#" + encodeURIComponent(id);
  showView();
};
$("deleteBtn").onclick = () => {
  if (!editingId) return;
  const b = $("deleteBtn");
  if (!b.dataset.sure) {
    b.dataset.sure = "1";
    b.textContent = "Opravdu? Klepni znovu";
    return;
  }
  userSongs = userSongs.filter((u) => u.id !== editingId);
  LS.set("zpevnik.userSongs", userSongs);
  songs = allSongs();
  closeEditor();
  location.hash = songs.some((s) => s.id === editingId) ? "#" + encodeURIComponent(editingId) : "";
  showView();
};
$("exportBtn").onclick = () => {
  const blob = new Blob([JSON.stringify(userSongs, null, 2)], { type: "application/json" });
  try {
    const a = el("a");
    a.href = URL.createObjectURL(blob);
    a.download = "zpevnik-zaloha.json";
    document.body.append(a);
    a.click();
    a.remove();
  } catch (e) {
  }
  try {
    navigator.clipboard.writeText(JSON.stringify(userSongs, null, 2)).then(() => flash("Záloha zkopírována do schránky"), () => {
    });
  } catch (e) {
  }
};
$("importBtn").onclick = () => $("importFile").click();
let pdfjsLib = null;
function loadScript(src) {
  return new Promise((ok, fail) => {
    const x = document.createElement("script");
    x.src = src;
    x.onload = ok;
    x.onerror = () => fail(new Error("nejde načíst " + src));
    document.head.appendChild(x);
  });
}
async function loadPdfjs() {
  if (pdfjsLib) return pdfjsLib;
  for (const dir of ["vendor/", "https://cdn.jsdelivr.net/npm/pdfjs-dist@2.16.105/legacy/build/"]) {
    try {
      await loadScript(dir + "pdf.min.js");
      const lib = window.pdfjsLib || window["pdfjs-dist/build/pdf"];
      if (!lib) continue;
      lib.GlobalWorkerOptions.workerSrc = new URL(dir + "pdf.worker.min.js", location.href).href;
      return pdfjsLib = lib;
    } catch (e) {
    }
  }
  throw new Error("pdf.js se nepodařilo načíst");
}
function readFile(file, how) {
  return new Promise((ok, fail) => {
    const r = new FileReader();
    r.onload = () => ok(r.result);
    r.onerror = () => fail(r.error);
    r[how](file);
  });
}
async function importPdf(file) {
  const lib = await loadPdfjs();
  return PdfImport.pdfToChordPro(lib, new Uint8Array(await readFile(file, "readAsArrayBuffer")));
}
function saveUserSong(cho, id) {
  id = id || (parseCho(cho).title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "pisnicka") + "-" + Date.now().toString(36);
  userSongs = userSongs.filter((u) => u.id !== id).concat({ id, cho });
  LS.set("zpevnik.userSongs", userSongs);
  return id;
}
$("importFile").onchange = async (e) => {
  const files = [...e.target.files];
  e.target.value = "";
  let added = 0, failed = [];
  if (files.length === 1 && /\.pdf$/i.test(files[0].name)) {
    flash("Čtu PDF…");
    try {
      const r = await importPdf(files[0]);
      if (!r.cho) {
        flash(r.warnings[0] || "PDF se nepodařilo přečíst");
        return;
      }
      openEditor(null);
      $("edTitle").textContent = "Import z PDF – zkontroluj a ulož";
      $("cho").value = r.cho;
      const w = ["Zkontroluj hlavně název, interpreta, tóninu a umístění akordů."].concat(r.warnings);
      $("edWarn").textContent = w.join(" ");
      $("edWarn").classList.remove("hidden");
    } catch (err) {
      flash("Import PDF selhal: " + err.message);
    }
    return;
  }
  for (const f of files) {
    try {
      const txt = /\.pdf$/i.test(f.name) ? null : await readFile(f, "readAsText");
      if (/\.pdf$/i.test(f.name)) {
        const r = await importPdf(f);
        if (r.cho) {
          saveUserSong(r.cho);
          added++;
        } else failed.push(f.name);
      } else if (/\.json$/i.test(f.name)) {
        for (const s of JSON.parse(txt)) if (s && s.id && s.cho) {
          saveUserSong(s.cho, s.id);
          added++;
        }
      } else {
        saveUserSong(txt, f.name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-"));
        added++;
      }
    } catch (err) {
      failed.push(f.name);
    }
  }
  songs = allSongs();
  renderList();
  flash("Nahráno: " + added + (failed.length ? ", nešlo: " + failed.length : ""));
};
applyTheme();
window.addEventListener("hashchange", showView);
showView();
if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("sw.js").catch(() => {
  });
}

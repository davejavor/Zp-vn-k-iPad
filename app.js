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
const st = Object.assign({ fs: 24, notation: "cz", theme: "light", speed: 30, mode: "pages", chords: "all", sort: "title", tab: "all" }, LS.get("zpevnik.settings", {}));
const trMap = LS.get("zpevnik.transpose", {});
let userSongs = LS.get("zpevnik.userSongs", []);
let meta = LS.get("zpevnik.meta", {});
let order = LS.get("zpevnik.order", []);
let hidden = LS.get("zpevnik.hidden", []);
const saveMeta = () => {
  LS.set("zpevnik.meta", meta);
  LS.set("zpevnik.order", order);
  LS.set("zpevnik.hidden", hidden);
};
const metaOf = (id) => meta[id] || {};
function setMeta(id, change) {
  meta[id] = Object.assign({}, meta[id], change);
}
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
  for (const b of BUILTIN) if (!hidden.includes(b.id) || userSongs.some((u) => u.id === b.id)) map.set(b.id, { ...b, builtin: true });
  for (const u of userSongs) map.set(u.id, { ...u, builtin: map.has(u.id) && map.get(u.id).builtin });
  return [...map.values()].map((x) => ({ ...x, parsed: parseCho(x.cho) })).sort((a, b) => a.parsed.title.localeCompare(b.parsed.title, "cs"));
}
let songs = allSongs();
let current = null;
let navIds = [];
/* playlisty: [{id, name, items:[songId], played:[songId]}]; ctx = playlist, ze kterého se právě hraje */
let sets = LS.get("zpevnik.sets", []);
let ctx = null;
const saveSets = () => LS.set("zpevnik.sets", sets);
const setById = (id) => sets.find((x) => x.id === id);
function openFromSet(set, id) {
  ctx = set.id;
  navIds = set.items.slice();
  location.hash = "#" + encodeURIComponent(id);
}
let listMode = "";
let picked = [];
const byTitle = (a, b) => a.parsed.title.localeCompare(b.parsed.title, "cs");
function addedAt(id) {
  if (metaOf(id).added) return metaOf(id).added;
  const m = id.match(/-([0-9a-z]{8})$/), t = m ? parseInt(m[1], 36) : 0;
  return t > 16e11 && t < 4e12 ? t : 0;
}
function inTab(s, tab) {
  const m = metaOf(s.id);
  return tab === "arch" ? !!m.arch : !m.arch && (tab !== "fav" || !!m.fav);
}
function sorted(list) {
  const pos = {};
  order.forEach((id, i) => {
    pos[id] = i;
  });
  const at = (s) => s.id in pos ? pos[s.id] : 1e9;
  const cmp = {
    title: byTitle,
    artist: (a, b) => (a.parsed.artist ? 0 : 1) - (b.parsed.artist ? 0 : 1) || a.parsed.artist.localeCompare(b.parsed.artist, "cs") || byTitle(a, b),
    played: (a, b) => (metaOf(b.id).played || 0) - (metaOf(a.id).played || 0) || byTitle(a, b),
    added: (a, b) => addedAt(b.id) - addedAt(a.id) || byTitle(a, b),
    custom: (a, b) => at(a) - at(b) || byTitle(a, b)
  }[st.sort] || byTitle;
  return list.slice().sort(cmp);
}
const tabSongs = () => sorted(songs.filter((s) => inTab(s, st.tab)));
function navSongs() {
  const pl = ctx && setById(ctx);
  if (pl) navIds = pl.items.slice();
  let l = navIds.map((id) => songs.find((s) => s.id === id)).filter(Boolean);
  if (current && !l.some((s) => s.id === current.id)) {
    ctx = null;
    l = tabSongs();
    if (!l.some((s) => s.id === current.id)) l = sorted(songs);
    navIds = l.map((s) => s.id);
  }
  return l;
}
function applyOrder(visible) {
  const known = songs.map((s) => s.id), full = order.filter((id) => known.includes(id));
  sorted(songs).forEach((s) => {
    if (!full.includes(s.id)) full.push(s.id);
  });
  let k = 0;
  order = full.map((id) => visible.includes(id) ? visible[k++] : id);
  saveMeta();
}
const snapshot = () => JSON.stringify({ userSongs, meta, order, hidden, trMap, sets });
function restore(json) {
  const o = JSON.parse(json);
  userSongs = o.userSongs;
  meta = o.meta;
  order = o.order;
  hidden = o.hidden;
  if (o.sets) {
    sets = o.sets;
    saveSets();
  }
  Object.keys(trMap).forEach((k) => {
    delete trMap[k];
  });
  Object.assign(trMap, o.trMap);
  LS.set("zpevnik.userSongs", userSongs);
  LS.set("zpevnik.transpose", trMap);
  saveMeta();
  songs = allSongs();
  renderList();
}
function removeSongs(ids) {
  sets.forEach((x) => {
    x.items = x.items.filter((id) => !ids.includes(id));
    x.played = x.played.filter((id) => !ids.includes(id));
  });
  saveSets();
  userSongs = userSongs.filter((u) => !ids.includes(u.id));
  order = order.filter((id) => !ids.includes(id));
  ids.forEach((id) => {
    delete meta[id];
    delete trMap[id];
    if (BUILTIN.some((b) => b.id === id) && !hidden.includes(id)) hidden.push(id);
  });
  LS.set("zpevnik.userSongs", userSongs);
  LS.set("zpevnik.transpose", trMap);
  saveMeta();
  songs = allSongs();
}
function offerUndo(text, before) {
  $("flash").classList.remove("show");
  $("undoText").textContent = text;
  $("undo").classList.remove("hidden");
  $("undoBtn").onclick = () => {
    $("undo").classList.add("hidden");
    restore(before);
  };
  clearTimeout(offerUndo.t);
  offerUndo.t = setTimeout(() => $("undo").classList.add("hidden"), 1e4);
}
const countWord = (n) => n + (n === 1 ? " písnička" : n > 1 && n < 5 ? " písničky" : " písniček");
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
  const q = listMode === "order" ? "" : $("search").value.trim().toLocaleLowerCase("cs");
  const base = tabSongs();
  const list = base.filter((s) => !q || (s.parsed.title + " " + s.parsed.artist).toLocaleLowerCase("cs").includes(q));
  navIds = base.map((s) => s.id);
  if (listMode === "select") picked = picked.filter((id) => list.some((s) => s.id === id));
  [["tabAll", "all", "Všechny"], ["tabFav", "fav", "★ Oblíbené"], ["tabArch", "arch", "Archiv"]].forEach(([id, tab, label]) => {
    $(id).textContent = label + " (" + songs.filter((s) => inTab(s, tab)).length + ")";
    $(id).classList.toggle("on", st.tab === tab);
    $(id).setAttribute("aria-pressed", st.tab === tab);
    $(id).disabled = listMode !== "";
  });
  $("sortSel").value = st.sort;
  $("sortSel").disabled = listMode !== "";
  $("orderBtn").classList.toggle("hidden", st.sort !== "custom" || listMode === "select" || base.length < 2 && listMode === "");
  $("orderBtn").textContent = listMode === "order" ? "Hotovo" : "Upravit pořadí";
  $("orderBtn").classList.toggle("on", listMode === "order");
  $("selBtn").classList.toggle("hidden", listMode !== "" || !base.length);
  $("search").classList.toggle("hidden", listMode === "order");
  $("listActions").classList.toggle("hidden", listMode !== "");
  $("samplesBtn").classList.toggle("hidden", !BUILTIN.some((x) => !songs.some((s) => s.id === x.id)));
  $("empty").classList.toggle("hidden", !!list.length);
  $("empty").textContent = q ? "Nic jsem nenašel." + (st.tab !== "arch" && songs.some((s) => inTab(s, "arch") && (s.parsed.title + " " + s.parsed.artist).toLocaleLowerCase("cs").includes(q)) ? " Zkus Archiv, tam něco je." : "") : st.tab === "fav" ? "Zatím žádné oblíbené. Klepni u písničky na hvězdičku ☆." : st.tab === "arch" ? "Archiv je prázdný. Písničky do něj přesuneš přes „Vybrat“." : "Zatím tu nic není. Přidej první písničku.";
  const ul = $("songs");
  ul.textContent = "";
  list.forEach((s, i) => {
    const p = s.parsed, li = el("li"), b = el("button", "song-item");
    li.dataset.id = s.id;
    const left = el("span", "names");
    left.append(el("span", null, p.title));
    if (p.artist) {
      left.append(document.createElement("br"));
      left.append(el("small", null, p.artist));
    }
    if (listMode === "order") {
      const row = el("div", "song-item"), up = el("button", "mv", "▲"), down = el("button", "mv", "▼"), grip = el("span", "grip", "≡");
      up.setAttribute("aria-label", "Posunout nahoru: " + p.title);
      down.setAttribute("aria-label", "Posunout dolů: " + p.title);
      up.disabled = i === 0;
      down.disabled = i === list.length - 1;
      up.onclick = () => moveSong(s.id, -1);
      down.onclick = () => moveSong(s.id, 1);
      grip.setAttribute("aria-hidden", "true");
      grip.addEventListener("pointerdown", (e) => startDrag(e, li));
      row.append(grip, left);
      li.append(row, up, down);
      ul.append(li);
      return;
    }
    if (listMode === "select") {
      const on = picked.includes(s.id);
      b.classList.toggle("picked", on);
      b.setAttribute("aria-pressed", on);
      b.append(el("span", "check", on ? "✓" : ""), left);
      b.onclick = () => {
        picked = picked.includes(s.id) ? picked.filter((x) => x !== s.id) : picked.concat(s.id);
        const y = window.pageYOffset;
        renderList();
        window.scrollTo(0, y);
        focusRow(s.id, ".song-item");
      };
      li.append(b);
      ul.append(li);
      return;
    }
    b.append(left, el("small", null, p.key ? trChord(p.key, trMap[s.id] || 0, useFlats(p.key, trMap[s.id] || 0)) : ""));
    b.onclick = () => {
      listY = window.pageYOffset;
      ctx = null;
      location.hash = "#" + encodeURIComponent(s.id);
    };
    const star = el("button", "star");
    paintStar(star, s);
    star.onclick = () => {
      toggleFav(s.id);
      const y = window.pageYOffset;
      renderList();
      window.scrollTo(0, y);
      focusRow(s.id, ".star");
    };
    li.append(b, star);
    ul.append(li);
  });
  renderSelBar(list);
  renderSets();
}
let listY = 0;
function renderSets() {
  $("setsBox").classList.toggle("hidden", listMode !== "");
  const box = $("sets");
  box.textContent = "";
  sets.forEach((set) => {
    const b = el("button", null, "▶ " + set.name + " (" + set.items.length + ")");
    b.onclick = () => {
      listY = window.pageYOffset;
      location.hash = "#set:" + encodeURIComponent(set.id);
    };
    box.append(b);
  });
  const nb = el("button", null, "+ Nový playlist");
  nb.onclick = () => openPlDlg("new");
  box.append(nb);
}
function renderSet(set) {
  $("title").textContent = set.name;
  const ul = $("setSongs");
  ul.textContent = "";
  const list = set.items.map((id) => songs.find((s) => s.id === id)).filter(Boolean);
  $("setEmpty").classList.toggle("hidden", list.length > 0);
  list.forEach((s, i) => {
    const li = el("li", set.played.includes(s.id) ? "played" : null), b = el("button", "song-item");
    const left = el("span", "names");
    left.append(el("span", null, i + 1 + ". " + s.parsed.title));
    if (s.parsed.artist) {
      left.append(document.createElement("br"));
      left.append(el("small", null, s.parsed.artist));
    }
    b.append(left);
    b.onclick = () => openFromSet(set, s.id);
    const mv = (d) => {
      const j = i + d;
      if (j < 0 || j >= list.length) return;
      const it = set.items, a = it.indexOf(s.id), c = it.indexOf(list[j].id), t = it[a];
      it[a] = it[c];
      it[c] = t;
      saveSets();
      renderSet(set);
    };
    const up = el("button", "mv", "▲"), dn = el("button", "mv", "▼"), rm = el("button", "mv danger", "✕");
    up.setAttribute("aria-label", "Posunout nahoru: " + s.parsed.title);
    dn.setAttribute("aria-label", "Posunout dolů: " + s.parsed.title);
    rm.setAttribute("aria-label", "Odebrat z playlistu: " + s.parsed.title);
    up.disabled = i === 0;
    dn.disabled = i === list.length - 1;
    up.onclick = () => mv(-1);
    dn.onclick = () => mv(1);
    rm.onclick = () => {
      set.items = set.items.filter((x) => x !== s.id);
      set.played = set.played.filter((x) => x !== s.id);
      saveSets();
      renderSet(set);
    };
    li.append(b, up, dn, rm);
    ul.append(li);
  });
  $("setReset").classList.toggle("hidden", !set.played.length);
  $("setReset").onclick = () => {
    set.played = [];
    saveSets();
    renderSet(set);
    flash("Vynulováno");
  };
  $("setRename").onclick = () => openPlDlg("rename", set);
  const del = $("setDelete");
  delete del.dataset.sure;
  del.textContent = "Smazat playlist";
  del.onclick = () => {
    if (!del.dataset.sure) {
      del.dataset.sure = "1";
      del.textContent = "Opravdu? Klepni znovu";
      return;
    }
    sets = sets.filter((x) => x !== set);
    if (ctx === set.id) ctx = null;
    saveSets();
    location.hash = "";
  };
}
function focusRow(id, sel) {
  const li = Array.from($("songs").children).find((x) => x.dataset.id === id), t = li && li.querySelector(sel);
  if (t) t.focus({ preventScroll: true });
}
function paintStar(btn, s) {
  const f = !!metaOf(s.id).fav;
  btn.textContent = f ? "★" : "☆";
  btn.classList.toggle("fav", f);
  btn.setAttribute("aria-pressed", f);
  btn.setAttribute("aria-label", (f ? "Odebrat z oblíbených: " : "Přidat do oblíbených: ") + s.parsed.title);
}
function toggleFav(id) {
  setMeta(id, { fav: !metaOf(id).fav });
  saveMeta();
}
function setListMode(m) {
  $("flash").classList.remove("show");
  listMode = m;
  picked = [];
  delete $("selDelete").dataset.sure;
  renderList();
}
function renderSelBar(list) {
  $("selBar").classList.toggle("hidden", listMode !== "select" || !!current);
  if (listMode !== "select") return;
  const n = picked.length, all = n > 0 && n === list.length;
  $("selCount").textContent = n ? "Vybráno: " + n : "Klepni na písničky";
  $("selAll").textContent = all ? "Zrušit výběr" : "Vybrat vše";
  $("selAll").onclick = () => {
    picked = all ? [] : list.map((s) => s.id);
    renderList();
  };
  $("selFav").textContent = n && picked.every((id) => metaOf(id).fav) ? "☆ Odebrat z oblíbených" : "★ Do oblíbených";
  $("selArch").textContent = st.tab === "arch" ? "Vrátit z archivu" : "Archivovat";
  delete $("selDelete").dataset.sure;
  $("selDelete").textContent = "Smazat";
  ["selFav", "selArch", "selDelete"].forEach((id) => {
    $(id).disabled = !n;
  });
}
$("selBtn").onclick = () => setListMode("select");
$("selDone").onclick = () => setListMode("");
$("selFav").onclick = () => {
  const before = snapshot(), off = picked.every((id) => metaOf(id).fav), n = picked.length;
  picked.forEach((id) => setMeta(id, { fav: !off }));
  saveMeta();
  setListMode("");
  offerUndo((off ? "Odebráno z oblíbených: " : "Přidáno do oblíbených: ") + countWord(n), before);
};
$("selArch").onclick = () => {
  const before = snapshot(), back = st.tab === "arch", n = picked.length;
  picked.forEach((id) => setMeta(id, { arch: !back }));
  saveMeta();
  setListMode("");
  offerUndo((back ? "Vráceno z archivu: " : "V archivu: ") + countWord(n), before);
};
$("selDelete").onclick = () => {
  const b = $("selDelete"), n = picked.length;
  if (!b.dataset.sure) {
    b.dataset.sure = "1";
    b.textContent = "Opravdu smazat " + n + "?";
    return;
  }
  const before = snapshot();
  removeSongs(picked);
  setListMode("");
  offerUndo("Smazáno: " + countWord(n), before);
};
const rowIds = () => Array.from($("songs").children).map((li) => li.dataset.id);
function moveSong(id, d) {
  const ids = rowIds(), i = ids.indexOf(id), y = window.pageYOffset;
  if (i + d < 0 || i + d >= ids.length) return;
  ids.splice(i, 1);
  ids.splice(i + d, 0, id);
  applyOrder(ids);
  renderList();
  window.scrollTo(0, y);
  const li = $("songs").children[i + d], btns = li.querySelectorAll(".mv"), t = btns[d < 0 ? 0 : 1];
  (t.disabled ? btns[d < 0 ? 1 : 0] : t).focus({ preventScroll: true });
  li.classList.add("moved");
}
function startDrag(e, li) {
  if (e.button) return;
  e.preventDefault();
  const ul = $("songs"), pid = e.pointerId;
  let y = e.clientY, live = true;
  li.classList.add("drag");
  const place = () => {
    let o;
    while ((o = li.nextElementSibling) && y > o.getBoundingClientRect().top + o.offsetHeight / 2) ul.insertBefore(o, li);
    while ((o = li.previousElementSibling) && y < o.getBoundingClientRect().top + o.offsetHeight / 2) ul.insertBefore(o, li.nextSibling);
  };
  const top = document.querySelector("header").offsetHeight + 40;
  const loop = () => {
    if (!live) return;
    if (y < top) window.scrollBy(0, -8);
    else if (y > window.innerHeight - 60) window.scrollBy(0, 8);
    place();
    requestAnimationFrame(loop);
  };
  const move = (ev) => {
    if (ev.pointerId === pid) y = ev.clientY;
  };
  const end = (ev) => {
    if (ev.pointerId !== pid) return;
    live = false;
    place();
    ["pointermove", "pointerup", "pointercancel"].forEach((t) => window.removeEventListener(t, t === "pointermove" ? move : end));
    const sy = window.pageYOffset;
    applyOrder(rowIds());
    renderList();
    window.scrollTo(0, sy);
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", end);
  window.addEventListener("pointercancel", end);
  requestAnimationFrame(loop);
}
$("orderBtn").onclick = () => setListMode(listMode === "order" ? "" : "order");
$("sortSel").onchange = () => {
  const ids = tabSongs().map((s) => s.id);
  if ($("sortSel").value === "custom" && !order.length) {
    order = sorted(songs).map((s) => s.id);
    applyOrder(ids);
  }
  st.sort = $("sortSel").value;
  saveSettings();
  renderList();
};
[["tabAll", "all"], ["tabFav", "fav"], ["tabArch", "arch"]].forEach(([id, tab]) => {
  $(id).onclick = () => {
    st.tab = tab;
    saveSettings();
    renderList();
    window.scrollTo(0, 0);
  };
});
$("samplesBtn").onclick = () => {
  hidden = [];
  saveMeta();
  songs = allSongs();
  renderList();
};
$("favBtn").onclick = () => {
  toggleFav(current.id);
  paintStar($("favBtn"), current);
  flash(metaOf(current.id).fav ? "★ V oblíbených" : "Odebráno z oblíbených");
};
function renderSong() {
  const s = current, p = s.parsed, n = trMap[s.id] || 0, flats = useFlats(p.key, n);
  $("title").textContent = p.title;
  paintStar($("favBtn"), s);
  $("trVal").textContent = (n > 0 ? "+" : "") + n;
  const info = [];
  if (p.artist) info.push(p.artist);
  if (p.key) info.push("Tónina: " + trChord(p.key, n, flats));
  if (p.capo) info.push("Capo " + p.capo);
  $("meta").textContent = info.join(" · ");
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
        const c = el("span", "chord", i2 === 0 && sg.chord ? trChord(sg.chord, n, flats) : "");
        if (i2 === 0 && sg.chord) c.dataset.c = sg.chord;
        seg.append(c, el("span", "lyr", w));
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
  const nav = navSongs(), i = nav.findIndex((x) => x.id === s.id);
  const prev = nav[i - 1], next = nav[i + 1];
  const pl = ctx && setById(ctx);
  if (pl && i >= 0) $("meta").textContent += (info.length ? " · " : "") + "▶ " + pl.name + " " + (i + 1) + "/" + nav.length;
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
  const ch = e.target.closest && e.target.closest(".chord");
  if (ch && ch.dataset.c) {
    e.stopPropagation();
    showChords([ch.dataset.c]);
    return;
  }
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
  $("setView").classList.add("hidden");
  const sm = location.hash.match(/^#set:(.+)$/), set = sm && setById(decodeURIComponent(sm[1]));
  if (set) {
    current = null;
    ctx = set.id;
    listMode = "";
    $("selBar").classList.add("hidden");
    $("undo").classList.add("hidden");
    keepAwake(false);
    layoutPages();
    $("listView").classList.add("hidden");
    $("songView").classList.add("hidden");
    $("setView").classList.remove("hidden");
    $("songTools").classList.add("hidden");
    $("backBtn").classList.remove("hidden");
    renderSet(set);
    window.scrollTo(0, 0);
    return;
  }
  if (m && !sm) {
    const id = decodeURIComponent(m[1]);
    current = songs.find((x) => x.id === id);
    if (current) {
      listMode = "";
      $("selBar").classList.add("hidden");
      $("undo").classList.add("hidden");
      setMeta(id, { played: Date.now() });
      saveMeta();
      const pl = ctx && setById(ctx);
      if (pl && pl.items.includes(id) && !pl.played.includes(id)) {
        pl.played.push(id);
        saveSets();
      }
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
  ctx = null;
  keepAwake(false);
  layoutPages();
  $("title").textContent = "Zpěvník";
  $("listView").classList.remove("hidden");
  $("songView").classList.add("hidden");
  $("songTools").classList.add("hidden");
  $("backBtn").classList.add("hidden");
  renderList();
  window.scrollTo(0, listY);
}
function go(delta) {
  if (!current) return;
  const nav = navSongs(), i = nav.findIndex((x) => x.id === current.id), t = nav[i + delta];
  if (t) {
    location.hash = "#" + encodeURIComponent(t.id);
    flash(delta > 0 ? "⏭ " + t.parsed.title : "⏮ " + t.parsed.title);
  } else flash(delta > 0 ? ctx ? "Konec playlistu" : "Poslední písnička" : "První písnička");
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
  if (!$("chordDlg").classList.contains("hidden")) {
    if (e.key === "Escape" || NEXT.includes(e.key) && !(e.target.closest && e.target.closest("button")) || PREV.includes(e.key)) {
      e.preventDefault();
      closeChords();
    }
    return;
  }
  if ($("syncDlg") && !$("syncDlg").classList.contains("hidden")) {
    if (e.key === "Escape") $("syncDlg").classList.add("hidden");
    return;
  }
  if (!$("plDlg").classList.contains("hidden")) {
    if (e.key === "Escape") closePlDlg();
    return;
  }
  if (e.target.closest && e.target.closest("input,textarea,select")) return;
  if (!current) {
    if (listMode === "select" && e.key === "Escape") return setListMode("");
    if (listMode || (e.key === "Enter" || e.key === " ") && e.target.closest && e.target.closest("button")) return;
    const pl = location.hash.indexOf("#set:") === 0 && ctx && setById(ctx);
    if (pl) {
      if (NEXT.includes(e.key) && pl.items.length) {
        e.preventDefault();
        openFromSet(pl, pl.items.find((id) => !pl.played.includes(id)) || pl.items[0]);
      }
      return;
    }
    if (NEXT.includes(e.key) && navIds[0]) {
      e.preventDefault();
      location.hash = "#" + encodeURIComponent(navIds[0]);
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
  location.hash = current && ctx && setById(ctx) ? "#set:" + encodeURIComponent(ctx) : "";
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
function showChords(list) {
  const n = current ? trMap[current.id] || 0 : 0, flats = current ? useFlats(current.parsed.key, n) : false;
  const grid = $("chordGrid"), seen = [];
  grid.textContent = "";
  list.forEach((c) => {
    const name = trChord(c, n, flats);
    if (seen.includes(name)) return;
    seen.push(name);
    const d = el("div");
    d.innerHTML = ChordTools.diagramSVG(c, n, name);
    grid.append(d);
  });
  stopAuto();
  $("chordDlg").classList.remove("hidden");
  $("chordClose").focus({ preventScroll: true });
}
function closeChords() {
  $("chordDlg").classList.add("hidden");
}
$("chordClose").onclick = closeChords;
$("chordDlg").addEventListener("click", (e) => {
  if (e.target === $("chordDlg")) closeChords();
});
$("chordsAllBtn").onclick = () => {
  if (!current) return;
  const all = [];
  current.parsed.lines.forEach((ln) => {
    if (ln.type === "line") ln.segs.forEach((sg) => {
      if (sg.chord && /^[A-H]/.test(sg.chord)) all.push(sg.chord);
    });
  });
  if (!all.length) return flash("Písnička nemá akordy");
  showChords(all);
};
let plMode = "add", plSet = null;
function openPlDlg(mode, set) {
  plMode = mode;
  plSet = set || null;
  const list = $("plList");
  list.textContent = "";
  $("plName").value = "";
  if (mode === "add") {
    $("plTitle").textContent = "Přidat „" + current.parsed.title + "“ do playlistu";
    sets.forEach((x) => {
      const has = x.items.includes(current.id), b = el("button", has ? "on" : null, (has ? "✓ " : "+ ") + x.name);
      b.onclick = () => {
        x.items = x.items.includes(current.id) ? x.items.filter((id) => id !== current.id) : x.items.concat(current.id);
        saveSets();
        openPlDlg("add");
      };
      list.append(b);
    });
    $("plName").placeholder = "Název nového playlistu";
    $("plOk").textContent = "Vytvořit a přidat";
  } else if (mode === "new") {
    $("plTitle").textContent = "Nový playlist";
    $("plName").placeholder = "Např. Ohníček u Jirky";
    $("plOk").textContent = "Vytvořit";
  } else {
    $("plTitle").textContent = "Přejmenovat playlist";
    $("plName").value = set.name;
    $("plOk").textContent = "Uložit";
  }
  $("plDlg").classList.remove("hidden");
}
function closePlDlg() {
  $("plName").blur();
  $("plDlg").classList.add("hidden");
  if (current) renderSong();
  else if (location.hash.indexOf("#set:") !== 0) renderList();
}
$("plOk").onclick = () => {
  const name = $("plName").value.trim();
  if (!name) return $("plName").focus();
  if (plMode === "rename") {
    plSet.name = name;
    saveSets();
    closePlDlg();
    renderSet(plSet);
    return;
  }
  const set = { id: "pl-" + Date.now().toString(36), name, items: plMode === "add" && current ? [current.id] : [], played: [] };
  sets.push(set);
  saveSets();
  if (plMode === "add") {
    flash("Přidáno do: " + name);
    openPlDlg("add");
  } else closePlDlg();
};
$("plName").addEventListener("keydown", (e) => {
  if (e.key === "Enter") $("plOk").onclick();
});
$("plCancel").onclick = closePlDlg;
$("addPlBtn").onclick = () => {
  if (!current) return;
  stopAuto();
  openPlDlg("add");
};
let editingId = null;
const TEMPLATE = "{title: Název písničky}\n{artist: Kapela}\n{key: G}\n\n[G]První sloka, akordy [C]přímo v textu,\n[D7]tak jak se [G]hrají.\n\n{soc}\n[C]Refrén [G]tady,\n[D7]a ještě [G]jednou.\n{eoc}\n";
function openEditor(song) {
  editingId = song ? song.id : null;
  $("edTitle").textContent = song ? "Upravit: " + song.parsed.title : "Nová písnička";
  $("cho").value = song ? song.cho : TEMPLATE;
  $("edWarn").classList.add("hidden");
  $("edWarn").textContent = "";
  $("deleteBtn").classList.toggle("hidden", !song);
  const edited = song && song.builtin && userSongs.some((u) => u.id === song.id);
  $("deleteBtn").textContent = edited ? "Vrátit původní" : "Smazat";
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
  const before = snapshot(), id = editingId;
  const revert = BUILTIN.some((x) => x.id === id) && userSongs.some((u) => u.id === id);
  if (revert) {
    userSongs = userSongs.filter((u) => u.id !== id);
    LS.set("zpevnik.userSongs", userSongs);
    songs = allSongs();
  } else removeSongs([id]);
  closeEditor();
  location.hash = revert ? "#" + encodeURIComponent(id) : "";
  showView();
  if (!revert) offerUndo("Smazáno: 1 písnička", before);
};
$("exportBtn").onclick = () => {
  const data = JSON.stringify({ version: 3, songs: userSongs, meta, order, hidden, transpose: trMap, sets }, null, 2);
  const blob = new Blob([data], { type: "application/json" });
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
    navigator.clipboard.writeText(data).then(() => flash("Záloha zkopírována do schránky"), () => {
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
  if (!metaOf(id).added) {
    setMeta(id, { added: addedAt(id) || Date.now() });
    saveMeta();
  }
  return id;
}
function songIdFor(cho) {
  const p = parseCho(cho);
  const slug = (p.title + " " + p.artist).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return "imp-" + (slug || Date.now().toString(36));
}
function importChordProText(txt) {
  let n = 0;
  ChordTools.chordProToSongs(txt).forEach((cho) => {
    saveUserSong(cho, songIdFor(cho));
    n++;
  });
  return n;
}
$("importFile").onchange = async (e) => {
  let files = [...e.target.files];
  e.target.value = "";
  let added = 0, failed = [];
  const expanded = [];
  for (const f of files) {
    if (/\.zip$/i.test(f.name)) {
      try {
        for (const z of await ChordTools.unzip(await readFile(f, "readAsArrayBuffer"))) expanded.push(new File([z.data], z.name.split("/").pop()));
      } catch (err) {
        failed.push(f.name);
        flash("ZIP se nepodařilo rozbalit: " + err.message);
      }
    } else expanded.push(f);
  }
  files = expanded.filter((f) => !/^\./.test(f.name));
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
        const d = JSON.parse(txt);
        for (const s of Array.isArray(d) ? d : d.songs || []) if (s && s.id && s.cho) {
          saveUserSong(s.cho, s.id);
          added++;
        }
        if (!Array.isArray(d)) {
          Object.keys(d.meta || {}).forEach((id) => setMeta(id, d.meta[id]));
          if (d.order && d.order.length) order = d.order.concat(order.filter((id) => !d.order.includes(id)));
          if (d.hidden) hidden = d.hidden.filter((id) => typeof id === "string");
          Object.assign(trMap, d.transpose || {});
          if (d.sets && d.sets.length) {
            const have = sets.map((x) => x.id);
            sets = sets.concat(d.sets.filter((x) => x && x.id && !have.includes(x.id)));
            saveSets();
          }
          LS.set("zpevnik.transpose", trMap);
          saveMeta();
        }
      } else {
        const n = importChordProText(txt);
        if (n) added += n;
        else failed.push(f.name);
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

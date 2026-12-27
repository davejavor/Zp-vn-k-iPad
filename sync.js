/* Zpěvník – synchronizace mezi zařízeními přes GitHub.
   Data leží v souboru data/zpevnik.json ve vlastní větvi (výchozí "zpevnik-data"),
   aby každá změna písničky nespouštěla nové nasazení GitHub Pages z větve main.
   Slučování: každá položka (písnička, playlist, hvězdička, archiv, transpozice…) zvlášť.
   Co se od poslední synchronizace změnilo jen na jedné straně, převezme se;
   když se změnilo na obou, vyhraje toto zařízení. Smazání se šíří jako "náhrobek" (v: null).
   Načítá se až po app.js a používá jeho proměnné (userSongs, sets, meta, …). */
"use strict";
(function () {
const FILE = "data/zpevnik.json";
const cfgDefault = () => {
  const m = location.hostname.match(/^([^.]+)\.github\.io$/), repo = location.pathname.split("/").filter(Boolean)[0];
  return {repo: m && repo ? m[1] + "/" + repo : "", branch: "zpevnik-data", token: ""};
};
let cfg = Object.assign(cfgDefault(), LS.get("zpevnik.sync", {}));
let syncing = false, again = false, timer = null, lastOk = LS.get("zpevnik.syncAt", 0), lastErr = "";
const on = () => !!(cfg.token && cfg.repo);

/* ---------- base64 s UTF-8 (funguje i ve starém Safari) ---------- */
const b64enc = s => btoa(unescape(encodeURIComponent(s)));
const b64dec = s => decodeURIComponent(escape(atob(s.replace(/\s/g, ""))));

async function gh(path, opts) {
  opts = opts || {};
  const r = await fetch("https://api.github.com/repos/" + cfg.repo + path, {
    method: opts.method || "GET",
    headers: Object.assign({Authorization: "Bearer " + cfg.token, Accept: "application/vnd.github+json"}, opts.body ? {"Content-Type": "application/json"} : {}),
    body: opts.body ? JSON.stringify(opts.body) : undefined,
    cache: "no-store"
  });
  let data = null;
  try { data = await r.json(); } catch (e) {}
  return {status: r.status, data};
}

function explain(status, data) {
  if (status === 401) return "Neplatný token.";
  if (status === 403) return "Token nemá právo zapisovat do repozitáře (Contents: Read and write).";
  if (status === 404) return "Repozitář nenalezen, nebo k němu token nemá přístup.";
  if (!status) return "Bez internetu.";
  return "GitHub: " + status + (data && data.message ? " – " + data.message : "");
}

/* větev pro data: když neexistuje, založit ji z výchozí větve */
let branchOk = "";
async function ensureBranch() {
  if (branchOk === cfg.repo + "#" + cfg.branch) return;
  await ensureBranch2();
  branchOk = cfg.repo + "#" + cfg.branch;
}
async function ensureBranch2() {
  let r = await gh("/branches/" + encodeURIComponent(cfg.branch));
  if (r.status === 200) return;
  if (r.status !== 404) throw new Error(explain(r.status, r.data));
  const repo = await gh("");
  if (repo.status !== 200) throw new Error(explain(repo.status, repo.data));
  const base = await gh("/git/ref/heads/" + encodeURIComponent(repo.data.default_branch));
  if (base.status !== 200) throw new Error(explain(base.status, base.data));
  r = await gh("/git/refs", {method: "POST", body: {ref: "refs/heads/" + cfg.branch, sha: base.data.object.sha}});
  if (r.status !== 201 && r.status !== 422) throw new Error(explain(r.status, r.data));
}

async function readRemote() {
  const r = await gh("/contents/" + FILE + "?ref=" + encodeURIComponent(cfg.branch));
  if (r.status === 404) return {sha: null, doc: {v: 1, items: {}}};
  if (r.status !== 200) throw new Error(explain(r.status, r.data));
  let text;
  if (r.data.content && r.data.encoding === "base64") text = b64dec(r.data.content);
  else { // soubor nad 1 MB: přes git blob
    const b = await gh("/git/blobs/" + r.data.sha);
    if (b.status !== 200) throw new Error(explain(b.status, b.data));
    text = b64dec(b.data.content);
  }
  let doc;
  try { doc = JSON.parse(text); } catch (e) { doc = null; }
  if (!doc || !doc.items) doc = {v: 1, items: {}};
  return {sha: r.data.sha, doc};
}

/* ---------- místní stav jako mapa klíč -> JSON text ---------- */
function collect() {
  const out = {};
  const put = (k, v) => { out[k] = JSON.stringify(v); };
  userSongs.forEach(u => put("song:" + u.id, u.cho));
  hidden.forEach(id => put("hide:" + id, true));
  sets.forEach(s => put("set:" + s.id, {name: s.name, items: s.items, played: s.played}));
  Object.keys(meta).forEach(id => {
    if (meta[id].fav) put("fav:" + id, true);
    if (meta[id].arch) put("arch:" + id, true);
  });
  Object.keys(trMap).forEach(id => { if (trMap[id]) put("tr:" + id, trMap[id]); });
  if (order.length) put("order", order);
  return out;
}

/* použít hodnotu ze serveru (undefined = smazat) */
function apply(k, json) {
  const i = k.indexOf(":"), type = i < 0 ? k : k.slice(0, i), id = i < 0 ? "" : k.slice(i + 1);
  const v = json === undefined ? undefined : JSON.parse(json);
  if (type === "song") {
    userSongs = userSongs.filter(u => u.id !== id);
    if (v !== undefined) userSongs.push({id, cho: v});
    if (v !== undefined && !metaOf(id).added) setMeta(id, {added: addedAt(id) || Date.now()});
  } else if (type === "hide") {
    hidden = hidden.filter(x => x !== id);
    if (v) hidden.push(id);
  } else if (type === "set") {
    const old = sets.find(s => s.id === id);
    if (v === undefined) sets = sets.filter(s => s.id !== id);
    else if (old) Object.assign(old, {name: v.name, items: v.items || [], played: v.played || []});
    else sets.push({id, name: v.name, items: v.items || [], played: v.played || []});
  } else if (type === "fav" || type === "arch") {
    const ch = {}; ch[type] = !!v; setMeta(id, ch);
  } else if (type === "tr") {
    if (v) trMap[id] = v; else delete trMap[id];
  } else if (type === "order") {
    order = v || [];
  }
}

async function syncNow(manual) {
  if (!on()) return;
  if (syncing) { again = true; return; }
  syncing = true; again = false; paint("Synchronizuji…");
  let changedLocal = false;
  try {
    await ensureBranch();
    for (let attempt = 0; attempt < 4; attempt++) {
      const remote = await readRemote();
      const base = LS.get("zpevnik.syncBase", {}), local = collect(), now = Date.now();
      const items = remote.doc.items, next = {}, newBase = {};
      const keys = {};
      [local, base, items].forEach(o => Object.keys(o).forEach(k => { keys[k] = 1; }));
      let changedRemote = false, applied = [];
      Object.keys(keys).forEach(k => {
        const L = local[k], B = base[k], R = items[k];
        const RV = R && R.v !== null && R.v !== undefined ? JSON.stringify(R.v) : undefined;
        let result, t;
        if (L !== B) { result = L; t = now; }                       // změna tady (vyhrává)
        else if (RV !== B) { result = RV; t = R ? R.t : now; applied.push([k, RV]); } // změna jinde
        else { result = L; t = R ? R.t : now; }
        if (result !== undefined) newBase[k] = result;
        if (result === undefined) {
          if (R || B !== undefined) next[k] = {t, v: null};            // náhrobek
        } else next[k] = {t, v: JSON.parse(result)};
        const old = items[k];
        if (!old || old.t !== next[k].t || JSON.stringify(old.v) !== JSON.stringify(next[k].v)) changedRemote = true;
      });
      // stará smazání po 180 dnech zapomenout
      Object.keys(next).forEach(k => { if (next[k].v === null && now - next[k].t > 180 * 864e5) { delete next[k]; changedRemote = true; } });
      if (changedRemote) {
        const body = {message: "Zpěvník: synchronizace", content: b64enc(JSON.stringify({v: 1, items: next})), branch: cfg.branch};
        if (remote.sha) body.sha = remote.sha;
        const r = await gh("/contents/" + FILE, {method: "PUT", body});
        if (r.status === 409 || r.status === 422) continue;            // mezitím zapsalo jiné zařízení
        if (r.status !== 200 && r.status !== 201) throw new Error(explain(r.status, r.data));
      }
      applied.forEach(([k, v]) => apply(k, v));
      if (applied.length) {
        changedLocal = true;
        LS.set("zpevnik.userSongs", userSongs); LS.set("zpevnik.transpose", trMap); saveMeta(); saveSets();
      }
      LS.set("zpevnik.syncBase", newBase);
      lastOk = Date.now(); LS.set("zpevnik.syncAt", lastOk); lastErr = "";
      break;
    }
  } catch (e) {
    lastErr = e && e.message ? e.message : String(e);
    if (/Failed to fetch|Load failed|NetworkError|network/i.test(lastErr)) lastErr = "Bez internetu, zkusím později.";
  }
  syncing = false;
  if (changedLocal) refresh();
  paint();
  if (manual) flash(lastErr ? "Synchronizace: " + lastErr : "Synchronizováno");
  if (again) syncNow();
}

function refresh() {
  songs = allSongs();
  if (current) {
    const c = songs.find(s => s.id === current.id);
    if (c) { current = c; renderSong(); } else location.hash = "";
  } else if (location.hash.indexOf("#set:") === 0) showView();
  else renderList();
}

/* odložené odeslání po místní změně */
function schedule() {
  if (!on()) return;
  clearTimeout(timer);
  timer = setTimeout(() => syncNow(), 2500);
}
const KEYS = ["zpevnik.userSongs", "zpevnik.sets", "zpevnik.meta", "zpevnik.order", "zpevnik.hidden", "zpevnik.transpose"];
const origSet = LS.set;
LS.set = function (k, v) { origSet.call(LS, k, v); if (KEYS.indexOf(k) >= 0 && !syncing) schedule(); };

/* ---------- UI ---------- */
const $ = id => document.getElementById(id);
function hhmm(t) { const d = new Date(t); return d.getHours() + ":" + ("0" + d.getMinutes()).slice(-2); }
function paint(text) {
  const s = $("syncState");
  if (!s) return;
  s.classList.toggle("err", !!lastErr && !text);
  s.textContent = !on() ? "" : text || (lastErr ? "☁ " + lastErr : lastOk ? "☁ synchronizováno " + hhmm(lastOk) : "☁ zatím nesynchronizováno");
  $("syncBtn").textContent = on() ? "Synchronizace ☁" : "Synchronizace (vypnutá)";
}
function openDlg() {
  $("syRepo").value = cfg.repo; $("syBranch").value = cfg.branch; $("syToken").value = "";
  $("syToken").placeholder = cfg.token ? "token je uložený (nech prázdné)" : "github_pat_…";
  $("syOff").classList.toggle("hidden", !on());
  $("syInfo").textContent = on() ? (lastErr ? "Poslední pokus: " + lastErr : lastOk ? "Naposledy synchronizováno v " + hhmm(lastOk) + "." : "") : "";
  $("syncDlg").classList.remove("hidden");
}
function closeDlg() { ["syRepo", "syBranch", "syToken"].forEach(id => $(id).blur()); $("syncDlg").classList.add("hidden"); }
$("syncBtn").onclick = openDlg;
$("syCancel").onclick = closeDlg;
$("sySave").onclick = () => {
  const repo = $("syRepo").value.trim().replace(/^https?:\/\/github\.com\//, "").replace(/\.git$|\/$/g, "");
  const tok = $("syToken").value.trim();
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) { $("syInfo").textContent = "Repozitář zadej jako uzivatel/nazev."; return; }
  if (!tok && !cfg.token) { $("syInfo").textContent = "Vlož token."; return; }
  const changed = repo !== cfg.repo;
  cfg = {repo, branch: $("syBranch").value.trim() || "zpevnik-data", token: tok || cfg.token};
  LS.set("zpevnik.sync", cfg);
  if (changed) LS.set("zpevnik.syncBase", {});
  closeDlg(); syncNow(true);
};
$("syOff").onclick = () => {
  cfg = Object.assign(cfgDefault(), {token: ""});
  LS.set("zpevnik.sync", cfg); LS.set("zpevnik.syncBase", {}); lastOk = 0; LS.set("zpevnik.syncAt", 0); lastErr = "";
  closeDlg(); paint(); flash("Synchronizace vypnutá, písničky zůstaly v zařízení");
};
$("syncState").onclick = () => syncNow(true);

document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") syncNow(); });
window.addEventListener("online", () => syncNow());
setInterval(() => { if (document.visibilityState === "visible") syncNow(); }, 5 * 60e3);
paint();
syncNow();
window.ZpevnikSync = {syncNow, collect};
})();

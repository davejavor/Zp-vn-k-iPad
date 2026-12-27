/* Zpěvník – hmaty akordů, import ChordPro (i víc písní v jednom souboru, např. export z Manga) a čtení ZIP.
   Bez závislostí. Vystavuje globální objekt ChordTools. */
"use strict";
(function () {

/* ================= 1. Hmaty akordů (kytara, ladění E A D G H E) =================
   Pole 6 hodnot od 6. (nejhlubší) struny: číslo pražce, 0 = prázdná, -1 = nehraje se. */
const OPEN = {
  "C": [-1,3,2,0,1,0], "C7": [-1,3,2,3,1,0], "Cmaj7": [-1,3,2,0,0,0], "Cadd9": [-1,3,2,0,3,0], "C6": [-1,3,2,2,1,0],
  "D": [-1,-1,0,2,3,2], "Dm": [-1,-1,0,2,3,1], "D7": [-1,-1,0,2,1,2], "Dm7": [-1,-1,0,2,1,1], "Dmaj7": [-1,-1,0,2,2,2],
  "Dsus4": [-1,-1,0,2,3,3], "Dsus2": [-1,-1,0,2,3,0], "D6": [-1,-1,0,2,0,2], "Dm6": [-1,-1,0,2,0,1],
  "G": [3,2,0,0,0,3], "G7": [3,2,0,0,0,1], "Gmaj7": [3,2,0,0,0,2], "G6": [3,2,0,0,0,0], "Gsus4": [3,3,0,0,1,3],
  "Fmaj7": [-1,-1,3,2,1,0], "B7": [-1,2,1,2,0,2]
};
/* Tvary pro barré: E-tvar (základ na 6. struně) a A-tvar (základ na 5. struně), relativně k pražci barré. */
const E_SHAPE = {
  "": [0,2,2,1,0,0], "m": [0,2,2,0,0,0], "7": [0,2,0,1,0,0], "m7": [0,2,0,0,0,0], "maj7": [0,2,1,1,0,0],
  "sus4": [0,2,2,2,0,0], "6": [0,2,2,1,2,0], "m6": [0,2,2,0,2,0], "7sus4": [0,2,0,2,0,0]
};
const A_SHAPE = {
  "": [-1,0,2,2,2,0], "m": [-1,0,2,2,1,0], "7": [-1,0,2,0,2,0], "m7": [-1,0,2,0,1,0], "maj7": [-1,0,2,1,2,0],
  "sus4": [-1,0,2,2,3,0], "sus2": [-1,0,2,2,0,0], "6": [-1,0,2,2,2,2], "m6": [-1,0,2,2,1,2],
  "dim": [-1,0,1,2,1,-1], "aug": [-1,0,3,2,2,1], "add9": [-1,0,2,4,2,0], "9": [-1,0,2,4,2,3], "m7b5": [-1,0,1,0,1,-1],
  "7sus4": [-1,0,2,0,3,0]
};
const SHARP = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
const BASE = {C:0,D:2,E:4,F:5,G:7,A:9,B:11,H:11};

/* přípona akordu -> jedna ze známých kvalit; vrací [kvalita, zjednodušeno?] */
function quality(suf) {
  let s = suf.replace(/\s/g, "").replace(/^mi(?!n)/, "m").replace(/^min/, "m").replace(/^moll/, "m");
  const map = [
    [/^(maj7|maj|M7|7maj|Δ|ma7)$/, "maj7"], [/^m(maj7|M7)$/, "m"],
    [/^m7b5$|^ø/, "m7b5"], [/^(dim7?|°7?|o7?)$/, "dim"], [/^(aug|\+|5\+|\+5)$/, "aug"],
    [/^7sus4?$/, "7sus4"], [/^sus4?$/, "sus4"], [/^sus2$|^2$/, "sus2"], [/^(add9|add2)$/, "add9"],
    [/^m6$/, "m6"], [/^6$/, "6"], [/^m7$/, "m7"], [/^7$/, "7"], [/^m$/, "m"], [/^$/, ""], [/^9$/, "9"]
  ];
  for (const [re, q] of map) if (re.test(s)) return [q, false];
  // neznámé (11, 13, 7b9…) -> zjednodušit na základní tvar
  if (/^m/.test(s)) return [/^m7/.test(s) ? "m7" : "m", true];
  return [/^7|^9|^1[13]/.test(s) ? "7" : "", true];
}

/* chord = text akordu v zápisu písničky (H i B jako anglické B, Bb = B♭), n = transpozice */
function shape(chord, n) {
  const main = String(chord).split("/")[0];
  const m = main.match(/^([A-H])(#|b|♯|♭)?(.*)$/);
  if (!m) return null;
  let root = BASE[m[1]];
  if (m[2] === "#" || m[2] === "♯") root++;
  if (m[2] === "b" || m[2] === "♭") root--;
  root = ((root + (n || 0)) % 12 + 12) % 12;
  const [q, simplified] = quality(m[3]);
  const open = OPEN[SHARP[root] + q];
  if (open) return {frets: open, barre: 0, simplified};
  const cand = [];
  if (E_SHAPE[q]) cand.push({t: E_SHAPE[q], b: (root - 4 + 12) % 12});
  if (A_SHAPE[q]) cand.push({t: A_SHAPE[q], b: (root - 9 + 12) % 12});
  if (!cand.length) return null;
  cand.sort((a, b) => a.b - b.b);
  const c = cand[0];
  return {frets: c.t.map(f => f < 0 ? -1 : f + c.b), barre: c.b, simplified};
}

/* SVG diagram; name = zobrazený název (už transponovaný, v nastaveném značení) */
function diagramSVG(chord, n, name) {
  const sh = shape(chord, n);
  const W = 120, H = 150, x0 = 18, y0 = 36, dx = 17, dy = 22, frets = 5;
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Hmat ${esc(name)}">`;
  svg += `<text x="${W / 2}" y="16" text-anchor="middle" font-size="16" font-weight="700" fill="currentColor">${esc(name)}</text>`;
  if (!sh) return svg + `<text x="${W / 2}" y="80" text-anchor="middle" font-size="12" fill="currentColor">hmat neznám</text></svg>`;
  const played = sh.frets.filter(f => f > 0);
  const maxF = played.length ? Math.max(...played) : 0;
  const start = maxF > 4 ? Math.min(...played) : 1;
  // pražce a struny
  svg += `<g stroke="currentColor" stroke-width="1.2">`;
  for (let i = 0; i <= frets; i++) svg += `<line x1="${x0}" y1="${y0 + i * dy}" x2="${x0 + 5 * dx}" y2="${y0 + i * dy}"${i === 0 && start === 1 ? ' stroke-width="4"' : ""}/>`;
  for (let s = 0; s < 6; s++) svg += `<line x1="${x0 + s * dx}" y1="${y0}" x2="${x0 + s * dx}" y2="${y0 + frets * dy}"/>`;
  svg += `</g>`;
  if (start > 1) svg += `<text x="${x0 + 5 * dx + 6}" y="${y0 + dy * 0.7}" font-size="12" fill="currentColor">${start}.</text>`;
  // barré
  if (sh.barre >= start && sh.barre > 0) {
    const idx = sh.frets.map((f, i) => f === sh.barre ? i : -1).filter(i => i >= 0);
    if (idx.length >= 2) {
      const y = y0 + (sh.barre - start + 0.5) * dy;
      svg += `<line x1="${x0 + idx[0] * dx}" y1="${y}" x2="${x0 + idx[idx.length - 1] * dx}" y2="${y}" stroke="currentColor" stroke-width="10" stroke-linecap="round"/>`;
    }
  }
  sh.frets.forEach((f, s) => {
    const x = x0 + s * dx;
    if (f < 0) svg += `<text x="${x}" y="${y0 - 6}" text-anchor="middle" font-size="12" fill="currentColor">×</text>`;
    else if (f === 0) svg += `<circle cx="${x}" cy="${y0 - 10}" r="4" fill="none" stroke="currentColor" stroke-width="1.4"/>`;
    else if (f !== sh.barre || !sh.barre) svg += `<circle cx="${x}" cy="${y0 + (f - start + 0.5) * dy}" r="6.5" fill="currentColor"/>`;
  });
  if (sh.simplified) svg += `<text x="${W / 2}" y="${H - 4}" text-anchor="middle" font-size="10" fill="currentColor">zjednodušeno</text>`;
  return svg + `</svg>`;
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));

/* ================= 2. Import ChordPro =================
   Soubor může obsahovat víc písní (export celého zpěvníku): oddělené {new_song}/{ns},
   nebo aspoň každá s vlastním {title}. */
function splitSongs(text) {
  const src = String(text).replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  let parts = src.split(/^\s*\{\s*(?:new_song|ns)\s*\}\s*$/im);
  if (parts.length === 1) {
    const lines = src.split("\n"), out = []; let cur = [], hasTitle = false;
    for (const l of lines) {
      if (/^\s*\{\s*(title|t)\s*:/i.test(l) && hasTitle) { out.push(cur.join("\n")); cur = []; hasTitle = false; }
      if (/^\s*\{\s*(title|t)\s*:/i.test(l)) hasTitle = true;
      cur.push(l);
    }
    out.push(cur.join("\n"));
    parts = out;
  }
  return parts.map(p => p.trim()).filter(p => p && /\S/.test(p.replace(/\{[^}]*\}/g, "")) || /\{\s*(title|t)\s*:/i.test(p));
}

/* České značení se pozná podle H nebo "mi" v akordech -> pak B znamená B♭. */
function looksCzech(text) {
  return /\[(?:[^\]]*\/)?H(?![a-z])/.test(text) || /\[[A-H](?:#|b|is|es)?mi/.test(text) || /\[[A-H](?:is|es)/.test(text);
}

function normalizeSong(cho, czech) {
  const norm = c => c.split("/").map(p => {
    const m = p.match(/^\s*([A-H])(#|b|♯|♭|is|es)?(.*)$/);
    if (!m) return p;
    let [, r, acc = "", suf] = m;
    if (acc === "is" || acc === "♯") acc = "#"; if (acc === "es" || acc === "♭") acc = "b";
    if (czech && r === "B" && !acc) acc = "b";
    if (r === "H") r = "B";
    suf = suf.replace(/^mi(?!n)/, "m").replace(/^min(?!or)/, "m").trim();
    return r + acc + suf;
  }).join("/");
  return cho.split("\n").map(line => {
    const d = line.match(/^\s*\{\s*([a-z_]+)\s*(?::\s*(.*?))?\s*\}\s*$/i);
    if (d) {
      const k = d[1].toLowerCase(), v = d[2] || "";
      // směrnice, které Zpěvník nezná, převést na čitelné
      if (k === "chorus") return "{c: " + (v || "Refrén") + "}";
      if (k === "start_of_verse" || k === "sov" || k === "end_of_verse" || k === "eov" ||
          k === "start_of_bridge" || k === "sob" || k === "end_of_bridge" || k === "eob") return "";
      if (k === "key") return "{key: " + norm(v) + "}";
      if (k === "composer" || k === "lyricist") return "{c: " + v + "}";
      return line;
    }
    return line.replace(/\[([^\]]*)\]/g, (_, c) => "[" + norm(c) + "]");
  }).join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

function chordProToSongs(text) {
  const czech = looksCzech(text);
  return splitSongs(text).map(p => normalizeSong(p, czech));
}

/* ================= 3. ZIP (uložené i deflate) ================= */
/* Čistá JS dekomprese DEFLATE (RFC 1951) pro starší Safari bez DecompressionStream. */
function inflateRaw(src) {
  let pos = 0, bit = 0, bitcnt = 0, out = new Uint8Array(Math.max(1024, src.length * 4)), op = 0;
  const need = n => { if (op + n > out.length) { let len = out.length * 2; while (len < op + n) len *= 2; const o = new Uint8Array(len); o.set(out); out = o; } };
  const bits = n => {
    while (bitcnt < n) { if (pos >= src.length) throw new Error("poškozený ZIP"); bit |= src[pos++] << bitcnt; bitcnt += 8; }
    const v = bit & ((1 << n) - 1); bit >>>= n; bitcnt -= n; return v;
  };
  function build(lengths) {
    const counts = new Uint16Array(16), offs = new Uint16Array(16), symbols = new Uint16Array(lengths.length);
    for (const l of lengths) counts[l]++;
    counts[0] = 0;
    for (let i = 1; i < 16; i++) offs[i] = offs[i - 1] + counts[i - 1];
    lengths.forEach((l, i) => { if (l) symbols[offs[l]++] = i; });
    return {counts, symbols};
  }
  function decode(h) {
    let code = 0, first = 0, index = 0;
    for (let len = 1; len < 16; len++) {
      code |= bits(1);
      const count = h.counts[len];
      if (code - count < first) return h.symbols[index + (code - first)];
      index += count; first += count; first <<= 1; code <<= 1;
    }
    throw new Error("poškozený ZIP");
  }
  const LBASE = [3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258];
  const LEXT = [0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0];
  const DBASE = [1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577];
  const DEXT = [0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
  let fixedL = null, fixedD = null;
  let last;
  do {
    last = bits(1);
    const type = bits(2);
    if (type === 0) {
      bit = 0; bitcnt = 0;
      const len = src[pos] | src[pos + 1] << 8; pos += 4;
      need(len); out.set(src.subarray(pos, pos + len), op); op += len; pos += len;
      continue;
    }
    let lh, dh;
    if (type === 1) {
      if (!fixedL) {
        const l = new Array(288);
        for (let i = 0; i < 288; i++) l[i] = i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8;
        fixedL = build(l); fixedD = build(new Array(30).fill(5));
      }
      lh = fixedL; dh = fixedD;
    } else if (type === 2) {
      const hlit = bits(5) + 257, hdist = bits(5) + 1, hclen = bits(4) + 4;
      const ORD = [16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15], cl = new Array(19).fill(0);
      for (let i = 0; i < hclen; i++) cl[ORD[i]] = bits(3);
      const ch = build(cl), lens = [];
      while (lens.length < hlit + hdist) {
        const sym = decode(ch);
        if (sym < 16) lens.push(sym);
        else if (sym === 16) { const p = lens[lens.length - 1], r = 3 + bits(2); for (let i = 0; i < r; i++) lens.push(p); }
        else if (sym === 17) { const r = 3 + bits(3); for (let i = 0; i < r; i++) lens.push(0); }
        else { const r = 11 + bits(7); for (let i = 0; i < r; i++) lens.push(0); }
      }
      lh = build(lens.slice(0, hlit)); dh = build(lens.slice(hlit));
    } else throw new Error("poškozený ZIP");
    for (;;) {
      let sym = decode(lh);
      if (sym < 256) { need(1); out[op++] = sym; continue; }
      if (sym === 256) break;
      sym -= 257;
      const len = LBASE[sym] + bits(LEXT[sym]);
      const ds = decode(dh), dist = DBASE[ds] + bits(DEXT[ds]);
      need(len);
      for (let i = 0; i < len; i++, op++) out[op] = out[op - dist];
    }
  } while (!last);
  return out.subarray(0, op);
}

async function unzip(buf) {
  const u8 = new Uint8Array(buf), dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  let e = u8.length - 22;
  while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error("není to ZIP");
  const count = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true);
  const files = [], dec = new TextDecoder();
  for (let i = 0; i < count; i++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true);
    const nlen = dv.getUint16(p + 28, true), xlen = dv.getUint16(p + 30, true), clen = dv.getUint16(p + 32, true);
    const off = dv.getUint32(p + 42, true);
    const name = dec.decode(u8.subarray(p + 46, p + 46 + nlen));
    p += 46 + nlen + xlen + clen;
    if (name.endsWith("/")) continue;
    const ln = dv.getUint16(off + 26, true), lx = dv.getUint16(off + 28, true);
    const data = u8.subarray(off + 30 + ln + lx, off + 30 + ln + lx + csize);
    let out;
    if (method === 0) out = data;
    else if (method === 8) {
      out = inflateRaw(data);
    } else continue;
    files.push({name, data: out});
  }
  return files;
}

window.ChordTools = {inflateRaw, shape, diagramSVG, splitSongs, looksCzech, normalizeSong, chordProToSongs, unzip, quality};
})();

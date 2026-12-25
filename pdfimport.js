(function(root) {
  "use strict";
  const CHORD_RE = /^\(?[A-H](?:#|b|♯|♭|is|es)?(?:maj7|maj9|maj|mi7|mi6|mi9|mi|min|m7b5|m7|m6|m9|m|dim7|dim|aug|sus2|sus4|sus|add9|add2|7sus4|°|\+|\d{1,2}|\/[A-H](?:#|b)?)*(?:\/[A-H](?:#|b|is|es)?)?\)?\*?$/;
  const isChord = (t) => CHORD_RE.test(t);
  const NOISE_TOKEN = /^(\|+|:?\|\|?:?|x\d|\dx|N\.?C\.?|-|–|\/|\.+|\(|\)|,)$/i;
  const JUNK = [
    /views?\b.*saves?\b/i,
    /^author:/i,
    /difficulty/i,
    /download\s*pdf/i,
    /^autoscroll/i,
    /^speed:/i,
    /^simplify/i,
    /^transpose/i,
    /^tuning:/i,
    /ultimate-?guitar/i,
    /https?:\/\//i,
    /www\./i,
    /^\d+\s*\/\s*\d+$/,
    /^strana\s+\d+/i,
    /^page\s+\d+/i,
    /\d{1,2}\.\s?\d{1,2}\.\s?\d{4}/,
    /\d{1,2}\/\d{1,2}\/\d{2,4}/,
    /^(tisk|print|zpět|share|sdílet)$/i,
    /kytario/i,
    /supermusic/i,
    /pisnicky-akordy/i,
    /akordy\.cz/i
  ];
  const SECTION = [
    { re: /^\[?\s*(chorus|refr[eé]n|ref\.?|r)\s*\d*\s*\]?\s*[:.]?\s*/i, type: "chorus" },
    { re: /^\[?\s*(verse|sloka)\s*\d*\s*\]?\s*[:.]?\s*/i, type: "verse" },
    { re: /^\[?\s*(intro|předehra|predehra)\s*\]?\s*[:.]?\s*/i, type: "intro", label: "Předehra" },
    { re: /^\[?\s*(outro|dohra)\s*\]?\s*[:.]?\s*/i, type: "outro", label: "Dohra" },
    { re: /^\[?\s*(bridge|mezihra|solo|sólo)\s*\]?\s*[:.]?\s*/i, type: "bridge", label: "Mezihra" },
    { re: /^\d{1,2}\s*[.)]\s*/, type: "verse" }
  ];
  function splitColumns(page) {
    const W = page.width, bins = new Array(Math.ceil(W)).fill(0);
    const body = page.items.filter((it) => it.y > page.height * 0.08);
    for (const it of body) for (let x = Math.max(0, Math.floor(it.x)); x < Math.min(W, Math.ceil(it.x + it.w)); x++) bins[x]++;
    let best = null, start = null;
    for (let x = Math.floor(W * 0.3); x < Math.floor(W * 0.7); x++) {
      if (bins[x] === 0) {
        if (start === null) start = x;
      } else if (start !== null) {
        if (!best || x - start > best[1] - best[0]) best = [start, x];
        start = null;
      }
    }
    const leftCount = body.filter((it) => it.x + it.w < (best ? best[0] : 0)).length;
    const rightCount = body.filter((it) => best && it.x > best[1]).length;
    if (!best || best[1] - best[0] < 12 || leftCount < 10 || rightCount < 10) return [page.items];
    const cut = (best[0] + best[1]) / 2;
    return [page.items.filter((it) => it.x < cut), page.items.filter((it) => it.x >= cut)];
  }
  function buildLines(items) {
    var _a;
    const its = items.filter((it) => it.str && it.str.trim() !== "").slice().sort((a, b) => a.y - b.y || a.x - b.x);
    const lines = [];
    for (const it of its) {
      const tol = Math.max(2, it.size * 0.45);
      let ln = lines.find((l) => Math.abs(l.y - it.y) <= tol);
      if (!ln) {
        ln = { y: it.y, size: it.size, items: [] };
        lines.push(ln);
      }
      ln.items.push(it);
      ln.size = Math.max(ln.size, it.size);
    }
    for (const ln of lines) {
      ln.items.sort((a, b) => a.x - b.x);
      let text = "", xs = [], lastEnd = null;
      for (const it of ln.items) {
        const s = it.str.replace(/[\uE000-\uF8FF]/g, "–").replace(/\s+/g, " ");
        if (lastEnd !== null) {
          const gap = it.x - lastEnd;
          if (gap > ln.size * 0.22 && !text.endsWith(" ") && !s.startsWith(" ")) {
            text += " ";
            xs.push(lastEnd);
          }
        }
        const cw = s.length ? it.w / s.length : 0;
        for (let i = 0; i < s.length; i++) {
          text += s[i];
          xs.push(it.x + i * cw);
        }
        lastEnd = it.x + it.w;
      }
      let t2 = "", x2 = [];
      for (let i = 0; i < text.length; i++) {
        if (text[i] === " " && t2.endsWith(" ")) continue;
        t2 += text[i];
        x2.push(xs[i]);
      }
      ln.text = t2.trim();
      const lead = t2.length - t2.trimStart().length;
      ln.xs = x2.slice(lead, lead + ln.text.length);
      ln.x0 = (_a = ln.xs[0]) != null ? _a : 0;
      ln.parts = [];
      let cur = null, end = null;
      for (const it of ln.items) {
        if (!cur || it.x - end > ln.size * 3) {
          cur = { text: "", x: it.x };
          ln.parts.push(cur);
        } else if (it.x - end > ln.size * 0.22) cur.text += " ";
        cur.text += it.str.replace(/[\uE000-\uF8FF]/g, "–");
        end = it.x + it.w;
      }
      ln.parts.forEach((p) => p.text = p.text.replace(/\s+/g, " ").trim());
    }
    return lines.sort((a, b) => a.y - b.y);
  }
  function tokensWithX(ln) {
    const out = [];
    const re = /\S+/g;
    let m;
    while (m = re.exec(ln.text)) out.push({ t: m[0], x: ln.xs[m.index], i: m.index, ln });
    return out;
  }
  function splitGlued(tok) {
    const parts = tok.t.match(/[A-H](?:#|b)?(?:maj7|mi7|mi|m7|m|dim|sus4|sus2|7|6|9)?/g);
    if (!parts || parts.join("") !== tok.t || parts.length < 2) return [tok];
    let off = 0;
    return parts.map((p) => {
      const x = tok.ln.xs[tok.i + off];
      off += p.length;
      return { t: p, x };
    });
  }
  function classify(ln) {
    const toks = tokensWithX(ln).flatMap((t) => isChord(t.t) ? [t] : splitGlued(t));
    const real = toks.filter((t) => !NOISE_TOKEN.test(t.t));
    let labelTok = null, rest = real;
    if (real.length > 1 && /^(\d{1,2}[.)]|R:|Ref\.?:?|\[[^\]]+\])$/i.test(real[0].t)) {
      labelTok = real[0];
      rest = real.slice(1);
    }
    if (rest.length && rest.every((t) => isChord(t.t))) return { kind: "chords", chords: rest.map((t) => ({ c: t.t.replace(/[()*]/g, ""), x: t.x })), label: labelTok && labelTok.t };
    return { kind: "text" };
  }
  function normalizeChord(c, czech) {
    return c.split("/").map((p) => {
      const m = p.match(/^([A-H])(#|b|♯|♭|is|es)?(.*)$/);
      if (!m) return p;
      let [, r, acc = "", suf] = m;
      if (acc === "is") acc = "#";
      if (acc === "es") acc = "b";
      if (acc === "♯") acc = "#";
      if (acc === "♭") acc = "b";
      if (czech && r === "B" && !acc) {
        acc = "b";
      }
      if (r === "H") r = "B";
      suf = suf.replace(/^mi(?!n)/, "m").replace(/^min/, "m");
      return r + acc + suf;
    }).join("/");
  }
  function mergeChords(chords, ln) {
    var _a, _b;
    const text = ln.text, xs = ln.xs;
    const ins = [];
    for (const ch of chords) {
      let idx = 0, best = Infinity;
      for (let i = 0; i < xs.length; i++) {
        const d = Math.abs(xs[i] - ch.x);
        if (d < best) {
          best = d;
          idx = i;
        }
      }
      if (ch.x > ((_a = xs[xs.length - 1]) != null ? _a : 0) + ln.size) idx = text.length;
      else {
        const ws = text.lastIndexOf(" ", idx - 1) + 1;
        if (idx - ws <= 1 || Math.abs(((_b = xs[ws]) != null ? _b : 0) - ch.x) <= ln.size * 1.1) idx = ws;
        if (text[idx] === " ") idx++;
      }
      ins.push({ idx, c: ch.c });
    }
    ins.sort((a, b) => a.idx - b.idx);
    let out = "", last = 0;
    for (const { idx, c } of ins) {
      out += text.slice(last, idx);
      if (idx >= text.length && !out.endsWith(" ") && out.length) out += " ";
      out += "[" + c + "]";
      last = Math.max(last, idx);
    }
    return out + text.slice(last);
  }
  function guessMeta(lines) {
    const firstChordIdx = lines.findIndex((l) => l.kind === "chords");
    const head = lines.slice(0, firstChordIdx < 0 ? 6 : Math.min(6, firstChordIdx)).filter((l) => l.kind === "text" && !/^\s*(\d{1,2}[.)]|R:|Ref)/i.test(l.text));
    if (!head.length) return { used: /* @__PURE__ */ new Set() };
    const maxSize = Math.max(...head.map((l) => l.size));
    const titleLn = head.find((l) => l.size >= maxSize - 0.5) || head[0];
    const parts = titleLn.parts.map((p) => p.text).filter((t) => t && !JUNK.some((r) => r.test(t)));
    let title = parts[0] || titleLn.text, artist = parts[1] || "", key = "";
    const km = title.match(/\(([A-H](?:#|b)?(?:mi|m)?)\)\s*$/);
    if (km) {
      key = km[1];
      title = title.replace(km[0], "").trim();
    }
    const by = title.match(/^(.*?)\s*(?:chords|akordy|tabs?)\s*(?:by\s*(.+))?$/i);
    if (by) {
      title = by[1];
      if (by[2]) artist = by[2];
    }
    const sep = title.match(/^(.+?)\s+[-–—]\s*(.+)$/);
    if (sep) {
      title = sep[1];
      artist = artist || sep[2];
    }
    artist = artist.replace(/\s*[-–—,]?\s*(akordy|text|písně|pisne|chords)(\s+a\s+text)?.*$/i, "").replace(/\s*\(.*\)\s*$/, "").trim();
    const used = /* @__PURE__ */ new Set([titleLn]);
    if (!artist) {
      const nxt = head.find((l) => l !== titleLn && l.text.length < 40 && l.y > titleLn.y && l.y - titleLn.y < titleLn.size * 4);
      if (nxt) {
        artist = nxt.text;
        used.add(nxt);
      }
    }
    if (!artist) {
      const d = title.split(/\s{2,}/);
      if (d.length === 2) {
        title = d[0];
        artist = d[1];
      }
    }
    return { title: title.replace(/[-–—\s]+$/, "").replace(/\s{2,}/g, " "), artist, key, used };
  }
  function pagesToChordPro(pages) {
    const warnings = [];
    let all = [];
    for (const page of pages) {
      const inside = page.items.filter((it) => it.x >= -1 && it.x <= page.width && it.y >= 0 && it.y <= page.height);
      for (const col of splitColumns({ ...page, items: inside })) all = all.concat(buildLines(col));
    }
    if (!all.length) return { cho: "", warnings: ["PDF nemá textovou vrstvu (je to asi sken nebo obrázek). Takové PDF zatím importovat neumím."] };
    for (const ln of all) {
      ln.junk = JUNK.some((r) => r.test(ln.text));
      Object.assign(ln, classify(ln));
    }
    const meta = guessMeta(all);
    const body = all.filter((l) => !l.junk && !(meta.used && meta.used.has(l)));
    const chordToks = body.filter((l) => l.kind === "chords").flatMap((l) => l.chords.map((c) => c.c));
    const czech = chordToks.some((c) => /^[A-H](#|b)?mi/.test(c) || /^H/.test(c) || /(is|es)/.test(c));
    let end = body.length;
    while (end > 0 && body[end - 1].kind === "chords") end--;
    const tailChordLines = body.length - end;
    if (tailChordLines > 6) {
      body.splice(end);
      warnings.push("Na konci PDF byl blok samotných akordů bez textu, vynechal jsem ho.");
    }
    const out = [];
    out.push("{title: " + (meta.title || "Bez názvu") + "}");
    if (meta.artist) out.push("{artist: " + meta.artist + "}");
    const lastChord = chordToks.length ? normalizeChord(chordToks[chordToks.length - 1], czech).replace(/(maj)?7$/, "") : "";
    const key = meta.key ? normalizeChord(meta.key, czech) : lastChord;
    if (key) out.push("{key: " + key + "}");
    out.push("");
    let inChorus = false, chorusSeen = false, prevY = null, prevSize = 10;
    const closeChorus = () => {
      if (inChorus) {
        out.push("{eoc}");
        inChorus = false;
      }
    };
    const blank = () => {
      if (out.length && out[out.length - 1] !== "") out.push("");
    };
    for (let i = 0; i < body.length; i++) {
      const ln = body[i];
      if (prevY !== null && ln.y - prevY > prevSize * 2.6) {
        closeChorus();
        blank();
      }
      prevY = ln.y;
      prevSize = ln.size;
      if (ln.kind === "chords") {
        const chords = ln.chords.map((c) => ({ ...c, c: normalizeChord(c.c, czech) }));
        let label = ln.label;
        const nx = body[i + 1];
        if (nx && nx.kind === "text" && nx.y - ln.y < ln.size * 2.2) {
          let t2 = nx.text, xs = nx.xs, lab2 = label;
          for (const s of SECTION) {
            const m = t2.match(s.re);
            if (m && m[0].length < t2.length) {
              lab2 = lab2 || m[0];
              xs = xs.slice(m[0].length);
              t2 = t2.slice(m[0].length);
              break;
            }
          }
          handleLabel(lab2);
          out.push(mergeChords(chords, { ...nx, text: t2, xs }));
          i++;
          prevY = nx.y;
        } else {
          handleLabel(label);
          out.push(chords.map((c) => "[" + c.c + "]").join(" "));
        }
        continue;
      }
      let t = ln.text, lab = null;
      for (const s of SECTION) {
        const m = t.match(s.re);
        if (m) {
          lab = m[0];
          t = t.slice(m[0].length);
          break;
        }
      }
      if (lab && !t.trim()) {
        if (/^\[?\s*(chorus|refr|ref|r\b|r:)/i.test(lab) && !(body[i + 1] && (body[i + 1].kind === "chords" || body[i + 1].y - ln.y < ln.size * 2.2))) {
          closeChorus();
          blank();
          out.push("{c: Refrén}");
        } else handleLabel(lab);
        continue;
      }
      handleLabel(lab);
      out.push(t);
    }
    closeChorus();
    function handleLabel(lab) {
      if (!lab) return;
      const s = SECTION.find((s2) => s2.re.test(lab));
      if (!s) return;
      if (s.type === "chorus") {
        closeChorus();
        blank();
        out.push("{soc}");
        inChorus = true;
        chorusSeen = true;
      } else {
        closeChorus();
        blank();
        if (s.label) out.push("{c: " + s.label + "}");
      }
    }
    const cho = out.map((l) => l.replace(/[ \u00a0]{2,}/g, " ").replace(/ +$/, "")).join("\n").replace(/\{soc\}\n\{eoc\}/g, "{c: Refrén}").replace(/\n{3,}/g, "\n\n").trim() + "\n";
    if (!chordToks.length) warnings.push("V PDF jsem nenašel žádné akordy.");
    return { cho, warnings, czech };
  }
  async function pdfToChordPro(pdfjs, data) {
    const doc = await pdfjs.getDocument({ data, verbosity: 0, isEvalSupported: false }).promise;
    const pages = [];
    for (let p = 1; p <= doc.numPages; p++) {
      const pg = await doc.getPage(p), vp = pg.getViewport({ scale: 1 }), tc = await pg.getTextContent();
      const off = (p - 1) * 0;
      pages.push({ width: vp.width, height: vp.height, items: tc.items.filter((it) => "str" in it).map((it) => {
        const [a, b, c, d, e, f] = it.transform;
        const size = Math.hypot(c, d) || Math.hypot(a, b) || 10;
        return { str: it.str, x: e, y: vp.height - f + off, w: it.width, size };
      }) });
    }
    return pagesToChordPro(pages);
  }
  const api = { pagesToChordPro, pdfToChordPro, isChord, normalizeChord };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PdfImport = api;
})(typeof window !== "undefined" ? window : globalThis);

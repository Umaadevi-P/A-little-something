/* ==========================================================================
   Export utilities, independent of the UI:
   - download(blob, name)
   - canvasToBlob(canvas)
   - GIF encoder (median-cut palette, ordered dithering, LZW)
   - ZIP writer (stored entries, CRC-32) for the sticker collection
   ========================================================================== */
(function () {
  function download(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename; a.rel = "noopener";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  const canvasToBlob = (canvas, type = "image/png", q) =>
    new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("Canvas export failed"))), type, q));

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* --------------------------------------------------------------- GIF -- */
  function medianCut(samples, maxColors) {
    // samples: Uint8Array of rgb triplets
    let boxes = [{ idx: Array.from({ length: samples.length / 3 }, (_, i) => i) }];
    const range = (box) => {
      let mn = [255, 255, 255], mx = [0, 0, 0];
      for (const i of box.idx) for (let c = 0; c < 3; c++) {
        const v = samples[i * 3 + c]; if (v < mn[c]) mn[c] = v; if (v > mx[c]) mx[c] = v;
      }
      const d = [mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]];
      const ch = d[0] >= d[1] && d[0] >= d[2] ? 0 : d[1] >= d[2] ? 1 : 2;
      return { ch, size: d[ch] };
    };
    while (boxes.length < maxColors) {
      let best = -1, bestScore = -1, bestInfo = null;
      boxes.forEach((b, i) => {
        if (b.idx.length < 2) return;
        const info = range(b);
        const score = info.size * Math.sqrt(b.idx.length);
        if (score > bestScore) { bestScore = score; best = i; bestInfo = info; }
      });
      if (best < 0 || bestScore <= 0) break;
      const b = boxes[best], ch = bestInfo.ch;
      b.idx.sort((x, y) => samples[x * 3 + ch] - samples[y * 3 + ch]);
      const mid = b.idx.length >> 1;
      boxes.splice(best, 1, { idx: b.idx.slice(0, mid) }, { idx: b.idx.slice(mid) });
    }
    const pal = new Uint8Array(256 * 3);
    boxes.forEach((b, i) => {
      let r = 0, g = 0, bl = 0;
      for (const j of b.idx) { r += samples[j * 3]; g += samples[j * 3 + 1]; bl += samples[j * 3 + 2]; }
      const n = b.idx.length || 1;
      pal[i * 3] = r / n; pal[i * 3 + 1] = g / n; pal[i * 3 + 2] = bl / n;
    });
    return { pal, count: boxes.length };
  }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.5) * 10);

  function indexFrame(rgba, w, h, pal, count, cache, valid) {
    const out = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const p = (y * w + x), o = p * 4, d = BAYER[(y & 3) * 4 + (x & 3)];
      const r = Math.max(0, Math.min(255, rgba[o] + d)), g = Math.max(0, Math.min(255, rgba[o + 1] + d)), b = Math.max(0, Math.min(255, rgba[o + 2] + d));
      const key = ((r >> 2) << 12) | ((g >> 2) << 6) | (b >> 2);
      let idx = cache[key];
      if (!valid[key]) {
        let best = 0, bd = 1e9;
        for (let i = 0; i < count; i++) {
          const dr = r - pal[i * 3], dg = g - pal[i * 3 + 1], db = b - pal[i * 3 + 2];
          const dist = dr * dr * 2 + dg * dg * 4 + db * db * 3;
          if (dist < bd) { bd = dist; best = i; }
        }
        cache[key] = best; valid[key] = 1; idx = best;
      }
      out[p] = idx;
    }
    return out;
  }

  function lzw(indices, minCode, sink) {
    const clear = 1 << minCode, eoi = clear + 1;
    let codeSize = minCode + 1, next = eoi + 1;
    const table = new Int16Array(4096 * 256).fill(-1);
    let cur = 0, shift = 0;
    const emit = (code) => {
      cur |= code << shift; shift += codeSize;
      while (shift >= 8) { sink.push(cur & 255); cur >>>= 8; shift -= 8; }
    };
    emit(clear);
    let prefix = indices[0];
    for (let i = 1; i < indices.length; i++) {
      const k = indices[i], key = (prefix << 8) | k, code = table[key];
      if (code >= 0) { prefix = code; continue; }
      emit(prefix);
      if (next === 4096) {
        emit(clear); table.fill(-1); codeSize = minCode + 1; next = eoi + 1;
      } else {
        if (next >= (1 << codeSize)) codeSize++;
        table[key] = next++;
      }
      prefix = k;
    }
    emit(prefix); emit(eoi);
    if (shift > 0) sink.push(cur & 255);
  }

  /**
   * frames: array of ImageData-like {data, width, height}; delayCs: 1/100 s.
   * Returns a Blob (image/gif), looping forever.
   */
  function encodeGif(frames, delayCs) {
    const w = frames[0].width, h = frames[0].height;
    // Build a shared palette from samples across all frames.
    const step = Math.max(1, Math.floor((w * h * frames.length) / 60000));
    const s = [];
    frames.forEach((f) => { for (let i = 0; i < w * h; i += step) s.push(f.data[i * 4], f.data[i * 4 + 1], f.data[i * 4 + 2]); });
    const { pal, count } = medianCut(new Uint8Array(s), 256);
    const cache = new Uint8Array(1 << 18);
    const valid = new Uint8Array(1 << 18);

    const bytes = [];
    const str = (t) => { for (let i = 0; i < t.length; i++) bytes.push(t.charCodeAt(i)); };
    const u16 = (v) => bytes.push(v & 255, (v >> 8) & 255);
    str("GIF89a"); u16(w); u16(h); bytes.push(0xf7, 0, 0);
    for (let i = 0; i < 256 * 3; i++) bytes.push(pal[i]);
    bytes.push(0x21, 0xff, 0x0b); str("NETSCAPE2.0"); bytes.push(3, 1, 0, 0, 0);
    frames.forEach((f) => {
      bytes.push(0x21, 0xf9, 4, 0x04); u16(delayCs); bytes.push(0, 0);
      bytes.push(0x2c); u16(0); u16(0); u16(w); u16(h); bytes.push(0);
      bytes.push(8);
      const data = [];
      lzw(indexFrame(f.data, w, h, pal, count, cache, valid), 8, data);
      for (let i = 0; i < data.length; i += 255) {
        const n = Math.min(255, data.length - i);
        bytes.push(n);
        for (let j = 0; j < n; j++) bytes.push(data[i + j]);
      }
      bytes.push(0);
    });
    bytes.push(0x3b);
    return new Blob([new Uint8Array(bytes)], { type: "image/gif" });
  }

  /* --------------------------------------------------------------- ZIP -- */
  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })();
  function crc32(buf) {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 255] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  /** files: [{name, data: Uint8Array}] → Blob (application/zip), stored (no compression). */
  function makeZip(files) {
    const enc = new TextEncoder();
    const now = new Date();
    const dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
    const dosDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    const parts = [], central = [];
    let offset = 0;
    files.forEach((f) => {
      const name = enc.encode(f.name), crc = crc32(f.data), size = f.data.length;
      const local = new DataView(new ArrayBuffer(30));
      local.setUint32(0, 0x04034b50, true); local.setUint16(4, 20, true); local.setUint16(6, 0x0800, true);
      local.setUint16(8, 0, true); local.setUint16(10, dosTime, true); local.setUint16(12, dosDate, true);
      local.setUint32(14, crc, true); local.setUint32(18, size, true); local.setUint32(22, size, true);
      local.setUint16(26, name.length, true); local.setUint16(28, 0, true);
      parts.push(new Uint8Array(local.buffer), name, f.data);
      const cd = new DataView(new ArrayBuffer(46));
      cd.setUint32(0, 0x02014b50, true); cd.setUint16(4, 20, true); cd.setUint16(6, 20, true); cd.setUint16(8, 0x0800, true);
      cd.setUint16(10, 0, true); cd.setUint16(12, dosTime, true); cd.setUint16(14, dosDate, true);
      cd.setUint32(16, crc, true); cd.setUint32(20, size, true); cd.setUint32(24, size, true);
      cd.setUint16(28, name.length, true); cd.setUint16(30, 0, true); cd.setUint16(32, 0, true);
      cd.setUint16(34, 0, true); cd.setUint16(36, 0, true); cd.setUint32(38, 0, true); cd.setUint32(42, offset, true);
      central.push(new Uint8Array(cd.buffer), name);
      offset += 30 + name.length + size;
    });
    const cdSize = central.reduce((s, p) => s + p.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
    end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
    return new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: "application/zip" });
  }

  async function fetchBytes(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Could not fetch " + url);
    return new Uint8Array(await res.arrayBuffer());
  }

  window.XC.Export = { download, canvasToBlob, roundRect, encodeGif, makeZip, fetchBytes, crc32 };
})();

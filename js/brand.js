/* Mutex Healthcare Staffing — brand page: copy a logo as a picture or as SVG code.
   Buttons: data-copy-img="<png address>" and data-copy-svg="<svg address>".
   The SVG code is loaded when the page opens, so the copy happens straight inside the click; if the modern
   clipboard is refused, the classic copy command is tried. */
(function () {
  'use strict';
  const say = (btn, text) => {
    const label = btn.dataset.label || (btn.dataset.label = btn.innerHTML);
    btn.textContent = text;
    clearTimeout(btn._t); btn._t = setTimeout(() => { btn.innerHTML = label; }, 2400);
  };
  const code = {};
  document.querySelectorAll('[data-copy-svg]').forEach((b) => {
    fetch(b.dataset.copySvg).then((r) => r.text()).then((t) => { code[b.dataset.copySvg] = t; }).catch(() => {});
  });
  function classicCopy(text) {
    const t = document.createElement('textarea');
    t.value = text; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.append(t); t.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    t.remove();
    return ok;
  }
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-copy-img], [data-copy-svg]');
    if (!btn) return;
    if (btn.dataset.copySvg) {
      const text = code[btn.dataset.copySvg];
      if (!text) return say(btn, 'Still loading, try again');
      try { await navigator.clipboard.writeText(text); return say(btn, 'Copied'); } catch (err) { /* try the classic way */ }
      return say(btn, classicCopy(text) ? 'Copied' : 'Copy blocked, use Download');
    }
    try {
      // the promise goes straight in, so Safari keeps the click's permission while the file loads
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': fetch(btn.dataset.copyImg).then((r) => r.blob()) })]);
      say(btn, 'Copied');
    } catch (err) {
      say(btn, 'Copy blocked, use Download');
    }
  });
})();

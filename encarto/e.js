/* Encarto : encarts sponsorisés dans le contenu (1 à 3 par page selon la longueur). */
(function () {
  if (window.__encarto) return; window.__encarto = 1;
  var API = 'https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/encarto';
  var H = location.hostname.replace(/^www\./, '');
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  var MOI = (ls('aff_moi') === '1' || ls('vcs_moi') === '1') ? '&moi=1' : '';
  if (document.querySelector('[data-encarto="off"]')) return;

  function zone() {
    return document.querySelector('[data-encarto]') || document.querySelector('article') ||
      document.querySelector('main .content') || document.querySelector('main') || null;
  }
  function paras(z) {
    var out = [], ps = z.querySelectorAll('p');
    for (var i = 0; i < ps.length; i++) {
      var p = ps[i];
      if (p.closest('nav,footer,aside,table,details,form,figure,blockquote,.tool,.encarto,[data-tool],.card,.box,.promo,.faq,li')) continue;
      if ((p.textContent || '').trim().length < 60) continue;
      out.push(p);
    }
    return out;
  }
  function css() {
    var s = document.createElement('style');
    s.textContent =
      '.encarto{margin:1.6em 0;font:inherit;color:inherit;clear:both}' +
      '.encarto a.enc-a{position:relative;display:flex;gap:14px;align-items:center;padding:14px 16px 14px 14px;border:1px solid rgba(127,127,127,.25);border-left:5px solid #FFB703;border-radius:12px;background:rgba(127,127,127,.04);color:inherit;text-decoration:none}' +
      '.encarto a.enc-a:hover{background:rgba(127,127,127,.09)}' +
      '.encarto a.enc-a:focus-visible{outline:3px solid currentColor;outline-offset:2px}' +
      '.encarto img{flex:0 0 auto;width:84px;height:84px;object-fit:cover;border-radius:10px;background:rgba(127,127,127,.12)}' +
      '.encarto .enc-b{flex:1;min-width:0}' +
      '.encarto .enc-l{display:inline-block;font-size:.7em;font-weight:600;letter-spacing:.02em;padding:1px 8px;border-radius:999px;background:rgba(127,127,127,.14);opacity:.85;margin:0 0 6px}' +
      '.encarto .enc-t{font-weight:700;font-size:1.02em;line-height:1.3;margin:0 0 3px}' +
      '.encarto .enc-x{font-size:.9em;line-height:1.45;margin:0 0 6px;opacity:.8}' +
      '.encarto .enc-c{font-weight:700;font-size:.9em;text-decoration:underline;text-underline-offset:3px}' +
      '@media(min-width:600px){.encarto img{width:120px;height:120px}.encarto a.enc-a{gap:18px}}';
    document.head.appendChild(s);
  }
  function el(t, c, txt) { var e = document.createElement(t); if (c) e.className = c; if (txt) e.textContent = txt; return e; }
  function carte(ad) {
    var box = el('aside', 'encarto'); box.setAttribute('aria-label', ad.label);
    var a = el('a', 'enc-a'); a.href = API + '?a=c&id=' + ad.id + '&h=' + encodeURIComponent(H) + MOI;
    a.rel = 'sponsored noopener'; a.target = '_blank';
    if (ad.image) { var im = el('img'); im.src = ad.image; im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; a.appendChild(im); }
    var b = el('div', 'enc-b');
    b.appendChild(el('p', 'enc-l', ad.label));
    b.appendChild(el('p', 'enc-t', ad.titre));
    b.appendChild(el('p', 'enc-x', ad.texte));
    b.appendChild(el('span', 'enc-c', ad.cta));
    a.appendChild(b); box.appendChild(a);
    return box;
  }
  function vu(box, id) {
    var send = function () { try { fetch(API + '?a=v&id=' + id + '&h=' + encodeURIComponent(H) + MOI, { keepalive: true, mode: 'no-cors' }); } catch (e) {} };
    if (!('IntersectionObserver' in window)) return send();
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); send(); } }); }, { threshold: 0.5 });
    io.observe(box);
  }
  function go() {
    var z = zone(); if (!z) return;
    var ps = paras(z), L = ps.length;
    var n = L < 4 ? 0 : L < 10 ? 1 : L < 18 ? 2 : 3;
    if (!n) return;
    fetch(API + '?a=serve&n=' + n + '&h=' + encodeURIComponent(H)).then(function (r) { return r.json(); }).then(function (ads) {
      if (!ads || !ads.length) return;
      css();
      ads.slice(0, 3).forEach(function (ad, k) {
        var i = Math.max(1, Math.floor((k + 1) * L / (ads.length + 1)) - 1);
        var p = ps[Math.min(i, L - 1)], box = carte(ad);
        p.parentNode.insertBefore(box, p.nextSibling);
        vu(box, ad.id);
      });
    }).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

/* Encarto : encarts sponsorisés dans le contenu (1 à 3 par page selon la longueur),
   ou dans les emplacements <div data-encarto-place></div> choisis par le site (article, barre latérale...). */
(function () {
  if (window.__encarto) return; window.__encarto = 1;
  var API = 'https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/encarto';
  var H = location.hostname.replace(/^www\./, '');
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  var MOI = (ls('aff_moi') === '1' || ls('vcs_moi') === '1') ? '&moi=1' : '';
  var SLOTS = document.querySelectorAll('[data-encarto-place]'); // emplacements choisis par le site (ex. sous un outil)
  if (document.querySelector('[data-encarto="off"]')) return; // désactivé sur cette page
  var INLINE = true; // 7 déc 2026 : aussi sur les pages outils, catégories et listes (jamais dans l'outil lui-même : voir EXCLU)
  var LANG = (document.documentElement.lang || 'fr').slice(0, 2).toLowerCase();
  if (LANG !== 'fr' && LANG !== 'en') return; // français et anglais

  // ---------- Placement automatique (7 déc 2026) ----------
  // 1. Trouver le vrai texte de l'article (balise prévue, conteneurs WordPress courants, sinon le bloc qui contient le plus de texte).
  // 2. Ne garder que les paragraphes visibles, assez longs, hors menus, encadrés, listes, formulaires et barres latérales.
  // 3. Répartir les encarts dans la hauteur du texte, jamais après le premier ni le dernier paragraphe, toujours à une fin de paragraphe
  //    suivie d'un autre paragraphe ou d'un titre, et assez espacés.
  var EXCLU = 'nav,header,footer,aside,table,details,form,figure,blockquote,li,dialog,[role=dialog],[aria-hidden=true],.tool,.encarto,[data-tool],.card,.box,.promo,.faq,.sidebar,.widget,.comments,#comments,.related,.share,.cookie,.app,.panel,[class*="preview"],[class*="editor"],[class*="outil"],[class*="tool"],[contenteditable]';
  function bon(p) {
    if (p.closest(EXCLU)) return false;
    if ((p.textContent || '').trim().length < 60) return false;
    if (!p.getClientRects().length) return false; // caché (écran de résultat, onglet fermé...)
    if (p.getBoundingClientRect().width < Math.min(320, window.innerWidth * 0.8)) return false; // colonne trop étroite (barre latérale, carte)
    var nx = p.nextElementSibling;
    if (nx && (nx.matches('input,select,textarea,label,button,form,fieldset') || nx.querySelector('input,select,textarea'))) return false; // jamais juste avant un champ
    return true;
  }
  function paras(z) { var out = [], ps = z.querySelectorAll('p'); for (var i = 0; i < ps.length; i++) if (bon(ps[i])) out.push(ps[i]); return out; }
  function zone() {
    var z = document.querySelector('[data-encarto]:not([data-encarto="off"])'); if (z) return z;
    var sel = ['[itemprop="articleBody"]', '.entry-content', '.post-content', '.article-content', '.article-body', '.post-body', 'article', 'main .content', 'main', '#content', '.content'];
    for (var i = 0; i < sel.length; i++) { var c = document.querySelector(sel[i]); if (c && paras(c).length >= 3) return c; }
    var best = null, bestN = 0, par = new Map(), all = paras(document.body); // sinon : le bloc qui contient le plus de texte
    all.forEach(function (p) { var k = p.parentElement, n = (par.get(k) || 0) + (p.textContent || '').length; par.set(k, n); if (n > bestN) { bestN = n; best = k; } });
    return best;
  }
  function repli() {
    var m = document.querySelector('main') || document.querySelector('[role=main]') || document.querySelector('#content') || document.body;
    var hs = [].filter.call(m.querySelectorAll('h2'), function (h) { return !h.closest(EXCLU) && h.getClientRects().length && h.getBoundingClientRect().width >= 240; });
    if (hs.length >= 2) return { avant: hs[Math.min(hs.length - 1, Math.max(1, Math.floor(hs.length / 2)))] }; // au milieu de la page, juste avant un titre
    var kids = [].filter.call(m.children, function (e) { return e.getClientRects().length && !e.matches('script,style,nav,header,footer,aside'); });
    if (kids.length >= 2 && (document.documentElement.scrollHeight > window.innerHeight * 1.5)) return { apres: kids[kids.length - 1] }; // sinon à la fin du contenu
    return null;
  }
  function y(e) { return e.getBoundingClientRect().top + (window.scrollY || 0); }
  function points(z, max) {
    var ps = paras(z), L = ps.length; if (L < 3) return [];
    var txt = ps.reduce(function (t, p) { return t + (p.textContent || '').length; }, 0);
    var n = Math.min(max, 3, Math.max(1, Math.floor(txt / 1400))); // environ 1 encart tous les 1400 caractères de texte
    var ok = ps.filter(function (p, i) { // fin de paragraphe naturelle : ni le premier, ni le dernier, suivi d'un paragraphe ou d'un titre
      if (i === 0 || i === L - 1) return false;
      var nx = p.nextElementSibling; return !nx || /^(H2|H3|H4|H5)$/.test(nx.tagName) || (nx.tagName === 'P' && bon(nx));
    });
    if (!ok.length) return [];
    var y0 = y(ps[0]), y1 = y(ps[L - 1]), haut = Math.max(1, y1 - y0), ecart = Math.max(500, window.innerHeight * 0.9), pris = [];
    for (var k = 1; k <= n; k++) {
      var cible = y0 + haut * k / (n + 1), meilleur = null, d = 1e9;
      ok.forEach(function (p) { var yy = y(p); if (pris.some(function (q) { return Math.abs(y(q) - yy) < ecart; })) return; var dd = Math.abs(yy - cible); if (dd < d) { d = dd; meilleur = p; } });
      if (meilleur) pris.push(meilleur);
    }
    return pris.sort(function (a, b) { return y(a) - y(b); });
  }
  var CSSOK = 0;
  function css() {
    if (CSSOK) return; CSSOK = 1;
    var s = document.createElement('style');
    s.textContent =
      '.encarto{margin:1.6em 0;border:1px solid rgba(127,127,127,.28);border-radius:12px;overflow:hidden;background:rgba(127,127,127,.05);box-shadow:0 4px 16px rgba(0,0,0,.08);font:inherit;color:inherit}' +
      '.encarto a.enc-a{display:grid;grid-template-columns:1fr;color:inherit;text-decoration:none}' +
      '.encarto .enc-i{position:relative;display:block}.encarto .enc-i:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 55%,rgba(0,0,0,.28));pointer-events:none}.encarto .enc-o{position:absolute;right:10px;top:9px;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;z-index:1;background:rgba(0,0,0,.55);color:#fff;font-size:11px;font-weight:600;padding:3px 8px;border-radius:6px;letter-spacing:.01em}' +
      '.encarto .enc-i~.enc-b .enc-l{display:none}' +
      '.encarto img{display:block;width:100%;aspect-ratio:1200/630;object-fit:cover;background:rgba(127,127,127,.12)}' +
      '.encarto .enc-b{padding:12px 14px 14px}' +
      '.encarto .enc-l{font-size:.75em;opacity:.7;margin:0 0 4px}' +
      '.encarto .enc-t{font-weight:700;font-size:1.05em;line-height:1.3;margin:0 0 4px}' +
      '.encarto .enc-x{font-size:.92em;line-height:1.45;margin:0 0 10px;opacity:.85}' +
      '.encarto .enc-c{display:inline-block;padding:7px 14px;border:1.5px solid currentColor;border-radius:999px;font-weight:600;font-size:.9em}' +
      '.encarto a.enc-a:hover .enc-c{background:rgba(127,127,127,.12)}' +
      '.encarto a.enc-a:focus-visible{outline:3px solid currentColor;outline-offset:2px}' +
      '.encarto{max-width:100%;box-sizing:border-box}' +
      '.enc-fl{position:fixed;left:50%;bottom:8px;transform:translateX(-50%);width:calc(100% - 16px);max-width:560px;z-index:2147483000;background:#fff;color:#111;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.25);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
      '.enc-fl a{display:flex;gap:10px;align-items:center;padding:8px 40px 8px 8px;color:inherit;text-decoration:none}' +
      '.enc-fl img{width:96px;height:50px;object-fit:cover;border-radius:7px;flex:none}' +
      '.enc-fl .enc-fl-l{display:block;font-size:11px;opacity:.65}.enc-fl .enc-fl-t{display:block;font-weight:700;font-size:14px;line-height:1.25;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}' +
      '.enc-fl .enc-ferme{position:absolute;top:4px;right:4px;width:32px;height:32px;border:0;border-radius:50%;background:rgba(0,0,0,.06);color:#111;font-size:18px;line-height:1;cursor:pointer}' +
      '.enc-pe{position:fixed;inset:0;z-index:2147483001;background:rgba(0,0,0,.62);display:flex;align-items:center;justify-content:center;padding:16px}' +
      '.enc-pe-c{width:100%;max-width:440px;background:#fff;color:#111;border-radius:14px;overflow:hidden;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
      '.enc-pe-h{display:flex;justify-content:flex-end;padding:8px}' +
      '.enc-pe-h button{border:0;background:#111;color:#fff;border-radius:999px;padding:7px 14px;font:600 13px system-ui,sans-serif;cursor:pointer}' +
      '.enc-pe .encarto{margin:0;border:0;border-radius:0;box-shadow:none;background:#fff}' +
      '.encarto.enc-large a.enc-a{grid-template-columns:240px 1fr;align-items:center}.encarto.enc-large .enc-i{margin:12px 0 12px 12px;border-radius:8px;overflow:hidden}';
    document.head.appendChild(s);
  }
  function largeur(box) { // pas de container query : elle écrasait l'encart dans les emplacements à largeur automatique
    var f = function () { var w = box.getBoundingClientRect().width; if (w) box.classList.toggle('enc-large', w >= 520); };
    f(); if ('ResizeObserver' in window) try { new ResizeObserver(f).observe(box); } catch (e) {}
  }
  function el(t, c, txt) { var e = document.createElement(t); if (c) e.className = c; if (txt) e.textContent = txt; return e; }
  function carte(ad) {
    var box = el('aside', 'encarto'); box.setAttribute('aria-label', ad.label);
    var a = el('a', 'enc-a'); a.href = API + '?a=c&id=' + ad.id + '&h=' + encodeURIComponent(H) + '&t=' + encodeURIComponent(ad.t || '') + MOI;
    a.rel = 'sponsored noopener'; a.target = '_blank';
    if (ad.image) { var fr = el('span', 'enc-i'), im = el('img'); im.src = ad.image; im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; fr.appendChild(im); fr.appendChild(el('span', 'enc-o', ad.label || 'Sponsorisé')); a.appendChild(fr); }
    var b = el('div', 'enc-b');
    b.appendChild(el('p', 'enc-l', ad.label));
    b.appendChild(el('p', 'enc-t', ad.titre));
    b.appendChild(el('p', 'enc-x', ad.texte));
    b.appendChild(el('span', 'enc-c', ad.cta));
    a.appendChild(b); box.appendChild(a);
    return box;
  }
  function vu(box, id, t) {
    var send = function () { try { fetch(API + '?a=v&id=' + id + '&h=' + encodeURIComponent(H) + '&t=' + encodeURIComponent(t || '') + MOI, { keepalive: true, mode: 'no-cors', referrerPolicy: 'strict-origin-when-cross-origin' }); } catch (e) {} };
    var t0 = 0, minuteur = null; // compté seulement si l'encart reste visible au moins 1 seconde
    if (!('IntersectionObserver' in window)) return send();
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { if (!minuteur) minuteur = setTimeout(function () { io.disconnect(); send(); }, 1100); } else if (minuteur) { clearTimeout(minuteur); minuteur = null; } }); }, { threshold: 0.5 });
    io.observe(box);
  }
  function go(auto, nb) {
    if (SLOTS.length) {
      fetch(API + '?a=serve&n=' + Math.min(3, SLOTS.length) + '&l=' + LANG + '&h=' + encodeURIComponent(H)).then(function (r) { return r.json(); }).then(function (ads) {
        if (!ads || !ads.length) return;
        css();
        ads.slice(0, SLOTS.length).forEach(function (ad, k) { var box = carte(ad); box.style.margin = '0'; SLOTS[k].appendChild(box); largeur(box); vu(box, ad.id, ad.t); });
      }).catch(function () {});
      return;
    }
    if (!auto) return; // mode manuel : seulement aux emplacements choisis
    var essai = function (dernier) {
      var z = zone(), pts = z ? points(z, nb == null ? 3 : nb) : [];
      if (!pts.length && !dernier) { setTimeout(function () { essai(true); }, 1500); return; } // contenu chargé plus tard : un second essai
      if (!pts.length) { // pages sans long texte (catégories, listes, accueil) : un seul encart, bien placé
        var r = (nb == null || nb > 0) ? repli() : null; if (!r) return;
        fetch(API + '?a=serve&n=1&l=' + LANG + '&h=' + encodeURIComponent(H)).then(function (x) { return x.json(); }).then(function (ads) {
          if (!ads || !ads[0]) return; css();
          var box = carte(ads[0]), ref = r.avant || r.apres;
          if (r.avant) ref.parentNode.insertBefore(box, ref); else ref.parentNode.insertBefore(box, ref.nextSibling);
          var cs = getComputedStyle(box.parentElement); if (cs.display.indexOf('grid') > -1) box.style.gridColumn = '1 / -1'; // dans une grille : toute la largeur
          else if (cs.display.indexOf('flex') > -1 && cs.flexDirection.indexOf('row') === 0) box.style.flex = '1 1 100%';
          largeur(box); vu(box, ads[0].id, ads[0].t);
        }).catch(function () {});
        return;
      }
      fetch(API + '?a=serve&n=' + pts.length + '&l=' + LANG + '&h=' + encodeURIComponent(H)).then(function (r) { return r.json(); }).then(function (ads) {
        if (!ads || !ads.length) return;
        css();
        if (ads.length < pts.length) pts = points(z, ads.length); // moins d'annonces que prévu : on les répartit quand même
        ads.slice(0, pts.length).forEach(function (ad, k) {
          var p = pts[k], box = carte(ad);
          p.parentNode.insertBefore(box, p.nextSibling);
          largeur(box); vu(box, ad.id, ad.t);
        });
      }).catch(function () {});
    };
    essai(false);
  }
  // ---------- Formats en plus, activés par l'éditeur : flottant en bas, plein écran entre deux pages ----------
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }
  var PAGES = (Number(ss('enc_pages')) || 0) + 1; ss('enc_pages', String(PAGES));
  function une(f, cb) {
    fetch(API + '?a=serve&f=' + f + '&l=' + LANG + '&h=' + encodeURIComponent(H)).then(function (r) { return r.json(); }).then(function (ads) { if (ads && ads[0]) { css(); cb(ads[0]); } }).catch(function () {});
  }
  function lien(ad) { var a = el('a'); a.href = API + '?a=c&id=' + ad.id + '&h=' + encodeURIComponent(H) + '&t=' + encodeURIComponent(ad.t || '') + MOI; a.rel = 'sponsored noopener'; a.target = '_blank'; return a; }
  function plein(ad) {
    var o = el('div', 'enc-pe'), c = el('div', 'enc-pe-c'), h = el('div', 'enc-pe-h'), x = el('button', '', LANG === 'en' ? 'Close  \u2715' : 'Fermer  \u2715');
    o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', ad.label);
    x.type = 'button'; h.appendChild(x); c.appendChild(h);
    var box = carte(ad); c.appendChild(box); o.appendChild(c);
    var ov = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    function fermer() { if (!o.parentNode) return; o.parentNode.removeChild(o); document.documentElement.style.overflow = ov; document.removeEventListener('keydown', esc); }
    function esc(e) { if (e.key === 'Escape') fermer(); }
    x.onclick = fermer; o.addEventListener('click', function (e) { if (e.target === o) fermer(); }); document.addEventListener('keydown', esc);
    box.querySelector('a').addEventListener('click', function () { setTimeout(fermer, 100); });
    document.body.appendChild(o); x.focus(); vu(box, ad.id, ad.t);
  }
  function flottant(ad, haut) {
    var w = el('aside', 'enc-fl'), a = lien(ad), x = el('button', 'enc-ferme', '\u2715');
    w.setAttribute('aria-label', ad.label); if (haut) { w.style.bottom = 'auto'; w.style.top = '8px'; } x.type = 'button'; x.setAttribute('aria-label', LANG === 'en' ? 'Close' : 'Fermer');
    if (ad.image) { var im = el('img'); im.src = ad.image; im.alt = ''; a.appendChild(im); }
    var b = el('span'); b.appendChild(el('span', 'enc-fl-l', ad.label)); b.appendChild(el('span', 'enc-fl-t', ad.titre)); a.appendChild(b);
    w.appendChild(a); w.appendChild(x); x.onclick = function () { ss('enc_fl_ferme', String(Date.now())); w.parentNode.removeChild(w); };
    document.body.appendChild(w); decale(w, haut); vu(w, ad.id, ad.t);
  }
  function decale(w, enHaut) { // au-dessus des boutons fixés en bas (cookies, chat...), ou sous un menu fixé en haut
    try {
      var r = w.getBoundingClientRect(), y = enHaut ? r.top + 6 : r.bottom - 6, haut = 0;
      [r.left + 12, r.left + r.width / 2, r.right - 12].forEach(function (x) {
        document.elementsFromPoint(x, y).forEach(function (e) {
          if (w.contains(e) || e === document.body || e === document.documentElement) return;
          var cs = getComputedStyle(e); if (cs.position !== 'fixed' && cs.position !== 'sticky') return;
          var b = e.getBoundingClientRect(), h = enHaut ? b.bottom : window.innerHeight - b.top; if (h > haut && h < 220) haut = h;
        });
      });
      if (haut) { if (enHaut) w.style.top = (haut + 8) + 'px'; else w.style.bottom = (haut + 8) + 'px'; }
    } catch (e) {}
  }
  function formats(f) {
      var pe = false;
      if (f.pe && PAGES >= 2) { // jamais à la première page vue
        pe = f.pf ? PAGES % f.pf === 0 : !ss('enc_pe_vu'); // une fois par visite, ou toutes les N pages
        if (pe) { ss('enc_pe_vu', '1'); une('pe', plein); }
      }
      if (f.fl && !pe && !(Date.now() - (Number(ss('enc_fl_ferme')) || 0) < 30 * 60e3)) { // fermé : revient 30 min plus tard
        var onScroll = function () { if ((window.scrollY || 0) < 300) return; window.removeEventListener('scroll', onScroll); une('fl', function (ad) { flottant(ad, !!f.fh); }); };
        window.addEventListener('scroll', onScroll, { passive: true });
      }
  }
  // Réglages du site (cache 5 min) : nombre d'encarts, mode automatique ou manuel, formats en plus
  function demarrer() {
    fetch(API + '?a=fmt&h=' + encodeURIComponent(H)).then(function (r) { return r.json(); }).then(function (f) {
      if ((f.nb == null || f.nb > 0) && (SLOTS.length || INLINE)) go(INLINE && !f.man, f.nb);
      formats(f);
    }).catch(function () { if (INLINE) go(true); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer); else demarrer();
})();

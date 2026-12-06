// Assistant IA d'Encarto (6 déc 2026, demande de Jeremy) : bulle « Une question ? » sur les pages d'Encarto.
// Service : cvlibre-ai (Railway), route /encarto-assist. Français ou anglais selon la page.
(function () {
  if (window.__encia) return; window.__encia = 1;
  var API = 'https://cvlibre-ai-production.up.railway.app/encarto-assist';
  var EN = (document.documentElement.lang || 'fr').slice(0, 2) === 'en';
  var T = EN ? {
    bt: 'Ask a question', titre: 'Encarto assistant', ferme: 'Close', place: 'Your question', envoi: 'Send',
    bonjour: 'Hello! Ask me anything about advertising on Encarto or earning money with your website.',
    sug: ['How much does an ad cost?', 'How do I add Encarto to my website?', 'How much can I earn?'],
    note: 'Answers written by an AI, please double-check. Do not share personal data.',
    limite: 'You have reached today\'s question limit. You can [write to us](https://jeremstyke.github.io/encarto/en/#contact).',
    panne: 'The assistant is unavailable right now. You can [write to us](https://jeremstyke.github.io/encarto/en/#contact).',
    reseau: 'Connection failed, please try again.'
  } : {
    bt: 'Une question ?', titre: 'Assistant Encarto', ferme: 'Fermer', place: 'Votre question', envoi: 'Envoyer',
    bonjour: 'Bonjour ! Posez-moi vos questions pour annoncer sur Encarto ou gagner de l\'argent avec votre site.',
    sug: ['Combien coûte une annonce ?', 'Comment installer Encarto sur mon site ?', 'Combien je peux gagner ?'],
    note: 'Réponses écrites par une IA, à vérifier. N\'écrivez pas de données personnelles.',
    limite: 'Vous avez atteint la limite de questions pour aujourd\'hui. Vous pouvez [nous écrire](https://jeremstyke.github.io/encarto/#contact).',
    panne: 'L\'assistant est indisponible pour le moment. Vous pouvez [nous écrire](https://jeremstyke.github.io/encarto/#contact).',
    reseau: 'Connexion impossible, réessayez dans un instant.'
  };
  var hist = [];
  try { hist = JSON.parse(sessionStorage.getItem('encia_h') || '[]'); } catch (e) {}
  function save() { try { sessionStorage.setItem('encia_h', JSON.stringify(hist.slice(-12))); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rendu(t) {
    return esc(t).replace(/\[([^\]]{1,120})\]\((https:\/\/[^)\s]{1,300})\)/g, function (m, txt, url) {
      if (!/^https:\/\/(jeremstyke\.github\.io\/encarto|encarto\.fr|www\.encarto\.fr|gumroad\.com|[a-z]+\.gumroad\.com)(\/|$|#)/.test(url)) return txt;
      return '<a href="' + url + '">' + txt + '</a>';
    }).replace(/`([^`]{1,200})`/g, '<code>$1</code>').replace(/\n/g, '<br>');
  }
  var st = document.createElement('style');
  st.textContent =
    '.encia-bt{position:fixed;right:16px;bottom:16px;z-index:2147482000;display:inline-flex;align-items:center;gap:8px;background:#111827;color:#fff;border:0;border-radius:999px;padding:12px 18px;font:600 15px/1 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.2);cursor:pointer}' +
    '.encia-bt:focus-visible,.encia button:focus-visible,.encia input:focus-visible{outline:2px solid #0E7C6B;outline-offset:3px}' +
    '.encia{position:fixed;right:16px;bottom:16px;z-index:2147482001;width:min(380px,calc(100vw - 32px));height:min(560px,calc(100vh - 32px));display:flex;flex-direction:column;background:#fff;color:#111827;border:1px solid #E5E7EB;border-radius:16px;box-shadow:0 16px 48px rgba(0,0,0,.2);font:15px/1.5 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;overflow:hidden}' +
    '.encia[hidden],.encia-bt[hidden]{display:none}' +
    '.encia-h{display:flex;align-items:center;justify-content:space-between;padding:12px 12px 12px 16px;border-bottom:1px solid #E5E7EB;font-weight:600}' +
    '.encia-x{border:0;background:#F3F4F6;color:#111827;width:32px;height:32px;border-radius:50%;font-size:18px;line-height:1;cursor:pointer}' +
    '.encia-fil{flex:1;overflow-y:auto;padding:14px 14px 4px}' +
    '.encia-m{margin:0 0 10px;padding:9px 12px;border-radius:12px;max-width:88%;overflow-wrap:anywhere}' +
    '.encia-m.ia{background:#F3F4F6}.encia-m.moi{background:#0E7C6B;color:#fff;margin-left:auto}' +
    '.encia-m a{color:#0A5E51;font-weight:600}.encia-m code{font-size:12.5px;background:#fff;border-radius:4px;padding:1px 4px}' +
    '.encia-sug{display:flex;flex-direction:column;align-items:flex-start;gap:6px;margin:0 0 10px}' +
    '.encia-sug button{border:1px solid #E5E7EB;background:#fff;color:#111827;border-radius:999px;padding:7px 12px;font:inherit;font-size:14px;cursor:pointer;text-align:left}' +
    '.encia-sug button:hover{border-color:#9CA3AF}' +
    '.encia-f{display:flex;gap:8px;padding:10px 12px;border-top:1px solid #E5E7EB}' +
    '.encia-f input{flex:1;min-width:0;font:inherit;font-size:16px;padding:9px 12px;border:1px solid #E5E7EB;border-radius:10px;color:#111827}' +
    '.encia-f button{border:0;background:#111827;color:#fff;border-radius:10px;padding:0 14px;font:inherit;font-weight:600;cursor:pointer}' +
    '.encia-n{margin:0;padding:0 12px 10px;font-size:11.5px;color:#6B7280}';
  document.head.appendChild(st);

  var bt = document.createElement('button');
  bt.className = 'encia-bt'; bt.type = 'button';
  bt.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/></svg>';
  bt.appendChild(document.createTextNode(T.bt));
  var pn = document.createElement('div');
  pn.className = 'encia'; pn.hidden = true; pn.setAttribute('role', 'dialog'); pn.setAttribute('aria-label', T.titre);
  document.body.appendChild(bt); document.body.appendChild(pn);

  function dessin() {
    var msgs = '<div class="encia-m ia">' + esc(T.bonjour) + '</div>';
    if (!hist.length) msgs += '<div class="encia-sug">' + T.sug.map(function (s) { return '<button type="button">' + esc(s) + '</button>'; }).join('') + '</div>';
    msgs += hist.map(function (m) { return '<div class="encia-m ' + (m.role === 'user' ? 'moi' : 'ia') + '">' + (m.role === 'user' ? esc(m.content) : rendu(m.content)) + '</div>'; }).join('');
    pn.innerHTML = '<div class="encia-h"><span>' + esc(T.titre) + '</span><button type="button" class="encia-x" aria-label="' + esc(T.ferme) + '">×</button></div>' +
      '<div class="encia-fil">' + msgs + '</div>' +
      '<form class="encia-f"><input name="q" maxlength="600" autocomplete="off" placeholder="' + esc(T.place) + '" aria-label="' + esc(T.place) + '"><button>' + esc(T.envoi) + '</button></form>' +
      '<p class="encia-n">' + esc(T.note) + '</p>';
    var fil = pn.querySelector('.encia-fil'); fil.scrollTop = fil.scrollHeight;
    pn.querySelector('.encia-x').onclick = function () { pn.hidden = true; bt.hidden = false; bt.focus(); };
    pn.querySelectorAll('.encia-sug button').forEach(function (b) { b.onclick = function () { envoyer(b.textContent); }; });
    var f = pn.querySelector('.encia-f'); f.onsubmit = function (e) { e.preventDefault(); envoyer(f.q.value); };
  }
  var occupe = false;
  function envoyer(q) {
    q = String(q || '').trim(); if (!q || occupe) return; occupe = true;
    hist.push({ role: 'user', content: q }); save(); dessin();
    var fil = pn.querySelector('.encia-fil'); fil.insertAdjacentHTML('beforeend', '<div class="encia-m ia">…</div>'); fil.scrollTop = fil.scrollHeight;
    fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ lang: EN ? 'en' : 'fr', page: location.pathname, messages: hist.slice(-8) }) })
      .then(function (r) { return r.json(); })
      .then(function (r) { hist.push({ role: 'assistant', content: r && r.text ? r.text : r && r.error === 'limit' ? T.limite : T.panne }); })
      .catch(function () { hist.push({ role: 'assistant', content: T.reseau }); })
      .then(function () { occupe = false; save(); dessin(); var i = pn.querySelector('input'); if (i) i.focus(); });
  }
  bt.onclick = function () { pn.hidden = false; bt.hidden = true; dessin(); var i = pn.querySelector('input'); if (i) i.focus(); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pn.hidden) { pn.hidden = true; bt.hidden = false; } });
})();

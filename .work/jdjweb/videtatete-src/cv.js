/* Vide ta tête - créateur de CV (modèles, formulaire guidé, IA, PDF) */
(function () {
  "use strict";
  var V = window.VTT, KEY = "vtt.cv1";
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  var MODELES = [
    { id: "moderne", nom: "Moderne" },
    { id: "classique", nom: "Classique" },
    { id: "elegant", nom: "Élégant" },
    { id: "creatif", nom: "Créatif" },
    { id: "epure", nom: "Épuré" },
    { id: "compact", nom: "Compact" }
  ];
  var COULEURS = ["#3E3290", "#1F4E79", "#0F6B5C", "#9B2C2C", "#B45309", "#2D2D2D"];
  var EXEMPLE = {
    prenom: "Camille", nom: "Martin", titre: "Assistante commerciale", email: "camille.martin@mail.fr", tel: "06 12 34 56 78", ville: "Lyon", lien: "",
    profil: "Assistante commerciale organisée et souriante, 5 ans d'expérience dans le suivi clients et la gestion des commandes.",
    experiences: [{ poste: "Assistante commerciale", entreprise: "Société Durand", ville: "Lyon", debut: "2021", fin: "", encours: true, desc: "Suivi de 120 clients\nGestion des devis et commandes\nAccueil téléphonique" },
      { poste: "Vendeuse", entreprise: "Boutique Lumière", ville: "Lyon", debut: "2018", fin: "2021", encours: false, desc: "Conseil client\nTenue de caisse" }],
    formations: [{ diplome: "BTS Négociation", ecole: "Lycée Ampère", annee: "2018" }],
    competences: "Relation client, Pack Office, Gestion des commandes, Organisation, Travail en équipe",
    langues: "Anglais : courant\nEspagnol : notions", interets: "Randonnée, photo, bénévolat", photo: ""
  };
  function vide() { return { modele: "moderne", couleur: COULEURS[0], cible: "", prenom: "", nom: "", titre: "", email: "", tel: "", ville: "", lien: "", profil: "", experiences: [{ poste: "", entreprise: "", ville: "", debut: "", fin: "", encours: false, desc: "" }], formations: [{ diplome: "", ecole: "", annee: "" }], competences: "", langues: "", interets: "", photo: "" }; }
  var C; try { C = JSON.parse(localStorage.getItem(KEY)) || vide(); } catch (e) { C = vide(); }
  var saveT; function save() { clearTimeout(saveT); saveT = setTimeout(function () { try { localStorage.setItem(KEY, JSON.stringify(C)); } catch (e) {} }, 300); }

  /* ---------- rendu d'un CV (A4 = 794 x 1123 px) ---------- */
  function lignes(t) { return String(t || "").split(/\n|,|;/).map(function (x) { return x.replace(/^[-•\s]+/, "").trim(); }).filter(Boolean); }
  function pts(t) { var l = String(t || "").split(/\n/).map(function (x) { return x.replace(/^[-•\s]+/, "").trim(); }).filter(Boolean); return l.length > 1 ? "<ul>" + l.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : l.length ? "<p>" + esc(l[0]) + "</p>" : ""; }
  function dates(x) { return esc([x.debut, x.encours ? "aujourd'hui" : x.fin].filter(Boolean).join(" - ")); }
  function contact(d, sep) { return [d.email, d.tel, d.ville, d.lien].filter(Boolean).map(esc).join(sep); }
  function exps(d) { return d.experiences.filter(function (x) { return x.poste || x.entreprise; }); }
  function forms(d) { return d.formations.filter(function (x) { return x.diplome || x.ecole; }); }
  function blocExp(d, cl) { var e = exps(d); return e.length ? '<section><h3>Expériences</h3>' + e.map(function (x) { return '<div class="' + (cl || "e") + '"><div class="eh"><b>' + esc(x.poste) + '</b><span>' + dates(x) + '</span></div><div class="es">' + esc([x.entreprise, x.ville].filter(Boolean).join(", ")) + "</div>" + pts(x.desc) + "</div>"; }).join("") + "</section>" : ""; }
  function blocForm(d) { var f = forms(d); return f.length ? '<section><h3>Formation</h3>' + f.map(function (x) { return '<div class="e"><div class="eh"><b>' + esc(x.diplome) + '</b><span>' + esc(x.annee) + '</span></div><div class="es">' + esc(x.ecole) + "</div></div>"; }).join("") + "</section>" : ""; }
  function blocListe(titre, t, tags) { var l = lignes(t); return l.length ? "<section><h3>" + titre + "</h3>" + (tags ? '<div class="tags">' + l.map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("") + "</div>" : "<ul>" + l.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>") + "</section>" : ""; }
  function langues(d) { var l = String(d.langues || "").split(/\n|,/).map(function (x) { return x.trim(); }).filter(Boolean); return l.length ? "<section><h3>Langues</h3><ul>" + l.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></section>" : ""; }
  function photo(d, cl) { return d.photo ? '<img class="' + cl + '" src="' + d.photo + '" alt="">' : ""; }
  function nom(d) { return esc(((d.prenom || "") + " " + (d.nom || "")).trim() || "Prénom Nom"); }

  function cvHtml(d) {
    var c = d.couleur || COULEURS[0], m = d.modele, h;
    var prof = d.profil ? '<section><h3>Profil</h3><p>' + esc(d.profil) + "</p></section>" : "";
    if (m === "moderne") h = '<aside>' + photo(d, "ph") + '<h1>' + nom(d) + '</h1><p class="ti">' + esc(d.titre) + '</p>' + (contact(d, "") ? '<section><h3>Contact</h3><ul>' + [d.email, d.tel, d.ville, d.lien].filter(Boolean).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></section>" : "") + blocListe("Compétences", d.competences) + langues(d) + blocListe("Centres d'intérêt", d.interets) + "</aside><main>" + prof + blocExp(d) + blocForm(d) + "</main>";
    else if (m === "classique") h = '<header>' + photo(d, "ph") + '<h1>' + nom(d) + '</h1><p class="ti">' + esc(d.titre) + '</p><p class="co">' + contact(d, "  |  ") + "</p></header>" + prof + blocExp(d) + blocForm(d) + '<div class="cols">' + blocListe("Compétences", d.competences) + langues(d) + "</div>" + blocListe("Centres d'intérêt", d.interets);
    else if (m === "elegant") h = '<header><div><h1>' + nom(d) + '</h1><p class="ti">' + esc(d.titre) + "</p></div>" + photo(d, "ph") + '</header><p class="co">' + contact(d, "  ·  ") + "</p>" + prof + blocExp(d) + blocForm(d) + '<div class="cols">' + blocListe("Compétences", d.competences) + langues(d) + blocListe("Centres d'intérêt", d.interets) + "</div>";
    else if (m === "creatif") h = '<header>' + photo(d, "ph") + '<div><h1>' + nom(d) + '</h1><p class="ti">' + esc(d.titre) + '</p><p class="co">' + contact(d, "   ") + "</p></div></header><div class=\"body\"><main>" + prof + blocExp(d) + blocForm(d) + "</main><aside>" + blocListe("Compétences", d.competences, true) + langues(d) + blocListe("Centres d'intérêt", d.interets) + "</aside></div>";
    else if (m === "epure") h = '<header><h1>' + nom(d) + '</h1><p class="ti">' + esc(d.titre) + '</p><p class="co">' + contact(d, "<br>") + "</p>" + photo(d, "ph") + "</header>" + prof + blocExp(d) + blocForm(d) + blocListe("Compétences", d.competences, true) + langues(d) + blocListe("Centres d'intérêt", d.interets);
    else h = '<header><h1>' + nom(d) + '</h1><p class="ti">' + esc(d.titre) + '</p><p class="co">' + contact(d, "  ·  ") + "</p></header>" + prof + '<div class="body"><main>' + blocExp(d) + "</main><aside>" + blocForm(d) + blocListe("Compétences", d.competences) + langues(d) + blocListe("Centres d'intérêt", d.interets) + "</aside></div>";
    return '<div class="cvp m-' + m + '" style="--c:' + c + '">' + h + "</div>";
  }

  /* ---------- vue ---------- */
  var etape = "modele";
  function vue() {
    var el = $("#v-cv"); if (!el) return;
    $$(".cv-steps button", el).forEach(function (b) { if (b.dataset.etape === etape) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
    var z = $("#cvZone");
    if (etape === "modele") {
      var demo = {}; Object.keys(EXEMPLE).forEach(function (k) { demo[k] = EXEMPLE[k]; }); demo.couleur = C.couleur;
      z.innerHTML = '<p class="cv-aide">Choisis un modèle. Tu pourras en changer à tout moment, tes infos restent.</p><div class="cv-modeles">' + MODELES.map(function (m) { demo.modele = m.id; return '<button type="button" class="cv-mod' + (C.modele === m.id ? " on" : "") + '" data-mod="' + m.id + '"><div class="cv-mini"><div class="cv-scale">' + cvHtml(demo) + '</div></div><b>' + m.nom + "</b></button>"; }).join("") + '</div><p class="cv-lab">Couleur</p><div class="cv-coul">' + COULEURS.map(function (c) { return '<button type="button" aria-label="Couleur" class="sw' + (C.couleur === c ? " on" : "") + '" data-coul="' + c + '" style="background:' + c + '"></button>'; }).join("") + '</div><button type="button" class="btn main" data-etape-go="infos">Continuer</button>';
    } else if (etape === "infos") {
      z.innerHTML = formHtml();
    } else {
      z.innerHTML = '<div class="cv-apercu" id="cvApercu"><div class="cv-page" id="cvPage">' + cvHtml(C) + '</div></div><div class="cv-act"><button type="button" class="btn main" id="cvPdf">Télécharger en PDF</button><div class="row2"><button type="button" class="btn ghost" data-etape-go="modele">Changer de modèle</button><button type="button" class="btn ghost" data-etape-go="infos">Modifier</button></div><button type="button" class="btn ghost" id="cvIaTout">✨ Améliorer tout mon CV avec l\'IA</button><p class="fine">Ton CV reste sur cet appareil.</p></div>';
      echelle();
    }
  }
  function echelle() { var a = $("#cvApercu"), p = $("#cvPage"); if (!a || !p) return; var k = a.clientWidth / 794; p.style.transform = "scale(" + k + ")"; a.style.height = Math.ceil(p.scrollHeight * k) + "px"; }
  window.addEventListener("resize", echelle);

  function champ(k, lab, ph, type) { return '<label class="cv-f"><span>' + lab + '</span><input data-k="' + k + '" type="' + (type || "text") + '" value="' + esc(C[k]) + '" placeholder="' + esc(ph || "") + '"></label>'; }
  function zone(k, lab, ph, ia) { return '<label class="cv-f"><span>' + lab + (ia ? '<button type="button" class="cv-ia" data-ia="' + ia + '">✨ Rédiger avec l\'IA</button>' : "") + '</span><textarea data-k="' + k + '" rows="3" placeholder="' + esc(ph || "") + '">' + esc(C[k]) + "</textarea></label>"; }
  function formHtml() {
    var h = '<div class="cv-cible"><label class="cv-f"><span>Le poste que tu vises</span><input data-k="cible" value="' + esc(C.cible) + '" placeholder="Ex. : assistante commerciale"></label><button type="button" class="btn dark" id="cvIaTout">✨ Remplir et améliorer avec l\'IA</button><p class="fine">Mets ce que tu sais, même en vrac : l\'IA reformule sans rien inventer.</p></div>';
    h += '<details class="cv-sec" open><summary>Toi</summary><div class="g2">' + champ("prenom", "Prénom") + champ("nom", "Nom") + "</div>" + champ("titre", "Titre du CV", "Ex. : Assistante commerciale") + '<div class="g2">' + champ("email", "E-mail", "", "email") + champ("tel", "Téléphone", "", "tel") + "</div>" + '<div class="g2">' + champ("ville", "Ville") + champ("lien", "Site ou LinkedIn (option)") + '</div><div class="cv-photo">' + (C.photo ? '<img src="' + C.photo + '" alt="Ta photo">' : "") + '<label class="btn ghost petit">' + (C.photo ? "Changer la photo" : "Ajouter une photo (option)") + '<input type="file" accept="image/*" id="cvPhoto" hidden></label>' + (C.photo ? '<button type="button" class="lien" id="cvPhotoDel">Retirer</button>' : "") + "</div></details>";
    h += '<details class="cv-sec" open><summary>Profil</summary>' + zone("profil", "En 2 ou 3 phrases, qui tu es", "Ex. : 5 ans dans la vente, à l'aise avec les clients...", "profil") + "</details>";
    h += '<details class="cv-sec" open><summary>Expériences</summary>' + C.experiences.map(function (x, i) {
      return '<div class="cv-item" data-i="' + i + '"><div class="g2">' + sub("experiences", i, "poste", "Poste", x.poste) + sub("experiences", i, "entreprise", "Entreprise", x.entreprise) + '</div><div class="g3">' + sub("experiences", i, "ville", "Ville", x.ville) + sub("experiences", i, "debut", "Début", x.debut, "2021") + (x.encours ? "" : sub("experiences", i, "fin", "Fin", x.fin, "2024")) + '</div><label class="cv-chk"><input type="checkbox" data-l="experiences" data-i="' + i + '" data-c="encours"' + (x.encours ? " checked" : "") + '> J\'y suis encore</label><label class="cv-f"><span>Ce que tu faisais<button type="button" class="cv-ia" data-ia="experience" data-i="' + i + '">✨ Rédiger avec l\'IA</button></span><textarea rows="3" data-l="experiences" data-i="' + i + '" data-c="desc" placeholder="Une tâche par ligne, même en vrac">' + esc(x.desc) + '</textarea></label><div class="cv-ops">' + (i ? '<button type="button" class="lien" data-up="experiences" data-i="' + i + '">Monter</button>' : "") + '<button type="button" class="lien rouge" data-del="experiences" data-i="' + i + '">Supprimer</button></div></div>';
    }).join("") + '<button type="button" class="btn ghost petit" data-add="experiences">+ Ajouter une expérience</button></details>';
    h += '<details class="cv-sec" open><summary>Formation</summary>' + C.formations.map(function (x, i) {
      return '<div class="cv-item">' + sub("formations", i, "diplome", "Diplôme", x.diplome) + '<div class="g2">' + sub("formations", i, "ecole", "École", x.ecole) + sub("formations", i, "annee", "Année", x.annee) + '</div><div class="cv-ops"><button type="button" class="lien rouge" data-del="formations" data-i="' + i + '">Supprimer</button></div></div>';
    }).join("") + '<button type="button" class="btn ghost petit" data-add="formations">+ Ajouter une formation</button></details>';
    h += '<details class="cv-sec" open><summary>Compétences et langues</summary>' + zone("competences", "Compétences (séparées par des virgules)", "Ex. : Pack Office, relation client", "competences") + zone("langues", "Langues (une par ligne)", "Ex. : Anglais : courant") + zone("interets", "Centres d'intérêt (option)", "Ex. : sport, lecture") + "</details>";
    return h + '<button type="button" class="btn main" data-etape-go="apercu">Voir mon CV</button>';
  }
  function sub(l, i, c, lab, v, ph) { return '<label class="cv-f"><span>' + lab + '</span><input data-l="' + l + '" data-i="' + i + '" data-c="' + c + '" value="' + esc(v) + '" placeholder="' + esc(ph || "") + '"></label>'; }

  /* ---------- événements ---------- */
  document.addEventListener("input", function (e) {
    var t = e.target; if (!t.closest || !t.closest("#v-cv")) return;
    if (t.dataset.k) { C[t.dataset.k] = t.value; save(); }
    else if (t.dataset.l) { var o = C[t.dataset.l][+t.dataset.i]; o[t.dataset.c] = t.type === "checkbox" ? t.checked : t.value; save(); if (t.type === "checkbox") vue(); }
  });
  document.addEventListener("change", function (e) {
    if (e.target.id !== "cvPhoto" || !e.target.files[0]) return;
    var f = e.target.files[0], r = new FileReader();
    r.onload = function () { var im = new Image(); im.onload = function () { var s = Math.min(1, 360 / Math.max(im.width, im.height)), cv = document.createElement("canvas"); cv.width = Math.round(im.width * s); cv.height = Math.round(im.height * s); cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height); C.photo = cv.toDataURL("image/jpeg", 0.85); save(); vue(); }; im.src = r.result; };
    r.readAsDataURL(f);
  });
  document.addEventListener("click", function (e) {
    var t = e.target, b;
    if ((b = t.closest("[data-cv-ouvrir]"))) { var m = b.dataset.cvOuvrir; if (m) C.modele = m; var p = b.dataset.cible; if (p && !C.cible) C.cible = p; if (p && !C.titre) C.titre = p; save(); etape = m ? "infos" : "modele"; V.go("cv"); vue(); return; }
    if (!t.closest("#v-cv")) return;
    if ((b = t.closest("[data-mod]"))) { C.modele = b.dataset.mod; save(); vue(); return; }
    if ((b = t.closest("[data-coul]"))) { C.couleur = b.dataset.coul; save(); vue(); return; }
    if ((b = t.closest("[data-etape]")) || (b = t.closest("[data-etape-go]"))) { etape = b.dataset.etape || b.dataset.etapeGo; vue(); window.scrollTo(0, 0); return; }
    if ((b = t.closest("[data-add]"))) { C[b.dataset.add].push(b.dataset.add === "experiences" ? { poste: "", entreprise: "", ville: "", debut: "", fin: "", encours: false, desc: "" } : { diplome: "", ecole: "", annee: "" }); save(); vue(); return; }
    if ((b = t.closest("[data-del]"))) { C[b.dataset.del].splice(+b.dataset.i, 1); save(); vue(); return; }
    if ((b = t.closest("[data-up]"))) { var L = C[b.dataset.up], i = +b.dataset.i, x = L[i]; L[i] = L[i - 1]; L[i - 1] = x; save(); vue(); return; }
    if (t.id === "cvPhotoDel") { C.photo = ""; save(); vue(); return; }
    if ((b = t.closest("[data-ia]"))) { ia(b.dataset.ia, +(b.dataset.i || 0), b); return; }
    if (t.closest("#cvIaTout")) { ia("tout", 0, t.closest("#cvIaTout")); return; }
    if (t.id === "cvPdf") { pdf(t); return; }
    if (t.id === "cvNouveau") { if (confirm("Effacer ce CV et repartir de zéro ?")) { var mo = C.modele, co = C.couleur; C = vide(); C.modele = mo; C.couleur = co; save(); etape = "infos"; vue(); } }
  });

  function ia(mode, i, btn) {
    var d = JSON.parse(JSON.stringify(C)); delete d.photo; delete d.modele; delete d.couleur;
    var txt = btn.textContent; btn.disabled = true; btn.textContent = "L'IA écrit...";
    V.call("cv_ia", { dev: V.S.dev, mode: mode, i: i, cible: C.cible || C.titre, cv: d }).then(function (j) {
      btn.disabled = false; btn.textContent = txt;
      if (j.error === "quota") return V.toast("Limite du jour atteinte. Reviens demain ou crée un compte.");
      if (!j.cv) return V.toast("L'IA n'a pas répondu, réessaie.");
      var n = j.cv;
      ["titre", "profil", "competences", "langues", "interets", "prenom", "nom", "email", "tel", "ville", "lien"].forEach(function (k) { if (typeof n[k] === "string" && (mode === "tout" || (mode === "profil" && k === "profil") || (mode === "competences" && k === "competences"))) C[k] = n[k]; });
      if (Array.isArray(n.competences)) C.competences = n.competences.join(", ");
      if (Array.isArray(n.experiences)) n.experiences.forEach(function (x, k) { if (!C.experiences[k] || !x) return; if (mode === "tout" || (mode === "experience" && k === i)) { if (Array.isArray(x.desc)) x.desc = x.desc.join("\n"); ["poste", "entreprise", "ville", "desc"].forEach(function (c) { if (typeof x[c] === "string" && x[c]) C.experiences[k][c] = x[c]; }); } });
      if (mode === "tout" && Array.isArray(n.formations)) n.formations.forEach(function (x, k) { if (C.formations[k] && x) ["diplome", "ecole"].forEach(function (c) { if (typeof x[c] === "string" && x[c]) C.formations[k][c] = x[c]; }); });
      save(); vue(); V.toast("C'est fait. Relis et modifie si besoin.");
    }).catch(function () { btn.disabled = false; btn.textContent = txt; V.toast("Pas de connexion. Réessaie."); });
  }

  var libs;
  function charge(src) { return new Promise(function (ok, ko) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = ko; document.head.appendChild(s); }); }
  function pdf(btn) {
    btn.disabled = true; btn.textContent = "Préparation du PDF...";
    if (!libs) libs = Promise.all([window.jspdf ? 1 : charge("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"), window.html2canvas ? 1 : charge("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js")]);
    libs.then(function () {
      var box = document.createElement("div"); box.style.cssText = "position:fixed;left:-9999px;top:0;width:794px"; box.innerHTML = cvHtml(C); document.body.appendChild(box);
      return window.html2canvas(box.firstChild, { scale: 2, backgroundColor: "#ffffff", useCORS: true }).then(function (cv) {
        document.body.removeChild(box);
        var J = window.jspdf.jsPDF, p = new J({ unit: "mm", format: "a4" }), pageH = Math.round(cv.width * 297 / 210), y = 0, n = 0;
        while (y < cv.height - 4) {
          var h = Math.min(pageH, cv.height - y), c2 = document.createElement("canvas"); c2.width = cv.width; c2.height = pageH;
          var g = c2.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c2.width, c2.height); g.drawImage(cv, 0, y, cv.width, h, 0, 0, cv.width, h);
          if (n) p.addPage(); p.addImage(c2.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, 210, 297); y += pageH; n++;
        }
        var nomf = ("CV " + (C.prenom || "") + " " + (C.nom || "")).trim().replace(/\s+/g, "-");
        p.save(nomf + ".pdf");
        btn.disabled = false; btn.textContent = "Télécharger en PDF";
      });
    }).catch(function () { btn.disabled = false; btn.textContent = "Télécharger en PDF"; V.toast("Impossible de créer le PDF. Vérifie ta connexion."); });
  }

  /* carte dans la discussion : choix rapide du modèle */
  window.VTT.cvCarte = function (cible) {
    var demo = {}; Object.keys(EXEMPLE).forEach(function (k) { demo[k] = EXEMPLE[k]; }); demo.couleur = C.couleur;
    return '<div class="outil cvcarte"><p class="ot">Choisis un modèle de CV</p><div class="cv-rail">' + MODELES.map(function (m) { demo.modele = m.id; return '<button type="button" class="cv-mod" data-cv-ouvrir="' + m.id + '" data-cible="' + esc(cible || "") + '"><div class="cv-mini"><div class="cv-scale">' + cvHtml(demo) + "</div></div><b>" + m.nom + "</b></button>"; }).join("") + '</div><p class="ap">Ensuite je te guide pour remplir, l\'IA t\'aide à rédiger et tu télécharges ton CV en PDF.</p><button type="button" class="btn main" data-cv-ouvrir="" data-cible="' + esc(cible || "") + '">Ouvrir le créateur de CV</button></div>';
  };
  function minis() { $$(".cv-mini").forEach(function (m) { var w = m.clientWidth; if (w) m.firstChild.style.setProperty("--k", w / 794); }); }
  new MutationObserver(function () { requestAnimationFrame(minis); }).observe(document.body, { childList: true, subtree: true });
  window.addEventListener("resize", minis);
  window.VTT.recharge = window.VTT.recharge || {};
  window.VTT.recharge.cv = function () { try { C = JSON.parse(localStorage.getItem(KEY)) || vide(); } catch (e) { C = vide(); } if (!document.getElementById("v-cv").hidden) vue(); };
  window.VTT.cvVue = vue;
})();
if (window.VTT && window.VTT.renderChat) { try { window.VTT.renderChat(); if (location.hash === "#cv") window.VTT.go("cv"); } catch (e) {} }

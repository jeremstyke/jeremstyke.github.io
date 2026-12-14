var $ = function (i) { return document.getElementById(i); };
var st = null, cur = null;
var TINTS = ["#2852b8", "#1d7a4b", "#b4472c", "#6b46c1", "#0e7490", "#a16207"];
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function tint(t) { var n = 0; for (var i = 0; i < t.length; i++) n += t.charCodeAt(i); return TINTS[n % TINTS.length]; }
function when(t) {
  var d = new Date(t), s = (Date.now() - d) / 1000;
  if (isNaN(d)) return ""; if (s < 60) return "now"; if (s < 3600) return Math.floor(s / 60) + " min";
  return d.toDateString() === new Date().toDateString() ? d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
function copy(txt, btn, label) {
  navigator.clipboard.writeText(txt).then(function () {
    btn.innerHTML = "Copied ✓"; btn.classList.add("done");
    setTimeout(function () { btn.innerHTML = label; btn.classList.remove("done"); }, 1500);
  });
}
function codeLabel(c) { return esc(c) + "<small>Click to copy</small>"; }
function live(ok) { $("live").className = ok ? "" : "off"; $("state").textContent = ok ? "Live" : "Offline"; }

function load() {
  if (cur) return;
  fetchBox(st.local).then(function (j) {
    live(true);
    var msgs = (j && j.msgs) || [], ul = $("list");
    $("empty").style.display = msgs.length ? "none" : "block";
    ul.innerHTML = "";
    msgs.forEach(function (m) {
      var nm = senderName(m.from), code = findCode((m.subject || "") + " " + (m.preview || ""));
      var li = document.createElement("li");
      if (st.seen.indexOf(m.id) < 0) li.className = "new";
      li.innerHTML = '<div class="av" style="background:' + tint(nm) + '">' + esc(nm.charAt(0).toUpperCase()) + '</div><div class="tx"><div class="top"><b>' + esc(nm) + "</b><span>" + when(m.at) + '</span></div><div class="subj">' + esc(m.subject || "(no subject)") + '</div><div class="prev">' + esc(m.preview) + "</div>" + (code ? '<button class="code">' + codeLabel(code) + "</button>" : "") + "</div>";
      if (code) { var b = li.querySelector(".code"); b.addEventListener("click", function (e) { e.stopPropagation(); copy(code, b, codeLabel(code)); }); }
      li.addEventListener("click", function () { open(m.id); });
      ul.appendChild(li);
    });
    setBadge(msgs.filter(function (m) { return st.seen.indexOf(m.id) < 0; }).length);
  }).catch(function () { live(false); });
}

function open(id) {
  cur = id;
  $("home").hidden = true; $("read").hidden = false;
  $("msubj").textContent = "Loading..."; $("mfrom").textContent = ""; $("mbody").textContent = ""; $("matts").innerHTML = ""; $("mcode").hidden = true;
  fetch(API + "/msg?a=" + encodeURIComponent(st.local) + "&id=" + id, { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (m) {
    if (!m || m.error) { $("msubj").textContent = "This email is no longer available."; return; }
    $("msubj").textContent = m.subject || "(no subject)";
    $("mfrom").textContent = (m.from || "") + "  ·  " + new Date(m.at).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
    var text = m.text || String(m.html || "").replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/gi, "").replace(/<br\s*\/?>|<\/p>|<\/div>|<\/tr>|<\/h\d>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\n{3,}/g, "\n\n");
    $("mbody").innerHTML = esc(text.trim()).replace(/https?:\/\/[^\s<"]+/g, function (u) { return '<a href="' + u + '" target="_blank" rel="noopener noreferrer">' + u + "</a>"; });
    var code = findCode((m.subject || "") + " \n " + text.slice(0, 3000));
    if (code) { var b = $("mcode"); b.hidden = false; b.innerHTML = codeLabel(code); b.onclick = function () { copy(code, b, codeLabel(code)); }; }
    (m.atts || []).forEach(function (a) {
      var l = document.createElement("a"); l.href = API + "/att?a=" + encodeURIComponent(st.local) + "&id=" + a.id; l.target = "_blank"; l.textContent = "📎 " + a.name; $("matts").appendChild(l);
    });
    if (st.seen.indexOf(id) < 0) { st.seen.push(id); chrome.storage.local.set({ seen: st.seen.slice(-300) }); }
  }).catch(function () { $("msubj").textContent = "Could not load this email."; });
}
function back() { cur = null; $("read").hidden = true; $("home").hidden = false; load(); }

getState().then(function (s) {
  st = s;
  $("local").textContent = st.local;
  $("tg").href = BOT;
  var full = function () { return st.local + "@" + DOMAIN; };
  $("copy").addEventListener("click", function () { copy(full(), $("copy"), "Copy address"); });
  $("addr").addEventListener("click", function () { copy(full(), $("copy"), "Copy address"); });
  $("new").addEventListener("click", function () {
    st.local = rnd(); st.seen = []; st.notified = [];
    chrome.storage.local.set({ local: st.local, seen: [], notified: [] });
    $("local").textContent = st.local; load();
  });
  $("back").addEventListener("click", back);
  $("del").addEventListener("click", function () {
    if (!cur) return;
    fetch(API + "/del?a=" + encodeURIComponent(st.local) + "&id=" + cur, { method: "POST" }).finally(back);
  });
  load();
  setInterval(load, 5000);
});

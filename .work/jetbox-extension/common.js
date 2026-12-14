// Jetbox Mail extension, English only (14 Dec 2026). Same server as the Telegram bot and the iPhone app.
var API = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/tmail";
var DOMAIN = "jetboxmail.com";
var BOT = "https://t.me/JetboxMailBot?start=src_chromeext";

function rnd() {
  var c = "abcdefghijkmnpqrstuvwxyz23456789", s = "", a = new Uint32Array(10);
  crypto.getRandomValues(a);
  for (var i = 0; i < 10; i++) s += c[a[i] % c.length];
  return s;
}
function getState() {
  return chrome.storage.local.get(["local", "seen", "notified"]).then(function (st) {
    if (!st.local) {
      st.local = rnd(); st.seen = []; st.notified = [];
      return chrome.storage.local.set({ local: st.local, seen: [], notified: [] }).then(function () { return st; });
    }
    st.seen = st.seen || []; st.notified = st.notified || [];
    return st;
  });
}
function fetchBox(local) {
  return fetch(API + "/box?a=" + encodeURIComponent(local), { cache: "no-store" }).then(function (r) { return r.json(); });
}
function findCode(t) {
  t = String(t || "");
  var near = t.match(/(?:code|otp|pin|verification|password|passcode|token)[^\w\n]{0,20}(?:is|:)?\s*([A-Z0-9]{4,8})\b/i);
  if (near && /\d/.test(near[1])) return near[1];
  var d = t.match(/(?:^|[^\d#\/.:,-])(\d{4,8})(?!\d)(?![\/.:,-]\d)/);
  return d && !/^(19|20)\d{2}$/.test(d[1]) ? d[1] : null;
}
function senderName(f) {
  var m = String(f || "").match(/^\s*"?([^"<]+?)"?\s*</);
  return (m ? m[1] : String(f || "")).trim() || "New email";
}
function setBadge(n) {
  chrome.action.setBadgeBackgroundColor({ color: "#FFD23F" });
  if (chrome.action.setBadgeTextColor) chrome.action.setBadgeTextColor({ color: "#16213b" });
  chrome.action.setBadgeText({ text: n > 0 ? String(n > 99 ? "99+" : n) : "" });
}

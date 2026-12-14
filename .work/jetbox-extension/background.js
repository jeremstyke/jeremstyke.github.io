importScripts("common.js");

// Every minute: unread count on the icon, and a notification for each new email.
function check() {
  return getState().then(function (st) {
    return fetchBox(st.local).then(function (j) {
      var msgs = (j && j.msgs) || [];
      setBadge(msgs.filter(function (m) { return st.seen.indexOf(m.id) < 0; }).length);
      var fresh = msgs.filter(function (m) { return st.notified.indexOf(m.id) < 0 && st.seen.indexOf(m.id) < 0; });
      fresh.slice(0, 3).forEach(function (m) {
        var code = findCode((m.subject || "") + " " + (m.preview || ""));
        chrome.notifications.create("m" + m.id, { type: "basic", iconUrl: "icons/128.png", title: senderName(m.from), message: (code ? "Code " + code + " · " : "") + (m.subject || "(no subject)") });
      });
      if (fresh.length) chrome.storage.local.set({ notified: msgs.map(function (m) { return m.id; }).slice(0, 200) });
    });
  }).catch(function () {});
}
function start() { chrome.alarms.create("box", { periodInMinutes: 1 }); check(); }
chrome.runtime.onInstalled.addListener(start);
chrome.runtime.onStartup.addListener(start);
chrome.alarms.onAlarm.addListener(function (a) { if (a.name === "box") check(); });
chrome.notifications.onClicked.addListener(function (id) { chrome.notifications.clear(id); if (chrome.action.openPopup) chrome.action.openPopup().catch(function () {}); });

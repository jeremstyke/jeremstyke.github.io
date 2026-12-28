/* SurfSwap : appels au serveur et session */
(function () {
  var API = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/hitloop";
  var KEY = "surfswap.t";
  function tok() { try { return localStorage.getItem(KEY) || ""; } catch (e) { return ""; } }
  function setTok(t) { try { t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY); } catch (e) {} }
  function call(action, data) {
    var body = Object.assign({ action: action, t: tok() }, data || {});
    return fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return { error: "Server error. Try again." }; }); })
      .catch(function () { return { error: "Network problem. Check your connection and try again." }; })
      .then(function (j) { if (j && j.relogin) setTok(""); return j || {}; });
  }
  window.HL = { call: call, tok: tok, setTok: setTok };
})();

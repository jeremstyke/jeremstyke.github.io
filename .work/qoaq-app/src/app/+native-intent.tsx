// 19 déc 2026 : un lien Qui offre à qui reçu (WhatsApp, SMS, e-mail) s'ouvre dans l'appli, sur le bon écran.
// Liens du site (https://qui-offre-a-qui.fr/#r=...&p=..., /liste-d-envies/#l=...) et lien du bandeau (quioffreaqui://ouvrir?u=...).
export function redirectSystemPath({ path }: { path: string; initial: boolean }) {
  try {
    let u = path || "";
    const m = u.match(/[?&]u=([^&#]+)/);
    if (/^quioffreaqui:\/\/ouvrir/.test(u) && m) u = decodeURIComponent(m[1]);
    const r = u.match(/[#&]r=([^&]+)/);
    if (r) {
      const p = u.match(/[#&]p=(\d+\.\d+\.[a-f0-9]{16})/);
      return `/resultat?r=${encodeURIComponent(r[1])}${p ? `&p=${p[1]}` : ""}`;
    }
    const l = u.match(/liste-d-envies\/?#l=([a-z0-9]{8})/);
    if (l) return `/voir-liste?l=${l[1]}`;
    if (/^https?:\/\//.test(u)) return "/";
    return path;
  } catch {
    return "/";
  }
}

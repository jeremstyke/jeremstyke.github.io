// Couleurs et polices de One Planet Tap : nuit spatiale, or pour les points, cyan pour l'énergie.
export const C = {
  space: "#070B1F", deep: "#0E1533", panel: "#141D42", line: "#25305E", line2: "#34407A",
  text: "#EEF2FF", soft: "#A4AED6", mute: "#7480B0",
  gold: "#FFC83D", goldDeep: "#E39B00", cyan: "#45E0FF", green: "#4BE38F", red: "#FF5D73", violet: "#8B6CFF",
};
export const F = { display: "LilitaOne_400Regular", body: "Nunito_700Bold", bodyX: "Nunito_900Black", reg: "Nunito_600SemiBold" };
export const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
export const short = (n: number) => n >= 1e9 ? (n / 1e9).toFixed(1).replace(/\.0$/, "") + "B" : n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M" : n >= 1e4 ? Math.round(n / 1e3) + "K" : fmt(n);

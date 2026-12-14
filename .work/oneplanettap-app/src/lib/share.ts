import { State } from "./api";
import { NAME, flag } from "./countries";
export const STORE = "https://jeremstyke.github.io/oneplanettap/";
export function shareText(s: State) {
  const cc = s.country.cc;
  return `${flag(cc)} ${NAME[cc]} is #${s.country.rank} on One Planet Tap! Every tap on the planet scores a point for your country. Come tap for ${NAME[cc]}: ${STORE}`;
}

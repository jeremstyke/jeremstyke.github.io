// Réflexion : palette et polices.
export const C = {
  bg: "#EEF0F8", card: "#FFFFFF", ink: "#151937", soft: "#5B6185", mist: "#9AA0BD", line: "#DCDFEC",
  night: "#151937", gold: "#FFC43D", flame: "#FF6A3D",
  l: "#4B5BFF", m: "#A04DFF", c: "#FF7A2F", w: "#14A86B",
};
export const F = { title: "Fraunces_700Bold", titleI: "Fraunces_700Bold_Italic", body: "Manrope_500Medium", bold: "Manrope_800ExtraBold", semi: "Manrope_700Bold" };
export type K = "l" | "m" | "c" | "w";
export const KEYS: K[] = ["l", "m", "c", "w"];
export const INFO: Record<K, { nom: string; court: string; regle: string; emoji: string; carre: string }> = {
  l: { nom: "Logique", court: "Trouvez le nombre qui suit", regle: "Chaque suite de nombres cache une règle. Trouvez le nombre suivant. 3 suites.", emoji: "🧩", carre: "🟦" },
  m: { nom: "Mémoire", court: "Retenez les cases allumées", regle: "Des cases s'allument quelques secondes. Touchez ensuite les mêmes cases. 3 manches, de plus en plus dures.", emoji: "🧠", carre: "🟪" },
  c: { nom: "Calcul", court: "45 secondes de calcul mental", regle: "Répondez au plus de calculs possible en 45 secondes. Une erreur ne coûte rien, sauf du temps.", emoji: "⚡", carre: "🟧" },
  w: { nom: "Mots", court: "Remettez les lettres en ordre", regle: "Les lettres d'un mot ont été mélangées. Touchez-les dans le bon ordre. 3 mots.", emoji: "🔤", carre: "🟩" },
};

// 13 déc 2026 (Jeremy) : plus d'achat dans l'appli, tout est gratuit pour tout le monde, financé par la pub.
// usePro renvoie toujours pro: true, donc tout est débloqué (10 modèles, 8 couleurs, 20 CV, lettres illimitées, export Word).
// La pub ne dépend plus de ce statut (voir pubs.tsx).
import React from "react";
export const usePro = () => ({ pro: true, charge: true });
export function ProProvider({ children }: { children: React.ReactNode }) { return <>{children}</>; }

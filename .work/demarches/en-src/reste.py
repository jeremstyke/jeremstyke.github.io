# Liste les chaînes qui ressemblent encore à du français dans un script
import sys,re
W=r"\b(le|la|les|des|du|un|une|vos|votre|vous|pour|avec|sur|dans|est|pas|et|ou|au|aux|ce|cette|mon|ma|mes|de|à|ici|plus|jour|fichier|fichiers|Choisir|Réduire|Ajouter|Télécharger|Envoyer|Supprimer|Copier|Retirer|Annuler|Fermer|Valider|Suivant|Retour|Erreur|Oui|Non)\b"
FR=re.compile(r"[àâçéèêëîïôûùüÿœ]|"+W,re.I)
for f in sys.argv[1:]:
    s=open(f).read()
    s=re.sub(r'/\*.*?\*/','',s,flags=re.S); s=re.sub(r'(?m)^\s*//.*$','',s); s=re.sub(r'(?<=[;{}),])\s*//[^\n]*','',s)
    n=0
    for m in re.finditer(r"'((?:[^'\\\n]|\\.)*)'|\"((?:[^\"\\\n]|\\.)*)\"",s):
        t=m.group(1) if m.group(1) is not None else m.group(2)
        txt=re.sub(r'<[^>]+>',' ',t)
        if re.search(r'[A-Za-zÀ-ÿ]{2}',txt) and FR.search(txt) and not re.match(r'^[/.\w-]+$',t): print(repr(t)[:300]); n+=1
    print('##',f,n)

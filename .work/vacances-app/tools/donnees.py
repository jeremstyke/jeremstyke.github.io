# Dates officielles du calendrier scolaire (data.education.gouv.fr, jeu fr-en-calendrier-scolaire, lu le 18 déc 2026).
# Convention : d = premier jour sans classe (date locale), f = jour de la reprise (None si pas encore publié).
# Génère src/lib/vacdata.ts (appli) et targets/widget/Donnees.swift (widget).
import json, os
Z = {}
def per(zone, an, *items): Z.setdefault(zone, []).extend([dict(an=an, n=n, d=d, f=f) for n, d, f in items])
noel26 = ("Noël", "2026-12-19", "2027-01-04")
per("A", "2026-2027", ("Toussaint", "2026-10-17", "2026-11-02"), noel26, ("Hiver", "2027-02-13", "2027-03-01"), ("Printemps", "2027-04-10", "2027-04-26"), ("Pont de l'Ascension", "2027-05-07", "2027-05-10"), ("Été", "2027-07-03", "2027-09-02"))
per("A", "2027-2028", ("Toussaint", "2027-10-23", "2027-11-08"), ("Noël", "2027-12-18", "2028-01-03"), ("Hiver", "2028-02-19", "2028-03-06"), ("Printemps", "2028-04-22", "2028-05-09"), ("Pont de l'Ascension", "2028-05-25", "2028-05-29"), ("Été", "2028-07-04", None))
per("B", "2026-2027", ("Toussaint", "2026-10-17", "2026-11-02"), noel26, ("Hiver", "2027-02-20", "2027-03-08"), ("Printemps", "2027-04-17", "2027-05-03"), ("Pont de l'Ascension", "2027-05-07", "2027-05-10"), ("Été", "2027-07-03", "2027-09-02"))
per("B", "2027-2028", ("Toussaint", "2027-10-23", "2027-11-08"), ("Noël", "2027-12-18", "2028-01-03"), ("Hiver", "2028-02-05", "2028-02-21"), ("Printemps", "2028-04-08", "2028-04-24"), ("Pont de l'Ascension", "2028-05-25", "2028-05-29"), ("Été", "2028-07-04", None))
per("C", "2026-2027", ("Toussaint", "2026-10-17", "2026-11-02"), noel26, ("Hiver", "2027-02-06", "2027-02-22"), ("Printemps", "2027-04-03", "2027-04-19"), ("Pont de l'Ascension", "2027-05-07", "2027-05-10"), ("Été", "2027-07-03", "2027-09-02"))
per("C", "2027-2028", ("Toussaint", "2027-10-23", "2027-11-08"), ("Noël", "2027-12-18", "2028-01-03"), ("Hiver", "2028-02-12", "2028-02-28"), ("Printemps", "2028-04-15", "2028-05-02"), ("Pont de l'Ascension", "2028-05-25", "2028-05-29"), ("Été", "2028-07-04", None))
per("Corse", "2026-2027", ("Toussaint", "2026-10-17", "2026-11-02"), noel26, ("Hiver", "2027-02-13", "2027-03-01"), ("Printemps", "2027-04-10", "2027-04-26"), ("Pont de l'Ascension", "2027-05-07", "2027-05-10"))
per("Guadeloupe", "2026-2027", ("Toussaint", "2026-10-17", "2026-11-03"), noel26, ("Carnaval", "2027-02-06", "2027-02-22"), ("Pâques", "2027-03-25", "2027-04-12"))
per("Martinique", "2026-2027", ("Toussaint", "2026-10-20", "2026-11-03"), noel26, ("Carnaval", "2027-02-06", "2027-02-22"), ("Pâques", "2027-03-24", "2027-04-01"), ("Pont de l'Ascension", "2027-05-06", "2027-05-10"))
per("Guyane", "2026-2027", ("Toussaint", "2026-10-17", "2026-11-03"), noel26, ("Carnaval", "2027-02-06", "2027-02-18"), ("Pâques", "2027-03-25", "2027-04-12"), ("Pont de l'Ascension", "2027-04-29", "2027-05-10"))
per("Réunion", "2026-2027", ("Après la 1re période", "2026-10-10", "2026-10-26"), ("Été austral", "2026-12-19", "2027-02-01"), ("Après la 3e période", "2027-03-16", "2027-03-30"), ("Après la 4e période", "2027-05-05", "2027-05-19"), ("Hiver austral", "2027-07-03", None))
per("Mayotte", "2026-2027", ("Toussaint", "2026-10-10", "2026-10-26"), ("Noël", "2026-12-12", "2027-01-11"), ("Carnaval", "2027-02-20", "2027-03-08"), ("Printemps", "2027-04-30", "2027-05-18"), ("Été", "2027-07-10", "2027-08-23"))
per("Mayotte", "2027-2028", ("Toussaint", "2027-10-09", "2027-10-25"), ("Noël", "2027-12-11", "2028-01-10"), ("Carnaval", "2028-02-19", "2028-03-06"), ("Printemps", "2028-04-29", "2028-05-15"), ("Été", "2028-07-08", "2028-08-21"))
per("Saint-Pierre-et-Miquelon", "2026-2027", ("Toussaint", "2026-10-20", "2026-11-02"), ("Noël", "2026-12-18", "2027-01-04"), ("Hiver", "2027-02-19", "2027-03-08"), ("Printemps", "2027-04-16", "2027-05-03"), ("Pont de l'Ascension", "2027-05-05", "2027-05-10"), ("Été", "2027-07-01", None))
per("Polynésie", "2026-2027", ("Septembre", "2026-09-12", "2026-09-21"), ("Novembre", "2026-10-24", "2026-11-09"), ("Noël", "2026-12-12", "2027-01-11"), ("Février", "2027-02-13", "2027-02-22"), ("Pâques", "2027-03-27", "2027-04-12"), ("Mai", "2027-05-15", "2027-05-24"), ("Grandes vacances", "2027-07-02", "2027-08-24"))
per("Polynésie", "2027-2028", ("Septembre", "2027-09-25", "2027-10-04"), ("Novembre", "2027-11-06", "2027-11-15"), ("Noël", "2027-12-18", "2028-01-17"), ("Février", "2028-02-19", "2028-03-06"), ("Pâques", "2028-04-08", "2028-04-18"), ("Mai", "2028-05-20", "2028-05-29"), ("Grandes vacances", "2028-07-07", "2028-08-22"))

ACAD = {  # académie : (zone, départements)
 "Aix-Marseille": ("B", "04 05 13 84"), "Amiens": ("B", "02 60 80"), "Besançon": ("A", "25 39 70 90"), "Bordeaux": ("A", "24 33 40 47 64"),
 "Clermont-Ferrand": ("A", "03 15 43 63"), "Corse": ("Corse", "2A 2B"), "Créteil": ("C", "77 93 94"), "Dijon": ("A", "21 58 71 89"),
 "Grenoble": ("A", "07 26 38 73 74"), "Lille": ("B", "59 62"), "Limoges": ("A", "19 23 87"), "Lyon": ("A", "01 42 69"),
 "Montpellier": ("C", "11 30 34 48 66"), "Nancy-Metz": ("B", "54 55 57 88"), "Nantes": ("B", "44 49 53 72 85"), "Nice": ("B", "06 83"),
 "Normandie": ("B", "14 27 50 61 76"), "Orléans-Tours": ("B", "18 28 36 37 41 45"), "Paris": ("C", "75"), "Poitiers": ("A", "16 17 79 86"),
 "Reims": ("B", "08 10 51 52"), "Rennes": ("B", "22 29 35 56"), "Strasbourg": ("B", "67 68"), "Toulouse": ("C", "09 12 31 32 46 65 81 82"),
 "Versailles": ("C", "78 91 92 95"), "Guadeloupe": ("Guadeloupe", "971"), "Martinique": ("Martinique", "972"), "Guyane": ("Guyane", "973"),
 "Réunion": ("Réunion", "974"), "Saint-Pierre-et-Miquelon": ("Saint-Pierre-et-Miquelon", "975"), "Mayotte": ("Mayotte", "976"), "Polynésie": ("Polynésie", "987"),
}
NOMS = {"01":"Ain","02":"Aisne","03":"Allier","04":"Alpes-de-Haute-Provence","05":"Hautes-Alpes","06":"Alpes-Maritimes","07":"Ardèche","08":"Ardennes","09":"Ariège","10":"Aube","11":"Aude","12":"Aveyron","13":"Bouches-du-Rhône","14":"Calvados","15":"Cantal","16":"Charente","17":"Charente-Maritime","18":"Cher","19":"Corrèze","2A":"Corse-du-Sud","2B":"Haute-Corse","21":"Côte-d'Or","22":"Côtes-d'Armor","23":"Creuse","24":"Dordogne","25":"Doubs","26":"Drôme","27":"Eure","28":"Eure-et-Loir","29":"Finistère","30":"Gard","31":"Haute-Garonne","32":"Gers","33":"Gironde","34":"Hérault","35":"Ille-et-Vilaine","36":"Indre","37":"Indre-et-Loire","38":"Isère","39":"Jura","40":"Landes","41":"Loir-et-Cher","42":"Loire","43":"Haute-Loire","44":"Loire-Atlantique","45":"Loiret","46":"Lot","47":"Lot-et-Garonne","48":"Lozère","49":"Maine-et-Loire","50":"Manche","51":"Marne","52":"Haute-Marne","53":"Mayenne","54":"Meurthe-et-Moselle","55":"Meuse","56":"Morbihan","57":"Moselle","58":"Nièvre","59":"Nord","60":"Oise","61":"Orne","62":"Pas-de-Calais","63":"Puy-de-Dôme","64":"Pyrénées-Atlantiques","65":"Hautes-Pyrénées","66":"Pyrénées-Orientales","67":"Bas-Rhin","68":"Haut-Rhin","69":"Rhône","70":"Haute-Saône","71":"Saône-et-Loire","72":"Sarthe","73":"Savoie","74":"Haute-Savoie","75":"Paris","76":"Seine-Maritime","77":"Seine-et-Marne","78":"Yvelines","79":"Deux-Sèvres","80":"Somme","81":"Tarn","82":"Tarn-et-Garonne","83":"Var","84":"Vaucluse","85":"Vendée","86":"Vienne","87":"Haute-Vienne","88":"Vosges","89":"Yonne","90":"Territoire de Belfort","91":"Essonne","92":"Hauts-de-Seine","93":"Seine-Saint-Denis","94":"Val-de-Marne","95":"Val-d'Oise","971":"Guadeloupe","972":"Martinique","973":"Guyane","974":"La Réunion","975":"Saint-Pierre-et-Miquelon","976":"Mayotte","987":"Polynésie française"}
DEPTS = []
for acad, (zone, ds) in ACAD.items():
    for c in ds.split():
        DEPTS.append(dict(c=c, n=NOMS[c], a=acad, z=zone))
DEPTS.sort(key=lambda x: (len(x["c"]) > 2, x["c"]))
assert len(DEPTS) == 103, len(DEPTS)
ici = os.path.dirname(os.path.abspath(__file__)) + "/.."
open(ici + "/src/lib/vacdata.ts", "w").write("// Généré par tools/donnees.py (ne pas modifier à la main).\nexport type Per = { an: string; n: string; d: string; f: string | null };\nexport const VAC: Record<string, Per[]> = " + json.dumps(Z, ensure_ascii=False) + ";\nexport type Dep = { c: string; n: string; a: string; z: string };\nexport const DEPTS: Dep[] = " + json.dumps(DEPTS, ensure_ascii=False) + ";\nexport const MAJ = \"18 décembre 2026\";\n")
sw = ["// Généré par tools/donnees.py (ne pas modifier à la main).", "import Foundation", "", "struct Per { let n: String; let d: String; let f: String? }", "", "let VAC: [String: [Per]] = ["]
for z, ps in Z.items():
    sw.append('  "%s": [' % z)
    for p in ps:
        sw.append('    Per(n: "%s", d: "%s", f: %s),' % (p["n"].replace('"', '\\"'), p["d"], '"%s"' % p["f"] if p["f"] else "nil"))
    sw.append("  ],")
sw.append("]")
open(ici + "/targets/widget/Donnees.swift", "w").write("\n".join(sw) + "\n")
print("ok", sum(len(v) for v in Z.values()), "périodes,", len(DEPTS), "départements")

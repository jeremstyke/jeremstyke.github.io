# Crée les certificats Apple de l'appli (certificat de distribution et profil App Store) une seule fois,
# en répondant « oui » aux questions d'eas-cli. Apple est contacté avec la clé App Store Connect (variables EXPO_ASC_*).
import sys, pexpect

cmd = "npx --yes eas-cli@latest credentials:configure-build --platform ios --profile production"
p = pexpect.spawn("/bin/bash", ["-lc", cmd], encoding="utf-8", timeout=600, dimensions=(50, 200))
p.logfile_read = sys.stdout
refus = ["Apple ID", "Password", "mot de passe", "2FA", "six-digit"]
while True:
    i = p.expect([r"\(Y/n\)", r"\(y/N\)", r"›", r"\?", pexpect.EOF, pexpect.TIMEOUT])
    avant = (p.before or "")[-300:]
    if i == 4:
        break
    if i == 5:
        print("\n::error::Temps dépassé"); sys.exit(1)
    if any(r.lower() in avant.lower() for r in refus):
        print("\n::error::eas-cli demande un identifiant Apple : arrêt (la clé App Store Connect devrait suffire)"); sys.exit(1)
    if i in (0, 1):
        p.sendline("y")
    else:
        p.send("\r")
p.close()
sys.exit(p.exitstatus or 0)

# Crée les certificats Apple de l'appli (certificat de distribution et profil App Store) une seule fois,
# en répondant « oui » aux questions d'eas-cli. Apple est contacté avec la clé App Store Connect (variables EXPO_ASC_*).
import re, sys, pexpect

cmd = "npx --yes eas-cli@latest credentials:configure-build --platform ios --profile production"
p = pexpect.spawn("/bin/bash", ["-lc", cmd], encoding="utf-8", timeout=600, dimensions=(50, 200))
journal = []
class Log:
    def write(self, s):
        journal.append(s)
    def flush(self): pass
p.logfile_read = Log()
def montrer():
    txt = re.sub(r"\x1b\[[0-9;?]*[a-zA-Z]", "", "".join(journal))
    for l in txt.splitlines():
        if l.strip() and len(l) < 400:
            print(l)
    journal.clear()
code = 0
while True:
    i = p.expect([r"\(Y/n\)", r"\(y/N\)", r"Apple ID:", r"[Pp]assword", r"❯", pexpect.EOF, pexpect.TIMEOUT])
    montrer()
    if i == 5:
        break
    if i == 6:
        print("::error::Temps dépassé"); code = 1; break
    if i in (2, 3):
        print("::error::eas-cli demande un identifiant Apple"); code = 1; break
    if i in (0, 1):
        p.sendline("y")
    else:
        p.send("\r")
p.close()
sys.exit(code or (p.exitstatus or 0))

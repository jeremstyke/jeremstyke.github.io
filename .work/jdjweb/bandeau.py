# -*- coding: utf-8 -*-
# 2 janv. 2027 (Jeremy : « tous les sites sur JDJ doivent avoir le bandeau, même calibre ») :
# le même bandeau noir « JDJWeb » que sur les sous-sites de jdjweb.app (voir BAR_CSS dans app.py), pour les sites sur leur propre domaine.
# HTML statique (jetboxmail.com) et JS (CVLibre, Qui offre à qui), même rendu au pixel près.
CSS = ('.jdj-top{display:flex;align-items:center;justify-content:space-between;gap:12px;background:#14161B;padding:0 14px;height:30px;'
       'font:400 12.5px/1 system-ui,-apple-system,"Segoe UI",sans-serif;position:relative;z-index:2147483000}'
       '.jdj-top a{color:#fff!important;text-decoration:none!important;display:inline-flex;align-items:center;gap:7px}'
       '.jdj-top a:hover span,.jdj-top a:focus-visible span{text-decoration:underline!important}'
       '.jdj-top a:focus-visible{outline:2px solid #8FA8FF;outline-offset:2px;border-radius:4px}'
       '.jdj-top b{display:grid;place-items:center;width:17px;height:17px;border-radius:5px;background:#2F5BEA;font-size:10px;font-weight:800}'
       '.jdj-top strong{font-weight:700;letter-spacing:.01em}.jdj-top .jdj-tous{color:#C9CEDA!important}'
       '.jdj-menu{display:flex;gap:14px}@media(max-width:360px){.jdj-menu{gap:10px}}'
       '@media print{.jdj-top{display:none}}')
HOST = 'https://jdjweb.app'

def html(en=False):
    a = HOST + ('/en/' if en else '/')
    L = [('Apps' if en else 'Applis', a + '#applis'), ('Web tools' if en else 'Outils web', a + '#sites'), ('Blog', HOST + ('/en/blog/' if en else '/blog/'))]
    return ('<!--jdj-top--><div class="jdj-top"><style>' + CSS + '</style><a href="%s" aria-label="JDJWeb"><b>J</b><strong>JDJWeb</strong></a>' % a +
            '<nav class="jdj-menu">' + ''.join('<a class="jdj-tous" href="%s"><span>%s</span></a>' % (u, n) for n, u in L) + '</nav></div><!--/jdj-top-->')

def js():
    return ('/* Bandeau JDJWeb (2 janv. 2027) : même bandeau que sur tous les sites de jdjweb.app */\n'
            '(function(){try{if(document.querySelector(".jdj-top")||!document.body)return;'
            'var en=/^en/i.test(document.documentElement.lang||""),a="' + HOST + '/"+(en?"en/":""),d=document.createElement("div");d.className="jdj-top";'
            'd.innerHTML="<style>' + CSS.replace('"', '\\"') + '</style><a href=\\""+a+"\\" aria-label=\\"JDJWeb\\"><b>J</b><strong>JDJWeb</strong></a>'
            '<nav class=\\"jdj-menu\\"><a class=\\"jdj-tous\\" href=\\""+a+"#applis\\"><span>"+(en?"Apps":"Applis")+"</span></a>'
            '<a class=\\"jdj-tous\\" href=\\""+a+"#sites\\"><span>"+(en?"Web tools":"Outils web")+"</span></a>'
            '<a class=\\"jdj-tous\\" href=\\""+a+"blog/\\"><span>Blog</span></a></nav>";'
            'document.body.insertBefore(d,document.body.firstChild)}catch(e){}})();\n')

if __name__ == '__main__':
    import sys
    print(js() if sys.argv[1:] == ['js'] else html())

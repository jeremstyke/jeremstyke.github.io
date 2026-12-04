(function(){
var K="dm_demarches",KP="dm_personnes",KD="dm_suppr",KM="dm_rappel_mail",P=["Moi"],D=[],F="",cloud=null,tSync=0,API="https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/dm-rappels",G=__GUIDES__,L=[];
try{L=JSON.parse(localStorage.getItem(K)||"[]");P=JSON.parse(localStorage.getItem(KP)||"[\"Moi\"]");D=JSON.parse(localStorage.getItem(KD)||"[]")}catch(e){}
if(!P.length)P=["Moi"];L.forEach(function(x){if(!x.id)x.id=(x.c||Date.now()).toString(36);if(!x.p)x.p="Moi";if(!x.u)x.u=x.c||1});
try{F=sessionStorage.getItem("dm_filtre")||""}catch(e){}if(F&&P.indexOf(F)<0)F="";
function save(x){if(x)x.u=Date.now();try{localStorage.setItem(K,JSON.stringify(L));localStorage.setItem(KP,JSON.stringify(P));localStorage.setItem(KD,JSON.stringify(D.slice(-300)))}catch(e){}
if(cloud){clearTimeout(tSync);tSync=setTimeout(pousser,1500)}}
function fusion(o){if(!o||!o.L)return;var m={};L.forEach(function(x){m[x.id]=x});(o.D||[]).forEach(function(i){if(D.indexOf(i)<0)D.push(i)});
o.L.forEach(function(y){if(!y||!y.id)return;var x=m[y.id];if(!x||(y.u||0)>(x.u||0))m[y.id]=y});
L=Object.keys(m).map(function(k){return m[k]}).filter(function(x){return D.indexOf(x.id)<0});
(o.P||[]).forEach(function(p){if(P.indexOf(p)<0&&D.indexOf("p:"+p)<0)P.push(p)});P=P.filter(function(p){return D.indexOf("p:"+p)<0});if(P.indexOf("Moi")<0)P.unshift("Moi");L.forEach(function(x){if(P.indexOf(x.p)<0)P.push(x.p)})}
function pousser(){if(!cloud||!window.dmSuivi)return;window.dmSuivi.garder({v:1,at:Date.now(),L:L,D:D.slice(-300),P:P},cloud.ids).then(function(id){if(id){cloud.ids=[id];etat("☁️ Synchronisé avec votre compte, sur tous vos appareils.")}})}
function etat(t){var e=document.getElementById("md-sync");if(e)e.innerHTML=t}
function hit(t){try{window.dmHit&&window.dmHit("pdf","outil:mon-dossier:"+t)}catch(e){}}
function esc(s){return String(s||"").replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function jours(d){if(!d)return null;var t=new Date(d+"T12:00:00"),n=new Date();n.setHours(12,0,0,0);return Math.round((t-n)/864e5)}
function fr(d){return new Date(d+"T12:00:00").toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"})}
function auj(){var n=new Date();return n.getFullYear()+"-"+("0"+(n.getMonth()+1)).slice(-2)+"-"+("0"+n.getDate()).slice(-2)}
function msg(t,err){var m=document.getElementById("md-m");m.textContent=t;m.className="md-msg"+(err?" err":"");m.hidden=!t}
function api(b){return fetch(API,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(b)}).then(function(r){return r.json().catch(function(){return{ok:false}})})}
function oubli(x){if(x.rt){api({action:"suppr",tok:x.rt}).catch(function(){});delete x.rt;delete x.rc}}
function ics(x){var d=x.dl.replace(/-/g,""),u=Date.now()+"-"+Math.random().toString(36).slice(2)+"@pdfdemarches.fr",st=new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d+/,"");
var nx=new Date(x.dl+"T12:00:00");nx.setDate(nx.getDate()+1);var e=nx.toISOString().slice(0,10).replace(/-/g,"");
var tx=(x.o+" : "+x.t).replace(/[,;\\]/g," ");
var s=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//PDF Demarches//Mon dossier//FR","BEGIN:VEVENT","UID:"+u,"DTSTAMP:"+st,"DTSTART;VALUE=DATE:"+d,"DTEND;VALUE=DATE:"+e,"SUMMARY:Date limite - "+tx,"DESCRIPTION:Suivi sur https://pdfdemarches.fr/mon-dossier/","BEGIN:VALARM","TRIGGER:-P3D","ACTION:DISPLAY","DESCRIPTION:"+tx,"END:VALARM","BEGIN:VALARM","TRIGGER:-P1D","ACTION:DISPLAY","DESCRIPTION:"+tx,"END:VALARM","END:VEVENT","END:VCALENDAR"].join("\r\n");
var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([s],{type:"text/calendar"}));a.download="date-limite.ics";document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500);hit("agenda")}
function rappel(x,li,btn){
var box=document.createElement("div");box.className="md-rp";
var m="";try{m=localStorage.getItem(KM)||""}catch(e){}
box.innerHTML='<span>Rappel par e-mail 3 jours avant et la veille :</span><input type="email" autocomplete="email" placeholder="votre@email.fr" aria-label="Votre e-mail" value="'+esc(m)+'"><button type="button">Activer</button><small style="flex:1 1 100%;color:#4f5a6e">Gratuit. Nous gardons seulement votre adresse, ce titre et la date, jusqu\'à la date limite.</small>';
btn.replaceWith(box);var inp=box.querySelector("input"),ok=box.querySelector("button");inp.focus();
ok.onclick=function(){var e=inp.value.trim();if(!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(e)){inp.focus();inp.style.borderColor="#b42318";return}
ok.disabled=true;ok.textContent="...";
api({action:"ajout",email:e,titre:x.t,org:x.o,dl:x.dl}).then(function(j){
if(!j.ok){ok.disabled=false;ok.textContent="Activer";box.querySelector("small").textContent=j.error==="date"?"La date limite doit être aujourd'hui ou plus tard.":j.error==="trop"?"Trop de rappels pour cette adresse.":"Le rappel n'a pas pu être enregistré. Réessayez.";return}
try{localStorage.setItem(KM,e)}catch(er){}
x.rt=j.tok;x.rc=!!j.confirme;save(x);hit("rappel");rendre();
if(!j.confirme)msg("📧 Dernière étape : ouvrez le mail envoyé à "+e+" et cliquez sur « Activer mes rappels ».")
}).catch(function(){ok.disabled=false;ok.textContent="Activer"})}}
function ajouter(x){x.c=Date.now();x.id=x.c.toString(36)+Math.random().toString(36).slice(2,6);if(!x.p)x.p=F||"Moi";L.push(x);save(x);rendre();return x}
function rendre(){chips();var ul=document.getElementById("md-l");ul.innerHTML="";var V=L.filter(function(x){return !F||x.p===F});document.getElementById("md-v").hidden=V.length>0;
V.slice().sort(function(a,b){var fa=a.s==="fini",fb=b.s==="fini";if(fa!==fb)return fa?1:-1;return (a.dl||"9")<(b.dl||"9")?-1:(a.dl||"9")>(b.dl||"9")?1:b.c-a.c}).forEach(function(x){var j=jours(x.dl),cl="md-d",tx="Sans date";
if(x.s==="fini"){cl+=" ok";tx="Terminé"}else if(j!==null){tx=j<0?"Dépassé de "+(-j)+" j":j===0?"Aujourd'hui":j===1?"Demain":"Dans "+j+" jours";if(j<=3)cl+=" urg"}
var ck=x.ck||[],nf=ck.filter(function(c){return c.f}).length;
var li=document.createElement("li");if(x.id)li.id="d-"+x.id;
li.innerHTML='<span class="'+cl+'">'+tx+'</span><span class="t"><b>'+esc(x.t)+'</b><small>'+(P.length>1||x.p!=="Moi"?'<b style="display:inline;color:#1f4fd1">'+esc(x.p)+'</b> · ':'')+esc(x.o)+(x.dl?" · avant le "+fr(x.dl):"")+(ck.length?" · "+nf+"/"+ck.length+" étapes":"")+'</small></span>'+
'<select aria-label="Statut"><option value="afaire">À faire</option><option value="envoye">Envoyé</option><option value="fini">Terminé</option></select>'+
(x.dl&&x.s!=="fini"?'<button type="button" class="ag">Ajouter à mon agenda</button>'+(x.rt?'<span class="md-ok">'+(x.rc?"📧 Rappel e-mail activé":"📧 Rappel à confirmer (voir vos mails)")+'</span>':'<button type="button" class="rp">Rappel par e-mail</button>'):'')+
(x.s!=="fini"?'<button type="button" class="fin" style="border-color:#16a34a;color:#15803d;font-weight:600">✓ Terminer</button>':'')+'<button type="button" class="sup" aria-label="Supprimer cette démarche">Supprimer</button>'+
'<details'+(x.open?" open":"")+'><summary>'+(ck.length?"Étapes à suivre":"Modifier la date")+'</summary>'+
(ck.length?'<ul class="md-ck">'+ck.map(function(c,i){return '<li><input type="checkbox" id="c-'+(x.id||x.c)+'-'+i+'"'+(c.f?" checked":"")+' data-i="'+i+'"><label for="c-'+(x.id||x.c)+'-'+i+'"'+(c.f?' class="f"':'')+'>'+esc(c.x)+'</label>'+(c.u?' <a href="'+esc(c.u)+'"'+(/^https?:/.test(c.u)?' target="_blank" rel="noopener"':'')+'>'+(/^https?:/.test(c.u)?"Site officiel":"Ouvrir")+'</a>':'')+'</li>'}).join("")+'</ul>':'')+
'<div class="md-ed"><label>Date limite <input type="date" value="'+esc(x.dl)+'"></label></div></details>';
var sel=li.querySelector("select");sel.value=x.s||"afaire";sel.onchange=function(){x.s=sel.value;if(x.s==="fini")oubli(x);save(x);rendre();hit("statut-"+x.s)};
var ag=li.querySelector(".ag");if(ag)ag.onclick=function(){ics(x)};
var rp=li.querySelector(".rp");if(rp)rp.onclick=function(){rappel(x,li,rp)};
var fin=li.querySelector(".fin");if(fin)fin.onclick=function(){x.s="fini";oubli(x);save(x);rendre();hit("statut-fini")};li.querySelector(".sup").onclick=function(){var b=this;if(!b.dataset.ok){b.dataset.ok="1";b.textContent="Confirmer la suppression";b.style.borderColor="#b42318";b.style.color="#b42318";setTimeout(function(){if(b.isConnected&&b.dataset.ok){delete b.dataset.ok;b.textContent="Supprimer";b.style.borderColor="";b.style.color=""}},6000);return}oubli(x);D.push(x.id);L=L.filter(function(y){return y!==x});save();rendre()};
var dt=li.querySelector("details");dt.ontoggle=function(){x.open=dt.open;try{localStorage.setItem(K,JSON.stringify(L))}catch(e){}};
Array.prototype.forEach.call(li.querySelectorAll(".md-ck input"),function(cb){cb.onchange=function(){ck[+cb.dataset.i].f=cb.checked;
if(ck.length&&ck.every(function(c){return c.f})&&x.s==="afaire")x.s="envoye";save(x);rendre();hit("etape")}});
var di=li.querySelector(".md-ed input");di.onchange=function(){var v=di.value;if(v===x.dl)return;x.dl=v;
if(x.rt){if(v&&v>=auj())api({action:"maj",tok:x.rt,dl:v}).catch(function(){});else oubli(x)}save(x);rendre()};
ul.appendChild(li)})}
function chips(){var c=document.getElementById("md-pp"),sp=document.getElementById("md-p");
sp.innerHTML=P.map(function(p){return'<option'+(p===(F||"Moi")?' selected':'')+'>'+esc(p)+'</option>'}).join("");
var n=function(p){return L.filter(function(x){return x.p===p&&x.s!=="fini"}).length};
c.innerHTML=(P.length>1?'<button type="button" data-f=""'+(F?'':' aria-pressed="true"')+'>Tout le monde</button>':'')+P.map(function(p){return'<button type="button" data-f="'+esc(p)+'"'+(F===p||(P.length===1)?' aria-pressed="true"':'')+'>'+esc(p)+(n(p)?' <span>'+n(p)+'</span>':'')+'</button>'}).join("")+'<button type="button" class="add">+ Ajouter un proche</button>';
Array.prototype.forEach.call(c.querySelectorAll("[data-f]"),function(b){b.onclick=function(){F=P.length>1?b.dataset.f:"";try{sessionStorage.setItem("dm_filtre",F)}catch(e){}rendre()}});
c.querySelector(".add").onclick=function(){var nm=(prompt("Prénom ou lien du proche (ex. : Papa, Léa, Mamie) :")||"").replace(/[<>"]/g,"").trim().slice(0,24);if(!nm)return;if(P.indexOf(nm)<0)P.push(nm);D=D.filter(function(i){return i!=="p:"+nm});F=nm;try{sessionStorage.setItem("dm_filtre",F)}catch(e){}save();rendre();hit("proche")};
var rm=document.getElementById("md-prm");rm.hidden=!(F&&F!=="Moi");rm.onclick=function(){var nb=L.filter(function(x){return x.p===F}).length;
if(!confirm("Retirer "+F+(nb?" et ses "+nb+" démarche"+(nb>1?"s":""):"")+" ?"))return;L.filter(function(x){return x.p===F}).forEach(function(x){oubli(x);D.push(x.id)});L=L.filter(function(x){return x.p!==F});D.push("p:"+F);P=P.filter(function(p){return p!==F});F="";save();rendre()}}
document.getElementById("md-f").onsubmit=function(e){e.preventDefault();var t=document.getElementById("md-t").value.trim();if(!t)return;
ajouter({p:document.getElementById("md-p").value,o:document.getElementById("md-o").value,t:t,dl:document.getElementById("md-dl").value||"",s:"afaire"});this.reset();hit("ajout")};
Array.prototype.forEach.call(document.querySelectorAll(".md-gd button"),function(b){b.onclick=function(){var g=G[b.dataset.g];if(!g)return;
var x=ajouter({o:g.o,t:g.t,dl:"",s:"afaire",open:true,ck:g.e.map(function(e){return{x:e[0],u:e[1],f:false}})});hit("guide:"+b.dataset.g);
var el=document.getElementById("d-"+x.id);if(el){el.scrollIntoView({behavior:"smooth",block:"center"})}
msg("✓ « "+g.t+" » ajouté à vos démarches. Cochez chaque étape au fur et à mesure, et ajoutez une date limite si vous en avez une.")}});
var gq=new URLSearchParams(location.search).get("g"),gb=gq&&document.querySelector('.md-gd button[data-g="'+gq.replace(/[^a-z-]/g,"")+'"]');
if(gb){gb.style.borderColor="#1f4fd1";gb.style.boxShadow="0 0 0 3px #c9d6fb";setTimeout(function(){gb.scrollIntoView({behavior:"smooth",block:"center"})},300);var deja=L.some(function(x){return x.t===G[gq].t&&x.s!=="fini"});
if(!deja){var hint=document.createElement("p");hint.className="md-msg";hint.style.margin="0 0 12px";hint.textContent="👇 Cliquez sur « "+G[gq].t+" » pour l'ajouter à vos démarches avec toutes les étapes.";gb.parentNode.parentNode.insertBefore(hint,gb.parentNode)}}
var q=new URLSearchParams(location.search).get("rappels");
if(q==="ok"){msg("✓ Adresse confirmée : vos rappels par e-mail sont activés.");L.forEach(function(x){if(x.rt)x.rc=true});save()}
else if(q==="stop"){msg("✓ C'est fait : vous ne recevrez plus de rappels, et votre adresse est effacée.");L.forEach(function(x){delete x.rt;delete x.rc});save()}
else if(q==="introuvable")msg("Ce lien n'est plus valable (rappel déjà passé ou supprimé).",true);
if(q)try{history.replaceState(null,"",location.pathname+"#suivi")}catch(e){}
rendre();
var con=false;try{con=!!(localStorage.getItem("dm_s")&&localStorage.getItem("dm_k"))}catch(e){}
function sync(){if(!window.dmSuivi){etat("");return}window.dmSuivi.lire().then(function(r){if(!r){etat("");return}cloud={ids:r.ids};
if(r.data){fusion(r.data);try{localStorage.setItem(K,JSON.stringify(L));localStorage.setItem(KP,JSON.stringify(P));localStorage.setItem(KD,JSON.stringify(D))}catch(e){}rendre()}
pousser()}).catch(function(){etat("")})}
if(con){etat("☁️ Synchronisation...");if(window.dmSuivi)sync();else window.addEventListener("load",sync)}
else etat('💡 Avec un <a href="/compte/?src=mon-dossier">compte gratuit</a>, retrouvez vos démarches sur votre téléphone et votre ordinateur (chiffré, nous ne pouvons pas les lire).')
})();

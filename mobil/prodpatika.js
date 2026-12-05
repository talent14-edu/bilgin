// Mobil "Patikam": prod'daki canlı patika örneği (app.talent14.com roadmap 66, "Bilgin Matematik 4. Sınıf",
// 20 adım). Adımlar content.bilgin.app sayfaları; yalnız bilgin.app içinde iframe'e girer (frame-ancestors).
// Mobil anasayfa da burada: kaydırmasız, vitrin + Patikam + Pasaportum. mobil.js'ten ÖNCE yüklenir
// (EK_EKRAN/EK_SEKME render'dan önce tanımlı olmalı); içerideki fonksiyonlar mobil.js'i çalışma anında kullanır.
const PROD_PATIKA={
 id:66,ders:'Matematik',sinif:4,baslik:'Bilgin Matematik 4. Sınıf',kok:'https://content.bilgin.app/matematik-4/',
 temalar:[[1,0],[5,3],[11,4],[16,5]], // [ilk adım, TEMALAR['4|Matematik'] sırası]
 adimlar:[
  ['Büyük Sayılar','tema-1/MAT.4.1.1'],['Basamaklar ve Bölükler','tema-1/MAT.4.1.2'],['Sıralama ve Yuvarlama','tema-1/MAT.4.1.3'],['Ritmik Sayma','tema-1/MAT.4.1.4'],
  ['Kutuyu Açalım, Kutuyu Kuralım','tema-4/MAT.4.3.1'],['Kenarlar, Köşeler, Şekiller','tema-4/MAT.4.3.2'],['Ölçme Araçları ve Çevre','tema-4/MAT.4.3.3'],['Zemini Kaplayalım','tema-4/MAT.4.3.4'],
  ['Tema 4 Tarama Testi (Orta)','tema-4/MAT.4.T4.TTT-O'],['Tema 4 Tarama Testi (Zor)','tema-4/MAT.4.T4.TTT-Z'],
  ['Kapı Dönünce Açı Oluşur','tema-5/MAT.4.3.5'],['Açıyı Dilimlerle Ölçelim','tema-5/MAT.4.3.6'],['Gönyeyle Açıları Tanıyalım','tema-5/MAT.4.3.7'],
  ['Tema 5 Tarama Testi (Orta)','tema-5/MAT.4.T5.TTT-O'],['Tema 5 Tarama Testi (Zor)','tema-5/MAT.4.T5.TTT-Z'],
  ['Aynadaki Görüntü','tema-6/MAT.4.3.8'],['Simetriğini Çizelim','tema-6/MAT.4.3.9'],['Kodla, Kur, Sına','tema-6/MAT.4.3.10'],
  ['Tema 6 Tarama Testi (Orta)','tema-6/MAT.4.T6.TTT-O'],['Tema 6 Tarama Testi (Zor)','tema-6/MAT.4.T6.TTT-Z']
 ]
};
// Yalnız patika, adım ve tema patikası yatay; diğer bütün ekranlar telefonda dik (Ben 05.12.2026, Okumino ile aynı).
const DIK={dik:true};
const PP_KEY=()=>ONEK+'mobil.prod'+PROD_PATIKA.id;
function ppBiten(){try{const a=JSON.parse(stored(PP_KEY())||'[]');return new Set(Array.isArray(a)?a:[])}catch{return new Set()}}
function ppBitir(i){const s=ppBiten();s.add(i);write(PP_KEY(),JSON.stringify([...s]))}
// Talent14 kuralı: ilk adım açık, sonrakiler bir öncekinin çözülmesiyle açılır.
const ppAcik=(i,b)=>i===0||b.has(i-1)||b.has(i);
function ppSiradaki(b=ppBiten()){const n=PROD_PATIKA.adimlar.findIndex((_,i)=>!b.has(i));return n}
const ppTarama=t=>/Tarama Testi/.test(t);
const ppTemaAdi=k=>(((typeof TEMALAR!=='undefined'&&TEMALAR['4|Matematik'])||[])[k]||'Tema').replace(/\s*\(\d+\)$/,'');

// Patika yatay telefonda açılır (yatay.js): duraklar ekrana sığdığı kadar sayfalara bölünür, kaydırma yok.
function prodPatika(){
 const P=PROD_PATIKA,b=ppBiten(),n=ppSiradaki(b),hepsi=n<0,adet=P.adimlar.length;
 Yatay.iste(true,{href:'#masa',yazi:'Anasayfaya dön'},DIK);
 let grup='';
 const duraklar=P.adimlar.map(([t],i)=>{
  const tema=P.temalar.find(([a])=>a===i+1);if(tema)grup='Tema '+(tema[1]+1)+' · '+ppTemaAdi(tema[1]);
  const done=b.has(i),tar=ppTarama(t);
  return {baslik:t.replace(/^Tema \d Tarama Testi/,'Tarama testi'),alt:tar?'tarama':(i+1)+'. adım',durum:done?'done':i===n?'active':'locked',tur:tar?'tarama':'',grup,
   href:ppAcik(i,b)?'#durak/'+i:'',yuz:tar?'<img src="../mobil/ikon/buyutec.png" alt="">':done?'✓':String(i+1),kilit:'Önce '+i+'. adımı bitir.'};
 });
 duraklar.push({baslik:'Patika damgası',alt:hepsi?'Kazanıldı':adet+' adımı bitir',durum:hepsi?'done':'locked',tur:'odul',grup,href:hepsi?'#pasaport':'',yuz:'<img src="../mobil/ikon/kupa.png" alt="">',kilit:'Bütün adımları bitirince damgan pasaportuna basılır.'});
 screen.innerHTML='<div class="ypKok" tabindex="-1"></div>';
 Yatay.ciz(screen.querySelector('.ypKok'),{anahtar:'bilgin-prod'+P.id,geri:{href:'#masa',yazi:'Anasayfa'},kapak:'',ust:P.ders+' · '+P.sinif+'. sınıf',baslik:P.baslik,ilerleme:[b.size,adet],ekler:[{href:'#dersler',yazi:'Tema seç'}],maskot:'../img/poz_selam.webp',duraklar});
}

// Seçilen temanın İzle-Oyna-Ölç patikası da yatay (mobilde #tema).
function temaPatika(){
 const l=lesson(),n=level();
 Yatay.iste(true,{href:'#ders',yazi:'Derse dön'},DIK);
 const hints=[l.v.length+' sahne',l.oyun.ad,l.test.length+' soru'],marks=['goz','yapboz','buyutec'];
 const duraklar=labels.map((t,i)=>({baslik:t,alt:hints[i],durum:i<n?'done':i===n?'active':'locked',href:i<=n?url('etkinlik.html')+'&adim='+steps[i]:'',yuz:`<img src="../mobil/ikon/${marks[i]}.png" alt="">`,kilit:'Önce '+labels[i-1]+' adımını bitir.'}));
 duraklar.push({baslik:'Patika damgası',alt:n===3?'Kazanıldı':'3 adımı tamamla',durum:n===3?'done':'locked',tur:'odul',href:n===3?'#pasaport':'',yuz:'<img src="../mobil/ikon/kupa.png" alt="">',kilit:'İzle, Oyna ve Ölç bitince damgan basılır.'});
 screen.innerHTML='<div class="ypKok" tabindex="-1"></div>';
 Yatay.ciz(screen.querySelector('.ypKok'),{anahtar:'bilgin-tema-'+grade+subject+theme,geri:{href:'#ders',yazi:'Ders'},ust:subject+' · '+grade+'. sınıf · '+l.konu,baslik:current().title,ilerleme:[n,3],ekler:[{href:'#dersler',yazi:'Tema seç'}],maskot:'../img/poz_selam.webp',duraklar});
}

function prodDurak(arg){
 const P=PROD_PATIKA,i=Math.max(0,Math.min(P.adimlar.length-1,Number(arg)||0)),b=ppBiten();
 if(!ppAcik(i,b)){location.replace('#patika');return}
 Yatay.iste(true,{href:'#patika',yazi:'Patikama dön'},DIK);
 const [t,yol]=P.adimlar[i],son=i===P.adimlar.length-1;
 screen.innerHTML=`<div class="ppDurakBar"><a class="switchLesson" href="#patika">← Patikam</a><div><small>${i+1}/${P.adimlar.length} · ${ppTarama(t)?'Tarama testi':'Ders adımı'}</small><b>${escHtml(t)}</b></div><button type="button" class="action" data-bitti>${b.has(i)?(son?'Patikam →':'Sıradaki →'):'Bitirdim ✓'}</button><button type="button" class="yolAc" data-yolculuk aria-haspopup="dialog" aria-expanded="false"><img src="../mobil/ikon/harita.png" alt=""><span>Yolculuğum</span></button></div>
 <iframe class="ppCerceve" src="${P.kok+yol}/" title="${escHtml(t)}" allow="autoplay; fullscreen; clipboard-write"></iframe>${ppYolculuk(i,b)}`;
 Yatay.otoBar(screen.querySelector('.ppDurakBar'));
 const pan=screen.querySelector('.yolPanel'),per=screen.querySelector('.yolPerde'),acB=screen.querySelector('[data-yolculuk]');
 const yolu=v=>{pan.hidden=per.hidden=!v;acB.setAttribute('aria-expanded',String(v));if(v){pan.querySelector('.yolKapat').focus({preventScroll:true});const su=pan.querySelector('[aria-current]');if(su)pan.scrollTop=su.offsetTop-pan.clientHeight/2+su.offsetHeight/2}else acB.focus({preventScroll:true})};
 acB.onclick=e=>{e.stopPropagation();yolu(true)};pan.querySelector('.yolKapat').onclick=()=>yolu(false);per.onclick=()=>yolu(false);pan.onkeydown=e=>{if(e.key==='Escape')yolu(false)};
 const btn=screen.querySelector('[data-bitti]');
 const ileri=()=>{location.hash=son?'patika':'durak/'+(i+1)};
 btn.onclick=()=>{if(!ppBiten().has(i))ppBitir(i);ileri()};
 // Bağlı modda içerik sayfası {kanal:'bilgin', tip:'bitti'} gönderir: adım kendiliğinden işaretlenir.
 window.onmessage=e=>{const m=e.data;if(m&&m.kanal==='bilgin'&&m.tip==='bitti'&&location.hash==='#durak/'+i){ppBitir(i);btn.textContent=son?'Patikam →':'Sıradaki →'}};
}

// Yolculuğum (Okumino'daki Okuma Yolculuğum paneli): sağdan açılır, 20 adımın hepsi tema tema görünür.
// Biten adımlara ve sıradaki açık adıma geçilir; kilitliler yalnız görünür. Veri yalnız okunur.
function ppYolculuk(i,b){
 const P=PROD_PATIKA,kilit='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
 const satir=P.adimlar.map(([t],k)=>{
  const tema=P.temalar.find(([a])=>a===k+1),bas=tema?`<li class="yolTema">Tema ${tema[1]+1} · ${escHtml(ppTemaAdi(tema[1]))}</li>`:'';
  const done=b.has(k),su=k===i,acik=ppAcik(k,b),durum=su?'su':done?'bitti':acik?'acik':'kilit',ad=escHtml(t.replace(/^Tema \d Tarama Testi/,'Tarama testi'));
  const ic=`<span class="yolNo">${done?'✓':durum==='kilit'?kilit:k+1}</span><span class="yolAd"><b>${ad}</b><small>${su?'Şu an buradasın':done?'Tamamlandı · yeniden aç':acik?'Sıradaki adım':'Önceki adımı bitirince açılır'}</small></span>`;
  return bas+`<li class="${durum}${done?' tamam':''}">${durum==='bitti'||durum==='acik'?`<a href="#durak/${k}" aria-label="${k+1}. adıma git: ${ad}">${ic}<i aria-hidden="true">›</i></a>`:`<div${su?' aria-current="step"':''}>${ic}</div>`}</li>`;
 }).join('');
 return `<div class="yolPerde" hidden></div><aside class="yolPanel" hidden role="dialog" aria-modal="true" aria-label="Yolculuğum">
 <div class="yolBas"><div><small>Yolculuğum</small><h2>${escHtml(P.baslik)}</h2></div><button type="button" class="yolKapat" aria-label="Kapat">✕</button></div>
 <div class="yolIlerleme"><progress value="${b.size}" max="${P.adimlar.length}" aria-label="Patika ilerlemesi"></progress><small>${b.size}/${P.adimlar.length} adım</small></div>
 <ol class="yolListe">${satir}</ol><a class="yolDon" href="#patika">Patika haritasına dön ›</a></aside>`;
}

// Mobil anasayfa: tek ekrana sığar. Vitrin, prod patikasının ilerlemesi ve pasaport özeti.
function mobilAna(){
 const l=lesson(),n=level(),stamps=earned(),b=ppBiten(),P=PROD_PATIKA,s=ppSiradaki(b),adet=P.adimlar.length;
 const art=grade==='4'?'../assets/bridge2.png':'../assets/sahne/k'+grade+'.webp';
 const next=n===3?'Patikayı tekrar aç':n===0?'Patikaya başla':'Kaldığın yerden devam et';
 const badges=subjects().filter(x=>stamps.some(e=>e.grade===grade&&e.subject===x)).length;
 screen.innerHTML=`<div class="deskTitle"><h1>Merhaba, ${escHtml(account().ad)}!</h1><a href="#pasaport"><img src="../mobil/ikon/madalya.png" alt=""> ${stamps.length} damga</a></div>
 ${heroCarousel(l,n,art,next)}
 <a class="anaKart ppKart" href="${s<0?'#patika':'#durak/'+s}"><img src="../assets/ders/matematik.png" alt=""><span><small>Patikam · ${P.ders} ${P.sinif}. sınıf</small><b>${s<0?'Patika tamamlandı':escHtml(P.adimlar[s][0])}</b><span class="ppBar"><progress value="${b.size}" max="${adet}" aria-label="Patika ilerlemesi"></progress><em>${b.size}/${adet}</em></span></span><i aria-hidden="true">›</i></a>
 <a class="anaKart pasKart" href="#pasaport"><span class="seal${stamps.length?'':' empty'}"><img src="../mobil/ikon/defter.png" alt=""></span><span><small>Pasaportum</small><b>${stamps.length?stamps.length+' damga · '+badges+'/'+subjects().length+' rozet':'İlk damganı kazan'}</b></span><i aria-hidden="true">›</i></a>`;
 mountHero(screen.querySelector('.heroCarousel'));
}

window.EK_EKRAN={masa:mobilAna,patika:prodPatika,durak:prodDurak,tema:temaPatika};
// Patika dışındaki ekranlar dikeyde de açılır (bu dinleyici mobil.js'in render'ından önce çalışır).
addEventListener('hashchange',()=>Yatay.iste(false,null,DIK));
Yatay.iste(false,null,DIK);   // ilk açılış: hashchange olmadan da dik zorlansın (patika rotası render'da yeniden yatay ister)
window.EK_SEKME={durak:'patika',tema:'patika'};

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
const PP_KEY=()=>ONEK+'mobil.prod'+PROD_PATIKA.id;
function ppBiten(){try{const a=JSON.parse(stored(PP_KEY())||'[]');return new Set(Array.isArray(a)?a:[])}catch{return new Set()}}
function ppBitir(i){const s=ppBiten();s.add(i);write(PP_KEY(),JSON.stringify([...s]))}
// Talent14 kuralı: ilk adım açık, sonrakiler bir öncekinin çözülmesiyle açılır.
const ppAcik=(i,b)=>i===0||b.has(i-1)||b.has(i);
function ppSiradaki(b=ppBiten()){const n=PROD_PATIKA.adimlar.findIndex((_,i)=>!b.has(i));return n}
const ppTarama=t=>/Tarama Testi/.test(t);
const ppTemaAdi=k=>(((typeof TEMALAR!=='undefined'&&TEMALAR['4|Matematik'])||[])[k]||'Tema').replace(/\s*\(\d+\)$/,'');

function prodPatika(){
 const P=PROD_PATIKA,b=ppBiten(),n=ppSiradaki(b),hepsi=n<0,adet=P.adimlar.length;
 const ADIM=88,BAS=54,xs=[50,74,50,26];
 let y=30,html='',yol=[];
 P.adimlar.forEach(([t],i)=>{
  const tema=P.temalar.find(([a])=>a===i+1);
  if(tema){html+=`<div class="ppTema" style="top:${y}px"><span>Tema ${tema[1]+1}</span><b>${escHtml(ppTemaAdi(tema[1]))}</b></div>`;y+=BAS}
  y+=ADIM/2;const x=xs[i%4];yol.push([x,y]);
  const done=b.has(i),active=i===n,acik=ppAcik(i,b),state=done?'done':active?'active':'locked',tar=ppTarama(t);
  html+=`<div class="stop ${x>50?'west':'east'}" style="--x:${x}%;--y:${y}px"><button class="node ${state}${tar?' tarama':''}" data-durak="${i}" ${acik?'':'disabled'} aria-label="${i+1}. adım: ${escHtml(t)}${done?', tamamlandı':active?', başla':', kilitli'}">${tar?'<img class="nodeIcon" src="../mobil/ikon/buyutec.png" alt="">':`<span>${i+1}</span>`}${done?'<b class="doneTick" aria-hidden="true">✓</b>':''}</button>
  <div class="stopLabel"><strong>${escHtml(t.replace(/^Tema \d Tarama Testi/,'Tarama testi'))}</strong><small>${tar?(/Zor/.test(t)?'Zor · ':'Orta · ')+'tarama':(i+1)+'. adım'}</small></div>
  ${active?'<span class="startFlag">Başla</span><img class="guideWorm" src="../img/poz_selam.webp" alt="">':''}</div>`;
  y+=ADIM/2;
 });
 y+=ADIM/2;const sx=50;yol.push([sx,y]);
 html+=`<div class="stop east" style="--x:${sx}%;--y:${y}px"><button class="node award ${hepsi?'done':''}" data-odul aria-label="Patika damgası"><img class="nodeIcon" src="../mobil/ikon/kupa.png" alt=""></button><div class="stopLabel"><strong>Patika damgası</strong><small>${hepsi?'Kazanıldı':adet+' adımı bitir'}</small></div></div>`;
 y+=ADIM/2+10;
 const d=yol.map(([x,yy],i)=>i?`C${yol[i-1][0]} ${yol[i-1][1]+ADIM*.45} ${x} ${yy-ADIM*.45} ${x} ${yy}`:`M${x} ${yy}`).join(' ');
 const devam=hepsi?['#pasaport','Damgamı gör']:['#durak/'+n,n?'Kaldığım yerden devam et':'İlk adımı aç'];
 screen.innerHTML=`<div class="heading"><h1>Patikam</h1><a class="switchLesson" href="#dersler">Tema seç ↗</a></div>
 <section class="trail ppTrail"><div class="trailTitle"><img class="ppIkon" src="../assets/ders/matematik.png" alt=""><div><p class="eyebrow">${P.ders} · ${P.sinif}. sınıf</p><h2>${P.baslik}</h2><p class="topicHint">${adet} adım · ${P.temalar.length} tema · tarama testleriyle</p></div><span class="score" aria-label="${b.size} adım tamamlandı">${b.size}/${adet}</span></div>
 <div class="ppKaydir"><div class="land ppLand" style="height:${y}px"><svg class="track" viewBox="0 0 100 ${y}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>${html}</div></div>
 <a class="trailContinue" href="${devam[0]}"><span>${devam[1]}</span><b aria-hidden="true">→</b></a></section>`;
 screen.querySelectorAll('[data-durak]').forEach(el=>el.onclick=()=>location.hash='durak/'+el.dataset.durak);
 screen.querySelector('[data-odul]').onclick=()=>location.hash='pasaport';
 const hedef=screen.querySelector('.node.active')||screen.querySelector('[data-odul]'),kutu=screen.querySelector('.ppKaydir');
 if(hedef)requestAnimationFrame(()=>{kutu.scrollTop=Math.max(0,hedef.closest('.stop').offsetTop-kutu.clientHeight/2)});
}

function prodDurak(arg){
 const P=PROD_PATIKA,i=Math.max(0,Math.min(P.adimlar.length-1,Number(arg)||0)),b=ppBiten();
 if(!ppAcik(i,b)){location.replace('#patika');return}
 const [t,yol]=P.adimlar[i],son=i===P.adimlar.length-1;
 screen.innerHTML=`<div class="ppDurakBar"><a class="switchLesson" href="#patika">← Patikam</a><div><small>${i+1}/${P.adimlar.length} · ${ppTarama(t)?'Tarama testi':'Ders adımı'}</small><b>${escHtml(t)}</b></div><button type="button" class="action" data-bitti>${b.has(i)?(son?'Patikam →':'Sıradaki →'):'Bitirdim ✓'}</button></div>
 <iframe class="ppCerceve" src="${P.kok+yol}/" title="${escHtml(t)}" allow="autoplay; fullscreen; clipboard-write"></iframe>`;
 const btn=screen.querySelector('[data-bitti]');
 const ileri=()=>{location.hash=son?'patika':'durak/'+(i+1)};
 btn.onclick=()=>{if(!ppBiten().has(i))ppBitir(i);ileri()};
 // Bağlı modda içerik sayfası {kanal:'bilgin', tip:'bitti'} gönderir: adım kendiliğinden işaretlenir.
 window.onmessage=e=>{const m=e.data;if(m&&m.kanal==='bilgin'&&m.tip==='bitti'&&location.hash==='#durak/'+i){ppBitir(i);btn.textContent=son?'Patikam →':'Sıradaki →'}};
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

window.EK_EKRAN={masa:mobilAna,patika:prodPatika,durak:prodDurak};
window.EK_SEKME={durak:'patika',tema:'patika'};

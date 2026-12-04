// Yatay patika (Okumino ve BİLGİN mobil aynı dosyayı kullanır; iki depoda da kopyası var).
// Patika ve durak ekranları yatay telefona göre: dikey tutulunca ekran kararır, "yan çevir" der.
// Yatayda patika kaydırmasızdır: duraklar ekrana sığdığı kadar sayfalara bölünür, oklarla,
// noktalarla ya da parmakla kaydırarak sonraki sayfaya geçilir.
const Yatay = (() => {
  const sayfa = {};
  let son = null, zaman = 0, haber = 0, gonderilen = false;
  const kac = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

  // acik: bu ekran yatay ister mi; geri: perdedeki kaçış bağlantısı {href, yazi}
  function iste(acik, geri) {
    let p = document.querySelector('.yanCevir');
    if (!p) {
      p = document.createElement('div');
      p.className = 'yanCevir';
      p.setAttribute('role', 'alertdialog');
      p.setAttribute('aria-label', 'Telefonunu yan çevir');
      p.innerHTML = '<div class="ycTelefon" aria-hidden="true"><i></i></div><b>Telefonunu yan çevir</b><p>Patika yatay ekranda açılır.</p><a class="ycGeri"></a>';
      document.body.append(p);
    }
    if (geri) { const a = p.querySelector('.ycGeri'); a.href = geri.href; a.textContent = '← ' + geri.yazi; }
    document.documentElement.classList.toggle('yatayIster', !!acik);
    // Simülatördeysek (iframe) cihazı kendiliğinden yan çevirsin diye haber ver; ekranlar arası
    // geçişte kapat-aç titremesi olmasın diye yalnız karenin sonundaki durum gönderilir.
    if (window.parent !== window) {
      cancelAnimationFrame(haber);
      haber = requestAnimationFrame(() => {
        const simdi = document.documentElement.classList.contains('yatayIster');
        if (simdi !== gonderilen) { gonderilen = simdi; try { window.parent.postMessage({tip: 'yatay-iste', acik: simdi}, '*'); } catch (e) {} }
      });
    }
    if (!acik) son = null;
  }

  // cfg: {anahtar, geri:{href,yazi}, kapak, ust, baslik, ilerleme:[n,t], ekler:[{href,yazi}], maskot,
  //       duraklar:[{baslik, alt, durum:'done'|'active'|'locked', tur, href, yuz, kilit, grup, odul}]}
  function ciz(el, cfg) {
    if (!el) return;
    son = {el, cfg};
    const W = el.clientWidth || innerWidth, H = el.clientHeight || innerHeight;
    const d = cfg.duraklar, k = Math.max(3, Math.min(9, Math.floor((W - 96) / 112)));
    const toplam = Math.ceil(d.length / k);
    if (!(cfg.anahtar in sayfa)) {
      const a = d.findIndex(x => x.durum === 'active');
      sayfa[cfg.anahtar] = Math.floor((a >= 0 ? a : d.findIndex(x => x.durum !== 'done') >= 0 ? d.findIndex(x => x.durum !== 'done') : d.length - 1) / k);
    }
    const s = sayfa[cfg.anahtar] = Math.max(0, Math.min(toplam - 1, sayfa[cfg.anahtar]));
    const bas = s * k, liste = d.slice(bas, bas + k), n = liste.length;
    const gruplar = [...new Set(liste.map(x => x.grup).filter(Boolean))];
    const ys = [36, 66];
    const noktalar = liste.map((x, j) => [((j + .5) / k) * 100 + ((k - n) / k) * 50, ys[(bas + j) % 2]]);
    // Önceki/sonraki sayfa varsa yol ekran kenarına kadar uzar: devamı olduğu görünsün.
    const yp = [...(s > 0 ? [[0, ys[(bas + 1) % 2]]] : []), ...noktalar, ...(s < toplam - 1 ? [[100, ys[(bas + n) % 2]]] : [])];
    const yol = yp.map(([x, y], j) => j ? `C${(yp[j - 1][0] + x) / 2} ${yp[j - 1][1]} ${(yp[j - 1][0] + x) / 2} ${y} ${x} ${y}` : `M${x} ${y}`).join(' ');
    const [tamam, adet] = cfg.ilerleme;
    const durak = (x, j) => {
      const [px, py] = noktalar[j], ust = py < 50, no = bas + j;
      const ic = x.href && x.durum !== 'locked'
        ? `<a class="ypNode ${x.durum} ${x.tur || ''}" href="${x.href}" aria-label="${kac(x.baslik)}">${x.yuz}</a>`
        : `<button type="button" class="ypNode ${x.durum} ${x.tur || ''}" data-yp-kilit="${kac(x.kilit || 'Önceki durağı bitir.')}" aria-label="${kac(x.baslik)}, kilitli">${x.yuz}</button>`;
      const yeniGrup = x.grup && (no === 0 || d[no - 1].grup !== x.grup);
      return `<div class="ypDurak ${ust ? 'ust' : 'alt'}" style="left:${px}%;top:${py}%">
        ${yeniGrup ? `<span class="ypGrup">${kac(x.grup)}</span>` : ''}
        ${x.durum === 'active' ? `<span class="ypBasla">BAŞLA!</span>${cfg.maskot ? `<img class="ypMaskot" src="${cfg.maskot}" alt="">` : ''}` : ''}
        ${ic}<span class="ypEtiket"><b>${kac(x.baslik)}</b>${x.alt ? `<small>${kac(x.alt)}</small>` : ''}</span></div>`;
    };
    el.innerHTML = `<div class="ypUst"><a class="ypGeri" href="${cfg.geri.href}" aria-label="${kac(cfg.geri.yazi)}">‹</a>
      ${cfg.kapak ? `<img class="ypKapak" src="${cfg.kapak}" alt="">` : ''}
      <div class="ypBaslik"><small>${kac(cfg.ust)}${gruplar.length ? ' · ' + kac(gruplar.join(' → ')) : ''}</small><b>${kac(cfg.baslik)}</b></div>
      ${(cfg.ekler || []).map(e => `<a class="ypEk" href="${e.href}">${kac(e.yazi)}</a>`).join('')}
      <span class="ypSkor"><i style="width:${adet ? tamam / adet * 100 : 0}%"></i><b>${tamam}/${adet}</b></span></div>
      <div class="ypSahne"><button type="button" class="ypOk" data-yp-git="-1" aria-label="Önceki sayfa" ${s ? '' : 'disabled'}>‹</button>
      <div class="ypPano"><svg class="ypYol" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${yol}"/></svg>${liste.map(durak).join('')}</div>
      <button type="button" class="ypOk" data-yp-git="1" aria-label="Sonraki sayfa" ${s < toplam - 1 ? '' : 'disabled'}>›</button></div>
      <div class="ypAlt"><span class="ypNoktalar">${Array.from({length: toplam}, (_, i) => `<button type="button" data-yp-sayfa="${i}" aria-label="${i + 1}. sayfa" ${i === s ? 'aria-current="true"' : ''}></button>`).join('')}</span><small>${bas + 1}–${bas + n}. durak · sayfa ${s + 1}/${toplam}</small></div>
      <p class="ypUyari" role="status" hidden></p>`;
    const git = i => { if (i < 0 || i >= toplam || i === s) return; sayfa[cfg.anahtar] = i; ciz(el, cfg); el.querySelector('.ypPano').classList.add(i > s ? 'sagdan' : 'soldan'); };
    el.querySelectorAll('[data-yp-git]').forEach(b => b.onclick = () => git(s + Number(b.dataset.ypGit)));
    el.querySelectorAll('[data-yp-sayfa]').forEach(b => b.onclick = () => git(Number(b.dataset.ypSayfa)));
    el.querySelectorAll('[data-yp-kilit]').forEach(b => b.onclick = e => {
      e.stopPropagation();
      const u = el.querySelector('.ypUyari'); u.textContent = b.dataset.ypKilit; u.hidden = false;
      clearTimeout(zaman); zaman = setTimeout(() => { u.hidden = true; }, 2200);
    });
    const pano = el.querySelector('.ypSahne');
    let x0 = null;
    pano.onpointerdown = e => { x0 = e.clientX; };
    pano.onpointerup = e => { if (x0 !== null && Math.abs(e.clientX - x0) > 50) git(s + (e.clientX < x0 ? 1 : -1)); x0 = null; };
    el.onkeydown = e => { const y = {ArrowRight: 1, ArrowLeft: -1}[e.key]; if (y) git(s + y); };
  }

  // Telefon dönünce ya da pencere değişince sayfa boyu yeniden hesaplanır.
  let bekle = 0;
  addEventListener('resize', () => { cancelAnimationFrame(bekle); bekle = requestAnimationFrame(() => { if (son && son.el.isConnected) ciz(son.el, son.cfg); }); });
  return {iste, ciz};
})();

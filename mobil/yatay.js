// Yatay patika (Okumino ve BİLGİN mobil aynı dosyayı kullanır; iki depoda da kopyası var).
// Patika ve durak ekranları yatay telefona göre: dikey tutulunca ekran kararır, "yan çevir" der.
// Yatayda patika kaydırmasızdır: duraklar ekrana sığdığı kadar sayfalara bölünür, oklarla,
// noktalarla ya da parmakla kaydırarak sonraki sayfaya geçilir.
const Yatay = (() => {
  const sayfa = {};
  let son = null, zaman = 0, haber = 0, gonderilen = false;
  const kac = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

  // acik: bu ekran yatay ister mi; geri: perdedeki kaçış bağlantısı {href, yazi}
  // ayar.dik: yatay istemeyen ekranlar dik zorlanır (yan tutulan telefonda "dik çevir" perdesi). Okumino açar, BİLGİN açmaz.
  function iste(acik, geri, ayar) {
    const dik = !acik && !!(ayar && ayar.dik);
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
    p.classList.toggle('dik', dik);
    p.setAttribute('aria-label', dik ? 'Telefonunu dik çevir' : 'Telefonunu yan çevir');
    p.querySelector('b').textContent = dik ? 'Telefonunu dik çevir' : 'Telefonunu yan çevir';
    p.querySelector('p').textContent = dik ? 'Bu ekran dik açılır. Yalnız patika yatay.' : 'Patika yatay ekranda açılır.';
    document.documentElement.classList.toggle('yatayIster', !!acik);
    document.documentElement.classList.toggle('dikIster', dik);
    // Tam ekran ya da ana ekrana eklenmiş uygulamada yön gerçekten kilitlenir; tarayıcı izin vermezse perde yeter.
    if (ayar && ayar.dik) try { const o = screen.orientation; if (o && o.lock) o.lock(acik ? 'landscape' : 'portrait').catch(() => {}); } catch (e) {}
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

  // Durak ekranının üst çubuğu içeriğin üstünde durur ve kendiliğinden saklanır: içerik tam boy
  // görünsün. Fare üst kenara gelince (ince şerit), ortadaki tutamağa dokununca ya da Tab ile
  // gelinince iner; fare çıkınca / bir süre dokunulmayınca / içeriğe tıklanınca yine çekilir.
  // (iframe olay yutar: üst kenarda iframe'in üstünde ince bir şerit olayları yakalar.)
  function otoBar(bar) {
    if (!bar || bar.dataset.oto) return;
    bar.dataset.oto = '1';
    const kap = bar.parentElement;
    kap.classList.add('ybKap');
    bar.classList.add('ybBar');
    const serit = document.createElement('div');
    serit.className = 'ybSerit';
    serit.setAttribute('aria-hidden', 'true');
    const tut = document.createElement('button');
    tut.type = 'button';
    tut.className = 'ybTut';
    tut.setAttribute('aria-label', 'Üst çubuğu göster');
    tut.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
    kap.prepend(serit, tut);
    let t = 0, fare = false;
    const ac = (sure) => {
      clearTimeout(t); kap.classList.add('ybAcik'); bar.inert = false; tut.setAttribute('aria-expanded', 'true');
      if (sure) t = setTimeout(kapa, sure);
    };
    const kapa = () => {
      clearTimeout(t);
      if (fare || bar.contains(document.activeElement)) { t = setTimeout(kapa, 1200); return; }
      kap.classList.remove('ybAcik'); bar.inert = true; tut.setAttribute('aria-expanded', 'false');
    };
    serit.onpointerenter = () => ac();
    tut.onclick = () => ac(3500);
    tut.onpointerenter = e => { if (e.pointerType === 'mouse') ac(); };
    bar.onpointerenter = e => { if (e.pointerType === 'mouse') { fare = true; ac(); } };
    bar.onpointerleave = e => { if (e.pointerType === 'mouse') { fare = false; ac(900); } };
    bar.onpointerdown = () => ac(3500);
    // İçerik (iframe) odaklanınca ana pencere odağı kaybeder: çubuk hemen çekilir.
    const odak = () => { if (bar.isConnected) { if (document.activeElement && document.activeElement.tagName === 'IFRAME') { clearTimeout(t); t = setTimeout(kapa, 250); } } else removeEventListener('blur', odak); };
    addEventListener('blur', odak);
    ac(2600); // açılışta kısa süre görünsün: nerede olduğu anlaşılsın
  }

  // Telefon dönünce ya da pencere değişince sayfa boyu yeniden hesaplanır.
  let bekle = 0;
  addEventListener('resize', () => { cancelAnimationFrame(bekle); bekle = requestAnimationFrame(() => { if (son && son.el.isConnected) ciz(son.el, son.cfg); }); });
  return {iste, ciz, otoBar};
})();

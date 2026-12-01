(() => {
  'use strict';
  const KEY = 'davi24_abiertos';
  const S = window.SURPRISES || [];
  const $ = id => document.getElementById(id);
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TIPOS = { mensaje:'Mensaje', poema:'Poema', foto:'Fotografía', carta:'Carta', recuerdo:'Recuerdo',
    razon:'Razones por la cual la amo mi Davi', cita:'Invitación a una cita', cupon:'Cupón romántico',
    video:'Video', cancion:'Canción', final:'Carta final' };
  const leer = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } };
  const guardar = a => { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} };
  let abiertos = leer(), volverA = null;

  const ANIO = 2026, MES = 11; // 11 = diciembre (los meses van de 0 a 11)

  // Fecha de desbloqueo de cada regalo: a las 00:00 del día correspondiente
  const fechaDe = n => new Date(ANIO, MES, n, 0, 0, 0);
  const disponible = n => new Date() >= fechaDe(n);

  function textoFecha(n) {
    return n + ' de diciembre';
  }

  function embed(u) {
    let m = u.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
    if (m) return { src: 'https://www.youtube.com/embed/' + m[1], clase: '' };
    m = u.match(/open\.spotify\.com\/(?:intl-\w+\/)?(track|album|playlist|episode)\/(\w+)/);
    if (m) return { src: 'https://open.spotify.com/embed/' + m[1] + '/' + m[2], clase: 'sp' };
    return null;
  }
  function el(tag, cls, txt) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt) e.textContent = txt;
    return e;
  }

  function estado(b) {
    const n = +b.dataset.dia, ya = abiertos.includes(n), libre = disponible(n);
    b.classList.toggle('abierto', ya);
    b.classList.toggle('bloqueado', !libre);
    b.querySelector('.num').textContent = ya ? '♥' : n;
    b.setAttribute('aria-label',
      'Regalo ' + n + (ya ? ', ya abierto' : (libre ? '' : ', se abre el ' + textoFecha(n))));
  }
  function progreso() { $('progreso').textContent = 'Has descubierto ' + abiertos.length + ' de 24 sorpresas ❤️'; }
  function crear() {
    const g = $('rejilla'); g.innerHTML = '';
    for (let n = 1; n <= 24; n++) {
      const b = el('button', 'regalo');
      b.type = 'button'; b.dataset.dia = n;
      b.innerHTML = '<span class="caja"></span><span class="tapa"></span><span class="num"></span>';
      estado(b);
      b.addEventListener('click', () => abrir(n, b));
      g.appendChild(b);
    }
    progreso();
  }

  function abrir(n, b) {
    if (b.classList.contains('abriendo')) return;

    if (!disponible(n)) {
      b.classList.add('sacudir');
      setTimeout(() => b.classList.remove('sacudir'), 500);
      popupBloqueado(n, b);
      return;
    }

    const s = S.find(x => x.dia === n);
    if (!s) return;
    b.classList.add('abriendo');
    setTimeout(() => {
      b.classList.remove('abriendo');
      if (!abiertos.includes(n)) { abiertos.push(n); guardar(abiertos); }
      estado(b); progreso(); mostrar(s, b);
    }, calmo ? 0 : 600);
  }

  function mostrar(s, b) {
    volverA = b;
    $('m-tipo').textContent = 'Día ' + s.dia + ' · ' + (TIPOS[s.tipo] || '');
    $('m-titulo').textContent = s.titulo || '';
    const c = $('m-cuerpo'); c.innerHTML = '';
    if (s.imagen) {
      const i = el('img'); i.src = s.imagen; i.alt = s.titulo || '';
      i.onerror = () => i.remove();
      c.appendChild(i);
    }
    if (s.enlace) {
      const e = embed(s.enlace);
      if (e) { const f = el('iframe', e.clase); f.src = e.src; f.title = s.titulo || 'Contenido'; f.allow = 'autoplay; encrypted-media; fullscreen'; f.allowFullscreen = true; c.appendChild(f); }
      else if (/\.(mp4|webm|mov)(\?|$)/i.test(s.enlace)) { const v = el('video'); v.src = s.enlace; v.controls = true; v.playsInline = true; c.appendChild(v); }
      else { const a = el('a', 'ir', 'Abrir enlace'); a.href = s.enlace; a.target = '_blank'; a.rel = 'noopener noreferrer'; c.appendChild(a); }
    }
    if (s.cupon) c.appendChild(el('div', 'cupon', '🎟️ ' + s.cupon));
    if (s.texto) c.appendChild(el('p', 'texto', s.texto));
    $('hoja').classList.toggle('final', s.tipo === 'final');
    $('modal').hidden = false;
    $('m-cerrar').focus();
    if (s.tipo === 'final') lluvia();
  }
  function cerrar() {
    $('modal').hidden = true;
    if (volverA) volverA.focus();
  }

  function estiloPopup() {
    if (document.getElementById('estilo-popup')) return;
    const st = document.createElement('style');
    st.id = 'estilo-popup';
    st.textContent = `
      .popup-fondo{position:fixed;inset:0;z-index:100;display:flex;align-items:center;justify-content:center;
        background:rgba(20,4,10,.78);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);padding:20px;animation:popup-fade .25s ease}
      .popup-caja{width:min(340px,100%);text-align:center;background:linear-gradient(180deg,#f8eedd,#ecdcc0);color:#5a0f24;
        border:2px solid #d4a94a;border-top:6px solid #6e1423;border-radius:20px;padding:28px 22px 22px;
        box-shadow:0 12px 40px rgba(0,0,0,.5),0 0 30px rgba(212,169,74,.25);animation:popup-sube .3s ease;
        font-family:"Cormorant Garamond",Georgia,serif}
      .popup-icono{font-size:44px;margin-bottom:6px;line-height:1.2}
      .popup-titulo{margin:0 0 10px;font-family:"Great Vibes","Brush Script MT",cursive;font-weight:400;font-size:2.2rem;line-height:1.1;color:#6e1423}
      .popup-texto{margin:0 0 6px;font-size:1.25rem;line-height:1.4;color:#2a0f14}
      .popup-falta{margin:0 0 18px;font-size:1.05rem;color:#8a3b50}
      .popup-ok{background:#7a1230;color:#f6ecdc;border:0;cursor:pointer;padding:10px 28px;border-radius:999px;font:600 1.1rem "Cormorant Garamond",Georgia,serif}
      .popup-ok:hover{background:#5a0f24}
      .popup-ok:focus-visible{outline:3px solid #d4a94a;outline-offset:3px}
      @keyframes popup-fade{from{opacity:0}to{opacity:1}}
      @keyframes popup-sube{from{opacity:0;transform:translateY(16px) scale(.96)}to{opacity:1;transform:translateY(0) scale(1)}}
    `;
    document.head.appendChild(st);
  }

  function popupBloqueado(n, b) {
    estiloPopup();
    cerrarPopup();
    const faltan = Math.ceil((fechaDe(n) - new Date()) / 86400000);
    const fondo = el('div', 'popup-fondo'); fondo.id = 'popup-bloqueado';
    fondo.setAttribute('role', 'dialog'); fondo.setAttribute('aria-modal', 'true');
    const caja = el('div', 'popup-caja');
    caja.appendChild(el('div', 'popup-icono', '🔒'));
    caja.appendChild(el('h3', 'popup-titulo', 'Todavía no es tiempo ❤️'));
    caja.appendChild(el('p', 'popup-texto', 'Este regalo se abre el ' + textoFecha(n) + ' de ' + ANIO + '.'));
    caja.appendChild(el('p', 'popup-falta', faltan <= 1 ? 'Falta solo 1 día' : 'Faltan ' + faltan + ' días'));
    const ok = el('button', 'popup-ok', 'Entendido'); ok.type = 'button';
    ok.addEventListener('click', cerrarPopup);
    caja.appendChild(ok);
    fondo.appendChild(caja);
    fondo.addEventListener('click', e => { if (e.target === fondo) cerrarPopup(); });
    document.body.appendChild(fondo);
    popupVolverA = b;
    ok.focus();
  }
  let popupVolverA = null;
  function cerrarPopup() {
    const p = document.getElementById('popup-bloqueado');
    if (p) p.remove();
    if (popupVolverA) { popupVolverA.focus(); popupVolverA = null; }
  }

  function lluvia() {
    if (calmo) return;
    const c = el('div', 'lluvia');
    for (let i = 0; i < 46; i++) {
      const s = el('span', '', '♥');
      s.style.cssText = 'left:' + Math.random() * 100 + '%;font-size:' + (16 + Math.random() * 30) + 'px;color:' +
        ['#d4a94a', '#f4c6cf', '#e0566e'][i % 3] + ';--d:' + (3.5 + Math.random() * 3) + 's;--r:' + Math.random() * 1.8 + 's';
      c.appendChild(s);
    }
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 8000);
  }
  function flotantes() {
    if (calmo) return;
    const c = $('corazones');
    for (let i = 0; i < 14; i++) {
      const s = el('span', '', '♥');
      s.style.cssText = 'left:' + Math.random() * 100 + '%;font-size:' + (14 + Math.random() * 24) + 'px;animation-duration:' +
        (14 + Math.random() * 14) + 's;animation-delay:-' + Math.random() * 20 + 's';
      c.appendChild(s);
    }
  }
  function luces() {
    const l = $('luces'), col = ['#d4a94a', '#f4c6cf', '#f6ecdc', '#e0566e'];
    for (let i = 0; i < 16; i++) {
      const b = el('i'); b.style.background = col[i % 4]; b.style.color = col[i % 4]; b.style.animationDelay = (i % 4) * 0.4 + 's';
      l.appendChild(b);
    }
  }
  function nieve() {
    if (calmo) return;
    const c = $('nieve'), x = c.getContext('2d'), f = []; let w, h;
    const medir = () => { w = c.width = innerWidth; h = c.height = innerHeight; };
    medir(); addEventListener('resize', medir);
    for (let i = 0; i < 70; i++) f.push({ x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 2.5, v: .4 + Math.random() * .9, d: Math.random() * 6 });
    (function paso(t) {
      x.clearRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.8)';
      for (const p of f) {
        p.y += p.v; p.x += Math.sin(t / 1500 + p.d) * .4;
        if (p.y > h) { p.y = -5; p.x = Math.random() * w; }
        x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.3); x.fill();
      }
      requestAnimationFrame(paso);
    })(0);
  }

  $('empezar').addEventListener('click', () => { $('inicio').hidden = true; $('calendario').hidden = false; scrollTo(0, 0); });
  $('m-cerrar').addEventListener('click', cerrar);
  $('modal').addEventListener('click', e => { if (e.target === $('modal')) cerrar(); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (document.getElementById('popup-bloqueado')) cerrarPopup();
    else if (!$('modal').hidden) cerrar();
  });
  $('reiniciar').addEventListener('click', () => { if (confirm('¿Volver a cerrar todos los regalos?')) { abiertos = []; guardar(abiertos); crear(); } });

  // Actualiza los candados si la página sigue abierta pasada la medianoche
  setInterval(() => document.querySelectorAll('.regalo').forEach(estado), 60000);

  luces(); flotantes(); nieve(); crear();
})();
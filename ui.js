/* ALVA SIGEM · iconos sólidos (estilo "sólido y robusto") y marca compartida */
(function () {
  var P = {
    safe: '<rect x="5" y="7" width="38" height="33" rx="5" fill="var(--i1)"/><rect x="10" y="12" width="28" height="23" rx="3" fill="var(--i2)"/><circle cx="24" cy="23.5" r="8" fill="var(--i1)"/><circle cx="24" cy="23.5" r="3.2" fill="var(--ac)"/><rect x="11" y="40" width="6" height="4" rx="1" fill="var(--i1)"/><rect x="31" y="40" width="6" height="4" rx="1" fill="var(--i1)"/>',
    folder: '<rect x="5" y="5" width="27" height="36" rx="3" fill="var(--i1)"/><rect x="9" y="10" width="19" height="4" rx="1" fill="var(--i2)"/><path d="M13 22h11l3 4h17v14a3 3 0 0 1-3 3H16a3 3 0 0 1-3-3z" fill="var(--ac)"/>',
    transfer: '<path d="M5 9h25V3l14 10-14 10v-6H5z" fill="var(--ac)"/><path d="M43 31H18v-6L4 35l14 10v-6h25z" fill="var(--i1)"/>',
    'wallet-minus': '<rect x="4" y="14" width="38" height="28" rx="5" fill="var(--i1)"/><rect x="4" y="14" width="38" height="9" rx="4" fill="var(--i2)"/><rect x="31" y="28" width="12" height="8" rx="3" fill="var(--ac)"/><circle cx="37" cy="10" r="8.5" fill="var(--ac)"/><rect x="32.5" y="8.8" width="9" height="2.6" rx="1" fill="#fff"/>',
    'wallet-plus': '<rect x="4" y="14" width="38" height="28" rx="5" fill="var(--i1)"/><rect x="4" y="14" width="38" height="9" rx="4" fill="var(--i2)"/><rect x="31" y="28" width="12" height="8" rx="3" fill="var(--ac)"/><circle cx="37" cy="10" r="8.5" fill="var(--ac)"/><rect x="32.5" y="8.8" width="9" height="2.6" rx="1" fill="#fff"/><rect x="35.7" y="5.5" width="2.6" height="9" rx="1" fill="#fff"/>',
    clipboard: '<rect x="6" y="7" width="28" height="37" rx="4" fill="var(--i1)"/><rect x="10" y="13" width="20" height="27" rx="2" fill="var(--i2)"/><rect x="14" y="4" width="12" height="8" rx="2.5" fill="var(--ac)"/><rect x="14" y="19" width="12" height="2.6" rx="1" fill="var(--i1)"/><rect x="14" y="25" width="9" height="2.6" rx="1" fill="var(--i1)"/><circle cx="36" cy="35" r="9" fill="var(--ac)"/><circle cx="36" cy="35" r="3.4" fill="var(--bg)"/>',
    tag: '<path d="M4 9a4 4 0 0 1 4-4h16l19 19-19 19L4 25z" fill="var(--ac)"/><circle cx="14" cy="15" r="3.8" fill="var(--bg)"/>',
    chart: '<rect x="5" y="27" width="9" height="16" rx="1.5" fill="var(--i1)"/><rect x="19" y="18" width="9" height="25" rx="1.5" fill="var(--ac)"/><rect x="33" y="7" width="9" height="36" rx="1.5" fill="var(--i1)"/>',
    truck: '<rect x="3" y="13" width="25" height="20" rx="3" fill="var(--i1)"/><path d="M28 19h9l8 9v7H28z" fill="var(--ac)"/><circle cx="14" cy="36" r="5.5" fill="var(--i2)" stroke="var(--i1)" stroke-width="3"/><circle cx="36" cy="36" r="5.5" fill="var(--i2)" stroke="var(--i1)" stroke-width="3"/>',
    cart: '<path d="M4 17h40l-4.5 22.5a3 3 0 0 1-3 2.5h-25a3 3 0 0 1-3-2.5z" fill="var(--i1)"/><path d="M15 17l8-11M33 17L25 6" stroke="var(--ac)" stroke-width="4.5" stroke-linecap="round"/><rect x="13" y="23" width="4" height="13" rx="1.5" fill="var(--i2)"/><rect x="22" y="23" width="4" height="13" rx="1.5" fill="var(--i2)"/><rect x="31" y="23" width="4" height="13" rx="1.5" fill="var(--i2)"/>',
    gear: '<circle cx="24" cy="24" r="15" fill="var(--i1)"/><circle cx="24" cy="24" r="21" fill="none" stroke="var(--i1)" stroke-width="7" stroke-dasharray="6.6 6.6"/><circle cx="24" cy="24" r="6" fill="var(--ac)"/>',
    exit: '<path d="M6 5h20a3 3 0 0 1 3 3v6h-6V11H12v26h11v-3h6v6a3 3 0 0 1-3 3H6z" fill="var(--i1)"/><path d="M26 17l9 7-9 7v-4H17v-6h9z" fill="var(--ac)"/><path d="M35 24l9 0" stroke="var(--ac)" stroke-width="5"/>',
    close: '<circle cx="24" cy="24" r="20" fill="var(--i1)"/><path d="M16 16l16 16M32 16L16 32" stroke="var(--i2)" stroke-width="5" stroke-linecap="round"/>',
    alert: '<path d="M24 4l21 38H3z" fill="var(--ac)" stroke="var(--ac)" stroke-width="3" stroke-linejoin="round"/><rect x="22" y="17" width="4" height="13" rx="1.5" fill="#fff"/><circle cx="24" cy="35" r="2.4" fill="#fff"/>',
    doc: '<path d="M9 4h22l9 9v31H9z" fill="var(--i1)"/><path d="M31 4v9h9z" fill="var(--ac)"/><rect x="15" y="22" width="19" height="3" rx="1" fill="var(--i2)"/><rect x="15" y="29" width="19" height="3" rx="1" fill="var(--i2)"/><rect x="15" y="36" width="12" height="3" rx="1" fill="var(--i2)"/>'
  };
  var css = ':root{--i1:#2f4558;--i2:#d3dce2;--ac:#d9772b}' +
    '@media(prefers-color-scheme:dark){:root{--i1:#86a0b3;--i2:#0f2230;--ac:#e8913f}}' +
    '.ic{width:1.35em;height:1.35em;flex:none;vertical-align:-.3em}' +
    'button .ic{margin-right:6px}' +
    'nav button{display:flex;flex-direction:column;align-items:center;gap:2px;font-size:12px;padding:8px 12px}' +
    'nav button .ic{width:28px;height:28px;margin:0}' +
    'header .marca{flex:1}.marca{display:flex;align-items:center;gap:10px}.marca .logo{width:34px;height:34px;flex:none}' +
    'header button{display:flex;align-items:center;white-space:nowrap}header{gap:8px!important}.marca b{white-space:nowrap;font-size:16px!important}.pill{white-space:nowrap}header .ic{--i1:#c7d0d6;--i2:#0f2a33}' +
    '.login{min-height:100vh;display:flex;flex-direction:column}.login .sub{margin-top:auto;padding-top:28px}' +
    '.sub{color:var(--mut);font-size:13px;text-align:center;margin-top:28px}';
  document.head.insertAdjacentHTML('beforeend', '<style>' + css + '</style>');
  var sp = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">' +
    Object.keys(P).map(function (k) { return '<symbol id="i-' + k + '" viewBox="0 0 48 48">' + P[k] + '</symbol>'; }).join('') +
    '<symbol id="i-logo" viewBox="0 0 48 48"><rect width="48" height="48" rx="11" fill="#0f2a33"/><path d="M24 8L39 40h-7l-2.6-6.4H18.6L16 40H9zM21 28h6L24 20.5z" fill="#d9772b" fill-rule="evenodd"/></symbol></svg>';
  document.body.insertAdjacentHTML('afterbegin', sp);
  window.ic = function (n, s) {
    return '<svg class="ic"' + (s ? ' style="width:' + s + 'px;height:' + s + 'px"' : '') + ' aria-hidden="true"><use href="#i-' + n + '"/></svg>';
  };
  window.MARCA = '<span class="marca"><img class="logo" src="mark.webp" alt="" style="border-radius:8px"><b>ALVA SIGEM</b></span>';
  try {
    if (!sessionStorage.getItem('alva_splash')) {
      sessionStorage.setItem('alva_splash', '1');
      var s = document.createElement('div');
      s.setAttribute('aria-hidden', 'true');
      s.style.cssText = 'position:fixed;inset:0;z-index:99;background:#262c33;display:flex;align-items:center;justify-content:center;transition:opacity .5s';
      s.innerHTML = '<img src="tile.webp" alt="" style="width:min(68vw,320px);border-radius:13%;box-shadow:0 12px 40px #0008">';
      document.body.appendChild(s);
      setTimeout(function () { s.style.opacity = 0; setTimeout(function () { s.remove(); }, 500); }, 1100);
    }
  } catch (e) {}
  window.SUBTITULO = 'Sistema Integral de Gestión Empresarial y Mercantil.';
})();

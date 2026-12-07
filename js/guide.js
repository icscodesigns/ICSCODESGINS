(function () {
  var dlg, current = 0, app = null;

  function esc(t) {
    return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }

  function steps(a) {
    var name = esc(a.titulo);
    return [
      {
        title: 'Pulsa «Descargar APK»',
        body: '<p>Se abrirá en otra pestaña la última versión de ' + name + ' publicada en GitHub. Vuelve aquí para seguir la guía.</p>' +
              '<a class="btn guide-dl" href="' + esc(a.enlace) + '" target="_blank" rel="noopener" data-next>Descargar APK</a>',
        screen:
          '<div class="s-web">' +
            '<div class="s-bar"></div>' +
            '<div class="s-card"><i class="s-icon"></i><b>' + name + '</b><span class="s-line"></span><span class="s-line short"></span>' +
            '<span class="s-btn tap-target">Descargar APK</span></div>' +
          '</div>' +
          '<span class="tap tap-1"></span>'
      },
      {
        title: 'Abre el archivo que termina en .apk',
        body: '<p>En la página de GitHub baja hasta <b>Assets</b> y pulsa el archivo que acaba en <b>.apk</b>. Tu navegador lo descargará; los archivos «Source code» no hacen falta.</p>',
        screen:
          '<div class="s-gh">' +
            '<div class="s-bar"></div>' +
            '<b class="s-h">Assets</b>' +
            '<span class="s-row s-apk tap-target"><i></i>' + esc(a.id) + '.apk</span>' +
            '<span class="s-row"><i></i>Source code (zip)</span>' +
            '<span class="s-row"><i></i>Source code (tar.gz)</span>' +
            '<span class="s-progress"><i></i></span>' +
          '</div>' +
          '<span class="tap tap-2"></span>'
      },
      {
        title: 'Instala el archivo descargado',
        body: '<p>Abre la descarga y pulsa <b>Instalar</b>. Si aparece un aviso, pulsa <b>Instalar de todos modos</b>: sale porque la app no tiene la firma de Google Play, pero es 100% segura.</p>' +
              '<details class="guide-more"><summary>¿Te pide permiso para instalar apps?</summary>' +
              '<p>Android te lleva a Ajustes: activa <b>Permitir de esta fuente</b> para el navegador con el que descargaste (Chrome, Samsung Internet, Firefox…) y vuelve atrás.</p>' +
              '<p>Si no te lleva solo: <b>Ajustes › Aplicaciones › tu navegador › Instalar aplicaciones desconocidas › Permitir</b>.</p></details>',
        screen:
          '<div class="s-install">' +
            '<div class="s-sheet s-sheet-1"><i class="s-icon"></i><b>' + name + '</b><span>¿Quieres instalar esta app?</span>' +
              '<span class="s-actions"><em>Cancelar</em><em class="tap-target">Instalar</em></span></div>' +
            '<div class="s-sheet s-sheet-2"><b>App no analizada</b><span>Play Protect no conoce esta app.</span>' +
              '<span class="s-actions s-col"><em class="tap-target">Instalar de todos modos</em><em>Cancelar</em></span></div>' +
          '</div>' +
          '<span class="tap tap-3"></span>'
      },
      {
        title: 'Las actualizaciones llegan a la app',
        body: '<p>Cuando haya una versión nueva, ' + name + ' te avisará. Solo tendrás que repetir la instalación del paso 3.</p>',
        screen:
          '<div class="s-app">' +
            '<div class="s-bar"></div>' +
            '<span class="s-line"></span><span class="s-line"></span><span class="s-line short"></span>' +
            '<div class="s-update"><b>Nueva versión</b><span class="tap-target">Actualizar</span></div>' +
          '</div>' +
          '<span class="tap tap-4"></span>'
      }
    ];
  }

  function build() {
    dlg = document.createElement('dialog');
    dlg.className = 'guide';
    dlg.setAttribute('aria-labelledby', 'guide-title');
    dlg.innerHTML =
      '<div class="guide-head">' +
        '<h2 id="guide-title"></h2>' +
        '<button class="guide-x" type="button" aria-label="Cerrar">×</button>' +
      '</div>' +
      '<div class="guide-body">' +
        '<div class="phone" aria-hidden="true"><div class="screen"></div></div>' +
        '<div class="guide-text" aria-live="polite">' +
          '<p class="guide-count"></p>' +
          '<h3></h3>' +
          '<div class="guide-copy"></div>' +
        '</div>' +
      '</div>' +
      '<div class="guide-foot">' +
        '<div class="guide-dots" role="tablist" aria-label="Pasos"></div>' +
        '<div class="guide-nav">' +
          '<button type="button" class="guide-prev">Anterior</button>' +
          '<button type="button" class="guide-next">Siguiente</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(dlg);
    dlg.querySelector('.guide-x').addEventListener('click', function () { dlg.close(); });
    dlg.querySelector('.guide-prev').addEventListener('click', function () { show(current - 1); });
    dlg.querySelector('.guide-next').addEventListener('click', function () {
      if (current === 3) dlg.close(); else show(current + 1);
    });
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg) dlg.close();
      if (e.target.closest('[data-next]')) setTimeout(function () { show(1); }, 300);
    });
    dlg.addEventListener('keydown', function (e) {
      if (e.target.closest('summary, a, button')) return;
      if (e.key === 'ArrowRight' && current < 3) show(current + 1);
      if (e.key === 'ArrowLeft' && current > 0) show(current - 1);
    });
  }

  function show(i) {
    var all = steps(app);
    current = Math.max(0, Math.min(all.length - 1, i));
    var st = all[current];
    var screen = dlg.querySelector('.screen');
    screen.className = 'screen step-' + (current + 1);
    screen.innerHTML = st.screen;
    dlg.querySelector('.guide-count').textContent = 'Paso ' + (current + 1) + ' de ' + all.length;
    dlg.querySelector('.guide-text h3').textContent = st.title;
    dlg.querySelector('.guide-copy').innerHTML = st.body;
    dlg.querySelector('.guide-prev').disabled = current === 0;
    dlg.querySelector('.guide-next').textContent = current === all.length - 1 ? 'Entendido' : 'Siguiente';
    dlg.querySelector('.guide-dots').innerHTML = all.map(function (_, k) {
      return '<button type="button" role="tab" aria-label="Paso ' + (k + 1) + '" aria-selected="' + (k === current) + '"></button>';
    }).join('');
    Array.prototype.forEach.call(dlg.querySelectorAll('.guide-dots button'), function (b, k) {
      b.addEventListener('click', function () { show(k); });
    });
  }

  window.openGuide = function (a, card) {
    if (!dlg) build();
    app = a;
    var style = card.getAttribute('style') || '';
    dlg.setAttribute('style', style);
    dlg.querySelector('#guide-title').textContent = 'Cómo instalar ' + a.titulo;
    var icon = card.querySelector('.app-icon');
    dlg.style.setProperty('--app-icon', icon ? 'url("' + new URL(icon.getAttribute('src'), location.href).href + '")' : 'none');
    show(0);
    if (typeof dlg.showModal === 'function') dlg.showModal(); else window.open(a.enlace, '_blank', 'noopener');
    dlg.querySelector('.guide-next').focus();
  };
})();

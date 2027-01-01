  (function () {
    function iniciarFiltrosSegmentacion() {
      var btns = document.querySelectorAll('[data-filtro-segmento]');
      var grilla = document.getElementById('grilla-mensajes');
      var estadoEl = document.getElementById('pc-filtros-estado');
      var pagNav = document.querySelector('nav.paginacion');
      var dataEl = document.getElementById('pc-cat-mensajes-json');
      if (!btns.length || !grilla || !dataEl) return;

      var payload = { emoji: '🎂', sitio: 'https://paracumpleanos.com', items: [] };
      try {
        payload = JSON.parse(dataEl.textContent || '{}');
      } catch (_) {}

      var htmlOriginal = grilla.innerHTML;

      function construirParrafosDom(texto) {
        var cont = document.createElement('div');
        cont.className = 'card-texto-completo';
        cont.hidden = true;
        var bloques = String(texto || '').split('\n\n');
        for (var i = 0; i < bloques.length; i++) {
          var p = document.createElement('p');
          var lineas = bloques[i].split('\n');
          for (var j = 0; j < lineas.length; j++) {
            if (j > 0) p.appendChild(document.createElement('br'));
            p.appendChild(document.createTextNode(lineas[j]));
          }
          cont.appendChild(p);
        }
        return cont;
      }

      function crearTarjeta(item) {
        var sitioBase = payload.sitio || 'https://paracumpleanos.com';
        var urlItem = sitioBase + '/' + item.slug + '/';
        var emojiItem = payload.emoji || '🎂';

        var art = document.createElement('article');
        art.className = 'card';
        art.setAttribute('data-card-personalizable', '1');
        art.setAttribute('data-slug', item.slug);
        art.setAttribute('data-tono', item.tono);
        art.setAttribute('data-segmentos', (item.segmentos || []).join(','));
        art.setAttribute('data-palabras', String(item.palabras || 0));
        art.setAttribute('data-orig-titulo', item.titulo);
        art.setAttribute('data-orig-texto', item.texto);
        art.setAttribute('data-orig-resumen', item.resumen);

        var pMeta = document.createElement('p');
        pMeta.className = 'card-meta';
        var s1 = document.createElement('span');
        s1.textContent = item.tonoLabel;
        var sep1 = document.createElement('span');
        sep1.setAttribute('aria-hidden', 'true');
        sep1.textContent = '·';
        var s2 = document.createElement('span');
        s2.textContent = item.canalLabel;
        var sep2 = document.createElement('span');
        sep2.setAttribute('aria-hidden', 'true');
        sep2.textContent = '·';
        var s3 = document.createElement('span');
        s3.textContent = item.palabras + ' palabras';
        pMeta.appendChild(s1);
        pMeta.appendChild(sep1);
        pMeta.appendChild(s2);
        pMeta.appendChild(sep2);
        pMeta.appendChild(s3);
        art.appendChild(pMeta);

        var h3 = document.createElement('h3');
        var a = document.createElement('a');
        a.href = '/' + item.slug + '/';
        a.textContent = item.titulo;
        h3.appendChild(a);
        art.appendChild(h3);

        var pRes = document.createElement('p');
        pRes.className = 'card-resumen';
        pRes.textContent = item.resumen;
        art.appendChild(pRes);

        art.appendChild(construirParrafosDom(item.texto));

        var expRow = document.createElement('div');
        expRow.className = 'card-expand-row';
        var expIzq = document.createElement('div');
        expIzq.className = 'card-expand-izq';

        var btnLeer = document.createElement('button');
        btnLeer.type = 'button';
        btnLeer.className = 'btn-leer-mas';
        btnLeer.setAttribute('aria-expanded', 'false');
        btnLeer.setAttribute('aria-label', 'Leer completo: ' + item.titulo);
        btnLeer.textContent = 'Leer completo ▾';
        expIzq.appendChild(btnLeer);

        var btnFav = document.createElement('button');
        btnFav.type = 'button';
        btnFav.className = 'btn-favorita';
        btnFav.setAttribute('aria-pressed', 'false');
        btnFav.setAttribute('data-fav-slug', item.slug);
        btnFav.setAttribute('data-fav-titulo', item.titulo);
        btnFav.setAttribute('data-fav-emoji', emojiItem);
        btnFav.setAttribute('aria-label', 'Guardar en favoritas: ' + item.titulo);
        btnFav.textContent = '♡ Guardar';
        expIzq.appendChild(btnFav);

        expRow.appendChild(expIzq);

        var ctaTarj = document.createElement('a');
        ctaTarj.className = 'card-cta-tarjeta';
        ctaTarj.href = '/' + item.slug + '/';
        ctaTarj.textContent = 'Tarjeta PNG / Story →';
        expRow.appendChild(ctaTarj);
        art.appendChild(expRow);

        var acc = document.createElement('div');
        acc.className = 'acciones';

        var aWa = document.createElement('a');
        aWa.className = 'btn btn-wa';
        aWa.setAttribute('data-red', 'whatsapp');
        aWa.href = 'https://wa.me/?text=' + encodeURIComponent(item.texto);
        aWa.target = '_blank';
        aWa.rel = 'noopener';
        aWa.textContent = 'WhatsApp';
        acc.appendChild(aWa);

        var btnIg = document.createElement('button');
        btnIg.className = 'btn btn-ig';
        btnIg.type = 'button';
        btnIg.setAttribute('data-red', 'instagram');
        btnIg.setAttribute('data-ig-title', item.titulo);
        btnIg.setAttribute('data-ig-body', item.texto);
        btnIg.setAttribute('data-ig-text', item.texto);
        btnIg.setAttribute('data-ig-emoji', emojiItem);
        btnIg.setAttribute('data-ig-url', urlItem);
        btnIg.textContent = 'Instagram';
        acc.appendChild(btnIg);

        var pinTagsLista = [];
        var pinTagsVistos = {};
        function agregarTagPin(val) {
          var limpio = String(val || '').replace(/\s+/g, ' ').trim();
          if (!limpio) return;
          var k = limpio.toLowerCase();
          if (pinTagsVistos[k]) return;
          pinTagsVistos[k] = true;
          pinTagsLista.push(limpio);
        }
        agregarTagPin(payload.hubNombre);
        if (payload.destinatario && payload.destinatario !== 'general') {
          agregarTagPin(
            payload.esDuelo
              ? 'Mensajes de ' + payload.destinatario
              : 'Tarjetas de cumpleaños ' + payload.destinatario
          );
        }
        agregarTagPin(item.tonoLabel);
        agregarTagPin(item.canalLabel);
        agregarTagPin(payload.esDuelo ? 'Tarjetas de condolencias' : 'Tarjetas para compartir');
        agregarTagPin(payload.esDuelo ? 'Palabras de consuelo' : 'Frases de cumpleaños');

        var btnPin = document.createElement('button');
        btnPin.className = 'btn btn-pin';
        btnPin.type = 'button';
        btnPin.setAttribute('data-red', 'pinterest');
        btnPin.setAttribute('data-pin-title', item.titulo);
        btnPin.setAttribute('data-pin-body', item.texto);
        btnPin.setAttribute('data-pin-emoji', emojiItem);
        btnPin.setAttribute('data-pin-text', item.texto);
        btnPin.setAttribute('data-pin-desc', item.texto);
        btnPin.setAttribute('data-pin-tags', pinTagsLista.slice(0, 6).join(', '));
        btnPin.setAttribute('data-pin-url', urlItem);
        btnPin.setAttribute('data-pin-media', sitioBase + '/og-paracumpleanos.png');
        btnPin.textContent = 'Pinterest';
        acc.appendChild(btnPin);

        var aFb = document.createElement('a');
        aFb.className = 'btn btn-fb';
        aFb.setAttribute('data-red', 'facebook');
        aFb.href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(urlItem);
        aFb.target = '_blank';
        aFb.rel = 'noopener';
        aFb.textContent = 'Facebook';
        acc.appendChild(aFb);

        var btnCop = document.createElement('button');
        btnCop.className = 'btn btn-copiar';
        btnCop.type = 'button';
        btnCop.setAttribute('data-red', 'copiar');
        btnCop.setAttribute('data-text', item.texto);
        btnCop.textContent = 'Copiar';
        acc.appendChild(btnCop);

        art.appendChild(acc);

        var pStats = document.createElement('p');
        pStats.className = 'acciones-stats';
        pStats.setAttribute('data-share-resumen', '');
        pStats.hidden = true;
        pStats.setAttribute('aria-live', 'polite');
        art.appendChild(pStats);

        return art;
      }

      var esModoBlog = grilla.querySelectorAll('.frase-blog-item').length > 0;

      function aplicarSegmento(segId, label) {
        btns.forEach(function (b) {
          var ac = b.getAttribute('data-filtro-segmento') === segId;
          b.classList.toggle('activo', ac);
          b.setAttribute('aria-pressed', ac ? 'true' : 'false');
        });

        if (esModoBlog) {
          var itemsBlog = grilla.querySelectorAll('.frase-blog-item');
          var visibles = 0;
          itemsBlog.forEach(function (el) {
            if (segId === 'todos') {
              el.hidden = false;
              visibles++;
              return;
            }
            var segs = (el.getAttribute('data-segmentos') || '').split(',');
            var ok = segs.indexOf(segId) !== -1;
            el.hidden = !ok;
            if (ok) visibles++;
          });
          if (estadoEl) {
            if (segId === 'todos') {
              estadoEl.hidden = true;
            } else {
              estadoEl.textContent =
                'Mostrando ' +
                visibles +
                ' de ' +
                itemsBlog.length +
                ' frases de esta publicación en «' +
                label +
                '».';
              estadoEl.hidden = false;
            }
          }
          return;
        }

        if (segId === 'todos') {
          grilla.innerHTML = htmlOriginal;
          if (pagNav) pagNav.hidden = false;
          if (estadoEl) estadoEl.hidden = true;
        } else {
          var filtrados = (payload.items || []).filter(function (it) {
            return Array.isArray(it.segmentos) && it.segmentos.indexOf(segId) !== -1;
          });
          grilla.innerHTML = '';
          var frag = document.createDocumentFragment();
          filtrados.forEach(function (it) {
            frag.appendChild(crearTarjeta(it));
          });
          grilla.appendChild(frag);
          if (pagNav) pagNav.hidden = true;
          if (estadoEl) {
            estadoEl.textContent =
              'Mostrando ' +
              filtrados.length +
              ' de ' +
              (payload.items || []).length +
              ' publicaciones de toda la categoría en «' +
              label +
              '» (ordenadas de más reciente a más antigua).';
            estadoEl.hidden = false;
          }
        }

        if (typeof window.__pcReaplicarAniosAniv === 'function') {
          window.__pcReaplicarAniosAniv();
        }
        if (typeof window.__pcReaplicarPersonalizador === 'function') {
          window.__pcReaplicarPersonalizador();
        }
        if (typeof window.__pcSincronizarFavoritas === 'function') {
          window.__pcSincronizarFavoritas();
        }
      }

      btns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var segId = btn.getAttribute('data-filtro-segmento') || 'todos';
          var label = btn.getAttribute('data-filtro-label') || segId;
          aplicarSegmento(segId, label);
        });
      });
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', iniciarFiltrosSegmentacion);
    } else {
      iniciarFiltrosSegmentacion();
    }
  })();

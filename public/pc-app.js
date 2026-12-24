    (function () {
      var toastTimer = null;
      window.pcMostrarToast = function (mensaje, enlaceHref, enlaceTexto) {
        var el = document.getElementById('pc-toast');
        if (!el) return;
        el.innerHTML = '';
        var p = document.createElement('span');
        p.textContent = mensaje;
        el.appendChild(p);
        if (enlaceHref && enlaceTexto) {
          var a = document.createElement('a');
          a.href = enlaceHref;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.textContent = enlaceTexto;
          el.appendChild(a);
        }
        var btnClose = document.createElement('button');
        btnClose.type = 'button';
        btnClose.className = 'pc-toast-cerrar';
        btnClose.setAttribute('aria-label', 'Cerrar aviso');
        btnClose.textContent = '×';
        btnClose.addEventListener('click', function () { el.hidden = true; });
        el.appendChild(btnClose);
        el.hidden = false;
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { el.hidden = true; }, 6500);
      };

      function copiarAlPortapapeles(texto) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          return navigator.clipboard.writeText(texto).then(function () { return true; }, function () { return false; });
        }
        try {
          var ta = document.createElement('textarea');
          ta.value = texto;
          document.body.appendChild(ta);
          ta.select();
          var res = document.execCommand('copy');
          document.body.removeChild(ta);
          return Promise.resolve(res);
        } catch (_) {
          return Promise.resolve(false);
        }
      }

      function generarCanvasTarjeta(opts) {
        var mostrarTitulo = Boolean(opts.mostrarTitulo);
        var tituloCard = mostrarTitulo ? String(opts.title || '').trim() : '';
        var textoCard = opts.body || '';
        var emojiCard = opts.emoji || '🎂';
        var subtitulo = opts.subtitulo || '';
        var visualRef = opts.visualEl || document.querySelector('.tarjeta-visual');
        var fuente = opts.fuente || (visualRef && visualRef.getAttribute('data-fuente')) || 'editorial';
        var formato = opts.formato || (visualRef && visualRef.getAttribute('data-formato')) || 'cuadrada';

        var cInicio = (visualRef && visualRef.getAttribute('data-tema-inicio')) || '#fdf2f8';
        var cMedio = (visualRef && visualRef.getAttribute('data-tema-medio')) || '#fff7ed';
        var cFin = (visualRef && visualRef.getAttribute('data-tema-fin')) || '#e0f2fe';
        var cBorde = (visualRef && visualRef.getAttribute('data-tema-borde')) || '#e91e8c';
        var cAcento = (visualRef && visualRef.getAttribute('data-tema-acento')) || '#be185d';

        if (!subtitulo && visualRef) {
          subtitulo = visualRef.getAttribute('data-subtitulo') || '';
        }

        var canvas = document.createElement('canvas');
        var W = 1080;
        var minH = formato === 'story' ? 1920 : 1080;
        var ctx = canvas.getContext('2d');
        if (!ctx) return null;

        function wrapLineas(text, maxW, fontSpec) {
          ctx.font = fontSpec;
          var words = String(text || '').split(/\s+/).filter(Boolean);
          var lines = [];
          var line = '';
          for (var i = 0; i < words.length; i++) {
            var test = line ? line + ' ' + words[i] : words[i];
            if (ctx.measureText(test).width > maxW && line) {
              lines.push(line);
              line = words[i];
            } else {
              line = test;
            }
          }
          if (line) lines.push(line);
          return lines;
        }

        function prepararBloques(text, maxW, fontSpec, firmaSpec) {
          var paras = String(text || '').split(/\n{2,}/).map(function (p) { return p.trim(); }).filter(Boolean);
          return paras.map(function (p) {
            var esFirma = /^—\s/.test(p);
            var sublineas = p.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
            var wrapped = [];
            for (var k = 0; k < sublineas.length; k++) {
              var wLines = wrapLineas(sublineas[k], maxW, esFirma ? firmaSpec : fontSpec);
              for (var j = 0; j < wLines.length; j++) wrapped.push(wLines[j]);
            }
            return { esFirma: esFirma, lineas: wrapped };
          });
        }

        var fotoImg = window.__pcTarjetaFotoImg && window.__pcTarjetaFotoImg.naturalWidth ? window.__pcTarjetaFotoImg : null;
        var famTit = fuente === 'moderna' ? 'system-ui, -apple-system, sans-serif' : 'Georgia, serif';
        var famCuerpo = fuente === 'calida' ? 'Georgia, serif' : 'system-ui, -apple-system, sans-serif';
        var titleFont = (fuente === 'calida' ? 'italic bold ' : 'bold ') + (formato === 'story' ? '48px ' : '44px ') + famTit;
        var tLines = tituloCard ? wrapLineas(tituloCard, 860, titleFont) : [];
        var titleLineH = formato === 'story' ? 62 : 56;
        var baseTopEmoji = formato === 'story' ? 210 : 145;
        var baseTopSub = subtitulo ? baseTopEmoji + 68 : baseTopEmoji;
        var fotoSize = formato === 'story' ? 250 : 210;
        var fotoTop = (subtitulo ? baseTopSub + 46 : baseTopEmoji + 46);
        var baseTopTitle = fotoImg
          ? fotoTop + fotoSize + 64
          : (subtitulo ? baseTopSub + 66 : baseTopEmoji + 85);
        var yStartBody = tLines.length
          ? baseTopTitle + tLines.length * titleLineH + 30
          : (fotoImg ? fotoTop + fotoSize + 68 : (subtitulo ? baseTopSub + 76 : baseTopEmoji + 92));
        var bottomReserved = formato === 'story' ? 180 : 150;

        var candidatos = formato === 'story' ? [36, 32, 28] : [32, 28, 25];
        var elegida = null;
        for (var c = 0; c < candidatos.length; c++) {
          var fs = candidatos[c];
          var lh = Math.round(fs * 1.46);
          var gap = Math.round(fs * 0.62);
          var bFont = fs + 'px ' + famCuerpo;
          var fFont = 'italic 600 ' + fs + 'px Georgia, serif';
          var blks = prepararBloques(textoCard, 860, bFont, fFont);
          var hCuerpo = 0;
          for (var bi = 0; bi < blks.length; bi++) {
            hCuerpo += blks[bi].lineas.length * lh;
            if (bi < blks.length - 1) hCuerpo += gap;
          }
          if (yStartBody + hCuerpo + bottomReserved <= minH || c === candidatos.length - 1) {
            elegida = { fs: fs, lh: lh, gap: gap, bFont: bFont, fFont: fFont, blks: blks, hCuerpo: hCuerpo };
            if (yStartBody + hCuerpo + bottomReserved <= minH) break;
          }
        }

        var H = Math.max(minH, Math.ceil(yStartBody + elegida.hCuerpo + bottomReserved));
        canvas.width = W;
        canvas.height = H;

        var grad = ctx.createLinearGradient(0, 0, W, H);
        grad.addColorStop(0, cInicio);
        grad.addColorStop(0.55, cMedio);
        grad.addColorStop(1, cFin);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        ctx.strokeStyle = cBorde;
        ctx.lineWidth = 10;
        ctx.strokeRect(48, 48, W - 96, H - 96);

        ctx.fillStyle = cAcento;
        ctx.textAlign = 'center';
        ctx.font = (formato === 'story' ? '82px ' : '68px ') + 'system-ui, sans-serif';
        ctx.fillText(emojiCard, W / 2, baseTopEmoji);

        if (subtitulo) {
          ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
          ctx.fillText(subtitulo.toUpperCase(), W / 2, baseTopSub);
        }

        if (fotoImg) {
          var fx = Math.round((W - fotoSize) / 2);
          var fy = Math.round(fotoTop);
          var rad = 24;
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(fx + rad, fy);
          ctx.lineTo(fx + fotoSize - rad, fy);
          ctx.quadraticCurveTo(fx + fotoSize, fy, fx + fotoSize, fy + rad);
          ctx.lineTo(fx + fotoSize, fy + fotoSize - rad);
          ctx.quadraticCurveTo(fx + fotoSize, fy + fotoSize, fx + fotoSize - rad, fy + fotoSize);
          ctx.lineTo(fx + rad, fy + fotoSize);
          ctx.quadraticCurveTo(fx, fy + fotoSize, fx, fy + fotoSize - rad);
          ctx.lineTo(fx, fy + rad);
          ctx.quadraticCurveTo(fx, fy, fx + rad, fy);
          ctx.closePath();
          ctx.clip();
          var iw = fotoImg.naturalWidth;
          var ih = fotoImg.naturalHeight;
          var escFoto = Math.max(fotoSize / iw, fotoSize / ih);
          var dw = iw * escFoto;
          var dh = ih * escFoto;
          ctx.drawImage(fotoImg, fx + (fotoSize - dw) / 2, fy + (fotoSize - dh) / 2, dw, dh);
          ctx.restore();

          ctx.save();
          ctx.strokeStyle = cBorde;
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(fx + rad, fy);
          ctx.lineTo(fx + fotoSize - rad, fy);
          ctx.quadraticCurveTo(fx + fotoSize, fy, fx + fotoSize, fy + rad);
          ctx.lineTo(fx + fotoSize, fy + fotoSize - rad);
          ctx.quadraticCurveTo(fx + fotoSize, fy + fotoSize, fx + fotoSize - rad, fy + fotoSize);
          ctx.lineTo(fx + rad, fy + fotoSize);
          ctx.quadraticCurveTo(fx, fy + fotoSize, fx, fy + fotoSize - rad);
          ctx.lineTo(fx, fy + rad);
          ctx.quadraticCurveTo(fx, fy, fx + rad, fy);
          ctx.closePath();
          ctx.stroke();
          ctx.restore();
        }

        var y = yStartBody;
        if (tLines.length) {
          ctx.font = titleFont;
          ctx.fillStyle = cAcento;
          var yt = baseTopTitle;
          for (var i = 0; i < tLines.length; i++) {
            ctx.fillText(tLines[i], W / 2, yt);
            yt += titleLineH;
          }
          y = yt + 30;
        }
        if (y + elegida.hCuerpo + bottomReserved < H) {
          var extra = (H - (y + elegida.hCuerpo + bottomReserved)) * 0.42;
          y += Math.round(Math.max(0, extra));
        }

        for (var bi = 0; bi < elegida.blks.length; bi++) {
          var blk = elegida.blks[bi];
          ctx.font = blk.esFirma ? elegida.fFont : elegida.bFont;
          ctx.fillStyle = blk.esFirma ? cAcento : '#1f2937';
          for (var li = 0; li < blk.lineas.length; li++) {
            ctx.fillText(blk.lineas[li], W / 2, y);
            y += elegida.lh;
          }
          if (bi < elegida.blks.length - 1) y += elegida.gap;
        }

        ctx.fillStyle = '#b45309';
        ctx.font = 'bold 28px system-ui, sans-serif';
        ctx.fillText('paracumpleanos.com', W / 2, H - 88);

        return { canvas: canvas, formato: formato };
      }

      window.pcRegistrarPopularidadPub = function (slug, peso) {
        if (!slug) return;
        try {
          var key = 'pc_popularidad_pubs_v1';
          var map = JSON.parse(localStorage.getItem(key) || '{}');
          map[slug] = (Number(map[slug]) || 0) + (Number(peso) || 1);
          localStorage.setItem(key, JSON.stringify(map));
        } catch (_) {}
      };

      function detectarSlugDesdeNodo(nodo) {
        if (!nodo || !nodo.closest) return '';
        var card = nodo.closest('[data-slug]');
        if (card) return card.getAttribute('data-slug') || '';
        var det = document.getElementById('mensaje-cuerpo');
        if (det) return det.getAttribute('data-slug') || '';
        return '';
      }

      function detectarMetaCompartido(nodo) {
        var slug = detectarSlugDesdeNodo(nodo);
        var card = nodo && nodo.closest ? nodo.closest('article.card') : null;
        if (card) {
          var favB = card.querySelector('.btn-favorita');
          var h3a = card.querySelector('h3 a');
          return {
            slug: slug || (h3a ? h3a.getAttribute('href').replace(/^\/|\/$/g, '') : ''),
            titulo: card.getAttribute('data-orig-titulo') || (h3a ? h3a.textContent.trim() : '') || slug,
            url: slug ? '/' + slug + '/' : window.location.pathname,
            emoji: (favB && favB.getAttribute('data-fav-emoji')) || '🎂'
          };
        }
        var favItem = nodo && nodo.closest ? nodo.closest('.pc-fav-item') : null;
        if (favItem) {
          var fLink = favItem.querySelector('.pc-fav-item-titulo');
          var fHref = fLink ? fLink.getAttribute('href') : '';
          var fSlug = fHref ? fHref.replace(/^\/|\/$/g, '') : slug;
          return {
            slug: fSlug || 'guardada',
            titulo: (fLink ? fLink.textContent.trim() : '') || fSlug,
            url: fHref || '/',
            emoji: '🎂'
          };
        }
        if (nodo && nodo.id === 'studio-btn-copiar') {
          return {
            slug: 'estudio-rapido-portada',
            titulo: 'Tarjeta personalizada (Estudio rápido)',
            url: '/',
            emoji: '🎂'
          };
        }
        var h1 = document.querySelector('main h1');
        var det = document.getElementById('mensaje-cuerpo');
        var pathSlug = window.location.pathname.replace(/^\/|\/$/g, '') || 'inicio';
        return {
          slug: slug || (det && det.getAttribute('data-slug')) || pathSlug,
          titulo: (h1 ? h1.textContent.trim() : '') || document.title.replace(/\s*-\s*ParaCumpleanos.*$/, ''),
          url: window.location.pathname || '/',
          emoji: '🎂'
        };
      }

      document.addEventListener('click', function (e) {
        var leerMas = e.target.closest ? e.target.closest('.btn-leer-mas') : null;
        if (leerMas && leerMas.hasAttribute('aria-expanded')) {
          var cardLeer = leerMas.closest ? leerMas.closest('article.card') : null;
          var boxComp = cardLeer ? cardLeer.querySelector('.card-texto-completo') : null;
          var resEl = cardLeer ? cardLeer.querySelector('.card-resumen') : null;
          if (boxComp) {
            var abierto = leerMas.getAttribute('aria-expanded') === 'true';
            boxComp.hidden = abierto;
            if (resEl) resEl.hidden = !abierto;
            leerMas.setAttribute('aria-expanded', abierto ? 'false' : 'true');
            leerMas.textContent = abierto ? 'Leer completo ▾' : 'Ver resumen ▴';
            var slugExp = detectarSlugDesdeNodo(leerMas);
            if (!abierto && slugExp && window.pcRegistrarPopularidadPub) {
              window.pcRegistrarPopularidadPub(slugExp, 1);
            }
          }
          return;
        }

        var favBtn = e.target.closest ? e.target.closest('.btn-favorita') : null;
        if (favBtn) {
          var fSlug = favBtn.getAttribute('data-fav-slug') || detectarSlugDesdeNodo(favBtn);
          var fTitulo = favBtn.getAttribute('data-fav-titulo') || '';
          var fEmoji = favBtn.getAttribute('data-fav-emoji') || '🎂';
          var fCard = favBtn.closest ? favBtn.closest('article.card') : null;
          var fCopyBtn = fCard ? fCard.querySelector('.btn-copiar') : null;
          var fTexto = (fCopyBtn && fCopyBtn.getAttribute('data-text')) || (fCard && fCard.getAttribute('data-orig-texto')) || '';
          if (fSlug && window.__pcToggleFavorita) {
            window.__pcToggleFavorita({ slug: fSlug, titulo: fTitulo, emoji: fEmoji, texto: fTexto });
          }
          return;
        }

        var wa = e.target.closest ? e.target.closest('.btn-wa') : null;
        if (wa) {
          var slugWa = detectarSlugDesdeNodo(wa);
          if (slugWa && window.pcRegistrarPopularidadPub) window.pcRegistrarPopularidadPub(slugWa, 3);
          if (window.pcRegistrarCompartido) window.pcRegistrarCompartido('whatsapp', detectarMetaCompartido(wa));
        }

        var fb = e.target.closest ? e.target.closest('.btn-fb') : null;
        if (fb) {
          var slugFb = detectarSlugDesdeNodo(fb);
          if (slugFb && window.pcRegistrarPopularidadPub) window.pcRegistrarPopularidadPub(slugFb, 3);
          if (window.pcRegistrarCompartido) window.pcRegistrarCompartido('facebook', detectarMetaCompartido(fb));
        }

        var btn = e.target.closest ? e.target.closest('.btn-copiar') : null;
        if (btn && btn.hasAttribute('data-text')) {
          var slugCop = detectarSlugDesdeNodo(btn);
          if (slugCop && window.pcRegistrarPopularidadPub) window.pcRegistrarPopularidadPub(slugCop, 3);
          if (window.pcRegistrarCompartido) window.pcRegistrarCompartido('copiar', detectarMetaCompartido(btn));
          var texto = btn.getAttribute('data-text') || '';
          var original = btn.textContent;
          var enTarjetaGrilla = Boolean(btn.closest && btn.closest('article.card'));
          copiarAlPortapapeles(texto).then(function (ok) {
            if (!ok) return;
            btn.textContent = '¡Copiado! ✓';
            setTimeout(function () { btn.textContent = original; }, 2000);
            if (enTarjetaGrilla && slugCop && window.pcMostrarToast) {
              window.pcMostrarToast('✓ Texto copiado. ¿Querés bajarlo en tarjeta PNG o Story?', '/' + slugCop + '/', 'Abrir tarjeta →');
            }
          });
          return;
        }

        var dl = e.target.closest ? e.target.closest('.btn-descargar') : null;
        if (dl) {
          var slugDl = detectarSlugDesdeNodo(dl);
          if (slugDl && window.pcRegistrarPopularidadPub) window.pcRegistrarPopularidadPub(slugDl, 4);
          var visualDl = (dl.closest && dl.closest('.herr-modulo') && dl.closest('.herr-modulo').querySelector('.tarjeta-visual')) || document.querySelector('.tarjeta-visual');
          var resDl = generarCanvasTarjeta({
            title: dl.getAttribute('data-title') || '',
            mostrarTitulo: dl.getAttribute('data-mostrar-titulo') === '1',
            body: dl.getAttribute('data-body') || '',
            emoji: dl.getAttribute('data-emoji') || '🎂',
            fuente: dl.getAttribute('data-fuente') || '',
            formato: dl.getAttribute('data-formato') || '',
            subtitulo: dl.getAttribute('data-subtitulo') || '',
            visualEl: visualDl
          });
          if (!resDl) return;
          var a = document.createElement('a');
          a.download = resDl.formato === 'story' ? 'tarjeta-story-ig.png' : 'tarjeta-cumpleanos.png';
          a.href = resDl.canvas.toDataURL('image/png');
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          window.pcMostrarToast('✓ Tarjeta PNG descargada lista para compartir.');
          return;
        }

        var ig = e.target.closest ? e.target.closest('.btn-ig') : null;
        if (ig) {
          var slugIg = detectarSlugDesdeNodo(ig);
          if (slugIg && window.pcRegistrarPopularidadPub) window.pcRegistrarPopularidadPub(slugIg, 3);
          if (window.pcRegistrarCompartido) window.pcRegistrarCompartido('instagram', detectarMetaCompartido(ig));
          var visualIg = (ig.closest && ig.closest('.herr-modulo') && ig.closest('.herr-modulo').querySelector('.tarjeta-visual')) || document.querySelector('.tarjeta-visual');
          var igTitulo = ig.getAttribute('data-ig-title') || 'Feliz cumpleaños';
          var igCuerpo = ig.getAttribute('data-ig-body') || '';
          var igEmoji = ig.getAttribute('data-ig-emoji') || '🎂';
          var igTexto = ig.getAttribute('data-ig-text') || igCuerpo;
          var igUrl = ig.getAttribute('data-ig-url') || window.location.href;
          var caption = igTexto + '\n\nVía paracumpleanos.com';

          var resIg = generarCanvasTarjeta({
            title: igTitulo,
            mostrarTitulo: ig.getAttribute('data-mostrar-titulo') === '1',
            body: igCuerpo,
            emoji: igEmoji,
            fuente: ig.getAttribute('data-fuente') || '',
            formato: ig.getAttribute('data-formato') || '',
            subtitulo: ig.getAttribute('data-subtitulo') || '',
            visualEl: visualIg
          });

          function fallbackDescargaIg() {
            if (resIg) {
              var linkDl = document.createElement('a');
              linkDl.download = resIg.formato === 'story' ? 'tarjeta-story-instagram.png' : 'tarjeta-instagram.png';
              linkDl.href = resIg.canvas.toDataURL('image/png');
              document.body.appendChild(linkDl);
              linkDl.click();
              document.body.removeChild(linkDl);
            }
            copiarAlPortapapeles(caption).then(function () {
              window.pcMostrarToast(
                '✓ Imagen PNG para Instagram descargada y texto copiado.',
                'https://www.instagram.com/',
                'Abrir Instagram →'
              );
            });
          }

          if (resIg && resIg.canvas.toBlob && navigator.share && navigator.canShare) {
            resIg.canvas.toBlob(function (blob) {
              if (!blob) { fallbackDescargaIg(); return; }
              try {
                var file = new File([blob], 'tarjeta-instagram.png', { type: 'image/png' });
                if (navigator.canShare({ files: [file] })) {
                  navigator.share({
                    files: [file],
                    title: igTitulo,
                    text: caption,
                    url: igUrl
                  }).catch(function () { fallbackDescargaIg(); });
                  return;
                }
              } catch (_) {}
              fallbackDescargaIg();
            }, 'image/png');
          } else {
            fallbackDescargaIg();
          }
          return;
        }

        var pin = e.target.closest ? e.target.closest('.btn-pin') : null;
        if (pin) {
          var slugPin = detectarSlugDesdeNodo(pin);
          if (slugPin && window.pcRegistrarPopularidadPub) window.pcRegistrarPopularidadPub(slugPin, 3);
          if (window.pcRegistrarCompartido) window.pcRegistrarCompartido('pinterest', detectarMetaCompartido(pin));
          var visualPin = (pin.closest && pin.closest('.herr-modulo') && pin.closest('.herr-modulo').querySelector('.tarjeta-visual')) || document.querySelector('.tarjeta-visual');
          var pinTitulo = String(pin.getAttribute('data-pin-title') || document.title || '').trim();
          var pinCuerpo = pin.getAttribute('data-pin-body') || '';
          var pinEmoji = pin.getAttribute('data-pin-emoji') || '🎂';
          var pinTexto = pin.getAttribute('data-pin-text') || pinCuerpo;
          var pinDesc = String(pin.getAttribute('data-pin-desc') || pinTexto || '').trim();
          var pinTags = String(pin.getAttribute('data-pin-tags') || 'Tarjetas para compartir, Frases de cumpleaños').trim();
          var pinUrl = String(pin.getAttribute('data-pin-url') || window.location.href).trim();
          var pinMedia = String(pin.getAttribute('data-pin-media') || 'https://paracumpleanos.com/og-paracumpleanos.png').trim();
          var pinDescUrl = pinDesc.length > 500
            ? pinDesc.slice(0, 497).replace(/\s+\S*$/, '') + '…'
            : pinDesc;
          var pinCreateUrl =
            'https://www.pinterest.com/pin/create/button/?url=' +
            encodeURIComponent(pinUrl) +
            '&media=' +
            encodeURIComponent(pinMedia) +
            '&description=' +
            encodeURIComponent(pinDescUrl);

          var resPin = generarCanvasTarjeta({
            title: pinTitulo,
            mostrarTitulo: pin.getAttribute('data-mostrar-titulo') === '1',
            body: pinCuerpo,
            emoji: pinEmoji,
            fuente: pin.getAttribute('data-fuente') || '',
            formato: pin.getAttribute('data-formato') || '',
            subtitulo: pin.getAttribute('data-subtitulo') || '',
            visualEl: visualPin
          });

          var pinArchivo = resPin && resPin.formato === 'story'
            ? 'tarjeta-story-pinterest.png'
            : 'tarjeta-pinterest.png';
          var pinDataUrl = '';
          if (resPin) {
            try {
              pinDataUrl = resPin.canvas.toDataURL('image/png');
              var linkPinDl = document.createElement('a');
              linkPinDl.download = pinArchivo;
              linkPinDl.href = pinDataUrl;
              document.body.appendChild(linkPinDl);
              linkPinDl.click();
              document.body.removeChild(linkPinDl);
            } catch (_) {}
          }

          function abrirAsistentePin() {
            var dlg = document.getElementById('pc-pin-dialog');
            if (dlg && dlg.parentNode) dlg.parentNode.removeChild(dlg);

            dlg = document.createElement('dialog');
            dlg.id = 'pc-pin-dialog';
            dlg.className = 'pc-pin-dialog';
            dlg.setAttribute('aria-labelledby', 'pc-pin-dialog-titulo');

            var wrap = document.createElement('div');
            wrap.className = 'pc-pin-dialog-wrap';

            var head = document.createElement('div');
            head.className = 'pc-pin-dialog-head';
            var h2 = document.createElement('h2');
            h2.id = 'pc-pin-dialog-titulo';
            h2.textContent = 'Preparar Pin para Pinterest';
            head.appendChild(h2);
            var btnX = document.createElement('button');
            btnX.type = 'button';
            btnX.className = 'pc-pin-cerrar';
            btnX.setAttribute('aria-label', 'Cerrar ventana de Pinterest');
            btnX.textContent = '×';
            head.appendChild(btnX);
            wrap.appendChild(head);

            var body = document.createElement('div');
            body.className = 'pc-pin-dialog-body';

            var aviso = document.createElement('p');
            aviso.className = 'pc-pin-aviso';
            aviso.textContent = '✓ Descargamos tu tarjeta PNG exacta (' + pinArchivo + '). Pinterest solo permite precargar enlace y descripción por URL (no imágenes locales ni título/etiquetas), así que acá tenés cada campo listo para copiar con un clic:';
            body.appendChild(aviso);

            var grid = document.createElement('div');
            grid.className = 'pc-pin-grid';

            if (pinDataUrl) {
              var prevCol = document.createElement('div');
              prevCol.className = 'pc-pin-preview-col';
              var imgPrev = document.createElement('img');
              imgPrev.className = 'pc-pin-preview-img';
              imgPrev.src = pinDataUrl;
              imgPrev.alt = 'Vista previa de la tarjeta para Pinterest: ' + pinTitulo;
              prevCol.appendChild(imgPrev);

              var btnReDl = document.createElement('button');
              btnReDl.type = 'button';
              btnReDl.className = 'btn btn-descargar btn-sm pc-pin-btn-full';
              btnReDl.textContent = 'Descargar PNG de nuevo';
              btnReDl.addEventListener('click', function () {
                var a2 = document.createElement('a');
                a2.download = pinArchivo;
                a2.href = pinDataUrl;
                document.body.appendChild(a2);
                a2.click();
                document.body.removeChild(a2);
                if (window.pcMostrarToast) window.pcMostrarToast('✓ Tarjeta PNG descargada.');
              });
              prevCol.appendChild(btnReDl);

              if (resPin && resPin.canvas.toBlob && navigator.share && navigator.canShare) {
                var btnNativo = document.createElement('button');
                btnNativo.type = 'button';
                btnNativo.className = 'btn btn-pin btn-sm pc-pin-btn-full';
                btnNativo.textContent = 'Compartir imagen (móvil)';
                btnNativo.hidden = true;
                prevCol.appendChild(btnNativo);
                try {
                  resPin.canvas.toBlob(function (blob) {
                    if (!blob) return;
                    try {
                      var filePin = new File([blob], pinArchivo, { type: 'image/png' });
                      if (navigator.canShare({ files: [filePin] })) {
                        btnNativo.hidden = false;
                        btnNativo.addEventListener('click', function () {
                          navigator.share({
                            files: [filePin],
                            title: pinTitulo,
                            text: pinDesc + '\n\n' + pinUrl,
                            url: pinUrl
                          }).catch(function () {});
                        });
                      }
                    } catch (_) {}
                  }, 'image/png');
                } catch (_) {}
              }

              grid.appendChild(prevCol);
            }

            var camposCol = document.createElement('div');
            camposCol.className = 'pc-pin-campos-col';

            function agregarCampoPin(labelTxt, valorTxt, filas) {
              var bloque = document.createElement('div');
              bloque.className = 'pc-pin-campo';
              var top = document.createElement('div');
              top.className = 'pc-pin-campo-top';
              var lbl = document.createElement('span');
              lbl.className = 'pc-pin-campo-label';
              lbl.textContent = labelTxt;
              var btnC = document.createElement('button');
              btnC.type = 'button';
              btnC.className = 'btn-leer-mas pc-pin-btn-copiar';
              btnC.textContent = 'Copiar';
              btnC.addEventListener('click', function () {
                copiarAlPortapapeles(valorTxt).then(function (ok) {
                  if (!ok) return;
                  var orig = btnC.textContent;
                  btnC.textContent = '¡Copiado! ✓';
                  setTimeout(function () { btnC.textContent = orig; }, 1800);
                });
              });
              top.appendChild(lbl);
              top.appendChild(btnC);
              bloque.appendChild(top);

              var inputEl;
              if (filas && filas > 1) {
                inputEl = document.createElement('textarea');
                inputEl.rows = filas;
              } else {
                inputEl = document.createElement('input');
                inputEl.type = 'text';
              }
              inputEl.readOnly = true;
              inputEl.className = 'pc-pin-campo-input';
              inputEl.value = valorTxt;
              inputEl.addEventListener('focus', function () { inputEl.select(); });
              bloque.appendChild(inputEl);
              camposCol.appendChild(bloque);
            }

            agregarCampoPin('Título', pinTitulo, 1);
            agregarCampoPin('Descripción', pinDesc, 4);
            agregarCampoPin('Etiquetas (temas)', pinTags, 1);
            agregarCampoPin('Enlace', pinUrl, 1);

            grid.appendChild(camposCol);
            body.appendChild(grid);
            wrap.appendChild(body);

            var foot = document.createElement('div');
            foot.className = 'pc-pin-dialog-foot';

            var btnTodo = document.createElement('button');
            btnTodo.type = 'button';
            btnTodo.className = 'btn btn-copiar';
            btnTodo.textContent = 'Copiar todo';
            btnTodo.addEventListener('click', function () {
              var bloqueTodo =
                'Título: ' + pinTitulo + '\n\n' +
                'Descripción:\n' + pinDesc + '\n\n' +
                'Etiquetas: ' + pinTags + '\n' +
                'Enlace: ' + pinUrl;
              copiarAlPortapapeles(bloqueTodo).then(function (ok) {
                if (!ok) return;
                btnTodo.textContent = '¡Todo copiado! ✓';
                setTimeout(function () { btnTodo.textContent = 'Copiar todo'; }, 2000);
              });
            });
            foot.appendChild(btnTodo);

            var aDirecto = document.createElement('a');
            aDirecto.className = 'btn-leer-mas pc-pin-link-directo';
            aDirecto.href = 'https://www.pinterest.com/pin-creation-tool/';
            aDirecto.target = '_blank';
            aDirecto.rel = 'noopener noreferrer';
            aDirecto.textContent = 'Crear Pin directo →';
            foot.appendChild(aDirecto);

            var aAbrir = document.createElement('a');
            aAbrir.className = 'btn btn-pin';
            aAbrir.href = pinCreateUrl;
            aAbrir.target = '_blank';
            aAbrir.rel = 'noopener noreferrer';
            aAbrir.textContent = 'Abrir Pinterest (Crear Pin) →';
            foot.appendChild(aAbrir);

            wrap.appendChild(foot);
            dlg.appendChild(wrap);
            document.body.appendChild(dlg);

            function cerrarPin() {
              if (typeof dlg.close === 'function' && dlg.open) dlg.close();
              else dlg.removeAttribute('open');
            }
            btnX.addEventListener('click', cerrarPin);
            dlg.addEventListener('click', function (ev) {
              if (ev.target === dlg) cerrarPin();
            });
            dlg.addEventListener('close', function () {
              if (dlg.parentNode) dlg.parentNode.removeChild(dlg);
            });

            if (typeof dlg.showModal === 'function') {
              dlg.showModal();
            } else {
              dlg.setAttribute('open', 'open');
            }
          }

          abrirAsistentePin();
          return;
        }

        var imp = e.target.closest ? e.target.closest('.btn-imprimir') : null;
        if (imp) {
          var printMode = imp.getAttribute('data-print-mode') || '';
          var mod = imp.closest ? imp.closest('.herr-modulo') : null;
          document.body.classList.remove('pc-print-con-solo', 'pc-print-postal', 'pc-print-banderines');
          document.querySelectorAll('.herr-modulo.pc-print-solo').forEach(function (el) {
            el.classList.remove('pc-print-solo');
          });
          if (printMode === 'banderines') {
            document.body.classList.add('pc-print-banderines');
            if (mod) {
              document.body.classList.add('pc-print-con-solo');
              mod.classList.add('pc-print-solo');
            }
          } else if (mod) {
            document.body.classList.add('pc-print-con-solo');
            mod.classList.add('pc-print-solo');
          } else {
            document.body.classList.add('pc-print-postal');
          }
          window.addEventListener('afterprint', function limpiarSoloPrint() {
            document.body.classList.remove('pc-print-con-solo', 'pc-print-postal', 'pc-print-banderines');
            if (mod) mod.classList.remove('pc-print-solo');
            window.removeEventListener('afterprint', limpiarSoloPrint);
          });
          if (typeof window.print === 'function') {
            window.print();
          }
        }
      });

      // Chequeo pasivo de notificacion diaria motivacional si el visitante activo alertas
      try {
        var raw = localStorage.getItem('pc_motivacion_diaria');
        if (raw && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          var conf = JSON.parse(raw);
          var hoyStr = new Date().toISOString().slice(0, 10);
          if (conf && conf.activo && conf.push && conf.ultimaFechaNotif !== hoyStr) {
            var partesH = String(conf.hora || '08:30').split(':');
            var minsObj = Number(partesH[0] || 8) * 60 + Number(partesH[1] || 30);
            var ahoraD = new Date();
            var minsAhora = ahoraD.getHours() * 60 + ahoraD.getMinutes();
            if (minsAhora >= minsObj) {
              var titEl = document.getElementById('motiv-frase-link');
              var cueEl = document.getElementById('motiv-frase-cuerpo');
              if (titEl && cueEl) {
                new Notification('✨ ' + titEl.textContent, { body: cueEl.textContent, icon: '/logopc.png' });
                conf.ultimaFechaNotif = hoyStr;
                localStorage.setItem('pc_motivacion_diaria', JSON.stringify(conf));
              }
            }
          }
        }
      } catch (_) {}
      // Filtro rapido para los 196 paises en el menu lateral + hidratacion diferida en paginas de mensaje/paginacion
      document.addEventListener('input', function (ev) {
        var inp = ev.target;
        if (!inp || inp.id !== 'sidebar-filtro-paises') return;
        var listaPaises = document.getElementById('sidebar-paises-lista');
        if (!listaPaises) return;
        var q = String(inp.value || '')
          .trim()
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '');
        var items = listaPaises.children;
        for (var i = 0; i < items.length; i++) {
          var li = items[i];
          var nombre = li.getAttribute('data-pais') || '';
          li.hidden = q.length > 0 && nombre.indexOf(q) === -1;
        }
      });

      (function () {
        var sidebarEl = document.querySelector('aside.sidebar');
        if (!sidebarEl || !sidebarEl.querySelector('[data-sidebar-grupo], [data-sidebar-hitos]')) return;
        var cacheMem = null;
        var promesaCarga = null;
        var SS_KEY = 'pc_sidebar_datos_v1';

        function obtenerDatosSidebar() {
          if (cacheMem) return Promise.resolve(cacheMem);
          try {
            var raw = sessionStorage.getItem(SS_KEY);
            if (raw) {
              cacheMem = JSON.parse(raw);
              return Promise.resolve(cacheMem);
            }
          } catch (_) {}
          if (!promesaCarga) {
            promesaCarga = fetch('/sidebar-datos.json')
              .then(function (r) {
                if (!r.ok) throw new Error('HTTP ' + r.status);
                return r.json();
              })
              .then(function (data) {
                cacheMem = data;
                try { sessionStorage.setItem(SS_KEY, JSON.stringify(data)); } catch (_) {}
                return data;
              });
          }
          return promesaCarga;
        }

        function hidratarDetalle(det) {
          if (!det || det.getAttribute('data-sidebar-cargado') === '1') return;
          var grupoId = det.getAttribute('data-sidebar-grupo');
          var esHitos = det.getAttribute('data-sidebar-hitos') === '1';
          if (!grupoId && !esHitos) return;
          det.setAttribute('data-sidebar-cargado', '1');
          obtenerDatosSidebar()
            .then(function (datos) {
              if (!datos) return;
              if (grupoId && datos.grupos && Array.isArray(datos.grupos[grupoId])) {
                var ul = document.createElement('ul');
                var lista = datos.grupos[grupoId];
                for (var i = 0; i < lista.length; i++) {
                  var par = lista[i];
                  var li = document.createElement('li');
                  var a = document.createElement('a');
                  a.href = '/' + par[0] + '/';
                  a.textContent = par[1];
                  li.appendChild(a);
                  ul.appendChild(li);
                }
                det.appendChild(ul);
              } else if (esHitos && Array.isArray(datos.paises)) {
                var paises = datos.paises;
                var ulAcc = document.createElement('ul');
                ulAcc.className = 'sidebar-hitos-accesos';
                [
                  ['/hitos-historicos/', 'Atlas completo (' + paises.length + ' países)'],
                  ['/calendario/', 'Calendario sin año (366 días)'],
                  ['/herramientas/#banderines-imprimir', 'Banderines A4 para imprimir']
                ].forEach(function (acc) {
                  var liA = document.createElement('li');
                  var aA = document.createElement('a');
                  aA.href = acc[0];
                  aA.textContent = acc[1];
                  liA.appendChild(aA);
                  ulAcc.appendChild(liA);
                });
                det.appendChild(ulAcc);

                var boxBusc = document.createElement('div');
                boxBusc.className = 'sidebar-paises-buscador';
                var lbl = document.createElement('label');
                lbl.className = 'sr-only';
                lbl.setAttribute('for', 'sidebar-filtro-paises');
                lbl.textContent = 'Buscar entre los ' + paises.length + ' países';
                var inpP = document.createElement('input');
                inpP.type = 'search';
                inpP.id = 'sidebar-filtro-paises';
                inpP.className = 'sidebar-paises-filtro';
                inpP.placeholder = 'Buscar entre ' + paises.length + ' países…';
                inpP.autocomplete = 'off';
                boxBusc.appendChild(lbl);
                boxBusc.appendChild(inpP);
                det.appendChild(boxBusc);

                var ulP = document.createElement('ul');
                ulP.className = 'sidebar-paises-lista';
                ulP.id = 'sidebar-paises-lista';
                ulP.setAttribute('aria-label', 'Los ' + paises.length + ' países del mundo');
                for (var j = 0; j < paises.length; j++) {
                  var p = paises[j];
                  var liP = document.createElement('li');
                  liP.setAttribute('data-pais', p[1]);
                  var aP = document.createElement('a');
                  aP.href = '/hitos-historicos/' + p[0] + '/';
                  aP.textContent = p[2];
                  liP.appendChild(aP);
                  ulP.appendChild(liP);
                }
                det.appendChild(ulP);
              }
            })
            .catch(function () {
              det.removeAttribute('data-sidebar-cargado');
            });
        }

        sidebarEl.querySelectorAll('details[data-sidebar-grupo], details[data-sidebar-hitos]').forEach(function (det) {
          det.addEventListener('toggle', function () {
            if (det.open) hidratarDetalle(det);
          });
        });
      })();

      (function () {
        if (window.innerWidth < 960) return;
        var sidebarEl = document.querySelector('aside.sidebar');
        if (!sidebarEl) return;
        var famOpen = sidebarEl.querySelector('.sidebar-grupo--famosos[open]');
        if (famOpen && sidebarEl.scrollHeight > sidebarEl.clientHeight) {
          sidebarEl.scrollTop = Math.max(0, famOpen.offsetTop - 20);
        }
      })();

      // Favoritas guardadas + Contador de lo mas compartido por red (WhatsApp, Instagram, Facebook, Copiar)
      (function () {
        var FAV_KEY = 'pc_favoritas_v1';
        var COMP_KEY = 'pc_compartidos_v1';
        var REDES = ['whatsapp', 'instagram', 'pinterest', 'facebook', 'copiar'];
        var NOMBRES_RED = {
          whatsapp: 'WhatsApp',
          instagram: 'Instagram',
          pinterest: 'Pinterest',
          facebook: 'Facebook',
          copiar: 'Copiar'
        };
        var barra = document.getElementById('pc-favoritas-barra');
        var barraLabel = document.getElementById('pc-favoritas-barra-label');
        var countEl = document.getElementById('pc-favoritas-count');
        var dialog = document.getElementById('pc-favoritas-dialog');
        var listaEl = document.getElementById('pc-fav-lista');
        var btnCerrar = document.getElementById('pc-fav-cerrar');
        var btnListo = document.getElementById('pc-fav-listo');
        var btnVaciar = document.getElementById('pc-fav-vaciar');
        var btnRespaldo = document.getElementById('pc-fav-respaldo');
        var tabFavs = document.getElementById('pc-tab-favs');
        var tabComp = document.getElementById('pc-tab-comp');
        var tabFavsCount = document.getElementById('pc-tab-favs-count');
        var tabCompCount = document.getElementById('pc-tab-comp-count');
        var panelFavs = document.getElementById('pc-panel-favs');
        var panelComp = document.getElementById('pc-panel-comp');
        var modalCompRedes = document.getElementById('pc-modal-comp-redes');
        var modalCompLista = document.getElementById('pc-modal-comp-lista');
        var modalCompHistorial = document.getElementById('pc-modal-comp-historial');
        var btnModalCompArchivo = document.getElementById('pc-modal-comp-archivo');
        var btnModalCompDescargar = document.getElementById('pc-modal-comp-descargar');
        var btnHomeCompDescargar = document.getElementById('pc-home-comp-descargar');
        var filtroRedHome = 'todas';
        var tabActiva = 'favs';
        var ARCHIVO_PUBLICO_URL = '/compartidos-historial.json';
        var API_COMPARTIDOS_URL = window.PC_COMPARTIDOS_API || '/api/compartidos';
        var estadoPublicoCache = null;

        function leerFavs() {
          try {
            var arr = JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
            return Array.isArray(arr) ? arr : [];
          } catch (_) {
            return [];
          }
        }
        function guardarFavs(arr) {
          try {
            localStorage.setItem(FAV_KEY, JSON.stringify(arr.slice(0, 40)));
          } catch (_) {}
        }
        function crearEstadoCompVacio() {
          return {
            version: 1,
            actualizado: '',
            totales: { whatsapp: 0, instagram: 0, pinterest: 0, facebook: 0, copiar: 0 },
            totalGlobal: 0,
            items: {},
            historial: []
          };
        }
        function normalizarEstadoComp(raw) {
          if (!raw || typeof raw !== 'object') return crearEstadoCompVacio();
          var limpio = crearEstadoCompVacio();
          var rawItems = raw.items && typeof raw.items === 'object' ? raw.items : {};
          Object.keys(rawItems).forEach(function (k) {
            var it = rawItems[k];
            if (!it || !it.redes) return;
            var r = {
              whatsapp: Math.max(0, Math.floor(Number(it.redes.whatsapp) || 0)),
              instagram: Math.max(0, Math.floor(Number(it.redes.instagram) || 0)),
              pinterest: Math.max(0, Math.floor(Number(it.redes.pinterest) || 0)),
              facebook: Math.max(0, Math.floor(Number(it.redes.facebook) || 0)),
              copiar: Math.max(0, Math.floor(Number(it.redes.copiar) || 0))
            };
            var tot = r.whatsapp + r.instagram + r.pinterest + r.facebook + r.copiar;
            if (tot <= 0) return;
            var sl = String(it.slug || k).trim();
            if (!sl) return;
            limpio.items[sl] = {
              slug: sl,
              titulo: String(it.titulo || sl).trim(),
              url: String(it.url || ('/' + sl + '/')).trim(),
              emoji: String(it.emoji || '🎂'),
              redes: r,
              total: tot,
              ultimo: String(it.ultimo || '')
            };
            limpio.totales.whatsapp += r.whatsapp;
            limpio.totales.instagram += r.instagram;
            limpio.totales.pinterest += r.pinterest;
            limpio.totales.facebook += r.facebook;
            limpio.totales.copiar += r.copiar;
          });
          limpio.totalGlobal =
            limpio.totales.whatsapp +
            limpio.totales.instagram +
            limpio.totales.pinterest +
            limpio.totales.facebook +
            limpio.totales.copiar;
          if (Array.isArray(raw.historial)) {
            var vistos = {};
            for (var i = 0; i < raw.historial.length; i++) {
              var ev = raw.historial[i];
              if (!ev || typeof ev !== 'object') continue;
              if (REDES.indexOf(ev.red) === -1) continue;
              var slEv = String(ev.slug || '').trim();
              if (!slEv) continue;
              var idEv = String(ev.id || (slEv + '_' + ev.red + '_' + (ev.fecha || i))).trim();
              if (vistos[idEv]) continue;
              vistos[idEv] = true;
              limpio.historial.push({
                id: idEv,
                red: ev.red,
                slug: slEv,
                titulo: String(ev.titulo || slEv).trim(),
                url: String(ev.url || ('/' + slEv + '/')).trim(),
                emoji: String(ev.emoji || '🎂'),
                pagina: String(ev.pagina || ('/' + slEv + '/')).trim(),
                fecha: String(ev.fecha || '')
              });
            }
            limpio.historial.sort(function (a, b) {
              return String(b.fecha || '').localeCompare(String(a.fecha || ''));
            });
            limpio.historial = limpio.historial.slice(0, 500);
          }
          limpio.actualizado = String(raw.actualizado || (limpio.historial[0] ? limpio.historial[0].fecha : ''));
          return limpio;
        }
        function aplicarEventoEnEstado(estado, ev) {
          if (!ev || REDES.indexOf(ev.red) === -1 || !ev.slug) return estado;
          for (var i = 0; i < estado.historial.length; i++) {
            if (estado.historial[i].id === ev.id) return estado;
          }
          var prev = estado.items[ev.slug] || {
            slug: ev.slug,
            titulo: ev.titulo || ev.slug,
            url: ev.url || ('/' + ev.slug + '/'),
            emoji: ev.emoji || '🎂',
            redes: { whatsapp: 0, instagram: 0, pinterest: 0, facebook: 0, copiar: 0 },
            total: 0,
            ultimo: ''
          };
          prev.titulo = ev.titulo || prev.titulo;
          prev.url = ev.url || prev.url;
          prev.emoji = ev.emoji || prev.emoji;
          prev.redes[ev.red] = (prev.redes[ev.red] || 0) + 1;
          prev.total = prev.redes.whatsapp + prev.redes.instagram + prev.redes.pinterest + prev.redes.facebook + prev.redes.copiar;
          prev.ultimo = ev.fecha || prev.ultimo;
          estado.items[ev.slug] = prev;
          estado.totales[ev.red] = (estado.totales[ev.red] || 0) + 1;
          estado.totalGlobal =
            estado.totales.whatsapp +
            estado.totales.instagram +
            estado.totales.pinterest +
            estado.totales.facebook +
            estado.totales.copiar;
          estado.actualizado = ev.fecha || estado.actualizado;
          estado.historial.unshift(ev);
          if (estado.historial.length > 500) estado.historial = estado.historial.slice(0, 500);
          return estado;
        }
        function leerCompartidosLocal() {
          try {
            var raw = JSON.parse(localStorage.getItem(COMP_KEY) || 'null');
            return normalizarEstadoComp(raw);
          } catch (_) {
            return crearEstadoCompVacio();
          }
        }
        function guardarCompartidosLocal(estado) {
          try {
            localStorage.setItem(COMP_KEY, JSON.stringify(estado));
          } catch (_) {}
        }
        function fusionarPublicoYLocal(publico, local) {
          var base = normalizarEstadoComp(publico);
          var loc = normalizarEstadoComp(local);
          var idsPub = {};
          for (var i = 0; i < base.historial.length; i++) idsPub[base.historial[i].id] = true;
          var pendientes = loc.historial.filter(function (ev) { return !idsPub[ev.id]; }).reverse();
          for (var j = 0; j < pendientes.length; j++) {
            aplicarEventoEnEstado(base, pendientes[j]);
          }
          return base;
        }
        function leerCompartidos() {
          var loc = leerCompartidosLocal();
          if (estadoPublicoCache) return fusionarPublicoYLocal(estadoPublicoCache, loc);
          return loc;
        }
        function rankearCompartidos(estado, filtro, limite) {
          var arr = Object.keys(estado.items).map(function (k) { return estado.items[k]; });
          arr = arr.filter(function (it) {
            return filtro === 'todas' ? it.total > 0 : (it.redes[filtro] || 0) > 0;
          });
          arr.sort(function (a, b) {
            var sa = filtro === 'todas' ? a.total : (a.redes[filtro] || 0);
            var sb = filtro === 'todas' ? b.total : (b.redes[filtro] || 0);
            if (sb !== sa) return sb - sa;
            if (b.total !== a.total) return b.total - a.total;
            return String(b.ultimo || '').localeCompare(String(a.ultimo || ''));
          });
          return arr.slice(0, limite || 10);
        }
        function filtrarHistorial(estado, filtro, limite) {
          var lista = estado.historial || [];
          if (filtro && filtro !== 'todas') {
            lista = lista.filter(function (ev) { return ev.red === filtro; });
          }
          return lista.slice(0, limite || 25);
        }
        function formatearFechaHora(iso) {
          if (!iso) return 'Recién';
          var d = new Date(iso);
          if (isNaN(d.getTime())) return String(iso).slice(0, 16).replace('T', ' ');
          var dd = String(d.getDate()).padStart(2, '0');
          var mm = String(d.getMonth() + 1).padStart(2, '0');
          var yyyy = d.getFullYear();
          var hh = String(d.getHours()).padStart(2, '0');
          var mi = String(d.getMinutes()).padStart(2, '0');
          return dd + '/' + mm + '/' + yyyy + ' · ' + hh + ':' + mi;
        }
        function resumirRedesTexto(redes) {
          var partes = [];
          for (var i = 0; i < REDES.length; i++) {
            var r = REDES[i];
            if (redes[r] > 0) partes.push(NOMBRES_RED[r] + ' ' + redes[r]);
          }
          return partes.join(' · ');
        }
        function crearFilaRanking(item, idx) {
          var art = document.createElement('article');
          art.className = 'comp-item';
          var rank = document.createElement('span');
          rank.className = 'comp-rank';
          rank.textContent = '#' + (idx + 1);
          art.appendChild(rank);
          var body = document.createElement('div');
          body.className = 'comp-item-body';
          var a = document.createElement('a');
          a.className = 'comp-item-titulo';
          a.href = item.url || ('/' + item.slug + '/');
          a.textContent = item.titulo || item.slug;
          body.appendChild(a);
          var badges = document.createElement('div');
          badges.className = 'comp-item-badges';
          REDES.forEach(function (r) {
            if (item.redes[r] > 0) {
              var sp = document.createElement('span');
              sp.className = 'comp-badge comp-badge--' + r;
              sp.textContent = NOMBRES_RED[r] + ': ' + item.redes[r];
              badges.appendChild(sp);
            }
          });
          body.appendChild(badges);
          art.appendChild(body);
          var totalEl = document.createElement('span');
          totalEl.className = 'comp-item-total';
          totalEl.textContent = item.total + (item.total === 1 ? ' vez' : ' veces');
          art.appendChild(totalEl);
          return art;
        }
        function crearFilaHistorial(ev) {
          var li = document.createElement('li');
          li.className = 'comp-hist-row';
          var main = document.createElement('div');
          main.className = 'comp-hist-main';
          var top = document.createElement('div');
          top.className = 'comp-hist-top';
          var badge = document.createElement('span');
          badge.className = 'comp-badge comp-badge--' + ev.red;
          badge.textContent = NOMBRES_RED[ev.red] || ev.red;
          top.appendChild(badge);
          var a = document.createElement('a');
          a.className = 'comp-hist-link';
          a.href = ev.url || ('/' + ev.slug + '/');
          a.textContent = ev.titulo || ev.slug;
          top.appendChild(a);
          main.appendChild(top);
          li.appendChild(main);
          var timeEl = document.createElement('time');
          timeEl.className = 'comp-hist-fecha';
          if (ev.fecha) timeEl.setAttribute('datetime', ev.fecha);
          timeEl.textContent = formatearFechaHora(ev.fecha);
          li.appendChild(timeEl);
          return li;
        }
        function descargarArchivoCompartidos() {
          var est = leerCompartidos();
          var contenidoJson = JSON.stringify(est, null, 2);
          var blob = new Blob([contenidoJson], { type: 'application/json;charset=utf-8' });
          var urlBlob = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = urlBlob;
          a.download = 'compartidos-historial.json';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(function () { URL.revokeObjectURL(urlBlob); }, 1000);
          if (window.pcMostrarToast) {
            window.pcMostrarToast('✓ Archivo compartidos-historial.json descargado.');
          }
        }
        function renderPanelHomeCompartidos() {
          var contLista = document.getElementById('pc-home-comp-lista');
          var contHist = document.getElementById('pc-home-comp-historial');
          if (!contLista && !contHist) return;
          var est = leerCompartidos();
          var totalBadge = document.getElementById('pc-home-comp-total');
          if (totalBadge) {
            totalBadge.textContent = est.totalGlobal + (est.totalGlobal === 1 ? ' compartido registrado' : ' compartidos registrados');
          }
          REDES.forEach(function (r) {
            var n = est.totales[r] || 0;
            var pct = est.totalGlobal > 0 ? Math.round((n / est.totalGlobal) * 100) : 0;
            var elNum = document.getElementById('pc-stat-' + r);
            var elPct = document.getElementById('pc-pct-' + r);
            var elBar = document.getElementById('pc-bar-' + r);
            if (elNum) elNum.textContent = String(n);
            if (elPct) elPct.textContent = pct + '%';
            if (elBar) elBar.style.width = pct + '%';
          });
          var ranking = rankearCompartidos(est, filtroRedHome, 8);
          var rankCount = document.getElementById('pc-home-rank-count');
          if (rankCount) {
            rankCount.textContent = ranking.length + (ranking.length === 1 ? ' publicación' : ' publicaciones');
          }
          if (contLista) {
            contLista.innerHTML = '';
            if (!ranking.length) {
              var p = document.createElement('p');
              p.className = 'comp-vacio';
              p.textContent =
                est.totalGlobal === 0
                  ? 'Todavía no hay compartidos registrados. Tocá WhatsApp, Instagram, Pinterest, Facebook o Copiar en cualquier dedicatoria para sumar al ranking público.'
                  : 'Todavía no hay dedicatorias compartidas en ' + NOMBRES_RED[filtroRedHome] + '. Probá otra red o tocá «Todas las redes».';
              contLista.appendChild(p);
            } else {
              ranking.forEach(function (item, idx) {
                contLista.appendChild(crearFilaRanking(item, idx));
              });
            }
          }
          var historial = filtrarHistorial(est, filtroRedHome, 25);
          var histCount = document.getElementById('pc-home-hist-count');
          if (histCount) {
            histCount.textContent = historial.length + (historial.length === 1 ? ' evento' : ' eventos');
          }
          if (contHist) {
            contHist.innerHTML = '';
            if (!historial.length) {
              var liV = document.createElement('li');
              liV.className = 'comp-vacio';
              liV.textContent =
                est.totalGlobal === 0
                  ? 'Cada vez que un visitante comparte o copia una dedicatoria, queda registrado aquí con fecha, hora y red elegida.'
                  : 'Sin eventos registrados todavía en ' + NOMBRES_RED[filtroRedHome] + '.';
              contHist.appendChild(liV);
            } else {
              historial.forEach(function (ev) {
                contHist.appendChild(crearFilaHistorial(ev));
              });
            }
          }
        }
        function renderResumenEnTarjetas() {
          var est = leerCompartidos();
          document.querySelectorAll('[data-share-resumen]').forEach(function (el) {
            var slug = detectarSlugDesdeNodo(el);
            var item = slug ? est.items[slug] : null;
            if (!item || item.total <= 0) {
              el.hidden = true;
              el.textContent = '';
              return;
            }
            el.textContent = 'Compartido: ' + resumirRedesTexto(item.redes);
            el.hidden = false;
          });
        }
        function renderModalCompartidos() {
          if (!modalCompRedes || !modalCompLista) return;
          var est = leerCompartidos();
          modalCompRedes.innerHTML = '';
          REDES.forEach(function (r) {
            var pill = document.createElement('div');
            pill.className = 'comp-mini-stat comp-mini-stat--' + r;
            var lbl = document.createElement('span');
            lbl.textContent = NOMBRES_RED[r];
            var val = document.createElement('strong');
            val.textContent = String(est.totales[r] || 0);
            pill.appendChild(lbl);
            pill.appendChild(val);
            modalCompRedes.appendChild(pill);
          });
          modalCompLista.innerHTML = '';
          var ranking = rankearCompartidos(est, 'todas', 10);
          if (!ranking.length) {
            var p = document.createElement('p');
            p.className = 'pc-fav-vacio';
            p.textContent = 'Aún no hay compartidos registrados. Cuando un visitante comparta por WhatsApp, Instagram, Pinterest, Facebook o Copiar, aparecerán aquí separados por red.';
            modalCompLista.appendChild(p);
          } else {
            ranking.forEach(function (item, idx) {
              modalCompLista.appendChild(crearFilaRanking(item, idx));
            });
          }
          if (modalCompHistorial) {
            modalCompHistorial.innerHTML = '';
            var hist = filtrarHistorial(est, 'todas', 15);
            if (!hist.length) {
              var liV = document.createElement('li');
              liV.className = 'comp-vacio';
              liV.textContent = 'Sin eventos en el historial todavía.';
              modalCompHistorial.appendChild(liV);
            } else {
              hist.forEach(function (ev) {
                modalCompHistorial.appendChild(crearFilaHistorial(ev));
              });
            }
          }
        }
        function sincronizarBotones() {
          var favs = leerFavs();
          var est = leerCompartidos();
          var setSlugs = {};
          for (var i = 0; i < favs.length; i++) setSlugs[favs[i].slug] = true;
          document.querySelectorAll('.btn-favorita').forEach(function (b) {
            var sl = b.getAttribute('data-fav-slug') || '';
            var activa = Boolean(sl && setSlugs[sl]);
            b.setAttribute('aria-pressed', activa ? 'true' : 'false');
            b.textContent = activa ? '♥ Guardada' : '♡ Guardar';
          });
          if (tabFavsCount) tabFavsCount.textContent = String(favs.length);
          if (tabCompCount) tabCompCount.textContent = String(est.totalGlobal);
          if (barraLabel) barraLabel.textContent = favs.length > 0 ? 'Guardadas' : 'Compartidos';
          if (countEl) countEl.textContent = String(favs.length > 0 ? favs.length : est.totalGlobal);
          if (barra) barra.hidden = favs.length === 0 && est.totalGlobal === 0;
          renderResumenEnTarjetas();
          renderPanelHomeCompartidos();
        }
        function cargarArchivoPublicoCompartidos() {
          var intentar = function (url) {
            return fetch(url, { cache: 'no-store' }).then(function (resp) {
              if (!resp.ok) throw new Error('HTTP ' + resp.status);
              return resp.json();
            });
          };
          intentar(ARCHIVO_PUBLICO_URL)
            .catch(function () { return intentar(API_COMPARTIDOS_URL); })
            .then(function (data) {
              if (!data || typeof data !== 'object') return;
              estadoPublicoCache = normalizarEstadoComp(data);
              sincronizarBotones();
              if (dialog && dialog.open && tabActiva === 'comp') renderModalCompartidos();
            })
            .catch(function () {});
        }
        function activarTab(nombre) {
          tabActiva = nombre === 'comp' ? 'comp' : 'favs';
          var esFavs = tabActiva === 'favs';
          if (tabFavs) {
            tabFavs.classList.toggle('activo', esFavs);
            tabFavs.setAttribute('aria-selected', esFavs ? 'true' : 'false');
          }
          if (tabComp) {
            tabComp.classList.toggle('activo', !esFavs);
            tabComp.setAttribute('aria-selected', !esFavs ? 'true' : 'false');
          }
          if (panelFavs) panelFavs.hidden = !esFavs;
          if (panelComp) panelComp.hidden = esFavs;
          if (btnRespaldo) btnRespaldo.hidden = !esFavs;
          if (btnVaciar) btnVaciar.hidden = !esFavs;
          if (btnModalCompArchivo) btnModalCompArchivo.hidden = esFavs;
          if (btnModalCompDescargar) btnModalCompDescargar.hidden = esFavs;
          if (esFavs) renderDialog();
          else renderModalCompartidos();
        }
        function renderDialog() {
          if (!listaEl) return;
          var favs = leerFavs();
          listaEl.innerHTML = '';
          if (btnRespaldo) btnRespaldo.disabled = favs.length === 0;
          if (btnVaciar) btnVaciar.disabled = favs.length === 0;
          if (!favs.length) {
            var pVacio = document.createElement('p');
            pVacio.className = 'pc-fav-vacio';
            pVacio.textContent = 'Todavía no guardaste dedicatorias. Tocá «♡ Guardar» en cualquier tarjeta para tenerla a mano.';
            listaEl.appendChild(pVacio);
            return;
          }
          favs.forEach(function (item) {
            var art = document.createElement('article');
            art.className = 'pc-fav-item';
            art.setAttribute('data-slug', item.slug);
            var head = document.createElement('div');
            head.className = 'pc-fav-item-head';
            var titLink = document.createElement('a');
            titLink.href = '/' + item.slug + '/';
            titLink.className = 'pc-fav-item-titulo';
            titLink.textContent = (item.emoji ? item.emoji + ' ' : '') + (item.titulo || item.slug);
            head.appendChild(titLink);
            var btnQuitar = document.createElement('button');
            btnQuitar.type = 'button';
            btnQuitar.className = 'pc-fav-quitar';
            btnQuitar.setAttribute('aria-label', 'Quitar "' + (item.titulo || item.slug) + '" de guardadas');
            btnQuitar.textContent = 'Quitar';
            btnQuitar.addEventListener('click', function () {
              var next = leerFavs().filter(function (f) { return f.slug !== item.slug; });
              guardarFavs(next);
              sincronizarBotones();
              renderDialog();
            });
            head.appendChild(btnQuitar);
            art.appendChild(head);
            if (item.texto) {
              var pTxt = document.createElement('p');
              pTxt.className = 'pc-fav-item-texto';
              pTxt.textContent = item.texto.length > 240 ? item.texto.slice(0, 237).trim() + '…' : item.texto;
              art.appendChild(pTxt);
            }
            var acc = document.createElement('div');
            acc.className = 'pc-fav-item-acciones';
            if (item.texto) {
              var bCop = document.createElement('button');
              bCop.type = 'button';
              bCop.className = 'btn btn-copiar btn-sm';
              bCop.setAttribute('data-text', item.texto);
              bCop.textContent = 'Copiar';
              acc.appendChild(bCop);
              var aWa = document.createElement('a');
              aWa.className = 'btn btn-wa btn-sm';
              aWa.target = '_blank';
              aWa.rel = 'noopener noreferrer';
              aWa.href = 'https://wa.me/?text=' + encodeURIComponent(item.texto);
              aWa.textContent = 'WhatsApp';
              acc.appendChild(aWa);
            }
            var aCard = document.createElement('a');
            aCard.className = 'card-cta-tarjeta';
            aCard.href = '/' + item.slug + '/';
            aCard.textContent = 'Tarjeta PNG / Story →';
            acc.appendChild(aCard);
            art.appendChild(acc);
            listaEl.appendChild(art);
          });
        }
        function abrirModalActividad(tabInicial) {
          if (!dialog) return;
          activarTab(tabInicial || (leerFavs().length > 0 ? 'favs' : 'comp'));
          if (typeof dialog.showModal === 'function') {
            if (!dialog.open) dialog.showModal();
          } else {
            dialog.setAttribute('open', 'open');
          }
        }
        window.pcRegistrarCompartido = function (red, meta) {
          if (REDES.indexOf(red) === -1) return;
          var m = meta || {};
          var slug = String(m.slug || '').trim() || window.location.pathname.replace(/^\/|\/$/g, '') || 'inicio';
          var titulo = String(m.titulo || slug).trim();
          var url = String(m.url || ('/' + slug + '/')).trim();
          var emoji = String(m.emoji || '🎂');
          var pagina = window.location.pathname || '/';
          var fecha = new Date().toISOString();
          var idEvento = 'sh_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
          var evNuevo = {
            id: idEvento,
            red: red,
            slug: slug,
            titulo: titulo,
            url: url,
            emoji: emoji,
            pagina: pagina,
            fecha: fecha
          };
          var estLocal = leerCompartidosLocal();
          aplicarEventoEnEstado(estLocal, evNuevo);
          guardarCompartidosLocal(estLocal);
          try {
            window.dataLayer = window.dataLayer || [];
            window.dataLayer.push({
              event: 'pc_compartir',
              pc_red: red,
              pc_slug: slug,
              pc_titulo: titulo,
              pc_pagina: pagina
            });
            if (typeof window.gtag === 'function') {
              window.gtag('event', 'share', {
                method: red,
                content_type: 'dedicatoria',
                item_id: slug
              });
            }
          } catch (_) {}
          sincronizarBotones();
          if (dialog && dialog.open && tabActiva === 'comp') renderModalCompartidos();
          try {
            fetch(API_COMPARTIDOS_URL, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(evNuevo),
              keepalive: true
            })
              .then(function (resp) {
                if (!resp.ok) return null;
                return resp.json();
              })
              .then(function (data) {
                if (!data || typeof data !== 'object' || !data.totales) return;
                estadoPublicoCache = normalizarEstadoComp(data);
                sincronizarBotones();
                if (dialog && dialog.open && tabActiva === 'comp') renderModalCompartidos();
              })
              .catch(function () {});
          } catch (_) {}
        };
        window.__pcSincronizarFavoritas = sincronizarBotones;
        window.__pcToggleFavorita = function (item) {
          var favs = leerFavs();
          var idx = favs.findIndex(function (f) { return f.slug === item.slug; });
          if (idx !== -1) {
            favs.splice(idx, 1);
            guardarFavs(favs);
            sincronizarBotones();
            if (window.pcMostrarToast) window.pcMostrarToast('Quitada de tus guardadas.');
          } else {
            favs.unshift({
              slug: item.slug,
              titulo: item.titulo,
              emoji: item.emoji,
              texto: item.texto
            });
            guardarFavs(favs);
            sincronizarBotones();
            if (item.slug && window.pcRegistrarPopularidadPub) window.pcRegistrarPopularidadPub(item.slug, 2);
            if (window.pcMostrarToast) {
              var aviso =
                favs.length === 1
                  ? '♥ Guardada en este navegador (si borrás cookies o datos del sitio se borrará).'
                  : '♥ Guardada en tu lista (' + favs.length + ').';
              window.pcMostrarToast(aviso);
            }
          }
          if (dialog && dialog.open && tabActiva === 'favs') renderDialog();
        };
        if (barra && dialog) {
          barra.addEventListener('click', function () { abrirModalActividad(); });
        }
        document.addEventListener('click', function (ev) {
          var abrirGuard = ev.target && ev.target.closest ? ev.target.closest('[data-abrir-guardadas]') : null;
          if (abrirGuard) {
            ev.preventDefault();
            abrirModalActividad('favs');
          }
        });
        if (tabFavs) tabFavs.addEventListener('click', function () { activarTab('favs'); });
        if (tabComp) tabComp.addEventListener('click', function () { activarTab('comp'); });
        document.querySelectorAll('[data-comp-filtro]').forEach(function (fBtn) {
          fBtn.addEventListener('click', function () {
            filtroRedHome = fBtn.getAttribute('data-comp-filtro') || 'todas';
            document.querySelectorAll('[data-comp-filtro]').forEach(function (b) {
              var on = b === fBtn;
              b.classList.toggle('activo', on);
              b.setAttribute('aria-pressed', on ? 'true' : 'false');
            });
            renderPanelHomeCompartidos();
          });
        });
        function cerrarDialog() {
          if (!dialog) return;
          if (typeof dialog.close === 'function' && dialog.open) dialog.close();
          else dialog.removeAttribute('open');
        }
        if (btnCerrar) btnCerrar.addEventListener('click', cerrarDialog);
        if (btnListo) btnListo.addEventListener('click', cerrarDialog);
        if (btnVaciar) {
          btnVaciar.addEventListener('click', function () {
            guardarFavs([]);
            sincronizarBotones();
            renderDialog();
          });
        }
        if (btnRespaldo) {
          btnRespaldo.addEventListener('click', function () {
            var favs = leerFavs();
            if (!favs.length) return;
            var txt =
              'Mis dedicatorias guardadas — ParaCumpleanos (https://paracumpleanos.com)\n\n' +
              favs
                .map(function (it, idx) {
                  return (idx + 1) + '. ' + (it.titulo || it.slug) + '\n' + (it.texto ? it.texto + '\n' : '') + 'https://paracumpleanos.com/' + it.slug + '/';
                })
                .join('\n\n---\n\n');
            copiarAlPortapapeles(txt).then(function (ok) {
              if (ok && window.pcMostrarToast) {
                window.pcMostrarToast('✓ Respaldo de ' + favs.length + ' guardadas copiado. Pegalo en WhatsApp o Notas.');
              }
            });
          });
        }
        if (btnHomeCompDescargar) btnHomeCompDescargar.addEventListener('click', descargarArchivoCompartidos);
        if (btnModalCompDescargar) btnModalCompDescargar.addEventListener('click', descargarArchivoCompartidos);
        if (dialog) {
          dialog.addEventListener('click', function (ev) {
            if (ev.target === dialog) cerrarDialog();
          });
        }
        sincronizarBotones();
        cargarArchivoPublicoCompartidos();
      })();

      // Consentimiento RGPD Europa (CMP) integrado con Google Consent Mode v2
      (function () {
        var CMP_KEY = 'pc_consentimiento_v1';
        var EUROPA_PREFIJOS = [
          'Europe/',
          'Atlantic/Canary',
          'Atlantic/Faroe',
          'Atlantic/Madeira',
          'Atlantic/Azores',
          'Atlantic/Reykjavik'
        ];
        var banner = document.getElementById('pc-cmp-banner');
        var dialog = document.getElementById('pc-cmp-dialog');
        var chkAnalitica = document.getElementById('pc-cmp-chk-analitica');
        var chkPublicidad = document.getElementById('pc-cmp-chk-publicidad');
        var btnRechazar = document.getElementById('pc-cmp-rechazar');
        var btnConfigurar = document.getElementById('pc-cmp-configurar');
        var btnAceptar = document.getElementById('pc-cmp-aceptar');
        var btnCerrar = document.getElementById('pc-cmp-cerrar');
        var btnModalRechazar = document.getElementById('pc-cmp-modal-rechazar');
        var btnModalGuardar = document.getElementById('pc-cmp-modal-guardar');
        var btnModalAceptar = document.getElementById('pc-cmp-modal-aceptar');
        function detectarZonaEuropea() {
          try {
            var params = new URLSearchParams(window.location.search || '');
            if (params.get('cmp') === '1' || params.get('cmp') === 'reset') return true;
            var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
            for (var i = 0; i < EUROPA_PREFIJOS.length; i++) {
              if (tz === EUROPA_PREFIJOS[i] || tz.indexOf(EUROPA_PREFIJOS[i]) === 0) return true;
            }
          } catch (_) {}
          return false;
        }
        function leerConsentimiento() {
          try {
            var raw = localStorage.getItem(CMP_KEY);
            if (!raw) return null;
            var obj = JSON.parse(raw);
            if (!obj || typeof obj !== 'object') return null;
            return {
              esenciales: true,
              analitica: Boolean(obj.analitica),
              publicidad: Boolean(obj.publicidad),
              actualizado: obj.actualizado || ''
            };
          } catch (_) {
            return null;
          }
        }
        function aplicarConsentimiento(analitica, publicidad, mostrarAviso) {
          var prefs = {
            esenciales: true,
            analitica: Boolean(analitica),
            publicidad: Boolean(publicidad),
            actualizado: new Date().toISOString().slice(0, 10)
          };
          try {
            localStorage.setItem(CMP_KEY, JSON.stringify(prefs));
          } catch (_) {}
          var pubEstado = prefs.publicidad ? 'granted' : 'denied';
          var anaEstado = prefs.analitica ? 'granted' : 'denied';
          if (typeof window.gtag === 'function') {
            window.gtag('consent', 'update', {
              ad_storage: pubEstado,
              ad_user_data: pubEstado,
              ad_personalization: pubEstado,
              analytics_storage: anaEstado,
              functionality_storage: 'granted',
              security_storage: 'granted'
            });
          }
          window.dataLayer = window.dataLayer || [];
          window.dataLayer.push({
            event: 'pc_consent_updated',
            pc_consent_analytics: anaEstado,
            pc_consent_ads: pubEstado
          });
          if (banner) banner.hidden = true;
          cerrarModalCmp();
          if (mostrarAviso && window.pcMostrarToast) {
            window.pcMostrarToast('✓ Preferencias de privacidad guardadas.');
          }
        }
        function abrirModalCmp() {
          if (!dialog) return;
          var actual = leerConsentimiento();
          var porDefecto = !detectarZonaEuropea();
          if (chkAnalitica) chkAnalitica.checked = actual ? actual.analitica : porDefecto;
          if (chkPublicidad) chkPublicidad.checked = actual ? actual.publicidad : porDefecto;
          if (typeof dialog.showModal === 'function') {
            if (!dialog.open) dialog.showModal();
          } else {
            dialog.setAttribute('open', 'open');
          }
        }
        function cerrarModalCmp() {
          if (!dialog) return;
          if (typeof dialog.close === 'function' && dialog.open) dialog.close();
          else dialog.removeAttribute('open');
        }
        window.__pcAbrirCmp = abrirModalCmp;
        document.addEventListener('click', function (ev) {
          var trigger = ev.target && ev.target.closest ? ev.target.closest('[data-abrir-cmp]') : null;
          if (trigger) {
            ev.preventDefault();
            abrirModalCmp();
          }
        });
        if (btnRechazar) btnRechazar.addEventListener('click', function () { aplicarConsentimiento(false, false, true); });
        if (btnAceptar) btnAceptar.addEventListener('click', function () { aplicarConsentimiento(true, true, true); });
        if (btnConfigurar) btnConfigurar.addEventListener('click', abrirModalCmp);
        if (btnCerrar) btnCerrar.addEventListener('click', cerrarModalCmp);
        if (btnModalRechazar) btnModalRechazar.addEventListener('click', function () { aplicarConsentimiento(false, false, true); });
        if (btnModalAceptar) btnModalAceptar.addEventListener('click', function () { aplicarConsentimiento(true, true, true); });
        if (btnModalGuardar) {
          btnModalGuardar.addEventListener('click', function () {
            aplicarConsentimiento(
              Boolean(chkAnalitica && chkAnalitica.checked),
              Boolean(chkPublicidad && chkPublicidad.checked),
              true
            );
          });
        }
        if (dialog) {
          dialog.addEventListener('click', function (ev) {
            if (ev.target === dialog) cerrarModalCmp();
          });
        }
        try {
          var paramsInit = new URLSearchParams(window.location.search || '');
          if (paramsInit.get('cmp') === 'reset') {
            localStorage.removeItem(CMP_KEY);
          }
        } catch (_) {}
        if (banner && !leerConsentimiento() && detectarZonaEuropea()) {
          banner.hidden = false;
        }
      })();

      // Navegación principal: menú desplegable de secciones y menú móvil accesible
      (function () {
        var navMenu = document.getElementById('nav-principal-menu');
        var btnMobile = document.getElementById('nav-mobile-btn');
        var dropWrap = document.getElementById('nav-dropdown-secciones');
        var btnDrop = document.getElementById('nav-explorar-btn');
        var menuDrop = document.getElementById('nav-explorar-menu');

        function setDropOpen(abierto) {
          if (!btnDrop || !menuDrop) return;
          btnDrop.setAttribute('aria-expanded', abierto ? 'true' : 'false');
          menuDrop.hidden = !abierto;
        }
        function setMobileOpen(abierto) {
          if (!btnMobile || !navMenu) return;
          btnMobile.setAttribute('aria-expanded', abierto ? 'true' : 'false');
          navMenu.classList.toggle('nav-abierta', abierto);
        }

        if (btnDrop && menuDrop) {
          btnDrop.addEventListener('click', function (ev) {
            ev.stopPropagation();
            var abierto = btnDrop.getAttribute('aria-expanded') === 'true';
            setDropOpen(!abierto);
          });
        }
        if (btnMobile && navMenu) {
          btnMobile.addEventListener('click', function (ev) {
            ev.stopPropagation();
            var abierto = btnMobile.getAttribute('aria-expanded') === 'true';
            setMobileOpen(!abierto);
          });
        }
        document.addEventListener('click', function (ev) {
          if (dropWrap && menuDrop && !menuDrop.hidden && !dropWrap.contains(ev.target)) {
            setDropOpen(false);
          }
          if (navMenu && navMenu.classList.contains('nav-abierta') && btnMobile && !navMenu.contains(ev.target) && !btnMobile.contains(ev.target)) {
            setMobileOpen(false);
          }
        });
        document.addEventListener('keydown', function (ev) {
          if (ev.key === 'Escape') {
            if (menuDrop && !menuDrop.hidden) {
              setDropOpen(false);
              if (btnDrop) btnDrop.focus();
            }
            if (navMenu && navMenu.classList.contains('nav-abierta')) {
              setMobileOpen(false);
              if (btnMobile) btnMobile.focus();
            }
          }
        });
      })();

      // Opiniones y sugerencias de lectores (moderación editorial)
      (function () {
        var UTIL_KEY = 'pc_utilidad_paginas_v1';
        function leerVotos() {
          try {
            return JSON.parse(localStorage.getItem(UTIL_KEY) || '{}') || {};
          } catch (_) {
            return {};
          }
        }
        function guardarVotos(map) {
          try {
            localStorage.setItem(UTIL_KEY, JSON.stringify(map));
          } catch (_) {}
        }
        function sincronizarRaiz(root) {
          var id = root.getAttribute('data-opiniones-root') || '';
          var map = leerVotos();
          var utilBtn = root.querySelector('.op-btn-util');
          var estado = root.querySelector('.opiniones-estado');
          var marcado = Boolean(id && map[id]);
          if (utilBtn) {
            utilBtn.setAttribute('aria-pressed', marcado ? 'true' : 'false');
            utilBtn.textContent = marcado ? '👍 Marcado como útil ✓' : '👍 Me resultó útil';
          }
          if (estado) {
            if (marcado) {
              estado.hidden = false;
              estado.textContent = '¡Gracias! Guardamos tu voto en este navegador.';
            } else {
              estado.hidden = true;
              estado.textContent = '';
            }
          }
        }
        document.querySelectorAll('[data-opiniones-root]').forEach(sincronizarRaiz);

        document.addEventListener('click', function (ev) {
          var btnUtil = ev.target && ev.target.closest ? ev.target.closest('.op-btn-util') : null;
          if (btnUtil) {
            var rootUtil = btnUtil.closest('[data-opiniones-root]');
            if (!rootUtil) return;
            var idUtil = rootUtil.getAttribute('data-opiniones-root') || '';
            var map = leerVotos();
            if (map[idUtil]) delete map[idUtil];
            else map[idUtil] = new Date().toISOString().slice(0, 10);
            guardarVotos(map);
            sincronizarRaiz(rootUtil);
            return;
          }
          var btnForm = ev.target && ev.target.closest ? ev.target.closest('.op-btn-abrir-form') : null;
          if (btnForm) {
            var rootForm = btnForm.closest('[data-opiniones-root]');
            if (!rootForm) return;
            var wrap = rootForm.querySelector('.opiniones-form-wrap');
            if (!wrap) return;
            var abierto = btnForm.getAttribute('aria-expanded') === 'true';
            btnForm.setAttribute('aria-expanded', abierto ? 'false' : 'true');
            wrap.hidden = abierto;
            if (!abierto) {
              var inp = wrap.querySelector('.op-input-nombre');
              if (inp) inp.focus();
            }
          }
        });

        document.addEventListener('submit', function (ev) {
          var form = ev.target && ev.target.closest ? ev.target.closest('.opiniones-form') : null;
          if (!form) return;
          ev.preventDefault();
          var root = form.closest('[data-opiniones-root]');
          var res = form.querySelector('.op-form-resultado');
          if (!root || !res) return;
          var nom = ((form.querySelector('.op-input-nombre') || {}).value || '').trim();
          var tipo = ((form.querySelector('.op-select-tipo') || {}).value || 'Opinión').trim();
          var txt = ((form.querySelector('.op-input-texto') || {}).value || '').trim();

          res.innerHTML = '';
          res.hidden = false;
          if (!nom || txt.length < 8) {
            res.className = 'contacto-resultado error op-form-resultado';
            res.textContent = 'Por favor escribí tu nombre y un comentario de al menos 8 caracteres.';
            return;
          }
          var titPag = root.getAttribute('data-op-titulo') || document.title;
          var rutaPag = root.getAttribute('data-op-ruta') || window.location.pathname;
          var cuerpo =
            'Hola ParaCumpleanos,\n\n' +
            'Motivo: ' + tipo + '\n' +
            'Página: ' + titPag + ' (https://paracumpleanos.com' + rutaPag + ')\n' +
            'Nombre: ' + nom + '\n\n' +
            'Mensaje:\n' + txt + '\n';
          var hrefMail =
            'mailto:lamieldehorus@gmail.com?subject=' +
            encodeURIComponent('[ParaCumpleanos] ' + tipo + ' — ' + titPag.slice(0, 60)) +
            '&body=' +
            encodeURIComponent(cuerpo);

          res.className = 'contacto-resultado ok op-form-resultado';
          var p = document.createElement('p');
          p.textContent = '¡Listo! Tocá el botón para enviarnos tu comentario a lamieldehorus@gmail.com:';
          res.appendChild(p);
          var a = document.createElement('a');
          a.className = 'btn btn-wa';
          a.href = hrefMail;
          a.textContent = 'Enviar comentario por correo →';
          res.appendChild(a);
        });
      })();
    })();

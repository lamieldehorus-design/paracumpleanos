  (function () {
    var inputNombre = document.getElementById('pers-nombre');
    var inputFirma = document.getElementById('pers-firma');
    var inputSub = document.getElementById('pers-subtitulo');
    var inputPosdata = document.getElementById('pers-posdata');
    var inputFoto = document.getElementById('pers-foto');
    var btnQuitarFoto = document.getElementById('pers-foto-quitar');
    var btnLimpiar = document.getElementById('pers-limpiar');
    var estadoEl = document.getElementById('pers-estado');
    var temaBtns = document.querySelectorAll('.pers-tema-btn');
    var iconoBtns = document.querySelectorAll('[data-pers-icono]');
    var fuenteBtns = document.querySelectorAll('[data-pers-fuente]');
    var formatoBtns = document.querySelectorAll('[data-pers-formato]');
    if (!inputNombre || !inputFirma) return;

    var FUENTES = {
      editorial: {
        titulo: "'Fraunces', Georgia, serif",
        cuerpo: "'Plus Jakarta Sans', system-ui, sans-serif"
      },
      moderna: {
        titulo: "'Plus Jakarta Sans', system-ui, sans-serif",
        cuerpo: "'Plus Jakarta Sans', system-ui, sans-serif"
      },
      calida: {
        titulo: "'Fraunces', Georgia, serif",
        cuerpo: "Georgia, 'Fraunces', serif"
      }
    };

    function limpiarCampo(val, maxLen) {
      return String(val || '')
        .replace(/[\r\n\t]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, maxLen || 40);
    }

    function minusculaInicial(texto) {
      if (!texto) return '';
      if (texto.charAt(0) === '¡' || texto.charAt(0) === '¿') {
        return texto.length > 1
          ? texto.charAt(0) + texto.charAt(1).toLowerCase() + texto.slice(2)
          : texto;
      }
      return texto.charAt(0).toLowerCase() + texto.slice(1);
    }

    function personalizar(baseTexto, nombre, firma, posdata) {
      var base = String(baseTexto || '').trim();
      if (!base) return '';
      var n = limpiarCampo(nombre, 40);
      var f = limpiarCampo(firma, 40).replace(/^[—–-]\s*/, '').trim();
      var pd = limpiarCampo(posdata, 120);

      var parrafos = base.split(/\n{2,}/).map(function (p) { return p.trim(); }).filter(Boolean);
      if (n && parrafos.length) {
        var esc = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        var reg = new RegExp('(^|\\s|[¡¿])' + esc + '([,:!.]|\\s|$)', 'i');
        if (!reg.test(parrafos[0])) {
          var p0 = parrafos[0];
          if (p0.length < 55 && /:$/.test(p0)) {
            if (!reg.test(base)) {
              parrafos.unshift('Para ' + n + ':');
            }
          } else if (p0.length < 55 && /,$/.test(p0)) {
            if (/^(Mi\s+amor|Amor\s+m[ií]o|Para\s+vos,\s*mi\s+amor),$/i.test(p0)) {
              parrafos[0] = n + ', mi amor,';
            } else {
              parrafos[0] = n + ',';
            }
          } else if (p0.indexOf('\n') !== -1) {
            parrafos.unshift('Para ' + n + ':');
          } else {
            parrafos[0] = n + ', ' + minusculaInicial(p0);
          }
        }
      }

      var res = parrafos.join('\n\n');
      if (pd) res = res + '\n\nP.D.: ' + pd;
      if (f) res = res + '\n\n— ' + f;
      return res;
    }

    function resumirTexto(texto) {
      var bloques = String(texto || '').split(/\n{2,}/).map(function (b) { return b.trim(); }).filter(Boolean);
      if (!bloques.length) return '';
      var cuerpoIdx = -1;
      for (var i = 0; i < bloques.length; i++) {
        if (!(bloques[i].length < 55 && /[:,]$/.test(bloques[i]))) {
          cuerpoIdx = i;
          break;
        }
      }
      var combinado = '';
      if (cuerpoIdx > 0) {
        var saludo = bloques[0];
        var cuerpo = bloques[cuerpoIdx];
        combinado = saludo.slice(-1) === ','
          ? saludo + ' ' + minusculaInicial(cuerpo)
          : saludo + ' ' + cuerpo;
      } else {
        combinado = bloques[0];
      }
      var plano = combinado.replace(/\s*\n\s*/g, ' ').replace(/\s+/g, ' ').trim();
      if (plano.length <= 135) return plano;
      return plano.slice(0, 135).replace(/\s+\S*$/, '') + '…';
    }

    function renderizarParrafosDom(el, texto) {
      if (!el) return;
      el.innerHTML = '';
      var parrafos = String(texto || '').split(/\n{2,}/).map(function (p) { return p.trim(); }).filter(Boolean);
      parrafos.forEach(function (p) {
        var nodoP = document.createElement('p');
        var lineas = p.split('\n');
        lineas.forEach(function (linea, idx) {
          if (idx > 0) nodoP.appendChild(document.createElement('br'));
          nodoP.appendChild(document.createTextNode(linea));
        });
        el.appendChild(nodoP);
      });
    }

    var secPers = document.querySelector('.personalizador');
    var temaDefault = (secPers && secPers.getAttribute('data-tema-default')) || 'rosa';
    var esDuelo = (secPers && secPers.getAttribute('data-duelo')) === '1';
    var temaActual = temaDefault;
    var iconoActual = '';
    var fuenteActual = 'editorial';
    var formatoActual = 'cuadrada';
    var fotoDataUrl = '';

    function sincronizarFotoTarjeta(card) {
      var wrap = card.querySelector('.tarjeta-visual-foto-wrap');
      if (!wrap) {
        wrap = document.createElement('div');
        wrap.className = 'tarjeta-visual-foto-wrap';
        var img = document.createElement('img');
        img.className = 'tarjeta-visual-foto';
        img.alt = 'Foto personalizada para la tarjeta';
        wrap.appendChild(img);
        var titRef = card.querySelector('.tarjeta-visual-titulo');
        if (titRef && titRef.parentNode === card) {
          card.insertBefore(wrap, titRef);
        } else {
          card.appendChild(wrap);
        }
      }
      var imgEl = wrap.querySelector('.tarjeta-visual-foto');
      if (fotoDataUrl && imgEl) {
        imgEl.src = fotoDataUrl;
        wrap.hidden = false;
      } else {
        wrap.hidden = true;
        if (imgEl) imgEl.removeAttribute('src');
      }
    }

    function aplicarTema(temaId) {
      var elegido = null;
      temaBtns.forEach(function (b) {
        var es = b.getAttribute('data-tema') === temaId;
        b.classList.toggle('activo', es);
        b.setAttribute('aria-pressed', es ? 'true' : 'false');
        if (es) elegido = b;
      });
      if (!elegido && temaBtns.length) {
        elegido = temaBtns[0];
        temaId = elegido.getAttribute('data-tema') || 'rosa';
      }
      if (!elegido) return;
      temaActual = temaId;
      var fondo = elegido.getAttribute('data-fondo');
      var inicio = elegido.getAttribute('data-inicio');
      var medio = elegido.getAttribute('data-medio');
      var fin = elegido.getAttribute('data-fin');
      var borde = elegido.getAttribute('data-borde');
      var acento = elegido.getAttribute('data-acento');

      document.querySelectorAll('.tarjeta-visual').forEach(function (card) {
        card.style.background = fondo;
        card.style.borderColor = borde;
        card.setAttribute('data-tema-inicio', inicio);
        card.setAttribute('data-tema-medio', medio);
        card.setAttribute('data-tema-fin', fin);
        card.setAttribute('data-tema-borde', borde);
        card.setAttribute('data-tema-acento', acento);
        var tit = card.querySelector('.tarjeta-visual-titulo');
        if (tit) tit.style.color = acento;
        var sub = card.querySelector('.tarjeta-visual-subtitulo');
        if (sub) sub.style.color = acento;
      });
    }

    function aplicarEstiloAvanzado() {
      iconoBtns.forEach(function (b) {
        var ic = b.getAttribute('data-pers-icono');
        var es = iconoActual ? ic === iconoActual : b === iconoBtns[0];
        b.classList.toggle('activo', es);
        b.setAttribute('aria-pressed', es ? 'true' : 'false');
      });
      fuenteBtns.forEach(function (b) {
        var f = b.getAttribute('data-pers-fuente');
        var es = f === fuenteActual;
        b.classList.toggle('activo', es);
        b.setAttribute('aria-pressed', es ? 'true' : 'false');
      });
      formatoBtns.forEach(function (b) {
        var fmt = b.getAttribute('data-pers-formato');
        var es = fmt === formatoActual;
        b.classList.toggle('activo', es);
        b.setAttribute('aria-pressed', es ? 'true' : 'false');
      });

      var fDef = FUENTES[fuenteActual] || FUENTES.editorial;
      var subLimpio = inputSub ? limpiarCampo(inputSub.value, 45) : '';

      document.querySelectorAll('.tarjeta-visual').forEach(function (card) {
        card.setAttribute('data-fuente', fuenteActual);
        card.setAttribute('data-formato', formatoActual);
        card.classList.toggle('formato-story', formatoActual === 'story');
        if (subLimpio) card.setAttribute('data-subtitulo', subLimpio);
        else card.removeAttribute('data-subtitulo');

        var em = card.querySelector('.tarjeta-visual-emoji');
        if (em) {
          if (!em.getAttribute('data-orig-emoji')) em.setAttribute('data-orig-emoji', em.textContent || '🎂');
          em.textContent = iconoActual || em.getAttribute('data-orig-emoji');
        }
        var tit = card.querySelector('.tarjeta-visual-titulo');
        if (tit) tit.style.fontFamily = fDef.titulo;
        var ext = card.querySelector('.tarjeta-visual-extracto');
        if (ext) ext.style.fontFamily = fDef.cuerpo;
        var subEl = card.querySelector('.tarjeta-visual-subtitulo');
        if (subEl) {
          subEl.textContent = subLimpio;
          subEl.hidden = !subLimpio;
        }
        sincronizarFotoTarjeta(card);
      });

      document.querySelectorAll('.btn-descargar').forEach(function (btn) {
        if (!btn.getAttribute('data-orig-emoji')) btn.setAttribute('data-orig-emoji', btn.getAttribute('data-emoji') || '🎂');
        if (iconoActual) btn.setAttribute('data-emoji', iconoActual);
        else btn.setAttribute('data-emoji', btn.getAttribute('data-orig-emoji'));
        btn.setAttribute('data-fuente', fuenteActual);
        btn.setAttribute('data-formato', formatoActual);
        btn.setAttribute('data-subtitulo', subLimpio);
      });

      document.querySelectorAll('.btn-ig').forEach(function (btn) {
        if (!btn.getAttribute('data-orig-emoji')) btn.setAttribute('data-orig-emoji', btn.getAttribute('data-ig-emoji') || '🎂');
        if (iconoActual) btn.setAttribute('data-ig-emoji', iconoActual);
        else btn.setAttribute('data-ig-emoji', btn.getAttribute('data-orig-emoji'));
        btn.setAttribute('data-fuente', fuenteActual);
        btn.setAttribute('data-formato', formatoActual);
        btn.setAttribute('data-subtitulo', subLimpio);
      });

      document.querySelectorAll('.btn-pin').forEach(function (btn) {
        if (!btn.getAttribute('data-orig-emoji')) btn.setAttribute('data-orig-emoji', btn.getAttribute('data-pin-emoji') || '🎂');
        if (iconoActual) btn.setAttribute('data-pin-emoji', iconoActual);
        else btn.setAttribute('data-pin-emoji', btn.getAttribute('data-orig-emoji'));
        btn.setAttribute('data-fuente', fuenteActual);
        btn.setAttribute('data-formato', formatoActual);
        btn.setAttribute('data-subtitulo', subLimpio);
      });
    }

    function renderizarMensajeUnico(nombre, firma, posdata) {
      var contenedor = document.getElementById('mensaje-cuerpo');
      if (!contenedor) return;
      var origTexto = contenedor.getAttribute('data-orig-texto') || '';
      var textoPers = personalizar(origTexto, nombre, firma, posdata);

      renderizarParrafosDom(contenedor, textoPers);

      var completo = textoPers;
      var root = document.getElementById('mensaje-detalle-bloque');
      if (root) {
        var btnCop = root.querySelector('.btn-copiar');
        if (btnCop) btnCop.setAttribute('data-text', completo);
        var btnWa = root.querySelector('.btn-wa');
        if (btnWa) btnWa.setAttribute('href', 'https://wa.me/?text=' + encodeURIComponent(completo));
        var btnDl = root.querySelector('.btn-descargar');
        var btnIg = root.querySelector('.btn-ig');
        var btnPin = root.querySelector('.btn-pin');
        var visualExt = root.querySelector('.tarjeta-visual-extracto');
        if (visualExt) renderizarParrafosDom(visualExt, textoPers);
        if (btnDl) btnDl.setAttribute('data-body', textoPers);
        if (btnIg) {
          btnIg.setAttribute('data-ig-body', textoPers);
          btnIg.setAttribute('data-ig-text', completo);
        }
        if (btnPin) {
          btnPin.setAttribute('data-pin-body', textoPers);
          btnPin.setAttribute('data-pin-text', completo);
        }
      }
    }

    function renderizarTarjetasListado(nombre, firma, posdata) {
      var hayPers = Boolean(limpiarCampo(nombre, 40) || limpiarCampo(firma, 40) || limpiarCampo(posdata, 120));
      var cards = document.querySelectorAll('[data-card-personalizable]');
      cards.forEach(function (card) {
        var origTxt = card.getAttribute('data-orig-texto') || '';
        var origRes = card.getAttribute('data-orig-resumen') || '';
        var persTxt = personalizar(origTxt, nombre, firma, posdata);
        var completo = persTxt;

        var resEl = card.querySelector('.card-resumen');
        if (resEl) {
          if (resEl.classList.contains('dic-msg-cuerpo')) {
            resEl.textContent = hayPers ? persTxt : origRes;
          } else {
            resEl.textContent = hayPers ? resumirTexto(persTxt) : origRes;
          }
        }
        var blogBodyEl = card.querySelector('.frase-blog-cuerpo');
        if (blogBodyEl) {
          renderizarParrafosDom(blogBodyEl, hayPers ? persTxt : origTxt);
        }
        var btnCop = card.querySelector('.btn-copiar');
        if (btnCop) btnCop.setAttribute('data-text', completo);
        var btnWa = card.querySelector('.btn-wa');
        if (btnWa) btnWa.setAttribute('href', 'https://wa.me/?text=' + encodeURIComponent(completo));
        var btnDl = card.querySelector('.btn-descargar');
        if (btnDl) btnDl.setAttribute('data-body', persTxt);
        var btnIg = card.querySelector('.btn-ig');
        if (btnIg) {
          btnIg.setAttribute('data-ig-body', persTxt);
          btnIg.setAttribute('data-ig-text', completo);
        }
        var btnPin = card.querySelector('.btn-pin');
        if (btnPin) {
          btnPin.setAttribute('data-pin-body', persTxt);
          btnPin.setAttribute('data-pin-text', completo);
        }
      });

      if (!document.getElementById('mensaje-cuerpo') && cards.length) {
        var firstOrig = cards[0].getAttribute('data-orig-texto') || '';
        var firstPers = personalizar(firstOrig, nombre, firma, posdata);
        document.querySelectorAll('.tarjeta-visual-extracto').forEach(function (extEl) {
          renderizarParrafosDom(extEl, firstPers);
        });
      }
    }

    function aplicarTodo(guardar) {
      var nombre = inputNombre.value;
      var firma = inputFirma.value;
      var posdata = inputPosdata ? inputPosdata.value : '';
      var sub = inputSub ? inputSub.value : '';
      aplicarEstiloAvanzado();
      renderizarTarjetasListado(nombre, firma, posdata);
      renderizarMensajeUnico(nombre, firma, posdata);

      var nLimpio = limpiarCampo(nombre, 40);
      var fLimpia = limpiarCampo(firma, 40);
      var sLimpio = limpiarCampo(sub, 45);
      var pLimpia = limpiarCampo(posdata, 120);

      if (estadoEl) {
        if (nLimpio || fLimpia || sLimpio || pLimpia || fotoDataUrl || iconoActual || fuenteActual !== 'editorial' || formatoActual !== 'cuadrada') {
          var partes = [];
          if (nLimpio) partes.push('para ' + nLimpio);
          if (fLimpia) partes.push('firmado por ' + fLimpia);
          if (pLimpia) partes.push('con posdata');
          if (fotoDataUrl) partes.push('con foto propia');
          if (formatoActual === 'story') partes.push('formato Story 9:16');
          estadoEl.textContent = partes.length
            ? 'Vista previa personalizada activa (' + partes.join(' · ') + ').'
            : 'Estilo visual personalizado activo.';
        } else {
          estadoEl.textContent = '';
        }
      }
      if (guardar) {
        try {
          sessionStorage.setItem('pc_pers_nombre', nLimpio);
          sessionStorage.setItem('pc_pers_firma', fLimpia);
          sessionStorage.setItem('pc_pers_subtitulo', sLimpio);
          sessionStorage.setItem('pc_pers_posdata', pLimpia);
          sessionStorage.setItem('pc_pers_tema', temaActual);
          sessionStorage.setItem('pc_pers_icono', iconoActual);
          sessionStorage.setItem('pc_pers_fuente', fuenteActual);
          sessionStorage.setItem('pc_pers_formato', formatoActual);
        } catch (err) {}
      }
    }

    window.__pcReaplicarPersonalizador = function () {
      aplicarTodo(false);
    };

    inputNombre.addEventListener('input', function () { aplicarTodo(true); });
    inputFirma.addEventListener('input', function () { aplicarTodo(true); });
    if (inputSub) inputSub.addEventListener('input', function () { aplicarTodo(true); });
    if (inputPosdata) inputPosdata.addEventListener('input', function () { aplicarTodo(true); });

    if (inputFoto) {
      inputFoto.addEventListener('change', function () {
        var archivo = inputFoto.files && inputFoto.files[0];
        if (!archivo) return;
        if (!archivo.type || archivo.type.indexOf('image/') !== 0) {
          if (window.pcMostrarToast) window.pcMostrarToast('Elegí un archivo de imagen válido (JPG, PNG o WebP).');
          return;
        }
        var reader = new FileReader();
        reader.onload = function (ev) {
          var src = String((ev.target && ev.target.result) || '');
          if (!src) return;
          var imgObj = new Image();
          imgObj.onload = function () {
            fotoDataUrl = src;
            window.__pcTarjetaFotoImg = imgObj;
            if (btnQuitarFoto) btnQuitarFoto.hidden = false;
            aplicarTodo(false);
          };
          imgObj.src = src;
        };
        reader.readAsDataURL(archivo);
      });
    }

    if (btnQuitarFoto) {
      btnQuitarFoto.addEventListener('click', function () {
        fotoDataUrl = '';
        window.__pcTarjetaFotoImg = null;
        if (inputFoto) inputFoto.value = '';
        btnQuitarFoto.hidden = true;
        aplicarTodo(false);
      });
    }

    temaBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        aplicarTema(btn.getAttribute('data-tema') || 'rosa');
        aplicarTodo(true);
      });
    });

    iconoBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        iconoActual = btn.getAttribute('data-pers-icono') || '';
        aplicarTodo(true);
      });
    });

    fuenteBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        fuenteActual = btn.getAttribute('data-pers-fuente') || 'editorial';
        aplicarTodo(true);
      });
    });

    formatoBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        formatoActual = btn.getAttribute('data-pers-formato') || 'cuadrada';
        aplicarTodo(true);
      });
    });

    if (btnLimpiar) {
      btnLimpiar.addEventListener('click', function () {
        inputNombre.value = '';
        inputFirma.value = '';
        if (inputSub) inputSub.value = '';
        if (inputPosdata) inputPosdata.value = '';
        fotoDataUrl = '';
        window.__pcTarjetaFotoImg = null;
        if (inputFoto) inputFoto.value = '';
        if (btnQuitarFoto) btnQuitarFoto.hidden = true;
        iconoActual = '';
        fuenteActual = 'editorial';
        formatoActual = 'cuadrada';
        aplicarTema(temaDefault);
        aplicarTodo(true);
      });
    }

    if (esDuelo) {
      aplicarTema(temaDefault);
    }

    try {
      var sNom = sessionStorage.getItem('pc_pers_nombre') || '';
      var sFir = sessionStorage.getItem('pc_pers_firma') || '';
      var sSub = sessionStorage.getItem('pc_pers_subtitulo') || '';
      var sPos = sessionStorage.getItem('pc_pers_posdata') || '';
      var sTem = sessionStorage.getItem('pc_pers_tema') || temaDefault;
      var sIco = sessionStorage.getItem('pc_pers_icono') || '';
      var sFue = sessionStorage.getItem('pc_pers_fuente') || 'editorial';
      var sFmt = sessionStorage.getItem('pc_pers_formato') || 'cuadrada';
      if (sNom) inputNombre.value = sNom;
      if (sFir) inputFirma.value = sFir;
      if (sSub && inputSub) inputSub.value = sSub;
      if (sPos && inputPosdata) inputPosdata.value = sPos;
      if (sIco && (!esDuelo || ['🕊️', '🤍', '🌿', '🕯️', '🙏', '⭐'].indexOf(sIco) !== -1)) {
        iconoActual = sIco;
      }
      if (sFue) fuenteActual = sFue;
      if (sFmt) formatoActual = sFmt;
      if (sTem && !esDuelo && sTem !== temaDefault) aplicarTema(sTem);
      if (sNom || sFir || sSub || sPos || iconoActual || sFue !== 'editorial' || sFmt !== 'cuadrada') {
        aplicarTodo(false);
      }
    } catch (err) {}
  })();

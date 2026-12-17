(() => {
  'use strict';

  /* --------------------------------------------------------------------------
     1. Menú móvil
     -------------------------------------------------------------------------- */
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileMenu = document.querySelector('#mobile-menu');
  if (menuToggle && mobileMenu) {
    const closeMenu = () => {
      mobileMenu.hidden = true;
      menuToggle.setAttribute('aria-expanded', 'false');
    };

    menuToggle.addEventListener('click', () => {
      const opening = mobileMenu.hidden;
      mobileMenu.hidden = !opening;
      menuToggle.setAttribute('aria-expanded', String(opening));
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
  }

  /* --------------------------------------------------------------------------
     2. Flujo de ingeniería interactivo (Etapas 01–04)
     -------------------------------------------------------------------------- */
  const WORKFLOW_STAGES = {
    modelado: {
      kicker: 'ETAPA 01 // GEOMETRÍA Y MODELO 3D',
      badge: 'IMPORTACIÓN DXF',
      title: 'Plantas arquitectónicas convertidas en modelo estructural en minutos.',
      summary:
        'Importa la grilla de ejes desde AutoCAD (DXF) y define columnas, vigas, cajas de ascensor, escaleras y losas reticulares con vista 3D sincronizada y copiado instantáneo entre niveles.',
      bullets: [
        'Inserción guiada de columnas rectangulares, vigas y núcleos de ascensor (ASC)',
        'Definición de losas casetonadas (ej. LR-30) y ábacos sobre columnas',
        'Copiado rápido de geometría desde Planta Baja hacia pisos superiores'
      ],
      specs: [
        ['Entrada base', 'Archivo DXF de ejes y geometría'],
        ['Elementos', 'Columnas, vigas, muros/ascensor, losas, escaleras'],
        ['Visualización', 'Planta CAD + Vista 3D en tiempo real']
      ]
    },
    analisis: {
      kicker: 'ETAPA 02 // VERIFICACIÓN Y ETABS',
      badge: 'SISMORRESISTENTE',
      title: 'Control de punzonamiento, flecha total y exportación directa a ETABS.',
      summary:
        'Detecta zonas críticas en losas planas antes de construir, verifica la influencia de ábacos para prevenir fisuras en tabiquería y exporta el modelo estructurado listo para ETABS.',
      bullets: [
        'Mapa térmico visual de demanda/capacidad en losas y punzonamiento',
        'Control de flecha total en losas planas para evitar grietas en muros de ladrillo',
        'Generación de modelo compatible para revisión y análisis en ETABS'
      ],
      specs: [
        ['Control crítico', 'Punzonamiento + flecha total en losa plana'],
        ['Interoperabilidad', 'Exportación estructurada hacia ETABS'],
        ['Enfoque', 'Edificios seguros para tu familia y patrimonio']
      ]
    },
    memoria: {
      kicker: 'ETAPA 03 // MEMORIA DE CÁLCULO',
      badge: 'EDITABLE EN WORD',
      title: 'Memoria descriptiva y de cálculo lista para revisión y firma.',
      summary:
        'Genera automáticamente un documento técnico estructurado con la descripción del edificio por nivel, normas de diseño aplicadas, propiedades geotécnicas y combinaciones de carga.',
      bullets: [
        'Referencias normativas: NB 1225001, ACI 318-19, ASCE 7-16 y NBDS-23',
        'Tablas de niveles, alturas, cotas, áreas por planta y usos asignados',
        'Parámetros mecánicos del suelo, estados de carga y combinaciones sísmicas'
      ],
      specs: [
        ['Formato de salida', 'Documento editable en Word / exportación PDF'],
        ['Normativa incluida', 'NB 1225001 · ACI 318-19 · ASCE 7-16 · NBDS-23'],
        ['Velocidad', 'Generación integrada tras correr el diseño']
      ]
    },
    planos: {
      kicker: 'ETAPA 04 // PLANOS ESTRUCTURALES',
      badge: 'SALIDA DXF / AUTOCAD',
      title: 'Planos acotados y armados listos para abrir en AutoCAD.',
      summary:
        'Obtén los planos estructurales organizados en DXF para continuar su revisión, edición o ploteo profesional: implantación, fundaciones, vigas, losas y detalles constructivos.',
      bullets: [
        'Plano de implantación, replanteo de ejes y cimentaciones (zapatas)',
        'Planos de vigas, losas reticulares, ábacos y despieces estructurales',
        'Capas limpias y editables en AutoCAD para ajustar a tu estudio'
      ],
      specs: [
        ['Formato de salida', 'Archivos DXF estándar para AutoCAD'],
        ['Láminas', 'Implantación, zapatas, vigas, losas y detalles'],
        ['Uso típico', 'Edificaciones convencionales en ~30 minutos']
      ]
    }
  };

  const inspectorEl = document.querySelector('#workflow-inspector');
  const stageTabs = document.querySelectorAll('.workflow-tab');

  const renderStage = (stageKey) => {
    const stage = WORKFLOW_STAGES[stageKey];
    if (!stage || !inspectorEl) return;

    inspectorEl.replaceChildren();

    const top = document.createElement('div');
    top.className = 'inspector-top';
    const kicker = document.createElement('span');
    kicker.className = 'inspector-kicker';
    kicker.textContent = stage.kicker;
    const badge = document.createElement('span');
    badge.className = 'inspector-badge';
    badge.textContent = stage.badge;
    top.append(kicker, badge);

    const body = document.createElement('div');
    body.className = 'inspector-body';
    const h3 = document.createElement('h3');
    h3.textContent = stage.title;
    const summary = document.createElement('p');
    summary.textContent = stage.summary;
    const ul = document.createElement('ul');
    ul.className = 'inspector-list';
    stage.bullets.forEach((text) => {
      const li = document.createElement('li');
      li.textContent = text;
      ul.append(li);
    });
    body.append(h3, summary, ul);

    const blueprint = document.createElement('div');
    blueprint.className = 'inspector-blueprint';
    stage.specs.forEach(([label, value]) => {
      const row = document.createElement('div');
      row.className = 'blueprint-grid-row';
      const keySpan = document.createElement('span');
      keySpan.textContent = label;
      const valStrong = document.createElement('strong');
      valStrong.textContent = value;
      row.append(keySpan, valStrong);
      blueprint.append(row);
    });

    inspectorEl.append(top, body, blueprint);
  };

  stageTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      stageTabs.forEach((btn) => {
        const active = btn === tab;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
      renderStage(tab.dataset.stage);
    });
  });
  renderStage('modelado');

  /* --------------------------------------------------------------------------
     3. Videoteca ordenada de mayor a menor impacto (Video 6 permanece en Hero)
     -------------------------------------------------------------------------- */
  const RANKED_VIDEOS = [
    {
      id: 'control-flechas-losas',
      src: 'media/control-flechas-losas.mp4',
      aspect: 'portrait',
      tag: 'CONTROL DE FLECHAS',
      format: 'VIDEO VERTICAL · 9:16',
      shortCategory: 'CONTROL DE FLECHAS',
      title: 'Control de flechas en losas planas',
      desc: 'Revisión de la flecha instantánea y diferida en losas reticulares con ábacos y visualización del modelo en EdifiCAD',
      points: ['Flecha instantánea y diferida', 'Modelo en EdifiCAD']
    },
    {
      id: 'refuerzo-piso-blando',
      src: 'media/refuerzo-piso-blando.mp4',
      aspect: 'portrait',
      tag: '01 · RIGIDEZ Y REFUERZO',
      format: 'VIDEO VERTICAL · 9:16',
      shortCategory: 'RIGIDEZ Y REFUERZO',
      title: 'Piso blando: refuerzo con muros de corte',
      desc: 'El Ing. Reynaldo Zambrana muestra el refuerzo en obra y el recorrido del modelo en EdifiCAD y ETABS.',
      points: ['Refuerzo con muros de corte', 'Modelo en EdifiCAD y ETABS']
    },
    {
      id: '1212',
      src: 'media/1212.mp4',
      aspect: 'landscape',
      tag: '01 · PASO A PASO EN VIVO',
      format: 'PANTALLA SOFTWARE · 16:9',
      shortCategory: 'TUTORIAL COMPLETO · 9 MIN',
      title: 'Diseño completo desde cero: ejes DXF, ETABS, Memoria Word y Planos AutoCAD',
      desc: 'Demostración guiada de extremo a extremo sobre un edificio convencional de 4 niveles: columnas, losas con ábacos, escalera, fundaciones con vigas de equilibrio, análisis en ETABS, memoria normativa SIB y planos DXF.',
      points: [
        'Modelado completo en minutos',
        'Exportación e importación con ETABS',
        'Memoria NB 1225001 / NBDS-23 y AutoCAD'
      ]
    },
    {
      id: '5',
      src: 'media/5.mp4',
      aspect: 'landscape',
      tag: '02 · FLUJO COMPLETO HD',
      format: 'PANTALLA SOFTWARE · 16:9',
      shortCategory: 'DEMO DEL SOFTWARE · 16:9',
      title: 'Recorrido completo: de ejes DXF a ETABS, Memoria y Planos AutoCAD',
      desc: 'Demostración directa dentro de EDIFICAD: inserción de columnas, caja de ascensor, vigas, losas reticulares, ábacos, vista 3D multipiso, memoria de cálculo normativa y exportación DXF.',
      points: [
        'Importación DXF y copiado rápido de plantas',
        'Vista 3D estructural integrada',
        'Salida directa a Word y planos AutoCAD'
      ]
    },
    {
      id: 'video2-nuevo',
      src: 'media/video2-nuevo.mp4',
      aspect: 'portrait',
      tag: '03 · NUEVO VIDEO',
      format: 'VIDEO VERTICAL · 9:16',
      shortCategory: 'VIDEO EDIFICAD',
      title: 'Video de EDIFICAD',
      desc: 'Video adicional de EDIFICAD.',
      points: ['Presentación EDIFICAD']
    },
    {
      id: '1',
      src: 'media/1.mp4',
      aspect: 'portrait',
      tag: '03 · ANÁLISIS Y ETABS',
      format: 'DEMO INTEGRAL · 9:16',
      shortCategory: 'ETABS + PUNZONAMIENTO',
      title: 'Exportación a ETABS, mapa de punzonamiento en losas y láminas completas',
      desc: 'Observa cómo EDIFICAD conecta el modelo con ETABS, evalúa gráficamente las losas mediante mapa térmico de verificación y genera el paquete completo de memoria y planos.',
      points: [
        'Exportación directa del modelo a ETABS',
        'Mapa térmico de verificación en losas',
        'Revisión de memoria Word y planos DXF'
      ]
    },
    {
      id: '2',
      src: 'media/2.mp4',
      aspect: 'portrait',
      tag: '04 · CONTROL DE FISURAS',
      format: 'CASO TÉCNICO · 9:16',
      shortCategory: 'FLECHA Y ÁBACOS',
      title: 'Control de flecha total en losas planas y prevención de grietas en obra',
      desc: 'El Ing. Reynaldo Zambrana explica cómo verificar la flecha total y el uso correcto de ábacos en losas planas para evitar fisuras y grietas en muros de ladrillo.',
      points: [
        'Verificación real de flecha total en losa plana',
        'Prevención de fisuras en tabiquería',
        'Ejemplos reales en edificación'
      ]
    },
    {
      id: '7',
      src: 'media/7.mp4',
      aspect: 'portrait',
      tag: '05 · PRESENTACIÓN OFICIAL',
      format: 'EN OBRA Y GABINETE · 9:16',
      shortCategory: 'VISIÓN SISMORRESISTENTE',
      title: 'Edificios sismorresistentes seguros: hecho en Bolivia para todo el mundo',
      desc: 'Presentación institucional desde obra y escritorio: enfoque sísmico para proteger vidas y patrimonio con ingeniería aplicada.',
      points: [
        '100% desarrollado en Bolivia',
        'Análisis sísmico y espectro de diseño',
        'Respaldo de sus creadores'
      ]
    },
    {
      id: '3',
      src: 'media/3.mp4',
      aspect: 'portrait',
      tag: '06 · LOS CREADORES',
      format: 'COCHABAMBA · 9:16',
      shortCategory: 'PATRICK PUTNAM & REYNALDO ZAMBRANA',
      title: 'Los creadores de EDIFICAD presentando el programa en la SIB Cochabamba',
      desc: 'El Ing. Patrick Putnam y el Ing. Reynaldo Zambrana juntos presentando la aplicación práctica del diseño sismorresistente con EDIFICAD.',
      points: [
        'Ing. Patrick Putnam e Ing. Reynaldo Zambrana',
        'Presentación presencial SIB Cochabamba',
        'Ingeniería aplicada al mercado real'
      ]
    },
    {
      id: '8',
      src: 'media/8.mp4',
      aspect: 'portrait',
      tag: '07 · FUNDAMENTOS',
      format: 'PIZARRA TÉCNICA · 9:16',
      shortCategory: 'VISIÓN EN PIZARRA',
      title: 'Principios sismorresistentes y flujo de diseño desde la pizarra al software',
      desc: 'Versión alternativa frente a pizarra de ingeniería resumiendo la propuesta técnica de EDIFICAD para edificios seguros.',
      points: [
        'Criterio teórico llevado al software',
        'Flujo rápido de análisis y planos',
        'Contacto directo con asesoras'
      ]
    }
  ];

  const mainVideo = document.querySelector('#main-video');
  const cinemaScreen = document.querySelector('#cinema-screen');
  const playlistEl = document.querySelector('#video-playlist');
  const tagEl = document.querySelector('#active-video-tag');
  const formatEl = document.querySelector('#active-video-format');
  const titleEl = document.querySelector('#active-video-title');
  const descEl = document.querySelector('#active-video-desc');
  const pointsEl = document.querySelector('#active-video-points');

  const selectVideo = (videoData, shouldPlay) => {
    if (!mainVideo) return;
    mainVideo.pause();
    mainVideo.src = videoData.src;
    mainVideo.load();

    if (cinemaScreen) cinemaScreen.dataset.aspect = videoData.aspect;
    if (tagEl) tagEl.textContent = videoData.tag;
    if (formatEl) formatEl.textContent = videoData.format;
    if (titleEl) titleEl.textContent = videoData.title;
    if (descEl) descEl.textContent = videoData.desc;
    if (pointsEl) {
      pointsEl.replaceChildren();
      videoData.points.forEach((point) => {
        const li = document.createElement('li');
        li.textContent = point;
        pointsEl.append(li);
      });
    }

    document.querySelectorAll('.playlist-btn').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.videoId === videoData.id));
    });

    if (shouldPlay) {
      mainVideo.play().catch(() => {});
    }
  };

  const renderPlaylist = (videosList) => {
    if (!playlistEl) return;
    playlistEl.replaceChildren();
    videosList.forEach((item, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'playlist-btn';
      btn.dataset.videoId = item.id;
      btn.setAttribute('aria-pressed', String(index === 0));

      const rank = document.createElement('span');
      rank.className = 'playlist-rank';
      rank.textContent = String(index + 1).padStart(2, '0');

      const copy = document.createElement('span');
      copy.className = 'playlist-copy';
      const cat = document.createElement('small');
      cat.textContent = item.shortCategory || 'DEMOSTRACIÓN';
      const ttl = document.createElement('strong');
      ttl.textContent = item.title;
      copy.append(cat, ttl);

      btn.append(rank, copy);
      btn.addEventListener('click', () => selectVideo(item, true));
      playlistEl.append(btn);
    });
  };

  renderPlaylist(RANKED_VIDEOS);

  // Cargar orden/videos publicados desde el panel (/api/videos) si existen
  (async () => {
    try {
      const response = await fetch('/api/videos', { cache: 'no-store' });
      if (!response.ok) return;
      const data = await response.json();

      const heroEl = document.querySelector('#hero-video');
      if (heroEl && data?.heroVideo?.src && heroEl.getAttribute('src') !== data.heroVideo.src) {
        heroEl.src = data.heroVideo.src;
        const heroTitle = document.querySelector('.stage-footer strong');
        const heroSub = document.querySelector('.stage-footer span');
        if (heroTitle && data.heroVideo.title) heroTitle.textContent = data.heroVideo.title;
        if (heroSub && data.heroVideo.subtitle) heroSub.textContent = data.heroVideo.subtitle;
      }

      if (Array.isArray(data?.items) && data.items.length) {
        const visibleItems = data.items.filter((item) => item.visible !== false);
        if (visibleItems.length) {
          const normalized = visibleItems.map((item, idx) => ({
            ...item,
            tag: item.tag || `${String(idx + 1).padStart(2, '0')} · ${item.shortCategory || 'DEMOSTRACIÓN'}`,
            points: Array.isArray(item.points) && item.points.length
              ? item.points
              : [item.shortCategory || 'EDIFICAD', item.aspect === 'landscape' ? 'Pantalla 16:9' : 'Formato 9:16']
          }));
          renderPlaylist(normalized);
          selectVideo(normalized[0], false);
        }
      }
    } catch (_) {
      /* En modo estático sin API se mantiene el catálogo base sin errores */
    }
  })();

  // Pausar otros reproductores cuando uno inicia
  const allVideos = document.querySelectorAll('video');
  allVideos.forEach((video) => {
    video.addEventListener('play', () => {
      allVideos.forEach((other) => {
        if (other !== video && !other.paused) {
          other.pause();
        }
      });
    });
  });

  /* --------------------------------------------------------------------------
     4. Modal para ampliar el afiche / QR
     -------------------------------------------------------------------------- */
  const flyerDialog = document.querySelector('#flyer-dialog');
  const openFlyerBtn = document.querySelector('#open-flyer-btn');
  const closeFlyerBtn = document.querySelector('#close-flyer-btn');

  if (flyerDialog && openFlyerBtn && closeFlyerBtn) {
    openFlyerBtn.addEventListener('click', () => {
      if (typeof flyerDialog.showModal === 'function') {
        flyerDialog.showModal();
      }
    });
    closeFlyerBtn.addEventListener('click', () => flyerDialog.close());
    flyerDialog.addEventListener('click', (event) => {
      if (event.target === flyerDialog) flyerDialog.close();
    });
  }

  /* --------------------------------------------------------------------------
     5. Personalizador de consulta para WhatsApp de Noelia y Alicia
     -------------------------------------------------------------------------- */
  const topicInput = document.querySelector('#inquiry-topic');
  const topicChips = document.querySelectorAll('.topic-chip');
  const advisorLinks = document.querySelectorAll('[data-advisor-wa]');

  const syncAdvisorLinks = () => {
    const topic = topicInput?.value || 'Solicitar una demostración en vivo de EDIFICAD';
    advisorLinks.forEach((link) => {
      const phone = link.dataset.advisorWa;
      const advisorName = link.dataset.advisorName || 'Asesora EDIFICAD';
      const text = `Hola ${advisorName}, quisiera ${topic.charAt(0).toLowerCase() + topic.slice(1)}.`;
      link.href = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
    });
  };

  topicChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      topicChips.forEach((c) => c.classList.toggle('is-active', c === chip));
      if (topicInput) topicInput.value = chip.dataset.topic || '';
      syncAdvisorLinks();
    });
  });
  syncAdvisorLinks();

  /* --------------------------------------------------------------------------
     6. Buzón privado de sugerencias
     -------------------------------------------------------------------------- */
  const sugForm = document.querySelector('#suggestion-form');
  const sugMessage = document.querySelector('#sug-message');
  const sugCounter = document.querySelector('#sug-counter');
  const sugStatus = document.querySelector('#sug-status');
  const sugFallback = document.querySelector('#sug-fallback');
  const sugWaFallback = document.querySelector('#sug-wa-fallback');
  const sugSubmit = document.querySelector('#sug-submit');

  if (sugMessage && sugCounter) {
    const updateCount = () => {
      sugCounter.textContent = `${sugMessage.value.length} / 1500`;
    };
    sugMessage.addEventListener('input', updateCount);
    updateCount();
  }

  const showStatus = (kind, text) => {
    if (!sugStatus) return;
    sugStatus.hidden = false;
    sugStatus.className = `sug-status ${kind === 'ok' ? 'is-success' : 'is-error'}`;
    sugStatus.textContent = text;
  };

  if (sugForm) {
    sugForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (sugFallback) sugFallback.hidden = true;

      const message = (sugMessage?.value || '').trim();
      if (message.length < 10) {
        showStatus('error', 'Por favor escribe al menos 10 caracteres para que el equipo entienda tu sugerencia.');
        sugMessage?.focus();
        return;
      }

      const payload = {
        name: document.querySelector('#sug-name')?.value.trim() || '',
        role: document.querySelector('#sug-role')?.value || '',
        category: document.querySelector('#sug-category')?.value || '',
        contact: document.querySelector('#sug-contact')?.value.trim() || '',
        message,
        website: document.querySelector('#sug-website')?.value || ''
      };

      if (sugSubmit) sugSubmit.disabled = true;
      showStatus('ok', 'Enviando sugerencia de forma privada…');

      try {
        const response = await fetch('/api/suggestions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.error || `Error ${response.status}`);
        }

        sugForm.reset();
        if (sugCounter) sugCounter.textContent = '0 / 1500';
        showStatus(
          'ok',
          'Gracias. Tu sugerencia se guardó en el buzón privado del equipo de EDIFICAD (no es visible al público).'
        );
      } catch (error) {
        const isStaticMissing =
          error instanceof TypeError ||
          String(error?.message || '').includes('404') ||
          String(error?.message || '').includes('503');

        showStatus(
          'error',
          isStaticMissing
            ? 'El buzón privado en línea no está activo en este modo local/estático.'
            : error.message || 'No se pudo enviar la sugerencia en este momento.'
        );

        if (isStaticMissing && sugFallback && sugWaFallback) {
          const waText = `Sugerencia privada para EDIFICAD (${payload.category}):\n\n${message}${payload.name ? `\n\nDe: ${payload.name}` : ''}`;
          sugWaFallback.href = `https://wa.me/59173447992?text=${encodeURIComponent(waText)}`;
          sugFallback.hidden = false;
        }
      } finally {
        if (sugSubmit) sugSubmit.disabled = false;
      }
    });
  }
})();

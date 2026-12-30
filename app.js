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

    document.addEventListener('click', (event) => {
      if (!mobileMenu.hidden && !event.target.closest('.site-header')) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !mobileMenu.hidden) {
        closeMenu();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 960 && !mobileMenu.hidden) {
        closeMenu();
      }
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
      if (window.innerWidth < 640 && inspectorEl) {
        const rect = inspectorEl.getBoundingClientRect();
        if (rect.top > window.innerHeight * 0.72) {
          inspectorEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
    });
  });
  renderStage('modelado');

  /* --------------------------------------------------------------------------
     3. Videoteca ordenada de mayor a menor impacto (Video 6 permanece en Hero)
     -------------------------------------------------------------------------- */
  const RANKED_VIDEOS = [
    {
      id: "conversatorio-edificad",
      src: "media/conversatorio-edificad.mp4",
      aspect: "portrait",
      shortCategory: "CONVERSATORIO",
      title: "Conversatorio de diseño sismorresistente",
      desc: "Invitación al conversatorio de diseño sismorresistente y demostración práctica con EdifiCAD. Consulta próximas fechas con el equipo.",
      tag: "CONVERSATORIO",
      format: "VIDEO VERTICAL · 9:16",
      points: ["CONVERSATORIO"]
    },
    {
      id: "modelos-edificad",
      src: "media/modelos-edificad.mp4",
      aspect: "portrait",
      shortCategory: "MODELADO 3D",
      title: "Modelado de edificios en 3D",
      desc: "Recorrido visual por modelos de distintos niveles, desde edificios convencionales hasta una torre de 20 pisos.",
      tag: "MODELADO 3D",
      format: "VIDEO VERTICAL · 9:16",
      points: ["MODELADO 3D"]
    },
    {
      id: "consulta-obra",
      src: "media/consulta-obra.mp4",
      aspect: "portrait",
      shortCategory: "CONSULTA EN OBRA",
      title: "¿Cuánto acero voy a comprar?",
      desc: "Una consulta de obra y el recorrido desde el modelo estructural hasta los planos y la memoria de cálculo.",
      tag: "CONSULTA EN OBRA",
      format: "VIDEO VERTICAL · 9:16",
      points: ["CONSULTA EN OBRA"]
    },
    {
      id: "flujo-planos",
      src: "media/flujo-planos.mp4",
      aspect: "portrait",
      shortCategory: "PLANOS Y MEMORIA",
      title: "Del modelo a los planos de armaduras",
      desc: "Visualización del flujo por niveles y de los planos de armaduras junto con la memoria de cálculo.",
      tag: "PLANOS Y MEMORIA",
      format: "VIDEO VERTICAL · 9:16",
      points: ["PLANOS Y MEMORIA"]
    },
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
      if (window.innerWidth < 960 && cinemaScreen) {
        const rect = cinemaScreen.getBoundingClientRect();
        if (rect.top < 60 || rect.bottom > window.innerHeight) {
          cinemaScreen.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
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

  /* --------------------------------------------------------------------------
     3.5. Modo Navidad y Oferta de Fin de Año (editable desde /admin.html)
     -------------------------------------------------------------------------- */
  const DEFAULT_HOLIDAY_PROMO = {
    enabled: true,
    snowEnabled: true,
    autoExpire: true,
    regularPrice: '$950 USD',
    promoPrice: '$480 USD',
    savingsLabel: '🔥 AHORRAS $470 USD · SOLO POR NAVIDAD HASTA EL 31 DE DICIEMBRE',
    topBadge: '🎄 PROMO NAVIDAD · HASTA EL 31 DE DICIEMBRE',
    topMessage:
      '¡Feliz Navidad te desea EDIFICAD! Licencia oficial a solo $480 USD (Precio real $950 USD) válida únicamente hasta el 31 de diciembre.',
    badge: '🎁 OFERTA EXCLUSIVA DE NAVIDAD Y FIN DE AÑO',
    title: '¡Feliz Navidad, colegas ingenieros! Llévate EDIFICAD a precio especial de cierre de año.',
    description:
      'Solo por esta Navidad y hasta el 31 de diciembre, adquiere tu licencia de EDIFICAD a $480 USD en lugar de su precio real de $950 USD. Empieza el nuevo año diseñando edificios sismorresistentes, memorias y planos en minutos.',
    benefits: [
      'Precio exclusivo de Navidad: $480 USD (Precio real $950 USD — ahorras $470 USD)',
      'Válido únicamente por cierre de año hasta el 31 de diciembre',
      'Demostración personalizada en vivo aplicada a tus proyectos',
      'Acompañamiento directo en instalación, activación y primeros modelos'
    ],
    deadline: '2026-12-31',
    whatsappMessage:
      'adquirir la promoción navideña de EDIFICAD a $480 USD (precio real $950 USD) válida hasta el 31 de diciembre'
  };

  let countdownTimer = null;
  let snowFrameId = null;
  let snowActive = false;

  const snowCanvas = document.querySelector('#holiday-snow');
  const startSnow = () => {
    if (!snowCanvas || snowActive) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = snowCanvas.getContext('2d');
    if (!ctx) return;

    snowActive = true;
    snowCanvas.hidden = false;
    let width = 0;
    let height = 0;
    let flakes = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      snowCanvas.width = width;
      snowCanvas.height = height;
      const count = width < 640 ? 28 : width < 1100 ? 44 : 60;
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2.1 + 0.9,
        vy: Math.random() * 0.65 + 0.3,
        vx: (Math.random() - 0.5) * 0.35,
        drift: Math.random() * Math.PI * 2,
        alpha: Math.random() * 0.45 + 0.22
      }));
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const tick = () => {
      if (!snowActive) return;
      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height);
        for (const f of flakes) {
          f.drift += 0.012;
          f.y += f.vy;
          f.x += f.vx + Math.sin(f.drift) * 0.22;
          if (f.y > height + 6) {
            f.y = -6;
            f.x = Math.random() * width;
          }
          if (f.x > width + 6) f.x = -6;
          if (f.x < -6) f.x = width + 6;

          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 250, 240, ${f.alpha})`;
          ctx.fill();
        }
      }
      snowFrameId = window.requestAnimationFrame(tick);
    };

    snowFrameId = window.requestAnimationFrame(tick);
  };

  const stopSnow = () => {
    snowActive = false;
    if (snowFrameId) {
      window.cancelAnimationFrame(snowFrameId);
      snowFrameId = null;
    }
    if (snowCanvas) {
      const ctx = snowCanvas.getContext('2d');
      ctx?.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
      snowCanvas.hidden = true;
    }
  };

  const formatDeadlineLabel = (isoDate) => {
    try {
      const [y, m, d] = String(isoDate).split('-').map(Number);
      if (!y || !m || !d) return 'Válida por cierre de año';
      const dateObj = new Date(y, m - 1, d);
      const formatted = new Intl.DateTimeFormat('es-BO', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(dateObj);
      return `Válida hasta el ${formatted}`;
    } catch {
      return 'Válida por cierre de año';
    }
  };

  const startPromoCountdown = (isoDate, onExpire) => {
    if (countdownTimer) clearInterval(countdownTimer);
    const targetMs = Date.parse(`${isoDate}T23:59:59-04:00`);
    const daysEl = document.querySelector('#cd-days');
    const hoursEl = document.querySelector('#cd-hours');
    const minsEl = document.querySelector('#cd-mins');
    const secsEl = document.querySelector('#cd-secs');
    if (!daysEl || !hoursEl || !minsEl || !secsEl || Number.isNaN(targetMs)) return;

    const updateClock = () => {
      const remaining = targetMs - Date.now();
      if (remaining <= 0 && typeof onExpire === 'function') {
        clearInterval(countdownTimer);
        onExpire();
        return;
      }
      const diff = Math.max(0, remaining);
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      daysEl.textContent = String(days).padStart(2, '0');
      hoursEl.textContent = String(hours).padStart(2, '0');
      minsEl.textContent = String(mins).padStart(2, '0');
      secsEl.textContent = String(secs).padStart(2, '0');
    };

    updateClock();
    countdownTimer = window.setInterval(updateClock, 1000);
  };

  const applyHolidayPromo = (rawPromo) => {
    const promo = { ...DEFAULT_HOLIDAY_PROMO, ...(rawPromo || {}) };
    const deadlineIso = promo.deadline || '2026-12-31';
    const deadlineMs = Date.parse(`${deadlineIso}T23:59:59-04:00`);
    const isExpired =
      promo.autoExpire !== false && !Number.isNaN(deadlineMs) && Date.now() > deadlineMs;
    const enabled = promo.enabled !== false && !isExpired;

    document.body.classList.toggle('is-holiday-active', enabled);
    document.body.classList.toggle('is-holiday-off', !enabled);

    const toggleEls = [
      document.querySelector('#holiday-topbar'),
      document.querySelector('#promo-navidad'),
      document.querySelector('#nav-promo-link'),
      document.querySelector('#mobile-promo-link'),
      document.querySelector('#brand-holiday-tag'),
      document.querySelector('#holiday-topic-chip')
    ];
    toggleEls.forEach((el) => {
      if (el) el.hidden = !enabled;
    });

    const fiestasDialog = document.querySelector('#fiestas');
    const fiestasReopen = document.querySelector('#fiestas-abrir');
    if (!enabled) {
      if (fiestasDialog?.open) fiestasDialog.close();
      if (fiestasReopen) fiestasReopen.hidden = true;
      if (countdownTimer) clearInterval(countdownTimer);
      stopSnow();
      return;
    }

    if (fiestasReopen) fiestasReopen.hidden = false;

    const topBadgeEl = document.querySelector('#holiday-top-badge');
    const topMsgEl = document.querySelector('#holiday-top-msg');
    const badgeEl = document.querySelector('#promo-badge');
    const titleEl = document.querySelector('#promo-title');
    const descEl = document.querySelector('#promo-desc');
    const benefitsEl = document.querySelector('#promo-benefits');
    const deadlineLabelEl = document.querySelector('#promo-deadline-label');
    const priceBoxEl = document.querySelector('#promo-price-box');
    const regPriceEl = document.querySelector('#promo-regular-price');
    const offerPriceEl = document.querySelector('#promo-offer-price');
    const savingsPillEl = document.querySelector('#promo-savings-pill');
    const topCtaEl = document.querySelector('.holiday-topbar-cta');

    if (topBadgeEl) topBadgeEl.textContent = promo.topBadge || DEFAULT_HOLIDAY_PROMO.topBadge;
    if (topMsgEl) topMsgEl.textContent = promo.topMessage || DEFAULT_HOLIDAY_PROMO.topMessage;
    if (badgeEl) badgeEl.textContent = promo.badge || DEFAULT_HOLIDAY_PROMO.badge;
    if (titleEl) titleEl.textContent = promo.title || DEFAULT_HOLIDAY_PROMO.title;
    if (descEl) descEl.textContent = promo.description || DEFAULT_HOLIDAY_PROMO.description;
    if (deadlineLabelEl) deadlineLabelEl.textContent = formatDeadlineLabel(deadlineIso);

    const hasPromoPrice = Boolean(String(promo.promoPrice ?? '').trim());
    if (priceBoxEl) {
      priceBoxEl.hidden = !hasPromoPrice;
      if (hasPromoPrice) {
        if (regPriceEl) {
          regPriceEl.textContent = promo.regularPrice || '';
          regPriceEl.parentElement.hidden = !String(promo.regularPrice || '').trim();
        }
        if (offerPriceEl) offerPriceEl.textContent = promo.promoPrice;
        if (savingsPillEl) {
          savingsPillEl.textContent = promo.savingsLabel || '';
          savingsPillEl.hidden = !String(promo.savingsLabel || '').trim();
        }
      }
    }
    if (topCtaEl) {
      topCtaEl.textContent = hasPromoPrice
        ? `Aprovechar ${promo.promoPrice} 🎁 ↓`
        : 'Ver oferta 🎁 ↓';
    }

    if (benefitsEl) {
      const list =
        Array.isArray(promo.benefits) && promo.benefits.length
          ? promo.benefits
          : DEFAULT_HOLIDAY_PROMO.benefits;
      benefitsEl.replaceChildren();
      list.forEach((text) => {
        const li = document.createElement('li');
        li.textContent = text;
        benefitsEl.append(li);
      });
    }

    const waBase = (promo.whatsappMessage || DEFAULT_HOLIDAY_PROMO.whatsappMessage).trim();
    const waPhrase = waBase.charAt(0).toLowerCase() + waBase.slice(1);
    const noeliaBtn = document.querySelector('#promo-wa-noelia');
    const aliciaBtn = document.querySelector('#promo-wa-alicia');
    if (noeliaBtn) {
      const txt = `Hola Lic. Noelia Coca, ¡felices fiestas! Quisiera ${waPhrase}.`;
      noeliaBtn.href = `https://wa.me/59173447992?text=${encodeURIComponent(txt)}`;
      noeliaBtn.textContent = hasPromoPrice
        ? `🎄 Solicitar promo ${promo.promoPrice} con Noelia ↗`
        : '🎄 Consultar promo con Lic. Noelia ↗';
    }
    if (aliciaBtn) {
      const txt = `Hola Lic. Alicia Morales, ¡felices fiestas! Quisiera ${waPhrase}.`;
      aliciaBtn.href = `https://wa.me/59175770321?text=${encodeURIComponent(txt)}`;
      aliciaBtn.textContent = hasPromoPrice
        ? `🎁 Solicitar promo ${promo.promoPrice} con Alicia ↗`
        : '🎁 Consultar promo con Lic. Alicia ↗';
    }

    if (fiestasDialog && rawPromo) {
      const fiestasDesc = fiestasDialog.querySelector('.fiestas-oferta p');
      const fiestasLink = fiestasDialog.querySelector('.fiestas-oferta a');
      if (fiestasDesc && promo.description) fiestasDesc.textContent = promo.description;
      if (fiestasLink && noeliaBtn) fiestasLink.href = noeliaBtn.href;
    }

    const chipEl = document.querySelector('#holiday-topic-chip');
    if (chipEl) {
      chipEl.dataset.topic = waBase.charAt(0).toUpperCase() + waBase.slice(1);
      chipEl.textContent = hasPromoPrice
        ? `🎄 Promo Navidad ${promo.promoPrice}`
        : '🎄 Oferta Fin de Año';
    }

    startPromoCountdown(deadlineIso, () => {
      if (promo.autoExpire !== false) {
        applyHolidayPromo({ ...promo, enabled: false });
      }
    });
    if (promo.snowEnabled !== false) {
      startSnow();
    } else {
      stopSnow();
    }
  };

  applyHolidayPromo(DEFAULT_HOLIDAY_PROMO);

  // Cargar orden/videos y promo navideña publicados desde el panel (/api/videos) si existen
  (async () => {
    try {
      const response = await fetch('/api/videos', { cache: 'no-store' });
      if (!response.ok) return;
      const data = await response.json();

      if (data?.holidayPromo && typeof data.holidayPromo === 'object') {
        applyHolidayPromo(data.holidayPromo);
      }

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

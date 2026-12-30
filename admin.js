(() => {
  'use strict';

  const SESSION_KEY = 'edificad_admin_key';

  // Catálogo base inicial por si aún no se guardó ninguna edición en el servidor
  const DEFAULT_HERO = {
    src: 'media/6.mp4',
    title: 'Ing. Reynaldo Zambrana',
    subtitle: 'Creador de EDIFICAD · Edificios de hasta 4 niveles en 30 min'
  };

  const DEFAULT_VIDEOS = [
    {
      id: "conversatorio-edificad",
      src: "media/conversatorio-edificad.mp4",
      aspect: "portrait",
      shortCategory: "CONVERSATORIO",
      title: "Conversatorio de diseño sismorresistente",
      desc: "Invitación al conversatorio de diseño sismorresistente y demostración práctica con EdifiCAD. Consulta próximas fechas con el equipo.",
      visible: true
    },
    {
      id: "modelos-edificad",
      src: "media/modelos-edificad.mp4",
      aspect: "portrait",
      shortCategory: "MODELADO 3D",
      title: "Modelado de edificios en 3D",
      desc: "Recorrido visual por modelos de distintos niveles, desde edificios convencionales hasta una torre de 20 pisos.",
      visible: true
    },
    {
      id: "consulta-obra",
      src: "media/consulta-obra.mp4",
      aspect: "portrait",
      shortCategory: "CONSULTA EN OBRA",
      title: "¿Cuánto acero voy a comprar?",
      desc: "Una consulta de obra y el recorrido desde el modelo estructural hasta los planos y la memoria de cálculo.",
      visible: true
    },
    {
      id: "flujo-planos",
      src: "media/flujo-planos.mp4",
      aspect: "portrait",
      shortCategory: "PLANOS Y MEMORIA",
      title: "Del modelo a los planos de armaduras",
      desc: "Visualización del flujo por niveles y de los planos de armaduras junto con la memoria de cálculo.",
      visible: true
    },
    {
      id: 'control-flechas-losas',
      src: 'media/control-flechas-losas.mp4',
      aspect: 'portrait',
      shortCategory: 'CONTROL DE FLECHAS',
      title: 'Control de flechas en losas planas',
      desc: 'Revisión de la flecha instantánea y diferida en losas reticulares con ábacos y visualización del modelo en EdifiCAD',
      visible: true
    },
    {
      id: 'refuerzo-piso-blando',
      src: 'media/refuerzo-piso-blando.mp4',
      aspect: 'portrait',
      shortCategory: 'RIGIDEZ Y REFUERZO',
      title: 'Piso blando: refuerzo con muros de corte',
      desc: 'El Ing. Reynaldo Zambrana muestra el refuerzo en obra y el recorrido del modelo en EdifiCAD y ETABS.',
      visible: true
    },
    {
      id: '1212',
      src: 'media/1212.mp4',
      aspect: 'landscape',
      shortCategory: 'TUTORIAL COMPLETO · 9 MIN',
      title: 'Diseño completo desde cero: ejes DXF, ETABS, Memoria Word y Planos AutoCAD',
      desc: 'Demostración guiada de extremo a extremo sobre un edificio convencional de 4 niveles.',
      visible: true
    },
    {
      id: '5',
      src: 'media/5.mp4',
      aspect: 'landscape',
      shortCategory: 'DEMO DEL SOFTWARE · 16:9',
      title: 'Recorrido completo: de ejes DXF a ETABS, Memoria y Planos AutoCAD',
      desc: 'Demostración directa dentro de EDIFICAD con vista 3D multipiso y exportación DXF.',
      visible: true
    },
    {
      id: 'video2-nuevo',
      src: 'media/video2-nuevo.mp4',
      aspect: 'portrait',
      shortCategory: 'VIDEO EDIFICAD',
      title: 'Video de EDIFICAD',
      desc: 'Video adicional de EDIFICAD.',
      visible: true
    },
    {
      id: '1',
      src: 'media/1.mp4',
      aspect: 'portrait',
      shortCategory: 'ETABS + PUNZONAMIENTO',
      title: 'Exportación a ETABS, mapa de punzonamiento en losas y láminas completas',
      desc: 'Evaluación gráfica de losas y paquete completo de memoria y planos.',
      visible: true
    },
    {
      id: '2',
      src: 'media/2.mp4',
      aspect: 'portrait',
      shortCategory: 'FLECHA Y ÁBACOS',
      title: 'Control de flecha total en losas planas y prevención de grietas en obra',
      desc: 'Cómo verificar flecha total y ábacos para evitar fisuras en muros de ladrillo.',
      visible: true
    },
    {
      id: '7',
      src: 'media/7.mp4',
      aspect: 'portrait',
      shortCategory: 'VISIÓN SISMORRESISTENTE',
      title: 'Edificios sismorresistentes seguros: hecho en Bolivia para todo el mundo',
      desc: 'Presentación institucional desde obra y gabinete.',
      visible: true
    },
    {
      id: '3',
      src: 'media/3.mp4',
      aspect: 'portrait',
      shortCategory: 'PATRICK PUTNAM & REYNALDO ZAMBRANA',
      title: 'Los creadores de EDIFICAD presentando el programa en la SIB Cochabamba',
      desc: 'Presentación presencial de aplicación práctica.',
      visible: true
    },
    {
      id: '8',
      src: 'media/8.mp4',
      aspect: 'portrait',
      shortCategory: 'VISIÓN EN PIZARRA',
      title: 'Principios sismorresistentes y flujo de diseño desde la pizarra al software',
      desc: 'Versión frente a pizarra de ingeniería.',
      visible: true
    }
  ];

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
      'Acompañamiento directo en instalación, activación y puesta en marcha'
    ],
    deadline: '2026-12-31',
    whatsappMessage:
      'adquirir la promoción navideña de EDIFICAD a $480 USD (precio real $950 USD) válida hasta el 31 de diciembre'
  };

  const loginView = document.querySelector('#login-view');
  const dashboardView = document.querySelector('#dashboard-view');
  const loginForm = document.querySelector('#login-form');
  const keyInput = document.querySelector('#admin-key-input');
  const loginError = document.querySelector('#login-error');
  const sessionUserLabel = document.querySelector('#session-user-label');

  const mainTabs = document.querySelectorAll('[data-main-tab]');
  const panelVideos = document.querySelector('#panel-videos');
  const panelHoliday = document.querySelector('#panel-holiday');
  const panelSuggestions = document.querySelector('#panel-suggestions');
  const tabNewBadge = document.querySelector('#tab-new-badge');
  const tabHolidayState = document.querySelector('#tab-holiday-state');

  // Elementos de videos
  const uploadForm = document.querySelector('#video-upload-form');
  const vidFileInput = document.querySelector('#vid-file');
  const vidFileName = document.querySelector('#vid-file-name');
  const vidUrlInput = document.querySelector('#vid-url');
  const vidTitleInput = document.querySelector('#vid-title');
  const vidDescInput = document.querySelector('#vid-desc');
  const uploadProgress = document.querySelector('#upload-progress');
  const uploadProgressFill = document.querySelector('#upload-progress-fill');
  const uploadProgressText = document.querySelector('#upload-progress-text');
  const videoStatus = document.querySelector('#video-status');
  const publishVideoBtn = document.querySelector('#publish-video-btn');
  const heroCurrentBox = document.querySelector('#hero-current-box');
  const videosOrderList = document.querySelector('#videos-order-list');

  // Elementos de sugerencias
  const inboxError = document.querySelector('#inbox-error');
  const listEl = document.querySelector('#suggestions-list');
  const filterBtns = document.querySelectorAll('.filter-btn');

  let currentFilter = 'all';
  let suggestions = [];
  let videoState = {
    heroVideo: { ...DEFAULT_HERO },
    items: DEFAULT_VIDEOS.map((item) => ({ ...item })),
    holidayPromo: { ...DEFAULT_HOLIDAY_PROMO }
  };

  let selectedPlacement = 'top';
  let selectedCategory = 'DEMO DEL SOFTWARE';
  let selectedAspect = 'landscape';

  const getKey = () => sessionStorage.getItem(SESSION_KEY) || '';
  const setKey = (val) => sessionStorage.setItem(SESSION_KEY, val);
  const clearKey = () => sessionStorage.removeItem(SESSION_KEY);

  const apiRequest = async (url, options = {}) => {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'x-admin-key': getKey(),
        ...(options.headers || {})
      }
    });
    if (response.status === 401) {
      clearKey();
      loginView.hidden = false;
      dashboardView.hidden = true;
      throw new Error('Sesión expirada o clave inválida.');
    }
    return response;
  };

  /* --------------------------------------------------------------------------
     Pestañas principales
     -------------------------------------------------------------------------- */
  mainTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.mainTab;
      mainTabs.forEach((b) => b.classList.toggle('is-active', b === btn));
      panelVideos.hidden = target !== 'videos';
      if (panelHoliday) panelHoliday.hidden = target !== 'holiday';
      panelSuggestions.hidden = target !== 'suggestions';
    });
  });

  /* --------------------------------------------------------------------------
     Selectores intuitivos del formulario de video
     -------------------------------------------------------------------------- */
  document.querySelectorAll('#placement-choices .choice-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#placement-choices .choice-pill').forEach((b) =>
        b.classList.toggle('is-selected', b === btn)
      );
      selectedPlacement = btn.dataset.placement || 'top';
    });
  });

  document.querySelectorAll('#category-choices .chip-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#category-choices .chip-btn').forEach((b) =>
        b.classList.toggle('is-selected', b === btn)
      );
      selectedCategory = btn.dataset.cat || 'DEMO DEL SOFTWARE';
    });
  });

  document.querySelectorAll('#aspect-choices .chip-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#aspect-choices .chip-btn').forEach((b) =>
        b.classList.toggle('is-selected', b === btn)
      );
      selectedAspect = btn.dataset.aspect || 'landscape';
    });
  });

  if (vidFileInput && vidFileName) {
    vidFileInput.addEventListener('change', () => {
      const file = vidFileInput.files?.[0];
      if (!file) {
        vidFileName.textContent = 'Aún no elegiste ningún archivo';
        return;
      }
      const mb = (file.size / (1024 * 1024)).toFixed(1);
      vidFileName.textContent = `${file.name} (${mb} MB)`;
      if (!vidTitleInput.value.trim()) {
        vidTitleInput.value = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
      }
    });
  }

  const setVideoStatus = (msg, isError = false) => {
    videoStatus.textContent = msg;
    videoStatus.className = `status-inline ${isError ? 'is-error' : ''}`;
  };

  const setProgress = (visible, pct = 15, text = 'Subiendo…') => {
    uploadProgress.hidden = !visible;
    uploadProgressFill.style.width = `${pct}%`;
    uploadProgressText.textContent = text;
  };

  const pendingFiles = new WeakMap();
  const pendingKey = 'edificad.video.recibido.v1';
  const preview = document.createElement('video');
  preview.controls = true;
  preview.playsInline = true;
  preview.preload = 'metadata';
  preview.hidden = true;
  preview.width = 260;
  preview.height = 160;
  uploadForm.querySelector('.source-grid').after(preview);
  function clearPreview() {
    if (preview.src) URL.revokeObjectURL(preview.src);
    preview.removeAttribute('src');
    preview.hidden = true;
  }
  vidFileInput.addEventListener('change', () => {
    clearPreview();
    setVideoStatus('');
    publishVideoBtn.textContent = 'Publicar video ahora →';
    const file = vidFileInput.files?.[0];
    if (!file) return;
    try {
      validateFile(file);
      if (vidUrlInput.value.trim()) throw new Error('Elige una sola fuente. Borra el enlace para subir el archivo.');
      preview.src = URL.createObjectURL(file);
      preview.hidden = false;
    } catch (error) {
      setVideoStatus(error.message, true);
    }
  });
  let publishing = false;
  window.addEventListener('beforeunload', event => {
    if (!publishing) return;
    event.preventDefault();
    event.returnValue = true;
  });
  window.addEventListener('offline', () => setVideoStatus(publishing ?
    'Sin conexión. Mantén la pestaña abierta mientras se confirma el envío.' :
    'Sin conexión. Revisa internet antes de publicar.', true));
  window.addEventListener('online', () => {
    if (!publishing && videoStatus.textContent.startsWith('Sin conexión')) setVideoStatus('Conexión recuperada.');
  });
  function restoreReceived() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(pendingKey));
      if (!saved || vidUrlInput.value || vidFileInput.files.length) return;
      if (videoState.items.some(v => v.src === saved.url)) {
        sessionStorage.removeItem(pendingKey);
        setVideoStatus('Este video ya figura en el catálogo.');
        return;
      }
      vidUrlInput.value = saved.url;
      vidTitleInput.value = saved.title;
      vidDescInput.value = saved.desc;
      for (const [name, value] of Object.entries({placement:saved.placement,cat:saved.category,aspect:saved.aspect})) {
        Array.from(uploadForm.querySelectorAll('button[data-' + name + ']')).find(b => b.dataset[name] === value)?.click();
      }
      setVideoStatus('Archivo recuperado. Revisa el título y la ubicación antes de publicar. No necesitas volver a subirlo.');
      publishVideoBtn.textContent = 'Continuar publicación';
    } catch { /* El almacenamiento de la pestaña puede estar deshabilitado. */ }
  }
  const mb = bytes => (bytes / 1048576).toFixed(1);
  const validateFile = file => {
    if (!file.size) throw new Error('El archivo está vacío. Elige otro video.');
    if (file.size > 120 * 1048576) throw new Error('El video pesa ' + mb(file.size) + ' MB. El máximo es 120 MB. Comprime el video o pega un enlace.');
    const types = { mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm' };
    const type = types[file.name.split('.').pop().toLowerCase()];
    if (!type || !Object.values(types).includes(type)) throw new Error('Elige un video MP4, MOV o WebM.');
    return type;
  };

  const uploadVideoFile = async file => {
    const type = validateFile(file);
    const name = file.name.replace(/[^a-zA-Z0-9._-]/g, '-').slice(-120);
    const controller = new AbortController();
    const { signal } = controller;
    let timer, loaded = -1;
    const resetTimer = () => {
      clearTimeout(timer);
      timer = setTimeout(() => controller.abort(), 90000);
    };
    const progress = event => {
      if (signal.aborted || event.loaded <= loaded) return;
      resetTimer();
      loaded = event.loaded;
      const pct = Math.min(100, Math.floor(100 * loaded / file.size));
      setProgress(true, pct, pct === 100 ? 'Transferencia completa. Confirmando archivo…' :
        pct + '% · ' + mb(loaded) + ' de ' + mb(file.size) + ' MB');
    };
    setProgress(true, 0, 'Preparando la subida…');
    setVideoStatus('Mantén esta pestaña abierta y la pantalla encendida hasta ver la confirmación.');
    resetTimer();
    const transfer = async () => {
      const res = await apiRequest('/api/upload', { signal, cache: 'no-store' });
      const info = await res.json();
      if (!res.ok) throw new Error(info.error);
      if (info.mode === 'local') {
        return new Promise((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          xhr.open('POST', '/api/upload?filename=' + encodeURIComponent(name));
          xhr.setRequestHeader('x-admin-key', getKey());
          xhr.setRequestHeader('Content-Type', type);
          xhr.responseType = 'json';
          xhr.upload.onprogress = progress;
          xhr.onerror = () => reject(new Error('Se perdió la conexión.'));
          xhr.onload = () => xhr.status === 201 && xhr.response?.url ? resolve(xhr.response.url) :
            reject(new Error(xhr.response?.error || 'El servidor rechazó el video.'));
          signal.addEventListener('abort', () => xhr.abort(), { once: true });
          xhr.send(file);
        });
      }
      if (info.mode !== 'blob') throw new Error('Actualiza el panel antes de continuar.');
      const { upload } = await import('./blob-client.js');
      if (signal.aborted) return;
      const blob = await upload('edificad/videos/' + crypto.randomUUID() + '-' + Date.now() + '-' + name, file, {
        access: 'private', handleUploadUrl: '/api/upload', contentType: type,
        headers: { 'x-admin-key': getKey() }, abortSignal: signal, onUploadProgress: progress
      });
      return '/api/media?name=' + encodeURIComponent(blob.pathname);
    };
    try {
      return await Promise.race([transfer(), new Promise((_, reject) =>
        signal.addEventListener('abort', () => reject(new Error('90 segundos sin avance. Revisa la conexión.')), { once: true }))]);
    } finally {
      clearTimeout(timer);
      controller.abort();
    }
  };

  const saveVideosConfig = async (draft = videoState) => {
    const response = await apiRequest('/api/videos', {
      method: 'PUT',
      signal: AbortSignal.timeout(30000), body: JSON.stringify(draft)
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'No se pudo guardar el orden.');
    }
    videoState = {
      heroVideo: data.heroVideo || { ...DEFAULT_HERO },
      items: Array.isArray(data.items) ? data.items : DEFAULT_VIDEOS,
      holidayPromo: data.holidayPromo || videoState.holidayPromo || { ...DEFAULT_HOLIDAY_PROMO }
    };
    renderVideosManager();
    renderHolidayForm();
    setVideoStatus('Cambios guardados en la página.');
  };

  const loadVideosConfig = async () => {
    try {
      const response = await fetch('/api/videos', { cache: 'no-store' });
      const data = await response.json();
      const loadedPromo =
        data?.holidayPromo && typeof data.holidayPromo === 'object'
          ? { ...DEFAULT_HOLIDAY_PROMO, ...data.holidayPromo }
          : { ...DEFAULT_HOLIDAY_PROMO };

      if (data && Array.isArray(data.items) && data.items.length) {
        videoState = {
          heroVideo: data.heroVideo || { ...DEFAULT_HERO },
          items: data.items,
          holidayPromo: loadedPromo
        };
      } else {
        videoState = {
          heroVideo: { ...DEFAULT_HERO },
          items: DEFAULT_VIDEOS.map((item) => ({ ...item })),
          holidayPromo: loadedPromo
        };
      }
      renderVideosManager();
      renderHolidayForm();
    } catch {
      renderVideosManager();
      renderHolidayForm();
    }
  };

  /* --------------------------------------------------------------------------
     Gestión de Navidad y Promos de Fin de Año
     -------------------------------------------------------------------------- */
  const holidayForm = document.querySelector('#holiday-form');
  const holEnabled = document.querySelector('#hol-enabled');
  const holSnow = document.querySelector('#hol-snow');
  const holRegularPrice = document.querySelector('#hol-regular-price');
  const holPromoPrice = document.querySelector('#hol-promo-price');
  const holSavingsLabel = document.querySelector('#hol-savings-label');
  const holTopBadge = document.querySelector('#hol-top-badge');
  const holTopMsg = document.querySelector('#hol-top-msg');
  const holDeadline = document.querySelector('#hol-deadline');
  const holBadge = document.querySelector('#hol-badge');
  const holWaMsg = document.querySelector('#hol-wa-msg');
  const holTitle = document.querySelector('#hol-title');
  const holDesc = document.querySelector('#hol-desc');
  const holBenefits = document.querySelector('#hol-benefits');
  const saveHolidayBtn = document.querySelector('#save-holiday-btn');
  const holidayStatus = document.querySelector('#holiday-status');

  const setHolidayStatus = (msg, isError = false) => {
    if (!holidayStatus) return;
    holidayStatus.textContent = msg;
    holidayStatus.className = `status-inline ${isError ? 'is-error' : ''}`;
  };

  const syncHolidayBadge = (enabled) => {
    if (!tabHolidayState) return;
    tabHolidayState.textContent = enabled ? 'ACTIVO' : 'APAGADO';
  };

  const fillHolidayInputs = (promo) => {
    if (!holidayForm) return;
    const p = { ...DEFAULT_HOLIDAY_PROMO, ...(promo || {}) };
    holEnabled.checked = p.enabled !== false;
    holSnow.checked = p.snowEnabled !== false;
    if (holRegularPrice) holRegularPrice.value = p.regularPrice ?? '$950 USD';
    if (holPromoPrice) holPromoPrice.value = p.promoPrice ?? '$480 USD';
    if (holSavingsLabel) holSavingsLabel.value = p.savingsLabel ?? '';
    holTopBadge.value = p.topBadge || '';
    holTopMsg.value = p.topMessage || '';
    holDeadline.value = p.deadline || '2026-12-31';
    holBadge.value = p.badge || '';
    holWaMsg.value = p.whatsappMessage || '';
    holTitle.value = p.title || '';
    holDesc.value = p.description || '';
    holBenefits.value = Array.isArray(p.benefits) ? p.benefits.join('\n') : '';
    syncHolidayBadge(holEnabled.checked);
  };

  function renderHolidayForm() {
    fillHolidayInputs(videoState.holidayPromo);
  }

  document.querySelector('#tpl-christmas-btn')?.addEventListener('click', () => {
    fillHolidayInputs({
      ...DEFAULT_HOLIDAY_PROMO,
      enabled: true,
      snowEnabled: true
    });
    setHolidayStatus('Plantilla de Feliz Navidad cargada. Pulsa "Guardar Navidad y Promo ahora" para publicarla.');
  });

  document.querySelector('#tpl-newyear-btn')?.addEventListener('click', () => {
    fillHolidayInputs({
      enabled: true,
      snowEnabled: true,
      autoExpire: true,
      regularPrice: '$950 USD',
      promoPrice: '$480 USD',
      savingsLabel: '🔥 ÚLTIMOS DÍAS · AHORRAS $470 USD HASTA EL 31 DE DICIEMBRE',
      topBadge: '🥂 ÚLTIMOS DÍAS · HASTA EL 31 DE DICIEMBRE',
      topMessage:
        '¡Feliz Año Nuevo 2027 te desea EDIFICAD! Últimos días para llevar tu licencia a $480 USD (Precio real $950 USD) hasta el 31 de diciembre.',
      badge: '🎁 ÚLTIMOS DÍAS · OFERTA DE FIN DE AÑO',
      title: 'Empieza el 2027 con EDIFICAD a solo $480 USD antes de que cierre el año.',
      description:
        'Aprovecha los últimos días hasta el 31 de diciembre para activar tu licencia oficial de EDIFICAD por $480 USD en vez de su precio real de $950 USD.',
      benefits: DEFAULT_HOLIDAY_PROMO.benefits,
      deadline: '2026-12-31',
      whatsappMessage:
        'adquirir la oferta de últimos días de Fin de Año de EDIFICAD a $480 USD (precio real $950 USD) antes del 31 de diciembre'
    });
    setHolidayStatus('Plantilla de Fin de Año cargada. Pulsa "Guardar Navidad y Promo ahora" para publicarla.');
  });

  holidayForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    setHolidayStatus('');
    saveHolidayBtn.disabled = true;

    const draftPromo = {
      enabled: holEnabled.checked,
      snowEnabled: holSnow.checked,
      autoExpire: true,
      regularPrice: holRegularPrice ? holRegularPrice.value.trim() : '$950 USD',
      promoPrice: holPromoPrice ? holPromoPrice.value.trim() : '$480 USD',
      savingsLabel: holSavingsLabel ? holSavingsLabel.value.trim() : '',
      topBadge: holTopBadge.value.trim(),
      topMessage: holTopMsg.value.trim(),
      deadline: holDeadline.value || '2026-12-31',
      badge: holBadge.value.trim(),
      whatsappMessage: holWaMsg.value.trim(),
      title: holTitle.value.trim(),
      description: holDesc.value.trim(),
      benefits: holBenefits.value
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .slice(0, 5)
    };

    try {
      const response = await apiRequest('/api/videos', {
        method: 'PUT',
        signal: AbortSignal.timeout(30000),
        body: JSON.stringify({ holidayPromo: draftPromo })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'No se pudo guardar la configuración navideña.');
      }
      videoState.holidayPromo = data.holidayPromo || draftPromo;
      renderHolidayForm();
      setHolidayStatus(
        videoState.holidayPromo.enabled
          ? '¡Listo! El saludo navideño y la promoción ya están activos en la página.'
          : 'Modo Navidad apagado. La página pública ya se muestra sin adornos ni promoción.'
      );
    } catch (error) {
      setHolidayStatus(error.message || 'Error al guardar la promoción.', true);
    } finally {
      saveHolidayBtn.disabled = false;
    }
  });

  const renderVideosManager = () => {
    heroCurrentBox.replaceChildren();
    const heroInfo = document.createElement('div');
    const heroKicker = document.createElement('small');
    heroKicker.textContent = 'VIDEO ACTUAL EN PORTADA (ARRIBA)';
    const heroStrong = document.createElement('strong');
    heroStrong.textContent = `${videoState.heroVideo?.title || 'Video inicial'} — ${videoState.heroVideo?.src || 'media/6.mp4'}`;
    heroInfo.append(heroKicker, heroStrong);
    heroCurrentBox.append(heroInfo);

    videosOrderList.replaceChildren();
    videoState.items.forEach((item, index) => {
      const row = document.createElement('article');
      row.className = `video-order-item ${item.visible === false ? 'is-hidden' : ''}`;

      const num = document.createElement('span');
      num.className = 'order-num';
      num.textContent = String(index + 1).padStart(2, '0');

      const main = document.createElement('div');
      main.className = 'video-order-main';

      const info = document.createElement('div');
      info.className = 'video-order-info';
      const title = document.createElement('strong');
      title.textContent = item.title;
      const meta = document.createElement('small');
      meta.textContent = `${item.shortCategory || 'VIDEO'} · ${item.aspect === 'landscape' ? 'Horizontal' : 'Vertical'}${item.visible === false ? ' · OCULTO' : ''}`;
      info.append(title, meta);

      const actions = document.createElement('div');
      actions.className = 'video-order-actions';

      if (index > 0) {
        const topBtn = document.createElement('button');
        topBtn.type = 'button';
        topBtn.className = 'btn-ghost';
        topBtn.textContent = '⭐ Poner #01';
        topBtn.addEventListener('click', () => moveVideo(index, 0));
        actions.append(topBtn);

        const upBtn = document.createElement('button');
        upBtn.type = 'button';
        upBtn.className = 'btn-ghost';
        upBtn.textContent = '⬆';
        upBtn.title = 'Subir';
        upBtn.addEventListener('click', () => moveVideo(index, index - 1));
        actions.append(upBtn);
      }

      if (index < videoState.items.length - 1) {
        const downBtn = document.createElement('button');
        downBtn.type = 'button';
        downBtn.className = 'btn-ghost';
        downBtn.textContent = '⬇';
        downBtn.title = 'Bajar';
        downBtn.addEventListener('click', () => moveVideo(index, index + 1));
        actions.append(downBtn);
      }

      const heroBtn = document.createElement('button');
      heroBtn.type = 'button';
      heroBtn.className = 'btn-ghost';
      heroBtn.textContent = '🎬 Poner en portada';
      heroBtn.addEventListener('click', async () => {
        videoState.heroVideo = {
          src: item.src,
          title: item.title,
          subtitle: item.shortCategory || 'Presentación de EDIFICAD'
        };
        await saveVideosConfig();
      });
      actions.append(heroBtn);

      const visBtn = document.createElement('button');
      visBtn.type = 'button';
      visBtn.className = 'btn-ghost';
      visBtn.textContent = item.visible === false ? 'Mostrar' : 'Ocultar';
      visBtn.addEventListener('click', async () => {
        item.visible = item.visible === false;
        await saveVideosConfig();
      });
      actions.append(visBtn);

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn-danger';
      delBtn.textContent = 'Quitar';
      delBtn.addEventListener('click', async () => {
        if (!window.confirm(`¿Quitar "${item.title}" de la lista?`)) return;
        videoState.items.splice(index, 1);
        await saveVideosConfig();
      });
      actions.append(delBtn);

      main.append(info, actions);
      row.append(num, main);
      videosOrderList.append(row);
    });
  };

  const moveVideo = async (fromIndex, toIndex) => {
    const [moved] = videoState.items.splice(fromIndex, 1);
    videoState.items.splice(toIndex, 0, moved);
    await saveVideosConfig();
  };

  uploadForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    setVideoStatus('');
    const file = vidFileInput.files?.[0];
    const urlInput = vidUrlInput.value.trim();

    if (!file && !urlInput) {
      setVideoStatus('Elige un archivo de video o pega un enlace.', true);
      return;
    }

    if (publishVideoBtn.disabled || publishing) return;
    if (file && urlInput) return setVideoStatus('Selecciona solo un archivo o un enlace. Borra el otro antes de publicar.', true);
    if (!navigator.onLine) return setVideoStatus('Sin conexión. Revisa internet antes de publicar.', true);
    publishing = true;
    const controls = [...uploadForm.elements, ...videosOrderList.querySelectorAll('button')].filter(el => !el.disabled);
    controls.forEach(el => el.disabled = true);
    const original = 'Publicar video ahora →';
    publishVideoBtn.textContent = 'Procesando…';
    try {
      if (file && !pendingFiles.has(file)) {
        const url = await uploadVideoFile(file);
        if (!url) throw new Error('No se recibió confirmación del servidor.');
        pendingFiles.set(file, url);
        try {
          sessionStorage.setItem(pendingKey, JSON.stringify({url, title:vidTitleInput.value.trim() || file.name,
            desc:vidDescInput.value, placement:selectedPlacement, category:selectedCategory, aspect:selectedAspect}));
        } catch { /* El reintento sigue disponible en memoria. */ }
      }
      const src = file ? pendingFiles.get(file) : urlInput;
      setProgress(true, 100, 'Guardando en la página…');
      const latest = await apiRequest('/api/videos', { cache: 'no-store', signal: AbortSignal.timeout(20000) });
      if (!latest.ok) throw new Error('No se pudo consultar el catálogo.');
      const current = await latest.json();
      const draft = { heroVideo: current.heroVideo || videoState.heroVideo,
        items: [...(current.items ?? videoState.items)].filter(item => item.src !== src) };
      if (draft.items.length >= 40) throw new Error('El catálogo está lleno. Quita un video antes de publicar.');

      const autoTitle =
        vidTitleInput.value.trim() ||
        (file ? file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim() : '') ||
        `${selectedCategory} · EDIFICAD`;

      const newVideo = {
        id: `vid-${Date.now()}`,
        src,
        aspect: selectedAspect,
        shortCategory: selectedCategory,
        format: selectedAspect === 'landscape' ? 'PANTALLA SOFTWARE · 16:9' : 'VIDEO VERTICAL · 9:16',
        title: autoTitle,
        desc: vidDescInput.value.trim() || 'Demostración práctica publicada desde el panel del equipo.',
        points: [selectedCategory, selectedAspect === 'landscape' ? 'Pantalla 16:9' : 'Formato 9:16'],
        visible: true
      };

      if (selectedPlacement === 'hero') {
        draft.heroVideo = {
          src,
          title: autoTitle,
          subtitle: selectedCategory
        };
        draft.items.unshift(newVideo);
      } else if (selectedPlacement === 'top') {
        draft.items.unshift(newVideo);
      } else {
        draft.items.push(newVideo);
      }

      await saveVideosConfig(draft);
      if (file) pendingFiles.delete(file);
      setVideoStatus('Publicado correctamente · ' + autoTitle);
      publishVideoBtn.textContent = original;
      try { sessionStorage.removeItem(pendingKey); } catch {}
      clearPreview();
      uploadForm.reset();
      vidFileName.textContent = 'Aún no elegiste ningún archivo';
      setProgress(false);
    } catch (error) {
      setProgress(false);
      const saved = file && pendingFiles.has(file);
      const reason = error.name === 'TimeoutError' ? 'El servidor tardó demasiado en responder.' :
        error.name === 'TypeError' ? 'Revisa tu conexión a internet.' : error.message;
      setVideoStatus((saved ? 'Archivo recibido. No se confirmó la publicación. Reintenta aquí sin volver a subirlo. ' :
        'Publicación sin confirmar. ') + reason, true);
      publishVideoBtn.textContent = saved ? 'Reintentar publicación' : 'Volver a intentar';
    } finally {
      publishing = false;
      controls.forEach(el => el.disabled = false);
    }
  });

  /* --------------------------------------------------------------------------
     Buzón de sugerencias
     -------------------------------------------------------------------------- */
  const formatDate = (iso) => {
    try {
      return new Intl.DateTimeFormat('es-BO', {
        dateStyle: 'medium',
        timeStyle: 'short'
      }).format(new Date(iso));
    } catch {
      return iso || '';
    }
  };

  const STATUS_LABELS = {
    new: 'NUEVA',
    read: 'LEÍDA',
    archived: 'ARCHIVADA'
  };

  const updateCounts = (counts = {}) => {
    const newCount = counts.new ?? 0;
    document.querySelector('#count-total').textContent = String(counts.total ?? suggestions.length);
    document.querySelector('#count-new').textContent = String(newCount);
    document.querySelector('#count-read').textContent = String(counts.read ?? 0);
    document.querySelector('#count-archived').textContent = String(counts.archived ?? 0);
    tabNewBadge.textContent = String(newCount);
    tabNewBadge.hidden = newCount === 0;
  };

  const renderSuggestions = () => {
    listEl.replaceChildren();
    const visible =
      currentFilter === 'all'
        ? suggestions
        : suggestions.filter((item) => item.status === currentFilter);

    if (!visible.length) {
      const empty = document.createElement('div');
      empty.className = 'card empty-state';
      empty.textContent = 'No hay sugerencias en esta vista.';
      listEl.append(empty);
      return;
    }

    visible.forEach((item) => {
      const card = document.createElement('article');
      card.className = `sug-item ${item.status === 'new' ? 'is-new' : ''}`;

      const top = document.createElement('div');
      top.className = 'sug-top';

      const badges = document.createElement('div');
      badges.className = 'sug-badges';

      const statusBadge = document.createElement('span');
      statusBadge.className = `badge status-${item.status || 'new'}`;
      statusBadge.textContent = STATUS_LABELS[item.status] || 'NUEVA';

      const catBadge = document.createElement('span');
      catBadge.className = 'badge';
      catBadge.textContent = item.category || 'General';

      badges.append(statusBadge, catBadge);

      const dateSpan = document.createElement('span');
      dateSpan.className = 'sug-date';
      dateSpan.textContent = formatDate(item.createdAt);

      top.append(badges, dateSpan);

      const body = document.createElement('p');
      body.className = 'sug-body';
      body.textContent = item.message;

      const meta = document.createElement('div');
      meta.className = 'sug-meta';

      const nameEl = document.createElement('span');
      nameEl.textContent = `Usuario: ${item.name || 'Anónimo'}`;
      const roleEl = document.createElement('span');
      roleEl.textContent = `Perfil: ${item.role || 'No especificado'}`;
      meta.append(nameEl, roleEl);

      if (item.contact) {
        const contactEl = document.createElement('span');
        contactEl.textContent = `Contacto: ${item.contact}`;
        meta.append(contactEl);
      }

      const actions = document.createElement('div');
      actions.className = 'sug-actions';

      if (item.status !== 'read') {
        const readBtn = document.createElement('button');
        readBtn.type = 'button';
        readBtn.className = 'btn-ghost';
        readBtn.textContent = 'Marcar como leída';
        readBtn.addEventListener('click', () => updateStatus(item.id, 'read'));
        actions.append(readBtn);
      }

      if (item.status !== 'archived') {
        const archBtn = document.createElement('button');
        archBtn.type = 'button';
        archBtn.className = 'btn-ghost';
        archBtn.textContent = 'Archivar';
        archBtn.addEventListener('click', () => updateStatus(item.id, 'archived'));
        actions.append(archBtn);
      }

      if (item.status !== 'new') {
        const newBtn = document.createElement('button');
        newBtn.type = 'button';
        newBtn.className = 'btn-ghost';
        newBtn.textContent = 'Marcar como nueva';
        newBtn.addEventListener('click', () => updateStatus(item.id, 'new'));
        actions.append(newBtn);
      }

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn-danger';
      delBtn.textContent = 'Eliminar';
      delBtn.addEventListener('click', () => deleteSuggestion(item.id));
      actions.append(delBtn);

      card.append(top, body, meta, actions);
      listEl.append(card);
    });
  };

  const loadInbox = async () => {
    inboxError.textContent = '';
    try {
      const response = await apiRequest('/api/suggestions', { method: 'GET' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudieron cargar las sugerencias.');
      suggestions = data.suggestions || [];
      updateCounts(data.counts);
      renderSuggestions();
    } catch (error) {
      inboxError.textContent = error.message;
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const response = await apiRequest('/api/suggestions', {
        method: 'PATCH',
        body: JSON.stringify({ id, status })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Error al actualizar.');
      suggestions = suggestions.map((item) => (item.id === id ? data.suggestion : item));
      updateCounts(data.counts);
      renderSuggestions();
    } catch (error) {
      inboxError.textContent = error.message;
    }
  };

  const deleteSuggestion = async (id) => {
    if (!window.confirm('¿Eliminar permanentemente esta sugerencia?')) return;
    try {
      const response = await apiRequest('/api/suggestions', {
        method: 'DELETE',
        body: JSON.stringify({ id })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Error al eliminar.');
      suggestions = suggestions.filter((item) => item.id !== id);
      updateCounts(data.counts);
      renderSuggestions();
    } catch (error) {
      inboxError.textContent = error.message;
    }
  };

  const openDashboard = async (userLabel) => {
    if (userLabel) {
      sessionUserLabel.textContent = `SESIÓN ACTIVA · ${userLabel.toUpperCase()}`;
    }
    loginView.hidden = true;
    dashboardView.hidden = false;
    await Promise.all([loadVideosConfig(), loadInbox()]);
    restoreReceived();
  };

  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    loginError.textContent = '';
    const key = keyInput.value.trim();
    if (!key) return;

    try {
      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'x-admin-key': key }
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || 'Clave incorrecta.');
      }
      setKey(key);
      keyInput.value = '';
      await openDashboard(data.user || 'Equipo');
    } catch (error) {
      loginError.textContent = error.message;
    }
  });

  document.querySelector('#refresh-btn')?.addEventListener('click', () => {
    loadVideosConfig();
    loadInbox();
  });

  document.querySelector('#logout-btn')?.addEventListener('click', () => {
    clearKey();
    sessionStorage.removeItem(pendingKey);
    clearPreview();
    uploadForm.reset();
    suggestions = [];
    dashboardView.hidden = true;
    loginView.hidden = false;
    keyInput.focus();
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      currentFilter = btn.dataset.filter || 'all';
      renderSuggestions();
    });
  });

  if (getKey()) {
    fetch('/api/auth', { method: 'POST', headers: { 'x-admin-key': getKey() } })
      .then(async (res) => {
        if (!res.ok) return clearKey();
        const data = await res.json().catch(() => ({}));
        return openDashboard(data.user || 'Equipo');
      })
      .catch(() => clearKey());
  }
})();

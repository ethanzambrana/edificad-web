(() => {
  'use strict';

  const SESSION_KEY = 'edificad_admin_key';
  const loginView = document.querySelector('#login-view');
  const inboxView = document.querySelector('#inbox-view');
  const loginForm = document.querySelector('#login-form');
  const keyInput = document.querySelector('#admin-key-input');
  const loginError = document.querySelector('#login-error');
  const inboxError = document.querySelector('#inbox-error');
  const listEl = document.querySelector('#suggestions-list');
  const filterBtns = document.querySelectorAll('.filter-btn');

  let currentFilter = 'all';
  let suggestions = [];

  const getKey = () => sessionStorage.getItem(SESSION_KEY) || '';
  const setKey = (val) => sessionStorage.setItem(SESSION_KEY, val);
  const clearKey = () => sessionStorage.removeItem(SESSION_KEY);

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
    document.querySelector('#count-total').textContent = String(counts.total ?? suggestions.length);
    document.querySelector('#count-new').textContent = String(counts.new ?? 0);
    document.querySelector('#count-read').textContent = String(counts.read ?? 0);
    document.querySelector('#count-archived').textContent = String(counts.archived ?? 0);
  };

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
      inboxView.hidden = true;
      throw new Error('Sesión expirada o clave inválida.');
    }
    return response;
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

  const openDashboard = async () => {
    loginView.hidden = true;
    inboxView.hidden = false;
    await loadInbox();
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
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || 'Clave incorrecta.');
      }
      setKey(key);
      keyInput.value = '';
      await openDashboard();
    } catch (error) {
      loginError.textContent = error.message;
    }
  });

  document.querySelector('#refresh-btn')?.addEventListener('click', loadInbox);
  document.querySelector('#logout-btn')?.addEventListener('click', () => {
    clearKey();
    suggestions = [];
    inboxView.hidden = true;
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
      .then((res) => (res.ok ? openDashboard() : clearKey()))
      .catch(() => clearKey());
  }
})();

/* Personalizza Scarpe - app logic */
(function () {
  'use strict';

  // ---------- State ----------
  const PARTS = [
    { id: 'suola', label: 'Suola' },
    { id: 'tomaia', label: 'Tomaia' },
    { id: 'puntale', label: 'Puntale' },
    { id: 'tallone', label: 'Tallone' },
    { id: 'linguetta', label: 'Linguetta' },
    { id: 'lacci', label: 'Lacci' },
    { id: 'pannello', label: 'Pannello' },
    { id: 'logo', label: 'Logo' }
  ];

  const SWATCHES = ['#e63946','#1d3557','#457b9d','#a8dadc','#f1faee','#ffb703','#fb8500','#8ecae6','#2a9d8f','#264653','#ffffff','#000000','#9b5de5','#f15bb5','#00bbf9','#00f5d4'];

  const state = {
    selectedPart: 'tomaia',
    colors: {
      suola: '#ffffff',
      tomaia: '#e63946',
      puntale: '#f1faee',
      tallone: '#1d3557',
      linguetta: '#a8dadc',
      lacci: '#222222',
      pannello: '#457b9d',
      logo: '#ffffff'
    },
    text: 'Nike',
    textColor: '#ffffff',
    textSize: 22,
    pattern: 'none',
    currentUser: null
  };

  // ---------- Helpers ----------
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  function storageGet(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
  }
  function storageSet(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* ignore */ }
  }

  // ---------- Navigation ----------
  function showView(name) {
    $$('.view').forEach(v => v.classList.remove('active'));
    $('#view' + name.charAt(0).toUpperCase() + name.slice(1)).classList.add('active');
    $$('.navbtn').forEach(b => b.classList.remove('active'));
    const map = { designer: 'btnHome', projects: 'btnProjects', account: 'btnAccount' };
    $('#' + map[name]).classList.add('active');
    if (name === 'projects') renderProjects();
    if (name === 'account') renderAccount();
  }

  // ---------- Shoe coloring ----------
  function applyColor(part, color) {
    state.colors[part] = color;
    const g = document.querySelector('[data-part="' + part + '"]');
    if (!g) return;
    g.querySelectorAll('path, rect, circle, ellipse, polygon').forEach(el => {
      el.setAttribute('fill', color);
    });
    if (part === 'logo') {
      const t = $('#shoeText');
      if (t) t.setAttribute('fill', color);
    }
  }

  function applyText() {
    const t = $('#shoeText');
    if (!t) return;
    t.textContent = state.text || '';
    t.setAttribute('fill', state.textColor);
    t.setAttribute('font-size', state.textSize);
  }

  function applyPattern() {
    const old = $('#patternGroup');
    if (old) old.remove();
    if (state.pattern === 'none') return;
    const svg = $('#shoeSvg');
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('id', 'patternGroup');
    g.setAttribute('opacity', '0.35');
    const clip = document.createElementNS('http://www.w3.org/2000/svg', 'clipPath');
    clip.setAttribute('id', 'upperClip');
    const up = document.querySelector('[data-part="tomaia"] path');
    if (up) {
      const c = up.cloneNode(true);
      clip.appendChild(c);
      svg.appendChild(clip);
      g.setAttribute('clip-path', 'url(#upperClip)');
    }
    const ns = 'http://www.w3.org/2000/svg';
    if (state.pattern === 'dots') {
      for (let x = 120; x < 500; x += 22) {
        for (let y = 110; y < 240; y += 22) {
          const c = document.createElementNS(ns, 'circle');
          c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 3);
          c.setAttribute('fill', '#000');
          g.appendChild(c);
        }
      }
    } else if (state.pattern === 'stripes') {
      for (let x = 120; x < 500; x += 18) {
        const l = document.createElementNS(ns, 'line');
        l.setAttribute('x1', x); l.setAttribute('y1', 100);
        l.setAttribute('x2', x + 30); l.setAttribute('y2', 260);
        l.setAttribute('stroke', '#000'); l.setAttribute('stroke-width', '4');
        g.appendChild(l);
      }
    } else if (state.pattern === 'zigzag') {
      const p = document.createElementNS(ns, 'polyline');
      let pts = '';
      for (let x = 120; x < 500; x += 20) {
        pts += x + ',' + (130 + (x % 40 === 0 ? 0 : 20)) + ' ';
      }
      p.setAttribute('points', pts);
      p.setAttribute('fill', 'none');
      p.setAttribute('stroke', '#000');
      p.setAttribute('stroke-width', '3');
      g.appendChild(p);
    }
    svg.appendChild(g);
  }

  function resetDesign() {
    state.colors = {
      suola: '#ffffff', tomaia: '#e63946', puntale: '#f1faee',
      tallone: '#1d3557', linguetta: '#a8dadc', lacci: '#222222',
      pannello: '#457b9d', logo: '#ffffff'
    };
    state.text = 'Nike';
    state.textColor = '#ffffff';
    state.textSize = 22;
    state.pattern = 'none';
    $('#textInput').value = state.text;
    $('#textColor').value = state.textColor;
    $('#textSize').value = state.textSize;
    $('#patternSelect').value = 'none';
    $('#projectName').value = '';
    Object.keys(state.colors).forEach(p => applyColor(p, state.colors[p]));
    applyText();
    applyPattern();
    $('#colorPicker').value = state.colors[state.selectedPart];
  }

  // ---------- Part buttons ----------
  function renderPartButtons() {
    const container = $('#partButtons');
    container.innerHTML = '';
    PARTS.forEach(p => {
      const btn = document.createElement('button');
      btn.className = 'part-btn' + (p.id === state.selectedPart ? ' active' : '');
      btn.textContent = p.label;
      btn.dataset.part = p.id;
      btn.addEventListener('click', () => {
        state.selectedPart = p.id;
        renderPartButtons();
        $('#colorPicker').value = state.colors[p.id];
      });
      container.appendChild(btn);
    });
  }

  function renderSwatches() {
    const c = $('#swatches');
    c.innerHTML = '';
    SWATCHES.forEach(col => {
      const s = document.createElement('div');
      s.className = 'swatch';
      s.style.background = col;
      s.addEventListener('click', () => {
        $('#colorPicker').value = col;
        applyColor(state.selectedPart, col);
      });
      c.appendChild(s);
    });
  }

  // ---------- Projects ----------
  function getProjects() {
    const key = state.currentUser ? 'projects_' + state.currentUser : 'projects_guest';
    return storageGet(key) || [];
  }
  function setProjects(list) {
    const key = state.currentUser ? 'projects_' + state.currentUser : 'projects_guest';
    storageSet(key, list);
  }

  function saveProject() {
    const name = ($('#projectName').value || '').trim() || ('Progetto ' + new Date().toLocaleDateString('it-IT'));
    const projects = getProjects();
    const proj = {
      id: Date.now(),
      name: name,
      date: new Date().toLocaleString('it-IT'),
      colors: JSON.parse(JSON.stringify(state.colors)),
      text: state.text,
      textColor: state.textColor,
      textSize: state.textSize,
      pattern: state.pattern
    };
    projects.unshift(proj);
    setProjects(projects);
    alert('Progetto "' + name + '" salvato!');
  }

  function loadProject(proj) {
    state.colors = JSON.parse(JSON.stringify(proj.colors));
    state.text = proj.text;
    state.textColor = proj.textColor;
    state.textSize = proj.textSize;
    state.pattern = proj.pattern;
    $('#textInput').value = state.text;
    $('#textColor').value = state.textColor;
    $('#textSize').value = state.textSize;
    $('#patternSelect').value = state.pattern;
    $('#projectName').value = proj.name;
    Object.keys(state.colors).forEach(p => applyColor(p, state.colors[p]));
    applyText();
    applyPattern();
    $('#colorPicker').value = state.colors[state.selectedPart];
    showView('designer');
  }

  function deleteProject(id) {
    if (!confirm('Eliminare questo progetto?')) return;
    const projects = getProjects().filter(p => p.id !== id);
    setProjects(projects);
    renderProjects();
  }

  function renderProjects() {
    const list = $('#projectsList');
    const empty = $('#noProjects');
    const projects = getProjects();
    list.innerHTML = '';
    if (projects.length === 0) { empty.style.display = 'block'; return; }
    empty.style.display = 'none';
    projects.forEach(proj => {
      const card = document.createElement('div');
      card.className = 'project-card';
      const sw = Object.values(proj.colors).map(c => '<span style="display:inline-block;width:14px;height:14px;border-radius:3px;background:'+c+';margin-right:3px;border:1px solid #333;"></span>').join('');
      card.innerHTML =
        '<h3>' + escapeHtml(proj.name) + '</h3>' +
        '<div class="meta">' + proj.date + '</div>' +
        '<div style="margin-bottom:10px;">' + sw + '</div>' +
        '<div class="actions">' +
          '<button class="btn primary small" data-load="' + proj.id + '">Carica</button>' +
          '<button class="btn danger small" data-del="' + proj.id + '">Elimina</button>' +
        '</div>';
      list.appendChild(card);
    });
    list.querySelectorAll('[data-load]').forEach(b => {
      b.addEventListener('click', () => {
        const p = getProjects().find(x => x.id === +b.dataset.load);
        if (p) loadProject(p);
      });
    });
    list.querySelectorAll('[data-del]').forEach(b => {
      b.addEventListener('click', () => deleteProject(+b.dataset.del));
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  // ---------- Account (client-side, bcrypt hash) ----------
  function getUsers() {
    return storageGet('users') || [];
  }
  function setUsers(u) { storageSet('users', u); }

  function renderAccount() {
    const area = $('#authArea');
    if (state.currentUser) {
      const user = getUsers().find(u => u.username === state.currentUser);
      area.innerHTML =
        '<div class="user-info">' +
          '<h3>Ciao, ' + escapeHtml(state.currentUser) + '!</h3>' +
          '<p>Account locale. I progetti sono salvati nel browser.</p>' +
          '<button id="btnLogout" class="btn secondary">Esci</button>' +
        '</div>';
      $('#btnLogout').addEventListener('click', () => {
        state.currentUser = null;
        localStorage.removeItem('currentUser');
        renderAccount();
      });
      return;
    }
    area.innerHTML =
      '<div class="auth-form">' +
        '<div class="auth-tabs">' +
          '<button id="tabLogin" class="active">Accedi</button>' +
          '<button id="tabRegister">Registrati</button>' +
        '</div>' +
        '<div id="authContent"></div>' +
      '</div>';
    let mode = 'login';
    function renderForm() {
      const c = $('#authContent');
      if (mode === 'login') {
        c.innerHTML =
          '<div class="form-group"><label>Username</label><input id="authUser" type="text" autocomplete="username"></div>' +
          '<div class="form-group"><label>Password</label><input id="authPass" type="password" autocomplete="current-password"></div>' +
          '<button id="authSubmit" class="btn primary" style="width:100%">Accedi</button>' +
          '<p id="authMsg" style="margin-top:10px;color:#fca5a5;font-size:13px;"></p>';
        $('#authSubmit').addEventListener('click', doLogin);
      } else {
        c.innerHTML =
          '<div class="form-group"><label>Username</label><input id="authUser" type="text" autocomplete="username"></div>' +
          '<div class="form-group"><label>Password</label><input id="authPass" type="password" autocomplete="new-password"></div>' +
          '<button id="authSubmit" class="btn primary" style="width:100%">Registrati</button>' +
          '<p id="authMsg" style="margin-top:10px;color:#fca5a5;font-size:13px;"></p>';
        $('#authSubmit').addEventListener('click', doRegister);
      }
    }
    $('#tabLogin').addEventListener('click', () => { mode='login'; $('#tabLogin').classList.add('active'); $('#tabRegister').classList.remove('active'); renderForm(); });
    $('#tabRegister').addEventListener('click', () => { mode='register'; $('#tabRegister').classList.add('active'); $('#tabLogin').classList.remove('active'); renderForm(); });
    renderForm();
  }

  function doRegister() {
    const u = $('#authUser').value.trim();
    const p = $('#authPass').value;
    const msg = $('#authMsg');
    if (!u || !p) { msg.textContent = 'Compila tutti i campi.'; return; }
    if (p.length < 6) { msg.textContent = 'Password troppo corta (min 6).'; return; }
    const users = getUsers();
    if (users.find(x => x.username === u)) { msg.textContent = 'Username gia in uso.'; return; }
    const hash = (typeof bcrypt !== 'undefined') ? bcrypt.hashSync(p, 10) : null;
    if (!hash) { msg.textContent = 'Libreria bcrypt non caricata.'; return; }
    users.push({ username: u, passwordHash: hash });
    setUsers(users);
    state.currentUser = u;
    localStorage.setItem('currentUser', u);
    renderAccount();
  }

  function doLogin() {
    const u = $('#authUser').value.trim();
    const p = $('#authPass').value;
    const msg = $('#authMsg');
    const user = getUsers().find(x => x.username === u);
    if (!user) { msg.textContent = 'Utente non trovato.'; return; }
    let ok = false;
    try { ok = bcrypt.compareSync(p, user.passwordHash); } catch (e) { ok = false; }
    if (!ok) { msg.textContent = 'Password errata.'; return; }
    state.currentUser = u;
    localStorage.setItem('currentUser', u);
    renderAccount();
  }

  // ---------- Init ----------
  function init() {
    const saved = localStorage.getItem('currentUser');
    if (saved && getUsers().find(u => u.username === saved)) {
      state.currentUser = saved;
    }

    renderPartButtons();
    renderSwatches();

    $('#colorPicker').addEventListener('input', (e) => {
      applyColor(state.selectedPart, e.target.value);
    });

    $('#textInput').addEventListener('input', (e) => { state.text = e.target.value; applyText(); });
    $('#textColor').addEventListener('input', (e) => { state.textColor = e.target.value; applyText(); });
    $('#textSize').addEventListener('input', (e) => { state.textSize = +e.target.value; applyText(); });

    $('#patternSelect').addEventListener('change', (e) => { state.pattern = e.target.value; applyPattern(); });

    $('#btnHome').addEventListener('click', () => showView('designer'));
    $('#btnProjects').addEventListener('click', () => showView('projects'));
    $('#btnAccount').addEventListener('click', () => showView('account'));

    $('#btnReset').addEventListener('click', () => { if (confirm('Reset del design?')) resetDesign(); });
    $('#btnSaveProject').addEventListener('click', saveProject);

    Object.keys(state.colors).forEach(p => applyColor(p, state.colors[p]));
    applyText();
    applyPattern();
    $('#colorPicker').value = state.colors[state.selectedPart];
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

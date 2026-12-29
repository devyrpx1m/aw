(function () {
  'use strict';

  const MLBB = window.AW_MLBB;
  let state = null;
  let currentUser = null;
  let activeRosterSide = 'blue';
  let itemTarget = null; // { side, index, slot }

  const MODULE_LABELS = {
    preview: 'Live Broadcast HUD Preview',
    objectives: 'Match Clock, Turtle & Lord',
    scoreboard: 'Team Scoreboard & Gold',
    builds: '5v5 Player Gold & Builds',
    triggers: 'Broadcast Banners & Triggers',
    admin: '2nd Admin Invites & Audit Log'
  };

  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[c]));
  }

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function fmtGoldK(val) {
    const n = Number(val) || 0;
    return `${(n / 1000).toFixed(1)}k`;
  }

  function findItem(name) {
    return MLBB.ITEMS.find((i) => i.name === name) || null;
  }

  async function api(url, method = 'GET', body = null) {
    const opts = {
      method,
      headers: { 'Accept': 'application/json', 'X-Requested-With': 'fetch' }
    };
    if (body !== null) {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(body);
    }
    const res = await fetch(url, opts);
    if (res.status === 401) {
      window.location.href = '/control/';
      return null;
    }
    return res.json();
  }

  const syncChannel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('aw_mlbb_sync') : null;

  function publishLocalState(nextState) {
    try {
      localStorage.setItem('aw_v2_state', JSON.stringify(nextState));
      if (syncChannel) syncChannel.postMessage({ type: 'state', state: nextState });
    } catch (_) {}
  }

  function patchState(partial, auditMsg) {
    return api('/api/state', 'PATCH', { ...partial, _audit: auditMsg }).then((next) => {
      if (next && next.teams) {
        state = next;
        publishLocalState(state);
        renderAll();
      }
    });
  }

  // Apply UI customization profile to DOM CSS variables
  function applyUiProfile(profile) {
    if (!profile) return;
    const root = document.documentElement;
    root.style.setProperty('--aw-gold', profile.accentGold || '#e3b341');
    root.style.setProperty('--aw-gold-bright', profile.accentGold || '#f7cf64');
    root.style.setProperty('--aw-blue', profile.blueColor || '#2b8cff');
    root.style.setProperty('--aw-red', profile.redColor || '#e84057');
    root.style.setProperty('--aw-bg', profile.surfaceBg || '#0b0b0e');
    root.style.setProperty('--aw-scale', String((Number(profile.fontScale) || 100) / 100));
    root.setAttribute('data-corners', profile.cornerStyle || 'chamfered');
    root.setAttribute('data-density', profile.density || 'balanced');

    const container = document.getElementById('moduleContainer');
    const order = Array.isArray(profile.moduleOrder) ? profile.moduleOrder : Object.keys(MODULE_LABELS);
    const hidden = new Set(profile.hiddenModules || []);
    order.forEach((modKey) => {
      const el = container.querySelector(`[data-module="${modKey}"]`);
      if (el) {
        el.style.display = hidden.has(modKey) ? 'none' : '';
        container.appendChild(el);
      }
    });
  }

  function renderPips(won, bestOf, side) {
    const needed = Math.ceil((Number(bestOf) || 5) / 2);
    let html = '';
    for (let i = 0; i < needed; i++) {
      const cls = i < won ? (side === 'blue' ? 'won-blue' : 'won-red') : '';
      html += `<span class="hud-pip ${cls}"></span>`;
    }
    return html;
  }

  function renderLiveHud() {
    const stage = document.getElementById('liveHudStage');
    const blue = state.teams.blue;
    const red = state.teams.red;
    const blueGold = state.computed.blueGold;
    const redGold = state.computed.redGold;
    const diff = blueGold - redGold;
    const maxGold = Math.max(1, blueGold + redGold);
    const bluePct = Math.min(92, Math.max(8, (blueGold / maxGold) * 100));
    const redPct = 100 - bluePct;

    const turtleText = state.turtle.countdown > 0 ? `TURTLE ${fmtTime(state.turtle.countdown)}` : 'TURTLE LIVE';
    const lordText = state.lord.countdown > 0 ? `LORD ${fmtTime(state.lord.countdown)}` : `${state.lord.tier.toUpperCase()} LORD`;

    stage.innerHTML = `
      <div class="hud-scoreboard">
        <div class="hud-team hud-team-blue">
          <div class="hud-team-meta">
            <div class="hud-team-name-row">
              <span class="hud-tag">${esc(blue.tag)}</span>
              <span class="hud-fullname">${esc(blue.name)}</span>
            </div>
            ${state.overlayConfig.showSeriesPips ? `<div class="hud-series-pips">${renderPips(blue.seriesScore, state.tournament.bestOf, 'blue')}</div>` : ''}
          </div>
          <div class="hud-stats">
            <div class="hud-stat">
              <span class="hud-stat-val gold tnum">${fmtGoldK(blueGold)}</span>
              <span class="hud-stat-lbl">Gold</span>
            </div>
            <div class="hud-stat">
              <span class="hud-stat-val tnum">${blue.turrets}</span>
              <span class="hud-stat-lbl">Turrets</span>
            </div>
            <div class="hud-stat">
              <span class="hud-stat-val tnum">${blue.turtles}</span>
              <span class="hud-stat-lbl">Turtle</span>
            </div>
            <div class="hud-kills tnum">${blue.kills}</div>
          </div>
        </div>

        <div class="hud-center">
          <div class="hud-stage-label">${esc(state.tournament.stage)}</div>
          <div class="hud-clock tnum">${fmtTime(state.clock.seconds)}</div>
          ${state.overlayConfig.showObjectiveTimers ? `
            <div class="hud-obj-row">
              <span class="hud-obj-chip ${state.turtle.countdown === 0 ? 'live' : ''}">${turtleText}</span>
              <span class="hud-obj-chip ${state.lord.countdown === 0 ? 'live' : ''}">${lordText}</span>
            </div>
          ` : ''}
        </div>

        <div class="hud-team hud-team-red">
          <div class="hud-team-meta">
            <div class="hud-team-name-row">
              <span class="hud-tag">${esc(red.tag)}</span>
              <span class="hud-fullname">${esc(red.name)}</span>
            </div>
            ${state.overlayConfig.showSeriesPips ? `<div class="hud-series-pips">${renderPips(red.seriesScore, state.tournament.bestOf, 'red')}</div>` : ''}
          </div>
          <div class="hud-stats">
            <div class="hud-stat">
              <span class="hud-stat-val gold tnum">${fmtGoldK(redGold)}</span>
              <span class="hud-stat-lbl">Gold</span>
            </div>
            <div class="hud-stat">
              <span class="hud-stat-val tnum">${red.turrets}</span>
              <span class="hud-stat-lbl">Turrets</span>
            </div>
            <div class="hud-stat">
              <span class="hud-stat-val tnum">${red.turtles}</span>
              <span class="hud-stat-lbl">Turtle</span>
            </div>
            <div class="hud-kills tnum">${red.kills}</div>
          </div>
        </div>
      </div>

      ${state.overlayConfig.showGoldDiff ? `
        <div class="gold-lead-bar-wrap">
          <div class="gold-track"><div class="gold-fill-blue" style="width:${bluePct}%"></div></div>
          <div class="gold-diff-badge tnum">
            ${diff === 0 ? 'GOLD EVEN' : `${diff > 0 ? esc(blue.tag) : esc(red.tag)} +${fmtGoldK(Math.abs(diff))} GOLD`}
          </div>
          <div class="gold-track"><div class="gold-fill-red" style="width:${redPct}%"></div></div>
        </div>
      ` : ''}

      ${state.banner && state.banner.visible ? `
        <div class="hud-banner">
          <div class="hud-banner-title">${esc(state.banner.title)}</div>
          <div class="hud-banner-sub">${esc(state.banner.subtitle)}</div>
        </div>
      ` : ''}
    `;
  }

  function syncInput(id, val) {
    const el = document.getElementById(id);
    if (el && document.activeElement !== el) {
      el.value = val;
    }
  }

  function renderObjectivesAndScoreboard() {
    syncInput('inputTournamentName', state.tournament.name);
    syncInput('inputStageLabel', state.tournament.stage);
    syncInput('selectBestOf', String(state.tournament.bestOf));
    syncInput('selectLordTier', state.lord.tier);

    document.getElementById('clockDisplay').textContent = fmtTime(state.clock.seconds);
    document.getElementById('btnClockToggle').textContent = state.clock.running ? 'Pause Clock' : 'Start Clock';
    const phaseEl = document.getElementById('clockPhaseBadge');
    if (state.clock.seconds < 120) phaseEl.textContent = 'PRE-TURTLE';
    else if (state.clock.seconds < 480) phaseEl.textContent = 'TURTLE PHASE';
    else if (state.clock.seconds < 720) phaseEl.textContent = 'LORD PHASE';
    else if (state.clock.seconds < 1080) phaseEl.textContent = 'ENHANCED LORD';
    else phaseEl.textContent = 'EVOLVED LORD';

    document.getElementById('turtleTimerDisplay').textContent = fmtTime(state.turtle.countdown);
    document.getElementById('turtleStatusBadge').textContent = state.turtle.countdown === 0 ? 'SPAWNED / LIVE' : 'RESPAWNING';
    document.getElementById('btnTurtleToggle').textContent = state.turtle.running ? 'Pause' : 'Resume';
    document.getElementById('turtleScoreBlue').textContent = state.teams.blue.turtles;
    document.getElementById('turtleScoreRed').textContent = state.teams.red.turtles;

    document.getElementById('lordTimerDisplay').textContent = fmtTime(state.lord.countdown);
    document.getElementById('btnLordToggle').textContent = state.lord.running ? 'Pause' : 'Resume';
    document.getElementById('lordScoreBlue').textContent = state.teams.blue.lords;
    document.getElementById('lordScoreRed').textContent = state.teams.red.lords;

    document.getElementById('chkAutoGold').checked = state.goldMode === 'auto';
    document.getElementById('blueManualGoldControls').style.display = state.goldMode === 'manual' ? 'flex' : 'none';
    document.getElementById('redManualGoldControls').style.display = state.goldMode === 'manual' ? 'flex' : 'none';

    for (const side of ['blue', 'red']) {
      const t = state.teams[side];
      syncInput(`${side}Tag`, t.tag);
      syncInput(`${side}Name`, t.name);
      document.getElementById(`${side}KillsVal`).textContent = t.kills;
      document.getElementById(`${side}TurretsVal`).textContent = t.turrets;
      document.getElementById(`${side}TurtlesVal`).textContent = t.turtles;
      document.getElementById(`${side}SeriesVal`).textContent = t.seriesScore;
    }

    document.getElementById('blueGoldTotalDisplay').textContent = Number(state.computed.blueGold).toLocaleString();
    document.getElementById('redGoldTotalDisplay').textContent = Number(state.computed.redGold).toLocaleString();
  }

  function renderRoster() {
    const btnB = document.getElementById('btnTabBlueRoster');
    const btnR = document.getElementById('btnTabRedRoster');
    btnB.className = `aw-btn aw-btn-sm ${activeRosterSide === 'blue' ? 'aw-btn-blue' : ''}`;
    btnR.className = `aw-btn aw-btn-sm ${activeRosterSide === 'red' ? 'aw-btn-red' : ''}`;
    btnB.textContent = `${state.teams.blue.tag} — Blue (5)`;
    btnR.textContent = `${state.teams.red.tag} — Red (5)`;

    const container = document.getElementById('rosterEditor');
    // Skip wiping if user is typing in roster inputs
    if (container.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') {
      return;
    }

    const players = state.teams[activeRosterSide].players;
    container.innerHTML = players.map((p, idx) => {
      const itemSlots = p.items.map((itemName, slot) => {
        const meta = findItem(itemName);
        const catCls = meta ? `cat-${meta.cat}` : '';
        const label = meta ? meta.short : `+${slot + 1}`;
        return `<button type="button" class="item-slot ${catCls}" data-pick-item="${idx}.${slot}" title="${esc(itemName || 'Empty Item Slot')}">${esc(label)}</button>`;
      }).join('');

      const heroOpts = MLBB.HEROES.map((h) => `<option value="${esc(h)}" ${h === p.hero ? 'selected' : ''}>${esc(h)}</option>`).join('');
      const spellOpts = MLBB.SPELLS.map((sp) => `<option value="${esc(sp)}" ${sp === p.spell ? 'selected' : ''}>${esc(sp)}</option>`).join('');

      return `
        <div class="player-row">
          <div class="role-badge">${esc(p.role)}</div>
          <input class="aw-input" data-player="${idx}.ign" value="${esc(p.ign)}" placeholder="IGN" aria-label="Player IGN" />
          <select class="aw-select" data-player="${idx}.hero" aria-label="Hero">${heroOpts}</select>
          <select class="aw-select" data-player="${idx}.spell" aria-label="Battle Spell">${spellOpts}</select>
          <div class="kda-inline">
            <input class="aw-input tnum" type="number" min="0" data-player="${idx}.k" value="${p.k}" title="Kills" />
            <input class="aw-input tnum" type="number" min="0" data-player="${idx}.d" value="${p.d}" title="Deaths" />
            <input class="aw-input tnum" type="number" min="0" data-player="${idx}.a" value="${p.a}" title="Assists" />
          </div>
          <div style="display:grid;grid-template-columns:96px 1fr;gap:8px;align-items:center;" class="player-items-wrap">
            <div class="gold-inline">
              <input class="aw-input tnum" type="number" step="100" min="0" data-player="${idx}.gold" value="${p.gold}" title="Player Gold" />
            </div>
            <div class="player-items-wrap" style="grid-template-columns:repeat(6, minmax(42px, 1fr));">
              ${itemSlots}
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderInvitesAndAudit() {
    const invEl = document.getElementById('invitesList');
    invEl.innerHTML = (state.invites || []).map((inv) => {
      const inviteUrl = `${window.location.origin}/control/?invite=${encodeURIComponent(inv.code)}`;
      return `
        <div class="module-item">
          <div>
            <strong class="font-display" style="color:var(--aw-gold-bright);letter-spacing:0.06em;">${esc(inv.code)}</strong>
            <span class="muted" style="margin-left:8px;">${esc(inv.label)} (${esc(inv.role)}) • ${inv.uses}/${inv.maxUses} uses</span>
          </div>
          <div class="btn-row">
            <button class="aw-btn aw-btn-sm" data-copy-invite="${esc(inviteUrl)}" type="button">Copy Link</button>
            <button class="aw-btn aw-btn-sm aw-btn-red" data-del-invite="${esc(inv.code)}" type="button">Revoke</button>
          </div>
        </div>
      `;
    }).join('') || '<div class="muted" style="font-size:0.82rem;">No active helper invites.</div>';

    const logEl = document.getElementById('auditLogList');
    logEl.innerHTML = (state.auditLog || []).slice(0, 15).map((entry) => {
      const time = new Date(entry.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      return `
        <div class="log-entry">
          <span><strong>${esc(entry.actor)}</strong>: ${esc(entry.action)}</span>
          <span class="muted tnum">${time}</span>
        </div>
      `;
    }).join('');
  }

  function renderCustomizer() {
    const p = state.uiProfile || {};
    const presetGrid = document.getElementById('presetGrid');
    presetGrid.innerHTML = Object.entries(MLBB.THEME_PRESETS).map(([key, cfg]) => `
      <button type="button" class="preset-btn ${p.preset === key ? 'active' : ''}" data-preset="${key}">
        <span class="swatch" style="background:${cfg.accentGold};"></span>
        <span>${esc(cfg.name)}</span>
      </button>
    `).join('');

    document.getElementById('pickGold').value = p.accentGold || '#e3b341';
    document.getElementById('pickSurface').value = p.surfaceBg || '#0b0b0e';
    document.getElementById('pickBlue').value = p.blueColor || '#2b8cff';
    document.getElementById('pickRed').value = p.redColor || '#e84057';
    document.getElementById('selectCorners').value = p.cornerStyle || 'chamfered';
    document.getElementById('selectDensity').value = p.density || 'balanced';
    document.getElementById('rangeFontScale').value = p.fontScale || 100;
    document.getElementById('fontScaleVal').textContent = `${p.fontScale || 100}%`;

    const ov = state.overlayConfig || {};
    document.getElementById('ovGoldDiff').checked = !!ov.showGoldDiff;
    document.getElementById('ovObjTimers').checked = !!ov.showObjectiveTimers;
    document.getElementById('ovBuildStrip').checked = !!ov.showBuildStrip;
    document.getElementById('ovSeriesPips').checked = !!ov.showSeriesPips;

    const order = p.moduleOrder || Object.keys(MODULE_LABELS);
    const hidden = new Set(p.hiddenModules || []);
    document.getElementById('moduleOrderList').innerHTML = order.map((key, idx) => `
      <div class="module-item">
        <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
          <input type="checkbox" data-toggle-module="${key}" ${hidden.has(key) ? '' : 'checked'} />
          <span>${esc(MODULE_LABELS[key] || key)}</span>
        </label>
        <div class="btn-row">
          <button class="aw-btn aw-btn-sm" data-move-mod="${idx}.-1" type="button" ${idx === 0 ? 'disabled' : ''}>↑</button>
          <button class="aw-btn aw-btn-sm" data-move-mod="${idx}.1" type="button" ${idx === order.length - 1 ? 'disabled' : ''}>↓</button>
        </div>
      </div>
    `).join('');
  }

  function renderAll() {
    if (!state) return;
    applyUiProfile(state.uiProfile);
    renderLiveHud();
    renderObjectivesAndScoreboard();
    renderRoster();
    renderInvitesAndAudit();
    renderCustomizer();
  }

  // Item Picker Modal
  function openItemModal(side, playerIdx, slot) {
    itemTarget = { side, playerIdx, slot };
    const player = state.teams[side].players[playerIdx];
    document.getElementById('itemPickerTitle').textContent = `${player.ign} (${player.hero}) — Slot ${slot + 1}`;
    document.getElementById('itemSearchInput').value = '';
    renderItemGrid();
    document.getElementById('itemPickerModal').classList.add('open');
    document.getElementById('itemSearchInput').focus();
  }

  function renderItemGrid() {
    const q = (document.getElementById('itemSearchInput').value || '').trim().toLowerCase();
    const cat = document.getElementById('itemCategoryFilter').value;
    const filtered = MLBB.ITEMS.filter((item) => {
      if (cat !== 'all' && item.cat !== cat) return false;
      if (q && !item.name.toLowerCase().includes(q) && !item.short.toLowerCase().includes(q)) return false;
      return true;
    });
    document.getElementById('itemPickerGrid').innerHTML = filtered.map((item) => `
      <button type="button" class="item-pick-card" data-choose-item="${esc(item.name)}">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong class="font-display" style="font-size:0.84rem;">${esc(item.name)}</strong>
          <span class="tnum" style="font-size:0.72rem;color:var(--aw-gold-bright);">${item.cost}g</span>
        </div>
        <span class="muted" style="font-size:0.7rem;text-transform:uppercase;">${esc(item.cat)} • ${esc(item.short)}</span>
      </button>
    `).join('');
  }

  function bindEvents() {
    // Topbar
    document.getElementById('btnLogout').addEventListener('click', async () => {
      await api('/api/auth/logout', 'POST', {});
      window.location.href = '/control/';
    });

    document.getElementById('btnUndo').addEventListener('click', async () => {
      const next = await api('/api/state/undo', 'POST', {});
      if (next && next.teams) { state = next; renderAll(); }
    });

    document.getElementById('btnSwapSides').addEventListener('click', async () => {
      const next = await api('/api/state/swap', 'POST', {});
      if (next && next.teams) { state = next; renderAll(); }
    });

    document.getElementById('btnResetGameStats').addEventListener('click', async () => {
      const next = await api('/api/state/reset', 'POST', { keepTeams: true });
      if (next && next.teams) { state = next; renderAll(); }
    });

    // Tournament meta
    document.getElementById('inputTournamentName').addEventListener('change', (e) => {
      patchState({ tournament: { name: e.target.value } }, 'Updated tournament title');
    });
    document.getElementById('inputStageLabel').addEventListener('change', (e) => {
      patchState({ tournament: { stage: e.target.value } }, 'Updated stage label');
    });
    document.getElementById('selectBestOf').addEventListener('change', (e) => {
      patchState({ tournament: { bestOf: Number(e.target.value) } }, `Changed format to BO${e.target.value}`);
    });

    // Clock & Objectives
    document.getElementById('btnClockToggle').addEventListener('click', () => {
      patchState({ clock: { running: !state.clock.running } }, state.clock.running ? 'Paused match clock' : 'Started match clock');
    });
    document.getElementById('btnClockPlus30').addEventListener('click', () => {
      patchState({ clock: { seconds: state.clock.seconds + 30 } }, 'Added +30s to match clock');
    });
    document.getElementById('btnClockMinus30').addEventListener('click', () => {
      patchState({ clock: { seconds: Math.max(0, state.clock.seconds - 30) } }, 'Subtracted -30s from match clock');
    });
    document.getElementById('btnClockZero').addEventListener('click', () => {
      patchState({ clock: { seconds: 0, running: false } }, 'Reset match clock to 00:00');
    });

    document.getElementById('btnBlueTurtle').addEventListener('click', () => {
      const nextCount = state.teams.blue.turtles + 1;
      patchState({
        teams: { blue: { turtles: nextCount } },
        turtle: { countdown: 120, running: true, active: false },
        banner: { id: Date.now(), visible: true, type: 'TURTLE', title: 'TURTLE SLAIN', subtitle: `${state.teams.blue.name} secured Turtle #${nextCount}`, side: 'blue', expiresAt: Date.now() + 6500 }
      }, `${state.teams.blue.tag} slayed Turtle (+2:00 respawn)`);
    });

    document.getElementById('btnRedTurtle').addEventListener('click', () => {
      const nextCount = state.teams.red.turtles + 1;
      patchState({
        teams: { red: { turtles: nextCount } },
        turtle: { countdown: 120, running: true, active: false },
        banner: { id: Date.now(), visible: true, type: 'TURTLE', title: 'TURTLE SLAIN', subtitle: `${state.teams.red.name} secured Turtle #${nextCount}`, side: 'red', expiresAt: Date.now() + 6500 }
      }, `${state.teams.red.tag} slayed Turtle (+2:00 respawn)`);
    });

    document.getElementById('btnTurtleRespawn').addEventListener('click', () => {
      patchState({ turtle: { countdown: 120, running: true, active: false } }, 'Started 2:00 Turtle respawn timer');
    });
    document.getElementById('btnTurtleToggle').addEventListener('click', () => {
      patchState({ turtle: { running: !state.turtle.running } }, state.turtle.running ? 'Paused Turtle timer' : 'Resumed Turtle timer');
    });

    document.getElementById('selectLordTier').addEventListener('change', (e) => {
      patchState({ lord: { tier: e.target.value } }, `Set Lord tier to ${e.target.value}`);
    });
    document.getElementById('btnBlueLord').addEventListener('click', () => {
      const nextCount = state.teams.blue.lords + 1;
      patchState({
        teams: { blue: { lords: nextCount } },
        lord: { countdown: 180, running: true, active: false, marching: true, marchingSide: 'blue' },
        banner: { id: Date.now(), visible: true, type: 'LORD', title: `${state.lord.tier.toUpperCase()} LORD SECURED`, subtitle: `${state.teams.blue.name} commands the Lord`, side: 'blue', expiresAt: Date.now() + 7000 }
      }, `${state.teams.blue.tag} slayed ${state.lord.tier} Lord`);
    });
    document.getElementById('btnRedLord').addEventListener('click', () => {
      const nextCount = state.teams.red.lords + 1;
      patchState({
        teams: { red: { lords: nextCount } },
        lord: { countdown: 180, running: true, active: false, marching: true, marchingSide: 'red' },
        banner: { id: Date.now(), visible: true, type: 'LORD', title: `${state.lord.tier.toUpperCase()} LORD SECURED`, subtitle: `${state.teams.red.name} commands the Lord`, side: 'red', expiresAt: Date.now() + 7000 }
      }, `${state.teams.red.tag} slayed ${state.lord.tier} Lord`);
    });
    document.getElementById('btnLordRespawn').addEventListener('click', () => {
      patchState({ lord: { countdown: 180, running: true, active: false } }, 'Started 3:00 Lord respawn timer');
    });
    document.getElementById('btnLordToggle').addEventListener('click', () => {
      patchState({ lord: { running: !state.lord.running } }, state.lord.running ? 'Paused Lord timer' : 'Resumed Lord timer');
    });

    // Team meta & steppers
    ['blue', 'red'].forEach((side) => {
      document.getElementById(`${side}Tag`).addEventListener('change', (e) => {
        patchState({ teams: { [side]: { tag: e.target.value.toUpperCase() } } }, `Updated ${side} tag`);
      });
      document.getElementById(`${side}Name`).addEventListener('change', (e) => {
        patchState({ teams: { [side]: { name: e.target.value } } }, `Updated ${side} name`);
      });
    });

    document.getElementById('chkAutoGold').addEventListener('change', (e) => {
      patchState({ goldMode: e.target.checked ? 'auto' : 'manual' }, `Switched gold mode to ${e.target.checked ? 'Auto-Sum' : 'Manual'}`);
    });

    document.getElementById('teamsGrid').addEventListener('click', (e) => {
      const stepBtn = e.target.closest('[data-step]');
      if (stepBtn) {
        const [side, field, deltaStr] = stepBtn.dataset.step.split('.');
        const delta = Number(deltaStr);
        const cur = Number(state.teams[side][field]) || 0;
        const nextVal = Math.max(0, cur + delta);
        patchState({ teams: { [side]: { [field]: nextVal } } }, `${state.teams[side].tag} ${field} -> ${nextVal}`);
        return;
      }
      const goldBtn = e.target.closest('[data-gold]');
      if (goldBtn) {
        const [side, deltaStr] = goldBtn.dataset.gold.split('.');
        const nextGold = Math.max(0, (Number(state.teams[side].manualGold) || 0) + Number(deltaStr));
        patchState({ teams: { [side]: { manualGold: nextGold } } }, `${state.teams[side].tag} gold ${deltaStr}`);
      }
    });

    // Roster tabs & edits
    document.getElementById('btnTabBlueRoster').addEventListener('click', () => {
      activeRosterSide = 'blue';
      renderRoster();
    });
    document.getElementById('btnTabRedRoster').addEventListener('click', () => {
      activeRosterSide = 'red';
      renderRoster();
    });

    document.getElementById('rosterEditor').addEventListener('change', (e) => {
      const target = e.target.closest('[data-player]');
      if (!target) return;
      const [idxStr, field] = target.dataset.player.split('.');
      const idx = Number(idxStr);
      const players = state.teams[activeRosterSide].players.map((p, i) => {
        if (i !== idx) return p;
        const val = ['k', 'd', 'a', 'gold', 'level'].includes(field) ? Math.max(0, Number(target.value) || 0) : target.value;
        return { ...p, [field]: val };
      });
      patchState({ teams: { [activeRosterSide]: { players } } }, `Updated ${players[idx].ign} ${field}`);
    });

    document.getElementById('rosterEditor').addEventListener('click', (e) => {
      const slotBtn = e.target.closest('[data-pick-item]');
      if (!slotBtn) return;
      const [idxStr, slotStr] = slotBtn.dataset.pickItem.split('.');
      openItemModal(activeRosterSide, Number(idxStr), Number(slotStr));
    });

    // Item Modal
    document.getElementById('btnCloseItemModal').addEventListener('click', () => {
      document.getElementById('itemPickerModal').classList.remove('open');
    });
    document.getElementById('itemSearchInput').addEventListener('input', renderItemGrid);
    document.getElementById('itemCategoryFilter').addEventListener('change', renderItemGrid);
    document.getElementById('btnClearItemSlot').addEventListener('click', () => {
      if (!itemTarget) return;
      const { side, playerIdx, slot } = itemTarget;
      const players = state.teams[side].players.map((p, i) => {
        if (i !== playerIdx) return p;
        const items = [...p.items];
        items[slot] = '';
        return { ...p, items };
      });
      document.getElementById('itemPickerModal').classList.remove('open');
      patchState({ teams: { [side]: { players } } }, `Cleared slot ${slot + 1} for ${players[playerIdx].ign}`);
    });

    document.getElementById('itemPickerGrid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-choose-item]');
      if (!btn || !itemTarget) return;
      const itemName = btn.dataset.chooseItem;
      const { side, playerIdx, slot } = itemTarget;
      const players = state.teams[side].players.map((p, i) => {
        if (i !== playerIdx) return p;
        const items = [...p.items];
        items[slot] = itemName;
        return { ...p, items };
      });
      document.getElementById('itemPickerModal').classList.remove('open');
      patchState({ teams: { [side]: { players } } }, `Equipped ${itemName} on ${players[playerIdx].ign}`);
    });

    // Event Triggers
    document.getElementById('modTriggers').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-trigger]');
      if (!btn) return;
      const [type, title, subtitle] = btn.dataset.trigger.split('|');
      patchState({
        banner: { id: Date.now(), visible: true, type, title, subtitle, expiresAt: Date.now() + 7000 }
      }, `Triggered banner: ${title}`);
    });
    document.getElementById('btnClearBanner').addEventListener('click', () => {
      patchState({ banner: { visible: false } }, 'Cleared broadcast banner');
    });
    document.getElementById('btnSendCustomBanner').addEventListener('click', () => {
      const title = document.getElementById('customBannerTitle').value.trim();
      const subtitle = document.getElementById('customBannerSub').value.trim();
      if (!title) return;
      patchState({
        banner: { id: Date.now(), visible: true, type: 'CUSTOM', title, subtitle, expiresAt: Date.now() + 8000 }
      }, `Fired custom banner: ${title}`);
    });

    // Invites
    document.getElementById('btnCreateInvite').addEventListener('click', async () => {
      const label = document.getElementById('inviteLabel').value.trim() || '2nd Admin Helper';
      const role = document.getElementById('inviteRole').value;
      const res = await api('/api/invites', 'POST', { label, role, maxUses: 10 });
      if (res && res.ok) {
        document.getElementById('inviteLabel').value = '';
        const snap = await api('/api/state');
        if (snap) { state = snap; renderAll(); }
      }
    });

    document.getElementById('invitesList').addEventListener('click', async (e) => {
      const copyBtn = e.target.closest('[data-copy-invite]');
      if (copyBtn) {
        navigator.clipboard?.writeText(copyBtn.dataset.copyInvite);
        copyBtn.textContent = 'Copied!';
        setTimeout(() => { copyBtn.textContent = 'Copy Link'; }, 1400);
        return;
      }
      const delBtn = e.target.closest('[data-del-invite]');
      if (delBtn) {
        await api(`/api/invites/${encodeURIComponent(delBtn.dataset.delInvite)}`, 'DELETE');
        const snap = await api('/api/state');
        if (snap) { state = snap; renderAll(); }
      }
    });

    // UI Customizer Drawer
    const drawer = document.getElementById('customizerDrawer');
    document.getElementById('btnOpenCustomizer').addEventListener('click', () => drawer.classList.add('open'));
    document.getElementById('btnCloseCustomizer').addEventListener('click', () => drawer.classList.remove('open'));
    drawer.addEventListener('click', (e) => {
      if (e.target === drawer) drawer.classList.remove('open');
    });

    document.getElementById('presetGrid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-preset]');
      if (!btn) return;
      const key = btn.dataset.preset;
      const cfg = MLBB.THEME_PRESETS[key];
      if (!cfg) return;
      state.uiProfile = { ...state.uiProfile, preset: key, ...cfg };
      renderAll();
    });

    ['pickGold', 'pickSurface', 'pickBlue', 'pickRed'].forEach((id) => {
      document.getElementById(id).addEventListener('input', () => {
        state.uiProfile = {
          ...state.uiProfile,
          preset: 'custom',
          accentGold: document.getElementById('pickGold').value,
          surfaceBg: document.getElementById('pickSurface').value,
          blueColor: document.getElementById('pickBlue').value,
          redColor: document.getElementById('pickRed').value
        };
        applyUiProfile(state.uiProfile);
      });
    });

    document.getElementById('selectCorners').addEventListener('change', (e) => {
      state.uiProfile.cornerStyle = e.target.value;
      applyUiProfile(state.uiProfile);
    });
    document.getElementById('selectDensity').addEventListener('change', (e) => {
      state.uiProfile.density = e.target.value;
      applyUiProfile(state.uiProfile);
    });
    document.getElementById('rangeFontScale').addEventListener('input', (e) => {
      state.uiProfile.fontScale = Number(e.target.value);
      document.getElementById('fontScaleVal').textContent = `${e.target.value}%`;
      applyUiProfile(state.uiProfile);
    });

    ['ovGoldDiff', 'ovObjTimers', 'ovBuildStrip', 'ovSeriesPips'].forEach((id) => {
      document.getElementById(id).addEventListener('change', () => {
        patchState({
          overlayConfig: {
            showGoldDiff: document.getElementById('ovGoldDiff').checked,
            showObjectiveTimers: document.getElementById('ovObjTimers').checked,
            showBuildStrip: document.getElementById('ovBuildStrip').checked,
            showSeriesPips: document.getElementById('ovSeriesPips').checked
          }
        }, 'Updated OBS overlay visibility');
      });
    });

    document.getElementById('moduleOrderList').addEventListener('click', (e) => {
      const mvBtn = e.target.closest('[data-move-mod]');
      if (!mvBtn) return;
      const [idxStr, dirStr] = mvBtn.dataset.moveMod.split('.');
      const idx = Number(idxStr);
      const dir = Number(dirStr);
      const order = [...(state.uiProfile.moduleOrder || Object.keys(MODULE_LABELS))];
      const target = idx + dir;
      if (target < 0 || target >= order.length) return;
      [order[idx], order[target]] = [order[target], order[idx]];
      state.uiProfile.moduleOrder = order;
      renderAll();
    });

    document.getElementById('moduleOrderList').addEventListener('change', (e) => {
      const chk = e.target.closest('[data-toggle-module]');
      if (!chk) return;
      const mod = chk.dataset.toggleModule;
      const hidden = new Set(state.uiProfile.hiddenModules || []);
      if (chk.checked) hidden.delete(mod);
      else hidden.add(mod);
      state.uiProfile.hiddenModules = Array.from(hidden);
      applyUiProfile(state.uiProfile);
    });

    document.getElementById('btnSaveProfile').addEventListener('click', () => {
      patchState({ uiProfile: state.uiProfile }, 'Saved UI customization profile');
      const btn = document.getElementById('btnSaveProfile');
      btn.textContent = 'Saved!';
      setTimeout(() => { btn.textContent = 'Save to Studio'; }, 1400);
    });

    document.getElementById('btnExportPreset').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify({ uiProfile: state.uiProfile, overlayConfig: state.overlayConfig }, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'ashen-wings-v2-ui-profile.json';
      a.click();
    });

    document.getElementById('btnResetProfile').addEventListener('click', () => {
      const def = MLBB.THEME_PRESETS['ashen-gold'];
      const resetProfile = {
        preset: 'ashen-gold',
        ...def,
        cornerStyle: 'chamfered',
        density: 'balanced',
        fontScale: 100,
        moduleOrder: Object.keys(MODULE_LABELS),
        hiddenModules: []
      };
      patchState({ uiProfile: resetProfile }, 'Reset UI customization profile to Ashen Gold');
    });
  }

  async function init() {
    const me = await api('/api/me');
    if (me && me.user) {
      currentUser = me.user;
      document.getElementById('operatorName').textContent = currentUser.name;
      document.getElementById('operatorRole').textContent = String(currentUser.role).toUpperCase();
    }

    const snap = await api('/api/state');
    if (snap) {
      state = snap;
      publishLocalState(state);
      renderAll();
    }

    bindEvents();

    // Client-side timer tick ensures smooth 1Hz countdowns even on stateless serverless hosts
    setInterval(() => {
      if (!state) return;
      let ticked = false;
      if (state.clock && state.clock.running) {
        state.clock.seconds += 1;
        ticked = true;
      }
      if (state.turtle && state.turtle.running && state.turtle.countdown > 0) {
        state.turtle.countdown -= 1;
        if (state.turtle.countdown === 0) state.turtle.running = false;
        ticked = true;
      }
      if (state.lord && state.lord.running && state.lord.countdown > 0) {
        state.lord.countdown -= 1;
        if (state.lord.countdown === 0) state.lord.running = false;
        ticked = true;
      }
      if (state.banner && state.banner.visible && state.banner.expiresAt > 0 && Date.now() >= state.banner.expiresAt) {
        state.banner.visible = false;
        ticked = true;
      }
      if (ticked) {
        publishLocalState(state);
        renderLiveHud();
        renderObjectivesAndScoreboard();
      }
    }, 1000);

    try {
      const es = new EventSource('/api/stream');
      es.addEventListener('state', (ev) => {
        try {
          const incoming = JSON.parse(ev.data);
          // Avoid reverting newer local state on stateless serverless reconnects
          if (!state || !incoming || (incoming.auditLog?.[0]?.id || 0) >= (state.auditLog?.[0]?.id || 0)) {
            state = incoming;
            publishLocalState(state);
            renderAll();
          }
        } catch (_) {}
      });
    } catch (_) {}
  }

  init();
})();

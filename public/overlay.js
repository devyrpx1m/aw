(function () {
  'use strict';
  const MLBB = window.AW_MLBB;
  const params = new URLSearchParams(window.location.search);
  if (params.get('preview') === '1') {
    document.body.classList.add('solid-preview');
  }

  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function fmtGoldK(val) {
    return `${((Number(val) || 0) / 1000).toFixed(1)}k`;
  }

  function findItem(name) {
    return MLBB.ITEMS.find((i) => i.name === name) || null;
  }

  function renderPips(won, bestOf, side) {
    const needed = Math.ceil((Number(bestOf) || 5) / 2);
    let html = '';
    for (let i = 0; i < needed; i++) {
      html += `<span class="hud-pip ${i < won ? (side === 'blue' ? 'won-blue' : 'won-red') : ''}"></span>`;
    }
    return html;
  }

  function renderOverlay(state) {
    const p = state.uiProfile || {};
    const root = document.documentElement;
    root.style.setProperty('--aw-gold', p.accentGold || '#e3b341');
    root.style.setProperty('--aw-gold-bright', p.accentGold || '#f7cf64');
    root.style.setProperty('--aw-blue', p.blueColor || '#2b8cff');
    root.style.setProperty('--aw-red', p.redColor || '#e84057');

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

    document.getElementById('overlayTop').innerHTML = `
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
            <div class="hud-stat"><span class="hud-stat-val gold tnum">${fmtGoldK(blueGold)}</span><span class="hud-stat-lbl">Gold</span></div>
            <div class="hud-stat"><span class="hud-stat-val tnum">${blue.turrets}</span><span class="hud-stat-lbl">Turrets</span></div>
            <div class="hud-stat"><span class="hud-stat-val tnum">${blue.turtles}</span><span class="hud-stat-lbl">Turtle</span></div>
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
            <div class="hud-stat"><span class="hud-stat-val gold tnum">${fmtGoldK(redGold)}</span><span class="hud-stat-lbl">Gold</span></div>
            <div class="hud-stat"><span class="hud-stat-val tnum">${red.turrets}</span><span class="hud-stat-lbl">Turrets</span></div>
            <div class="hud-stat"><span class="hud-stat-val tnum">${red.turtles}</span><span class="hud-stat-lbl">Turtle</span></div>
            <div class="hud-kills tnum">${red.kills}</div>
          </div>
        </div>
      </div>

      ${state.overlayConfig.showGoldDiff ? `
        <div class="gold-lead-bar-wrap">
          <div class="gold-track"><div class="gold-fill-blue" style="width:${bluePct}%"></div></div>
          <div class="gold-diff-badge tnum">${diff === 0 ? 'GOLD EVEN' : `${diff > 0 ? esc(blue.tag) : esc(red.tag)} +${fmtGoldK(Math.abs(diff))} GOLD`}</div>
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

    const bottomEl = document.getElementById('overlayBottom');
    if (!state.overlayConfig.showBuildStrip) {
      bottomEl.innerHTML = '';
      return;
    }

    const renderBuildSide = (team, side) => `
      <div class="build-strip-side" style="border-${side === 'blue' ? 'left' : 'right'}: 3px solid var(--aw-${side});">
        ${team.players.map((pl) => `
          <div class="build-strip-player">
            <span class="font-display" style="color:var(--aw-gold-bright);font-weight:700;">${esc(pl.role)}</span>
            <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"><strong>${esc(pl.ign)}</strong> <span class="muted">${esc(pl.hero)}</span></span>
            <span class="tnum" style="color:var(--aw-gold-bright);font-weight:700;">${fmtGoldK(pl.gold)}</span>
            <div class="build-mini-items">
              ${pl.items.map((itemName) => {
                const meta = findItem(itemName);
                const cls = meta ? `cat-${meta.cat}` : '';
                return `<span class="build-mini-slot item-slot ${cls}" style="height:20px;font-size:0.6rem;">${esc(meta ? meta.short : '—')}</span>`;
              }).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    `;

    bottomEl.innerHTML = `
      <div class="build-strip">
        ${renderBuildSide(blue, 'blue')}
        ${renderBuildSide(red, 'red')}
      </div>
    `;
  }

  try {
    const cached = localStorage.getItem('aw_v2_state');
    if (cached) renderOverlay(JSON.parse(cached));
  } catch (_) {}

  fetch('/api/state').then((r) => r.json()).then((serverState) => {
    try {
      const cached = localStorage.getItem('aw_v2_state');
      if (cached) {
        const localState = JSON.parse(cached);
        if ((localState.auditLog?.[0]?.id || 0) >= (serverState.auditLog?.[0]?.id || 0)) {
          return renderOverlay(localState);
        }
      }
    } catch (_) {}
    renderOverlay(serverState);
  });

  if (typeof BroadcastChannel !== 'undefined') {
    const bc = new BroadcastChannel('aw_mlbb_sync');
    bc.addEventListener('message', (ev) => {
      if (ev.data && ev.data.state) renderOverlay(ev.data.state);
    });
  }

  window.addEventListener('storage', (ev) => {
    if (ev.key === 'aw_v2_state' && ev.newValue) {
      try { renderOverlay(JSON.parse(ev.newValue)); } catch (_) {}
    }
  });

  const es = new EventSource('/api/stream');
  es.addEventListener('state', (ev) => {
    try { renderOverlay(JSON.parse(ev.data)); } catch (_) {}
  });
})();

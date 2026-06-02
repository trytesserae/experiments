// ============================================================
// agent-frame.js — wraps each prototype in a Chrome-browser shell
// with an extension sidebar (onboarding → live).
//
// Each prototype sets data attributes on <body>:
//   data-agent-name="Plumbline"      — brand
//   data-agent-mark="P"              — single-letter icon
//   data-host-tab="Calendar — May 25" — tab title
//   data-host-url="calendar.google.com/r/week/2026/5/25"
//   data-accent="#c45a3f"            — accent color (chip + ink)
//   data-sb-bg="#FAFAFA"             — sidebar background
//
// Onboarding content is provided via a <template id="agent-onboarding">.
// The prototype's own UI becomes the host page (background).
// ============================================================

(() => {
  // Run after DOMContentLoaded but before anything else
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  function init() {
    if (document.body.dataset.agentFramed === '1') return;
    document.body.dataset.agentFramed = '1';
    document.body.classList.add('agent');

    const cfg = {
      name: document.body.dataset.agentName || 'Agent',
      mark: document.body.dataset.agentMark || 'A',
      hostTab: document.body.dataset.hostTab || 'Tab',
      hostUrl: document.body.dataset.hostUrl || 'example.com',
      accent: document.body.dataset.accent || '#0A0A0A',
      sbBg: document.body.dataset.sbBg || '#FAFAFA',
      console: document.body.dataset.consoleLabel || 'Open full console',
    };

    document.documentElement.style.setProperty('--acc', cfg.accent);
    document.body.style.setProperty('--sb-bg', cfg.sbBg);

    // Pull existing body content into the host pane
    const existing = Array.from(document.body.childNodes);

    // Build the shell
    const cw = document.createElement('div');
    cw.className = 'cw';
    cw.innerHTML = `
      <div class="cw-tabs">
        <div class="cw-traffic"><span class="r"></span><span class="y"></span><span class="g"></span></div>
        <div class="cw-tab-row">
          <div class="cw-tab active">
            <span class="fav"></span>
            <span class="ttl">${escapeHtml(cfg.hostTab)}</span>
            <span class="cw-tab-scoop-l"></span>
            <span class="cw-tab-scoop-r"></span>
          </div>
          <div class="cw-tab">
            <span class="fav"></span>
            <span class="ttl">Linear</span>
          </div>
          <div class="cw-tab">
            <span class="fav"></span>
            <span class="ttl">Notion</span>
          </div>
        </div>
      </div>
      <div class="cw-toolbar">
        <div class="cw-nav">
          <button>‹</button><button>›</button><button>↻</button>
        </div>
        <div class="cw-url">
          <span class="lock"></span>
          <span class="site">${escapeHtml(cfg.hostUrl.split('/')[0])}</span>
          <span class="path">${escapeHtml('/' + cfg.hostUrl.split('/').slice(1).join('/'))}</span>
        </div>
        <div class="cw-ext-area">
          <span class="dot"></span>
          <button class="agent-chip" id="agent-chip" title="${escapeHtml(cfg.name)}">${escapeHtml(cfg.mark)}</button>
          <div class="cw-profile">M</div>
        </div>
      </div>
      <div class="cw-body sb-open">
        <div class="host-pane" id="host-pane"></div>
        <aside class="sb-pane">
          <div class="sb-inner" id="sb-inner"></div>
        </aside>
      </div>
    `;

    // Build the back/expand pills
    const back = document.createElement('a');
    back.className = 'agent-back';
    back.href = '../index.html';
    back.innerHTML = '← Lab';

    document.body.innerHTML = '';
    document.body.appendChild(cw);
    document.body.appendChild(back);

    // Build the host pane and a parallel "console" pane (original app).
    // We render the original web app into #agent-app and swap visibility
    // when the user toggles between "host context" and "full console".
    const hostPane = cw.querySelector('#host-pane');

    // host (Slack mockup or per-prototype dummy)
    const hostHostDiv = document.createElement('div');
    hostHostDiv.id = 'agent-host-view';
    hostHostDiv.style.cssText = 'width:100%; height:100%; overflow:auto;';
    hostPane.appendChild(hostHostDiv);

    // console (original prototype web app)
    const consoleDiv = document.createElement('div');
    consoleDiv.id = 'agent-app';
    consoleDiv.style.cssText = 'width:100%; height:100%; overflow:auto; display:none;';
    hostPane.appendChild(consoleDiv);

    existing.forEach(n => {
      if (n.nodeType === 1 && n.tagName === 'SCRIPT') {
        document.body.appendChild(n);
      } else if (n.nodeType === 1 && (n.id === 'agent-frame' || n.tagName === 'TEMPLATE')) {
        document.body.appendChild(n);
      } else {
        // Original app content goes into the console pane (visible on toggle)
        consoleDiv.appendChild(n);
      }
    });

    // Inject the dummy host page (Slack by default) into the host view
    const hostKind = document.body.dataset.hostPage || 'slack';
    if (window.AgentHostPages && window.AgentHostPages[hostKind]) {
      const hostOpts = window.__agentHostOpts || {};
      hostHostDiv.appendChild(window.AgentHostPages[hostKind](hostOpts));
    } else if (window.AgentHostPages && window.AgentHostPages.slack) {
      hostHostDiv.appendChild(window.AgentHostPages.slack());
    }

    // Render the sidebar onboarding
    renderSidebar(cfg);

    // Wire chip toggle
    const body = cw.querySelector('.cw-body');
    const chip = cw.querySelector('#agent-chip');
    chip.addEventListener('click', () => body.classList.toggle('sb-open'));

    // === View toggle: "Host context" ↔ "Full app console" ===
    const toggle = document.createElement('button');
    toggle.className = 'agent-expand';
    toggle.id = 'agent-view-toggle';
    toggle.innerHTML = `Open ${escapeHtml(cfg.name)} console →`;
    document.body.appendChild(toggle);

    let showingApp = false;
    const swap = () => {
      showingApp = !showingApp;
      hostHostDiv.style.display = showingApp ? 'none' : '';
      consoleDiv.style.display = showingApp ? '' : 'none';
      toggle.innerHTML = showingApp
        ? `← Back to host context`
        : `Open ${escapeHtml(cfg.name)} console →`;
      // When console is open, close sidebar so app gets full width
      if (showingApp) {
        body.classList.remove('sb-open');
      } else {
        body.classList.add('sb-open');
      }
    };
    toggle.addEventListener('click', swap);

    // Expose for sidebar CTA buttons to call: data-open-console
    window.__agentSwapView = swap;
  }

  // Render the multi-step onboarding flow in the sidebar
  function renderSidebar(cfg) {
    const sb = document.querySelector('#sb-inner');
    if (!sb) return;

    // Get steps from a <template id="agent-onboarding"> if present, else fallback
    const tpl = document.querySelector('#agent-onboarding');
    let steps;
    if (tpl) {
      const wrapper = document.createElement('div');
      wrapper.appendChild(tpl.content.cloneNode(true));
      steps = Array.from(wrapper.querySelectorAll('section[data-step]'))
        .map(s => ({ id: s.dataset.step, html: s.innerHTML }));
    }
    if (!steps || steps.length === 0) {
      steps = defaultSteps(cfg);
    }

    let i = 0;
    const render = () => {
      const step = steps[i];
      sb.innerHTML = `
        <div class="sb-h">
          <div class="sb-h-l">
            <span class="sb-h-mark">${escapeHtml(cfg.mark)}</span>
            <span class="sb-h-name">${escapeHtml(cfg.name)}</span>
            <span class="sb-h-step">${String(i + 1).padStart(2, '0')} / ${String(steps.length).padStart(2, '0')}</span>
          </div>
          <button class="sb-h-close" id="sb-close" title="Close sidebar">×</button>
        </div>
        <div class="sb-body" data-step-id="${escapeHtml(step.id)}">${step.html}</div>
      `;

      // Wire close
      sb.querySelector('#sb-close').onclick = () => {
        document.querySelector('.cw-body').classList.remove('sb-open');
      };

      // Wire next/back/expand buttons inside the step
      sb.querySelectorAll('[data-next]').forEach(b => b.onclick = () => {
        if (i < steps.length - 1) { i++; render(); }
        else {
          // Last step CTA: open the full app console
          if (window.__agentSwapView) window.__agentSwapView();
          else document.querySelector('.cw-body').classList.remove('sb-open');
        }
      });
      sb.querySelectorAll('[data-open-console]').forEach(b => b.onclick = () => {
        if (window.__agentSwapView) window.__agentSwapView();
      });
      sb.querySelectorAll('[data-back]').forEach(b => b.onclick = () => {
        if (i > 0) { i--; render(); }
      });
      sb.querySelectorAll('[data-restart]').forEach(b => b.onclick = () => {
        i = 0; render();
      });
      sb.querySelectorAll('[data-perm-allow]').forEach(b => b.onclick = () => {
        const row = b.closest('.sb-perm');
        if (row) { row.classList.add('on'); b.textContent = '✓ On'; b.disabled = true; }
      });
    };
    render();

    // Demo controls
    const ctrl = document.createElement('div');
    ctrl.className = 'demo-ctrl';
    ctrl.innerHTML = `
      <button id="dc-prev" title="Prev (←)">‹</button>
      <span class="count" id="dc-count"></span>
      <button id="dc-next" title="Next (→)">›</button>
      <span class="sep"></span>
      <button id="dc-restart" title="Restart (R)">↻</button>
    `;
    document.body.appendChild(ctrl);
    const updateCount = () => {
      const c = document.querySelector('#dc-count');
      if (c) c.textContent = `${String(i + 1).padStart(2, '0')} / ${String(steps.length).padStart(2, '0')}`;
    };
    updateCount();

    const goPrev = () => { if (i > 0) { i--; render(); updateCount(); document.querySelector('.cw-body').classList.add('sb-open'); } };
    const goNext = () => {
      if (i < steps.length - 1) { i++; render(); updateCount(); document.querySelector('.cw-body').classList.add('sb-open'); }
      else { document.querySelector('.cw-body').classList.remove('sb-open'); }
    };
    const goRestart = () => { i = 0; render(); updateCount(); document.querySelector('.cw-body').classList.add('sb-open'); };

    document.querySelector('#dc-prev').onclick = goPrev;
    document.querySelector('#dc-next').onclick = goNext;
    document.querySelector('#dc-restart').onclick = goRestart;

    document.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); goNext(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); goPrev(); }
      else if (e.key.toLowerCase() === 'r') goRestart();
    });
  }

  function defaultSteps(cfg) {
    return [
      {
        id: 'welcome',
        html: `
          <div class="sb-eyebrow">New install</div>
          <h1 class="sb-h1"><em>${escapeHtml(cfg.name)}</em> is here.</h1>
          <p class="sb-lede">Quick setup so it can be useful as you work. Two questions, no friction.</p>
          <div class="sb-rows">
            <div class="sb-row"><span class="k">01</span><div><div class="t">Reads what's on your screen</div><div class="d">Only on pages you grant. Nothing leaves your device.</div></div></div>
            <div class="sb-row"><span class="k">02</span><div><div class="t">Forms a view</div><div class="d">Patterns, contradictions, decisions you're avoiding.</div></div></div>
            <div class="sb-row"><span class="k">03</span><div><div class="t">Tells you straight</div><div class="d">Holds your stances. Pushes back when they slip.</div></div></div>
          </div>
          <div class="sb-actions">
            <button class="sb-btn" data-next>Set up — 2 min</button>
            <button class="sb-skip" data-next>Skip onboarding</button>
          </div>
        `,
      },
      {
        id: 'perms',
        html: `
          <div class="sb-eyebrow">Permissions</div>
          <h2 class="sb-h2">Two <em>permissions</em> and we're off.</h2>
          <p class="sb-lede">Granular by surface. Revoke any time.</p>
          <div class="sb-perm">
            <div class="sb-perm-ic">⊙</div>
            <div class="sb-perm-body">
              <div class="sb-perm-t">Read this page</div>
              <div class="sb-perm-d">The current tab only. Off-page access asks again.</div>
            </div>
            <button class="sb-perm-allow" data-perm-allow>Allow</button>
          </div>
          <div class="sb-perm">
            <div class="sb-perm-ic">⎈</div>
            <div class="sb-perm-body">
              <div class="sb-perm-t">Persist context</div>
              <div class="sb-perm-d">Remember across sessions. Encrypted at rest.</div>
            </div>
            <button class="sb-perm-allow" data-perm-allow>Allow</button>
          </div>
          <div class="sb-actions">
            <button class="sb-btn" data-next>Continue</button>
            <button class="sb-skip" data-back>Back</button>
          </div>
        `,
      },
      {
        id: 'live',
        html: `
          <div class="sb-eyebrow">✓ Set up</div>
          <h2 class="sb-h2">I'll <em>fade back</em> now. Use ${escapeHtml(cfg.name)} from the host page.</h2>
          <p class="sb-lede">I'll surface in this sidebar when something useful comes up. Re-open from the toolbar chip any time.</p>
          <div class="sb-actions" style="margin-top: 32px;">
            <button class="sb-btn" data-next>Take me to the page</button>
            <button class="sb-skip" data-restart>Restart onboarding</button>
          </div>
        `,
      },
    ];
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[c]);
  }
})();

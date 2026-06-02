// ============================================================
// host-pages.js — vanilla HTML mockups of common host apps.
// Returns an HTMLElement to insert into the host pane.
// ============================================================

window.AgentHostPages = (function () {

  // Inject styles inline so we don't depend on a separate CSS file
  if (!document.getElementById('hp-styles')) {
    const s = document.createElement('style');
    s.id = 'hp-styles';
    s.textContent = `
.hp-slack { display: flex; width: 100%; height: 100%; background: #1A1D21; color: #E8E8E8; font-family: Lato, -apple-system, system-ui, sans-serif; font-size: 14px; overflow: hidden; }
.hp-slack-rail { width: 64px; background: #19171D; display: flex; flex-direction: column; align-items: center; padding: 14px 0; gap: 14px; flex-shrink: 0; }
.hp-slack-workspace { width: 40px; height: 40px; border-radius: 8px; background: #FFF; color: #1A1D21; font-weight: 800; font-size: 18px; display: flex; align-items: center; justify-content: center; position: relative; }
.hp-slack-badge { position: absolute; top: -2px; right: -4px; width: 14px; height: 14px; border-radius: 50%; background: #E01E5A; color: #fff; font-size: 9px; display: flex; align-items: center; justify-content: center; font-weight: 700; }
.hp-slack-rail-plus { width: 40px; height: 40px; border-radius: 8px; background: transparent; border: 1.5px dashed rgba(255,255,255,0.2); display: flex; align-items: center; justify-content: center; color: rgba(255,255,255,0.4); font-size: 20px; }
.hp-slack-channels { width: 240px; background: #222529; display: flex; flex-direction: column; flex-shrink: 0; overflow-y: auto; }
.hp-slack-channels-h { padding: 14px 18px; border-bottom: 1px solid rgba(255,255,255,0.06); display: flex; align-items: center; justify-content: space-between; font-weight: 700; font-size: 15px; color: #fff; }
.hp-slack-pencil { font-size: 11px; color: rgba(255,255,255,0.5); }
.hp-slack-group { padding: 14px 12px 6px 18px; font-size: 11px; color: rgba(255,255,255,0.5); font-weight: 600; }
.hp-slack-c { padding: 5px 18px; color: rgba(255,255,255,0.65); font-size: 14px; white-space: pre; }
.hp-slack-c.dot { color: rgba(255,255,255,0.9); font-weight: 700; }
.hp-slack-c.active { background: #1164A3; color: #fff; font-weight: 700; }
.hp-slack-dm { padding: 5px 18px; display: flex; align-items: center; gap: 8px; color: rgba(255,255,255,0.65); font-size: 14px; }
.hp-slack-dot { width: 8px; height: 8px; border-radius: 50%; background: transparent; border: 1.5px solid rgba(255,255,255,0.4); }
.hp-slack-dot.active { background: #2BAC76; border-color: transparent; }
.hp-slack-main { flex: 1; display: flex; flex-direction: column; min-width: 0; background: #1A1D21; }
.hp-slack-ch-h { padding: 14px 24px; border-bottom: 1px solid rgba(255,255,255,0.08); display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; }
.hp-slack-ch-name { display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 16px; color: #fff; }
.hp-slack-star { font-size: 14px; color: rgba(255,255,255,0.5); font-weight: 400; }
.hp-slack-ch-sub { font-size: 12px; color: rgba(255,255,255,0.55); margin-top: 2px; }
.hp-slack-ch-tools { font-size: 12px; color: rgba(255,255,255,0.55); }
.hp-slack-msgs { flex: 1; overflow-y: auto; padding: 12px 0; }
.hp-slack-msg { display: flex; gap: 14px; padding: 1px 24px 2px; }
.hp-slack-msg.first { padding-top: 10px; }
.hp-slack-msg-av { width: 36px; flex-shrink: 0; }
.hp-slack-av { width: 36px; height: 36px; border-radius: 6px; color: #fff; font-size: 14px; font-weight: 700; display: flex; align-items: center; justify-content: center; }
.hp-slack-msg-body { flex: 1; min-width: 0; }
.hp-slack-msg-h { display: flex; align-items: baseline; gap: 8px; margin-bottom: 2px; }
.hp-slack-author { font-weight: 700; font-size: 15px; color: #fff; }
.hp-slack-t { font-size: 11px; color: rgba(255,255,255,0.5); }
.hp-slack-text { font-size: 14px; color: #E8E8E8; line-height: 1.46; text-wrap: pretty; }
.hp-slack-rx { display: flex; gap: 4px; margin-top: 6px; }
.hp-slack-rx-pill { display: inline-flex; align-items: center; gap: 4px; padding: 2px 7px; border-radius: 12px; background: rgba(29,155,209,0.1); border: 1px solid rgba(29,155,209,0.3); font-size: 12px; color: #1D9BD1; }
.hp-slack-typing { padding: 8px 24px; font-size: 12px; color: rgba(255,255,255,0.5); display: flex; align-items: center; gap: 6px; }
.hp-slack-typing strong { color: rgba(255,255,255,0.7); }
.hp-slack-dots { display: inline-flex; gap: 2px; }
.hp-slack-dots span { width: 4px; height: 4px; border-radius: 50%; background: rgba(255,255,255,0.5); animation: hp-slack-dot-pulse 1.2s ease-in-out infinite; }
.hp-slack-dots span:nth-child(2) { animation-delay: 0.15s; }
.hp-slack-dots span:nth-child(3) { animation-delay: 0.3s; }
@keyframes hp-slack-dot-pulse { 0%, 100% { opacity: 0.25; transform: scale(0.8); } 50% { opacity: 1; transform: scale(1.2); } }
.hp-slack-composer { padding: 0 24px 18px; flex-shrink: 0; }
.hp-slack-composer-box { border: 1px solid rgba(255,255,255,0.15); border-radius: 8px; padding: 12px 14px; display: flex; flex-direction: column; gap: 8px; background: #1A1D21; }
.hp-slack-composer-toolbar { display: flex; gap: 14px; font-size: 14px; color: rgba(255,255,255,0.4); }
.hp-slack-composer-input { font-size: 14px; color: rgba(255,255,255,0.45); }
.hp-slack-composer-actions { display: flex; justify-content: space-between; font-size: 14px; color: rgba(255,255,255,0.5); }
.hp-slack-send { background: rgba(255,255,255,0.1); border-radius: 4px; padding: 4px 10px; font-size: 12px; }
    `;
    document.head.appendChild(s);
  }

  function el(tag, attrs, ...children) {
    const e = document.createElement(tag);
    if (attrs) {
      for (const k in attrs) {
        if (k === 'style') Object.assign(e.style, attrs[k]);
        else if (k === 'html') e.innerHTML = attrs[k];
        else e.setAttribute(k, attrs[k]);
      }
    }
    children.flat().forEach(c => {
      if (c == null) return;
      if (typeof c === 'string') e.appendChild(document.createTextNode(c));
      else e.appendChild(c);
    });
    return e;
  }

  function slack(opts = {}) {
    const channel = opts.channel || 'dashboard-launch';
    const description = opts.description || 'Pricing posture and migration risk for the late-June ship';
    const messages = opts.messages || defaultSlackMessages();

    const root = el('div', { class: 'hp-slack' });
    root.innerHTML = `
      <div class="hp-slack-rail">
        <div class="hp-slack-workspace">F<span class="hp-slack-badge">3</span></div>
        <div class="hp-slack-rail-plus">+</div>
      </div>

      <div class="hp-slack-channels">
        <div class="hp-slack-channels-h"><span>fieldwork</span><span class="hp-slack-pencil">✎</span></div>
        <div class="hp-slack-group">▾ Channels</div>
        <div class="hp-slack-c">#  general</div>
        <div class="hp-slack-c">#  eng</div>
        <div class="hp-slack-c dot">#  design</div>
        <div class="hp-slack-c active">#  ${channel}</div>
        <div class="hp-slack-c dot">#  pricing-v3</div>
        <div class="hp-slack-c">#  random</div>
        <div class="hp-slack-group">▾ Direct messages</div>
        <div class="hp-slack-dm"><span class="hp-slack-dot active"></span>Maya</div>
        <div class="hp-slack-dm"><span class="hp-slack-dot active"></span>Devon</div>
        <div class="hp-slack-dm"><span class="hp-slack-dot"></span>Priya</div>
        <div class="hp-slack-dm"><span class="hp-slack-dot"></span>Ben</div>
      </div>

      <div class="hp-slack-main">
        <div class="hp-slack-ch-h">
          <div>
            <div class="hp-slack-ch-name"># ${channel} <span class="hp-slack-star">★</span></div>
            <div class="hp-slack-ch-sub">4 members · ${description}</div>
          </div>
          <div class="hp-slack-ch-tools">🔍 Search  ···</div>
        </div>

        <div class="hp-slack-msgs">
          ${messages.map((m, i) => {
            const prev = messages[i - 1];
            const showHeader = !prev || prev.author !== m.author || prev.t !== m.t;
            const initial = m.author[0];
            const avBg = m.you ? '#0A0A0A' :
              m.author === 'Maya' ? '#E8956E' :
              m.author === 'Devon' ? '#8DAFBA' :
              m.author === 'Priya' ? '#a07ec1' :
              '#888';
            return `
              <div class="hp-slack-msg ${showHeader ? 'first' : ''}">
                <div class="hp-slack-msg-av">
                  ${showHeader ? `<div class="hp-slack-av" style="background:${avBg}">${initial}</div>` : ''}
                </div>
                <div class="hp-slack-msg-body">
                  ${showHeader ? `<div class="hp-slack-msg-h"><span class="hp-slack-author">${escape(m.author)}</span><span class="hp-slack-t">${m.t} AM</span></div>` : ''}
                  <div class="hp-slack-text">${escape(m.text)}</div>
                  ${m.reactions ? `<div class="hp-slack-rx">${m.reactions.map(r => `<span class="hp-slack-rx-pill">${r.e} ${r.n}</span>`).join('')}</div>` : ''}
                </div>
              </div>
            `;
          }).join('')}
          <div class="hp-slack-typing">
            <span class="hp-slack-dots"><span></span><span></span><span></span></span>
            <strong>Maya</strong> is typing…
          </div>
        </div>

        <div class="hp-slack-composer">
          <div class="hp-slack-composer-box">
            <div class="hp-slack-composer-toolbar"><span>B</span><span style="font-style:italic">I</span><span style="text-decoration:underline">U</span><span>·</span><span>🔗</span><span>&lt;/&gt;</span></div>
            <div class="hp-slack-composer-input">Message #${channel}</div>
            <div class="hp-slack-composer-actions"><span>@  #  😊  📎</span><span class="hp-slack-send">▶</span></div>
          </div>
        </div>
      </div>
    `;

    return root;
  }

  function defaultSlackMessages() {
    return [
      { author: 'Maya', t: '10:42', text: "Pulling on the pricing thread one more time. I genuinely think launching flat and revisiting in Q4 is the right move. We don't have the proof points to justify the higher tier and I'd rather get the customers and learn." },
      { author: 'Maya', t: '10:42', text: "I know we keep coming back to this. I'm not trying to relitigate — I just think the risk math is wrong." },
      { author: 'You', t: '10:48', you: true, text: "I hear you. But the first 200 customers set the ceiling. If we anchor low we don't get to reset — we get to apologize." },
      { author: 'You', t: '10:48', you: true, text: "The proof point IS the launch. We need the data from people who'll actually pay the higher number." },
      { author: 'Devon', t: '10:53', text: "Could we A/B at the pricing page? Soft test before we commit either way. Real numbers in 2 weeks.", reactions: [{ e: '➕', n: 1 }] },
      { author: 'You', t: '10:54', you: true, text: "An A/B doesn't fix the anchoring problem. By the time we have signal we've already given up the upper band." },
      { author: 'Maya', t: '10:58', text: "What if we ship flat but keep the higher tier visible as 'coming Q4'? Softens the anchor without the commercial risk." },
      { author: 'You', t: '11:01', you: true, text: "...that could work. Let me sit with it." },
      { author: 'Devon', t: '11:04', text: "Separate thing — I'm still worried about the empty-state for new users on the dashboard ship. We don't have a story for the first 60 seconds." },
      { author: 'You', t: '11:06', you: true, text: "Migration is fine. Two flags, a banner, done. The empty-state is the bigger risk." },
      { author: 'You', t: '11:07', you: true, text: "Let me think about it tonight and bring something to standup tomorrow." },
    ];
  }

  function escape(s) {
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  }

  return { slack };
})();

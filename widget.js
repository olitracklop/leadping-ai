(function() {
  const config = window.LeadPingConfig || {
    clientId: 'test-hvac',
    apiUrl: 'http://localhost:8000',
    businessName: 'Texas Air HVAC',
    primaryColor: '#1e40af',
    greeting: 'Hi! Welcome to Texas Air HVAC. How can I help you today?'
  };

  // Check if client is active before rendering anything
  fetch(`${config.apiUrl}/api/status?client_id=${config.clientId}`)
    .then(r => r.json())
    .then(data => {
      if (!data.active) return;
      initWidget();
    })
    .catch(() => initWidget()); // show widget if check fails

  function initWidget() {
  const config = window.LeadPingConfig || {
    clientId: 'test-hvac',
    apiUrl: 'http://localhost:8000',
    businessName: 'Texas Air HVAC',
    primaryColor: '#1e40af',
    greeting: 'Hi! Welcome to Texas Air HVAC. How can I help you today?'
  };

  let conversationId = null;
  let isOpen = false;
  let proactiveDismissed = false;

  const styles = `
    #lp-widget * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
    #lp-bubble {
      position: fixed; bottom: 24px; right: 24px;
      width: 52px; height: 52px; border-radius: 50%;
      background: ${config.primaryColor};
      cursor: pointer; display: flex;
      align-items: center; justify-content: center;
      box-shadow: 0 2px 12px rgba(0,0,0,0.15);
      z-index: 9999; transition: transform 0.15s ease;
      position: fixed;
    }
    #lp-bubble:hover { transform: scale(1.05); }
    #lp-bubble-wrap {
      position: fixed; bottom: 24px; right: 24px;
      z-index: 9999;
    }
    #lp-bubble {
      width: 52px; height: 52px; border-radius: 50%;
      background: ${config.primaryColor};
      cursor: pointer; display: flex;
      align-items: center; justify-content: center;
      box-shadow: 0 2px 12px rgba(0,0,0,0.15);
      transition: transform 0.15s ease;
      position: relative;
    }
    #lp-bubble:hover { transform: scale(1.05); }
    #lp-badge {
      position: absolute; top: -2px; right: -2px;
      width: 12px; height: 12px; border-radius: 50%;
      background: #ef4444; border: 2px solid white;
    }
    #lp-window {
      position: fixed; bottom: 86px; right: 24px;
      width: 320px; background: white;
      border-radius: 14px;
      border: 1px solid #e2e8f0;
      box-shadow: 0 8px 30px rgba(0,0,0,0.12);
      display: none; flex-direction: column;
      z-index: 9998; overflow: hidden;
      max-height: 480px;
    }
    #lp-window.open { display: flex; }
    #lp-header {
      background: ${config.primaryColor};
      padding: 14px 16px;
      display: flex; align-items: center; gap: 10px;
    }
    #lp-avatar {
      width: 32px; height: 32px; border-radius: 50%;
      background: rgba(255,255,255,0.2);
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }
    #lp-header-text { flex: 1; }
    #lp-header-name {
      font-size: 13px; font-weight: 600;
      color: white; margin: 0;
    }
    #lp-header-status {
      font-size: 11px; color: rgba(255,255,255,0.75); margin: 0;
    }
    #lp-messages {
      flex: 1; overflow-y: auto;
      padding: 14px; display: flex;
      flex-direction: column; gap: 8px;
      min-height: 280px;
    }
    #lp-messages::-webkit-scrollbar { width: 4px; }
    #lp-messages::-webkit-scrollbar-track { background: transparent; }
    #lp-messages::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 4px; }
    .lp-msg {
      max-width: 82%; padding: 9px 12px;
      font-size: 13px; line-height: 1.45;
    }
    .lp-msg.bot {
      background: #f1f5f9; color: #1e293b;
      align-self: flex-start;
      border-radius: 10px 10px 10px 2px;
    }
    .lp-msg.user {
      background: ${config.primaryColor};
      color: white; align-self: flex-end;
      border-radius: 10px 10px 2px 10px;
    }
    #lp-typing {
      padding: 0 14px 8px;
      font-size: 11px; color: #94a3b8;
      display: none;
    }
    #lp-input-row {
      display: flex; padding: 10px;
      border-top: 1px solid #f1f5f9; gap: 8px;
      align-items: center;
    }
    #lp-input {
      flex: 1; padding: 9px 12px;
      border: 1px solid #e2e8f0;
      border-radius: 8px; font-size: 13px;
      outline: none; color: #1e293b;
      background: #f8fafc;
      transition: border-color 0.15s;
    }
    #lp-input:focus { border-color: ${config.primaryColor}; background: white; }
    #lp-send {
      background: ${config.primaryColor};
      color: white; border: none;
      width: 34px; height: 34px;
      border-radius: 8px; cursor: pointer;
      display: flex; align-items: center;
      justify-content: center; flex-shrink: 0;
      transition: opacity 0.15s;
    }
    #lp-send:hover { opacity: 0.9; }
    #lp-send:disabled { opacity: 0.5; cursor: not-allowed; }
    #lp-powered {
      text-align: center; padding: 6px;
      font-size: 10px; color: #cbd5e1;
    }
    #lp-proactive {
      position: fixed; bottom: 90px; right: 84px;
      background: white; border-radius: 12px;
      border: 1px solid #e2e8f0;
      box-shadow: 0 4px 20px rgba(0,0,0,0.1);
      padding: 10px 28px 10px 14px;
      max-width: 220px;
      font-size: 13px; color: #1e293b; line-height: 1.5;
      z-index: 9997; cursor: pointer;
      animation: lp-fadein 0.3s ease both;
    }
    #lp-proactive::after {
      content: '';
      position: absolute; bottom: 16px; right: -6px;
      width: 10px; height: 10px;
      background: white;
      border-right: 1px solid #e2e8f0;
      border-bottom: 1px solid #e2e8f0;
      transform: rotate(-45deg);
    }
    #lp-proactive-close {
      position: absolute; top: 7px; right: 9px;
      font-size: 14px; color: #94a3b8; cursor: pointer;
      line-height: 1; background: none; border: none;
      padding: 0; font-family: inherit;
    }
    @keyframes lp-fadein {
      from { opacity: 0; transform: translateY(6px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `;

  const styleEl = document.createElement('style');
  styleEl.textContent = styles;
  document.head.appendChild(styleEl);

  const widget = document.createElement('div');
  widget.id = 'lp-widget';
  widget.innerHTML = `
    <div id="lp-bubble-wrap">
      <div id="lp-bubble">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
          <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
        </svg>
        <div id="lp-badge"></div>
      </div>
    </div>
    <div id="lp-window">
      <div id="lp-header">
        <div id="lp-avatar">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
            <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
          </svg>
        </div>
        <div id="lp-header-text">
          <p id="lp-header-name">${config.businessName}</p>
          <p id="lp-header-status">Typically replies instantly</p>
        </div>
      </div>
      <div id="lp-messages"></div>
      <div id="lp-typing">Typing...</div>
      <div id="lp-input-row">
        <input id="lp-input" type="text" placeholder="Type a message..." />
        <button id="lp-send">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
            <path d="M2 21l21-9L2 3v7l15 2-15 2z"/>
          </svg>
        </button>
      </div>
      <div id="lp-powered">Powered by LeadPing</div>
    </div>
  `;
  document.body.appendChild(widget);

  const bubbleWrap = document.getElementById('lp-bubble-wrap');
  const bubble = document.getElementById('lp-bubble');
  const badge = document.getElementById('lp-badge');
  const win = document.getElementById('lp-window');
  const messages = document.getElementById('lp-messages');
  const input = document.getElementById('lp-input');
  const sendBtn = document.getElementById('lp-send');
  const typing = document.getElementById('lp-typing');

  function showProactive() {
    if (proactiveDismissed || isOpen) return;

    const popup = document.createElement('div');
    popup.id = 'lp-proactive';
    popup.innerHTML = `
      <button id="lp-proactive-close">&#x2715;</button>
      Have a question? We reply instantly - even after hours.
    `;
    document.body.appendChild(popup);

    badge.style.display = 'block';

    popup.addEventListener('click', function(e) {
      if (e.target.id === 'lp-proactive-close') {
        dismissProactive();
        return;
      }
      dismissProactive();
      openChat();
    });

    document.getElementById('lp-proactive-close').addEventListener('click', function(e) {
      e.stopPropagation();
      dismissProactive();
    });
  }

  function dismissProactive() {
    proactiveDismissed = true;
    const popup = document.getElementById('lp-proactive');
    if (popup) popup.remove();
  }

  function openChat() {
    isOpen = true;
    win.className = 'open';
    badge.style.display = 'none';
    dismissProactive();
    if (messages.children.length === 0) {
      addMessage(config.greeting, 'bot');
    }
    input.focus();
  }

  function addMessage(text, sender) {
    const msg = document.createElement('div');
    msg.className = `lp-msg ${sender}`;
    msg.textContent = text;
    messages.appendChild(msg);
    messages.scrollTop = messages.scrollHeight;
  }

  async function sendMessage() {
    const text = input.value.trim();
    if (!text) return;
    addMessage(text, 'user');
    input.value = '';
    typing.style.display = 'block';
    sendBtn.disabled = true;

    try {
      const res = await fetch(`${config.apiUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: config.clientId,
          message: text,
          conversation_id: conversationId
        })
      });
      const data = await res.json();
      conversationId = data.conversation_id;
      addMessage(data.response, 'bot');
    } catch(e) {
      addMessage('Sorry, something went wrong. Please try again.', 'bot');
    }

    typing.style.display = 'none';
    sendBtn.disabled = false;
    input.focus();
  }

  bubbleWrap.addEventListener('click', () => {
    if (isOpen) {
      isOpen = false;
      win.className = '';
    } else {
      openChat();
    }
  });

  sendBtn.addEventListener('click', sendMessage);
  input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
  });

  // Show proactive popup after 5 seconds
  setTimeout(showProactive, 5000);

} // closes initWidget

})();
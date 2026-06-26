(function () {
  const widgetId = window.widgetId;
  const apiBase = window.widgetApiBase || (location.origin.includes(":3019") ? location.origin : "http://localhost:3019");
  if (!widgetId) {
    console.error("[preaa-widget] window.widgetId must be set before loading widget-loader.js");
    return;
  }

  // Chat UI is rendered by the open-source deep-chat web component:
  // https://github.com/OvidijusParsiunas/deep-chat
  const DEEP_CHAT_SRC = "https://unpkg.com/deep-chat@2/dist/deepChat.bundle.js";

  let open = false;

  // Containers - bubble + panel chrome, deep-chat renders the conversation itself.
  const root = document.createElement("div");
  root.style.cssText = "position:fixed;bottom:20px;right:20px;z-index:2147483647;font-family:system-ui,-apple-system,sans-serif;";
  document.body.appendChild(root);

  const bubble = document.createElement("button");
  bubble.textContent = "💬";
  bubble.style.cssText = "width:56px;height:56px;border-radius:50%;border:none;color:#fff;font-size:24px;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.2);background:#cc0000;";
  root.appendChild(bubble);

  const panel = document.createElement("div");
  panel.style.cssText = "display:none;position:absolute;bottom:70px;right:0;width:360px;height:480px;background:#fff;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,.15);overflow:hidden;flex-direction:column;";
  root.appendChild(panel);

  const header = document.createElement("div");
  header.style.cssText = "padding:14px 16px;color:#fff;font-weight:600;background:#cc0000;";
  panel.appendChild(header);

  const chatContainer = document.createElement("div");
  chatContainer.style.cssText = "flex:1;min-height:0;display:flex;";
  panel.appendChild(chatContainer);

  bubble.addEventListener("click", () => {
    open = !open;
    panel.style.display = open ? "flex" : "none";
  });

  function loadDeepChat() {
    return new Promise((resolve, reject) => {
      if (customElements.get("deep-chat")) {
        resolve();
        return;
      }
      const script = document.createElement("script");
      script.type = "module";
      script.src = DEEP_CHAT_SRC;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Failed to load deep-chat from " + DEEP_CHAT_SRC));
      document.head.appendChild(script);
    });
  }

  // deep-chat's `connect` accepts a custom handler so we can call our own
  // /api/widgets/:id/chat endpoint and adapt its response (plain-text stream
  // or a single { reply } JSON object, see src/app/api/widgets/[id]/chat/route.ts)
  // into deep-chat's onResponse/onClose signal contract.
  function buildChatElement(config) {
    const deepChat = document.createElement("deep-chat");
    deepChat.style.width = "100%";
    deepChat.style.height = "100%";
    deepChat.style.border = "none";
    deepChat.style.borderRadius = "0";

    deepChat.introMessage = { text: config.welcomeMsg || "How can I help?" };

    const primary = config?.themeJson?.primary || "#cc0000";
    deepChat.messageStyles = {
      default: {
        user: { bubble: { backgroundColor: primary, color: "#ffffff" } }
      }
    };

    deepChat.connect = {
      stream: true,
      handler: async (body, signals) => {
        const abortController = new AbortController();
        signals.stopClicked.listener = () => abortController.abort();

        try {
          const messages = body?.messages || [];
          const lastMessage = messages.length > 0 ? messages[messages.length - 1].text : "";

          const res = await fetch(`${apiBase}/api/widgets/${widgetId}/chat`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: lastMessage }),
            signal: abortController.signal
          });

          if (!res.ok) {
            const text = await res.text();
            signals.onResponse({ error: `Request failed (${res.status}): ${text}` });
            signals.onClose();
            return;
          }

          signals.onOpen();

          const contentType = res.headers.get("content-type") || "";
          if (contentType.includes("application/json")) {
            const data = await res.json();
            signals.onResponse({ text: data.reply || "" });
            signals.onClose();
            return;
          }

          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            const chunk = decoder.decode(value, { stream: true });
            if (chunk) signals.onResponse({ text: chunk });
          }
          signals.onClose();
        } catch (err) {
          if (err.name === "AbortError") {
            signals.onClose();
            return;
          }
          signals.onResponse({ error: "Network error: " + err.message });
          signals.onClose();
        }
      }
    };

    return deepChat;
  }

  function applyConfig(config) {
    const primary = config?.themeJson?.primary || "#cc0000";
    bubble.style.background = primary;
    header.style.background = primary;
    header.textContent = config.botName || "Chat";

    loadDeepChat()
      .then(() => {
        chatContainer.appendChild(buildChatElement(config));
      })
      .catch((err) => {
        chatContainer.textContent = "Failed to load chat widget.";
        console.error("[preaa-widget]", err);
      });
  }

  fetch(`${apiBase}/api/widgets/${widgetId}`)
    .then((r) => (r.ok ? r.json() : null))
    .then((config) => {
      if (config) applyConfig(config);
      else header.textContent = "Widget not configured";
    })
    .catch((err) => {
      header.textContent = "Failed to load config";
      console.error("[preaa-widget]", err);
    });
})();

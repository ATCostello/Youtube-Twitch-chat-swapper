// Twitch/YouTube Chat Swapper UI built directly into the YouTube interface...
// Author: Alfthebigheaded

(function () {

  const STORAGE_PREFIX = 'yt-twitch-chat-swapper:';

  function getChannelName() {
    let name = null;
    let link = document.querySelector('ytd-channel-name a, #owner-name a');
    if (link && link.href) {
      let h = link.href.match(/youtube.com\/@([\w\d_\-.]+)/i);
      if (h && h[1]) name = h[1];
      if (!name) {
        let a = link.href.match(/youtube.com\/(c|user|channel)\/([^/?&#]+)/i);
        if (a && a[2]) name = a[2];
      }
    }

    if (!name) {
      let c = document.querySelector('ytd-channel-name, #owner-name a');
      if (c) {
        let txt = c.textContent.trim();
        let at = txt.match(/@([\w\d_\-.]+)/);
        name = at && at[1] ? at[1] : txt.replace(/\s+/g, ' ').split(' ')[0];
      }
    }

    if (!name) {
      let canonical = document.querySelector('link[rel="canonical"]');
      if (canonical && canonical.href) {
        let m = canonical.href.match(/youtube.com\/@([\w\d_\-.]+)/i);
        if (m) name = m[1];
        let a = canonical.href.match(/youtube.com\/(c|user|channel)\/([^/?&#]+)/i);
        if (a) name = a[2];
      }
    }
    return name || '';
  }

  function getOverrideKey(channelName) {
    let ytChannelId = null;
    let link = document.querySelector('ytd-channel-name a, #owner-name a');
    if (link && link.href) {
      let m = link.href.match(/youtube.com\/(user|c|channel|@)([\w\d_\-.]*)/i);
      if (m && m[2]) ytChannelId = m[2];
    }
    return ytChannelId ? `${STORAGE_PREFIX}override_${ytChannelId}` : (channelName ? `${STORAGE_PREFIX}override_${channelName}` : null);
  }

  function isDarkMode() {
    const stored = localStorage.getItem(`${STORAGE_PREFIX}theme`);
    if (stored === 'dark') return true;
    if (stored === 'light') return false;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function getThemeColors() {
    const dark = isDarkMode();
    return {
      dark,
      headerBg: dark ? '#18181b' : '#f9f9f9',
      headerBorder: dark ? '#333' : '#ddd',
      textPrimary: dark ? '#fff' : '#0f0f0f',
      textSecondary: dark ? '#ccc' : '#555',
      textMuted: dark ? '#aaa' : '#666',
      inputBg: dark ? '#232323' : '#fff',
      inputBorder: dark ? '#6337c3' : '#ccc',
      btnBg: dark ? '#222' : '#eee',
      btnBorder: dark ? '#6337c3' : '#ccc',
      btnHoverBg: dark ? '#333' : '#ddd',
      toggleBg: '#9147ff',
      toggleHoverBg: '#772ce8',
      embedBg: dark ? '#18181b' : '#fff',
      resultColor: dark ? '#fff' : '#333',
      checkboxAccent: '#9147ff',
    };
  }

  function styleButton(btn) {
    const c = getThemeColors();
    btn.style.background = c.toggleBg;
    btn.style.color = '#fff';
    btn.style.fontWeight = 'bold';
    btn.style.fontSize = '13px';
    btn.style.padding = '5px 10px';
    btn.style.border = 'none';
    btn.style.borderRadius = '5px';
    btn.style.cursor = 'pointer';
    btn.style.boxShadow = '0 1px 4px #9147ff28';
    btn.style.transition = 'background 0.18s';
    btn.style.marginRight = '2px';
    btn.onmouseover = () => { btn.style.background = c.toggleHoverBg; };
    btn.onmouseout = () => { btn.style.background = c.toggleBg; };
  }

  function applyThemeToElement(el, props) {
    Object.keys(props).forEach(k => { el.style[k] = props[k]; });
  }


  function ensureSecondaryVisible() {
    const secondary = document.getElementById('secondary');
    if (secondary) {
      secondary.removeAttribute('hidden');
      secondary.style.setProperty('display', 'flex', 'important');
      secondary.style.setProperty('width', '400px', 'important');
      secondary.style.setProperty('min-width', '400px', 'important');
      secondary.style.setProperty('max-width', '400px', 'important');
      secondary.style.setProperty('flex-shrink', '0', 'important');
      secondary.style.setProperty('flex-basis', '400px', 'important');
      secondary.style.setProperty('visibility', 'visible', 'important');
      secondary.style.setProperty('height', '100%', 'important');
      secondary.style.setProperty('max-height', 'none', 'important');
      secondary.style.setProperty('min-height', '0', 'important');
      secondary.style.setProperty('overflow', 'visible', 'important');
      secondary.style.setProperty('opacity', '1', 'important');
    }
    const secondaryInner = document.getElementById('secondary-inner');
    if (secondaryInner) {
      secondaryInner.removeAttribute('hidden');
      secondaryInner.style.setProperty('display', 'flex', 'important');
      secondaryInner.style.setProperty('flex-direction', 'column', 'important');
      secondaryInner.style.setProperty('height', '100%', 'important');
      secondaryInner.style.setProperty('max-height', 'none', 'important');
      secondaryInner.style.setProperty('visibility', 'visible', 'important');
      secondaryInner.style.setProperty('overflow', 'hidden', 'important');
      secondaryInner.style.setProperty('opacity', '1', 'important');
    }
    const columns = document.getElementById('columns');
    if (columns) {
      columns.removeAttribute('hidden');
      columns.style.setProperty('display', 'flex', 'important');
      columns.style.setProperty('visibility', 'visible', 'important');
      columns.style.setProperty('height', '100%', 'important');
      columns.style.setProperty('overflow', 'visible', 'important');
      columns.style.setProperty('opacity', '1', 'important');
    }
  }

  function cleanupSwapper() {
    if (window._ytTwitchHeaderObserver) {
      window._ytTwitchHeaderObserver.disconnect();
      window._ytTwitchHeaderObserver = null;
    }
    if (window._ytTwitchTheatreObserver) {
      window._ytTwitchTheatreObserver.disconnect();
      window._ytTwitchTheatreObserver = null;
    }
    if (window._ytTwitchSecondaryObserver) {
      window._ytTwitchSecondaryObserver.disconnect();
      window._ytTwitchSecondaryObserver = null;
    }
    if (window._ytTwitchColumnsObserver) {
      window._ytTwitchColumnsObserver.disconnect();
      window._ytTwitchColumnsObserver = null;
    }
    if (window._ytTwitchNavHandler) {
      document.removeEventListener('yt-navigate-finish', window._ytTwitchNavHandler);
      window._ytTwitchNavHandler = null;
    }
    // Remove our elements
    const ids = ['yt-twitch-header-wrap', 'yt-twitch-resizable', 'yt-twitch-embedbox'];
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.remove();
    });
    // Restore native chat
    const ytChat = document.querySelector('ytd-live-chat-frame');
    if (ytChat) ytChat.style.display = '';
    // Reset secondary column styles
    const secondary = document.getElementById('secondary');
    if (secondary) {
      ['display','width','min-width','max-width','flex-shrink','flex-basis','visibility','height','max-height','min-height','overflow','opacity'].forEach(p => secondary.style.removeProperty(p));
    }
    const secondaryInner = document.getElementById('secondary-inner');
    if (secondaryInner) {
      ['display','flex-direction','height','max-height','visibility','overflow','opacity'].forEach(p => secondaryInner.style.removeProperty(p));
    }
    const columns = document.getElementById('columns');
    if (columns) {
      ['display','visibility','height','overflow','opacity'].forEach(p => columns.style.removeProperty(p));
    }
    const panels = document.getElementById('panels-full-bleed-container');
    if (panels) {
      ['visibility','opacity','overflow'].forEach(p => panels.style.removeProperty(p));
    }
  }

  function buildHeader(channelName, storageKey, onUpdateChannel, chatType) {
    const c = getThemeColors();

    let header = document.createElement('div');
    header.id = 'yt-twitch-header-wrap';
    header.style.width = '100%';
    header.style.background = c.headerBg;
    header.style.borderBottom = `1px solid ${c.headerBorder}`;
    header.style.padding = '14px 12px 10px 12px';
    header.style.display = 'flex';
    header.style.flexDirection = 'column';
    header.style.alignItems = 'center';
    header.style.zIndex = '999';
    header.style.boxSizing = 'border-box';
    header.style.flexShrink = '0';
    header.style.transition = 'background 0.25s, border-color 0.25s';

    const titleRow = document.createElement('div');
    titleRow.style.display = 'flex';
    titleRow.style.width = '100%';
    titleRow.style.alignItems = 'center';
    titleRow.style.marginBottom = '5px';

    const titleLabel = document.createElement('div');
    titleLabel.id = 'yt-twitch-topmsg';
    titleLabel.innerText = chatType === 'twitch' ? 'Twitch Chat' : 'YouTube Chat';
    applyThemeToElement(titleLabel, {
      color: c.textPrimary,
      fontWeight: 'bold',
      fontSize: '17px',
      letterSpacing: '.3px',
      flex: '1 1 auto',
      alignSelf: 'flex-start',
      transition: 'color 0.25s',
    });

    const themeBtn = document.createElement('button');
    themeBtn.id = 'yt-twitch-themebtn';
    themeBtn.textContent = c.dark ? '\u2600' : '\u263E';
    themeBtn.title = 'Toggle dark/light mode';
    applyThemeToElement(themeBtn, {
      marginLeft: '6px',
      background: c.btnBg,
      color: c.textPrimary,
      border: `1px solid ${c.btnBorder}`,
      borderRadius: '50%',
      width: '26px',
      height: '26px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '14px',
      lineHeight: '1',
      cursor: 'pointer',
      transition: 'background 0.25s, color 0.25s, border-color 0.25s',
    });
    themeBtn.onclick = function () {
      localStorage.setItem(`${STORAGE_PREFIX}theme`, isDarkMode() ? 'light' : 'dark');
      cleanupSwapper();
      setTimeout(runSwapper, 100);
    };

    const toggleBtn = document.createElement('button');
    toggleBtn.id = 'yt-twitch-togglebtn';
    toggleBtn.textContent = chatType === 'twitch' ? 'Show YouTube Chat' : 'Show Twitch Chat';
    applyThemeToElement(toggleBtn, {
      marginLeft: '10px',
      background: c.btnBg,
      color: c.textPrimary,
      fontWeight: 'bold',
      border: `1px solid ${c.btnBorder}`,
      borderRadius: '5px',
      padding: '4px 12px',
      fontSize: '13px',
      cursor: 'pointer',
      transition: 'background 0.25s, color 0.25s, border-color 0.25s',
    });

    const collapseBtn = document.createElement('button');
    collapseBtn.innerHTML = '&#9660;';
    collapseBtn.title = 'Show/hide chat controls';
    applyThemeToElement(collapseBtn, {
      marginLeft: '6px',
      background: c.btnBg,
      color: c.textSecondary,
      fontWeight: 'bold',
      border: `1px solid ${c.btnBorder}`,
      borderRadius: '50%',
      width: '26px',
      height: '26px',
      display: chatType === 'twitch' ? 'flex' : 'none',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '14px',
      lineHeight: '1',
      cursor: 'pointer',
      transition: 'background 0.25s, color 0.25s, border-color 0.25s',
    });

    titleRow.appendChild(titleLabel);
    titleRow.appendChild(themeBtn);
    titleRow.appendChild(toggleBtn);
    titleRow.appendChild(collapseBtn);
    header.appendChild(titleRow);

    const controls = document.createElement('div');
    controls.id = 'yt-twitch-collapsible';
    controls.style.width = '100%';
    controls.style.overflow = 'hidden';

    const collKey = `${STORAGE_PREFIX}collapsible-collapsed-` + channelName;
    let collapsed = chatType === 'twitch' && localStorage.getItem(collKey) === 'true';
    controls.style.display = collapsed ? 'none' : (chatType === 'twitch' ? 'block' : 'none');

    collapseBtn.onclick = function () {
      collapsed = !collapsed;
      localStorage.setItem(collKey, collapsed);
      controls.style.display = collapsed ? 'none' : 'block';
      collapseBtn.innerHTML = collapsed ? '&#9650;' : '&#9660;';
    };

    const explain = document.createElement('div');
    explain.innerHTML = "Replace YouTube chat with Twitch chat automatically. <small style='color:" + c.textMuted + "'>(enter a channel to override)</small>";
    applyThemeToElement(explain, {
      color: c.textSecondary,
      fontSize: '14px',
      marginBottom: '7px',
      alignSelf: 'flex-start',
      transition: 'color 0.25s',
    });

    const inputRow = document.createElement('div');
    applyThemeToElement(inputRow, {
      display: 'flex',
      alignItems: 'center',
      gap: '7px',
      marginBottom: '3px',
      alignSelf: 'stretch',
      width: '100%',
      overflow: 'hidden',
      minWidth: '0',
      flexWrap: 'nowrap',
      maxWidth: '100%',
    });

    const label = document.createElement('span');
    label.textContent = 'Channel:';
    applyThemeToElement(label, {
      color: c.textMuted,
      fontSize: '13px',
      marginRight: '2px',
      transition: 'color 0.25s',
    });

    const input = document.createElement('input');
    input.type = 'text';
    input.value = channelName;
    input.placeholder = 'Twitch channel name...';
    applyThemeToElement(input, {
      padding: '4px 8px',
      border: `1px solid ${c.inputBorder}`,
      background: c.inputBg,
      color: c.textSecondary,
      borderRadius: '5px',
      fontSize: '13px',
      flex: '1 1 0',
      minWidth: '0',
      maxWidth: '100%',
      boxSizing: 'border-box',
      overflow: 'hidden',
      transition: 'background 0.25s, color 0.25s, border-color 0.25s',
    });

    const popoutBtn = document.createElement('button');
    popoutBtn.textContent = 'Popout';
    styleButton(popoutBtn);
    popoutBtn.style.flex = '0 1 auto';
    popoutBtn.style.minWidth = '0';
    popoutBtn.style.boxSizing = 'border-box';

    const overrideBtn = document.createElement('button');
    overrideBtn.textContent = 'Override';
    styleButton(overrideBtn);
    overrideBtn.style.flex = '0 1 auto';
    overrideBtn.style.minWidth = '0';
    overrideBtn.style.boxSizing = 'border-box';

    inputRow.appendChild(label);
    inputRow.appendChild(input);
    inputRow.appendChild(overrideBtn);
    inputRow.appendChild(popoutBtn);
    controls.appendChild(explain);
    controls.appendChild(inputRow);

    const resultMsg = document.createElement('div');
    resultMsg.id = 'yt-twitch-resultmsg';
    applyThemeToElement(resultMsg, {
      color: c.resultColor,
      fontSize: '12px',
      marginTop: '4px',
      height: '16px',
      alignSelf: 'flex-start',
      transition: 'color 0.25s',
    });
    controls.appendChild(resultMsg);
    header.appendChild(controls);

    popoutBtn.onclick = function () {
      let ch = input.value.trim();
      if (!ch) {
        resultMsg.textContent = 'Please enter a Twitch channel.';
        resultMsg.style.color = '#ff8c8c';
        return;
      }
      window.open(`https://www.twitch.tv/popout/${ch}/chat?popout=`, '_blank');
      resultMsg.textContent = `Opened chat for: ${ch}`;
      resultMsg.style.color = '#b0ffa0';
      if (onUpdateChannel) onUpdateChannel(ch);
    };

    input.addEventListener('keyup', function (e) {
      if (e.key === 'Enter') popoutBtn.onclick();
    });

    overrideBtn.onclick = function () {
      let ch = input.value.trim();
      if (storageKey) localStorage.setItem(storageKey, ch);
      resultMsg.textContent = `Override saved: ${ch}`;
      resultMsg.style.color = '#b0ffa0';
      if (onUpdateChannel) onUpdateChannel(ch);
    };

    return { header, toggleBtn, titleLabel, input, controls, collapseBtn };
  }

  function isTheatreMode() {
    const wf = document.querySelector('ytd-watch-flexy');
    return wf && wf.hasAttribute('theater');
  }

  function runSwapper() {

    const ytChat = document.querySelector('ytd-live-chat-frame');
    const secondaryInner = document.getElementById('secondary-inner');
    const theatre = isTheatreMode();

    // No live chat on this video — don't show widget
    if (!ytChat && !theatre) {
      cleanupSwapper();
      return;
    }

    // In theatre mode secondary-inner may not exist — that's fine
    if (!secondaryInner && !theatre) {
      if (!window._ytTwitchSwapperPending) {
        window._ytTwitchSwapperPending = true;
        setTimeout(function() {
          window._ytTwitchSwapperPending = false;
          runSwapper();
        }, 1000);
      }
      return;
    }

    let channelName = getChannelName();
    let storageKey = getOverrideKey(channelName);

    if (storageKey && localStorage.getItem(storageKey)) {
      channelName = localStorage.getItem(storageKey);
    }

    const chatTypeKey = `${STORAGE_PREFIX}chat-toggle-` + channelName;
    let chatType = localStorage.getItem(chatTypeKey) || 'youtube';
    let chatHeightKey = `${STORAGE_PREFIX}chat-height-` + channelName;
    let currentChannel = channelName;

    // Hide native chat if present
    if (ytChat) ytChat.style.display = 'none';

    // Force secondary column visible (YouTube collapses it when chat is hidden)
    if (!theatre) ensureSecondaryVisible();

    // Determine host container
    let host;
    if (theatre) {
      host = document.getElementById('panels-full-bleed-container');
      if (host) {
        host.removeAttribute('hidden');
        host.style.setProperty('visibility', 'visible', 'important');
        host.style.setProperty('opacity', '1', 'important');
        host.style.setProperty('overflow', 'visible', 'important');
      }
    } else {
      host = secondaryInner;
    }

    if (!host) return;

    // Create resizeBox first so header can attach to it
    let resizeBox = document.getElementById('yt-twitch-resizable');
    if (!resizeBox) {
      resizeBox = document.createElement('div');
      resizeBox.id = 'yt-twitch-resizable';
      applyThemeToElement(resizeBox, {
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: '0',
      });
    }

    if (theatre) {
      resizeBox.style.position = 'absolute';
      resizeBox.style.top = '0';
      resizeBox.style.left = '0';
      resizeBox.style.right = '0';
      resizeBox.style.bottom = '0';
      resizeBox.style.setProperty('height', 'auto', 'important');
      resizeBox.style.setProperty('min-height', '0', 'important');
      resizeBox.style.setProperty('max-height', 'none', 'important');
      resizeBox.style.setProperty('resize', 'none', 'important');
    } else {
      resizeBox.style.position = 'relative';
      resizeBox.style.top = '';
      resizeBox.style.left = '';
      resizeBox.style.right = '';
      resizeBox.style.bottom = '';
      const savedHeight = localStorage.getItem(chatHeightKey);
      resizeBox.style.setProperty('height', savedHeight || '400px', 'important');
      resizeBox.style.setProperty('min-height', '250px', 'important');
      resizeBox.style.setProperty('max-height', '90vh', 'important');
      resizeBox.style.setProperty('resize', 'vertical', 'important');
    }

    // Insert resizeBox into host
    if (resizeBox.parentNode !== host) {
      host.insertBefore(resizeBox, host.firstChild);
    }

    // Now build and insert the header
    let updateEmbed = (newChannel) => {
      currentChannel = newChannel;
      if (chatType === 'twitch') setChatEmbed('twitch');
    };

    const oldHeader = document.getElementById('yt-twitch-header-wrap');
    if (oldHeader) oldHeader.remove();

    let { header, toggleBtn, titleLabel, input, controls, collapseBtn } = buildHeader(currentChannel, storageKey, updateEmbed, chatType);
    resizeBox.insertBefore(header, resizeBox.firstChild);

    const c = getThemeColors();

    // Embed container
    let embedBox = document.getElementById('yt-twitch-embedbox');
    if (!embedBox) {
      embedBox = document.createElement('div');
      embedBox.id = 'yt-twitch-embedbox';
      applyThemeToElement(embedBox, {
        width: '100%',
        flex: '1 1 0',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
        overflow: 'hidden',
        minHeight: '0',
      });
      resizeBox.appendChild(embedBox);
    }

    function setChatEmbed(type) {
      embedBox.innerHTML = '';
      const iframe = document.createElement('iframe');
      iframe.setAttribute('scrolling', 'no');
      applyThemeToElement(iframe, {
        flex: '1 1 0',
        width: '100%',
        minHeight: '0',
        boxSizing: 'border-box',
        border: 'none',
        background: c.embedBg,
      });
      if (type === 'twitch') {
        let isDark = isDarkMode();
        let parentParam = 'parent=www.youtube.com';
        let url = `https://www.twitch.tv/embed/${currentChannel}/chat?${isDark ? 'darkpopout&' : ''}${parentParam}`;
        iframe.src = url;
      } else {
        let vid = null;
        let m = window.location.href.match(/[?&]v=([\w\-]{11})/);
        if (!m && window.location.pathname.includes('/watch')) {
          let params = new URLSearchParams(window.location.search);
          if (params.has('v')) vid = params.get('v');
        } else if (m) { vid = m[1]; }
        if (!vid) {
          let wf2 = document.querySelector('ytd-watch-flexy');
          if (wf2 && wf2.hasAttribute('video-id')) vid = wf2.getAttribute('video-id');
        }
        if (vid) {
          iframe.src = `https://www.youtube.com/live_chat?v=${vid}&is_popout=1`;
        } else {
          iframe.style.display = 'none';
        }
      }
      embedBox.appendChild(iframe);
    }

    setChatEmbed(chatType);

    function updateToggleLabel() {
      if (chatType === 'twitch') {
        toggleBtn.textContent = 'Show YouTube Chat';
        titleLabel.innerText = 'Twitch Chat';
        const ch = input.value.trim() || channelName;
        const k = `${STORAGE_PREFIX}collapsible-collapsed-` + ch;
        let collapsed = localStorage.getItem(k) === 'true';
        controls.style.display = collapsed ? 'none' : 'block';
        collapseBtn.innerHTML = collapsed ? '&#9650;' : '&#9660;';
        collapseBtn.style.display = 'flex';
      } else {
        toggleBtn.textContent = 'Show Twitch Chat';
        titleLabel.innerText = 'YouTube Chat';
        controls.style.display = 'none';
        collapseBtn.style.display = 'none';
      }
    }

    updateToggleLabel();

    toggleBtn.onclick = function () {
      chatType = (chatType === 'twitch') ? 'youtube' : 'twitch';
      setChatEmbed(chatType);
      localStorage.setItem(chatTypeKey, chatType);
      updateToggleLabel();
    };

    if (!resizeBox._ytTwitchResizeBound) {
      resizeBox._ytTwitchResizeBound = true;
      resizeBox.addEventListener('mouseup', function () {
        localStorage.setItem(chatHeightKey, resizeBox.style.height);
      });
      resizeBox.addEventListener('touchend', function () {
        localStorage.setItem(chatHeightKey, resizeBox.style.height);
      });
    }

    // Observer: keep fighting YouTube when it tries to collapse #secondary
    if (window._ytTwitchSecondaryObserver) {
      window._ytTwitchSecondaryObserver.disconnect();
    }
    const secondary = document.getElementById('secondary');
    if (secondary) {
      window._ytTwitchSecondaryObserver = new MutationObserver(function() {
        ensureSecondaryVisible();
      });
      window._ytTwitchSecondaryObserver.observe(secondary, { attributes: true, attributeFilter: ['style', 'hidden', 'class'] });
      const secondaryInnerEl = document.getElementById('secondary-inner');
      if (secondaryInnerEl) {
        window._ytTwitchSecondaryObserver.observe(secondaryInnerEl, { attributes: true, attributeFilter: ['style', 'hidden'] });
      }
    }

    // Observer: keep fighting YouTube when it tries to collapse #columns
    if (window._ytTwitchColumnsObserver) {
      window._ytTwitchColumnsObserver.disconnect();
    }
    const columns = document.getElementById('columns');
    if (columns) {
      window._ytTwitchColumnsObserver = new MutationObserver(function() {
        ensureSecondaryVisible();
      });
      window._ytTwitchColumnsObserver.observe(columns, { attributes: true, attributeFilter: ['style', 'hidden', 'class'] });
    }

    // Theatre mode observer — re-run when user toggles theatre
    if (window._ytTwitchTheatreObserver) {
      window._ytTwitchTheatreObserver.disconnect();
    }
    const watchFlexy = document.querySelector('ytd-watch-flexy');
    if (watchFlexy) {
      window._ytTwitchTheatreObserver = new MutationObserver(function () {
        cleanupSwapper();
        setTimeout(runSwapper, 300);
      });
      window._ytTwitchTheatreObserver.observe(watchFlexy, { attributes: true, attributeFilter: ['theater'] });
    }

    console.log('[TwitchChatSwapper] Host:', host.id || host.tagName, '| Theatre:', theatre);
  }

  // --- Navigation detection ---
  function onNavigate() {
    window._ytTwitchCleaningUp = true;
    cleanupSwapper();
    window._ytTwitchCleaningUp = false;
    lastUrl = location.href;
    setTimeout(runSwapper, 2000);
  }

  let lastUrl = location.href;

  if (!window._ytTwitchSwapperInterval) {
    window._ytTwitchSwapperInterval = setInterval(function () {
      if (location.href !== lastUrl) {
        onNavigate();
      }
    }, 1000);
  }

  if (!window._ytTwitchNavBound) {
    window._ytTwitchNavBound = true;
    document.addEventListener('yt-navigate-finish', onNavigate);
  }

  if (!window._ytTwitchSwapperLoaded) {
    window._ytTwitchSwapperLoaded = true;
    setTimeout(runSwapper, 5000);
  }
})();

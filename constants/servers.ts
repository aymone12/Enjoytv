export interface StreamSource {
  serverIndex: number;
  name:        string;
  title:       string;
  url:         string;
  quality:     string;
  status:      'untried' | 'loading' | 'working' | 'failed';
}

export const MOVIE_SERVERS: Array<(id: number) => StreamSource> = [
  (id) => ({ serverIndex: 0, name: 'VidSrc CC',  title: '⭐ Best · Recommended', quality: 'best', status: 'untried',
             url: `https://vidsrc.cc/v2/embed/movie/${id}` }),
  (id) => ({ serverIndex: 1, name: 'VidSrc XYZ', title: 'HD · Fast',             quality: '1080p', status: 'untried',
             url: `https://vidsrc.xyz/embed/movie/${id}` }),
  (id) => ({ serverIndex: 2, name: 'VidSrc TO',  title: 'HD · Reliable',         quality: '1080p', status: 'untried',
             url: `https://vidsrc.to/embed/movie/${id}` }),
  (id) => ({ serverIndex: 3, name: 'VidSrc ME',  title: 'HD · Mirror',           quality: '1080p', status: 'untried',
             url: `https://vidsrc.me/embed/movie/${id}` }),
  (id) => ({ serverIndex: 4, name: 'MoviesAPI',  title: 'HD · Alternative',      quality: '720p',  status: 'untried',
             url: `https://moviesapi.club/movie/${id}` }),
  (id) => ({ serverIndex: 5, name: 'MultiEmbed', title: 'SD · Backup',           quality: '720p',  status: 'untried',
             url: `https://multiembed.mov/?video_id=${id}&tmdb=1` }),
  (id) => ({ serverIndex: 6, name: '2Embed',     title: 'SD · Fallback',         quality: 'sd',    status: 'untried',
             url: `https://www.2embed.stream/embed/movie/${id}` }),
  (id) => ({ serverIndex: 7, name: 'Videasy',    title: 'SD · Last Resort',      quality: 'sd',    status: 'untried',
             url: `https://player.videasy.net/movie/${id}` }),
];

export const TV_SERVERS: Array<(id: number, s: number, e: number) => StreamSource> = [
  (id, s, e) => ({ serverIndex: 0, name: 'VidSrc CC',  title: '⭐ Best · Recommended', quality: 'best', status: 'untried',
                   url: `https://vidsrc.cc/v2/embed/tv/${id}/${s}/${e}` }),
  (id, s, e) => ({ serverIndex: 1, name: 'VidSrc XYZ', title: 'HD · Fast',             quality: '1080p', status: 'untried',
                   url: `https://vidsrc.xyz/embed/tv/${id}/${s}/${e}` }),
  (id, s, e) => ({ serverIndex: 2, name: 'VidSrc TO',  title: 'HD · Reliable',         quality: '1080p', status: 'untried',
                   url: `https://vidsrc.to/embed/tv/${id}/${s}/${e}` }),
  (id, s, e) => ({ serverIndex: 3, name: 'VidSrc ME',  title: 'HD · Mirror',           quality: '1080p', status: 'untried',
                   url: `https://vidsrc.me/embed/tv/${id}/${s}/${e}` }),
  (id, s, e) => ({ serverIndex: 4, name: 'MoviesAPI',  title: 'HD · Alternative',      quality: '720p',  status: 'untried',
                   url: `https://moviesapi.club/tv/${id}-${s}-${e}` }),
  (id, s, e) => ({ serverIndex: 5, name: 'MultiEmbed', title: 'SD · Backup',           quality: '720p',  status: 'untried',
                   url: `https://multiembed.mov/?video_id=${id}&tmdb=1&s=${s}&e=${e}` }),
  (id, s, e) => ({ serverIndex: 6, name: '2Embed',     title: 'SD · Fallback',         quality: 'sd',    status: 'untried',
                   url: `https://www.2embed.stream/embed/tv/${id}&s=${s}&e=${e}` }),
  (id, s, e) => ({ serverIndex: 7, name: 'Videasy',    title: 'SD · Last Resort',      quality: 'sd',    status: 'untried',
                   url: `https://player.videasy.net/tv/${id}/${s}/${e}` }),
];

export const ALWAYS_ALLOWED = [
  'vidsrc', 'moviesapi', 'multiembed', '2embed', 'videasy',
  'jwplatform', 'jwpsrv', 'cloudflare', 'akamai', 'fastly',
  'googlevideo', 'youtube', 'embed', 'cdn', 'static', 'tmdb',
];

export const ALWAYS_BLOCKED = [
  'doubleclick', 'googlesyndication', 'adnxs', 'adsystem', 'adtechus',
  'clickadu', 'adsterra', 'propellerads', 'exoclick', 'trafficjunky',
  'popcash', 'popads', 'taboola', 'outbrain', 'mgid',
  'popup', 'popunder', 'redirect.php', 'click.php', 'go.php', 'track.php',
  '/ads/', '/ad/', '/adv/', '/banner/',
  'casino', 'betting', 'adult', 'xxx', 'porn', 'affiliate',
  'install', 'download-now', 'survey', 'winner', 'prize',
  // Additional aggressive ad/popup blockers
  'window.open', 'eval(', 'eval ', 'debugger',
  'setTimeout(function(){window', 'setInterval(function(){window',
  'atob(', 'btoa(', 'Function(', 'constructor',
  'yandex', 'vk.com', 'ok.ru', 'mail.ru',
  'juicyads', 'ero-advertising', 'chaturbate', 'bonga',
  'clicksvenue', 'hilltopads', 'ad-maven', 'richads',
  'onclick', 'onmousedown', 'onmouseup', 'ontouchstart',
  'data:text/html', 'javascript:', 'blob:', 'about:blank',
  'popup.html', 'new_window', 'openWindow', 'createPopup',
  'target="_blank"', 'target=_blank',
];

export const AD_BLOCK_JS = `
(function() {
  'use strict';
  
  // Kill all popup mechanisms - AGGRESSIVE
  var noop = function() { return null; };
  var noopObj = function() { return { focus: noop, blur: noop, close: noop, closed: true, location: { href: '', replace: noop, assign: noop }, document: {}, postMessage: noop }; };
  
  window.open = noopObj;
  window.alert = noop;
  window.confirm = function() { return false; };
  window.prompt = function() { return null; };
  window.showModalDialog = noopObj;
  window.showModelessDialog = noopObj;
  window.print = noop;
  window.moveTo = noop;
  window.moveBy = noop;
  window.resizeTo = noop;
  window.resizeBy = noop;
  
  // Block eval and other code execution
  window.eval = function() { return null; };
  window.Function = function() { return noop; };
  
  // Block notifications
  if (window.Notification) {
    window.Notification.requestPermission = function() { return Promise.resolve('denied'); };
    window.Notification.permission = 'denied';
  }
  
  // Block beforeunload to prevent "Are you sure you want to leave?" popups
  window.onbeforeunload = null;
  window.addEventListener('beforeunload', function(e) { e.preventDefault(); e.returnValue = undefined; });
  
  // Block history manipulation
  var origPushState = history.pushState;
  var origReplaceState = history.replaceState;
  history.pushState = function() { try { return origPushState.apply(history, arguments); } catch(e) {} };
  history.replaceState = function() { try { return origReplaceState.apply(history, arguments); } catch(e) {} };
  
  // Prevent meta refresh redirects
  var metaRefresh = document.querySelector('meta[http-equiv="refresh"]');
  if (metaRefresh) metaRefresh.remove();
  
  // Block common ad/popup click handlers
  document.addEventListener('click', function(e) {
    var target = e.target;
    while (target && target !== document.body) {
      if (target.tagName === 'A') {
        var href = target.getAttribute('href') || '';
        if (href.indexOf('javascript:') === 0 || href.indexOf('data:') === 0 || target.getAttribute('target') === '_blank') {
          e.preventDefault();
          e.stopPropagation();
          return false;
        }
      }
      target = target.parentElement;
    }
  }, true);
  
  // Remove all event listeners that could trigger popups
  var origAddEventListener = window.addEventListener;
  window.addEventListener = function(type, fn, options) {
    if (type === 'popstate' || type === 'beforeunload') return;
    return origAddEventListener.call(window, type, fn, options);
  };
  
  // Ad removal selectors
  var ADS = [
    '[class*="ad-"],[class*="ads-"],[class*="_ad"],[id*="ad-"],[id*="ads-"],[id*="google_ads"]',
    '[class*="popup"],[class*="modal"],[class*="overlay"],[id*="popup"],[id*="modal"]',
    '[class*="banner"],[class*="sponsored"],[data-ad],[data-ad-slot]',
    'ins.adsbygoogle,iframe[src*="ads"],iframe[src*="doubleclick"],iframe[src*="googleads"]',
    '[class*="clickadu"],[class*="adsterra"],[class*="propeller"],[class*="popunder"]',
    '[onclick*="window.open"],[onclick*="popup"],[onclick*="redirect"]',
    'a[target="_blank"][rel*="nofollow"],a[href^="javascript:"],a[href^="data:"]',
    '[class*="notification"][class*="permission"],[class*="subscribe"],[class*="push"]',
  ];
  
  function clean() {
    ADS.forEach(function(s) {
      try { 
        document.querySelectorAll(s).forEach(function(el) {
          if (el.tagName==='VIDEO'||el.tagName==='CANVAS') return;
          if (el.closest('[class*="player"]')||el.closest('[class*="video"]')||el.closest('video')) return;
          el.style.cssText='display:none!important;visibility:hidden!important;pointer-events:none!important;opacity:0!important;z-index:-9999!important;';
          el.removeAttribute('onclick');
          el.removeAttribute('onmousedown');
          el.removeAttribute('onmouseup');
        }); 
      } catch(e) {}
    });
    
    // Kill high z-index overlays
    try { 
      document.querySelectorAll('*').forEach(function(el) {
        try {
          var style = getComputedStyle(el);
          var z = parseInt(style.zIndex || '0');
          var pos = style.position;
          var pointer = style.pointerEvents;
          if ((z > 1000 || z === 'auto' && el.style.zIndex) && (pos === 'fixed' || pos === 'absolute') && el.tagName !== 'VIDEO' && !el.querySelector('video') && !el.closest('video')) {
            el.style.display = 'none';
          }
          // Block click-jacking transparent overlays
          if (pointer !== 'none' && style.opacity === '0' && (pos === 'fixed' || pos === 'absolute')) {
            el.style.pointerEvents = 'none';
          }
        } catch(e){}
      }); 
    } catch(e){}
    
    // Prevent any new meta refresh
    var metas = document.querySelectorAll('meta[http-equiv="refresh"]');
    metas.forEach(function(m) { m.remove(); });
  }
  
  clean();
  setInterval(clean, 500);
  
  // Watch for dynamically added content
  var observer = new MutationObserver(function(mutations) {
    mutations.forEach(function(mutation) {
      if (mutation.addedNodes.length > 0) {
        setTimeout(clean, 10);
      }
    });
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
  
  // Override setTimeout and setInterval to catch popup timers
  var origSetTimeout = window.setTimeout;
  var origSetInterval = window.setInterval;
  var blockedPatterns = ['window.open', 'popup', 'redirect', 'location.href', 'location.replace'];
  
  window.setTimeout = function(fn, delay) {
    if (typeof fn === 'string') {
      var fnStr = fn.toLowerCase();
      for (var i = 0; i < blockedPatterns.length; i++) {
        if (fnStr.indexOf(blockedPatterns[i]) !== -1) return null;
      }
    }
    return origSetTimeout.apply(window, arguments);
  };
  
  window.setInterval = function(fn, delay) {
    if (typeof fn === 'string') {
      var fnStr = fn.toLowerCase();
      for (var i = 0; i < blockedPatterns.length; i++) {
        if (fnStr.indexOf(blockedPatterns[i]) !== -1) return null;
      }
    }
    return origSetInterval.apply(window, arguments);
  };
  
})();true;
`;

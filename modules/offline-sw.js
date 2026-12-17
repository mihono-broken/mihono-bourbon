/* ==========================================================================
   Mihono Bourbon — Service Worker Registration & Offline/Update Toast
   Exposes window.MBSw = { isRegistered, isOnline }
   ========================================================================== */

(() => {
  'use strict';

  const SW_URL = './sw.js';

  let registered = false;
  let waitingWorker = null;
  let refreshing = false;
  let toastEl = null;
  let currentMode = null; // 'offline' | 'update' | null

  function isRegistered() {
    return registered;
  }

  function isOnline() {
    return typeof navigator !== 'undefined' ? navigator.onLine !== false : true;
  }

  function canRegisterSW() {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') {
      return false;
    }
    const protocol = window.location && window.location.protocol;
    const isHttp = protocol === 'http:' || protocol === 'https:';
    return isHttp && 'serviceWorker' in navigator;
  }

  function ensureToast() {
    if (toastEl && toastEl.isConnected) {
      return toastEl;
    }
    if (!document.body) {
      return null;
    }

    const el = document.createElement('div');
    el.className = 'osw-toast';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.setAttribute('aria-atomic', 'true');
    el.hidden = true;
    document.body.appendChild(el);
    toastEl = el;
    return el;
  }

  function hideToast() {
    currentMode = null;
    if (!toastEl) return;
    toastEl.classList.remove('osw-toast--visible');
    const el = toastEl;
    window.setTimeout(() => {
      if (currentMode === null && el) {
        el.hidden = true;
      }
    }, 260);
  }

  function showToast(mode, message, options) {
    const el = ensureToast();
    if (!el) return;

    const opts = options || {};
    currentMode = mode;

    el.className = `osw-toast osw-toast--${mode}`;
    el.textContent = '';

    const dot = document.createElement('span');
    dot.className = 'osw-dot';
    dot.setAttribute('aria-hidden', 'true');

    const msg = document.createElement('span');
    msg.className = 'osw-msg';
    msg.textContent = message;

    el.appendChild(dot);
    el.appendChild(msg);

    if (opts.actionLabel && typeof opts.onAction === 'function') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'osw-btn';
      btn.textContent = opts.actionLabel;
      btn.addEventListener('click', () => {
        btn.disabled = true;
        opts.onAction();
      });
      el.appendChild(btn);
    }

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'osw-close';
    closeBtn.setAttribute('aria-label', 'Dismiss notification');
    closeBtn.textContent = '\u00d7';
    closeBtn.addEventListener('click', hideToast);
    el.appendChild(closeBtn);

    el.hidden = false;
    window.requestAnimationFrame(() => {
      if (currentMode === mode) {
        el.classList.add('osw-toast--visible');
      }
    });
  }

  function showOfflineToast() {
    showToast('offline', 'OFFLINE MODE // CACHED ARCHIVE ACTIVE');
  }

  function triggerUpdateReload() {
    if (waitingWorker) {
      waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    } else {
      window.location.reload();
    }
  }

  function showUpdateToast(worker) {
    waitingWorker = worker || waitingWorker;
    showToast('update', 'ARCHIVE UPDATE READY', {
      actionLabel: 'Reload',
      onAction: triggerUpdateReload
    });
  }

  function attachUpdateListeners(registration) {
    if (!registration) return;

    if (registration.waiting && navigator.serviceWorker.controller) {
      showUpdateToast(registration.waiting);
    }

    registration.addEventListener('updatefound', () => {
      const installing = registration.installing;
      if (!installing) return;

      installing.addEventListener('statechange', () => {
        if (
          installing.state === 'installed' &&
          navigator.serviceWorker.controller
        ) {
          showUpdateToast(registration.waiting || installing);
        }
      });
    });
  }

  function registerSW() {
    if (!canRegisterSW()) {
      return;
    }

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    });

    navigator.serviceWorker
      .register(SW_URL)
      .then((registration) => {
        registered = true;
        attachUpdateListeners(registration);
      })
      .catch(() => {
        registered = false;
      });
  }

  function bindConnectivityListeners() {
    window.addEventListener('offline', () => {
      showOfflineToast();
    });

    window.addEventListener('online', () => {
      if (currentMode === 'offline') {
        hideToast();
      }
    });

    if (!isOnline()) {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', showOfflineToast, {
          once: true
        });
      } else {
        showOfflineToast();
      }
    }
  }

  // Expose public API immediately
  window.MBSw = {
    isRegistered,
    isOnline
  };

  bindConnectivityListeners();

  if (document.readyState === 'complete') {
    registerSW();
  } else {
    window.addEventListener('load', registerSW, { once: true });
  }
})();

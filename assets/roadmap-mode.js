/* Homepage roadmap mode switcher (Dedicated vs Full) & Dedicated Roadmap checklist persistence. */
(function () {
  'use strict';

  var MODE_KEY = 'sdb-roadmap-mode-v1';
  var PROGRESS_KEY = 'sdb-dedicated-progress-v1';

  function safeStorage() {
    try { return window.localStorage; } catch (_) { return null; }
  }

  function validMode(value) {
    return value === 'dedicated' || value === 'full';
  }

  function mountHomeSwitcher() {
    var root = document.querySelector('[data-roadmap-switcher]');
    if (!root || root.dataset.mounted) return;
    var storage = safeStorage();
    var tablist = root.querySelector('[role="tablist"]');
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[data-roadmap-tab]'));
    var panels = Array.prototype.slice.call(root.querySelectorAll('[data-roadmap-panel]'));
    if (!tablist || !tabs.length || !panels.length) return;

    function initialMode() {
      var param = new URLSearchParams(window.location.search).get('mode');
      if (validMode(param)) return param;
      try {
        var saved = storage && storage.getItem(MODE_KEY);
        if (validMode(saved)) return saved;
      } catch (_) {}
      return 'dedicated';
    }

    function applyMode(mode) {
      var active = validMode(mode) ? mode : 'dedicated';
      tabs.forEach(function (tab) {
        var selected = tab.getAttribute('data-roadmap-tab') === active;
        tab.setAttribute('aria-selected', String(selected));
        tab.setAttribute('tabindex', selected ? '0' : '-1');
      });
      panels.forEach(function (panel) {
        var matches = panel.getAttribute('data-roadmap-panel') === active;
        panel.hidden = !matches;
      });
      if (storage) {
        try { storage.setItem(MODE_KEY, active); } catch (_) {}
      }
    }

    tabs.forEach(function (tab, index) {
      var panel = document.getElementById(tab.getAttribute('aria-controls'));
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      tab.addEventListener('click', function () {
        applyMode(tab.getAttribute('data-roadmap-tab'));
      });
      tab.addEventListener('keydown', function (event) {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        var next = tabs[(index + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        next.focus();
        applyMode(next.getAttribute('data-roadmap-tab'));
      });
    });

    applyMode(initialMode());
    tablist.hidden = false;
    root.dataset.mounted = 'true';
  }

  function mountDedicatedChecklist() {
    var root = document.querySelector('[data-dedicated-roadmap]');
    if (!root || root.dataset.mounted) return;
    root.dataset.mounted = 'true';

    var storage = safeStorage();
    var boxes = Array.prototype.slice.call(root.querySelectorAll('input[type="checkbox"][data-track-id]'));
    var countEl = root.querySelector('[data-dedicated-count]');
    var barEl = root.querySelector('[data-dedicated-bar]');
    var fillEl = root.querySelector('[data-dedicated-fill]');
    var resetBtn = root.querySelector('[data-dedicated-reset]');
    if (!boxes.length) return;

    function readState() {
      if (!storage) return {};
      try {
        var parsed = JSON.parse(storage.getItem(PROGRESS_KEY) || '{}');
        return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
      } catch (_) {
        return {};
      }
    }

    function writeState(state) {
      if (!storage) return;
      try { storage.setItem(PROGRESS_KEY, JSON.stringify(state)); } catch (_) {}
    }

    function render() {
      var done = 0;
      boxes.forEach(function (box) {
        if (box.checked) done += 1;
        var row = box.closest('li');
        if (row) row.classList.toggle('is-checked', box.checked);
      });
      var total = boxes.length;
      var pct = total ? Math.round((done / total) * 100) : 0;
      if (countEl) countEl.textContent = done + ' / ' + total + ' completed (' + pct + '%)';
      if (barEl) barEl.setAttribute('aria-valuenow', String(pct));
      if (fillEl) fillEl.style.width = pct + '%';
      Array.prototype.forEach.call(root.querySelectorAll('.roadmap-week[data-week]'), function (section) {
        var weekBoxes = section.querySelectorAll('input[type="checkbox"][data-track-id]');
        var weekDone = 0;
        Array.prototype.forEach.call(weekBoxes, function (box) {
          if (box.checked) weekDone += 1;
        });
        var weekTotal = weekBoxes.length;
        var weekPct = weekTotal ? Math.round((weekDone / weekTotal) * 100) : 0;
        var weekCount = section.querySelector('[data-week-count]');
        var weekFill = section.querySelector('[data-week-fill]');
        if (weekCount) weekCount.textContent = weekDone + ' / ' + weekTotal + ' done (' + weekPct + '%)';
        if (weekFill) weekFill.style.width = weekPct + '%';
      });
    }

    var saved = readState();
    boxes.forEach(function (box) {
      var id = box.getAttribute('data-track-id');
      box.checked = Boolean(saved[id]);
      box.addEventListener('change', function () {
        var next = readState();
        if (box.checked) next[id] = true;
        else delete next[id];
        writeState(next);
        render();
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        boxes.forEach(function (box) { box.checked = false; });
        writeState({});
        render();
      });
    }

    render();
  }

  function mountCurrentWeek() {
    var root = document.querySelector('[data-dedicated-roadmap][data-roadmap-start]');
    if (!root) return;
    var callout = root.querySelector('[data-roadmap-now]');
    var start = root.getAttribute('data-roadmap-start');
    if (!callout || !/^\d{4}-\d{2}-\d{2}$/.test(start || '')) return;
    var startMs = Date.parse(start + 'T00:00:00Z');
    if (!isFinite(startMs)) return;
    var today = new Date();
    var todayMs = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
    var week = Math.floor((todayMs - startMs) / 604800000) + 1;
    if (week < 1) week = 1;
    if (week > 6) week = 6;
    var card = root.querySelector('[data-week-card="' + week + '"]');
    var label = callout.querySelector('[data-roadmap-now-label]');
    if (label && card) {
      label.textContent = card.getAttribute('data-week-title') || label.textContent;
    }
    [
      ['[data-roadmap-now-chapters]', '#week-' + week, 'Open Week ' + week],
      ['[data-roadmap-now-lab]', '#slotledger-week-' + week, 'Week ' + week + ' lab'],
      ['[data-roadmap-now-evidence]', '#role-match-week-' + week, 'Week ' + week + ' job evidence']
    ].forEach(function (target) {
      var link = callout.querySelector(target[0]);
      if (!link) return;
      link.setAttribute('href', target[1]);
      link.textContent = target[2];
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-week-card]'), function (overview) {
      var isCurrent = overview.getAttribute('data-week-card') === String(week);
      overview.classList.toggle('is-current', isCurrent);
      var kicker = overview.querySelector('.dedicated-card-kicker');
      if (kicker) {
        var base = 'Week ' + overview.getAttribute('data-week-card');
        kicker.textContent = isCurrent ? base + ' · current' : base;
      }
    });
    Array.prototype.forEach.call(root.querySelectorAll('.roadmap-week[data-week]'), function (section) {
      section.classList.toggle('is-current', section.getAttribute('data-week') === String(week));
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-week-link]'), function (link) {
      link.classList.toggle('is-current', link.getAttribute('data-week-link') === String(week));
    });
  }

  function openDetailsForHash() {
    if (!window.location.hash) return;
    var target = document.getElementById(window.location.hash.slice(1));
    if (!target) return;
    var node = target;
    while (node) {
      if (node.tagName === 'DETAILS') node.open = true;
      node = node.parentElement;
    }
  }

  function buildMockInterviewPrompt(topic, source) {
    var cleanTopic = (topic || document.title || 'Current Topic').trim();
    var cleanSource = (source || window.location.pathname || '/').trim();
    return [
      '[MOCK-INTERVIEW] Topic: ' + cleanTopic + ' | Source: ' + cleanSource + ' | Role: Startup & Europe Full-Stack (TS/React/Node/Postgres)',
      'Mode: Concept + Hard Production Edge Case + Communication Assessment.',
      'Instructions: Ask me 1 realistic interview question at a time. Push back when my answer is vague, hand-wavy, or misses a failure mode. After 4-5 questions, grade me out of 10 on: (1) Technical Accuracy, (2) Engineering Depth & Trade-offs, (3) Communication Clarity & Structure (conciseness, thinking aloud, stating assumptions first), and give exact fixes.'
    ].join('\n');
  }

  function copyPromptText(text, onDone) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(function () { onDone(true); }, function () { fallbackCopy(text, onDone); });
      return;
    }
    fallbackCopy(text, onDone);
  }

  function fallbackCopy(text, onDone) {
    try {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', 'true');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      var ok = document.execCommand && document.execCommand('copy');
      document.body.removeChild(area);
      onDone(Boolean(ok));
    } catch (_) {
      onDone(false);
    }
  }

  function bindMockButton(btn, topic, source) {
    if (!btn || btn.dataset.mockBound) return;
    btn.dataset.mockBound = 'true';
    var defaultLabel = btn.textContent;
    btn.addEventListener('click', function () {
      var promptText = buildMockInterviewPrompt(topic, source);
      var panel = btn.closest ? btn.closest('.roadmap-panel') : null;
      var statusEl = (panel && panel.querySelector('[data-mock-status]')) || document.querySelector('[data-mock-status]');
      copyPromptText(promptText, function (copied) {
        btn.textContent = copied ? 'Copied [MOCK-INTERVIEW] — paste in chat' : 'Ready — copy from protocol box';
        btn.classList.add('is-copied');
        if (statusEl) {
          statusEl.textContent = copied
            ? 'Copied [MOCK-INTERVIEW] prompt for "' + topic + '". Paste it directly in chat to start your mock interview & communication assessment.'
            : promptText;
        }
        window.setTimeout(function () {
          btn.textContent = defaultLabel;
          btn.classList.remove('is-copied');
        }, 2600);
      });
    });
  }

  function mountMockInterviewTriggers() {
    var explicit = Array.prototype.slice.call(document.querySelectorAll('[data-mock-topic]'));
    explicit.forEach(function (btn) {
      var topic = btn.getAttribute('data-mock-topic');
      var source = btn.getAttribute('data-mock-source') || window.location.pathname;
      bindMockButton(btn, topic, source);
    });

    // Automatically attach a compact "Mock Interview Me" button to every study chapter page.
    var meta = document.querySelector('.reader-meta');
    var heading = document.querySelector('.post-content h1, .post-header .post-title');
    if (meta && heading && !meta.querySelector('[data-mock-trigger="chapter"]')) {
      var topicText = (heading.textContent || '').replace(/#$/, '').trim();
      if (topicText) {
        var chipBtn = document.createElement('button');
        chipBtn.type = 'button';
        chipBtn.className = 'mock-interview-btn mock-interview-chip';
        chipBtn.setAttribute('data-mock-trigger', 'chapter');
        chipBtn.textContent = 'Mock Interview Me [Tag]';
        chipBtn.title = 'Copy [MOCK-INTERVIEW] prompt for this chapter to test technical depth and communication';
        meta.appendChild(chipBtn);
        bindMockButton(chipBtn, topicText, window.location.pathname);
      }
    }
  }

  window.StudyMockInterview = {
    buildPrompt: buildMockInterviewPrompt
  };

  document.addEventListener('DOMContentLoaded', function () {
    mountHomeSwitcher();
    mountDedicatedChecklist();
    mountCurrentWeek();
    mountMockInterviewTriggers();
    openDetailsForHash();
  });
  window.addEventListener('hashchange', openDetailsForHash);
})();

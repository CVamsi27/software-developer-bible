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

  function currentIstDate() {
    return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date());
  }

  function readSavedProgress(storage, onError) {
    if (!storage) {
      if (onError) onError();
      return {};
    }
    try {
      var parsed = JSON.parse(storage.getItem(PROGRESS_KEY) || '{}');
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch (_) {
      if (onError) onError();
      return {};
    }
  }

  function watchProgress(storage, refresh) {
    if (!storage) return;
    window.addEventListener('storage', function (event) {
      if (event.storageArea === storage && (event.key === PROGRESS_KEY || event.key === null)) refresh();
    });
    window.addEventListener('pageshow', function (event) {
      if (event.persisted) refresh();
    });
  }

  function hydrateHomeProgress(root, storage) {
    var panel = root.querySelector('#panel-dedicated');
    if (!panel) return;
    var items = Array.prototype.slice.call(panel.querySelectorAll('[data-home-week]'));
    if (!items.length) return;

    var startStr = panel.getAttribute('data-roadmap-start') || '';
    var currentWeek = 0;
    if (/^\d{4}-\d{2}-\d{2}$/.test(startStr)) {
      var today = currentIstDate();
      var diffDays = Math.floor((Date.parse(today + 'T00:00:00Z') - Date.parse(startStr + 'T00:00:00Z')) / 86400000);
      if (diffDays >= 0 && diffDays < items.length * 7) {
        currentWeek = Math.floor(diffDays / 7) + 1;
      }
    }

    var saved = readSavedProgress(storage);
    var sessionSuffixes = ['1', '2', '3', '4', '5', 'review'];
    var totalSessions = items.length * sessionSuffixes.length;
    var totalDone = 0;
    var weekCounts = {};
    var firstIncompleteWeek = 0;

    items.forEach(function (item) {
      var weekNum = Number(item.getAttribute('data-home-week'));
      if (!Number.isInteger(weekNum) || weekNum < 1) return;
      var done = 0;
      sessionSuffixes.forEach(function (suffix) {
        if (saved['session-' + weekNum + '-' + suffix]) done += 1;
      });
      weekCounts[weekNum] = done;
      totalDone += done;
      if (!firstIncompleteWeek && done < sessionSuffixes.length) {
        firstIncompleteWeek = weekNum;
      }
    });

    items.forEach(function (item) {
      var weekNum = Number(item.getAttribute('data-home-week'));
      var isCurrent = Number.isInteger(weekNum) && weekNum > 0 && weekNum === currentWeek;
      item.classList.toggle('is-current-week', isCurrent);
      var nowEl = item.querySelector('[data-home-week-now]');
      if (nowEl) nowEl.hidden = !isCurrent;
      var pillEl = item.querySelector('[data-home-week-pill]');
      if (pillEl && Number.isInteger(weekNum) && weekNum in weekCounts) {
        var done = weekCounts[weekNum];
        if (totalDone > 0) {
          pillEl.hidden = false;
          pillEl.textContent = done + '/' + sessionSuffixes.length;
          pillEl.classList.toggle('is-complete', done === sessionSuffixes.length);
        } else {
          pillEl.hidden = true;
        }
      }
    });

    var progressBox = panel.querySelector('[data-home-progress]');
    var progressCountEl = panel.querySelector('[data-home-progress-count]');
    var progressBarEl = panel.querySelector('[data-home-progress-bar]');
    var progressFillEl = panel.querySelector('[data-home-progress-fill]');
    var ctaEl = panel.querySelector('[data-home-primary-cta]');

    if (totalSessions > 0) {
      if (progressBox) progressBox.hidden = totalDone === 0;
      if (progressCountEl) progressCountEl.textContent = totalDone + ' of ' + totalSessions + ' sessions';
      if (progressBarEl) progressBarEl.setAttribute('aria-valuenow', String(Math.round((100 * totalDone) / totalSessions)));
      if (progressFillEl) progressFillEl.style.width = (100 * totalDone / totalSessions) + '%';
      if (ctaEl) {
        var targetWeek = firstIncompleteWeek;
        if (!totalDone) {
          ctaEl.textContent = 'Open the study plan';
          ctaEl.href = 'dedicated-roadmap.html';
        } else if (targetWeek) {
          ctaEl.textContent = 'Continue Week ' + targetWeek;
          ctaEl.href = 'dedicated-roadmap.html#week-' + targetWeek;
        } else {
          ctaEl.textContent = 'Review completed plan';
          ctaEl.href = 'dedicated-roadmap.html';
        }
      }
    }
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
    hydrateHomeProgress(root, storage);
    watchProgress(storage, function () { hydrateHomeProgress(root, storage); });
    tablist.hidden = false;
    root.dataset.mounted = 'true';
  }

  function markToday(root) {
    if (!root || !root.dataset.roadmapStart) return null;
    var existing = root.querySelector('time[aria-current="date"]');
    if (existing) return existing.closest('[data-week]');
    var today = currentIstDate();
    var stamp = root.querySelector('time[datetime="' + today + '"]');
    var current = stamp && stamp.closest('[data-week]');
    if (current) {
      stamp.setAttribute('aria-current', 'date');
      stamp.textContent = 'Today';
      var jump = current.querySelector('[data-today-link]');
      if (jump) {
        jump.href = '#day-' + today;
        jump.hidden = false;
      }
      var label = root.querySelector('[data-week-link="' + current.dataset.week + '"] [data-current-label]');
      if (label) label.hidden = false;
    }
    return current;
  }

  function mountDedicatedChecklist() {
    var root = document.querySelector('[data-dedicated-roadmap]');
    if (!root || root.dataset.mounted) return;
    root.dataset.mounted = 'true';
    markToday(root);

    var storage = safeStorage();
    var boxes = root.querySelectorAll('input[data-track-id], input[data-session-id]');
    var weeks = root.querySelectorAll('[data-week]');
    var countEl = root.querySelector('[data-dedicated-count]');
    var overallCountEl = root.querySelector('[data-overall-count]');
    var overallProgressEl = root.querySelector('[data-overall-progress]');
    var overallFillEl = root.querySelector('[data-overall-fill]');
    var jumpNextBtn = root.querySelector('[data-jump-next]');
    var warning = root.querySelector('[data-storage-warning]');
    var resetBtn = root.querySelector('[data-dedicated-reset]');
    var settings = root.querySelector('[data-progress-settings]');
    if (settings) settings.hidden = false;

    var memory = {};
    function storageFailed() {
      storage = null;
      if (warning) warning.hidden = false;
    }

    function restoreChecks() {
      if (!storage) return storageFailed();
      var saved = readSavedProgress(storage, storageFailed);
      if (!storage) return;
      memory = saved;
      boxes.forEach(function (box) {
        box.checked = Boolean(saved[box.dataset.trackId || box.dataset.sessionId]);
      });
    }

    function writeState(state) {
      memory = state;
      if (!storage) return;
      try {
        storage.setItem(PROGRESS_KEY, JSON.stringify(state));
      } catch (_) {
        storageFailed();
      }
    }

    function saveBox(box) {
      var id = box.dataset.trackId || box.dataset.sessionId;
      var checked = box.checked;
      // Another tab may have saved before its storage event reached this one.
      restoreChecks();
      box.checked = checked;
      if (checked) memory[id] = true;
      else delete memory[id];
      writeState(memory);
      render();
    }

    function practiceCount(scope) {
      var total = scope.querySelectorAll('input[data-track-id]').length;
      var done = scope.querySelectorAll('input[data-track-id]:checked').length;
      return total ? done + ' / ' + total : '';
    }

    function sessionTitleText(sessionEl) {
      if (!sessionEl) return '';
      var titleEl = sessionEl.querySelector('.roadmap-session-title') || sessionEl.querySelector('summary span:not(.roadmap-done):not(.roadmap-step-tag)');
      return titleEl ? titleEl.textContent.trim() : '';
    }

    function updateSpotlight(week, total, done) {
      var spotlight = week.querySelector('[data-week-spotlight]');
      if (!spotlight) return;
      var kickerEl = spotlight.querySelector('[data-spotlight-kicker]');
      var titleEl = spotlight.querySelector('[data-spotlight-title]');
      var openEl = spotlight.querySelector('[data-spotlight-open]');
      var firstPendingBox = week.querySelector('[data-session-id]:not(:checked)');
      var nextSession = firstPendingBox && firstPendingBox.closest('.roadmap-session');

      spotlight.hidden = false;
      if (nextSession) {
        var isToday = Boolean(nextSession.querySelector('time[aria-current="date"]'));
        var dateLabel = nextSession.querySelector('summary time');
        var prefix = isToday ? 'Today' : (dateLabel ? 'Up next · ' + dateLabel.textContent.trim() : 'Up next');
        if (kickerEl) kickerEl.textContent = prefix;
        if (titleEl) titleEl.textContent = (nextSession.dataset.sessionNumber ? 'S' + nextSession.dataset.sessionNumber + ' · ' : '') + sessionTitleText(nextSession);
        if (openEl && nextSession.id) {
          openEl.href = '#' + nextSession.id;
          openEl.textContent = isToday ? 'Open today’s session' : 'Open next session';
        }
        spotlight.classList.remove('is-complete');
      } else {
        var weekNum = Number(week.dataset.week || 0);
        if (kickerEl) kickerEl.textContent = 'Week complete';
        if (titleEl) titleEl.textContent = 'All ' + total + ' sessions finished (' + done + '/' + total + ')';
        if (openEl) {
          if (weekNum && weekNum < weeks.length) {
            openEl.href = '#week-' + (weekNum + 1);
            openEl.textContent = 'Go to Week ' + (weekNum + 1) + ' →';
          } else {
            openEl.href = '#mock-week-' + weekNum;
            openEl.textContent = 'Run final mock';
          }
        }
        spotlight.classList.add('is-complete');
      }
    }

    function render() {
      boxes.forEach(function (box) {
        var row = box.closest('li, .roadmap-session');
        if (!row) return;
        row.classList.toggle('is-checked', box.checked);
        var done = row.querySelector('.roadmap-done');
        if (done) done.hidden = !box.checked;
        var nextBtn = row.querySelector('[data-complete-next]');
        if (nextBtn) nextBtn.hidden = box.checked;
      });
      if (countEl) countEl.textContent = practiceCount(root) + ' completed';
      root.querySelectorAll('[data-practice-count]').forEach(function (counter) {
        counter.textContent = practiceCount(counter.closest('.roadmap-panel'));
      });

      var totalAll = 0;
      var doneAll = 0;
      weeks.forEach(function (week) {
        var total = week.querySelectorAll('[data-session-id]').length;
        if (!total) return;
        var done = week.querySelectorAll('[data-session-id]:checked').length;
        totalAll += total;
        doneAll += done;
        var count = week.querySelector('[data-week-count]');
        var link = root.querySelector('[data-week-link="' + week.dataset.week + '"]');
        var fill = link && link.querySelector('[data-week-fill]');
        var pill = link && link.querySelector('[data-week-pill]');
        if (count) count.textContent = done + ' of ' + total + ' sessions complete';
        if (fill) fill.style.width = (100 * done / total) + '%';
        if (pill) {
          pill.textContent = done + '/' + total;
          pill.classList.toggle('is-complete', done === total);
        }
        updateSpotlight(week, total, done);
      });

      if (overallCountEl && totalAll) {
        overallCountEl.textContent = doneAll + ' of ' + totalAll + ' sessions';
      }
      if (overallProgressEl && totalAll) {
        overallProgressEl.setAttribute('aria-valuenow', String(Math.round((100 * doneAll) / totalAll)));
      }
      if (overallFillEl && totalAll) {
        overallFillEl.style.width = (100 * doneAll / totalAll) + '%';
      }
      if (jumpNextBtn) {
        var nextPending = root.querySelector('.roadmap-session [data-session-id]:not(:checked)');
        var nextSession = nextPending && nextPending.closest('.roadmap-session');
        if (nextSession && nextSession.id) {
          jumpNextBtn.hidden = false;
          jumpNextBtn.dataset.targetId = nextSession.id;
          var sessionNumber = nextSession.dataset.sessionNumber;
          jumpNextBtn.textContent = sessionNumber ? (doneAll ? 'Continue to S' : 'Start S') + sessionNumber : 'Continue next session';
        } else {
          jumpNextBtn.hidden = true;
          delete jumpNextBtn.dataset.targetId;
        }
      }
    }

    function resume(week) {
      var next = week.querySelector('[data-session-id]:not(:checked)');
      week.querySelectorAll('.roadmap-session').forEach(function (day) {
        day.open = day.contains(next);
      });
    }

    restoreChecks();
    weeks.forEach(resume);
    render();
    var goToSession = mountWeekNavigation(root, weeks);
    watchProgress(storage, function () {
      restoreChecks();
      render();
    });
    boxes.forEach(function (box) {
      box.addEventListener('change', function () { saveBox(box); });
    });

    root.querySelectorAll('[data-complete-next]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var sessionEl = btn.closest('.roadmap-session');
        var box = sessionEl && sessionEl.querySelector('[data-session-id]');
        if (!box) return;
        box.checked = true;
        saveBox(box);
        sessionEl.open = false;
        var week = sessionEl.closest('[data-week]');
        var nextBox = root.querySelector('[data-session-id]:not(:checked)');
        if (nextBox) {
          goToSession(nextBox.closest('.roadmap-session'));
        } else if (week) {
          var nextLink = week.querySelector('[data-spotlight-open]');
          if (nextLink && typeof nextLink.focus === 'function') nextLink.focus();
        }
      });
    });

    root.querySelectorAll('[data-toggle-bank]').forEach(function (btn) {
      btn.hidden = false;
      btn.addEventListener('click', function () {
        var week = btn.closest('[data-week]');
        if (!week) return;
        var panels = Array.prototype.slice.call(week.querySelectorAll('.roadmap-bank > .roadmap-panel'));
        var shouldOpen = panels.some(function (panel) { return !panel.open; });
        panels.forEach(function (panel) { panel.open = shouldOpen; });
        btn.setAttribute('aria-expanded', String(shouldOpen));
        btn.textContent = shouldOpen ? 'Collapse all' : 'Expand all';
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (!window.confirm('Clear all six weeks of sessions and practice on this browser?')) return;
        boxes.forEach(function (box) { box.checked = false; });
        writeState({});
        weeks.forEach(resume);
        render();
        goToSession(root.querySelector('.roadmap-session'));
      });
    }
  }

  // Reuse the chapter URLs and exercise names from the checklist. Without
  // JavaScript the session links still lead to the matching weekly lists.
  function linkSessions(root) {
    root.querySelectorAll('[data-chapter], [data-problem]').forEach(function (link) {
      var id = link.dataset.chapter || link.dataset.problem;
      var box = link.closest('[data-week]').querySelector('[data-track-id="' + id + '"]');
      if (!box) return;
      var row = box.closest('li');
      if (link.dataset.chapter) {
        var chapter = row.querySelector('[data-session-reading]') || row.querySelector('a');
        if (!chapter) return;
        link.href = chapter.href;
        // Keep the fallback in-page until a real chapter takes its place.
        ['target', 'rel', 'aria-describedby'].forEach(function (name) {
          if (chapter.hasAttribute(name)) link.setAttribute(name, chapter.getAttribute(name));
        });
        link.textContent = chapter.textContent;
      } else {
        link.textContent = box.closest('label').textContent.trim();
      }
    });
  }

  function openDetails(target) {
    for (var node = target; node; node = node.parentElement) {
      if (node.tagName === 'DETAILS') node.open = true;
    }
  }

  function mountWeekNavigation(root, weeks) {
    if (!weeks.length) return function () {};
    linkSessions(root);
    markToday(root);
    function firstIncompleteWeek() {
      var pending = root.querySelector('[data-session-id]:not(:checked)');
      return pending ? pending.closest('[data-week]') : weeks[weeks.length - 1];
    }
    var selected = firstIncompleteWeek();
    var showAll = false;
    var viewToggle = root.querySelector('[data-view-toggle]');
    var jumpNextBtn = root.querySelector('[data-jump-next]');

    function syncVisibility() {
      weeks.forEach(function (week) { week.hidden = showAll ? false : week !== selected; });
      root.classList.toggle('is-overview-mode', showAll);
      root.querySelectorAll('[data-week-link]').forEach(function (link) {
        if (link.dataset.weekLink === selected.dataset.week) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
      if (viewToggle) {
        viewToggle.setAttribute('aria-pressed', String(showAll));
        viewToggle.textContent = showAll ? 'Focus one week' : 'Show all 6 weeks';
      }
    }

    function navigateTo(target) {
      if (target && root.contains(target)) {
        selected = target.closest('[data-week]') || selected;
      } else if (!window.location.hash) {
        selected = firstIncompleteWeek();
      }
      syncVisibility();
      if (!target || !root.contains(target)) return;
      openDetails(target);
      // The browser may have tried to follow a fragment while its week was hidden.
      if (target.scrollIntoView) target.scrollIntoView({ block: 'start' });
      var focus = target.matches('details') ? target.querySelector('summary') : target;
      if (focus && focus.closest('[data-week]')) {
        if (focus === target) focus.tabIndex = -1;
        focus.focus({ preventScroll: true });
      }
    }

    function navigate() {
      var target = document.getElementById(window.location.hash.slice(1));
      navigateTo(target);
    }

    if (viewToggle) {
      viewToggle.hidden = false;
      viewToggle.addEventListener('click', function () {
        showAll = !showAll;
        syncVisibility();
      });
    }

    function goToSession(target) {
      if (!target || !target.id) return;
      // Keep reload on this session without adding 36 steps to Back history.
      try {
        window.history.replaceState(window.history.state, '', '#' + target.id);
      } catch (_) {
        window.location.hash = target.id;
      }
      navigateTo(target);
    }

    if (jumpNextBtn) {
      jumpNextBtn.addEventListener('click', function () {
        goToSession(document.getElementById(jumpNextBtn.dataset.targetId || ''));
      });
    }

    navigate();
    window.addEventListener('hashchange', navigate);
    // A second click on the same URL does not fire hashchange. Reopen a
    // disclosure the reader has manually closed since following that link.
    root.addEventListener('click', function (event) {
      var link = event.target.closest('a[href]');
      if (link && link.hash && link.href === window.location.href) navigate();
    });
    return goToSession;
  }

  function openDetailsForHash() {
    if (window.location.hash) openDetails(document.getElementById(window.location.hash.slice(1)));
  }

  function buildMockInterviewPrompt(topic, source, question) {
    var cleanTopic = (topic || document.title || 'Current Topic').trim();
    var cleanSource = (source || window.location.pathname || '/').trim();
    var role = question
      ? 'Senior full-stack engineer (TypeScript, React, ASP.NET Core or Node.js, PostgreSQL)'
      : 'Startup & Europe Full-Stack (TS/React/Node/Postgres)';
    var lines = [
      '[MOCK-INTERVIEW] Topic: ' + cleanTopic + ' | Source: ' + cleanSource + ' | Role: ' + role,
      'Run a ten-minute interview with at most three questions including follow-ups. If I say quick, ask just one.',
      'Ask one question at a time and wait for my answer. Adapt to what I can explain or test unaided.'
    ];
    if (question) {
      lines.push(
        'Start with this scenario and give no hints: ' + question,
        'In the full mock, change one constraint based on my answer. Then probe a decision I personally owned, who I worked with and how I verified the outcome.',
        'Distinguish project experiments from production experience. Call out any unsupported claims or missing evidence.'
      );
    } else {
      lines.push('Probe one realistic failure case.');
    }
    lines.push('At the end, score technical accuracy, trade-offs and clarity out of 10. Give one concrete correction, a clearer phrasing and one next practice task.');
    return lines.join('\n');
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
      var panel = btn.closest ? btn.closest('.roadmap-panel') : null;
      var question = panel && btn.hasAttribute('data-senior-mock') && panel.querySelector('[data-case-question]');
      var promptText = buildMockInterviewPrompt(topic, source, question && question.textContent.trim());
      var statusEl = (panel && panel.querySelector('[data-mock-status]')) || document.querySelector('[data-mock-status]');
      copyPromptText(promptText, function (copied) {
        if (!statusEl) {
          statusEl = document.createElement('p');
          statusEl.setAttribute('role', 'status');
          statusEl.setAttribute('aria-live', 'polite');
          statusEl.setAttribute('data-mock-status', '');
          if (copied) statusEl.className = 'read-aloud-status';
          btn.after(statusEl);
        } else if (!copied) {
          statusEl.classList.remove('read-aloud-status');
        }
        var isChapterChip = btn.getAttribute('data-mock-trigger') === 'chapter';
        btn.textContent = copied ? (isChapterChip ? 'Copied prompt' : 'Copied · paste in chat') : 'Select the prompt below';
        btn.classList.add('is-copied');
        statusEl.textContent = copied
          ? 'Paste the prompt in chat to start a mock on ' + topic + '.'
          : promptText;
        window.setTimeout(function () {
          btn.textContent = defaultLabel;
          btn.classList.remove('is-copied');
        }, 2600);
      });
    });
  }

  function mountReviewPractice() {
    var panel = document.querySelector('[data-review-practice]');
    if (!panel) return;
    function count(name) {
      var input = panel.querySelector('[data-metric="' + name + '"]');
      panel.querySelector('[data-count="' + name + '"]').textContent =
        input.value + (name === 'noise' ? '' : ' / ' + input.max);
      return input.valueAsNumber;
    }
    function result(name, value) {
      panel.querySelector('[data-result="' + name + '"]').textContent = value;
    }
    function percent(value) { return Math.round(value * 100) + '%'; }
    function render() {
      var blockers = count('blockers');
      var hits = blockers + count('other');
      var flags = hits + count('noise');
      result('precision', flags ? percent(hits / flags) : '—');
      result('recall', percent(hits / 15));
      result('f1', percent(2 * hits / (flags + 15)));
      var decision = 'Quality floor met. Check permission, control, time and cost. Keep human approval.';
      if (blockers < 7) decision = 'Stop. Missed blockers carry release risk. Review each one manually.';
      else if (hits / flags < 0.8) decision = 'Stop. Precision is below 80%. Check the false alarms.';
      else if (hits / 15 < 0.8) decision = 'Stop. Recall is below 80%. Inspect the missed cases.';
      result('decision', decision);
    }
    panel.addEventListener('input', render);
    render();
    panel.hidden = false;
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
        chipBtn.textContent = 'Mock interview';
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
    mountReviewPractice();
    if (!document.querySelector('[data-dedicated-roadmap]')) {
      openDetailsForHash();
      window.addEventListener('hashchange', openDetailsForHash);
    }
    mountMockInterviewTriggers();
  });
})();

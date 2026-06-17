
    const EMOJIS = ['â­', 'ðŸ’ª', 'ðŸ“š', 'ðŸ§˜', 'ðŸƒ', 'ðŸ’§', 'ðŸŒ™', 'ðŸ¥—', 'âœï¸', 'ðŸŽ¯', 'ðŸŽ¨', 'ðŸŽµ'];
    const COLORS = ['#7d7bff', '#1da37d', '#d86a35', '#3a8bff', '#be7d20', '#cf5b82'];
    const THEMES = {
      Midnight: {
        label: 'Midnight',
        accent: '#7d7bff',
        c1: '#0c0d12',
        c2: '#1a1c24',
      },
      Graphite: {
        label: 'Graphite',
        accent: '#4d7cff',
        c1: '#1a1f27',
        c2: '#2d3440',
      },
      Sepia: {
        label: 'Sepia',
        accent: '#c86f2d',
        c1: '#2b2219',
        c2: '#5b4632',
      },
      Forest: {
        label: 'Forest',
        accent: '#2d9b6e',
        c1: '#102219',
        c2: '#2f5c47',
      },
    };

    const TODAY = new Date();
    const STORAGE_KEY = 'mf_data';
    const THEME_KEY = 'mf_theme';
    const ACCENT_KEY = 'mf_accent';
    const BG_KEY = 'mf_bg';
    const MODE_KEY = 'mf_mode';

    const defaultHabits = [
      { id: 1, name: 'Wake up at 06:00', emoji: 'â­', color: '#7d7bff' },
      { id: 2, name: 'Meditation', emoji: 'ðŸ§˜', color: '#1da37d' },
      { id: 3, name: 'GYM', emoji: 'ðŸ’ª', color: '#d86a35' },
      { id: 4, name: 'Read 10 pages', emoji: 'ðŸ“š', color: '#3a8bff' },
      { id: 5, name: 'No sugar', emoji: 'ðŸ¥—', color: '#be7d20' },
      { id: 6, name: 'No alcohol', emoji: 'ðŸ’§', color: '#cf5b82' },
      { id: 7, name: 'Planning', emoji: 'âœï¸', color: '#875cff' },
    ];

    let currentMonth = TODAY.getMonth();
    let currentYear = TODAY.getFullYear();
    let selectedEmoji = 'â­';
    let selectedMood = null;
    let timerInterval = null;
    let timerSecs = 25 * 60;
    let timerTarget = timerSecs;
    let timerMinutes = 25;
    let timerRunning = false;
    let pomDone = 0;
    let dailyChart = null;
    let weeklyChart = null;
    let currentTheme = localStorage.getItem(THEME_KEY) || 'Midnight';
    let currentAccent = localStorage.getItem(ACCENT_KEY) || '#7d7bff';
    let currentBg = localStorage.getItem(BG_KEY) || '#050507';
    let currentMode = localStorage.getItem(MODE_KEY) || 'light';
    let currentRange = localStorage.getItem('mf_range') || 'month';

    let data = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (!data) {
      data = {
        habits: defaultHabits,
        checks: {},
        xp: 2340,
        note: '',
      };
      prefillChecks();
      save();
    }

    function prefillChecks() {
      const days = daysInMonth(currentYear, currentMonth);
      const today = TODAY.getDate();
      data.habits.forEach((habit) => {
        for (let d = 1; d <= Math.min(today - 1, days); d++) {
          const key = checkKey(habit.id, currentYear, currentMonth, d);
          if (Math.random() > 0.3) data.checks[key] = true;
        }
      });
    }

    function save() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch (e) {}
    }

    function daysInMonth(y, m) {
      return new Date(y, m + 1, 0).getDate();
    }

    function checkKey(hid, y, m, d) {
      return `${hid}_${y}_${m}_${d}`;
    }

    function clamp(n, min, max) {
      return Math.max(min, Math.min(max, n));
    }

    function hexToRgb(hex) {
      const clean = hex.replace('#', '').trim();
      const value = clean.length === 3 ? clean.split('').map((ch) => ch + ch).join('') : clean;
      const num = parseInt(value, 16);
      return {
        r: (num >> 16) & 255,
        g: (num >> 8) & 255,
        b: num & 255,
      };
    }

    function rgbToHsl(r, g, b) {
      r /= 255;
      g /= 255;
      b /= 255;
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      let h = 0;
      let s = 0;
      const l = (max + min) / 2;
      if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
          case r:
            h = (g - b) / d + (g < b ? 6 : 0);
            break;
          case g:
            h = (b - r) / d + 2;
            break;
          default:
            h = (r - g) / d + 4;
            break;
        }
        h *= 60;
      }
      return { h, s: s * 100, l: l * 100 };
    }

    function hslToHex(h, s, l) {
      s /= 100;
      l /= 100;
      const c = (1 - Math.abs(2 * l - 1)) * s;
      const x = c * (1 - Math.abs((h / 60) % 2 - 1));
      const m = l - c / 2;
      let r = 0;
      let g = 0;
      let b = 0;
      if (h >= 0 && h < 60) {
        r = c; g = x; b = 0;
      } else if (h < 120) {
        r = x; g = c; b = 0;
      } else if (h < 180) {
        r = 0; g = c; b = x;
      } else if (h < 240) {
        r = 0; g = x; b = c;
      } else if (h < 300) {
        r = x; g = 0; b = c;
      } else {
        r = c; g = 0; b = x;
      }
      const toHex = (v) => Math.round((v + m) * 255).toString(16).padStart(2, '0');
      return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
    }

    function applyAccentTheme(hex, persist = true, themeName = 'Custom') {
      const rgb = hexToRgb(hex);
      const { h, s } = rgbToHsl(rgb.r, rgb.g, rgb.b);
      const root = document.documentElement.style;
      currentAccent = hex;
      currentTheme = themeName;
      root.setProperty('--accent', hex);
      root.setProperty('--accent-2', hslToHex((h + 152) % 360, clamp(s - 6, 34, 92), 40));
      root.setProperty('--accent-3', hslToHex((h + 28) % 360, clamp(s + 4, 36, 92), 52));
      root.setProperty('--hero-glow', `hsla(${h}, 95%, 68%, 0.18)`);
      root.setProperty('--hero-glow-2', `hsla(${(h + 120) % 360}, 68%, 58%, 0.12)`);
      if (persist) {
        localStorage.setItem(ACCENT_KEY, hex);
        localStorage.setItem(THEME_KEY, themeName);
      }
      document.getElementById('accent-picker').value = hex;
      renderThemeControls();
      renderCharts();
    }

    function applyBackgroundTheme(hex, persist = true) {
      const rgb = hexToRgb(hex);
      const { h, s, l } = rgbToHsl(rgb.r, rgb.g, rgb.b);
      const root = document.documentElement.style;
      const darkMode = currentMode === 'dark';
      const lightBg = l > 58;
      currentBg = hex;
      if (darkMode) {
        const darkTone = hslToHex(h, clamp(s * 0.12, 4, 12), clamp(5 + (l * 0.05), 4, 10));
        const darkTone2 = hslToHex((h + 10) % 360, clamp(s * 0.10, 3, 10), clamp(9 + (l * 0.07), 7, 14));
        const darkBoard = hslToHex(h, clamp(s * 0.09, 3, 8), clamp(9 + (l * 0.08), 8, 15));
        const darkSurface = hslToHex(h, clamp(s * 0.07, 2, 7), clamp(13 + (l * 0.10), 11, 19));
        const darkSurface2 = hslToHex((h + 6) % 360, clamp(s * 0.06, 2, 6), clamp(16 + (l * 0.11), 14, 22));
        root.setProperty('--bg', darkTone);
        root.setProperty('--bg-2', darkTone2);
        root.setProperty('--hero-bg', darkTone);
        root.setProperty('--hero-soft', 'rgba(255,255,255,0.04)');
        root.setProperty('--board', darkBoard);
        root.setProperty('--surface', darkSurface);
        root.setProperty('--surface-2', darkSurface2);
        root.setProperty('--line', 'rgba(255,255,255,0.08)');
        root.setProperty('--line-strong', 'rgba(255,255,255,0.14)');
        root.setProperty('--text', '#eceff2');
        root.setProperty('--muted', 'rgba(236,239,242,0.62)');
        root.setProperty('--hero-text', '#eceff2');
        root.setProperty('--hero-muted', 'rgba(236,239,242,0.62)');
        root.setProperty('--shadow', '0 24px 60px rgba(0, 0, 0, 0.34)');
      } else {
        root.setProperty('--bg', hex);
        root.setProperty('--bg-2', hslToHex((h + 8) % 360, clamp(s - 10, 10, 42), clamp(lightBg ? l - 10 : l + 10, 4, 96)));
        root.setProperty('--board', hslToHex(h, clamp(s * 0.30, 8, 24), clamp(lightBg ? l + 10 : l + 18, 10, 96)));
        root.setProperty('--surface', hslToHex(h, clamp(s * 0.22, 6, 18), clamp(lightBg ? l + 16 : l + 24, 14, 98)));
        root.setProperty('--surface-2', hslToHex(h, clamp(s * 0.18, 4, 16), clamp(lightBg ? l + 12 : l + 20, 12, 96)));
        root.setProperty('--line', lightBg ? 'rgba(24, 18, 14, 0.12)' : 'rgba(255,255,255,0.14)');
        root.setProperty('--line-strong', lightBg ? 'rgba(24, 18, 14, 0.18)' : 'rgba(255,255,255,0.22)');
        root.setProperty('--text', lightBg ? '#1b1612' : '#f8f4ef');
        root.setProperty('--muted', lightBg ? '#6f655a' : 'rgba(248,244,239,0.68)');
        root.setProperty('--hero-text', lightBg ? '#1b1612' : '#f8f4ef');
        root.setProperty('--hero-muted', lightBg ? '#6f655a' : 'rgba(248,244,239,0.68)');
        root.setProperty('--hero-bg', hslToHex(h, clamp(s * 0.20, 6, 20), clamp(lightBg ? l + 2 : l + 10, 8, 96)));
        root.setProperty('--hero-soft', lightBg ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.06)');
        root.setProperty('--shadow', '0 20px 50px rgba(17, 15, 13, 0.12)');
      }
      if (persist) {
        localStorage.setItem(BG_KEY, hex);
      }
      const bgPicker = document.getElementById('bg-picker');
      if (bgPicker) bgPicker.value = hex;
    }

    function renderThemeControls() {}

    function applyMode(mode, persist = true) {
      currentMode = mode;
      if (persist) localStorage.setItem(MODE_KEY, mode);
      document.documentElement.dataset.mode = mode;
      document.documentElement.style.colorScheme = mode === 'dark' ? 'dark' : 'light';
      const btn = document.getElementById('dark-toggle');
      if (btn) btn.textContent = mode === 'dark' ? 'Light mode' : 'Dark mode';
      applyBackgroundTheme(currentBg, false);
    }

    function toggleDarkMode() {
      applyMode(currentMode === 'dark' ? 'light' : 'dark');
    }

    function getMonthChecks() {
      const days = daysInMonth(currentYear, currentMonth);
      const counts = {};
      data.habits.forEach((habit) => {
        let c = 0;
        for (let d = 1; d <= days; d++) {
          if (data.checks[checkKey(habit.id, currentYear, currentMonth, d)]) c++;
        }
        counts[habit.id] = c;
      });
      return counts;
    }

    function getTotalDone() {
      const days = daysInMonth(currentYear, currentMonth);
      let t = 0;
      data.habits.forEach((habit) => {
        for (let d = 1; d <= days; d++) {
          if (data.checks[checkKey(habit.id, currentYear, currentMonth, d)]) t++;
        }
      });
      return t;
    }

    function getDailyData() {
      const days = daysInMonth(currentYear, currentMonth);
      const arr = [];
      for (let d = 1; d <= days; d++) {
        let c = 0;
        data.habits.forEach((habit) => {
          if (data.checks[checkKey(habit.id, currentYear, currentMonth, d)]) c++;
        });
        arr.push(c);
      }
      return arr;
    }

    function getWeeklyData() {
      const daily = getDailyData();
      const weeks = [0, 0, 0, 0];
      daily.forEach((value, index) => {
        const bucket = Math.min(3, Math.floor(index / 8));
        weeks[bucket] += value;
      });
      return weeks;
    }

    function getBestStreak() {
      const days = daysInMonth(currentYear, currentMonth);
      let best = 0;
      let cur = 0;
      for (let d = 1; d <= days; d++) {
        const total = data.habits.filter((habit) => data.checks[checkKey(habit.id, currentYear, currentMonth, d)]).length;
        if (total > 0) {
          cur++;
          best = Math.max(best, cur);
        } else {
          cur = 0;
        }
      }
      return best;
    }

    function updateStats() {
      const goal = data.habits.length * daysInMonth(currentYear, currentMonth);
      const done = getTotalDone();
      const pct = goal > 0 ? Math.round((done / goal) * 100) : 0;
      const left = Math.max(0, goal - done);

      document.getElementById('stat-goal').textContent = goal;
      document.getElementById('stat-done').textContent = done;
      document.getElementById('stat-left').textContent = left;
      document.getElementById('stat-streak').textContent = getBestStreak();
      document.getElementById('completion-label').textContent = `${pct}% complete`;
      document.getElementById('goal-value').textContent = `${pct}%`;
      document.getElementById('score-label').textContent = `${pct}%`;
      document.getElementById('goal-ring').style.setProperty('--progress', pct);

      const xpPct = Math.min(100, Math.round((data.xp / 3000) * 100));
      document.getElementById('xp-badge').textContent = `XP ${data.xp.toLocaleString()}`;

      return { goal, done, left, pct, xpPct };
    }

    const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

    function updateMonthLabel() {
      document.getElementById('month-label').textContent = `${MONTHS[currentMonth]} ${currentYear}`;
    }

    function updateDailyDate() {
      const el = document.getElementById('daily-date-text');
      if (!el) return;
      const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
      el.textContent = TODAY.toLocaleDateString('en-US', options);
    }

    function changeMonth(delta) {
      currentMonth += delta;
      if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
      }
      if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
      }
      updateMonthLabel();
      renderHabitTable();
      renderCharts();
      updateStats();
    }

    function setRange(range, btn) {
      document.querySelectorAll('.range-tab').forEach((tab) => tab.classList.remove('active'));
      btn.classList.add('active');
      currentRange = range;
      localStorage.setItem('mf_range', range);
      renderCharts();
    }

    function renderCharts() {
      const daily = getDailyData();
      const days = daysInMonth(currentYear, currentMonth);
      const todayDay = currentMonth === TODAY.getMonth() && currentYear === TODAY.getFullYear() ? TODAY.getDate() : days;
      let dailyLabels = Array.from({ length: days }, (_, i) => i + 1);
      let dailySeries = daily;
      let dailyTitle = 'This month';

      if (currentRange === 'week') {
        const end = todayDay;
        const start = Math.max(1, end - 6);
        dailySeries = daily.slice(start - 1, end);
        dailyLabels = Array.from({ length: dailySeries.length }, (_, i) => start + i);
        dailyTitle = 'Last 7 days';
      } else if (currentRange === 'day') {
        dailySeries = [daily[todayDay - 1] || 0];
        dailyLabels = [`Day ${todayDay}`];
        dailyTitle = 'Today';
      }
      const weekly = getWeeklyData();
      const muted = getComputedStyle(document.documentElement).getPropertyValue('--muted').trim() || '#7a7368';
      const line = getComputedStyle(document.documentElement).getPropertyValue('--line').trim() || 'rgba(0,0,0,0.06)';
      const chartColors = dailySeries.map((value) => (value >= data.habits.length ? getComputedStyle(document.documentElement).getPropertyValue('--accent-2').trim() || '#1da37d' : 'rgba(125,123,255,0.35)'));
      const completionEl = document.getElementById('completion-label');
      if (completionEl) completionEl.textContent = `${dailySeries.reduce((a, b) => a + b, 0)} check-ins · ${dailyTitle}`;

      if (dailyChart) dailyChart.destroy();
      dailyChart = new Chart(document.getElementById('dailyChart'), {
        type: 'bar',
        data: {
          labels: dailyLabels,
          datasets: [
            {
              data: dailySeries,
              backgroundColor: chartColors,
              borderRadius: 7,
              borderSkipped: false,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                title: (items) => `Day ${items[0].label}`,
              },
            },
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { font: { size: 9 }, color: muted, maxRotation: 0, autoSkip: true, maxTicksLimit: 10 },
            },
            y: {
              beginAtZero: true,
              grid: { color: line },
              ticks: { font: { size: 9 }, color: muted, stepSize: 1 },
            },
          },
        },
      });

      if (weeklyChart) weeklyChart.destroy();
      weeklyChart = new Chart(document.getElementById('weeklyChart'), {
        type: 'bar',
        data: {
          labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
          datasets: [
            {
              data: weekly,
              backgroundColor: getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#7d7bff',
              borderRadius: 8,
              borderSkipped: false,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: {
              grid: { display: false },
              ticks: { font: { size: 9 }, color: muted },
            },
            y: {
              beginAtZero: true,
              grid: { color: line },
              ticks: { font: { size: 9 }, color: muted },
            },
          },
        },
      });
    }

    function renderHabitTable() {
      const days = daysInMonth(currentYear, currentMonth);
      const todayDay = currentMonth === TODAY.getMonth() && currentYear === TODAY.getFullYear() ? TODAY.getDate() : -1;
      const counts = getMonthChecks();
      const compact = window.innerWidth <= 760;
      const show = compact ? Math.min(days, 7) : days;

      let head = '<tr><th>Habit</th>';
      for (let d = 1; d <= show; d++) {
        const isToday = d === todayDay;
        head += `<th style="${isToday ? 'color:var(--accent);' : ''}">${d}</th>`;
      }
      if (!compact) {
        head += '<th>%</th><th>Streak</th>';
      }
      head += '<th></th>';
      head += '</tr>';
      document.getElementById('habit-thead').innerHTML = head;

      let body = '';
      data.habits.forEach((habit) => {
        const pct = days > 0 ? Math.round((counts[habit.id] / days) * 100) : 0;
        let streak = 0;
        let temp = 0;
        for (let d = 1; d <= days; d++) {
          if (data.checks[checkKey(habit.id, currentYear, currentMonth, d)]) {
            temp++;
            streak = Math.max(streak, temp);
          } else {
            temp = 0;
          }
        }

        body += '<tr>';
        body += `<td><div class="habit-name"><span class="habit-emoji">${habit.emoji}</span><span>${habit.name}</span></div></td>`;
        for (let d = 1; d <= show; d++) {
          const key = checkKey(habit.id, currentYear, currentMonth, d);
          const done = !!data.checks[key];
          body += `<td><div class="cb ${done ? 'done' : ''}" onclick="toggleCheck(${habit.id},${d},this)" role="checkbox" aria-checked="${done}" aria-label="${habit.name} day ${d}">${done ? '✓' : ''}</div></td>`;
        }
        if (!compact) {
          body += `<td><div class="progress-chip">${pct}%</div><div class="mini-bar"><div class="mini-bar-fill" style="width:${pct}%;background:${habit.color}"></div></div></td>`;
          body += `<td><span class="streak">${streak}d</span></td>`;
        }
        body += `<td><button class="delete-btn" onclick="deleteHabit(${habit.id})" aria-label="Delete ${habit.name}">×</button></td>`;
        body += '</tr>';
      });

      document.getElementById('habit-tbody').innerHTML = body;
      renderTopHabits(counts, days);
      renderAnalysis(counts, days);
    }

    function deleteHabit(habitId) {
      const habit = data.habits.find((item) => item.id === habitId);
      if (!habit) return;
      const ok = confirm(`Delete habit "${habit.name}"?`);
      if (!ok) return;

      data.habits = data.habits.filter((item) => item.id !== habitId);
      const prefix = `${habitId}_`;
      Object.keys(data.checks).forEach((key) => {
        if (key.startsWith(prefix)) delete data.checks[key];
      });
      save();
      renderHabitTable();
      updateStats();
      renderCharts();
    }

    function renderTopHabits(counts, days) {
      const sorted = [...data.habits].sort((a, b) => (counts[b.id] || 0) - (counts[a.id] || 0)).slice(0, 5);
      document.getElementById('top-habits-list').innerHTML = sorted
        .map((habit, index) => {
          const pct = days > 0 ? Math.round(((counts[habit.id] || 0) / days) * 100) : 0;
          return `<div class="list-item">
            <span><strong style="display:inline-block;width:18px;color:var(--muted);">${index + 1}.</strong>${habit.emoji} ${habit.name}</span>
            <span style="color:${habit.color};font-weight:700">${pct}%</span>
          </div>`;
        })
        .join('');
    }

    function renderAnalysis(counts, days) {
      const total = data.habits.length * days;
      const done = getTotalDone();
      const completion = total > 0 ? Math.round((done / total) * 100) : 0;
      const active = data.habits.filter((habit) => (counts[habit.id] || 0) > 0).length;
      const strongest = [...data.habits].sort((a, b) => (counts[b.id] || 0) - (counts[a.id] || 0))[0];
      const streak = getBestStreak();
      const items = [
        ['Completion', `${completion}% of target reached`],
        ['Active habits', `${active} of ${data.habits.length} habits checked`],
        ['Best streak', `${streak} consecutive days`],
        ['Top habit', strongest ? `${strongest.emoji} ${strongest.name}` : 'No data yet'],
      ];
      document.getElementById('analysis-list').innerHTML = items
        .map(([label, value]) => `<div class="list-item"><span>${label}</span><span>${value}</span></div>`)
        .join('');
    }

    function toggleCheck(hid, day, el) {
      const key = checkKey(hid, currentYear, currentMonth, day);
      const wasDone = !!data.checks[key];
      data.checks[key] = !wasDone;
      if (!wasDone) {
        data.xp = Math.min(9999, data.xp + 10);
      }
      save();
      el.classList.toggle('done');
      el.textContent = data.checks[key] ? '✓' : '';
      el.setAttribute('aria-checked', String(data.checks[key]));
      updateStats();
      renderCharts();
      renderHabitTable();
    }

    function openAddHabit() {
      const form = document.getElementById('add-form');
      form.classList.add('open');
      document.getElementById('habit-name-input').focus();
      const pick = document.getElementById('emoji-pick');
      pick.innerHTML = EMOJIS.map((emoji) => `<button class="emoji-pill${emoji === selectedEmoji ? ' sel' : ''}" type="button" onclick="pickEmoji(this, '${emoji}')">${emoji}</button>`).join('');
    }

    function closeAddHabit() {
      document.getElementById('add-form').classList.remove('open');
    }

    function pickEmoji(el, emoji) {
      selectedEmoji = emoji;
      document.querySelectorAll('.emoji-pill').forEach((node) => node.classList.remove('sel'));
      el.classList.add('sel');
    }

    function saveHabit() {
      const name = document.getElementById('habit-name-input').value.trim();
      if (!name) return;
      const newHabit = {
        id: Date.now(),
        name,
        emoji: selectedEmoji,
        color: COLORS[data.habits.length % COLORS.length],
      };
      data.habits.push(newHabit);
      save();
      document.getElementById('habit-name-input').value = '';
      closeAddHabit();
      renderHabitTable();
      updateStats();
      renderCharts();
    }

    function setMood(btn, mood) {
      document.querySelectorAll('.mood-btn').forEach((node) => node.classList.remove('selected'));
      btn.classList.add('selected');
      selectedMood = mood;
    }

    function setTimer(mins) {
      setTimerSeconds(Math.round(mins) * 60);
    }

    function formatDuration(totalSeconds) {
      const safe = Math.max(0, Math.floor(totalSeconds));
      const hrs = Math.floor(safe / 3600);
      const mins = Math.floor((safe % 3600) / 60);
      const secs = safe % 60;
      return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }

    function syncTimerFields(totalSeconds) {
      const hrs = Math.floor(totalSeconds / 3600);
      const mins = Math.floor((totalSeconds % 3600) / 60);
      const secs = totalSeconds % 60;
      const hoursInput = document.getElementById('timer-hours');
      const minutesInput = document.getElementById('timer-minutes');
      const secondsInput = document.getElementById('timer-seconds');
      if (hoursInput) hoursInput.value = String(hrs);
      if (minutesInput) minutesInput.value = String(mins);
      if (secondsInput) secondsInput.value = String(secs);
    }

    function setTimerSeconds(totalSeconds) {
      clearInterval(timerInterval);
      timerRunning = false;
      timerSecs = clamp(Math.round(totalSeconds), 1, 43200);
      timerMinutes = clamp(Math.ceil(timerSecs / 60), 1, 120);
      timerTarget = timerSecs;
      updateTimerDisplay();
      syncTimerFields(timerSecs);
      const btn = document.getElementById('timer-btn');
      if (btn) btn.textContent = 'Start';
    }

    function toggleTimer() {
      const btn = document.getElementById('timer-btn');
      if (!btn) return;
      if (timerRunning) {
        clearInterval(timerInterval);
        timerRunning = false;
        btn.textContent = 'Start';
        return;
      }

      timerRunning = true;
      btn.textContent = 'Pause';
      timerInterval = setInterval(() => {
        timerSecs--;
        if (timerSecs <= 0) {
          clearInterval(timerInterval);
          timerRunning = false;
          pomDone = Math.min(4, pomDone + 1);
          timerSecs = timerTarget;
          updatePomDots();
          btn.textContent = 'Start';
        }
        updateTimerDisplay();
      }, 1000);
    }

    function updateTimerDisplay() {
      const el = document.getElementById('timer-display');
      if (!el) return;
      el.textContent = formatDuration(timerSecs);
    }

    function updatePomDots() {
      const el = document.getElementById('pom-dots');
      if (!el) return;
      el.innerHTML = Array.from({ length: 4 }, (_, i) => `<div style="width:9px;height:9px;border-radius:50%;background:${i < pomDone ? 'var(--accent)' : 'rgba(0,0,0,0.12)'}"></div>`).join('');
    }

    function applyTimerInput() {
      const hoursInput = document.getElementById('timer-hours');
      const minutesInput = document.getElementById('timer-minutes');
      const secondsInput = document.getElementById('timer-seconds');
      if (!hoursInput || !minutesInput || !secondsInput) return;
      const hrs = Number(hoursInput.value) || 0;
      const mins = Number(minutesInput.value) || 0;
      const secs = Number(secondsInput.value) || 0;
      const totalSeconds = (hrs * 3600) + (mins * 60) + secs;
      if (totalSeconds <= 0) return;
      setTimerSeconds(totalSeconds);
    }

    function switchView(view) {
      return view;
    }

    function scrollToMatrix() {
      document.getElementById('matrix-anchor').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function applyTheme(themeName, persist = true) {
      const preset = THEMES[themeName] || THEMES.Midnight;
      if (persist) localStorage.setItem(THEME_KEY, themeName);
      applyAccentTheme(preset.accent, false, themeName);
      document.getElementById('app').setAttribute('data-theme', themeName === 'Custom' ? 'Midnight' : themeName);
      applyBackgroundTheme(currentBg, false);
    }

    function setAccent(color, persist = true) {
      applyAccentTheme(color, persist, 'Custom');
      applyBackgroundTheme(currentBg, false);
    }

    function resetTheme() {
      applyAccentTheme(THEMES.Midnight.accent, false, 'Midnight');
      applyBackgroundTheme('#050507', false);
      applyMode('light', false);
      document.getElementById('app').setAttribute('data-theme', 'Midnight');
      localStorage.removeItem(THEME_KEY);
      localStorage.removeItem(ACCENT_KEY);
      localStorage.removeItem(BG_KEY);
      localStorage.removeItem(MODE_KEY);
    }

    function bindDailyNote() {
      const note = document.getElementById('daily-note');
      if (!note) return;
      const syncNote = () => {
        data.note = note.value;
        save();
      };
      note.addEventListener('input', syncNote);
      note.addEventListener('change', syncNote);
      note.addEventListener('blur', syncNote);
    }

    document.getElementById('habit-name-input').addEventListener('keydown', (event) => {
      if (event.key === 'Enter') saveHabit();
      if (event.key === 'Escape') closeAddHabit();
    });

    function init() {
      applyMode(currentMode, false);
      if (THEMES[currentTheme]) {
        applyTheme(currentTheme, false);
      } else {
        applyAccentTheme(currentAccent, false);
      }
      applyBackgroundTheme(currentBg, false);
      document.getElementById('accent-picker').value = currentAccent;
      document.getElementById('bg-picker').value = currentBg;
      document.getElementById('accent-picker').addEventListener('input', (event) => setAccent(event.target.value));
      document.getElementById('bg-picker').addEventListener('input', (event) => applyBackgroundTheme(event.target.value));
      const applyBtn = document.getElementById('timer-apply-btn');
      if (applyBtn) applyBtn.addEventListener('click', applyTimerInput);
      document.querySelectorAll('.range-tab').forEach((tab) => {
        tab.classList.toggle('active', tab.dataset.range === currentRange);
      });
      ['timer-hours', 'timer-minutes', 'timer-seconds'].forEach((id) => {
        const input = document.getElementById(id);
        if (!input) return;
        input.addEventListener('keydown', (event) => {
          if (event.key === 'Enter') applyTimerInput();
        });
      });
      updateMonthLabel();
      updateDailyDate();
      updateStats();
      renderHabitTable();
      bindDailyNote();
      updateTimerDisplay();
      updatePomDots();
      if (data.note) document.getElementById('daily-note').value = data.note;
      setTimeout(renderCharts, 80);
    }

    init();
  

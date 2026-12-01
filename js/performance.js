// Performance Dashboard + Performance Lab (charts, workout CRUD, reaction test, 1RM, volume, score)

let weeklyChartInstance = null;
let monthlyChartInstance = null;

const reactionState = {
  phase: 'idle', // idle | waiting | ready | early | result
  timerId: null,
  goTimestamp: 0
};

function getWorkouts() {
  return VelocityData.readJSON(VelocityData.STORAGE_KEYS.WORKOUTS, []);
}

function saveWorkouts(workouts) {
  VelocityData.writeJSON(VelocityData.STORAGE_KEYS.WORKOUTS, workouts);
}

function renderDashboard() {
  const workouts = getWorkouts();
  const reaction = VelocityData.readJSON(VelocityData.STORAGE_KEYS.REACTION, { attemptsMs: [] });
  const scoreData = VelocityData.computePerformanceScore();

  const totalWorkouts = workouts.length;
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  const cutoffStr = sevenDaysAgo.toISOString().split('T')[0];

  const weeklyWorkouts = workouts.filter(w => w.date >= cutoffStr).length;
  const totalVolume = workouts.reduce((sum, w) => sum + (Number(w.volumeKg) || 0), 0);
  const totalCalories = workouts.reduce((sum, w) => sum + (Number(w.calories) || 0), 0);
  const streak = VelocityData.computeWorkoutStreak(workouts);

  document.getElementById('kpiTotalWorkouts').textContent = totalWorkouts;
  document.getElementById('kpiWeeklyFreq').textContent = weeklyWorkouts;
  document.getElementById('kpiTotalVolume').textContent = totalVolume.toLocaleString() + ' kg';
  document.getElementById('kpiTotalCalories').textContent = totalCalories.toLocaleString();
  document.getElementById('kpiStreak').textContent = `${streak}d`;
  document.getElementById('kpiPerfScore').textContent = scoreData.total;

  const hasDemo = workouts.some(w => w.isDemo);
  const bannerMsg = document.getElementById('demoBannerMessage');
  if (bannerMsg) {
    if (workouts.length === 0) {
      bannerMsg.innerHTML = '<strong>No workouts saved:</strong> Log a session below or click <em>Reset Demo Data</em> to load sample entries.';
    } else if (hasDemo) {
      bannerMsg.innerHTML = '<strong>Sample Data Loaded:</strong> Entries tagged <em>DEMO</em> are sample workouts stored in <code>localStorage</code>. Add yours or clear all anytime.';
    } else {
      bannerMsg.innerHTML = '<strong>Your Workout Data:</strong> Showing sessions you logged in this browser.';
    }
  }

  renderPersonalRecords(workouts, reaction);
  renderWorkoutHistory(workouts);
  renderCharts(workouts);
  renderPerformanceScore(scoreData);
  renderReactionStats(reaction);
  VelocityUI.refreshIcons();
}

function renderPersonalRecords(workouts, reaction) {
  const heaviestEl = document.getElementById('prHeaviestLoad');
  const heaviestMeta = document.getElementById('prHeaviestMeta');
  const peakVolEl = document.getElementById('prPeakVolume');
  const peakVolMeta = document.getElementById('prPeakVolumeMeta');
  const longestEl = document.getElementById('prLongestDuration');
  const longestMeta = document.getElementById('prLongestMeta');
  const bestRxEl = document.getElementById('prBestReaction');

  if (workouts.length === 0) {
    heaviestEl.textContent = '0 kg';
    heaviestMeta.textContent = 'No sessions yet';
    peakVolEl.textContent = '0 kg';
    peakVolMeta.textContent = 'No sessions yet';
    longestEl.textContent = '0 min';
    longestMeta.textContent = 'No sessions yet';
  } else {
    const heaviest = workouts.reduce((a, b) => ((b.weightKg || 0) > (a.weightKg || 0) ? b : a));
    const peakVol = workouts.reduce((a, b) => ((b.volumeKg || 0) > (a.volumeKg || 0) ? b : a));
    const longest = workouts.reduce((a, b) => ((b.durationMin || 0) > (a.durationMin || 0) ? b : a));

    heaviestEl.textContent = `${heaviest.weightKg || 0} kg`;
    heaviestMeta.textContent = heaviest.title;
    peakVolEl.textContent = `${(peakVol.volumeKg || 0).toLocaleString()} kg`;
    peakVolMeta.textContent = peakVol.title;
    longestEl.textContent = `${longest.durationMin || 0} min`;
    longestMeta.textContent = longest.title;
  }

  const attempts = reaction.attemptsMs || [];
  bestRxEl.textContent = attempts.length ? `${Math.min(...attempts)} ms` : '-- ms';
}

function renderWorkoutHistory(workouts) {
  const container = document.getElementById('workoutHistoryContainer');
  const countBadge = document.getElementById('historyCountBadge');
  countBadge.textContent = `${workouts.length} ${workouts.length === 1 ? 'Entry' : 'Entries'}`;

  if (workouts.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon"><i data-lucide="clipboard-list"></i></div>
        <h3>No Workouts Logged Yet</h3>
        <p>Add a completed workout using the form above, or restore the sample dataset.</p>
        <button type="button" class="btn btn-primary btn-sm" id="emptyResetDemoBtn">Restore Demo Data</button>
      </div>
    `;
    const btn = document.getElementById('emptyResetDemoBtn');
    if (btn) {
      btn.addEventListener('click', () => {
        VelocityData.resetAllDemoData();
        renderDashboard();
        VelocityUI.showToast('Demo Restored', 'Sample workouts loaded back into localStorage.', 'success');
      });
    }
    return;
  }

  const sorted = [...workouts].sort((a, b) => (b.date > a.date ? 1 : -1));
  const rowsHtml = sorted.map(w => `
    <tr>
      <td>
        <strong>${VelocityUI.escapeHTML(w.title)}</strong>
        ${w.isDemo ? '<span class="badge badge-demo" style="margin-left:0.45rem;">DEMO</span>' : '<span class="badge badge-success" style="margin-left:0.45rem;">USER</span>'}
        ${w.notes ? `<div class="text-muted" style="font-size:0.76rem; margin-top:2px;">${VelocityUI.escapeHTML(w.notes)}</div>` : ''}
      </td>
      <td><span class="badge">${VelocityUI.escapeHTML(w.category)}</span></td>
      <td>${VelocityUI.escapeHTML(w.date)}</td>
      <td>${w.sets} × ${w.reps} @ ${w.weightKg} kg</td>
      <td><strong>${(Number(w.volumeKg) || 0).toLocaleString()} kg</strong></td>
      <td>${w.durationMin} min &bull; ${w.calories} kcal</td>
      <td>
        <button type="button" class="btn btn-danger btn-sm" data-delete-workout="${VelocityUI.escapeHTML(w.id)}">
          Delete
        </button>
      </td>
    </tr>
  `).join('');

  container.innerHTML = `
    <div class="data-table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Session</th>
            <th>Category</th>
            <th>Date</th>
            <th>Sets / Load</th>
            <th>Volume</th>
            <th>Output</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
  `;

  container.querySelectorAll('[data-delete-workout]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-delete-workout');
      saveWorkouts(getWorkouts().filter(w => w.id !== id));
      renderDashboard();
      VelocityUI.showToast('Workout Deleted', 'Entry removed and charts updated.');
    });
  });
}

function renderCharts(workouts) {
  if (typeof window.Chart === 'undefined') return;

  Chart.defaults.color = '#999999';
  Chart.defaults.borderColor = '#292929';
  Chart.defaults.font.family = "'Inter', sans-serif";

  const dayLabels = [];
  const dayVolumes = [];
  const dayCalories = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().split('T')[0];
    const label = d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' });
    const dayItems = workouts.filter(w => w.date === iso);

    dayLabels.push(label);
    dayVolumes.push(dayItems.reduce((s, x) => s + (Number(x.volumeKg) || 0), 0));
    dayCalories.push(dayItems.reduce((s, x) => s + (Number(x.calories) || 0), 0));
  }

  const weeklyCtx = document.getElementById('weeklyChart');
  if (weeklyCtx) {
    // Destroy previous chart before redrawing so tooltips/canvas don't overlap
    if (weeklyChartInstance) weeklyChartInstance.destroy();
    weeklyChartInstance = new Chart(weeklyCtx, {
      type: 'bar',
      data: {
        labels: dayLabels,
        datasets: [
          {
            label: 'Volume (kg)',
            data: dayVolumes,
            backgroundColor: '#FF6A00',
            borderRadius: 2,
            yAxisID: 'y'
          },
          {
            label: 'Est. Calories (kcal)',
            data: dayCalories,
            type: 'line',
            borderColor: '#F5F5F5',
            backgroundColor: 'rgba(245, 245, 245, 0.1)',
            tension: 0.3,
            pointRadius: 4,
            pointBackgroundColor: '#FF914D',
            yAxisID: 'y1'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: { legend: { labels: { boxWidth: 12 } } },
        scales: {
          y: { beginAtZero: true, title: { display: true, text: 'Volume (kg)' }, grid: { color: '#1F1F1F' } },
          y1: { beginAtZero: true, position: 'right', title: { display: true, text: 'Calories' }, grid: { drawOnChartArea: false } }
        }
      }
    });
  }

  const weekLabels = ['3 Weeks Ago', '2 Weeks Ago', 'Last Week', 'This Week'];
  const weekVolumes = [0, 0, 0, 0];
  const weekSessions = [0, 0, 0, 0];
  const now = new Date();
  now.setHours(23, 59, 59, 999);

  workouts.forEach(w => {
    const wd = new Date(w.date + 'T12:00:00');
    const diffDays = Math.floor((now - wd) / (1000 * 60 * 60 * 24));
    if (diffDays >= 0 && diffDays < 28) {
      const bucket = 3 - Math.floor(diffDays / 7);
      if (bucket >= 0 && bucket <= 3) {
        weekVolumes[bucket] += Number(w.volumeKg) || 0;
        weekSessions[bucket] += 1;
      }
    }
  });

  const monthlyCtx = document.getElementById('monthlyChart');
  if (monthlyCtx) {
    if (monthlyChartInstance) monthlyChartInstance.destroy();
    monthlyChartInstance = new Chart(monthlyCtx, {
      type: 'line',
      data: {
        labels: weekLabels,
        datasets: [
          {
            label: 'Weekly Tonnage (kg)',
            data: weekVolumes,
            borderColor: '#FF6A00',
            backgroundColor: 'rgba(255, 106, 0, 0.14)',
            fill: true,
            tension: 0.32,
            pointRadius: 5,
            pointBackgroundColor: '#FF6A00'
          },
          {
            label: 'Sessions Completed',
            data: weekSessions,
            borderColor: '#FF914D',
            borderDash: [5, 5],
            tension: 0.2,
            yAxisID: 'y1'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { boxWidth: 12 } } },
        scales: {
          y: { beginAtZero: true, title: { display: true, text: 'Tonnage (kg)' }, grid: { color: '#1F1F1F' } },
          y1: { beginAtZero: true, position: 'right', suggestedMax: 7, title: { display: true, text: 'Sessions' }, grid: { drawOnChartArea: false } }
        }
      }
    });
  }
}

function initWorkoutForm() {
  const form = document.getElementById('workoutForm');
  const dateInput = document.getElementById('wDate');
  const errorEl = document.getElementById('workoutFormError');
  if (!form) return;

  dateInput.value = new Date().toISOString().split('T')[0];

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    errorEl.textContent = '';

    const title = document.getElementById('wTitle').value.trim();
    const category = document.getElementById('wCategory').value;
    const date = dateInput.value;
    const sets = Number(document.getElementById('wSets').value);
    const reps = Number(document.getElementById('wReps').value);
    const weightKg = Number(document.getElementById('wWeight').value);
    const durationMin = Number(document.getElementById('wDuration').value);
    const calories = Number(document.getElementById('wCalories').value);
    const notes = document.getElementById('wNotes').value.trim();

    if (!title || title.length < 2) {
      errorEl.textContent = 'Please enter a workout title.';
      return;
    }
    if (!date) {
      errorEl.textContent = 'Please choose a valid date.';
      return;
    }
    if (sets < 1 || reps < 1 || weightKg < 0 || durationMin < 5 || calories < 20) {
      errorEl.textContent = 'Check your numbers (sets >= 1, reps >= 1, duration >= 5 min).';
      return;
    }

    const volumeKg = Math.round(reps * weightKg);
    const newEntry = {
      id: 'user-w-' + Date.now(),
      title,
      category,
      date,
      sets,
      reps,
      weightKg,
      volumeKg,
      durationMin,
      calories,
      notes,
      isDemo: false
    };

    const workouts = getWorkouts();
    workouts.unshift(newEntry);
    saveWorkouts(workouts);

    form.reset();
    dateInput.value = new Date().toISOString().split('T')[0];
    renderDashboard();
    VelocityUI.showToast('Workout Logged', `${title} saved (${volumeKg.toLocaleString()} kg).`, 'success');
  });

  const clearBtn = document.getElementById('clearWorkoutsBtn');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      saveWorkouts([]);
      renderDashboard();
      VelocityUI.showToast('Workouts Cleared', 'All logged workouts removed.');
    });
  }

  const resetBtn = document.getElementById('resetDemoBtn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      VelocityData.resetAllDemoData();
      renderDashboard();
      VelocityUI.showToast('Demo Reset', 'Sample workouts and metrics restored.', 'success');
    });
  }
}

function renderReactionStats(reaction) {
  const attempts = reaction.attemptsMs || [];
  const lastEl = document.getElementById('rxLast');
  const bestEl = document.getElementById('rxBest');
  const avgEl = document.getElementById('rxAvg');
  const countEl = document.getElementById('rxCount');

  countEl.textContent = attempts.length;
  if (!attempts.length) {
    lastEl.textContent = '-- ms';
    bestEl.textContent = '-- ms';
    avgEl.textContent = '-- ms';
    return;
  }

  const last = attempts[attempts.length - 1];
  const best = Math.min(...attempts);
  const avg = Math.round(attempts.reduce((a, b) => a + b, 0) / attempts.length);

  lastEl.textContent = `${last} ms`;
  bestEl.textContent = `${best} ms`;
  avgEl.textContent = `${avg} ms`;
}

function initReactionTest() {
  const arena = document.getElementById('reactionArena');
  const headline = document.getElementById('reactionHeadline');
  const sub = document.getElementById('reactionSub');
  const startBtn = document.getElementById('startReactionBtn');
  const resetBtn = document.getElementById('resetReactionBtn');

  if (!arena || !startBtn) return;

  function startTrial() {
    clearTimeout(reactionState.timerId);
    reactionState.phase = 'waiting';
    arena.className = 'reaction-arena state-waiting';
    headline.textContent = 'WAIT FOR ORANGE...';
    sub.textContent = 'Stay ready. Click or press Space when the box turns orange.';

    // Random wait between 1.4s and 3.8s so user cannot predict timing
    const delayMs = 1400 + Math.random() * 2400;
    reactionState.timerId = setTimeout(() => {
      reactionState.phase = 'ready';
      reactionState.goTimestamp = performance.now();
      arena.className = 'reaction-arena state-go';
      headline.textContent = 'REACT NOW!';
      sub.textContent = 'Click or press Spacebar right now!';
    }, delayMs);
  }

  function handleTrigger() {
    if (reactionState.phase === 'idle' || reactionState.phase === 'early' || reactionState.phase === 'result') {
      startTrial();
      return;
    }

    if (reactionState.phase === 'waiting') {
      // Cancel pending timer if user clicked too early
      clearTimeout(reactionState.timerId);
      reactionState.phase = 'early';
      arena.className = 'reaction-arena state-early';
      headline.textContent = 'TOO EARLY — FALSE START';
      sub.textContent = 'You reacted before the orange signal. Click to try again.';
      VelocityUI.showToast('False Start', 'Wait for the orange signal before clicking.', 'error');
      return;
    }

    if (reactionState.phase === 'ready') {
      const elapsedMs = Math.max(1, Math.round(performance.now() - reactionState.goTimestamp));
      reactionState.phase = 'result';
      arena.className = 'reaction-arena';
      headline.textContent = `${elapsedMs} MS`;
      sub.textContent = elapsedMs < 230
        ? 'Fast response! Click inside the box to run another trial.'
        : 'Saved to localStorage. Click inside the box to test again.';

      const reaction = VelocityData.readJSON(VelocityData.STORAGE_KEYS.REACTION, { attemptsMs: [] });
      reaction.attemptsMs.push(elapsedMs);
      VelocityData.writeJSON(VelocityData.STORAGE_KEYS.REACTION, reaction);

      if (elapsedMs < 230) {
        const challenges = VelocityData.readJSON(VelocityData.STORAGE_KEYS.CHALLENGES, []);
        const rxChallenge = challenges.find(c => c.id === 'ch-reaction-sub220');
        if (rxChallenge && !rxChallenge.completed) {
          rxChallenge.progress = 1;
          rxChallenge.completed = true;
          VelocityData.writeJSON(VelocityData.STORAGE_KEYS.CHALLENGES, challenges);
          VelocityUI.showToast('Challenge Completed', `Sub-230ms benchmark hit (${elapsedMs} ms).`, 'success');
        }
      }

      renderDashboard();
    }
  }

  startBtn.addEventListener('click', startTrial);
  arena.addEventListener('click', handleTrigger);
  arena.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      handleTrigger();
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      clearTimeout(reactionState.timerId);
      reactionState.phase = 'idle';
      arena.className = 'reaction-arena';
      headline.textContent = 'READY TO TEST';
      sub.textContent = 'Click Start Trial or click inside the box to begin.';
      VelocityData.writeJSON(VelocityData.STORAGE_KEYS.REACTION, { attemptsMs: [] });
      renderDashboard();
      VelocityUI.showToast('Trials Cleared', 'Reaction history cleared.');
    });
  }
}

function initLabCalculators() {
  const oneRmForm = document.getElementById('oneRmForm');
  const rmWeight = document.getElementById('rmWeight');
  const rmReps = document.getElementById('rmReps');
  const rmOutput = document.getElementById('rmOutput');

  function calcOneRm() {
    const w = Number(rmWeight.value);
    const r = Number(rmReps.value);
    if (w <= 0 || r < 1 || r > 20) {
      rmOutput.textContent = 'Invalid input';
      return;
    }
    // Epley formula: 1RM = weight * (1 + reps / 30)
    const epley = r === 1 ? w : w * (1 + r / 30);
    rmOutput.textContent = `${epley.toFixed(1)} kg`;
    document.getElementById('rm90').textContent = `${Math.round(epley * 0.9)} kg`;
    document.getElementById('rm80').textContent = `${Math.round(epley * 0.8)} kg`;
    document.getElementById('rm70').textContent = `${Math.round(epley * 0.7)} kg`;
  }

  if (oneRmForm) {
    oneRmForm.addEventListener('submit', (e) => { e.preventDefault(); calcOneRm(); });
    rmWeight.addEventListener('input', calcOneRm);
    rmReps.addEventListener('input', calcOneRm);
    calcOneRm();
  }

  const volForm = document.getElementById('volumeForm');
  const volSets = document.getElementById('volSets');
  const volReps = document.getElementById('volReps');
  const volWeight = document.getElementById('volWeight');
  const volOutput = document.getElementById('volOutput');
  const volBreakdown = document.getElementById('volBreakdown');

  function calcVolume() {
    const s = Math.max(0, Number(volSets.value));
    const r = Math.max(0, Number(volReps.value));
    const w = Math.max(0, Number(volWeight.value));
    const total = Math.round(s * r * w);
    volOutput.textContent = `${total.toLocaleString()} kg`;
    volBreakdown.textContent = `${s} sets × ${r} reps × ${w} kg`;
  }

  if (volForm) {
    volForm.addEventListener('submit', (e) => { e.preventDefault(); calcVolume(); });
    volSets.addEventListener('input', calcVolume);
    volReps.addEventListener('input', calcVolume);
    volWeight.addEventListener('input', calcVolume);
    calcVolume();
  }
}

function renderPerformanceScore(scoreData) {
  const totalEl = document.getElementById('labScoreTotal');
  const barEl = document.getElementById('labScoreBar');
  if (!totalEl) return;

  const { total, breakdown } = scoreData;
  totalEl.textContent = total;
  barEl.style.width = `${Math.min(100, Math.round((total / 1000) * 100))}%`;

  document.getElementById('scActivity').textContent = `${breakdown.activityPoints} pts (${breakdown.workoutCount} sessions)`;
  document.getElementById('scStreak').textContent = `${breakdown.consistencyPoints} pts (${breakdown.streak}d streak)`;
  document.getElementById('scChallenges').textContent = `${breakdown.challengePoints} pts (${breakdown.completedChallenges} done)`;
  document.getElementById('scNutrition').textContent = `${breakdown.nutritionBonus} pts`;
  document.getElementById('scReaction').textContent = `${breakdown.reactionBonus} pts`;
}

document.addEventListener('DOMContentLoaded', () => {
  initWorkoutForm();
  initReactionTest();
  initLabCalculators();
  renderDashboard();
});
// Challenges, achievement badges, and local demonstration leaderboard

function renderChallengesPage() {
  const challenges = VelocityData.readJSON(VelocityData.STORAGE_KEYS.CHALLENGES, VelocityData.DEMO_CHALLENGES);
  const completedCount = challenges.filter(c => c.completed).length;

  document.getElementById('challengesSummaryBadge').textContent = `${completedCount} / ${challenges.length} Completed`;
  document.getElementById('unlockedBadgesCount').textContent = `${completedCount} Unlocked`;

  const grid = document.getElementById('challengesGrid');
  grid.innerHTML = challenges.map(ch => {
    const pct = Math.min(100, Math.round((ch.progress / ch.target) * 100));
    const stepIncrement = ch.target >= 1000 ? 2500 : ch.target >= 50 ? 20 : 1;

    return `
      <article class="challenge-card ${ch.completed ? 'completed' : ''}">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
          <span class="badge ${ch.completed ? 'badge-success' : 'badge-accent'}">${VelocityUI.escapeHTML(ch.category)}</span>
          <span class="badge">+${ch.points} PTS</span>
        </div>
        <div>
          <h3 class="challenge-title">${VelocityUI.escapeHTML(ch.title)}</h3>
          <p class="text-muted" style="font-size:0.85rem; margin-top:0.35rem;">${VelocityUI.escapeHTML(ch.description)}</p>
        </div>
        <div>
          <div style="display:flex; justify-content:space-between; font-size:0.8rem; margin-bottom:0.4rem;">
            <span class="text-muted">Progress</span>
            <strong>${Math.min(ch.progress, ch.target).toLocaleString()} / ${ch.target.toLocaleString()} ${VelocityUI.escapeHTML(ch.unit)}</strong>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${pct}%;"></div>
          </div>
        </div>
        <div style="display:flex; gap:0.6rem; margin-top:auto;">
          <button type="button" class="btn btn-secondary btn-sm" style="flex:1;" data-inc-ch="${VelocityUI.escapeHTML(ch.id)}" data-step="${stepIncrement}" ${ch.completed ? 'disabled' : ''}>
            +${stepIncrement.toLocaleString()} ${VelocityUI.escapeHTML(ch.unit)}
          </button>
          <button type="button" class="btn ${ch.completed ? 'btn-ghost' : 'btn-primary'} btn-sm" style="flex:1;" data-toggle-ch="${VelocityUI.escapeHTML(ch.id)}">
            ${ch.completed ? 'Completed ✓' : 'Mark Complete'}
          </button>
        </div>
      </article>
    `;
  }).join('');

  grid.querySelectorAll('[data-inc-ch]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-inc-ch');
      const step = Number(btn.getAttribute('data-step'));
      const list = VelocityData.readJSON(VelocityData.STORAGE_KEYS.CHALLENGES, VelocityData.DEMO_CHALLENGES);
      const item = list.find(c => c.id === id);
      if (!item) return;

      item.progress = Math.min(item.target, item.progress + step);
      if (item.progress >= item.target) {
        item.completed = true;
        VelocityUI.showToast('Challenge Complete', `Unlocked badge: ${item.badge}`, 'success');
      }
      VelocityData.writeJSON(VelocityData.STORAGE_KEYS.CHALLENGES, list);
      renderChallengesPage();
    });
  });

  grid.querySelectorAll('[data-toggle-ch]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-toggle-ch');
      const list = VelocityData.readJSON(VelocityData.STORAGE_KEYS.CHALLENGES, VelocityData.DEMO_CHALLENGES);
      const item = list.find(c => c.id === id);
      if (!item) return;

      item.completed = !item.completed;
      item.progress = item.completed ? item.target : 0;
      VelocityData.writeJSON(VelocityData.STORAGE_KEYS.CHALLENGES, list);
      renderChallengesPage();
      VelocityUI.showToast(item.completed ? 'Badge Unlocked' : 'Challenge Reopened', item.title, item.completed ? 'success' : 'info');
    });
  });

  const badgesRack = document.getElementById('badgesRack');
  const iconMap = ['flame', 'footprints', 'shield-check', 'dumbbell', 'utensils', 'zap'];
  badgesRack.innerHTML = challenges.map((ch, idx) => `
    <div class="achievement-tile ${ch.completed ? 'unlocked' : ''}">
      <div class="achievement-icon-box">
        <i data-lucide="${iconMap[idx % iconMap.length]}"></i>
      </div>
      <div class="font-heading" style="font-size:0.85rem; text-transform:uppercase; letter-spacing:0.06em;">${VelocityUI.escapeHTML(ch.badge)}</div>
      <div class="text-muted" style="font-size:0.72rem; margin-top:4px;">${ch.completed ? 'UNLOCKED' : 'LOCKED'}</div>
    </div>
  `).join('');

  // Merge live user score with static demo athletes for leaderboard display
  const profile = VelocityData.readJSON(VelocityData.STORAGE_KEYS.PROFILE, VelocityData.DEMO_PROFILE);
  const workouts = VelocityData.readJSON(VelocityData.STORAGE_KEYS.WORKOUTS, []);
  const streak = VelocityData.computeWorkoutStreak(workouts);
  const liveScore = VelocityData.computePerformanceScore().total;

  const combined = [
    ...VelocityData.DEMO_LEADERBOARD_ATHLETES.map(a => ({
      name: a.name,
      discipline: a.discipline,
      sessions: a.weeklyWorkouts,
      streak: a.streakDays,
      score: a.baseScore,
      isCurrentUser: false
    })),
    {
      name: `${profile.name} (You)`,
      discipline: profile.primaryDiscipline,
      sessions: workouts.length,
      streak,
      score: liveScore,
      isCurrentUser: true
    }
  ].sort((a, b) => b.score - a.score);

  const tbody = document.getElementById('leaderboardBody');
  tbody.innerHTML = combined.map((row, idx) => `
    <tr style="${row.isCurrentUser ? 'background:rgba(255,106,0,0.09); border-left:3px solid var(--accent-primary);' : ''}">
      <td><strong class="font-display" style="font-size:1.45rem;">#${idx + 1}</strong></td>
      <td><strong>${VelocityUI.escapeHTML(row.name)}</strong></td>
      <td>${VelocityUI.escapeHTML(row.discipline)}</td>
      <td>${row.sessions}</td>
      <td>${row.streak}d</td>
      <td><strong class="text-accent">${row.score} pts</strong></td>
      <td>
        ${row.isCurrentUser
          ? '<span class="badge badge-success">YOU (LOCAL)</span>'
          : '<span class="badge badge-demo">DEMO DATA</span>'}
      </td>
    </tr>
  `).join('');

  VelocityUI.refreshIcons();
}

document.addEventListener('DOMContentLoaded', () => {
  const resetBtn = document.getElementById('resetChallengesBtn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      VelocityData.writeJSON(VelocityData.STORAGE_KEYS.CHALLENGES, VelocityData.DEMO_CHALLENGES);
      renderChallengesPage();
      VelocityUI.showToast('Challenges Reset', 'Challenge progress restored.');
    });
  }
  renderChallengesPage();
});
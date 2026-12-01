// Personal Profile: view/edit athlete profile, lifetime stats, and JSON backup export

function getInitials(name) {
  return (name || 'V')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join('');
}

function renderProfile() {
  const profile = VelocityData.readJSON(VelocityData.STORAGE_KEYS.PROFILE, VelocityData.DEMO_PROFILE);
  const workouts = VelocityData.readJSON(VelocityData.STORAGE_KEYS.WORKOUTS, []);
  const plans = VelocityData.readJSON(VelocityData.STORAGE_KEYS.PLANS, []);
  const challenges = VelocityData.readJSON(VelocityData.STORAGE_KEYS.CHALLENGES, []);
  const reaction = VelocityData.readJSON(VelocityData.STORAGE_KEYS.REACTION, { attemptsMs: [] });
  const score = VelocityData.computePerformanceScore().total;

  document.getElementById('profileInitials').textContent = getInitials(profile.name);
  document.getElementById('profileDisplayName').textContent = profile.name;
  document.getElementById('profileDisplayHandle').textContent = profile.handle;
  document.getElementById('profileDisplayBio').textContent = profile.bio;
  document.getElementById('statAge').textContent = profile.age;
  document.getElementById('statHw').textContent = `${profile.heightCm} / ${profile.weightKg}`;
  document.getElementById('statWorkouts').textContent = workouts.length;
  document.getElementById('statScore').textContent = score;
  document.getElementById('statGoal').textContent = profile.fitnessGoal;
  document.getElementById('statActivity').textContent = profile.activityLevel;
  document.getElementById('statDiscipline').textContent = profile.primaryDiscipline;

  document.getElementById('profName').value = profile.name;
  document.getElementById('profHandle').value = profile.handle;
  document.getElementById('profAge').value = profile.age;
  document.getElementById('profHeight').value = profile.heightCm;
  document.getElementById('profWeight').value = profile.weightKg;
  document.getElementById('profDiscipline').value = profile.primaryDiscipline;
  document.getElementById('profGoal').value = profile.fitnessGoal;
  document.getElementById('profActivity').value = profile.activityLevel;
  document.getElementById('profBio').value = profile.bio;

  const heaviest = workouts.length ? Math.max(...workouts.map(w => Number(w.weightKg) || 0)) : 0;
  const totalVol = workouts.reduce((s, w) => s + (Number(w.volumeKg) || 0), 0);
  const bestRx = reaction.attemptsMs && reaction.attemptsMs.length ? Math.min(...reaction.attemptsMs) : null;

  document.getElementById('profileRecordsSummary').innerHTML = `
    <div class="surface-elevated" style="padding:1rem;">
      <div class="form-label">Heaviest Lift</div>
      <div class="font-display" style="font-size:2rem; margin-top:0.25rem;">${heaviest} kg</div>
    </div>
    <div class="surface-elevated" style="padding:1rem;">
      <div class="form-label">Total Volume</div>
      <div class="font-display" style="font-size:2rem; margin-top:0.25rem;">${totalVol.toLocaleString()} kg</div>
    </div>
    <div class="surface-elevated" style="padding:1rem;">
      <div class="form-label">Fastest Reaction</div>
      <div class="font-display text-accent" style="font-size:2rem; margin-top:0.25rem;">${bestRx ? bestRx + ' ms' : '--'}</div>
    </div>
  `;

  const unlocked = challenges.filter(c => c.completed);
  const badgesEl = document.getElementById('profileBadgesSummary');
  if (unlocked.length === 0) {
    badgesEl.innerHTML = '<span class="text-muted" style="font-size:0.85rem;">No badges unlocked yet. Complete challenges to earn them.</span>';
  } else {
    badgesEl.innerHTML = unlocked.map(b => `<span class="badge badge-accent">${VelocityUI.escapeHTML(b.badge)} ✓</span>`).join('');
  }

  const plansHtml = plans.length
    ? plans.map(p => `<li style="padding:0.55rem 0; border-bottom:1px solid var(--border-color); display:flex; justify-content:space-between;"><span>${VelocityUI.escapeHTML(p.name)}</span><span class="badge">${VelocityUI.escapeHTML(p.focus)}</span></li>`).join('')
    : '<li class="text-muted" style="font-size:0.85rem;">No saved workout plans yet.</li>';

  const recentHtml = workouts.slice(0, 4).length
    ? workouts.slice(0, 4).map(w => `<li style="padding:0.55rem 0; border-bottom:1px solid var(--border-color); display:flex; justify-content:space-between;"><span>${VelocityUI.escapeHTML(w.title)}</span><span class="text-muted" style="font-size:0.8rem;">${VelocityUI.escapeHTML(w.date)} &bull; ${(w.volumeKg || 0).toLocaleString()} kg</span></li>`).join('')
    : '<li class="text-muted" style="font-size:0.85rem;">No workouts logged yet.</li>';

  document.getElementById('profilePlansAndHistory').innerHTML = `
    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:1.5rem;">
      <div>
        <h3 class="form-label" style="margin-bottom:0.6rem;">Saved Plans (${plans.length})</h3>
        <ul>${plansHtml}</ul>
      </div>
      <div>
        <h3 class="form-label" style="margin-bottom:0.6rem;">Recent Workouts (${workouts.length})</h3>
        <ul>${recentHtml}</ul>
      </div>
    </div>
  `;

  VelocityUI.refreshIcons();
}

function initProfileEvents() {
  const form = document.getElementById('profileForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('profName').value.trim();
      const handle = document.getElementById('profHandle').value.trim();
      const age = Number(document.getElementById('profAge').value);
      const heightCm = Number(document.getElementById('profHeight').value);
      const weightKg = Number(document.getElementById('profWeight').value);
      const primaryDiscipline = document.getElementById('profDiscipline').value.trim();
      const fitnessGoal = document.getElementById('profGoal').value;
      const activityLevel = document.getElementById('profActivity').value;
      const bio = document.getElementById('profBio').value.trim();

      if (!name || age < 14 || heightCm < 120 || weightKg < 35) {
        VelocityUI.showToast('Check Details', 'Please enter a valid name, age, height, and weight.', 'error');
        return;
      }

      VelocityData.writeJSON(VelocityData.STORAGE_KEYS.PROFILE, {
        name,
        handle: handle.startsWith('@') ? handle : '@' + handle,
        age,
        heightCm,
        weightKg,
        sex: 'male',
        primaryDiscipline,
        fitnessGoal,
        activityLevel,
        bio,
        isDemo: false
      });
      renderProfile();
      VelocityUI.showToast('Profile Saved', 'Profile changes saved to localStorage.', 'success');
    });
  }

  document.getElementById('resetAllDemoProfileBtn').addEventListener('click', () => {
    VelocityData.resetAllDemoData();
    renderProfile();
    VelocityUI.showToast('Data Reset', 'Sample demo data restored across all pages.', 'success');
  });

  document.getElementById('exportProfileJsonBtn').addEventListener('click', () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      profile: VelocityData.readJSON(VelocityData.STORAGE_KEYS.PROFILE, {}),
      workouts: VelocityData.readJSON(VelocityData.STORAGE_KEYS.WORKOUTS, []),
      plans: VelocityData.readJSON(VelocityData.STORAGE_KEYS.PLANS, []),
      nutrition: VelocityData.readJSON(VelocityData.STORAGE_KEYS.NUTRITION, {}),
      challenges: VelocityData.readJSON(VelocityData.STORAGE_KEYS.CHALLENGES, []),
      reaction: VelocityData.readJSON(VelocityData.STORAGE_KEYS.REACTION, {})
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'velocity-local-backup.json';
    link.click();
    URL.revokeObjectURL(url);
    VelocityUI.showToast('Backup Downloaded', 'Saved velocity-local-backup.json.');
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initProfileEvents();
  renderProfile();
});
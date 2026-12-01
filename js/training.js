// Training Lab: search, muscle/difficulty filters, detail modal, and custom workout plan builder

const filterState = {
  query: '',
  muscle: 'All',
  difficulty: 'All'
};

let draftPlanExercises = [];

function getFilteredExercises() {
  const q = filterState.query.toLowerCase();
  return VelocityData.EXERCISES.filter(ex => {
    const matchesMuscle = filterState.muscle === 'All' || ex.muscleGroup === filterState.muscle;
    const matchesDiff = filterState.difficulty === 'All' || ex.difficulty === filterState.difficulty;
    const matchesQuery = !q ||
      ex.name.toLowerCase().includes(q) ||
      ex.muscleGroup.toLowerCase().includes(q) ||
      ex.equipment.toLowerCase().includes(q);
    return matchesMuscle && matchesDiff && matchesQuery;
  });
}

function renderExercises() {
  const grid = document.getElementById('exerciseGrid');
  const badge = document.getElementById('exerciseCountBadge');
  const list = getFilteredExercises();

  badge.textContent = `${list.length} ${list.length === 1 ? 'Exercise' : 'Exercises'}`;

  if (list.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1;">
        <div class="empty-state-icon"><i data-lucide="search-x"></i></div>
        <h3>No Exercises Found</h3>
        <p>Try clearing your search keyword or switching filters.</p>
        <button type="button" id="resetExFiltersBtn" class="btn btn-secondary btn-sm">Reset Filters</button>
      </div>
    `;
    const resetBtn = document.getElementById('resetExFiltersBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        filterState.query = '';
        filterState.muscle = 'All';
        filterState.difficulty = 'All';
        document.getElementById('exerciseSearch').value = '';
        document.getElementById('difficultyFilter').value = 'All';
        document.querySelectorAll('#muscleFilterPills .filter-pill').forEach(p => {
          p.classList.toggle('active', p.dataset.muscle === 'All');
        });
        renderExercises();
      });
    }
    VelocityUI.refreshIcons();
    return;
  }

  grid.innerHTML = list.map(ex => `
    <article class="exercise-card">
      <div class="exercise-card-media">
        <img src="${VelocityUI.escapeHTML(ex.image)}" alt="${VelocityUI.escapeHTML(ex.name)}" loading="lazy">
      </div>
      <div class="exercise-card-body">
        <div style="display:flex; justify-content:space-between; gap:0.5rem; flex-wrap:wrap;">
          <span class="badge badge-accent">${VelocityUI.escapeHTML(ex.muscleGroup)}</span>
          <span class="badge">${VelocityUI.escapeHTML(ex.difficulty)}</span>
        </div>
        <h3 class="exercise-card-title">${VelocityUI.escapeHTML(ex.name)}</h3>
        <div class="exercise-meta-line">${VelocityUI.escapeHTML(ex.equipment)}</div>
        <div class="exercise-meta-line" style="color:var(--text-primary);">${VelocityUI.escapeHTML(ex.setsReps)}</div>
        <div class="exercise-card-actions">
          <button type="button" class="btn btn-secondary btn-sm" style="flex:1;" data-view-exercise="${VelocityUI.escapeHTML(ex.id)}">
            Details
          </button>
          <button type="button" class="btn btn-primary btn-sm" style="flex:1;" data-add-draft="${VelocityUI.escapeHTML(ex.id)}">
            + Add to Plan
          </button>
        </div>
      </div>
    </article>
  `).join('');

  grid.querySelectorAll('[data-view-exercise]').forEach(btn => {
    btn.addEventListener('click', () => openExerciseModal(btn.getAttribute('data-view-exercise')));
  });

  grid.querySelectorAll('[data-add-draft]').forEach(btn => {
    btn.addEventListener('click', () => addExerciseToDraft(btn.getAttribute('data-add-draft')));
  });

  VelocityUI.refreshIcons();
}

function openExerciseModal(exerciseId) {
  const ex = VelocityData.EXERCISES.find(item => item.id === exerciseId);
  if (!ex) return;

  const modal = document.getElementById('exerciseModal');
  document.getElementById('modalExerciseGroup').textContent = `${ex.muscleGroup} // ${ex.difficulty}`;
  document.getElementById('modalExerciseTitle').textContent = ex.name;

  const stepsHtml = ex.instructions.map((step, i) => `
    <li style="display:flex; gap:0.75rem; margin-bottom:0.65rem;">
      <span class="badge badge-accent" style="height:fit-content;">0${i + 1}</span>
      <span style="font-size:0.9rem; color:var(--text-primary);">${VelocityUI.escapeHTML(step)}</span>
    </li>
  `).join('');

  document.getElementById('modalExerciseBody').innerHTML = `
    <div style="aspect-ratio:16/9; overflow:hidden; border:1px solid var(--border-color); margin-bottom:1.25rem;">
      <img src="${VelocityUI.escapeHTML(ex.image)}" alt="${VelocityUI.escapeHTML(ex.name)}" style="width:100%; height:100%; object-fit:cover;">
    </div>
    <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:0.75rem; margin-bottom:1.25rem;">
      <div class="surface-elevated" style="padding:0.85rem;">
        <div class="form-label">Equipment</div>
        <div style="font-size:0.85rem; margin-top:4px;">${VelocityUI.escapeHTML(ex.equipment)}</div>
      </div>
      <div class="surface-elevated" style="padding:0.85rem;">
        <div class="form-label">Suggested Sets/Reps</div>
        <div style="font-size:0.85rem; margin-top:4px;">${VelocityUI.escapeHTML(ex.setsReps)}</div>
      </div>
      <div class="surface-elevated" style="padding:0.85rem;">
        <div class="form-label">Muscles Worked</div>
        <div style="font-size:0.85rem; margin-top:4px;">${VelocityUI.escapeHTML(ex.targetMuscles)}</div>
      </div>
    </div>
    <h3 class="form-label" style="margin-bottom:0.75rem;">How to Perform</h3>
    <ol style="margin-bottom:1.5rem;">${stepsHtml}</ol>
    <button type="button" class="btn btn-primary" id="modalAddDraftBtn" style="width:100%;">
      Add "${VelocityUI.escapeHTML(ex.name)}" to Custom Plan
    </button>
  `;

  const addBtn = document.getElementById('modalAddDraftBtn');
  if (addBtn) {
    addBtn.addEventListener('click', () => {
      addExerciseToDraft(ex.id);
      closeExerciseModal();
    });
  }

  modal.classList.add('open');
}

function closeExerciseModal() {
  const modal = document.getElementById('exerciseModal');
  if (modal) modal.classList.remove('open');
}

function addExerciseToDraft(exerciseId) {
  const ex = VelocityData.EXERCISES.find(item => item.id === exerciseId);
  if (!ex) return;

  const existing = draftPlanExercises.find(d => d.exerciseId === exerciseId);
  if (existing) {
    existing.targetSets += 1;
    VelocityUI.showToast('Updated Sets', `${ex.name} sets bumped to ${existing.targetSets}.`);
  } else {
    draftPlanExercises.push({
      exerciseId: ex.id,
      name: ex.name,
      targetSets: 4,
      targetReps: 8,
      completedSets: 0
    });
    VelocityUI.showToast('Added to Plan', `${ex.name} added to your draft plan.`, 'success');
  }
  renderDraftBuilder();
}

function renderDraftBuilder() {
  const container = document.getElementById('builderDraftList');
  const countBadge = document.getElementById('builderDraftCount');
  countBadge.textContent = `${draftPlanExercises.length} ${draftPlanExercises.length === 1 ? 'Item' : 'Items'}`;

  if (draftPlanExercises.length === 0) {
    container.innerHTML = `
      <div class="surface-elevated" style="text-align:center; padding:1.25rem;">
        <p class="text-muted" style="font-size:0.84rem;">No exercises added yet. Click <strong>+ Add to Plan</strong> on any card.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = draftPlanExercises.map((item, idx) => `
    <div class="builder-item">
      <div class="builder-item-top">
        <strong style="font-size:0.9rem;">${VelocityUI.escapeHTML(item.name)}</strong>
        <button type="button" class="btn btn-danger btn-sm" data-remove-draft="${idx}" style="padding:0.25rem 0.5rem;">Remove</button>
      </div>
      <div class="builder-item-controls">
        <div>
          <label class="form-label" style="font-size:0.65rem;">Sets</label>
          <input type="number" class="form-control" style="padding:0.4rem 0.55rem;" min="1" max="20" value="${item.targetSets}" data-draft-sets="${idx}">
        </div>
        <div>
          <label class="form-label" style="font-size:0.65rem;">Reps</label>
          <input type="number" class="form-control" style="padding:0.4rem 0.55rem;" min="1" max="100" value="${item.targetReps}" data-draft-reps="${idx}">
        </div>
        <div style="display:flex; align-items:flex-end;">
          <span class="badge" style="width:100%; justify-content:center; padding:0.5rem;">${item.targetSets}×${item.targetReps}</span>
        </div>
      </div>
    </div>
  `).join('');

  container.querySelectorAll('[data-remove-draft]').forEach(btn => {
    btn.addEventListener('click', () => {
      draftPlanExercises.splice(Number(btn.getAttribute('data-remove-draft')), 1);
      renderDraftBuilder();
    });
  });

  container.querySelectorAll('[data-draft-sets]').forEach(inp => {
    inp.addEventListener('change', () => {
      const i = Number(inp.getAttribute('data-draft-sets'));
      draftPlanExercises[i].targetSets = Math.max(1, Number(inp.value) || 1);
      renderDraftBuilder();
    });
  });

  container.querySelectorAll('[data-draft-reps]').forEach(inp => {
    inp.addEventListener('change', () => {
      const i = Number(inp.getAttribute('data-draft-reps'));
      draftPlanExercises[i].targetReps = Math.max(1, Number(inp.value) || 1);
      renderDraftBuilder();
    });
  });
}

function renderSavedPlans() {
  const plans = VelocityData.readJSON(VelocityData.STORAGE_KEYS.PLANS, []);
  const grid = document.getElementById('savedPlansGrid');
  const countBadge = document.getElementById('savedPlansCount');
  countBadge.textContent = `${plans.length} ${plans.length === 1 ? 'Plan' : 'Plans'}`;

  if (plans.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1;">
        <div class="empty-state-icon"><i data-lucide="layers"></i></div>
        <h3>No Saved Workout Plans</h3>
        <p>Use the Custom Plan Builder to save your own training routine.</p>
      </div>
    `;
    VelocityUI.refreshIcons();
    return;
  }

  grid.innerHTML = plans.map(plan => {
    const totalTargetSets = plan.exercises.reduce((s, e) => s + e.targetSets, 0);
    const totalDoneSets = plan.exercises.reduce((s, e) => s + Math.min(e.completedSets, e.targetSets), 0);
    const pct = totalTargetSets > 0 ? Math.round((totalDoneSets / totalTargetSets) * 100) : 0;

    const exRows = plan.exercises.map((ex, exIdx) => `
      <div class="plan-exercise-row">
        <div>
          <div style="font-weight:500; font-size:0.9rem;">${VelocityUI.escapeHTML(ex.name)}</div>
          <div class="text-muted" style="font-size:0.76rem;">Target: ${ex.targetSets} sets × ${ex.targetReps} reps</div>
        </div>
        <div class="set-stepper">
          <button type="button" class="step-btn" data-step-plan="${VelocityUI.escapeHTML(plan.id)}" data-step-ex="${exIdx}" data-delta="-1" aria-label="Decrease completed sets">−</button>
          <span style="min-width:54px; text-align:center; font-size:0.85rem; font-weight:600;">${ex.completedSets}/${ex.targetSets}</span>
          <button type="button" class="step-btn" data-step-plan="${VelocityUI.escapeHTML(plan.id)}" data-step-ex="${exIdx}" data-delta="1" aria-label="Increase completed sets">+</button>
        </div>
      </div>
    `).join('');

    return `
      <article class="plan-card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:1rem; margin-bottom:0.85rem;">
          <div>
            <div style="display:flex; gap:0.45rem; align-items:center; flex-wrap:wrap;">
              <span class="badge badge-accent">${VelocityUI.escapeHTML(plan.focus)}</span>
              ${plan.isDemo ? '<span class="badge badge-demo">TEMPLATE</span>' : '<span class="badge badge-success">CUSTOM</span>'}
            </div>
            <h3 class="font-heading" style="font-size:1.25rem; margin-top:0.5rem;">${VelocityUI.escapeHTML(plan.name)}</h3>
          </div>
          <button type="button" class="btn btn-danger btn-sm" data-delete-plan="${VelocityUI.escapeHTML(plan.id)}">Delete</button>
        </div>

        <div style="display:flex; justify-content:space-between; font-size:0.78rem; margin-bottom:0.35rem;">
          <span class="text-muted">Sets Completed</span>
          <strong>${pct}% (${totalDoneSets}/${totalTargetSets} sets)</strong>
        </div>
        <div class="progress-track" style="margin-bottom:1rem;">
          <div class="progress-fill" style="width:${pct}%;"></div>
        </div>

        <div>${exRows}</div>

        <div style="margin-top:1.15rem; display:flex; gap:0.65rem; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-sm" style="flex:1;" data-log-plan="${VelocityUI.escapeHTML(plan.id)}">
            Log Session to Dashboard
          </button>
        </div>
      </article>
    `;
  }).join('');

  grid.querySelectorAll('[data-step-plan]').forEach(btn => {
    btn.addEventListener('click', () => {
      const planId = btn.getAttribute('data-step-plan');
      const exIdx = Number(btn.getAttribute('data-step-ex'));
      const delta = Number(btn.getAttribute('data-delta'));
      const plansData = VelocityData.readJSON(VelocityData.STORAGE_KEYS.PLANS, []);
      const targetPlan = plansData.find(p => p.id === planId);
      if (!targetPlan) return;
      const item = targetPlan.exercises[exIdx];
      item.completedSets = Math.max(0, Math.min(item.targetSets, item.completedSets + delta));
      VelocityData.writeJSON(VelocityData.STORAGE_KEYS.PLANS, plansData);
      renderSavedPlans();
    });
  });

  grid.querySelectorAll('[data-delete-plan]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-delete-plan');
      const updated = VelocityData.readJSON(VelocityData.STORAGE_KEYS.PLANS, []).filter(p => p.id !== id);
      VelocityData.writeJSON(VelocityData.STORAGE_KEYS.PLANS, updated);
      renderSavedPlans();
      VelocityUI.showToast('Plan Deleted', 'Workout plan removed.');
    });
  });

  grid.querySelectorAll('[data-log-plan]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-log-plan');
      const plansData = VelocityData.readJSON(VelocityData.STORAGE_KEYS.PLANS, []);
      const plan = plansData.find(p => p.id === id);
      if (!plan) return;

      const completedSets = plan.exercises.reduce((s, e) => s + e.completedSets, 0) ||
                            plan.exercises.reduce((s, e) => s + e.targetSets, 0);
      const totalReps = plan.exercises.reduce((s, e) => s + (Math.max(1, e.completedSets) * e.targetReps), 0);
      const estWeight = 60;
      const workouts = VelocityData.readJSON(VelocityData.STORAGE_KEYS.WORKOUTS, []);
      workouts.unshift({
        id: 'plan-log-' + Date.now(),
        title: plan.name,
        category: 'Legs',
        date: new Date().toISOString().split('T')[0],
        sets: completedSets,
        reps: totalReps,
        weightKg: estWeight,
        volumeKg: totalReps * estWeight,
        durationMin: Math.max(25, completedSets * 3),
        calories: Math.max(200, completedSets * 28),
        notes: `Logged from Training Lab (${plan.focus}).`,
        isDemo: false
      });
      VelocityData.writeJSON(VelocityData.STORAGE_KEYS.WORKOUTS, workouts);
      VelocityUI.showToast('Session Logged', `${plan.name} added to Performance Dashboard!`, 'success');
    });
  });

  VelocityUI.refreshIcons();
}

function initTrainingEvents() {
  const searchInput = document.getElementById('exerciseSearch');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      filterState.query = e.target.value.trim();
      renderExercises();
    });
  }

  const diffSelect = document.getElementById('difficultyFilter');
  if (diffSelect) {
    diffSelect.addEventListener('change', (e) => {
      filterState.difficulty = e.target.value;
      renderExercises();
    });
  }

  document.querySelectorAll('#muscleFilterPills .filter-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('#muscleFilterPills .filter-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      filterState.muscle = pill.dataset.muscle;
      renderExercises();
    });
  });

  const closeModalBtn = document.getElementById('closeExerciseModal');
  if (closeModalBtn) closeModalBtn.addEventListener('click', closeExerciseModal);

  const modal = document.getElementById('exerciseModal');
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target.id === 'exerciseModal') closeExerciseModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeExerciseModal();
  });

  const builderForm = document.getElementById('planBuilderForm');
  if (builderForm) {
    builderForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('planNameInput').value.trim();
      const focus = document.getElementById('planFocusInput').value.trim();

      if (!name || name.length < 2) {
        VelocityUI.showToast('Missing Plan Name', 'Enter a name for your workout plan.', 'error');
        return;
      }
      if (draftPlanExercises.length === 0) {
        VelocityUI.showToast('No Exercises Added', 'Add at least one exercise first.', 'error');
        return;
      }

      const plans = VelocityData.readJSON(VelocityData.STORAGE_KEYS.PLANS, []);
      plans.unshift({
        id: 'plan-' + Date.now(),
        name,
        focus: focus || 'Custom Training',
        createdAt: new Date().toISOString().split('T')[0],
        isDemo: false,
        exercises: JSON.parse(JSON.stringify(draftPlanExercises))
      });
      VelocityData.writeJSON(VelocityData.STORAGE_KEYS.PLANS, plans);

      draftPlanExercises = [];
      e.target.reset();
      renderDraftBuilder();
      renderSavedPlans();
      VelocityUI.showToast('Plan Saved', `${name} added to Saved Workout Plans.`, 'success');
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initTrainingEvents();
  renderExercises();
  renderDraftBuilder();
  renderSavedPlans();
});
// Nutrition Engine: Mifflin-St Jeor calorie estimator, macro calculator, food & water tracker

function getNutritionState() {
  return VelocityData.readJSON(VelocityData.STORAGE_KEYS.NUTRITION, VelocityData.DEMO_NUTRITION);
}

function saveNutritionState(state) {
  VelocityData.writeJSON(VelocityData.STORAGE_KEYS.NUTRITION, state);
}

// Mifflin-St Jeor equation for estimated BMR & daily calories
function computeTargets(state) {
  const b = state.biometrics;
  const sexOffset = b.sex === 'female' ? -161 : 5;
  const bmr = Math.round((10 * b.weightKg) + (6.25 * b.heightCm) - (5 * b.age) + sexOffset);
  const tdee = Math.round(bmr * b.activity);

  let targetCalories = tdee;
  if (b.goal === 'fat_loss') targetCalories = Math.max(1200, tdee - 400);
  if (b.goal === 'muscle_gain') targetCalories = tdee + 300;

  const { proteinPct, carbsPct, fatsPct } = state.macroSplit;
  const proteinGrams = Math.round((targetCalories * (proteinPct / 100)) / 4);
  const carbsGrams = Math.round((targetCalories * (carbsPct / 100)) / 4);
  const fatsGrams = Math.round((targetCalories * (fatsPct / 100)) / 9);

  return {
    bmr,
    tdee,
    targetCalories,
    proteinGrams,
    carbsGrams,
    fatsGrams
  };
}

function renderNutrition() {
  const state = getNutritionState();
  const targets = computeTargets(state);

  document.getElementById('nutAge').value = state.biometrics.age;
  document.getElementById('nutSex').value = state.biometrics.sex;
  document.getElementById('nutHeight').value = state.biometrics.heightCm;
  document.getElementById('nutWeight').value = state.biometrics.weightKg;
  document.getElementById('nutActivity').value = String(state.biometrics.activity);
  document.getElementById('nutGoal').value = state.biometrics.goal;

  document.getElementById('bmrOutput').textContent = `${targets.bmr.toLocaleString()} kcal`;
  document.getElementById('targetCaloriesOutput').textContent = `${targets.targetCalories.toLocaleString()} kcal`;
  document.getElementById('tdeeSubLabel').textContent = `Maintenance estimate (TDEE): ${targets.tdee.toLocaleString()} kcal`;

  const { proteinPct, carbsPct, fatsPct } = state.macroSplit;
  document.getElementById('rangeProtein').value = proteinPct;
  document.getElementById('rangeCarbs').value = carbsPct;
  document.getElementById('rangeFats').value = fatsPct;
  document.getElementById('pctProteinVal').textContent = `${proteinPct}%`;
  document.getElementById('pctCarbsVal').textContent = `${carbsPct}%`;
  document.getElementById('pctFatsVal').textContent = `${fatsPct}%`;
  document.getElementById('macroTotalLabel').textContent = `${proteinPct + carbsPct + fatsPct}%`;

  document.getElementById('macroProteinGrams').textContent = `${targets.proteinGrams}g`;
  document.getElementById('macroProteinKcal').textContent = `${targets.proteinGrams * 4} kcal`;
  document.getElementById('macroCarbsGrams').textContent = `${targets.carbsGrams}g`;
  document.getElementById('macroCarbsKcal').textContent = `${targets.carbsGrams * 4} kcal`;
  document.getElementById('macroFatsGrams').textContent = `${targets.fatsGrams}g`;
  document.getElementById('macroFatsKcal').textContent = `${targets.fatsGrams * 9} kcal`;

  const foods = state.foods || [];
  const totals = foods.reduce((acc, f) => {
    acc.cal += Number(f.calories) || 0;
    acc.p += Number(f.protein) || 0;
    acc.c += Number(f.carbs) || 0;
    acc.f += Number(f.fats) || 0;
    return acc;
  }, { cal: 0, p: 0, c: 0, f: 0 });

  document.getElementById('calorieIntakeRatio').textContent = `${totals.cal.toLocaleString()} / ${targets.targetCalories.toLocaleString()} kcal`;
  document.getElementById('calorieIntakeBar').style.width = `${Math.min(100, Math.round((totals.cal / targets.targetCalories) * 100))}%`;

  document.getElementById('pIntakeStat').textContent = `${totals.p}/${targets.proteinGrams}g`;
  document.getElementById('pIntakeBar').style.width = `${Math.min(100, Math.round((totals.p / Math.max(1, targets.proteinGrams)) * 100))}%`;
  document.getElementById('cIntakeStat').textContent = `${totals.c}/${targets.carbsGrams}g`;
  document.getElementById('cIntakeBar').style.width = `${Math.min(100, Math.round((totals.c / Math.max(1, targets.carbsGrams)) * 100))}%`;
  document.getElementById('fIntakeStat').textContent = `${totals.f}/${targets.fatsGrams}g`;
  document.getElementById('fIntakeBar').style.width = `${Math.min(100, Math.round((totals.f / Math.max(1, targets.fatsGrams)) * 100))}%`;

  renderFoodList(foods);
  renderHydration(state);
  VelocityUI.refreshIcons();
}

function renderFoodList(foods) {
  const container = document.getElementById('foodListContainer');
  if (foods.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon"><i data-lucide="utensils"></i></div>
        <h3>No Food Entries Logged</h3>
        <p>Add meals above to track daily calories and macros against your target.</p>
      </div>
    `;
    return;
  }

  const rows = foods.map(item => `
    <tr>
      <td>
        <strong>${VelocityUI.escapeHTML(item.name)}</strong>
        ${item.isDemo ? '<span class="badge badge-demo" style="margin-left:0.4rem;">DEMO</span>' : ''}
        <div class="text-muted" style="font-size:0.75rem;">Logged ${VelocityUI.escapeHTML(item.time || 'today')}</div>
      </td>
      <td><strong>${item.calories} kcal</strong></td>
      <td>${item.protein}g P</td>
      <td>${item.carbs}g C</td>
      <td>${item.fats}g F</td>
      <td>
        <button type="button" class="btn btn-danger btn-sm" data-delete-food="${VelocityUI.escapeHTML(item.id)}">Delete</button>
      </td>
    </tr>
  `).join('');

  container.innerHTML = `
    <div class="data-table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Food Item</th>
            <th>Calories</th>
            <th>Protein</th>
            <th>Carbs</th>
            <th>Fats</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;

  container.querySelectorAll('[data-delete-food]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-delete-food');
      const state = getNutritionState();
      state.foods = state.foods.filter(f => f.id !== id);
      saveNutritionState(state);
      renderNutrition();
      VelocityUI.showToast('Food Removed', 'Daily totals updated.');
    });
  });
}

function renderHydration(state) {
  const goal = Math.max(500, Number(state.waterGoalMl) || 3000);
  const intake = Math.max(0, Number(state.waterIntakeMl) || 0);
  const pct = Math.min(100, Math.round((intake / goal) * 100));

  document.getElementById('waterGoalInput').value = goal;
  document.getElementById('waterCurrentDisplay').textContent = `${intake.toLocaleString()} ml`;
  document.getElementById('waterPctDisplay').textContent = `${pct}% of ${goal.toLocaleString()} ml daily goal`;
  document.getElementById('waterTankFill').style.height = `${pct}%`;
  document.getElementById('waterProgressBar').style.width = `${pct}%`;
}

// Keep all 3 macro sliders adding up to 100%
function updateMacroRatio(changedKey, newVal) {
  const state = getNutritionState();
  const clamped = Math.max(10, Math.min(70, Number(newVal)));
  const split = { ...state.macroSplit };

  if (changedKey === 'proteinPct') {
    split.proteinPct = clamped;
    const rem = 100 - clamped;
    const oldOther = split.carbsPct + split.fatsPct || 1;
    split.carbsPct = Math.round((split.carbsPct / oldOther) * rem);
    split.fatsPct = 100 - split.proteinPct - split.carbsPct;
  } else if (changedKey === 'carbsPct') {
    split.carbsPct = clamped;
    const rem = 100 - clamped;
    const oldOther = split.proteinPct + split.fatsPct || 1;
    split.proteinPct = Math.round((split.proteinPct / oldOther) * rem);
    split.fatsPct = 100 - split.carbsPct - split.proteinPct;
  } else {
    split.fatsPct = clamped;
    const rem = 100 - clamped;
    const oldOther = split.proteinPct + split.carbsPct || 1;
    split.proteinPct = Math.round((split.proteinPct / oldOther) * rem);
    split.carbsPct = 100 - split.fatsPct - split.proteinPct;
  }

  state.macroSplit = split;
  saveNutritionState(state);
  renderNutrition();
}

function initNutritionEvents() {
  const calForm = document.getElementById('calorieForm');
  if (calForm) {
    calForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const age = Number(document.getElementById('nutAge').value);
      const heightCm = Number(document.getElementById('nutHeight').value);
      const weightKg = Number(document.getElementById('nutWeight').value);
      const sex = document.getElementById('nutSex').value;
      const activity = Number(document.getElementById('nutActivity').value);
      const goal = document.getElementById('nutGoal').value;

      if (age < 14 || heightCm < 120 || weightKg < 35) {
        VelocityUI.showToast('Invalid Input', 'Enter valid age, height, and weight values.', 'error');
        return;
      }

      const state = getNutritionState();
      state.biometrics = { age, heightCm, weightKg, sex, activity, goal };
      saveNutritionState(state);
      renderNutrition();
      VelocityUI.showToast('Targets Updated', 'Calorie and macro estimates saved.', 'success');
    });
  }

  document.getElementById('rangeProtein').addEventListener('input', (e) => updateMacroRatio('proteinPct', e.target.value));
  document.getElementById('rangeCarbs').addEventListener('input', (e) => updateMacroRatio('carbsPct', e.target.value));
  document.getElementById('rangeFats').addEventListener('input', (e) => updateMacroRatio('fatsPct', e.target.value));

  document.querySelectorAll('[data-macro-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [p, c, f] = btn.getAttribute('data-macro-preset').split(',').map(Number);
      const state = getNutritionState();
      state.macroSplit = { proteinPct: p, carbsPct: c, fatsPct: f };
      saveNutritionState(state);
      renderNutrition();
      VelocityUI.showToast('Preset Applied', `Macros set to ${p}% P / ${c}% C / ${f}% F.`);
    });
  });

  const foodForm = document.getElementById('foodForm');
  if (foodForm) {
    foodForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('foodName').value.trim();
      const calories = Number(document.getElementById('foodCalories').value);
      const protein = Number(document.getElementById('foodProtein').value);
      const carbs = Number(document.getElementById('foodCarbs').value);
      const fats = Number(document.getElementById('foodFats').value);

      if (!name || calories <= 0) {
        VelocityUI.showToast('Invalid Entry', 'Enter a food name and calories above 0.', 'error');
        return;
      }

      const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const state = getNutritionState();
      state.foods = state.foods || [];
      state.foods.unshift({
        id: 'food-' + Date.now(),
        name,
        calories,
        protein: Math.max(0, protein),
        carbs: Math.max(0, carbs),
        fats: Math.max(0, fats),
        time: nowTime,
        isDemo: false
      });
      saveNutritionState(state);
      e.target.reset();
      renderNutrition();
      VelocityUI.showToast('Meal Added', `${name} (${calories} kcal) logged.`, 'success');
    });
  }

  document.getElementById('clearFoodBtn').addEventListener('click', () => {
    const state = getNutritionState();
    state.foods = [];
    saveNutritionState(state);
    renderNutrition();
    VelocityUI.showToast('Cleared', 'Food log cleared for today.');
  });

  document.getElementById('saveWaterGoalBtn').addEventListener('click', () => {
    const val = Math.max(500, Number(document.getElementById('waterGoalInput').value) || 3000);
    const state = getNutritionState();
    state.waterGoalMl = val;
    saveNutritionState(state);
    renderNutrition();
    VelocityUI.showToast('Goal Saved', `Water target set to ${val} ml.`);
  });

  document.querySelectorAll('[data-add-water]').forEach(btn => {
    btn.addEventListener('click', () => {
      const addMl = Number(btn.getAttribute('data-add-water'));
      const state = getNutritionState();
      state.waterIntakeMl = (state.waterIntakeMl || 0) + addMl;
      saveNutritionState(state);
      renderNutrition();
      VelocityUI.showToast('Water Added', `+${addMl} ml logged.`);
    });
  });

  document.getElementById('resetWaterBtn').addEventListener('click', () => {
    const state = getNutritionState();
    state.waterIntakeMl = 0;
    saveNutritionState(state);
    renderNutrition();
    VelocityUI.showToast('Water Reset', 'Water intake reset to 0 ml.');
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initNutritionEvents();
  renderNutrition();
});
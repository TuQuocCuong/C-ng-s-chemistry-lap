(function (global) {
  'use strict';

  const Valence = (global.Valence = global.Valence || {});

  const EQUATION_PRESETS = [
    { labelKey: 'eqPresetThermite', eq: 'Fe2O3 + Al -> Fe + Al2O3', defaultAmounts: [{ amount: '25', unit: 'g' }, { amount: '10', unit: 'g' }] },
    { labelKey: 'eqPresetPropane', eq: 'C3H8 + O2 -> CO2 + H2O', defaultAmounts: [{ amount: '44', unit: 'g' }, { amount: '120', unit: 'g' }] },
    { labelKey: 'eqPresetPermanganate', eq: 'KMnO4 + HCl -> KCl + MnCl2 + H2O + Cl2', defaultAmounts: [{ amount: '15.8', unit: 'g' }, { amount: '36.5', unit: 'g' }] },
    { labelKey: 'eqPresetIonic', eq: 'MnO4- + Fe^2+ + H+ -> Mn^2+ + Fe^3+ + H2O', defaultAmounts: [{ amount: '0.1', unit: 'mol' }, { amount: '0.4', unit: 'mol' }, { amount: '1.0', unit: 'mol' }] },
    { labelKey: 'eqPresetCaPhosphate', eq: 'Ca(OH)2 + H3PO4 -> Ca3(PO4)2 + H2O', defaultAmounts: [{ amount: '30', unit: 'g' }, { amount: '30', unit: 'g' }] },
    { labelKey: 'eqPresetPhotosynthesis', eq: 'CO2 + H2O -> C6H12O6 + O2', defaultAmounts: [{ amount: '264', unit: 'g' }, { amount: '180', unit: 'g' }] }
  ];

  const FORMULA_PRESETS = ['CuSO4·5H2O', 'C8H10N4O2', 'K3[Fe(CN)6]', 'Ca3(PO4)2', 'CH3COOH'];

  function createEquationView(container) {
    const Chem = Valence.Chemistry;
    const t = Valence.I18n.t;

    let eqText = EQUATION_PRESETS[0].eq;
    let formulaText = 'CuSO4·5H2O';
    let currentBalanced = null;
    let reactantInputs = EQUATION_PRESETS[0].defaultAmounts.map(function (d) { return Object.assign({}, d); });
    let yieldProductIndex = 0;
    let actualYieldVal = '';

    let eqPresetsEl, eqForm, eqInput, eqOutput, stoichBody;
    let formulaPresetsEl, formulaForm, formulaInput, formulaOutput;

    function buildShell() {
      container.innerHTML =
        '<div class="panel-header">' +
          '<div>' +
            '<h2>' + t('eqTitle') + '</h2>' +
            '<p class="panel-subtitle">' + t('eqSubtitle') + '</p>' +
          '</div>' +
        '</div>' +

        '<div class="eq-layout">' +
          '<section class="card eq-card" aria-labelledby="eq-balancer-heading">' +
            '<h3 id="eq-balancer-heading">' + t('eqStep1Title') + '</h3>' +
            '<div class="eq-presets" role="group" aria-label="' + Chem.escapeHtml(t('eqPresetsAria')) + '" id="eq-presets"></div>' +
            '<form id="eq-form" class="eq-input-row" novalidate>' +
              '<div class="input-group flex-1">' +
                '<label for="eq-input">' + t('eqInputLabel') + '</label>' +
                '<input id="eq-input" type="text" class="mono" value="' + Chem.escapeHtml(eqText) + '" placeholder="' + Chem.escapeHtml(t('eqInputPlaceholder')) + '" />' +
              '</div>' +
              '<button type="submit" class="btn btn-primary">' + t('eqBalanceBtn') + '</button>' +
            '</form>' +
            '<div id="eq-output" class="eq-result" aria-live="polite"></div>' +

            '<div class="stoich-section">' +
              '<h3>' + t('eqStep2Title') + '</h3>' +
              '<p class="muted-small">' + t('eqStep2Desc') + '</p>' +
              '<div id="stoich-body"></div>' +
            '</div>' +
          '</section>' +

          '<section class="card mass-card" aria-labelledby="formula-analyzer-heading">' +
            '<h3 id="formula-analyzer-heading">' + t('eqFormulaTitle') + '</h3>' +
            '<div class="formula-presets" role="group" aria-label="' + Chem.escapeHtml(t('eqFormulaPresetsAria')) + '" id="formula-presets"></div>' +
            '<form id="formula-form" class="eq-input-row" novalidate>' +
              '<div class="input-group flex-1">' +
                '<label for="formula-input">' + t('eqFormulaLabel') + '</label>' +
                '<input id="formula-input" type="text" class="mono" value="' + Chem.escapeHtml(formulaText) + '" placeholder="' + Chem.escapeHtml(t('eqFormulaPlaceholder')) + '" />' +
              '</div>' +
              '<button type="submit" class="btn btn-secondary">' + t('eqAnalyzeBtn') + '</button>' +
            '</form>' +
            '<div id="formula-output" aria-live="polite"></div>' +
          '</section>' +
        '</div>';

      eqPresetsEl = container.querySelector('#eq-presets');
      eqForm = container.querySelector('#eq-form');
      eqInput = container.querySelector('#eq-input');
      eqOutput = container.querySelector('#eq-output');
      stoichBody = container.querySelector('#stoich-body');

      formulaPresetsEl = container.querySelector('#formula-presets');
      formulaForm = container.querySelector('#formula-form');
      formulaInput = container.querySelector('#formula-input');
      formulaOutput = container.querySelector('#formula-output');

      EQUATION_PRESETS.forEach(function (preset) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-chip';
        btn.textContent = t(preset.labelKey);
        btn.addEventListener('click', function () {
          eqText = preset.eq;
          eqInput.value = preset.eq;
          runBalance(preset.defaultAmounts);
        });
        eqPresetsEl.appendChild(btn);
      });

      FORMULA_PRESETS.forEach(function (sample) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-chip mono';
        btn.textContent = sample;
        btn.addEventListener('click', function () {
          formulaText = sample;
          formulaInput.value = sample;
          runFormulaAnalysis();
        });
        formulaPresetsEl.appendChild(btn);
      });

      eqInput.addEventListener('input', function () {
        eqText = eqInput.value;
      });
      formulaInput.addEventListener('input', function () {
        formulaText = formulaInput.value;
      });

      eqForm.addEventListener('submit', function (e) {
        e.preventDefault();
        eqText = eqInput.value;
        runBalance(null);
      });
      formulaForm.addEventListener('submit', function (e) {
        e.preventDefault();
        formulaText = formulaInput.value;
        runFormulaAnalysis();
      });

      runBalance(reactantInputs);
      runFormulaAnalysis();
    }

    function runBalance(overrideAmounts) {
      try {
        const balanced = Chem.balanceEquation(eqInput.value);
        currentBalanced = balanced;
        if (yieldProductIndex >= balanced.products.length) yieldProductIndex = 0;

        if (overrideAmounts && overrideAmounts.length === balanced.reactants.length) {
          reactantInputs = overrideAmounts.map(function (a) { return { amount: a.amount, unit: a.unit }; });
        } else if (!overrideAmounts && reactantInputs.length !== balanced.reactants.length) {
          reactantInputs = balanced.reactants.map(function (_sp, idx) {
            return { amount: idx === 0 ? '10' : '', unit: 'g' };
          });
        }

        const multiNote = balanced.multipleSolutions
          ? '<div class="notice-warn">' + Chem.escapeHtml(t('eqMultiNote', { nullity: balanced.nullity })) + '</div>'
          : '';

        eqOutput.innerHTML =
          '<div class="balanced-banner">' +
            '<div class="balanced-label">' + t('eqBalancedLabel') + (balanced.hasCharge ? ' ' + t('eqConservedNote') : '') + '</div>' +
            '<div class="balanced-eq mono">' + balanced.balancedHtml + '</div>' +
          '</div>' +
          multiNote;

        renderStoichiometry();
      } catch (err) {
        currentBalanced = null;
        eqOutput.innerHTML = '<div class="notice-err">' + Chem.escapeHtml(err.message) + '</div>';
        stoichBody.innerHTML = '<p class="muted-small">' + t('eqFixHint') + '</p>';
      }
    }

    function renderStoichiometry() {
      if (!currentBalanced) return;

      const yieldArg = actualYieldVal !== ''
        ? { actualGrams: parseFloat(actualYieldVal), productIndex: yieldProductIndex }
        : null;
      const result = Chem.solveStoichiometry(currentBalanced, reactantInputs, yieldArg);

      let html = '<div class="stoich-grid">';
      html += '<div class="stoich-col"><h4>' + t('eqReactantsHeading') + '</h4>';
      result.reactants.forEach(function (r, idx) {
        const inp = reactantInputs[idx] || { amount: '', unit: 'g' };
        const statusBadge = r.isLimiting
          ? '<span class="badge badge-limit">' + t('eqLimitingBadge') + '</span>'
          : (r.excessMoles !== null ? '<span class="badge badge-excess">' + Chem.escapeHtml(t('eqExcessBadge', { mol: r.excessMoles.toFixed(4), g: r.excessGrams.toFixed(2) })) + '</span>' : '');

        html +=
          '<div class="stoich-row' + (r.isLimiting ? ' is-limiting' : '') + '">' +
            '<div class="stoich-species">' +
              '<span class="mono stoich-name">' + (r.coefficient > 1 ? r.coefficient + ' ' : '') + r.formattedHtml + '</span>' +
              '<span class="muted-small mono">M = ' + r.molarMass.toFixed(3) + ' g/mol</span>' +
            '</div>' +
            '<div class="stoich-controls">' +
              '<input type="number" step="any" min="0" class="stoich-amount mono" data-ridx="' + idx + '" value="' + Chem.escapeHtml(inp.amount) + '" placeholder="' + Chem.escapeHtml(t('eqAmountPlaceholder')) + '" aria-label="' + Chem.escapeHtml(t('eqAmountAria', { sym: r.symbol })) + '" />' +
              '<select class="stoich-unit" data-ridx="' + idx + '" aria-label="' + Chem.escapeHtml(t('eqUnitAria', { sym: r.symbol })) + '">' +
                '<option value="g"' + (inp.unit === 'g' ? ' selected' : '') + '>g</option>' +
                '<option value="mol"' + (inp.unit === 'mol' ? ' selected' : '') + '>mol</option>' +
              '</select>' +
            '</div>' +
            '<div class="stoich-meta">' +
              (r.inputMoles !== null ? '<span class="mono muted-small">' + Chem.escapeHtml(t('eqInputConsumed', { inMol: r.inputMoles.toFixed(4), usedMol: r.consumedMoles.toFixed(4) })) + '</span>' : '<span class="muted-small">' + t('eqOptionalInput') + '</span>') +
              statusBadge +
            '</div>' +
          '</div>';
      });
      html += '</div>';

      html += '<div class="stoich-col"><h4>' + t('eqProductsHeading') + '</h4>';
      result.products.forEach(function (p) {
        html +=
          '<div class="stoich-row product-row">' +
            '<div class="stoich-species">' +
              '<span class="mono stoich-name">' + (p.coefficient > 1 ? p.coefficient + ' ' : '') + p.formattedHtml + '</span>' +
              '<span class="muted-small mono">M = ' + p.molarMass.toFixed(3) + ' g/mol</span>' +
            '</div>' +
            '<div class="yield-readout mono">' +
              (result.hasExtent
                ? '<strong>' + p.yieldGrams.toFixed(3) + ' g</strong> <span>(' + p.yieldMoles.toFixed(4) + ' mol)</span>'
                : '<span class="muted-small">' + t('eqEnterReactant') + '</span>') +
            '</div>' +
          '</div>';
      });

      if (result.hasExtent && result.products.length > 0) {
        html +=
          '<div class="pct-yield-box">' +
            '<div class="pct-yield-head">' + t('eqPctYieldHead') + '</div>' +
            '<div class="pct-yield-inputs">' +
              '<div class="input-group compact">' +
                '<label for="stoich-target-prod">' + t('eqTargetProd') + '</label>' +
                '<select id="stoich-target-prod">' +
                  result.products.map(function (p, i) {
                    return '<option value="' + i + '"' + (i === yieldProductIndex ? ' selected' : '') + '>' + Chem.escapeHtml(p.symbol) + '</option>';
                  }).join('') +
                '</select>' +
              '</div>' +
              '<div class="input-group compact">' +
                '<label for="stoich-actual-g">' + t('eqActualYield') + '</label>' +
                '<input id="stoich-actual-g" type="number" step="any" min="0" class="mono" value="' + Chem.escapeHtml(actualYieldVal) + '" placeholder="12.5" />' +
              '</div>' +
              '<div class="pct-yield-val mono">' +
                (result.percentYield !== null ? t('eqYieldVal') + ' <strong>' + result.percentYield.toFixed(1) + '%</strong>' : '—') +
              '</div>' +
            '</div>' +
          '</div>';
      }
      html += '</div></div>';

      stoichBody.innerHTML = html;

      stoichBody.querySelectorAll('.stoich-amount').forEach(function (inpEl) {
        inpEl.addEventListener('input', function () {
          const idx = parseInt(inpEl.dataset.ridx, 10);
          reactantInputs[idx].amount = inpEl.value;
          updateStoichOutputsOnly();
        });
      });
      stoichBody.querySelectorAll('.stoich-unit').forEach(function (selEl) {
        selEl.addEventListener('change', function () {
          const idx = parseInt(selEl.dataset.ridx, 10);
          reactantInputs[idx].unit = selEl.value;
          updateStoichOutputsOnly();
        });
      });

      const targetSel = stoichBody.querySelector('#stoich-target-prod');
      if (targetSel) {
        targetSel.addEventListener('change', function () {
          yieldProductIndex = parseInt(targetSel.value, 10) || 0;
          updateStoichOutputsOnly();
        });
      }
      const actualInp = stoichBody.querySelector('#stoich-actual-g');
      if (actualInp) {
        actualInp.addEventListener('input', function () {
          actualYieldVal = actualInp.value;
          updateStoichOutputsOnly();
        });
      }
    }

    function updateStoichOutputsOnly() {
      const activeEl = document.activeElement;
      const focusId = activeEl && activeEl.id ? activeEl.id : null;
      const focusRidx = activeEl && activeEl.dataset ? activeEl.dataset.ridx : null;
      const selStart = activeEl && typeof activeEl.selectionStart === 'number' ? activeEl.selectionStart : null;

      renderStoichiometry();

      if (focusId) {
        const el = stoichBody.querySelector('#' + focusId);
        if (el) {
          el.focus();
          if (selStart !== null && el.setSelectionRange) {
            try { el.setSelectionRange(selStart, selStart); } catch (_e) {}
          }
        }
      } else if (focusRidx !== null) {
        const el = stoichBody.querySelector('.stoich-amount[data-ridx="' + focusRidx + '"]');
        if (el) {
          el.focus();
          if (selStart !== null && el.setSelectionRange) {
            try { el.setSelectionRange(selStart, selStart); } catch (_e) {}
          }
        }
      }
    }

    function runFormulaAnalysis() {
      try {
        const parsed = Chem.parseFormula(formulaInput.value);
        const totalAtoms = parsed.breakdown.reduce(function (s, b) { return s + b.count; }, 0);
        const barHtml = parsed.breakdown.map(function (b) {
          return '<span class="comp-seg" style="width:' + b.percent.toFixed(1) + '%;background:' + b.cpk + '" title="' + b.symbol + ' ' + b.percent.toFixed(1) + '%"></span>';
        }).join('');

        const rowsHtml = parsed.breakdown.map(function (b) {
          return (
            '<tr>' +
              '<td><span class="atom-swatch" style="background:' + b.cpk + '"></span><strong class="mono">' + b.symbol + '</strong> ' + Chem.escapeHtml(b.name) + '</td>' +
              '<td class="mono num">' + b.count + '</td>' +
              '<td class="mono num">' + b.subtotalMass.toFixed(3) + '</td>' +
              '<td class="mono num">' + b.percent.toFixed(2) + '%</td>' +
            '</tr>'
          );
        }).join('');

        formulaOutput.innerHTML =
          '<div class="formula-hero">' +
            '<div>' +
              '<div class="stat-label">' + t('eqParsedFormula') + '</div>' +
              '<div class="mol-formula-big mono">' + parsed.formattedHtml + '</div>' +
            '</div>' +
            '<div>' +
              '<div class="stat-label">' + t('molMolarMass') + '</div>' +
              '<div class="mol-mass-big mono">' + parsed.mass.toFixed(4) + ' g/mol</div>' +
            '</div>' +
            '<div>' +
              '<div class="stat-label">' + t('eqAtomsCharge') + '</div>' +
              '<div class="mono">' + Chem.escapeHtml(t('eqAtomsCount', { n: totalAtoms, z: (parsed.charge > 0 ? '+' : '') + parsed.charge })) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="comp-bar">' + barHtml + '</div>' +
          '<table class="mass-table">' +
            '<thead><tr><th>' + t('eqTblElement') + '</th><th class="num">' + t('eqTblAtoms') + '</th><th class="num">' + t('eqTblMass') + '</th><th class="num">' + t('eqTblPct') + '</th></tr></thead>' +
            '<tbody>' + rowsHtml + '</tbody>' +
          '</table>';
      } catch (err) {
        formulaOutput.innerHTML = '<div class="notice-err">' + Chem.escapeHtml(err.message) + '</div>';
      }
    }

    buildShell();

    return {
      analyzeFormula: function (formula) {
        formulaText = formula;
        formulaInput.value = formula;
        runFormulaAnalysis();
      },
      onShow: function () {},
      onHide: function () {},
      onThemeChange: function () {},
      onLanguageChange: function () {
        buildShell();
      }
    };
  }

  Valence.createEquationView = createEquationView;
})(window);

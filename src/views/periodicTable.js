(function (global) {
  'use strict';

  const Valence = (global.Valence = global.Valence || {});

  function createPeriodicView(container, appBridge) {
    const ELEMENTS = Valence.ELEMENTS;
    const CATEGORIES = Valence.CATEGORIES;
    const phaseAtTemperature = Valence.phaseAtTemperature;
    const I18n = Valence.I18n;
    const t = I18n.t;

    let selectedNumber = 6; // Carbon default
    let searchQuery = '';
    let activeCategory = 'all';
    let tempK = 298.15;
    let animateOrbitals = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = null;
    let orbitAngle = 0;
    let isVisible = true;

    const BOHR_W = 280;
    const BOHR_H = 240;
    const DPR = 2;

    let searchInput, categorySelect, tempSlider, tempReadout, gridEl, inspectorBody;
    let bohrCanvas, bohrCtx, shellsText, orbitToggleBtn;
    const tileMap = new Map();

    function buildShell() {
      container.innerHTML =
        '<div class="panel-header">' +
          '<div>' +
            '<h2>' + t('ptTitle') + '</h2>' +
            '<p class="panel-subtitle">' + t('ptSubtitle') + '</p>' +
          '</div>' +
          '<div class="toolbar-row">' +
            '<div class="input-group compact">' +
              '<label for="pt-search">' + t('ptSearchLabel') + '</label>' +
              '<input id="pt-search" type="search" value="' + Valence.Chemistry.escapeHtml(searchQuery) + '" placeholder="' + Valence.Chemistry.escapeHtml(t('ptSearchPlaceholder')) + '" autocomplete="off" />' +
            '</div>' +
            '<div class="input-group compact">' +
              '<label for="pt-category">' + t('ptCategoryLabel') + '</label>' +
              '<select id="pt-category">' +
                '<option value="all">' + t('ptAllCategories') + '</option>' +
              '</select>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="temp-bar card">' +
          '<div class="temp-bar-head">' +
            '<label for="pt-temp-slider">' + t('ptTempLabel') + '</label>' +
            '<div class="temp-readout mono" id="pt-temp-readout"></div>' +
            '<div class="temp-presets" role="group" aria-label="' + Valence.Chemistry.escapeHtml(t('ptTempPresetsAria')) + '">' +
              '<button type="button" class="btn btn-chip" data-temp="4">4 K</button>' +
              '<button type="button" class="btn btn-chip" data-temp="298.15">' + t('ptStpPreset') + '</button>' +
              '<button type="button" class="btn btn-chip" data-temp="373.15">373 K (100 °C)</button>' +
              '<button type="button" class="btn btn-chip" data-temp="1200">1200 K</button>' +
              '<button type="button" class="btn btn-chip" data-temp="3500">3500 K</button>' +
            '</div>' +
          '</div>' +
          '<input id="pt-temp-slider" type="range" min="0" max="6000" step="1" value="' + Math.round(tempK) + '" />' +
          '<div class="phase-legend" aria-label="' + Valence.Chemistry.escapeHtml(t('ptMatterLegendAria')) + '">' +
            '<span class="phase-pill phase-solid"><span class="phase-dot"></span>' + t('ptSolid') + ' (<span id="count-solid">0</span>)</span>' +
            '<span class="phase-pill phase-liquid"><span class="phase-dot"></span>' + t('ptLiquid') + ' (<span id="count-liquid">0</span>)</span>' +
            '<span class="phase-pill phase-gas"><span class="phase-dot"></span>' + t('ptGas') + ' (<span id="count-gas">0</span>)</span>' +
            '<span class="phase-pill phase-unknown"><span class="phase-dot"></span>' + t('ptUnknown') + ' (<span id="count-unknown">0</span>)</span>' +
          '</div>' +
        '</div>' +

        '<div class="pt-workspace">' +
          '<div class="pt-grid-wrap card">' +
            '<div id="pt-grid" class="pt-grid" role="grid" aria-label="' + Valence.Chemistry.escapeHtml(t('ptGridAria')) + '"></div>' +
          '</div>' +
          '<aside class="pt-inspector card" aria-label="' + Valence.Chemistry.escapeHtml(t('ptInspectorAria')) + '">' +
            '<div id="pt-inspector-body"></div>' +
            '<div class="bohr-box">' +
              '<div class="bohr-head">' +
                '<h3>' + t('ptBohrTitle') + '</h3>' +
                '<button type="button" id="pt-orbit-toggle" class="btn btn-chip">' + (animateOrbitals ? t('ptPauseOrbits') : t('ptPlayOrbits')) + '</button>' +
              '</div>' +
              '<canvas id="pt-bohr-canvas" width="280" height="240" aria-label="' + Valence.Chemistry.escapeHtml(t('ptBohrAria')) + '"></canvas>' +
              '<div id="pt-shells-text" class="shells-caption mono"></div>' +
            '</div>' +
          '</aside>' +
        '</div>';

      searchInput = container.querySelector('#pt-search');
      categorySelect = container.querySelector('#pt-category');
      tempSlider = container.querySelector('#pt-temp-slider');
      tempReadout = container.querySelector('#pt-temp-readout');
      gridEl = container.querySelector('#pt-grid');
      inspectorBody = container.querySelector('#pt-inspector-body');
      bohrCanvas = container.querySelector('#pt-bohr-canvas');
      bohrCanvas.width = BOHR_W * DPR;
      bohrCanvas.height = BOHR_H * DPR;
      bohrCtx = bohrCanvas.getContext('2d');
      bohrCtx.setTransform(DPR, 0, 0, DPR, 0, 0);
      shellsText = container.querySelector('#pt-shells-text');
      orbitToggleBtn = container.querySelector('#pt-orbit-toggle');

      Object.keys(CATEGORIES).forEach(function (key) {
        const opt = document.createElement('option');
        opt.value = key;
        opt.textContent = I18n.getCategoryLabel(key);
        categorySelect.appendChild(opt);
      });
      categorySelect.value = activeCategory;

      searchInput.addEventListener('input', function () {
        searchQuery = searchInput.value.trim();
        updateTiles();
      });

      categorySelect.addEventListener('change', function () {
        activeCategory = categorySelect.value;
        updateTiles();
      });

      tempSlider.addEventListener('input', function () {
        setTemp(tempSlider.value);
      });

      container.querySelectorAll('.temp-presets [data-temp]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          setTemp(btn.dataset.temp);
        });
      });

      orbitToggleBtn.addEventListener('click', function () {
        animateOrbitals = !animateOrbitals;
        orbitToggleBtn.textContent = animateOrbitals ? t('ptPauseOrbits') : t('ptPlayOrbits');
        if (animateOrbitals) {
          ensureTick();
        } else if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      });

      buildGrid();
      updateTempReadout();
      updateTiles();
      renderInspector();
    }

    function buildGrid() {
      tileMap.clear();
      const frag = document.createDocumentFragment();

      const lanthMarker = document.createElement('div');
      lanthMarker.className = 'pt-series-marker cat-lanthanide';
      lanthMarker.style.gridColumn = '3';
      lanthMarker.style.gridRow = '6';
      lanthMarker.innerHTML = '<span class="series-range">57–71</span><span class="series-name">La–Lu</span>';
      frag.appendChild(lanthMarker);

      const actMarker = document.createElement('div');
      actMarker.className = 'pt-series-marker cat-actinide';
      actMarker.style.gridColumn = '3';
      actMarker.style.gridRow = '7';
      actMarker.innerHTML = '<span class="series-range">89–103</span><span class="series-name">Ac–Lr</span>';
      frag.appendChild(actMarker);

      const fLabelL = document.createElement('div');
      fLabelL.className = 'pt-fblock-label';
      fLabelL.style.gridColumn = '1 / span 3';
      fLabelL.style.gridRow = '9';
      fLabelL.textContent = t('ptLanthanides');
      frag.appendChild(fLabelL);

      const fLabelA = document.createElement('div');
      fLabelA.className = 'pt-fblock-label';
      fLabelA.style.gridColumn = '1 / span 3';
      fLabelA.style.gridRow = '10';
      fLabelA.textContent = t('ptActinides');
      frag.appendChild(fLabelA);

      ELEMENTS.forEach(function (el) {
        const displayName = I18n.getElementName(el);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pt-tile cat-' + el.category;
        btn.style.gridColumn = String(el.xpos);
        btn.style.gridRow = String(el.ypos);
        btn.dataset.number = String(el.number);
        btn.setAttribute('aria-label', t('ptTileAria', {
          name: displayName,
          sym: el.symbol,
          num: el.number,
          mass: el.mass
        }));
        btn.innerHTML =
          '<span class="tile-top">' +
            '<span class="tile-num mono">' + el.number + '</span>' +
            '<span class="tile-phase-dot" aria-hidden="true"></span>' +
          '</span>' +
          '<span class="tile-sym">' + el.symbol + '</span>' +
          '<span class="tile-name">' + Valence.Chemistry.escapeHtml(displayName) + '</span>';

        btn.addEventListener('click', function () {
          selectedNumber = el.number;
          updateTiles();
          renderInspector();
        });

        tileMap.set(el.number, btn);
        frag.appendChild(btn);
      });

      gridEl.appendChild(frag);
    }

    function matchesFilter(el) {
      if (activeCategory !== 'all' && el.category !== activeCategory) return false;
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      const locName = I18n.getElementName(el).toLowerCase();
      return (
        el.name.toLowerCase().indexOf(q) !== -1 ||
        locName.indexOf(q) !== -1 ||
        el.symbol.toLowerCase() === q ||
        el.symbol.toLowerCase().indexOf(q) !== -1 ||
        String(el.number) === q
      );
    }

    function updateTiles() {
      const counts = { solid: 0, liquid: 0, gas: 0, unknown: 0 };
      ELEMENTS.forEach(function (el) {
        const btn = tileMap.get(el.number);
        const phase = phaseAtTemperature(el, tempK);
        counts[phase]++;
        const matched = matchesFilter(el);
        btn.classList.toggle('is-selected', el.number === selectedNumber);
        btn.classList.toggle('is-dimmed', !matched);
        btn.dataset.phase = phase;
      });
      container.querySelector('#count-solid').textContent = String(counts.solid);
      container.querySelector('#count-liquid').textContent = String(counts.liquid);
      container.querySelector('#count-gas').textContent = String(counts.gas);
      container.querySelector('#count-unknown').textContent = String(counts.unknown);
    }

    function fmtNum(val, suffix) {
      if (val === null || val === undefined) return '—';
      return String(val) + (suffix || '');
    }

    function phaseLabelText(phase) {
      if (phase === 'solid') return t('ptSolid');
      if (phase === 'liquid') return t('ptLiquid');
      if (phase === 'gas') return t('ptGas');
      return t('ptUnknown');
    }

    function renderInspector() {
      const el = Valence.ELEMENT_BY_NUMBER[selectedNumber];
      const catLabel = I18n.getCategoryLabel(el.category);
      const elName = I18n.getElementName(el);
      const elSummary = I18n.getElementSummary(el);
      const phase = phaseAtTemperature(el, tempK);
      const phaseLabel = phaseLabelText(phase);
      const tempC = (tempK - 273.15).toFixed(1);

      inspectorBody.innerHTML =
        '<div class="insp-hero cat-' + el.category + '">' +
          '<div class="insp-hero-left">' +
            '<span class="insp-z mono">Z = ' + el.number + '</span>' +
            '<div class="insp-symbol">' + el.symbol + '</div>' +
          '</div>' +
          '<div class="insp-hero-right">' +
            '<h3 class="insp-name">' + Valence.Chemistry.escapeHtml(elName) + '</h3>' +
            '<span class="insp-cat-badge">' + Valence.Chemistry.escapeHtml(catLabel) + '</span>' +
            '<div class="insp-phase-badge phase-' + phase + '">' + Valence.Chemistry.escapeHtml(t('ptPhaseAt', { k: tempK.toFixed(0), c: tempC })) + ' <strong>' + Valence.Chemistry.escapeHtml(phaseLabel) + '</strong></div>' +
          '</div>' +
        '</div>' +
        '<p class="insp-summary">' + Valence.Chemistry.escapeHtml(elSummary) + '</p>' +
        '<dl class="prop-grid">' +
          '<div><dt>' + t('ptAtomicMass') + '</dt><dd class="mono">' + el.mass + ' u</dd></div>' +
          '<div><dt>' + t('ptElectronConfig') + '</dt><dd class="mono">' + Valence.Chemistry.escapeHtml(el.config) + '</dd></div>' +
          '<div><dt>' + t('ptElectronegativity') + '</dt><dd class="mono">' + (el.en !== null ? el.en + ' ' + t('ptPauling') : '—') + '</dd></div>' +
          '<div><dt>' + t('ptOxidation') + '</dt><dd class="mono">' + Valence.Chemistry.escapeHtml(I18n.formatOxidation(el.oxidation)) + '</dd></div>' +
          '<div><dt>' + t('ptMelting') + '</dt><dd class="mono">' + fmtNum(el.melt, ' K') + (el.melt ? ' (' + (el.melt - 273.15).toFixed(0) + ' °C)' : '') + '</dd></div>' +
          '<div><dt>' + t('ptBoiling') + '</dt><dd class="mono">' + fmtNum(el.boil, ' K') + (el.boil ? ' (' + (el.boil - 273.15).toFixed(0) + ' °C)' : '') + '</dd></div>' +
          '<div><dt>' + t('ptDensity') + '</dt><dd class="mono">' + fmtNum(el.density, el.density && el.density < 0.05 ? ' g/L' : ' g/cm³') + '</dd></div>' +
          '<div><dt>' + t('ptGroupPeriod') + '</dt><dd class="mono">' + el.group + ' / ' + el.period + '</dd></div>' +
        '</dl>' +
        '<div class="insp-actions">' +
          '<button type="button" class="btn btn-primary" id="pt-send-mol">' + Valence.Chemistry.escapeHtml(t('ptBuildMolBtn', { sym: el.symbol })) + '</button>' +
          '<button type="button" class="btn btn-secondary" id="pt-send-mass">' + Valence.Chemistry.escapeHtml(t('ptAnalyzeBtn', { sym: el.symbol })) + '</button>' +
        '</div>';

      inspectorBody.querySelector('#pt-send-mol').addEventListener('click', function () {
        appBridge.sendElementToMolecule(el.symbol);
      });
      inspectorBody.querySelector('#pt-send-mass').addEventListener('click', function () {
        appBridge.sendFormulaToEquations(el.symbol);
      });

      shellsText.textContent = t('ptShellsCaption', {
        shells: el.shells.join(' · '),
        valence: el.shells[el.shells.length - 1]
      });
      drawBohr();
    }

    function drawBohr() {
      const el = Valence.ELEMENT_BY_NUMBER[selectedNumber];
      const w = BOHR_W;
      const h = BOHR_H;
      const cx = w / 2;
      const cy = h / 2;
      const isDark = document.documentElement.dataset.theme === 'dark';

      bohrCtx.clearRect(0, 0, w, h);

      const shells = el.shells;
      const nShells = shells.length;
      const maxR = Math.min(cx, cy) - 14;
      const minR = 24;
      const stepR = nShells > 1 ? (maxR - minR) / (nShells - 1) : 0;

      bohrCtx.beginPath();
      bohrCtx.arc(cx, cy, 13, 0, Math.PI * 2);
      bohrCtx.fillStyle = isDark ? '#0891B2' : '#0E7490';
      bohrCtx.fill();
      bohrCtx.fillStyle = '#FFFFFF';
      bohrCtx.font = '700 11px ui-monospace, Consolas, monospace';
      bohrCtx.textAlign = 'center';
      bohrCtx.textBaseline = 'middle';
      bohrCtx.fillText(el.symbol, cx, cy + 0.5);

      for (let s = 0; s < nShells; s++) {
        const r = nShells === 1 ? 52 : minR + s * stepR;
        const isValence = s === nShells - 1;
        bohrCtx.beginPath();
        bohrCtx.arc(cx, cy, r, 0, Math.PI * 2);
        bohrCtx.strokeStyle = isValence
          ? (isDark ? 'rgba(34, 211, 238, 0.55)' : 'rgba(14, 116, 144, 0.45)')
          : (isDark ? 'rgba(148, 163, 184, 0.28)' : 'rgba(100, 116, 139, 0.25)');
        bohrCtx.lineWidth = isValence ? 1.5 : 1;
        bohrCtx.stroke();

        const count = shells[s];
        const speed = (s % 2 === 0 ? 1 : -1) * (0.45 / (s + 1));
        for (let e = 0; e < count; e++) {
          const theta = (e / count) * Math.PI * 2 + orbitAngle * speed;
          const ex = cx + Math.cos(theta) * r;
          const ey = cy + Math.sin(theta) * r;
          bohrCtx.beginPath();
          bohrCtx.arc(ex, ey, isValence ? 3.5 : 2.7, 0, Math.PI * 2);
          bohrCtx.fillStyle = isValence
            ? (isDark ? '#22D3EE' : '#0E7490')
            : (isDark ? '#94A3B8' : '#475569');
          bohrCtx.fill();
        }
      }
    }

    function updateTempReadout() {
      const c = (tempK - 273.15).toFixed(1);
      tempReadout.textContent = tempK.toFixed(tempK === 298.15 || tempK === 373.15 ? 2 : 0) + ' K (' + c + ' °C)';
    }

    function setTemp(val) {
      tempK = Math.max(0, Math.min(6000, Number(val)));
      tempSlider.value = String(Math.round(tempK));
      updateTempReadout();
      updateTiles();
      renderInspector();
    }

    function tick() {
      if (!isVisible || !animateOrbitals) {
        rafId = null;
        return;
      }
      orbitAngle += 0.018;
      drawBohr();
      rafId = requestAnimationFrame(tick);
    }

    function ensureTick() {
      if (isVisible && animateOrbitals && rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    }

    buildShell();
    ensureTick();

    return {
      selectElementBySymbol: function (sym) {
        const el = Valence.ELEMENT_BY_SYMBOL[sym];
        if (!el) return;
        selectedNumber = el.number;
        updateTiles();
        renderInspector();
      },
      onShow: function () {
        isVisible = true;
        drawBohr();
        ensureTick();
      },
      onHide: function () {
        isVisible = false;
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      onThemeChange: function () {
        drawBohr();
      },
      onLanguageChange: function () {
        buildShell();
      }
    };
  }

  Valence.createPeriodicView = createPeriodicView;
})(window);

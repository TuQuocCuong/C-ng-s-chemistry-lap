(function (global) {
  'use strict';

  const Valence = (global.Valence = global.Valence || {});

  function createTitrationView(container) {
    const Chem = Valence.Chemistry;
    const PRESETS = Chem.TITRATION_PRESETS;
    const INDICATORS = Chem.INDICATORS;
    const t = Valence.I18n.t;

    let presetKey = 'ch3cooh-naoh';
    let analyteConc = 0.10;
    let analyteVolMl = 25.0;
    let titrantConc = 0.10;
    let indicatorKey = 'phenolphthalein';
    let addedMl = 0.0;
    let dropPulseTimer = null;

    const CHART_W = 560;
    const CHART_H = 390;
    const DPR = 2;

    let presetSel, analyteCInp, analyteVInp, titrantCInp, indicatorSel, volSlider;
    let phValEl, regimeEl, addedReadout, veqReadout, colorReadout, hReadout, curveInfo;
    let buretteLiquid, flaskLiquid, droplet, chartCanvas, chartCtx;

    function buildShell() {
      container.innerHTML =
        '<div class="panel-header">' +
          '<div>' +
            '<h2>' + t('titTitle') + '</h2>' +
            '<p class="panel-subtitle">' + t('titSubtitle') + '</p>' +
          '</div>' +
        '</div>' +

        '<div class="titration-config card">' +
          '<div class="input-group">' +
            '<label for="tit-preset">' + t('titPresetLabel') + '</label>' +
            '<select id="tit-preset"></select>' +
          '</div>' +
          '<div class="input-group">' +
            '<label for="tit-analyte-c">' + t('titAnalyteCLabel') + '</label>' +
            '<input id="tit-analyte-c" type="number" min="0.01" max="2.0" step="0.01" value="' + analyteConc.toFixed(2) + '" class="mono" />' +
          '</div>' +
          '<div class="input-group">' +
            '<label for="tit-analyte-v">' + t('titAnalyteVLabel') + '</label>' +
            '<input id="tit-analyte-v" type="number" min="5" max="100" step="1" value="' + analyteVolMl + '" class="mono" />' +
          '</div>' +
          '<div class="input-group">' +
            '<label for="tit-titrant-c">' + t('titTitrantCLabel') + '</label>' +
            '<input id="tit-titrant-c" type="number" min="0.01" max="2.0" step="0.01" value="' + titrantConc.toFixed(2) + '" class="mono" />' +
          '</div>' +
          '<div class="input-group">' +
            '<label for="tit-indicator">' + t('titIndicatorLabel') + '</label>' +
            '<select id="tit-indicator"></select>' +
          '</div>' +
        '</div>' +

        '<div class="titration-workspace">' +
          '<div class="card bench-card">' +
            '<div class="bench-top">' +
              '<div class="ph-meter" aria-live="polite">' +
                '<div class="ph-meter-label">' + t('titMeterLabel') + '</div>' +
                '<div class="ph-meter-val mono" id="tit-ph-val">2.88</div>' +
                '<div class="ph-meter-regime" id="tit-regime"></div>' +
              '</div>' +
              '<dl class="tit-kpis">' +
                '<div><dt>' + t('titAddedLabel') + '</dt><dd class="mono" id="tit-added-readout">0.00 mL</dd></div>' +
                '<div><dt>' + t('titVeqLabel') + '</dt><dd class="mono" id="tit-veq-readout">25.00 mL</dd></div>' +
                '<div><dt>' + t('titColorLabel') + '</dt><dd id="tit-color-readout"></dd></div>' +
                '<div><dt>' + t('titHLabel') + '</dt><dd class="mono" id="tit-h-readout"></dd></div>' +
              '</dl>' +
            '</div>' +

            '<div class="apparatus-wrap">' +
              '<svg id="tit-svg" viewBox="0 0 260 280" width="240" height="260" role="img" aria-label="' + Chem.escapeHtml(t('titSvgAria')) + '">' +
                '<defs>' +
                  '<clipPath id="flask-clip">' +
                    '<path d="M108 158 L108 175 L64 248 Q58 260 72 260 L188 260 Q202 260 196 248 L152 175 L152 158 Z" />' +
                  '</clipPath>' +
                '</defs>' +
                '<rect x="118" y="14" width="24" height="104" rx="3" fill="none" stroke="currentColor" stroke-width="2" opacity="0.7" />' +
                '<rect id="svg-burette-liquid" x="120" y="20" width="20" height="96" fill="rgba(14, 165, 233, 0.32)" />' +
                '<g stroke="currentColor" stroke-width="1.2" opacity="0.55">' +
                  '<line x1="120" y1="28" x2="128" y2="28" />' +
                  '<line x1="120" y1="48" x2="126" y2="48" />' +
                  '<line x1="120" y1="68" x2="128" y2="68" />' +
                  '<line x1="120" y1="88" x2="126" y2="88" />' +
                  '<line x1="120" y1="108" x2="128" y2="108" />' +
                '</g>' +
                '<path d="M126 118 L134 118 L132 138 L128 138 Z" fill="currentColor" opacity="0.55" />' +
                '<rect x="115" y="123" width="30" height="6" rx="2" fill="#0E7490" />' +
                '<circle id="svg-droplet" cx="130" cy="145" r="3.5" fill="#0EA5E9" opacity="0" />' +
                '<g clip-path="url(#flask-clip)">' +
                  '<rect id="svg-flask-liquid" x="55" y="210" width="150" height="60" fill="rgba(226,238,248,0.35)" />' +
                '</g>' +
                '<path d="M106 156 L154 156 M109 156 L109 175 L64 248 Q58 261 72 261 L188 261 Q202 261 196 248 L151 175 L151 156" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" opacity="0.82" />' +
              '</svg>' +
            '</div>' +

            '<div class="burette-controls">' +
              '<div class="input-group">' +
                '<label for="tit-vol-slider">' + t('titVolSliderLabel') + '</label>' +
                '<input id="tit-vol-slider" type="range" min="0" max="60" step="0.05" value="' + addedMl + '" />' +
              '</div>' +
              '<div class="btn-row" role="group" aria-label="' + Chem.escapeHtml(t('titAddGroupAria')) + '">' +
                '<button type="button" class="btn btn-chip" data-add="0.05">' + t('titDropBtn') + '</button>' +
                '<button type="button" class="btn btn-chip" data-add="0.5">+0.5 mL</button>' +
                '<button type="button" class="btn btn-chip" data-add="1">+1.0 mL</button>' +
                '<button type="button" class="btn btn-chip" data-add="5">+5.0 mL</button>' +
                '<button type="button" class="btn btn-secondary" id="tit-jump-eq">' + t('titJumpEqBtn') + '</button>' +
                '<button type="button" class="btn btn-danger-outline" id="tit-reset">' + t('titResetBtn') + '</button>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="card chart-card">' +
            '<div class="canvas-card-head">' +
              '<h3>' + t('titChartTitle') + '</h3>' +
              '<span class="hint-pill mono" id="tit-curve-info"></span>' +
            '</div>' +
            '<canvas id="tit-chart" width="560" height="390" aria-label="' + Chem.escapeHtml(t('titChartAria')) + '"></canvas>' +
          '</div>' +
        '</div>';

      presetSel = container.querySelector('#tit-preset');
      analyteCInp = container.querySelector('#tit-analyte-c');
      analyteVInp = container.querySelector('#tit-analyte-v');
      titrantCInp = container.querySelector('#tit-titrant-c');
      indicatorSel = container.querySelector('#tit-indicator');
      volSlider = container.querySelector('#tit-vol-slider');

      phValEl = container.querySelector('#tit-ph-val');
      regimeEl = container.querySelector('#tit-regime');
      addedReadout = container.querySelector('#tit-added-readout');
      veqReadout = container.querySelector('#tit-veq-readout');
      colorReadout = container.querySelector('#tit-color-readout');
      hReadout = container.querySelector('#tit-h-readout');
      curveInfo = container.querySelector('#tit-curve-info');

      buretteLiquid = container.querySelector('#svg-burette-liquid');
      flaskLiquid = container.querySelector('#svg-flask-liquid');
      droplet = container.querySelector('#svg-droplet');
      chartCanvas = container.querySelector('#tit-chart');
      chartCanvas.width = CHART_W * DPR;
      chartCanvas.height = CHART_H * DPR;
      chartCtx = chartCanvas.getContext('2d');
      chartCtx.setTransform(DPR, 0, 0, DPR, 0, 0);

      Object.keys(PRESETS).forEach(function (k) {
        const opt = document.createElement('option');
        opt.value = k;
        opt.textContent = t(PRESETS[k].labelKey);
        presetSel.appendChild(opt);
      });
      presetSel.value = presetKey;

      Object.keys(INDICATORS).forEach(function (k) {
        const opt = document.createElement('option');
        opt.value = k;
        opt.textContent = t(INDICATORS[k].nameKey) + ' (pH ' + INDICATORS[k].rangeLabel + ')';
        indicatorSel.appendChild(opt);
      });
      indicatorSel.value = indicatorKey;

      wireEvents();
      updateAll(false);
    }

    function getConfig() {
      const preset = PRESETS[presetKey];
      return {
        mode: preset.mode,
        pka: preset.pka,
        analyteConc: analyteConc,
        analyteVolMl: analyteVolMl,
        titrantConc: titrantConc,
        indicatorKey: indicatorKey,
        analyteLabel: preset.analyteLabel,
        titrantLabel: preset.titrantLabel
      };
    }

    function formatSciHtml(num) {
      if (num >= 0.01 && num < 10) return num.toFixed(3) + ' M';
      const exp = Math.floor(Math.log10(num));
      const mant = num / Math.pow(10, exp);
      const expTxt = exp < 0 ? '−' + Math.abs(exp) : String(exp);
      return mant.toFixed(2) + '×10<sup>' + expTxt + '</sup> M';
    }

    function triggerDropAnimation() {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (dropPulseTimer) clearTimeout(dropPulseTimer);
      droplet.setAttribute('opacity', '0.9');
      droplet.setAttribute('cy', '145');
      let step = 0;
      function anim() {
        step++;
        droplet.setAttribute('cy', String(145 + step * 7));
        if (step < 8) {
          dropPulseTimer = setTimeout(anim, 24);
        } else {
          droplet.setAttribute('opacity', '0');
        }
      }
      anim();
    }

    function drawChart(cfg, state) {
      const w = CHART_W;
      const h = CHART_H;
      const isDark = document.documentElement.dataset.theme === 'dark';
      chartCtx.clearRect(0, 0, w, h);

      const padL = 52;
      const padR = 22;
      const padT = 22;
      const padB = 46;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;
      const maxVol = Math.max(50, Math.ceil((state.veqMl * 1.9) / 10) * 10);

      volSlider.max = String(maxVol);

      function xOf(v) { return padL + (v / maxVol) * plotW; }
      function yOf(ph) { return padT + (1 - Math.max(0, Math.min(14, ph)) / 14) * plotH; }

      const ind = INDICATORS[cfg.indicatorKey] || INDICATORS.phenolphthalein;
      const yHigh = yOf(ind.highPh);
      const yLow = yOf(ind.lowPh);
      chartCtx.fillStyle = isDark ? 'rgba(217, 70, 239, 0.12)' : 'rgba(219, 39, 119, 0.08)';
      chartCtx.fillRect(padL, yHigh, plotW, yLow - yHigh);

      chartCtx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.16)' : 'rgba(100, 116, 139, 0.18)';
      chartCtx.lineWidth = 1;
      chartCtx.font = '11px ui-monospace, Consolas, monospace';
      chartCtx.fillStyle = isDark ? '#94A3B8' : '#475569';

      for (let ph = 0; ph <= 14; ph += 2) {
        const y = yOf(ph);
        chartCtx.beginPath();
        chartCtx.moveTo(padL, y);
        chartCtx.lineTo(w - padR, y);
        chartCtx.stroke();
        chartCtx.textAlign = 'right';
        chartCtx.textBaseline = 'middle';
        chartCtx.fillText(String(ph), padL - 8, y);
      }

      const vStep = maxVol <= 60 ? 10 : 20;
      for (let v = 0; v <= maxVol; v += vStep) {
        const x = xOf(v);
        chartCtx.beginPath();
        chartCtx.moveTo(x, padT);
        chartCtx.lineTo(x, h - padB);
        chartCtx.stroke();
        chartCtx.textAlign = 'center';
        chartCtx.textBaseline = 'top';
        chartCtx.fillText(String(v), x, h - padB + 8);
      }

      chartCtx.strokeStyle = isDark ? '#64748B' : '#334155';
      chartCtx.lineWidth = 1.5;
      chartCtx.beginPath();
      chartCtx.moveTo(padL, padT);
      chartCtx.lineTo(padL, h - padB);
      chartCtx.lineTo(w - padR, h - padB);
      chartCtx.stroke();

      chartCtx.fillStyle = isDark ? '#CBD5E1' : '#1E293B';
      chartCtx.font = '600 12px system-ui, sans-serif';
      chartCtx.textAlign = 'center';
      chartCtx.fillText(t('titXAxis'), padL + plotW / 2, h - 14);

      chartCtx.save();
      chartCtx.translate(16, padT + plotH / 2);
      chartCtx.rotate(-Math.PI / 2);
      chartCtx.fillText(t('titYAxis'), 0, 0);
      chartCtx.restore();

      const samples = [];
      const steps = 220;
      for (let i = 0; i <= steps; i++) {
        samples.push((i / steps) * maxVol);
      }
      for (let d = -2.0; d <= 2.0; d += 0.1) {
        const vNear = state.veqMl + d;
        if (vNear >= 0 && vNear <= maxVol) samples.push(vNear);
      }
      if (addedMl >= 0 && addedMl <= maxVol) samples.push(addedMl);
      samples.sort(function (a, b) { return a - b; });

      chartCtx.save();
      chartCtx.setLineDash([4, 4]);
      chartCtx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.4)' : 'rgba(100, 116, 139, 0.4)';
      chartCtx.lineWidth = 1.5;
      chartCtx.beginPath();
      samples.forEach(function (v, idx) {
        const x = xOf(v);
        const y = yOf(Chem.computeTitrationPH(cfg, v));
        if (idx === 0) chartCtx.moveTo(x, y);
        else chartCtx.lineTo(x, y);
      });
      chartCtx.stroke();
      chartCtx.restore();

      chartCtx.strokeStyle = isDark ? '#22D3EE' : '#0E7490';
      chartCtx.lineWidth = 3;
      chartCtx.beginPath();
      let started = false;
      samples.forEach(function (v) {
        if (v > addedMl + 1e-6) return;
        const x = xOf(v);
        const y = yOf(Chem.computeTitrationPH(cfg, v));
        if (!started) {
          chartCtx.moveTo(x, y);
          started = true;
        } else {
          chartCtx.lineTo(x, y);
        }
      });
      chartCtx.stroke();

      if (state.veqMl <= maxVol) {
        const ex = xOf(state.veqMl);
        const ey = yOf(state.eqPh);
        chartCtx.save();
        chartCtx.setLineDash([3, 3]);
        chartCtx.strokeStyle = '#D97706';
        chartCtx.lineWidth = 1.2;
        chartCtx.beginPath();
        chartCtx.moveTo(ex, padT);
        chartCtx.lineTo(ex, h - padB);
        chartCtx.stroke();
        chartCtx.restore();

        chartCtx.beginPath();
        chartCtx.arc(ex, ey, 4.5, 0, Math.PI * 2);
        chartCtx.fillStyle = '#D97706';
        chartCtx.fill();
        chartCtx.fillStyle = isDark ? '#FBBF24' : '#B45309';
        chartCtx.font = '600 11px ui-monospace, Consolas, monospace';
        chartCtx.textAlign = 'left';
        chartCtx.fillText(t('titEqMarker', { v: state.veqMl.toFixed(1), ph: state.eqPh.toFixed(2) }), Math.min(w - 170, ex + 8), Math.max(padT + 14, ey - 8));
      }

      if (state.halfEqPh !== null && state.veqMl / 2 <= maxVol) {
        const hx = xOf(state.veqMl / 2);
        const hy = yOf(state.halfEqPh);
        chartCtx.beginPath();
        chartCtx.arc(hx, hy, 4, 0, Math.PI * 2);
        chartCtx.fillStyle = '#059669';
        chartCtx.fill();
        chartCtx.fillStyle = isDark ? '#34D399' : '#047857';
        chartCtx.font = '600 11px ui-monospace, Consolas, monospace';
        chartCtx.textAlign = 'left';
        chartCtx.fillText(t('titHalfEqMarker', { pka: cfg.pka.toFixed(2) }), hx + 7, hy + 14);
      }

      const cx = xOf(Math.min(maxVol, addedMl));
      const cy = yOf(state.ph);
      chartCtx.beginPath();
      chartCtx.arc(cx, cy, 6.5, 0, Math.PI * 2);
      chartCtx.fillStyle = '#FFFFFF';
      chartCtx.fill();
      chartCtx.lineWidth = 3;
      chartCtx.strokeStyle = isDark ? '#22D3EE' : '#0E7490';
      chartCtx.stroke();
    }

    function updateAll(withDropAnim) {
      const cfg = getConfig();
      const maxVol = Math.max(50, Math.ceil(((cfg.analyteConc * cfg.analyteVolMl) / cfg.titrantConc * 1.9) / 10) * 10);
      addedMl = Math.max(0, Math.min(maxVol, addedMl));
      volSlider.max = String(maxVol);
      volSlider.value = String(addedMl);

      const state = Chem.computeTitrationState(cfg, addedMl);

      phValEl.textContent = state.ph.toFixed(2);
      regimeEl.textContent = state.regime;
      addedReadout.textContent = addedMl.toFixed(2) + ' mL';
      veqReadout.textContent = state.veqMl.toFixed(2) + ' mL';
      colorReadout.innerHTML = '<span class="color-swatch-inline" style="background:' + state.solutionRgba + '"></span>' + Chem.escapeHtml(state.solutionColorName);
      hReadout.innerHTML = '<span>' + formatSciHtml(state.hConc) + '</span>';
      curveInfo.textContent = t('titCurveSummary', {
        v: cfg.analyteVolMl,
        ca: cfg.analyteConc.toFixed(2),
        a: cfg.analyteLabel,
        cb: cfg.titrantConc.toFixed(2),
        b: cfg.titrantLabel
      });

      const fracUsed = Math.min(1, addedMl / maxVol);
      const bHeight = Math.max(4, 96 * (1 - fracUsed));
      buretteLiquid.setAttribute('y', String(20 + (96 - bHeight)));
      buretteLiquid.setAttribute('height', String(bHeight));

      const fillFrac = Math.min(0.92, 0.32 + (addedMl / maxVol) * 0.52);
      const fHeight = 96 * fillFrac;
      flaskLiquid.setAttribute('y', String(261 - fHeight));
      flaskLiquid.setAttribute('height', String(fHeight));
      flaskLiquid.setAttribute('fill', state.solutionRgba);

      if (withDropAnim) triggerDropAnimation();
      drawChart(cfg, state);
    }

    function wireEvents() {
      presetSel.addEventListener('change', function () {
        presetKey = presetSel.value;
        addedMl = 0;
        updateAll(false);
      });
      analyteCInp.addEventListener('input', function () {
        const v = parseFloat(analyteCInp.value);
        if (Number.isFinite(v) && v >= 0.005) {
          analyteConc = v;
          updateAll(false);
        }
      });
      analyteVInp.addEventListener('input', function () {
        const v = parseFloat(analyteVInp.value);
        if (Number.isFinite(v) && v >= 1) {
          analyteVolMl = v;
          updateAll(false);
        }
      });
      titrantCInp.addEventListener('input', function () {
        const v = parseFloat(titrantCInp.value);
        if (Number.isFinite(v) && v >= 0.005) {
          titrantConc = v;
          updateAll(false);
        }
      });
      indicatorSel.addEventListener('change', function () {
        indicatorKey = indicatorSel.value;
        updateAll(false);
      });
      volSlider.addEventListener('input', function () {
        addedMl = parseFloat(volSlider.value) || 0;
        updateAll(false);
      });

      container.querySelectorAll('[data-add]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          addedMl += parseFloat(btn.dataset.add);
          updateAll(true);
        });
      });

      container.querySelector('#tit-jump-eq').addEventListener('click', function () {
        const cfg = getConfig();
        addedMl = (cfg.analyteConc * cfg.analyteVolMl) / cfg.titrantConc;
        updateAll(true);
      });

      container.querySelector('#tit-reset').addEventListener('click', function () {
        addedMl = 0;
        updateAll(false);
      });
    }

    buildShell();

    return {
      onShow: function () {
        updateAll(false);
      },
      onHide: function () {},
      onThemeChange: function () {
        updateAll(false);
      },
      onLanguageChange: function () {
        buildShell();
      }
    };
  }

  Valence.createTitrationView = createTitrationView;
})(window);

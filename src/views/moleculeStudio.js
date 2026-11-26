(function (global) {
  'use strict';

  const Valence = (global.Valence = global.Valence || {});

  const PALETTE_ATOMS = ['H', 'C', 'N', 'O', 'F', 'Cl', 'Br', 'S', 'P', 'B', 'Si'];

  const MOLECULE_PRESETS = {
    water: {
      labelKey: 'molPresetWater',
      atoms: [
        { id: 1, symbol: 'O', x: 260, y: 185 },
        { id: 2, symbol: 'H', x: 205, y: 225 },
        { id: 3, symbol: 'H', x: 315, y: 225 }
      ],
      bonds: [
        { a: 1, b: 2, order: 1 },
        { a: 1, b: 3, order: 1 }
      ]
    },
    methane: {
      labelKey: 'molPresetMethane',
      atoms: [
        { id: 1, symbol: 'C', x: 260, y: 195 },
        { id: 2, symbol: 'H', x: 260, y: 130 },
        { id: 3, symbol: 'H', x: 325, y: 195 },
        { id: 4, symbol: 'H', x: 260, y: 260 },
        { id: 5, symbol: 'H', x: 195, y: 195 }
      ],
      bonds: [
        { a: 1, b: 2, order: 1 },
        { a: 1, b: 3, order: 1 },
        { a: 1, b: 4, order: 1 },
        { a: 1, b: 5, order: 1 }
      ]
    },
    co2: {
      labelKey: 'molPresetCo2',
      atoms: [
        { id: 1, symbol: 'O', x: 180, y: 195 },
        { id: 2, symbol: 'C', x: 260, y: 195 },
        { id: 3, symbol: 'O', x: 340, y: 195 }
      ],
      bonds: [
        { a: 1, b: 2, order: 2 },
        { a: 2, b: 3, order: 2 }
      ]
    },
    ethanol: {
      labelKey: 'molPresetEthanol',
      atoms: [
        { id: 1, symbol: 'C', x: 195, y: 200 },
        { id: 2, symbol: 'C', x: 265, y: 165 },
        { id: 3, symbol: 'O', x: 335, y: 200 },
        { id: 4, symbol: 'H', x: 385, y: 170 },
        { id: 5, symbol: 'H', x: 145, y: 170 },
        { id: 6, symbol: 'H', x: 145, y: 235 },
        { id: 7, symbol: 'H', x: 195, y: 260 },
        { id: 8, symbol: 'H', x: 265, y: 108 },
        { id: 9, symbol: 'H', x: 298, y: 118 }
      ],
      bonds: [
        { a: 1, b: 2, order: 1 },
        { a: 2, b: 3, order: 1 },
        { a: 3, b: 4, order: 1 },
        { a: 1, b: 5, order: 1 },
        { a: 1, b: 6, order: 1 },
        { a: 1, b: 7, order: 1 },
        { a: 2, b: 8, order: 1 },
        { a: 2, b: 9, order: 1 }
      ]
    },
    benzene: {
      labelKey: 'molPresetBenzene',
      atoms: (function () {
        const list = [];
        const cx = 260, cy = 195, rC = 58, rH = 108;
        for (let k = 0; k < 6; k++) {
          const ang = (k * Math.PI) / 3 - Math.PI / 2;
          list.push({ id: k + 1, symbol: 'C', x: cx + rC * Math.cos(ang), y: cy + rC * Math.sin(ang) });
          list.push({ id: k + 7, symbol: 'H', x: cx + rH * Math.cos(ang), y: cy + rH * Math.sin(ang) });
        }
        return list;
      })(),
      bonds: [
        { a: 1, b: 2, order: 2 },
        { a: 2, b: 3, order: 1 },
        { a: 3, b: 4, order: 2 },
        { a: 4, b: 5, order: 1 },
        { a: 5, b: 6, order: 2 },
        { a: 6, b: 1, order: 1 },
        { a: 1, b: 7, order: 1 },
        { a: 2, b: 8, order: 1 },
        { a: 3, b: 9, order: 1 },
        { a: 4, b: 10, order: 1 },
        { a: 5, b: 11, order: 1 },
        { a: 6, b: 12, order: 1 }
      ]
    },
    aspirin: {
      labelKey: 'molPresetAspirin',
      atoms: [
        { id: 1, symbol: 'C', x: 185, y: 170 },
        { id: 2, symbol: 'C', x: 235, y: 140 },
        { id: 3, symbol: 'C', x: 285, y: 170 },
        { id: 4, symbol: 'C', x: 285, y: 228 },
        { id: 5, symbol: 'C', x: 235, y: 258 },
        { id: 6, symbol: 'C', x: 185, y: 228 },
        { id: 7, symbol: 'C', x: 235, y: 82 },
        { id: 8, symbol: 'O', x: 185, y: 54 },
        { id: 9, symbol: 'O', x: 285, y: 54 },
        { id: 10, symbol: 'O', x: 335, y: 140 },
        { id: 11, symbol: 'C', x: 385, y: 168 },
        { id: 12, symbol: 'O', x: 385, y: 222 },
        { id: 13, symbol: 'C', x: 435, y: 138 },
        { id: 14, symbol: 'H', x: 325, y: 78 },
        { id: 15, symbol: 'H', x: 142, y: 148 },
        { id: 16, symbol: 'H', x: 142, y: 250 },
        { id: 17, symbol: 'H', x: 235, y: 304 },
        { id: 18, symbol: 'H', x: 328, y: 252 },
        { id: 19, symbol: 'H', x: 435, y: 92 },
        { id: 20, symbol: 'H', x: 478, y: 138 },
        { id: 21, symbol: 'H', x: 465, y: 178 }
      ],
      bonds: [
        { a: 1, b: 2, order: 2 },
        { a: 2, b: 3, order: 1 },
        { a: 3, b: 4, order: 2 },
        { a: 4, b: 5, order: 1 },
        { a: 5, b: 6, order: 2 },
        { a: 6, b: 1, order: 1 },
        { a: 2, b: 7, order: 1 },
        { a: 7, b: 8, order: 2 },
        { a: 7, b: 9, order: 1 },
        { a: 9, b: 14, order: 1 },
        { a: 3, b: 10, order: 1 },
        { a: 10, b: 11, order: 1 },
        { a: 11, b: 12, order: 2 },
        { a: 11, b: 13, order: 1 },
        { a: 1, b: 15, order: 1 },
        { a: 6, b: 16, order: 1 },
        { a: 5, b: 17, order: 1 },
        { a: 4, b: 18, order: 1 },
        { a: 13, b: 19, order: 1 },
        { a: 13, b: 20, order: 1 },
        { a: 13, b: 21, order: 1 }
      ]
    },
    caffeine: {
      labelKey: 'molPresetCaffeine',
      atoms: [
        { id: 1, symbol: 'N', x: 175, y: 190 },
        { id: 2, symbol: 'C', x: 215, y: 145 },
        { id: 3, symbol: 'N', x: 270, y: 145 },
        { id: 4, symbol: 'C', x: 300, y: 195 },
        { id: 5, symbol: 'C', x: 265, y: 245 },
        { id: 6, symbol: 'C', x: 205, y: 240 },
        { id: 7, symbol: 'N', x: 355, y: 180 },
        { id: 8, symbol: 'C', x: 382, y: 225 },
        { id: 9, symbol: 'N', x: 332, y: 262 },
        { id: 10, symbol: 'O', x: 195, y: 92 },
        { id: 11, symbol: 'O', x: 168, y: 280 },
        { id: 12, symbol: 'C', x: 118, y: 185 },
        { id: 13, symbol: 'C', x: 302, y: 95 },
        { id: 14, symbol: 'C', x: 345, y: 318 },
        { id: 15, symbol: 'H', x: 432, y: 230 },
        { id: 16, symbol: 'H', x: 85, y: 155 },
        { id: 17, symbol: 'H', x: 75, y: 200 },
        { id: 18, symbol: 'H', x: 105, y: 230 },
        { id: 19, symbol: 'H', x: 275, y: 58 },
        { id: 20, symbol: 'H', x: 335, y: 60 },
        { id: 21, symbol: 'H', x: 345, y: 105 },
        { id: 22, symbol: 'H', x: 305, y: 342 },
        { id: 23, symbol: 'H', x: 385, y: 342 },
        { id: 24, symbol: 'H', x: 385, y: 300 }
      ],
      bonds: [
        { a: 1, b: 2, order: 1 },
        { a: 2, b: 3, order: 1 },
        { a: 3, b: 4, order: 1 },
        { a: 4, b: 5, order: 2 },
        { a: 5, b: 6, order: 1 },
        { a: 6, b: 1, order: 1 },
        { a: 4, b: 7, order: 1 },
        { a: 7, b: 8, order: 2 },
        { a: 8, b: 9, order: 1 },
        { a: 9, b: 5, order: 1 },
        { a: 2, b: 10, order: 2 },
        { a: 6, b: 11, order: 2 },
        { a: 1, b: 12, order: 1 },
        { a: 3, b: 13, order: 1 },
        { a: 9, b: 14, order: 1 },
        { a: 8, b: 15, order: 1 },
        { a: 12, b: 16, order: 1 },
        { a: 12, b: 17, order: 1 },
        { a: 12, b: 18, order: 1 },
        { a: 13, b: 19, order: 1 },
        { a: 13, b: 20, order: 1 },
        { a: 13, b: 21, order: 1 },
        { a: 14, b: 22, order: 1 },
        { a: 14, b: 23, order: 1 },
        { a: 14, b: 24, order: 1 }
      ]
    }
  };

  function shadeHex(hex, factor) {
    let clean = hex.replace('#', '');
    if (clean.length === 3) clean = clean.split('').map(function (c) { return c + c; }).join('');
    const num = parseInt(clean, 16);
    const r = Math.max(0, Math.min(255, Math.round(((num >> 16) & 255) * factor)));
    const g = Math.max(0, Math.min(255, Math.round(((num >> 8) & 255) * factor)));
    const b = Math.max(0, Math.min(255, Math.round((num & 255) * factor)));
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  function createMoleculeView(container, appBridge) {
    const Chem = Valence.Chemistry;
    const I18n = Valence.I18n;
    const t = I18n.t;

    let atoms = [];
    let bonds = [];
    let nextId = 100;
    let activeAtomSymbol = 'C';
    let currentPresetKey = 'ethanol';
    let toolMode = 'draw';
    let bondOrderMode = 1;
    let selectedAtomId = null;
    let pendingBondAtomId = null;
    let dragAtomId = null;
    let dragMoved = false;
    let dragLineTarget = null;

    let points3D = [];
    let rotX = 0.42;
    let rotY = 0.55;
    let zoom3D = 1.0;
    let autoSpin = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isOrbitDragging = false;
    let orbitLastX = 0;
    let orbitLastY = 0;
    let rafId = null;
    let isVisible = false;

    const W2D = 540;
    const H2D = 390;
    const W3D = 380;
    const H3D = 255;
    const DPR = 2;

    let presetSelect, anyElSelect, paletteEl, hintEl, canvas2D, ctx2D, canvas3D, ctx3D, statsEl, spinBtn;
    const paletteButtons = new Map();

    function buildShell() {
      container.innerHTML =
        '<div class="panel-header">' +
          '<div>' +
            '<h2>' + t('molTitle') + '</h2>' +
            '<p class="panel-subtitle">' + t('molSubtitle') + '</p>' +
          '</div>' +
          '<div class="toolbar-row">' +
            '<div class="input-group compact">' +
              '<label for="mol-preset">' + t('molPresetLabel') + '</label>' +
              '<select id="mol-preset">' +
                '<option value="ethanol">' + t('molPresetEthanol') + '</option>' +
                '<option value="water">' + t('molPresetWater') + '</option>' +
                '<option value="methane">' + t('molPresetMethane') + '</option>' +
                '<option value="co2">' + t('molPresetCo2') + '</option>' +
                '<option value="benzene">' + t('molPresetBenzene') + '</option>' +
                '<option value="aspirin">' + t('molPresetAspirin') + '</option>' +
                '<option value="caffeine">' + t('molPresetCaffeine') + '</option>' +
                '<option value="custom">' + t('molPresetCustom') + '</option>' +
              '</select>' +
            '</div>' +
            '<div class="input-group compact">' +
              '<label for="mol-any-el">' + t('molAnyElLabel') + '</label>' +
              '<select id="mol-any-el"></select>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="mol-toolbar card">' +
          '<div class="mol-tool-group" role="group" aria-label="' + Chem.escapeHtml(t('molToolsAria')) + '">' +
            '<button type="button" class="btn btn-tool' + (toolMode === 'draw' ? ' is-active' : '') + '" data-tool="draw">' + t('molToolDraw') + '</button>' +
            '<button type="button" class="btn btn-tool' + (toolMode === 'bond' ? ' is-active' : '') + '" data-tool="bond">' + t('molToolBond') + '</button>' +
            '<button type="button" class="btn btn-tool' + (toolMode === 'move' ? ' is-active' : '') + '" data-tool="move">' + t('molToolMove') + '</button>' +
            '<button type="button" class="btn btn-tool' + (toolMode === 'erase' ? ' is-active' : '') + '" data-tool="erase">' + t('molToolErase') + '</button>' +
          '</div>' +
          '<div class="mol-tool-group" role="group" aria-label="' + Chem.escapeHtml(t('molOrderAria')) + '">' +
            '<button type="button" class="btn btn-chip' + (bondOrderMode === 1 ? ' is-active' : '') + '" data-order="1">' + t('molOrder1') + '</button>' +
            '<button type="button" class="btn btn-chip' + (bondOrderMode === 2 ? ' is-active' : '') + '" data-order="2">' + t('molOrder2') + '</button>' +
            '<button type="button" class="btn btn-chip' + (bondOrderMode === 3 ? ' is-active' : '') + '" data-order="3">' + t('molOrder3') + '</button>' +
          '</div>' +
          '<div class="mol-tool-group" role="group" aria-label="' + Chem.escapeHtml(t('molActionsAria')) + '">' +
            '<button type="button" class="btn btn-secondary" id="mol-auto-h">' + t('molAutoH') + '</button>' +
            '<button type="button" class="btn btn-secondary" id="mol-relax">' + t('molRelax') + '</button>' +
            '<button type="button" class="btn btn-danger-outline" id="mol-clear">' + t('molClear') + '</button>' +
          '</div>' +
        '</div>' +

        '<div class="atom-palette card" role="group" aria-label="' + Chem.escapeHtml(t('molPaletteAria')) + '" id="mol-palette"></div>' +

        '<div class="mol-workspace">' +
          '<div class="mol-canvas-card card">' +
            '<div class="canvas-card-head">' +
              '<h3>' + t('mol2dTitle') + '</h3>' +
              '<span id="mol-hint" class="hint-pill"></span>' +
            '</div>' +
            '<canvas id="mol-2d-canvas" width="540" height="390" tabindex="0" aria-label="' + Chem.escapeHtml(t('mol2dAria')) + '"></canvas>' +
          '</div>' +

          '<div class="mol-right-col">' +
            '<div class="mol-3d-card card">' +
              '<div class="canvas-card-head">' +
                '<h3>' + t('mol3dTitle') + '</h3>' +
                '<div class="mol-3d-controls">' +
                  '<button type="button" class="btn btn-chip" id="mol-zoom-out" aria-label="' + Chem.escapeHtml(t('molZoomOutAria')) + '">−</button>' +
                  '<button type="button" class="btn btn-chip" id="mol-zoom-in" aria-label="' + Chem.escapeHtml(t('molZoomInAria')) + '">+</button>' +
                  '<button type="button" class="btn btn-chip" id="mol-spin-toggle">' + (autoSpin ? t('molPauseSpin') : t('molAutoSpin')) + '</button>' +
                '</div>' +
              '</div>' +
              '<canvas id="mol-3d-canvas" width="380" height="255" aria-label="' + Chem.escapeHtml(t('mol3dAria')) + '"></canvas>' +
            '</div>' +

            '<div class="mol-stats-card card" id="mol-stats"></div>' +
          '</div>' +
        '</div>';

      presetSelect = container.querySelector('#mol-preset');
      anyElSelect = container.querySelector('#mol-any-el');
      paletteEl = container.querySelector('#mol-palette');
      hintEl = container.querySelector('#mol-hint');
      canvas2D = container.querySelector('#mol-2d-canvas');
      canvas2D.width = W2D * DPR;
      canvas2D.height = H2D * DPR;
      ctx2D = canvas2D.getContext('2d');
      ctx2D.setTransform(DPR, 0, 0, DPR, 0, 0);

      canvas3D = container.querySelector('#mol-3d-canvas');
      canvas3D.width = W3D * DPR;
      canvas3D.height = H3D * DPR;
      ctx3D = canvas3D.getContext('2d');
      ctx3D.setTransform(DPR, 0, 0, DPR, 0, 0);

      statsEl = container.querySelector('#mol-stats');
      spinBtn = container.querySelector('#mol-spin-toggle');

      presetSelect.value = currentPresetKey;

      Valence.ELEMENTS.forEach(function (el) {
        const opt = document.createElement('option');
        opt.value = el.symbol;
        opt.textContent = el.number + ' — ' + el.symbol + ' (' + I18n.getElementName(el) + ')';
        anyElSelect.appendChild(opt);
      });
      anyElSelect.value = activeAtomSymbol;

      paletteButtons.clear();
      PALETTE_ATOMS.forEach(function (sym) {
        const el = Valence.ELEMENT_BY_SYMBOL[sym];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn atom-chip' + (sym === activeAtomSymbol ? ' is-active' : '');
        btn.dataset.symbol = sym;
        btn.setAttribute('aria-label', t('molSelectAtomAria', { name: I18n.getElementName(el), sym: sym }));
        btn.innerHTML = '<span class="atom-swatch" style="background:' + el.cpk + '"></span><span class="mono">' + sym + '</span>';
        btn.addEventListener('click', function () {
          setActiveSymbol(sym);
        });
        paletteButtons.set(sym, btn);
        paletteEl.appendChild(btn);
      });

      wireEvents();
      updateHint();
      refreshAnalysisAnd3D();
      draw2D();
    }

    function setActiveSymbol(sym) {
      if (!Valence.ELEMENT_BY_SYMBOL[sym]) return;
      activeAtomSymbol = sym;
      anyElSelect.value = sym;
      paletteButtons.forEach(function (btn, key) {
        btn.classList.toggle('is-active', key === sym);
      });
      updateHint();
    }

    function updateHint() {
      if (toolMode === 'draw') {
        hintEl.textContent = t('molHintDraw', { sym: activeAtomSymbol, order: bondOrderMode });
      } else if (toolMode === 'bond') {
        hintEl.textContent = pendingBondAtomId
          ? t('molHintBondActive', { order: bondOrderMode })
          : t('molHintBondIdle');
      } else if (toolMode === 'move') {
        hintEl.textContent = t('molHintMove');
      } else {
        hintEl.textContent = t('molHintErase');
      }
    }

    function loadPreset(key) {
      if (key === 'custom') return;
      const preset = MOLECULE_PRESETS[key];
      if (!preset) return;
      currentPresetKey = key;
      presetSelect.value = key;
      atoms = preset.atoms.map(function (a) { return Object.assign({}, a); });
      bonds = preset.bonds.map(function (b) { return Object.assign({}, b); });
      nextId = atoms.reduce(function (m, a) { return Math.max(m, a.id); }, 0) + 1;
      selectedAtomId = null;
      pendingBondAtomId = null;
      refreshAnalysisAnd3D();
      draw2D();
    }

    function markCustomStructure() {
      currentPresetKey = 'custom';
      if (presetSelect && presetSelect.value !== 'custom') {
        presetSelect.value = 'custom';
      }
    }

    function getCanvasCoords(canvas, evt) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = W2D / rect.width;
      const scaleY = H2D / rect.height;
      return {
        x: (evt.clientX - rect.left) * scaleX,
        y: (evt.clientY - rect.top) * scaleY
      };
    }

    function findAtomAt(x, y) {
      for (let i = atoms.length - 1; i >= 0; i--) {
        const dx = atoms[i].x - x;
        const dy = atoms[i].y - y;
        if (dx * dx + dy * dy <= 20 * 20) return atoms[i];
      }
      return null;
    }

    function distToSegment(px, py, ax, ay, bx, by) {
      const vx = bx - ax, vy = by - ay;
      const wx = px - ax, wy = py - ay;
      const c1 = vx * wx + vy * wy;
      if (c1 <= 0) return Math.hypot(px - ax, py - ay);
      const c2 = vx * vx + vy * vy;
      if (c2 <= c1) return Math.hypot(px - bx, py - by);
      const tProj = c1 / c2;
      return Math.hypot(px - (ax + tProj * vx), py - (ay + tProj * vy));
    }

    function findBondAt(x, y) {
      for (let i = 0; i < bonds.length; i++) {
        const b = bonds[i];
        const a1 = atoms.find(function (a) { return a.id === b.a; });
        const a2 = atoms.find(function (a) { return a.id === b.b; });
        if (!a1 || !a2) continue;
        if (distToSegment(x, y, a1.x, a1.y, a2.x, a2.y) <= 9) {
          return { bond: b, index: i };
        }
      }
      return null;
    }

    function upsertBond(idA, idB, order, cycleIfSame) {
      if (idA === idB) return;
      const idx = bonds.findIndex(function (b) {
        return (b.a === idA && b.b === idB) || (b.a === idB && b.b === idA);
      });
      if (idx === -1) {
        bonds.push({ a: idA, b: idB, order: order });
      } else if (cycleIfSame) {
        if (bonds[idx].order < 3) {
          bonds[idx].order += 1;
        } else {
          bonds.splice(idx, 1);
        }
      } else {
        bonds[idx].order = order;
      }
    }

    function deleteAtom(atomId) {
      atoms = atoms.filter(function (a) { return a.id !== atomId; });
      bonds = bonds.filter(function (b) { return b.a !== atomId && b.b !== atomId; });
      if (selectedAtomId === atomId) selectedAtomId = null;
      if (pendingBondAtomId === atomId) pendingBondAtomId = null;
    }

    function autoFillHydrogens() {
      const analysis = Chem.analyzeMolecule(atoms, bonds);
      const added = [];
      const newBonds = [];
      const adj = new Map();
      atoms.forEach(function (a) { adj.set(a.id, []); });
      bonds.forEach(function (b) {
        const a1 = atoms.find(function (x) { return x.id === b.a; });
        const a2 = atoms.find(function (x) { return x.id === b.b; });
        if (a1 && a2) {
          adj.get(a1.id).push(a2);
          adj.get(a2.id).push(a1);
        }
      });

      atoms.forEach(function (a) {
        if (a.symbol === 'H') return;
        const el = Valence.ELEMENT_BY_SYMBOL[a.symbol];
        if (!el || el.valence <= 0) return;
        const used = analysis.bondOrderSum.get(a.id) || 0;
        const needed = el.valence - used;
        if (needed <= 0) return;

        const nbrs = adj.get(a.id) || [];
        let baseAng = -Math.PI / 2;
        if (nbrs.length > 0) {
          let sx = 0, sy = 0;
          nbrs.forEach(function (n) { sx += n.x - a.x; sy += n.y - a.y; });
          baseAng = Math.atan2(-sy, -sx);
        }

        const spread = needed === 1 ? 0 : Math.min(Math.PI * 1.4, needed * 0.85);
        for (let k = 0; k < needed; k++) {
          const offset = needed === 1 ? 0 : (-spread / 2 + (spread * k) / (needed - 1));
          const ang = baseAng + offset;
          const hId = nextId++;
          const hx = Math.max(24, Math.min(W2D - 24, a.x + Math.cos(ang) * 44));
          const hy = Math.max(24, Math.min(H2D - 24, a.y + Math.sin(ang) * 44));
          added.push({ id: hId, symbol: 'H', x: hx, y: hy });
          newBonds.push({ a: a.id, b: hId, order: 1 });
        }
      });

      if (added.length > 0) markCustomStructure();
      atoms = atoms.concat(added);
      bonds = bonds.concat(newBonds);
      refreshAnalysisAnd3D();
      draw2D();
    }

    function relax2DLayout() {
      if (atoms.length < 2) return;
      const idxMap = new Map();
      atoms.forEach(function (a, i) { idxMap.set(a.id, i); });
      const targetBond = 58;

      for (let iter = 0; iter < 85; iter++) {
        const fx = new Array(atoms.length).fill(0);
        const fy = new Array(atoms.length).fill(0);

        for (let i = 0; i < atoms.length; i++) {
          for (let j = i + 1; j < atoms.length; j++) {
            const dx = atoms[i].x - atoms[j].x;
            const dy = atoms[i].y - atoms[j].y;
            const d2 = dx * dx + dy * dy + 25;
            const d = Math.sqrt(d2);
            const rep = 950 / d2;
            fx[i] += (dx / d) * rep;
            fy[i] += (dy / d) * rep;
            fx[j] -= (dx / d) * rep;
            fy[j] -= (dy / d) * rep;
          }
        }

        bonds.forEach(function (b) {
          const ia = idxMap.get(b.a);
          const ib = idxMap.get(b.b);
          if (ia === undefined || ib === undefined) return;
          const dx = atoms[ib].x - atoms[ia].x;
          const dy = atoms[ib].y - atoms[ia].y;
          const d = Math.hypot(dx, dy) || 1;
          const ideal = (atoms[ia].symbol === 'H' || atoms[ib].symbol === 'H') ? 45 : targetBond;
          const pull = 0.24 * (d - ideal) / d;
          fx[ia] += dx * pull;
          fy[ia] += dy * pull;
          fx[ib] -= dx * pull;
          fy[ib] -= dy * pull;
        });

        for (let i = 0; i < atoms.length; i++) {
          atoms[i].x += Math.max(-8, Math.min(8, fx[i]));
          atoms[i].y += Math.max(-8, Math.min(8, fy[i]));
        }
      }

      let cx = 0, cy = 0;
      atoms.forEach(function (a) { cx += a.x; cy += a.y; });
      cx /= atoms.length;
      cy /= atoms.length;
      const dx = W2D / 2 - cx;
      const dy = H2D / 2 - cy;
      atoms.forEach(function (a) {
        a.x = Math.max(24, Math.min(W2D - 24, a.x + dx));
        a.y = Math.max(24, Math.min(H2D - 24, a.y + dy));
      });

      refreshAnalysisAnd3D();
      draw2D();
    }

    function draw2D() {
      const w = W2D;
      const h = H2D;
      const isDark = document.documentElement.dataset.theme === 'dark';
      ctx2D.clearRect(0, 0, w, h);

      ctx2D.fillStyle = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(100, 116, 139, 0.16)';
      for (let gx = 20; gx < w; gx += 28) {
        for (let gy = 20; gy < h; gy += 28) {
          ctx2D.fillRect(gx, gy, 1.5, 1.5);
        }
      }

      bonds.forEach(function (b) {
        const a1 = atoms.find(function (a) { return a.id === b.a; });
        const a2 = atoms.find(function (a) { return a.id === b.b; });
        if (!a1 || !a2) return;

        const dx = a2.x - a1.x;
        const dy = a2.y - a1.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;

        ctx2D.strokeStyle = isDark ? '#CBD5E1' : '#334155';
        ctx2D.lineWidth = 2.4;
        ctx2D.lineCap = 'round';

        const offsets = b.order === 1 ? [0] : b.order === 2 ? [-3.5, 3.5] : [-5, 0, 5];
        offsets.forEach(function (off) {
          ctx2D.beginPath();
          ctx2D.moveTo(a1.x + nx * off, a1.y + ny * off);
          ctx2D.lineTo(a2.x + nx * off, a2.y + ny * off);
          ctx2D.stroke();
        });
      });

      if (dragLineTarget && dragAtomId !== null) {
        const src = atoms.find(function (a) { return a.id === dragAtomId; });
        if (src) {
          ctx2D.save();
          ctx2D.setLineDash([5, 4]);
          ctx2D.strokeStyle = '#0E7490';
          ctx2D.lineWidth = 2;
          ctx2D.beginPath();
          ctx2D.moveTo(src.x, src.y);
          ctx2D.lineTo(dragLineTarget.x, dragLineTarget.y);
          ctx2D.stroke();
          ctx2D.restore();
        }
      }

      const analysis = Chem.analyzeMolecule(atoms, bonds);
      const warnSet = new Set(analysis.valenceWarnings.map(function (wItem) { return wItem.atomId; }));

      atoms.forEach(function (a) {
        const el = Valence.ELEMENT_BY_SYMBOL[a.symbol];
        const r = a.symbol === 'H' ? 13 : 16;
        const isSel = a.id === selectedAtomId || a.id === pendingBondAtomId;
        const hasWarn = warnSet.has(a.id);

        ctx2D.beginPath();
        ctx2D.arc(a.x, a.y, r, 0, Math.PI * 2);
        ctx2D.fillStyle = isDark ? '#1E293B' : '#FFFFFF';
        ctx2D.fill();

        ctx2D.lineWidth = isSel ? 3 : 2;
        ctx2D.strokeStyle = isSel ? '#0891B2' : hasWarn ? '#D97706' : (isDark ? '#64748B' : '#475569');
        ctx2D.stroke();

        ctx2D.beginPath();
        ctx2D.arc(a.x, a.y, r - 3, 0, Math.PI * 2);
        ctx2D.fillStyle = el ? el.cpk + '33' : 'rgba(148,163,184,0.2)';
        ctx2D.fill();

        ctx2D.fillStyle = isDark ? '#F8FAFC' : '#0F172A';
        ctx2D.font = (a.symbol === 'H' ? '600 12px ' : '700 13px ') + 'system-ui, sans-serif';
        ctx2D.textAlign = 'center';
        ctx2D.textBaseline = 'middle';
        ctx2D.fillText(a.symbol, a.x, a.y + 0.5);
      });
    }

    function draw3D() {
      const w = W3D;
      const h = H3D;
      const isDark = document.documentElement.dataset.theme === 'dark';
      ctx3D.clearRect(0, 0, w, h);

      if (points3D.length === 0) {
        ctx3D.fillStyle = isDark ? '#94A3B8' : '#64748B';
        ctx3D.font = '500 13px system-ui, sans-serif';
        ctx3D.textAlign = 'center';
        ctx3D.fillText(t('mol3dEmpty'), w / 2, h / 2);
        return;
      }

      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX), sinX = Math.sin(rotX);

      let maxExtent = 1.5;
      points3D.forEach(function (p) {
        maxExtent = Math.max(maxExtent, Math.hypot(p.x, p.y, p.z) + 0.7);
      });
      const baseScale = (Math.min(w, h) * 0.42 * zoom3D) / maxExtent;

      const projected = new Map();
      const projList = points3D.map(function (p) {
        const x1 = p.x * cosY + p.z * sinY;
        const z1 = -p.x * sinY + p.z * cosY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;

        const persp = 8 / (8 - z2 * 0.38);
        const sx = w / 2 + x1 * baseScale * persp;
        const sy = h / 2 + y2 * baseScale * persp;
        const baseRad = p.symbol === 'H' ? 9 : p.symbol === 'C' ? 14 : 15;
        const sr = Math.max(5, baseRad * persp * Math.min(1.25, Math.max(0.65, zoom3D * 0.9)));

        const item = { id: p.id, symbol: p.symbol, sx: sx, sy: sy, z: z2, sr: sr };
        projected.set(p.id, item);
        return item;
      });

      const items = [];
      projList.forEach(function (atomProj) {
        items.push({ kind: 'atom', z: atomProj.z, data: atomProj });
      });
      bonds.forEach(function (b) {
        const pa = projected.get(b.a);
        const pb = projected.get(b.b);
        if (!pa || !pb) return;
        items.push({
          kind: 'bond',
          z: 0.5 * (pa.z + pb.z) - 0.05,
          pa: pa,
          pb: pb,
          order: b.order
        });
      });

      items.sort(function (u, v) { return u.z - v.z; });

      items.forEach(function (item) {
        if (item.kind === 'bond') {
          const pa = item.pa, pb = item.pb;
          const dx = pb.sx - pa.sx, dy = pb.sy - pa.sy;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len, ny = dx / len;
          const offsets = item.order === 1 ? [0] : item.order === 2 ? [-3, 3] : [-4.5, 0, 4.5];
          ctx3D.strokeStyle = isDark ? '#94A3B8' : '#64748B';
          ctx3D.lineWidth = item.order === 1 ? 4.5 : 2.6;
          ctx3D.lineCap = 'round';
          offsets.forEach(function (off) {
            ctx3D.beginPath();
            ctx3D.moveTo(pa.sx + nx * off, pa.sy + ny * off);
            ctx3D.lineTo(pb.sx + nx * off, pb.sy + ny * off);
            ctx3D.stroke();
          });
        } else {
          const a = item.data;
          const el = Valence.ELEMENT_BY_SYMBOL[a.symbol];
          const baseColor = el ? el.cpk : '#94A3B8';
          const grad = ctx3D.createRadialGradient(
            a.sx - a.sr * 0.32,
            a.sy - a.sr * 0.32,
            a.sr * 0.12,
            a.sx,
            a.sy,
            a.sr
          );
          grad.addColorStop(0, '#FFFFFF');
          grad.addColorStop(0.35, baseColor);
          grad.addColorStop(1, shadeHex(baseColor, 0.45));

          ctx3D.beginPath();
          ctx3D.arc(a.sx, a.sy, a.sr, 0, Math.PI * 2);
          ctx3D.fillStyle = grad;
          ctx3D.fill();
          ctx3D.strokeStyle = isDark ? 'rgba(15,23,42,0.5)' : 'rgba(15,23,42,0.22)';
          ctx3D.lineWidth = 1;
          ctx3D.stroke();
        }
      });
    }

    function refreshAnalysisAnd3D() {
      points3D = Chem.liftMoleculeTo3D(atoms, bonds);
      draw3D();

      const info = Chem.analyzeMolecule(atoms, bonds);
      const compBar = info.composition.map(function (c) {
        return '<span class="comp-seg" style="width:' + c.percent.toFixed(1) + '%;background:' + c.cpk + '" title="' + c.symbol + ': ' + c.percent.toFixed(1) + '%"></span>';
      }).join('');

      const compList = info.composition.map(function (c) {
        return '<li><span class="atom-swatch" style="background:' + c.cpk + '"></span><strong class="mono">' + c.symbol + '</strong> ×' + c.count + ' <span class="muted mono">(' + c.percent.toFixed(1) + '%)</span></li>';
      }).join('');

      const warnHtml = info.valenceWarnings.length > 0
        ? '<div class="notice-warn">' + Chem.escapeHtml(t('molValenceWarn', {
            count: info.valenceWarnings.length,
            sym: info.valenceWarnings[0].symbol,
            used: info.valenceWarnings[0].used,
            expected: info.valenceWarnings[0].expected
          })) + '</div>'
        : (info.atomCount > 0 ? '<div class="notice-ok">' + t('molValenceOk') + '</div>' : '');

      statsEl.innerHTML =
        '<div class="mol-formula-row">' +
          '<div>' +
            '<div class="stat-label">' + t('molHillFormula') + '</div>' +
            '<div class="mol-formula-big mono">' + info.formulaHtml + '</div>' +
          '</div>' +
          '<div>' +
            '<div class="stat-label">' + t('molMolarMass') + '</div>' +
            '<div class="mol-mass-big mono">' + info.mass.toFixed(3) + ' g/mol</div>' +
          '</div>' +
        '</div>' +
        '<div class="mol-kpi-row">' +
          '<div><span>' + t('molAtoms') + '</span><strong class="mono">' + info.atomCount + '</strong></div>' +
          '<div><span>' + t('molBonds') + '</span><strong class="mono">' + info.bondCount + '</strong></div>' +
          '<div><span>' + t('molDbe') + '</span><strong class="mono">' + (info.dbe !== null ? info.dbe : '—') + '</strong></div>' +
        '</div>' +
        (info.atomCount > 0 ? '<div class="comp-bar" aria-label="' + Chem.escapeHtml(t('molMassBreakdownAria')) + '">' + compBar + '</div>' : '') +
        '<ul class="comp-list">' + compList + '</ul>' +
        warnHtml +
        (info.atomCount > 0 ? '<button type="button" class="btn btn-secondary btn-full" id="mol-to-stoich">' + Chem.escapeHtml(t('molSendStoich', { formula: info.formulaText })) + '</button>' : '');

      const sendBtn = statsEl.querySelector('#mol-to-stoich');
      if (sendBtn) {
        sendBtn.addEventListener('click', function () {
          appBridge.sendFormulaToEquations(info.formulaText);
        });
      }
    }

    function wireEvents() {
      canvas2D.addEventListener('pointerdown', function (e) {
        const pt = getCanvasCoords(canvas2D, e);
        const hitAtom = findAtomAt(pt.x, pt.y);

        if (toolMode === 'erase') {
          if (hitAtom) {
            deleteAtom(hitAtom.id);
            markCustomStructure();
          } else {
            const hitBond = findBondAt(pt.x, pt.y);
            if (hitBond) {
              bonds.splice(hitBond.index, 1);
              markCustomStructure();
            }
          }
          refreshAnalysisAnd3D();
          draw2D();
          return;
        }

        if (toolMode === 'bond') {
          if (!hitAtom) {
            pendingBondAtomId = null;
            draw2D();
            updateHint();
            return;
          }
          if (pendingBondAtomId === null) {
            pendingBondAtomId = hitAtom.id;
            selectedAtomId = hitAtom.id;
          } else if (pendingBondAtomId === hitAtom.id) {
            pendingBondAtomId = null;
          } else {
            upsertBond(pendingBondAtomId, hitAtom.id, bondOrderMode, true);
            markCustomStructure();
            pendingBondAtomId = null;
            selectedAtomId = hitAtom.id;
            refreshAnalysisAnd3D();
          }
          draw2D();
          updateHint();
          return;
        }

        if (toolMode === 'move') {
          if (hitAtom) {
            dragAtomId = hitAtom.id;
            selectedAtomId = hitAtom.id;
            dragMoved = false;
            canvas2D.setPointerCapture(e.pointerId);
          }
          draw2D();
          return;
        }

        if (hitAtom) {
          dragAtomId = hitAtom.id;
          selectedAtomId = hitAtom.id;
          dragMoved = false;
          dragLineTarget = { x: pt.x, y: pt.y };
          canvas2D.setPointerCapture(e.pointerId);
          draw2D();
          return;
        }

        const hitBond = findBondAt(pt.x, pt.y);
        if (hitBond) {
          hitBond.bond.order = hitBond.bond.order >= 3 ? 1 : hitBond.bond.order + 1;
          markCustomStructure();
          refreshAnalysisAnd3D();
          draw2D();
          return;
        }

        const newAtom = { id: nextId++, symbol: activeAtomSymbol, x: pt.x, y: pt.y };
        atoms.push(newAtom);
        selectedAtomId = newAtom.id;
        markCustomStructure();
        refreshAnalysisAnd3D();
        draw2D();
      });

      canvas2D.addEventListener('pointermove', function (e) {
        if (dragAtomId === null) return;
        const pt = getCanvasCoords(canvas2D, e);
        const atom = atoms.find(function (a) { return a.id === dragAtomId; });
        if (!atom) return;

        if (toolMode === 'move') {
          atom.x = Math.max(20, Math.min(W2D - 20, pt.x));
          atom.y = Math.max(20, Math.min(H2D - 20, pt.y));
          dragMoved = true;
          draw2D();
        } else if (toolMode === 'draw') {
          if (Math.hypot(pt.x - atom.x, pt.y - atom.y) > 12) dragMoved = true;
          dragLineTarget = { x: pt.x, y: pt.y };
          draw2D();
        }
      });

      canvas2D.addEventListener('pointerup', function (e) {
        if (dragAtomId === null) return;
        const pt = getCanvasCoords(canvas2D, e);
        const srcAtom = atoms.find(function (a) { return a.id === dragAtomId; });

        if (toolMode === 'draw' && srcAtom) {
          const target = findAtomAt(pt.x, pt.y);
          if (dragMoved) {
            if (target && target.id !== srcAtom.id) {
              upsertBond(srcAtom.id, target.id, bondOrderMode, false);
              markCustomStructure();
            } else if (!target) {
              const newAtom = {
                id: nextId++,
                symbol: activeAtomSymbol,
                x: Math.max(20, Math.min(W2D - 20, pt.x)),
                y: Math.max(20, Math.min(H2D - 20, pt.y))
              };
              atoms.push(newAtom);
              bonds.push({ a: srcAtom.id, b: newAtom.id, order: bondOrderMode });
              selectedAtomId = newAtom.id;
              markCustomStructure();
            }
          } else {
            if (srcAtom.symbol !== activeAtomSymbol) {
              srcAtom.symbol = activeAtomSymbol;
              markCustomStructure();
            }
          }
        }

        if (toolMode === 'move' && dragMoved) {
          refreshAnalysisAnd3D();
        } else if (toolMode === 'draw') {
          refreshAnalysisAnd3D();
        }

        dragAtomId = null;
        dragLineTarget = null;
        dragMoved = false;
        draw2D();
      });

      canvas2D.addEventListener('keydown', function (e) {
        if ((e.key === 'Delete' || e.key === 'Backspace') && selectedAtomId !== null) {
          e.preventDefault();
          deleteAtom(selectedAtomId);
          markCustomStructure();
          refreshAnalysisAnd3D();
          draw2D();
        }
      });

      canvas3D.addEventListener('pointerdown', function (e) {
        isOrbitDragging = true;
        orbitLastX = e.clientX;
        orbitLastY = e.clientY;
        canvas3D.setPointerCapture(e.pointerId);
      });
      canvas3D.addEventListener('pointermove', function (e) {
        if (!isOrbitDragging) return;
        const dx = e.clientX - orbitLastX;
        const dy = e.clientY - orbitLastY;
        orbitLastX = e.clientX;
        orbitLastY = e.clientY;
        rotY += dx * 0.012;
        rotX = Math.max(-1.45, Math.min(1.45, rotX + dy * 0.012));
        draw3D();
      });
      canvas3D.addEventListener('pointerup', function () {
        isOrbitDragging = false;
      });
      canvas3D.addEventListener('wheel', function (e) {
        e.preventDefault();
        zoom3D = Math.max(0.55, Math.min(2.1, zoom3D + (e.deltaY < 0 ? 0.1 : -0.1)));
        draw3D();
      }, { passive: false });

      container.querySelector('#mol-zoom-in').addEventListener('click', function () {
        zoom3D = Math.min(2.1, zoom3D + 0.15);
        draw3D();
      });
      container.querySelector('#mol-zoom-out').addEventListener('click', function () {
        zoom3D = Math.max(0.55, zoom3D - 0.15);
        draw3D();
      });
      spinBtn.addEventListener('click', function () {
        autoSpin = !autoSpin;
        spinBtn.textContent = autoSpin ? t('molPauseSpin') : t('molAutoSpin');
        if (autoSpin) ensureSpin();
      });

      container.querySelectorAll('[data-tool]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          toolMode = btn.dataset.tool;
          pendingBondAtomId = null;
          container.querySelectorAll('[data-tool]').forEach(function (b) {
            b.classList.toggle('is-active', b === btn);
          });
          updateHint();
          draw2D();
        });
      });

      container.querySelectorAll('[data-order]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          bondOrderMode = parseInt(btn.dataset.order, 10);
          container.querySelectorAll('[data-order]').forEach(function (b) {
            b.classList.toggle('is-active', b === btn);
          });
          updateHint();
        });
      });

      presetSelect.addEventListener('change', function () {
        loadPreset(presetSelect.value);
      });
      anyElSelect.addEventListener('change', function () {
        setActiveSymbol(anyElSelect.value);
      });
      container.querySelector('#mol-auto-h').addEventListener('click', autoFillHydrogens);
      container.querySelector('#mol-relax').addEventListener('click', relax2DLayout);
      container.querySelector('#mol-clear').addEventListener('click', function () {
        atoms = [];
        bonds = [];
        selectedAtomId = null;
        pendingBondAtomId = null;
        markCustomStructure();
        refreshAnalysisAnd3D();
        draw2D();
      });
    }

    function tickSpin() {
      if (!isVisible || !autoSpin) {
        rafId = null;
        return;
      }
      if (!isOrbitDragging && points3D.length > 0) {
        rotY += 0.009;
        draw3D();
      }
      rafId = requestAnimationFrame(tickSpin);
    }

    function ensureSpin() {
      if (isVisible && autoSpin && rafId === null) {
        rafId = requestAnimationFrame(tickSpin);
      }
    }

    // Seed initial preset atoms then render shell
    atoms = MOLECULE_PRESETS.ethanol.atoms.map(function (a) { return Object.assign({}, a); });
    bonds = MOLECULE_PRESETS.ethanol.bonds.map(function (b) { return Object.assign({}, b); });
    nextId = atoms.reduce(function (m, a) { return Math.max(m, a.id); }, 0) + 1;
    buildShell();

    return {
      addOrSelectElement: function (sym) {
        setActiveSymbol(sym);
        if (atoms.length === 0) {
          atoms.push({ id: nextId++, symbol: sym, x: W2D / 2, y: H2D / 2 });
          markCustomStructure();
          refreshAnalysisAnd3D();
          draw2D();
        }
      },
      onShow: function () {
        isVisible = true;
        draw2D();
        draw3D();
        ensureSpin();
      },
      onHide: function () {
        isVisible = false;
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      onThemeChange: function () {
        draw2D();
        draw3D();
      },
      onLanguageChange: function () {
        buildShell();
      }
    };
  }

  Valence.createMoleculeView = createMoleculeView;
})(window);

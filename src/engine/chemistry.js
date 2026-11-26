(function (global) {
  'use strict';

  const Valence = (global.Valence = global.Valence || {});

  function getElementBySymbol(sym) {
    return Valence.ELEMENT_BY_SYMBOL ? Valence.ELEMENT_BY_SYMBOL[sym] : null;
  }

  function tr(key, vars) {
    return Valence.I18n ? Valence.I18n.t(key, vars) : key;
  }

  function getElName(el) {
    if (!el) return '';
    return Valence.I18n ? Valence.I18n.getElementName(el) : el.name;
  }

  // ---------- HTML Formula Formatting ----------

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatChargeSup(charge) {
    if (!charge) return '';
    const abs = Math.abs(charge);
    const sign = charge > 0 ? '+' : '−';
    return '<sup>' + (abs === 1 ? '' : String(abs)) + sign + '</sup>';
  }

  function formatFormulaBodyHtml(body) {
    // Subscript numbers immediately following element symbols or closing brackets
    return escapeHtml(body).replace(/([A-Za-z)\]}])(\d+)/g, '$1<sub>$2</sub>');
  }

  // ---------- Chemical Formula Parser ----------

  function extractCharge(str) {
    let s = str.trim();
    if (!s) return { base: '', charge: 0 };

    // Pattern 1: explicit caret, e.g. Fe^3+, SO4^2-, Fe^+, Cl^-
    let m = s.match(/\^(\d*)([+-])$/);
    if (m) {
      const mag = m[1] ? parseInt(m[1], 10) : 1;
      const sign = m[2] === '+' ? 1 : -1;
      return { base: s.slice(0, m.index).trim(), charge: sign * mag };
    }

    // Pattern 2: trailing sign followed by digits, e.g. Fe+3, SO4-2
    m = s.match(/([+-])(\d+)$/);
    if (m) {
      const mag = parseInt(m[2], 10);
      const sign = m[1] === '+' ? 1 : -1;
      return { base: s.slice(0, m.index).trim(), charge: sign * mag };
    }

    // Pattern 3: single trailing + or -, e.g. NH4+, MnO4-, OH-
    m = s.match(/([+-])$/);
    if (m) {
      const sign = m[1] === '+' ? 1 : -1;
      return { base: s.slice(0, m.index).trim(), charge: sign };
    }

    return { base: s, charge: 0 };
  }

  function parseSegment(segment) {
    let i = 0;
    const len = segment.length;

    function readNumber() {
      const start = i;
      while (i < len && segment[i] >= '0' && segment[i] <= '9') i++;
      return i > start ? parseInt(segment.slice(start, i), 10) : 1;
    }

    function parseGroup(closingChar) {
      const counts = Object.create(null);
      while (i < len) {
        const ch = segment[i];
        if (closingChar && ch === closingChar) {
          i++;
          return counts;
        }
        if (ch === '(' || ch === '[' || ch === '{') {
          const expectedClose = ch === '(' ? ')' : ch === '[' ? ']' : '}';
          i++;
          const inner = parseGroup(expectedClose);
          const mult = readNumber();
          for (const el in inner) {
            counts[el] = (counts[el] || 0) + inner[el] * mult;
          }
          continue;
        }
        if (ch === ')' || ch === ']' || ch === '}') {
          throw new Error(tr('errUnexpectedClose', { ch: ch, seg: segment }));
        }
        if (ch >= 'A' && ch <= 'Z') {
          const start = i;
          i++;
          while (i < len && segment[i] >= 'a' && segment[i] <= 'z') i++;
          const sym = segment.slice(start, i);
          if (!getElementBySymbol(sym)) {
            throw new Error(tr('errUnknownElement', { sym: sym, seg: segment }));
          }
          const count = readNumber();
          counts[sym] = (counts[sym] || 0) + count;
          continue;
        }
        throw new Error(tr('errUnexpectedChar', { ch: ch, seg: segment }));
      }
      if (closingChar) {
        throw new Error(tr('errUnclosedBracket', { ch: closingChar, seg: segment }));
      }
      return counts;
    }

    const res = parseGroup(null);
    return res;
  }

  function parseFormula(raw) {
    if (!raw || typeof raw !== 'string') {
      throw new Error(tr('errEnterFormula'));
    }
    const trimmed = raw.trim().replace(/\s+/g, '');
    if (!trimmed) {
      throw new Error(tr('errEnterFormula'));
    }

    // Electron species: e- or e^-
    if (/^e(\^)?-$/i.test(trimmed)) {
      return {
        raw: trimmed,
        counts: Object.create(null),
        charge: -1,
        mass: 0.00054858,
        isElectron: true,
        breakdown: [],
        formattedHtml: 'e<sup>−</sup>'
      };
    }

    const { base, charge } = extractCharge(trimmed);
    if (!base) {
      throw new Error(tr('errMissingSymbols', { raw: raw }));
    }

    // Split hydrates / adducts on middle dot (·), bullet (•), asterisk (*), or period (.)
    const segments = base.split(/[·•*.]/);
    const totalCounts = Object.create(null);
    const formattedParts = [];

    for (let sIdx = 0; sIdx < segments.length; sIdx++) {
      const seg = segments[sIdx];
      if (!seg) {
        throw new Error(tr('errEmptyHydrate', { raw: raw }));
      }
      const leadMatch = seg.match(/^(\d+)(.+)$/);
      const segMult = leadMatch ? parseInt(leadMatch[1], 10) : 1;
      const segBody = leadMatch ? leadMatch[2] : seg;
      const segCounts = parseSegment(segBody);
      for (const sym in segCounts) {
        totalCounts[sym] = (totalCounts[sym] || 0) + segCounts[sym] * segMult;
      }
      formattedParts.push((leadMatch ? escapeHtml(leadMatch[1]) : '') + formatFormulaBodyHtml(segBody));
    }

    let mass = 0;
    const breakdown = [];
    for (const sym in totalCounts) {
      const el = getElementBySymbol(sym);
      const count = totalCounts[sym];
      const subMass = el.mass * count;
      mass += subMass;
      breakdown.push({
        symbol: sym,
        name: getElName(el),
        number: el.number,
        count: count,
        atomicMass: el.mass,
        subtotalMass: subMass,
        cpk: el.cpk,
        category: el.category
      });
    }

    breakdown.forEach(function (item) {
      item.percent = mass > 0 ? (item.subtotalMass / mass) * 100 : 0;
    });
    breakdown.sort(function (a, b) {
      return b.subtotalMass - a.subtotalMass;
    });

    const formattedHtml = formattedParts.join('·') + formatChargeSup(charge);

    return {
      raw: trimmed,
      counts: totalCounts,
      charge: charge,
      mass: mass,
      isElectron: false,
      breakdown: breakdown,
      formattedHtml: formattedHtml
    };
  }

  // ---------- BigInt Exact Rational Matrix Algebra ----------

  function bigAbs(a) {
    return a < 0n ? -a : a;
  }

  function bigGcd(a, b) {
    a = bigAbs(a);
    b = bigAbs(b);
    while (b !== 0n) {
      const t = a % b;
      a = b;
      b = t;
    }
    return a === 0n ? 1n : a;
  }

  function bigLcm(a, b) {
    if (a === 0n || b === 0n) return 0n;
    return bigAbs(a * b) / bigGcd(a, b);
  }

  function rat(n, d) {
    if (d === undefined) d = 1n;
    if (d === 0n) throw new Error('Division by zero in rational matrix');
    if (n === 0n) return { n: 0n, d: 1n };
    if (d < 0n) {
      n = -n;
      d = -d;
    }
    const g = bigGcd(n, d);
    return { n: n / g, d: d / g };
  }

  function ratAdd(a, b) {
    return rat(a.n * b.d + b.n * a.d, a.d * b.d);
  }

  function ratSub(a, b) {
    return rat(a.n * b.d - b.n * a.d, a.d * b.d);
  }

  function ratMul(a, b) {
    return rat(a.n * b.n, a.d * b.d);
  }

  function ratDiv(a, b) {
    return rat(a.n * b.d, a.d * b.n);
  }

  function ratNeg(a) {
    return { n: -a.n, d: a.d };
  }

  function computeNullspace(intMatrix) {
    const rows = intMatrix.length;
    const cols = rows > 0 ? intMatrix[0].length : 0;
    const M = intMatrix.map(function (row) {
      return row.map(function (v) {
        return rat(BigInt(v), 1n);
      });
    });

    const pivotCols = [];
    let r = 0;
    for (let c = 0; c < cols && r < rows; c++) {
      let piv = -1;
      for (let i = r; i < rows; i++) {
        if (M[i][c].n !== 0n) {
          piv = i;
          break;
        }
      }
      if (piv === -1) continue;

      if (piv !== r) {
        const tmp = M[r];
        M[r] = M[piv];
        M[piv] = tmp;
      }

      const pivVal = M[r][c];
      for (let j = c; j < cols; j++) {
        M[r][j] = ratDiv(M[r][j], pivVal);
      }

      for (let i = 0; i < rows; i++) {
        if (i === r || M[i][c].n === 0n) continue;
        const factor = M[i][c];
        for (let j = c; j < cols; j++) {
          M[i][j] = ratSub(M[i][j], ratMul(factor, M[r][j]));
        }
      }

      pivotCols.push(c);
      r++;
    }

    const pivotSet = new Set(pivotCols);
    const freeCols = [];
    for (let c = 0; c < cols; c++) {
      if (!pivotSet.has(c)) freeCols.push(c);
    }

    const basis = freeCols.map(function (freeCol) {
      const vec = new Array(cols);
      for (let c = 0; c < cols; c++) vec[c] = rat(0n, 1n);
      vec[freeCol] = rat(1n, 1n);
      for (let pIdx = 0; pIdx < pivotCols.length; pIdx++) {
        const pCol = pivotCols[pIdx];
        vec[pCol] = ratNeg(M[pIdx][freeCol]);
      }
      return vec;
    });

    return basis;
  }

  function rationalVecToMinimalInts(vec) {
    let lcmDen = 1n;
    for (let i = 0; i < vec.length; i++) {
      lcmDen = bigLcm(lcmDen, vec[i].d);
    }
    let ints = vec.map(function (v) {
      return v.n * (lcmDen / v.d);
    });
    // Flip sign if first non-zero or majority negative
    const firstNonZero = ints.find(function (x) { return x !== 0n; });
    if (firstNonZero !== undefined && firstNonZero < 0n) {
      ints = ints.map(function (x) { return -x; });
    }
    let g = 0n;
    for (let i = 0; i < ints.length; i++) {
      if (ints[i] !== 0n) {
        g = g === 0n ? bigAbs(ints[i]) : bigGcd(g, ints[i]);
      }
    }
    if (g > 1n) {
      ints = ints.map(function (x) { return x / g; });
    }
    return ints;
  }

  // ---------- Chemical Equation Splitter & Balancer ----------

  function splitReactionSide(sideStr) {
    const s = sideStr.trim();
    if (!s) throw new Error(tr('errEmptySide'));
    const tokens = [];
    let start = 0;
    let i = 0;
    const len = s.length;

    while (i < len) {
      if (s[i] === '+') {
        const prev = i > 0 ? s[i - 1] : '';
        // Look ahead past optional spaces
        let k = i + 1;
        while (k < len && /\s/.test(s[k])) k++;
        const next = k < len ? s[k] : '';

        const isChargeCaret = prev === '^';
        const isTrailingCharge = k >= len;
        const isDoublePlusCharge = next === '+';
        const isSignDigitsCharge = next >= '0' && next <= '9' &&
          !/\s/.test(s[i + 1]) && /^\d+(?:\s*\+|\s*$)/.test(s.slice(i + 1));

        if (isChargeCaret || isTrailingCharge || isDoublePlusCharge || isSignDigitsCharge) {
          i++;
          continue;
        }

        const chunk = s.slice(start, i).trim();
        if (!chunk) {
          throw new Error(tr('errUnexpectedPlus', { side: sideStr }));
        }
        tokens.push(chunk);
        i++;
        while (i < len && /\s/.test(s[i])) i++;
        start = i;
        continue;
      }
      i++;
    }

    const tail = s.slice(start).trim();
    if (!tail) {
      throw new Error(tr('errTrailingPlus', { side: sideStr }));
    }
    tokens.push(tail);
    return tokens;
  }

  function stripLeadingCoefficient(token) {
    const m = token.match(/^(\d+)\s+(.+)$/) || token.match(/^(\d+)([A-Za-z(\[{].*)$/);
    if (m) {
      return m[2].trim();
    }
    return token.trim();
  }

  function balanceEquation(rawInput) {
    if (!rawInput || typeof rawInput !== 'string') {
      throw new Error(tr('errEnterEquation'));
    }
    const normalizedArrow = rawInput.trim().replace(/<->|<=>|⇌/g, '->');
    const parts = normalizedArrow.split(/->|=>|→|⟶|=/);
    if (parts.length !== 2) {
      throw new Error(tr('errOneArrow'));
    }

    const reactantTokens = splitReactionSide(parts[0]).map(stripLeadingCoefficient);
    const productTokens = splitReactionSide(parts[1]).map(stripLeadingCoefficient);

    const reactants = reactantTokens.map(parseFormula);
    const products = productTokens.map(parseFormula);
    const allSpecies = reactants.concat(products);

    // Verify elements appear on both sides when possible
    const rElements = new Set();
    const pElements = new Set();
    let hasCharge = false;

    reactants.forEach(function (sp) {
      if (sp.charge !== 0) hasCharge = true;
      for (const el in sp.counts) rElements.add(el);
    });
    products.forEach(function (sp) {
      if (sp.charge !== 0) hasCharge = true;
      for (const el in sp.counts) pElements.add(el);
    });

    const missingInProducts = [];
    rElements.forEach(function (el) {
      if (!pElements.has(el)) missingInProducts.push(el);
    });
    const missingInReactants = [];
    pElements.forEach(function (el) {
      if (!rElements.has(el)) missingInReactants.push(el);
    });

    if (missingInProducts.length || missingInReactants.length) {
      const msgs = [];
      if (missingInProducts.length) msgs.push(tr('errMissingProd', { list: missingInProducts.join(', ') }));
      if (missingInReactants.length) msgs.push(tr('errMissingReact', { list: missingInReactants.join(', ') }));
      throw new Error(tr('errMismatchElements', { details: msgs.join('; ') }));
    }

    const elementList = Array.from(rElements).sort();
    const matrix = [];
    elementList.forEach(function (el) {
      const row = allSpecies.map(function (sp, idx) {
        const count = sp.counts[el] || 0;
        return idx < reactants.length ? count : -count;
      });
      matrix.push(row);
    });

    if (hasCharge) {
      const chargeRow = allSpecies.map(function (sp, idx) {
        return idx < reactants.length ? sp.charge : -sp.charge;
      });
      matrix.push(chargeRow);
    }

    const basis = computeNullspace(matrix);
    if (basis.length === 0) {
      throw new Error(tr('errNoSolution'));
    }

    let coeffsBigInt = null;
    let multipleSolutions = false;

    if (basis.length === 1) {
      const ints = rationalVecToMinimalInts(basis[0]);
      if (ints.every(function (v) { return v > 0n; })) {
        coeffsBigInt = ints;
      } else if (ints.every(function (v) { return v < 0n; })) {
        coeffsBigInt = ints.map(function (v) { return -v; });
      } else {
        throw new Error(tr('errWrongSide'));
      }
    } else {
      multipleSolutions = true;
      // Try simple integer positive combinations of nullspace basis vectors
      const intBasis = basis.map(rationalVecToMinimalInts);
      const dims = intBasis.length;
      const numSpecies = allSpecies.length;

      function tryWeights(weights) {
        const cand = new Array(numSpecies).fill(0n);
        for (let b = 0; b < dims; b++) {
          const w = BigInt(weights[b]);
          for (let i = 0; i < numSpecies; i++) {
            cand[i] += w * intBasis[b][i];
          }
        }
        if (cand.every(function (v) { return v > 0n; })) {
          let g = cand[0];
          for (let i = 1; i < cand.length; i++) g = bigGcd(g, cand[i]);
          return cand.map(function (v) { return v / g; });
        }
        return null;
      }

      // Deterministic search over small bounded integer combinations
      const range = dims <= 2 ? [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5] : [-2, -1, 0, 1, 2];
      function search(idx, weights) {
        if (idx === dims) return tryWeights(weights);
        for (let k = 0; k < range.length; k++) {
          weights[idx] = range[k];
          const found = search(idx + 1, weights);
          if (found) return found;
        }
        return null;
      }
      coeffsBigInt = search(0, new Array(dims).fill(0));
      if (!coeffsBigInt) {
        throw new Error(tr('errMultiNoPositive', { dims: dims }));
      }
    }

    const coeffs = coeffsBigInt.map(function (c) {
      return Number(c);
    });

    const balancedReactants = reactants.map(function (sp, idx) {
      return Object.assign({}, sp, { coefficient: coeffs[idx], side: 'reactant', index: idx });
    });
    const balancedProducts = products.map(function (sp, idx) {
      const c = coeffs[reactants.length + idx];
      return Object.assign({}, sp, { coefficient: c, side: 'product', index: reactants.length + idx });
    });

    // Verify conservation strictly
    elementList.forEach(function (el) {
      let left = 0;
      let right = 0;
      balancedReactants.forEach(function (sp) { left += sp.coefficient * (sp.counts[el] || 0); });
      balancedProducts.forEach(function (sp) { right += sp.coefficient * (sp.counts[el] || 0); });
      if (left !== right) {
        throw new Error('Verification error: element ' + el + ' failed conservation.');
      }
    });
    if (hasCharge) {
      let leftQ = 0;
      let rightQ = 0;
      balancedReactants.forEach(function (sp) { leftQ += sp.coefficient * sp.charge; });
      balancedProducts.forEach(function (sp) { rightQ += sp.coefficient * sp.charge; });
      if (leftQ !== rightQ) {
        throw new Error('Verification error: electric charge failed conservation.');
      }
    }

    function sideHtml(list) {
      return list.map(function (sp) {
        const coefHtml = sp.coefficient > 1 ? '<span class="coef">' + sp.coefficient + '</span>' : '';
        return '<span class="rxn-species">' + coefHtml + sp.formattedHtml + '</span>';
      }).join(' <span class="rxn-plus">+</span> ');
    }

    function sideText(list) {
      return list.map(function (sp) {
        return (sp.coefficient > 1 ? sp.coefficient : '') + sp.raw;
      }).join(' + ');
    }

    return {
      reactants: balancedReactants,
      products: balancedProducts,
      multipleSolutions: multipleSolutions,
      nullity: basis.length,
      elements: elementList,
      hasCharge: hasCharge,
      balancedText: sideText(balancedReactants) + ' -> ' + sideText(balancedProducts),
      balancedHtml: sideHtml(balancedReactants) + ' <span class="rxn-arrow">→</span> ' + sideHtml(balancedProducts)
    };
  }

  // ---------- Stoichiometry & Limiting Reagent ----------

  function solveStoichiometry(balanced, reactantInputs, yieldInput) {
    const reactants = balanced.reactants;
    const products = balanced.products;

    const entered = [];
    const reactantResults = reactants.map(function (sp, idx) {
      const inp = reactantInputs[idx] || {};
      const val = parseFloat(inp.amount);
      const unit = inp.unit === 'mol' ? 'mol' : 'g';
      const hasAmount = Number.isFinite(val) && val >= 0;
      let moles = null;
      if (hasAmount) {
        moles = unit === 'mol' ? val : (sp.mass > 0 ? val / sp.mass : 0);
        entered.push({
          idx: idx,
          moles: moles,
          extent: moles / sp.coefficient
        });
      }
      return {
        symbol: sp.raw,
        formattedHtml: sp.formattedHtml,
        coefficient: sp.coefficient,
        molarMass: sp.mass,
        inputMoles: moles,
        inputGrams: moles !== null ? moles * sp.mass : null,
        isLimiting: false,
        consumedMoles: null,
        excessMoles: null,
        excessGrams: null
      };
    });

    if (entered.length === 0) {
      return {
        hasExtent: false,
        extent: 0,
        limitingNames: [],
        reactants: reactantResults,
        products: products.map(function (sp) {
          return {
            symbol: sp.raw,
            formattedHtml: sp.formattedHtml,
            coefficient: sp.coefficient,
            molarMass: sp.mass,
            yieldMoles: null,
            yieldGrams: null
          };
        }),
        percentYield: null
      };
    }

    let minExtent = Infinity;
    entered.forEach(function (item) {
      if (item.extent < minExtent) minExtent = item.extent;
    });

    const tol = Math.max(1e-12, minExtent * 1e-7);
    const limitingNames = [];
    entered.forEach(function (item) {
      if (Math.abs(item.extent - minExtent) <= tol) {
        reactantResults[item.idx].isLimiting = true;
        limitingNames.push(reactants[item.idx].raw);
      }
    });

    reactantResults.forEach(function (res, idx) {
      const consumed = reactants[idx].coefficient * minExtent;
      res.consumedMoles = consumed;
      if (res.inputMoles !== null) {
        res.excessMoles = Math.max(0, res.inputMoles - consumed);
        res.excessGrams = res.excessMoles * res.molarMass;
      }
    });

    const productResults = products.map(function (sp) {
      const yMol = sp.coefficient * minExtent;
      const yGram = yMol * sp.mass;
      return {
        symbol: sp.raw,
        formattedHtml: sp.formattedHtml,
        coefficient: sp.coefficient,
        molarMass: sp.mass,
        yieldMoles: yMol,
        yieldGrams: yGram
      };
    });

    let percentYield = null;
    if (yieldInput && Number.isFinite(yieldInput.actualGrams) && yieldInput.actualGrams >= 0) {
      const targetIdx = yieldInput.productIndex || 0;
      const targetProd = productResults[targetIdx];
      if (targetProd && targetProd.yieldGrams > 0) {
        percentYield = (yieldInput.actualGrams / targetProd.yieldGrams) * 100;
      }
    }

    return {
      hasExtent: true,
      extent: minExtent,
      limitingNames: limitingNames,
      reactants: reactantResults,
      products: productResults,
      percentYield: percentYield
    };
  }

  // ---------- Molecule Graph Analysis & 3D Lifted Geometry ----------

  function analyzeMolecule(atoms, bonds) {
    const counts = Object.create(null);
    let mass = 0;

    const bondOrderSum = new Map();
    atoms.forEach(function (a) {
      counts[a.symbol] = (counts[a.symbol] || 0) + 1;
      const el = getElementBySymbol(a.symbol);
      if (el) mass += el.mass;
      bondOrderSum.set(a.id, 0);
    });

    bonds.forEach(function (b) {
      bondOrderSum.set(b.a, (bondOrderSum.get(b.a) || 0) + b.order);
      bondOrderSum.set(b.b, (bondOrderSum.get(b.b) || 0) + b.order);
    });

    // Hill system ordering: C first, H second (if C present), then alphabetical
    const symbols = Object.keys(counts);
    const orderedSymbols = [];
    if (counts.C) {
      orderedSymbols.push('C');
      if (counts.H) orderedSymbols.push('H');
      symbols.filter(function (s) { return s !== 'C' && s !== 'H'; }).sort().forEach(function (s) {
        orderedSymbols.push(s);
      });
    } else {
      symbols.sort().forEach(function (s) {
        orderedSymbols.push(s);
      });
    }

    const formulaText = orderedSymbols.map(function (s) {
      return s + (counts[s] > 1 ? counts[s] : '');
    }).join('');

    const formulaHtml = orderedSymbols.map(function (s) {
      return escapeHtml(s) + (counts[s] > 1 ? '<sub>' + counts[s] + '</sub>' : '');
    }).join('');

    const composition = orderedSymbols.map(function (s) {
      const el = getElementBySymbol(s);
      const sub = el ? el.mass * counts[s] : 0;
      return {
        symbol: s,
        name: el ? getElName(el) : s,
        count: counts[s],
        subMass: sub,
        percent: mass > 0 ? (sub / mass) * 100 : 0,
        cpk: el ? el.cpk : '#94A3B8'
      };
    });

    const valenceWarnings = [];
    atoms.forEach(function (a) {
      const el = getElementBySymbol(a.symbol);
      if (!el) return;
      const used = bondOrderSum.get(a.id) || 0;
      const expected = el.valence;
      // Allow common hypervalent S(2,4,6), P(3,5), Cl/Br/I(1,3,5,7), N(3,4)
      let valid = used === expected;
      if (a.symbol === 'S' && (used === 2 || used === 4 || used === 6)) valid = true;
      if (a.symbol === 'P' && (used === 3 || used === 5)) valid = true;
      if ((a.symbol === 'Cl' || a.symbol === 'Br' || a.symbol === 'I') && (used === 1 || used === 3 || used === 5 || used === 7)) valid = true;
      if (!valid) {
        valenceWarnings.push({
          atomId: a.id,
          symbol: a.symbol,
          used: used,
          expected: expected
        });
      }
    });

    // Degree of Unsaturation (DBE) for organic formulas
    const C = counts.C || 0;
    const H = counts.H || 0;
    const N = counts.N || 0;
    const X = (counts.F || 0) + (counts.Cl || 0) + (counts.Br || 0) + (counts.I || 0);
    const dbe = C > 0 ? C + 1 - (H + X - N) / 2 : null;

    return {
      atomCount: atoms.length,
      bondCount: bonds.length,
      counts: counts,
      formulaText: formulaText || '—',
      formulaHtml: formulaHtml || '—',
      mass: mass,
      composition: composition,
      valenceWarnings: valenceWarnings,
      dbe: dbe,
      bondOrderSum: bondOrderSum
    };
  }

  function liftMoleculeTo3D(atoms, bonds) {
    if (atoms.length === 0) return [];

    // Center 2D coordinates around origin, scaled to ~1.4 Angstrom per 56 px
    let cx = 0;
    let cy = 0;
    atoms.forEach(function (a) { cx += a.x; cy += a.y; });
    cx /= atoms.length;
    cy /= atoms.length;

    const adj = new Map();
    atoms.forEach(function (a) { adj.set(a.id, []); });
    bonds.forEach(function (b) {
      if (adj.has(b.a) && adj.has(b.b)) {
        adj.get(b.a).push({ id: b.b, order: b.order });
        adj.get(b.b).push({ id: b.a, order: b.order });
      }
    });

    const scale = 1 / 42;
    const pts = atoms.map(function (a, i) {
      const nbrs = adj.get(a.id) || [];
      const maxOrder = nbrs.reduce(function (m, n) { return Math.max(m, n.order); }, 1);
      // Give sp3 centers subtle deterministic out-of-plane z seed so 3D minimizer breaks 2D flatness
      const isTetra = nbrs.length >= 3 && maxOrder === 1;
      const zSeed = isTetra ? ((i % 2 === 0 ? 1 : -1) * 0.35) : ((i % 3 - 1) * 0.12);
      return {
        id: a.id,
        symbol: a.symbol,
        x: (a.x - cx) * scale,
        y: (a.y - cy) * scale,
        z: zSeed
      };
    });

    const idxById = new Map();
    pts.forEach(function (p, i) { idxById.set(p.id, i); });

    // Light 3D spring + non-bonded repulsion (preserves user 2D topology while lifting tetrahedral geometry)
    const targetLen = 1.45;
    for (let iter = 0; iter < 90; iter++) {
      const fx = new Array(pts.length).fill(0);
      const fy = new Array(pts.length).fill(0);
      const fz = new Array(pts.length).fill(0);

      // Pairwise steric repulsion
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x;
          const dy = pts[i].y - pts[j].y;
          const dz = pts[i].z - pts[j].z;
          const d2 = dx * dx + dy * dy + dz * dz + 0.04;
          const d = Math.sqrt(d2);
          const rep = 0.28 / (d2 * d);
          fx[i] += dx * rep;
          fy[i] += dy * rep;
          fz[i] += dz * rep;
          fx[j] -= dx * rep;
          fy[j] -= dy * rep;
          fz[j] -= dz * rep;
        }
      }

      // Bond springs
      bonds.forEach(function (b) {
        const ia = idxById.get(b.a);
        const ib = idxById.get(b.b);
        if (ia === undefined || ib === undefined) return;
        const dx = pts[ib].x - pts[ia].x;
        const dy = pts[ib].y - pts[ia].y;
        const dz = pts[ib].z - pts[ia].z;
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.001;
        const ideal = b.order === 3 ? 1.18 : b.order === 2 ? 1.30 : targetLen;
        const k = 0.22 * (d - ideal) / d;
        fx[ia] += dx * k;
        fy[ia] += dy * k;
        fz[ia] += dz * k;
        fx[ib] -= dx * k;
        fy[ib] -= dy * k;
        fz[ib] -= dz * k;
      });

      // Next-nearest neighbor angle repulsion (pushes bonded neighbors apart to tetrahedral/trigonal angles)
      atoms.forEach(function (a) {
        const nbrs = adj.get(a.id) || [];
        for (let m = 0; m < nbrs.length; m++) {
          for (let n = m + 1; n < nbrs.length; n++) {
            const im = idxById.get(nbrs[m].id);
            const inb = idxById.get(nbrs[n].id);
            if (im === undefined || inb === undefined) continue;
            const dx = pts[im].x - pts[inb].x;
            const dy = pts[im].y - pts[inb].y;
            const dz = pts[im].z - pts[inb].z;
            const d2 = dx * dx + dy * dy + dz * dz + 0.05;
            const push = 0.18 / d2;
            fx[im] += dx * push;
            fy[im] += dy * push;
            fz[im] += dz * push;
            fx[inb] -= dx * push;
            fy[inb] -= dy * push;
            fz[inb] -= dz * push;
          }
        }
      });

      for (let i = 0; i < pts.length; i++) {
        pts[i].x += Math.max(-0.15, Math.min(0.15, fx[i]));
        pts[i].y += Math.max(-0.15, Math.min(0.15, fy[i]));
        pts[i].z += Math.max(-0.15, Math.min(0.15, fz[i]));
      }
    }

    // Re-center 3D centroid
    let mx = 0, my = 0, mz = 0;
    pts.forEach(function (p) { mx += p.x; my += p.y; mz += p.z; });
    mx /= pts.length; my /= pts.length; mz /= pts.length;
    pts.forEach(function (p) { p.x -= mx; p.y -= my; p.z -= mz; });

    return pts;
  }

  // ---------- Exact Charge-Balance Acid-Base Titration pH Solver ----------

  const TITRATION_PRESETS = {
    'hcl-naoh': {
      labelKey: 'titPresetHclNaoh',
      label: 'HCl (Strong Acid) + NaOH',
      mode: 'strong-acid',
      analyteLabel: 'HCl (aq)',
      titrantLabel: 'NaOH (aq)',
      pka: null
    },
    'ch3cooh-naoh': {
      labelKey: 'titPresetAceticNaoh',
      label: 'CH₃COOH (Acetic Acid, pKa 4.76) + NaOH',
      mode: 'weak-acid',
      analyteLabel: 'CH₃COOH (aq)',
      titrantLabel: 'NaOH (aq)',
      pka: 4.756
    },
    'hcooh-naoh': {
      labelKey: 'titPresetFormicNaoh',
      label: 'HCOOH (Formic Acid, pKa 3.75) + NaOH',
      mode: 'weak-acid',
      analyteLabel: 'HCOOH (aq)',
      titrantLabel: 'NaOH (aq)',
      pka: 3.75
    },
    'naoh-hcl': {
      labelKey: 'titPresetNaohHcl',
      label: 'NaOH (Strong Base) + HCl',
      mode: 'strong-base',
      analyteLabel: 'NaOH (aq)',
      titrantLabel: 'HCl (aq)',
      pka: null
    },
    'nh3-hcl': {
      labelKey: 'titPresetNh3Hcl',
      label: 'NH₃ (Weak Base, pKa(NH₄⁺) 9.25) + HCl',
      mode: 'weak-base',
      analyteLabel: 'NH₃ (aq)',
      titrantLabel: 'HCl (aq)',
      pka: 9.25
    }
  };

  const INDICATORS = {
    phenolphthalein: {
      nameKey: 'indPhen',
      name: 'Phenolphthalein',
      lowPh: 8.2,
      highPh: 10.0,
      rangeLabel: '8.2 – 10.0',
      colorAt: function (ph) {
        if (ph < 8.2) return { rgba: 'rgba(226, 238, 248, 0.35)', name: tr('colColorless') };
        const t = Math.min(1, (ph - 8.2) / 1.8);
        const r = Math.round(236 + (219 - 236) * t);
        const g = Math.round(232 + (39 - 232) * t);
        const b = Math.round(245 + (119 - 245) * t);
        const a = 0.35 + 0.52 * t;
        return {
          rgba: 'rgba(' + r + ',' + g + ',' + b + ',' + a.toFixed(2) + ')',
          name: t < 0.35 ? tr('colFaintPink') : tr('colMagenta')
        };
      }
    },
    bromothymol: {
      nameKey: 'indBtb',
      name: 'Bromothymol Blue',
      lowPh: 6.0,
      highPh: 7.6,
      rangeLabel: '6.0 – 7.6',
      colorAt: function (ph) {
        if (ph <= 6.0) return { rgba: 'rgba(250, 204, 21, 0.72)', name: tr('colYellow') };
        if (ph >= 7.6) return { rgba: 'rgba(37, 99, 235, 0.75)', name: tr('colDeepBlue') };
        const t = (ph - 6.0) / 1.6;
        // Yellow -> Emerald Green -> Blue
        let r, g, b;
        if (t < 0.5) {
          const u = t * 2;
          r = Math.round(250 + (16 - 250) * u);
          g = Math.round(204 + (185 - 204) * u);
          b = Math.round(21 + (129 - 21) * u);
        } else {
          const u = (t - 0.5) * 2;
          r = Math.round(16 + (37 - 16) * u);
          g = Math.round(185 + (99 - 185) * u);
          b = Math.round(129 + (235 - 129) * u);
        }
        return {
          rgba: 'rgba(' + r + ',' + g + ',' + b + ', 0.74)',
          name: t > 0.25 && t < 0.75 ? tr('colEmeraldEnd') : (t <= 0.25 ? tr('colYellowGreen') : tr('colTealBlue'))
        };
      }
    },
    methylorange: {
      nameKey: 'indMo',
      name: 'Methyl Orange',
      lowPh: 3.1,
      highPh: 4.4,
      rangeLabel: '3.1 – 4.4',
      colorAt: function (ph) {
        if (ph <= 3.1) return { rgba: 'rgba(225, 29, 72, 0.75)', name: tr('colCrimson') };
        if (ph >= 4.4) return { rgba: 'rgba(250, 204, 21, 0.72)', name: tr('colAmber') };
        const t = (ph - 3.1) / 1.3;
        const r = Math.round(225 + (250 - 225) * t);
        const g = Math.round(29 + (204 - 29) * t);
        const b = Math.round(72 + (21 - 72) * t);
        return {
          rgba: 'rgba(' + r + ',' + g + ',' + b + ', 0.74)',
          name: tr('colOrangeTrans')
        };
      }
    },
    universal: {
      nameKey: 'indUniv',
      name: 'Universal Indicator',
      lowPh: 6.5,
      highPh: 7.5,
      rangeLabel: '1.0 – 14.0',
      colorAt: function (ph) {
        const stops = [
          [1, 220, 38, 38],
          [3, 249, 115, 22],
          [5, 250, 204, 21],
          [7, 16, 185, 129],
          [9, 14, 165, 233],
          [11, 79, 70, 229],
          [13, 126, 34, 206]
        ];
        const p = Math.max(1, Math.min(13, ph));
        for (let i = 0; i < stops.length - 1; i++) {
          if (p >= stops[i][0] && p <= stops[i + 1][0]) {
            const u = (p - stops[i][0]) / (stops[i + 1][0] - stops[i][0]);
            const r = Math.round(stops[i][1] + (stops[i + 1][1] - stops[i][1]) * u);
            const g = Math.round(stops[i][2] + (stops[i + 1][2] - stops[i][2]) * u);
            const b = Math.round(stops[i][3] + (stops[i + 1][3] - stops[i][3]) * u);
            const label = p < 3 ? tr('colUnivStrongAcid') : p < 5.5 ? tr('colUnivAcidic') : p < 6.5 ? tr('colUnivWeakAcid') : p <= 7.5 ? tr('colUnivNeutral') : p < 9.5 ? tr('colUnivWeakBase') : p < 11.5 ? tr('colUnivBase') : tr('colUnivStrongBase');
            return { rgba: 'rgba(' + r + ',' + g + ',' + b + ', 0.75)', name: label };
          }
        }
        return { rgba: 'rgba(16, 185, 129, 0.75)', name: tr('colUnivNeutral') };
      }
    }
  };

  function computeTitrationPH(config, addedMl) {
    const Va = Math.max(1, config.analyteVolMl);
    const Ca0 = Math.max(0.001, config.analyteConc);
    const Cb0 = Math.max(0.001, config.titrantConc);
    const Vb = Math.max(0, addedMl);
    const Vtot = Va + Vb;
    const Ca = (Ca0 * Va) / Vtot;
    const Cb = (Cb0 * Vb) / Vtot;
    const mode = config.mode;
    const Ka = config.pka !== null && config.pka !== undefined ? Math.pow(10, -config.pka) : 1;

    function chargeResidual(ph) {
      const h = Math.pow(10, -ph);
      const oh = Math.pow(10, -(14 - ph));
      if (mode === 'strong-acid') {
        return h + Cb - oh - Ca;
      }
      if (mode === 'weak-acid') {
        const alpha1 = Ka / (h + Ka);
        return h + Cb - oh - Ca * alpha1;
      }
      if (mode === 'strong-base') {
        return h + Ca - oh - Cb;
      }
      // weak-base (BH+ / B conjugate pair with Ka of BH+)
      const alpha0 = h / (h + Ka);
      return h + Ca * alpha0 - oh - Cb;
    }

    let lo = -0.5;
    let hi = 14.5;
    for (let iter = 0; iter < 56; iter++) {
      const mid = 0.5 * (lo + hi);
      if (chargeResidual(mid) > 0) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    return 0.5 * (lo + hi);
  }

  function computeTitrationState(config, addedMl) {
    const veqMl = (config.analyteConc * config.analyteVolMl) / config.titrantConc;
    const ph = computeTitrationPH(config, addedMl);
    const eqPh = computeTitrationPH(config, veqMl);
    const halfEqPh = (config.mode === 'weak-acid' || config.mode === 'weak-base')
      ? computeTitrationPH(config, veqMl / 2)
      : null;

    const indicator = INDICATORS[config.indicatorKey] || INDICATORS.phenolphthalein;
    const indColor = indicator.colorAt(ph);

    let regime = tr('regInitial');
    if (addedMl <= 0.001) {
      regime = tr('regInitial');
    } else if (Math.abs(addedMl - veqMl) <= Math.max(0.05, veqMl * 0.008)) {
      regime = tr('regEquiv');
    } else if (addedMl < veqMl) {
      if ((config.mode === 'weak-acid' || config.mode === 'weak-base') && Math.abs(addedMl - veqMl / 2) <= Math.max(0.15, veqMl * 0.04)) {
        regime = tr('regHalfEquiv');
      } else if (config.mode === 'weak-acid' || config.mode === 'weak-base') {
        regime = tr('regBuffer');
      } else {
        regime = tr('regPreEquiv');
      }
    } else {
      regime = tr('regExcess');
    }

    return {
      ph: ph,
      hConc: Math.pow(10, -ph),
      ohConc: Math.pow(10, -(14 - ph)),
      totalVolMl: config.analyteVolMl + addedMl,
      addedMl: addedMl,
      veqMl: veqMl,
      eqPh: eqPh,
      halfEqPh: halfEqPh,
      indicatorName: tr(indicator.nameKey),
      indicatorRange: indicator.rangeLabel,
      solutionRgba: indColor.rgba,
      solutionColorName: indColor.name,
      regime: regime
    };
  }

  Valence.Chemistry = {
    escapeHtml: escapeHtml,
    formatChargeSup: formatChargeSup,
    parseFormula: parseFormula,
    splitReactionSide: splitReactionSide,
    balanceEquation: balanceEquation,
    solveStoichiometry: solveStoichiometry,
    analyzeMolecule: analyzeMolecule,
    liftMoleculeTo3D: liftMoleculeTo3D,
    TITRATION_PRESETS: TITRATION_PRESETS,
    INDICATORS: INDICATORS,
    computeTitrationPH: computeTitrationPH,
    computeTitrationState: computeTitrationState
  };
})(window);

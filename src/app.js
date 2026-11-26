(function (global) {
  'use strict';

  const Valence = (global.Valence = global.Valence || {});

  document.addEventListener('DOMContentLoaded', function () {
    const I18n = Valence.I18n;
    const t = I18n.t;

    const tabButtons = Array.from(document.querySelectorAll('[role="tab"]'));
    const panels = {
      periodic: document.getElementById('panel-periodic'),
      molecule: document.getElementById('panel-molecule'),
      equations: document.getElementById('panel-equations'),
      titration: document.getElementById('panel-titration')
    };

    const skipLink = document.getElementById('skip-link');
    const brandTag = document.getElementById('brand-tag');
    const mainNav = document.getElementById('main-nav');
    const mainTablist = document.getElementById('main-tablist');
    const langLabel = document.getElementById('lang-label');
    const langSelect = document.getElementById('lang-select');
    const themeBtn = document.getElementById('theme-toggle');
    const footerLeft = document.getElementById('footer-left');
    const footerRight = document.getElementById('footer-right');

    let currentTab = 'periodic';
    const views = {};

    const appBridge = {
      activateTab: activateTab,
      sendElementToMolecule: function (symbol) {
        activateTab('molecule');
        views.molecule.addOrSelectElement(symbol);
      },
      sendFormulaToEquations: function (formula) {
        activateTab('equations');
        views.equations.analyzeFormula(formula);
      }
    };

    function applyChromeTranslations() {
      const lang = I18n.getLang();
      document.documentElement.lang = lang;
      document.title = t('docTitle');
      skipLink.textContent = t('skipLink');
      brandTag.textContent = t('brandTag');
      mainNav.setAttribute('aria-label', t('navAria'));
      mainTablist.setAttribute('aria-label', t('tablistAria'));

      document.getElementById('tab-periodic').textContent = t('tabPeriodic');
      document.getElementById('tab-molecule').textContent = t('tabMolecule');
      document.getElementById('tab-equations').textContent = t('tabEquations');
      document.getElementById('tab-titration').textContent = t('tabTitration');

      langLabel.textContent = t('langLabel');
      langSelect.setAttribute('aria-label', t('langLabel'));
      langSelect.value = lang;

      const isDark = document.documentElement.dataset.theme === 'dark';
      themeBtn.textContent = isDark ? t('themeLight') : t('themeDark');

      footerLeft.textContent = t('footerLeft');
      footerRight.textContent = t('footerRight');
    }

    views.periodic = Valence.createPeriodicView(panels.periodic, appBridge);
    views.molecule = Valence.createMoleculeView(panels.molecule, appBridge);
    views.equations = Valence.createEquationView(panels.equations, appBridge);
    views.titration = Valence.createTitrationView(panels.titration, appBridge);

    function activateTab(tabId, focusTab) {
      if (!panels[tabId]) return;
      if (views[currentTab] && views[currentTab].onHide && currentTab !== tabId) {
        views[currentTab].onHide();
      }
      currentTab = tabId;

      tabButtons.forEach(function (btn) {
        const selected = btn.dataset.tab === tabId;
        btn.setAttribute('aria-selected', selected ? 'true' : 'false');
        btn.setAttribute('tabindex', selected ? '0' : '-1');
        btn.classList.toggle('is-active', selected);
        if (selected && focusTab) btn.focus();
      });

      Object.keys(panels).forEach(function (key) {
        const isActive = key === tabId;
        panels[key].hidden = !isActive;
        panels[key].classList.toggle('is-active', isActive);
      });

      if (views[tabId] && views[tabId].onShow) {
        views[tabId].onShow();
      }
    }

    tabButtons.forEach(function (btn, idx) {
      btn.addEventListener('click', function () {
        activateTab(btn.dataset.tab, false);
      });
      btn.addEventListener('keydown', function (e) {
        let nextIdx = null;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabButtons.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabButtons.length) % tabButtons.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = tabButtons.length - 1;
        if (nextIdx !== null) {
          e.preventDefault();
          activateTab(tabButtons[nextIdx].dataset.tab, true);
        }
      });
    });

    function setTheme(theme) {
      document.documentElement.dataset.theme = theme;
      themeBtn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      themeBtn.textContent = theme === 'dark' ? t('themeLight') : t('themeDark');
      Object.keys(views).forEach(function (k) {
        if (views[k] && views[k].onThemeChange) views[k].onThemeChange();
      });
    }

    themeBtn.addEventListener('click', function () {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      setTheme(next);
    });

    langSelect.addEventListener('change', function () {
      I18n.setLang(langSelect.value);
      applyChromeTranslations();
      Object.keys(views).forEach(function (k) {
        if (views[k] && views[k].onLanguageChange) views[k].onLanguageChange();
      });
      if (views[currentTab] && views[currentTab].onShow) {
        views[currentTab].onShow();
      }
    });

    Valence._views = views;
    applyChromeTranslations();
    activateTab('periodic', false);
  });
})(window);

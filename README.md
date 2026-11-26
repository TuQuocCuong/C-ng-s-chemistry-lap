# Valence — Interactive Chemistry Workbench

Client-side interactive chemistry studio with zero external dependencies, built with vanilla HTML, CSS, and JavaScript.

## Modules

1. **Periodic Table & Atomic Explorer** (`src/data/elements.js`, `src/views/periodicTable.js`)
   - Complete 118 IUPAC elements (`H` through `Og`) with standard atomic weights, electron configurations, Pauling electronegativities, oxidation states, melting/boiling points, densities, and CPK colors.
   - Real-time matter-state simulation slider across `0–6000 K`, category filter, instant search, and animated Bohr electron shell diagram.
2. **Molecule Studio & 3D Orbit Viewer** (`src/views/moleculeStudio.js`)
   - Interactive 2D bond canvas supporting Place/Drag-Bond, Click-to-Bond, Move, Erase, single/double/triple bonds, Auto-Fill Hydrogens, and 2D force-directed layout relaxation.
   - Real-time 3D ball-and-stick orbit preview, Hill-system formula, molar mass, Degree of Unsaturation (DBE), valence check, and elemental mass breakdown.
3. **Equation Balancer & Stoichiometry Lab** (`src/engine/chemistry.js`, `src/views/equationLab.js`)
   - Exact `BigInt` rational Reduced Row Echelon Form (RREF) nullspace balancer supporting polyatomic brackets (`Ca3(PO4)2`), hydrates (`CuSO4·5H2O`), coordination complexes (`K3[Fe(CN)6]`), and ionic charges (`MnO4- + Fe^2+ + H+ -> Mn^2+ + Fe^3+ + H2O`).
   - Limiting reagent detection, excess remaining calculations, theoretical yields, percent yield calculator, and standalone formula mass analyzer.
4. **Virtual Acid-Base Titration & pH Lab** (`src/views/titrationLab.js`)
   - Exact charge-balance equilibrium pH solver across strong and weak acid-base systems with live burette/flask colorimetry and high-DPI titration curve plotting.

## Running Locally

Open `index.html` directly in your browser, or run the included PowerShell static server:

```powershell
.\serve.ps1 -Port 4173
```

Then open `http://127.0.0.1:4173/` (and `http://127.0.0.1:4173/tests.html` for the automated test suite).

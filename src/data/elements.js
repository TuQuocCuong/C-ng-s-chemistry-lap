(function (global) {
  'use strict';

  const Valence = (global.Valence = global.Valence || {});

  const CATEGORIES = {
    'alkali-metal': { label: 'Alkali Metal', color: '#E11D48', bg: '#FFE4E6', darkBg: '#4C0519' },
    'alkaline-earth': { label: 'Alkaline Earth', color: '#D97706', bg: '#FEF3C7', darkBg: '#451A03' },
    'transition-metal': { label: 'Transition Metal', color: '#2563EB', bg: '#DBEAFE', darkBg: '#172554' },
    'post-transition': { label: 'Post-Transition', color: '#0D9488', bg: '#CCFBF1', darkBg: '#042F2E' },
    'metalloid': { label: 'Metalloid', color: '#059669', bg: '#D1FAE5', darkBg: '#022C22' },
    'reactive-nonmetal': { label: 'Reactive Nonmetal', color: '#0284C7', bg: '#E0F2FE', darkBg: '#082F49' },
    'noble-gas': { label: 'Noble Gas', color: '#7C3AED', bg: '#EDE9FE', darkBg: '#2E1065' },
    'lanthanide': { label: 'Lanthanide', color: '#C026D3', bg: '#FAE8FF', darkBg: '#4A044E' },
    'actinide': { label: 'Actinide', color: '#EA580C', bg: '#FFEDD5', darkBg: '#431407' }
  };

  // Compact tuple packing expanded cleanly into full element objects
  // [Z, symbol, name, mass, category, xpos, ypos, shells, config, en, meltK, boilK, density, oxidation, cpk, valence, summary]
  const RAW_ELEMENTS = [
    [1, 'H', 'Hydrogen', 1.008, 'reactive-nonmetal', 1, 1, [1], '1s¹', 2.20, 13.99, 20.271, 0.00008988, '-1, +1', '#FFFFFF', 1, 'Lightest element and primary fuel of stars; forms covalent bonds and hydrogen bonds essential to water and organic chemistry.'],
    [2, 'He', 'Helium', 4.0026, 'noble-gas', 18, 1, [2], '1s²', null, 0.95, 4.222, 0.0001786, '0', '#D9FFFF', 0, 'Monatomic noble gas with a filled 1s shell; chemically inert under standard conditions and lowest boiling point of any element.'],
    [3, 'Li', 'Lithium', 6.94, 'alkali-metal', 1, 2, [2, 1], '[He] 2s¹', 0.98, 453.65, 1603, 0.534, '+1', '#CC80FF', 1, 'Lightest solid metal with high electrochemical potential, widely used in rechargeable batteries and organic synthesis.'],
    [4, 'Be', 'Beryllium', 9.0122, 'alkaline-earth', 2, 2, [2, 2], '[He] 2s²', 1.57, 1560, 2742, 1.85, '+2', '#C2FF00', 2, 'Stiff, lightweight alkaline earth metal transparent to X-rays; forms predominantly covalent compounds due to high charge density.'],
    [5, 'B', 'Boron', 10.81, 'metalloid', 13, 2, [2, 3], '[He] 2s² 2p¹', 2.04, 2349, 4200, 2.34, '+3', '#FFB5B5', 3, 'Electron-deficient metalloid forming trigonal planar compounds, borates, and extremely hard borosilicate glass and ceramics.'],
    [6, 'C', 'Carbon', 12.011, 'reactive-nonmetal', 14, 2, [2, 4], '[He] 2s² 2p²', 2.55, 3800, 4300, 2.267, '-4 to +4', '#334155', 4, 'Tetravalent backbone of organic chemistry capable of stable single, double, and triple bonds and extended chains or rings.'],
    [7, 'N', 'Nitrogen', 14.007, 'reactive-nonmetal', 15, 2, [2, 5], '[He] 2s² 2p³', 3.04, 63.15, 77.355, 0.0012506, '-3 to +5', '#3050F8', 3, 'Makes up 78% of Earth’s atmosphere as triple-bonded N₂; key element of amino acids, nucleic acids, and fertilizers.'],
    [8, 'O', 'Oxygen', 15.999, 'reactive-nonmetal', 16, 2, [2, 6], '[He] 2s² 2p⁴', 3.44, 54.36, 90.188, 0.001429, '-2, -1', '#FF0D0D', 2, 'Highly electronegative chalcogen driving combustion, cellular respiration, water chemistry, and mineral oxides.'],
    [9, 'F', 'Fluorine', 18.998, 'reactive-nonmetal', 17, 2, [2, 7], '[He] 2s² 2p⁵', 3.98, 53.48, 85.03, 0.001696, '-1', '#90E050', 1, 'Most electronegative element on the Pauling scale; reacts vigorously to form strong C–F and ionic fluoride bonds.'],
    [10, 'Ne', 'Neon', 20.180, 'noble-gas', 18, 2, [2, 8], '[He] 2s² 2p⁶', null, 24.56, 27.104, 0.0009002, '0', '#B3E3F5', 0, 'Noble gas with a complete octet; emits a bright reddish-orange glow in high-voltage discharge tubes.'],
    [11, 'Na', 'Sodium', 22.990, 'alkali-metal', 1, 3, [2, 8, 1], '[Ne] 3s¹', 0.93, 370.944, 1156.09, 0.968, '+1', '#AB5CF2', 1, 'Soft, highly reactive alkali metal that reacts exothermically with water; central cation in biological nerve signaling and NaCl.'],
    [12, 'Mg', 'Magnesium', 24.305, 'alkaline-earth', 2, 3, [2, 8, 2], '[Ne] 3s²', 1.31, 923, 1363, 1.738, '+2', '#8AFF00', 2, 'Structural light metal, Grignard reagent core, and the central coordinating ion of chlorophyll.'],
    [13, 'Al', 'Aluminium', 26.982, 'post-transition', 13, 3, [2, 8, 3], '[Ne] 3s² 3p¹', 1.61, 933.47, 2743, 2.70, '+3', '#BFA6A6', 3, 'Most abundant crustal metal; forms a self-passivating Al₂O₃ surface layer and amphoteric hydroxides.'],
    [14, 'Si', 'Silicon', 28.085, 'metalloid', 14, 3, [2, 8, 4], '[Ne] 3s² 3p²', 1.90, 1687, 3538, 2.329, '-4, +4', '#F0C8A0', 4, 'Tetravalent semiconductor backbone of microelectronics and silicate minerals forming Earth’s crust.'],
    [15, 'P', 'Phosphorus', 30.974, 'reactive-nonmetal', 15, 3, [2, 8, 5], '[Ne] 3s² 3p³', 2.19, 317.3, 553.7, 1.823, '-3, +3, +5', '#FF8000', 3, 'Exists in white, red, and black allotropes; essential in ATP energy transfer, DNA backbones, and phosphoric acid.'],
    [16, 'S', 'Sulfur', 32.06, 'reactive-nonmetal', 16, 3, [2, 8, 6], '[Ne] 3s² 3p⁴', 2.58, 388.36, 717.8, 2.07, '-2, +4, +6', '#FFFF30', 2, 'Multivalent yellow nonmetal forming cyclic S₈ rings, sulfuric acid, and disulfide bridges in proteins.'],
    [17, 'Cl', 'Chlorine', 35.45, 'reactive-nonmetal', 17, 3, [2, 8, 7], '[Ne] 3s² 3p⁵', 3.16, 171.6, 239.11, 0.003214, '-1, +1, +5, +7', '#1FF01F', 1, 'Yellow-green halogen oxidizing agent used in water disinfection, PVC polymers, and hydrochloric acid.'],
    [18, 'Ar', 'Argon', 39.948, 'noble-gas', 18, 3, [2, 8, 8], '[Ne] 3s² 3p⁶', null, 83.81, 87.302, 0.001784, '0', '#80D1E3', 0, 'Third most abundant atmospheric gas; widely used as an inert blanketing gas in air-sensitive Schlenk chemistry.'],
    [19, 'K', 'Potassium', 39.098, 'alkali-metal', 1, 4, [2, 8, 8, 1], '[Ar] 4s¹', 0.82, 336.7, 1032, 0.862, '+1', '#8F40D4', 1, 'Reactive alkali metal burning with a lilac flame; critical intracellular electrolyte and key component of NPK fertilizers.'],
    [20, 'Ca', 'Calcium', 40.078, 'alkaline-earth', 2, 4, [2, 8, 8, 2], '[Ar] 4s²', 1.00, 1115, 1757, 1.55, '+2', '#3DFF00', 2, 'Essential mineral cation in bone hydroxyapatite, limestone, cement, and intracellular signaling.'],
    [21, 'Sc', 'Scandium', 44.956, 'transition-metal', 3, 4, [2, 8, 9, 2], '[Ar] 3d¹ 4s²', 1.36, 1814, 3109, 2.985, '+3', '#E6E6E6', 3, 'First d-block transition metal; light silvery metal used in high-strength aerospace aluminum alloys.'],
    [22, 'Ti', 'Titanium', 47.867, 'transition-metal', 4, 4, [2, 8, 10, 2], '[Ar] 3d² 4s²', 1.54, 1941, 3560, 4.506, '+2, +3, +4', '#BFC2C7', 4, 'Corrosion-resistant, biocompatible transition metal with high strength-to-weight ratio; TiO₂ is the premier white pigment.'],
    [23, 'V', 'Vanadium', 50.942, 'transition-metal', 5, 4, [2, 8, 11, 2], '[Ar] 3d³ 4s²', 1.63, 2183, 3680, 6.11, '+2 to +5', '#A6A6AB', 5, 'Displays vivid colors across +2 to +5 oxidation states in aqueous solution; used in high-strength tool steels and redox flow batteries.'],
    [24, 'Cr', 'Chromium', 51.996, 'transition-metal', 6, 4, [2, 8, 13, 1], '[Ar] 3d⁵ 4s¹', 1.66, 2180, 2944, 7.19, '+2, +3, +6', '#8A99C7', 3, 'Half-filled 3d⁵ configuration; provides stainless steel passivation and colorful chromate/dichromate complexes.'],
    [25, 'Mn', 'Manganese', 54.938, 'transition-metal', 7, 4, [2, 8, 13, 2], '[Ar] 3d⁵ 4s²', 1.55, 1519, 2334, 7.21, '+2, +4, +7', '#9C7AC7', 4, 'Versatile redox metal spanning Mn²⁺ to permanganate MnO₄⁻; vital in steelmaking and photosynthetic water splitting.'],
    [26, 'Fe', 'Iron', 55.845, 'transition-metal', 8, 4, [2, 8, 14, 2], '[Ar] 3d⁶ 4s²', 1.83, 1811, 3134, 7.874, '+2, +3', '#E06633', 3, 'Ferromagnetic transition metal forming steel alloys, hemoglobin oxygen-binding centers, and Haber-Bosch catalysts.'],
    [27, 'Co', 'Cobalt', 58.933, 'transition-metal', 9, 4, [2, 8, 15, 2], '[Ar] 3d⁷ 4s²', 1.88, 1768, 3200, 8.90, '+2, +3', '#F090A0', 3, 'Ferromagnetic metal at the core of vitamin B₁₂, cobalt blue glass pigments, and Li-ion battery cathodes.'],
    [28, 'Ni', 'Nickel', 58.693, 'transition-metal', 10, 4, [2, 8, 16, 2], '[Ar] 3d⁸ 4s²', 1.91, 1728, 3186, 8.908, '+2', '#50D050', 2, 'Corrosion-resistant transition metal widely employed in hydrogenation catalysis, stainless steel, and superalloys.'],
    [29, 'Cu', 'Copper', 63.546, 'transition-metal', 11, 4, [2, 8, 18, 1], '[Ar] 3d¹⁰ 4s¹', 1.90, 1357.77, 2835, 8.96, '+1, +2', '#C88033', 2, 'Reddish metal with filled 3d¹⁰ subshell delivering exceptional electrical and thermal conductivity and classic blue Cu²⁺ salts.'],
    [30, 'Zn', 'Zinc', 65.38, 'transition-metal', 12, 4, [2, 8, 18, 2], '[Ar] 3d¹⁰ 4s²', 1.65, 692.68, 1180, 7.14, '+2', '#7D80B0', 2, 'Galvanizing sacrificial metal and essential enzymatic cofactor (e.g., carbonic anhydrase) locked in the +2 state.'],
    [31, 'Ga', 'Gallium', 69.723, 'post-transition', 13, 4, [2, 8, 18, 3], '[Ar] 3d¹⁰ 4s² 4p¹', 1.81, 302.9146, 2673, 5.91, '+3', '#C28F8F', 3, 'Melts in a warm human hand (29.76 °C) and forms GaN and GaAs semiconductors for LEDs and RF electronics.'],
    [32, 'Ge', 'Germanium', 72.630, 'metalloid', 14, 4, [2, 8, 18, 4], '[Ar] 3d¹⁰ 4s² 4p²', 2.01, 1211.4, 3106, 5.323, '+2, +4', '#668F8F', 4, 'Gray-white semiconductor metalloid used in early transistors, fiber optics, and infrared optical lenses.'],
    [33, 'As', 'Arsenic', 74.922, 'metalloid', 15, 4, [2, 8, 18, 5], '[Ar] 3d¹⁰ 4s² 4p³', 2.18, 1090, 887, 5.727, '-3, +3, +5', '#BD80E3', 3, 'Pnictogen metalloid that sublimes at atmospheric pressure; used in GaAs semiconductors and wood preservatives.'],
    [34, 'Se', 'Selenium', 78.971, 'reactive-nonmetal', 16, 4, [2, 8, 18, 6], '[Ar] 3d¹⁰ 4s² 4p⁴', 2.55, 494, 958, 4.81, '-2, +4, +6', '#FFA100', 2, 'Photoconductive chalcogen used in solar cells, glass decolorization, and trace antioxidant selenoproteins.'],
    [35, 'Br', 'Bromine', 79.904, 'reactive-nonmetal', 17, 4, [2, 8, 18, 7], '[Ar] 3d¹⁰ 4s² 4p⁵', 2.96, 265.8, 332.0, 3.1028, '-1, +1, +5', '#A62929', 1, 'Only nonmetallic element that is liquid at room temperature; fuming reddish-brown halogen used in organic synthesis.'],
    [36, 'Kr', 'Krypton', 83.798, 'noble-gas', 18, 4, [2, 8, 18, 8], '[Ar] 3d¹⁰ 4s² 4p⁶', 3.00, 115.78, 119.93, 0.003749, '0, +2', '#5CB8D1', 0, 'Heavy noble gas capable of forming KrF₂ under extreme fluorination; used in high-speed photography flashes and excimer lasers.'],
    [37, 'Rb', 'Rubidium', 85.468, 'alkali-metal', 1, 5, [2, 8, 18, 8, 1], '[Kr] 5s¹', 0.82, 312.45, 961, 1.532, '+1', '#702EB0', 1, 'Soft alkali metal used in precision atomic clocks and magneto-optical Bose-Einstein condensate traps.'],
    [38, 'Sr', 'Strontium', 87.62, 'alkaline-earth', 2, 5, [2, 8, 18, 8, 2], '[Kr] 5s²', 0.95, 1050, 1650, 2.64, '+2', '#00FF00', 2, 'Alkaline earth metal producing intense crimson flames in pyrotechnics and precision optical lattice clocks.'],
    [39, 'Y', 'Yttrium', 88.906, 'transition-metal', 3, 5, [2, 8, 18, 9, 2], '[Kr] 4d¹ 5s²', 1.22, 1799, 3203, 4.472, '+3', '#94FFFF', 3, 'Rare-earth transition metal key to YAG lasers, YBa₂Cu₃O₇ high-temperature superconductors, and LED phosphors.'],
    [40, 'Zr', 'Zirconium', 91.224, 'transition-metal', 4, 5, [2, 8, 18, 10, 2], '[Kr] 4d² 5s²', 1.33, 2128, 4650, 6.52, '+4', '#94E0E0', 4, 'Low neutron-absorption metal used for nuclear fuel cladding and cubic zirconia ceramic simulants.'],
    [41, 'Nb', 'Niobium', 92.906, 'transition-metal', 5, 5, [2, 8, 18, 12, 1], '[Kr] 4d⁴ 5s¹', 1.60, 2750, 5017, 8.57, '+5', '#73C2C9', 5, 'Refractory superconducting metal used in MRI superconducting magnets and particle accelerator RF cavities.'],
    [42, 'Mo', 'Molybdenum', 95.95, 'transition-metal', 6, 5, [2, 8, 18, 13, 1], '[Kr] 4d⁵ 5s¹', 2.16, 2896, 4912, 10.28, '+4, +6', '#54B5B5', 6, 'High-melting metal forming the catalytic core of nitrogenase enzymes that fix atmospheric N₂ into ammonia.'],
    [43, 'Tc', 'Technetium', 98.0, 'transition-metal', 7, 5, [2, 8, 18, 13, 2], '[Kr] 4d⁵ 5s²', 1.90, 2430, 4538, 11.0, '+4, +7', '#3B9E9E', 4, 'Lightest element with no stable isotopes; metastable ⁹⁹ᵐTc is the workhorse radiotracer of nuclear medical imaging.'],
    [44, 'Ru', 'Ruthenium', 101.07, 'transition-metal', 8, 5, [2, 8, 18, 15, 1], '[Kr] 4d⁷ 5s¹', 2.20, 2607, 4423, 12.45, '+3, +4, +8', '#248F8F', 3, 'Platinum-group metal powering Grubbs olefin metathesis catalysts and dye-sensitized solar complexes.'],
    [45, 'Rh', 'Rhodium', 102.91, 'transition-metal', 9, 5, [2, 8, 18, 16, 1], '[Kr] 4d⁸ 5s¹', 2.28, 2237, 3968, 12.41, '+3', '#0A7D8C', 3, 'Reflective, inert precious metal essential in automotive three-way catalytic converters for NOₓ reduction.'],
    [46, 'Pd', 'Palladium', 106.42, 'transition-metal', 10, 5, [2, 8, 18, 18], '[Kr] 4d¹⁰', 2.20, 1828.05, 3236, 12.023, '+2, +4', '#006985', 2, 'Absorbs up to 900 times its volume of hydrogen and catalyzes Nobel-winning Suzuki and Heck cross-couplings.'],
    [47, 'Ag', 'Silver', 107.87, 'transition-metal', 11, 5, [2, 8, 18, 18, 1], '[Kr] 4d¹⁰ 5s¹', 1.93, 1234.93, 2435, 10.49, '+1', '#C0C0C0', 1, 'Highest electrical and thermal conductivity of any element; prized in electronics, mirrors, and antimicrobial coatings.'],
    [48, 'Cd', 'Cadmium', 112.41, 'transition-metal', 12, 5, [2, 8, 18, 18, 2], '[Kr] 4d¹⁰ 5s²', 1.69, 594.22, 1040, 8.65, '+2', '#FFD98F', 2, 'Soft bluish metal used in CdTe thin-film photovoltaics and quantum dots; strictly regulated due to toxicity.'],
    [49, 'In', 'Indium', 114.82, 'post-transition', 13, 5, [2, 8, 18, 18, 3], '[Kr] 4d¹⁰ 5s² 5p¹', 1.78, 429.7485, 2345, 7.31, '+3', '#A67573', 3, 'Soft metal that emits a tin-like cry when bent; indium tin oxide (ITO) forms transparent touch-screen electrodes.'],
    [50, 'Sn', 'Tin', 118.71, 'post-transition', 14, 5, [2, 8, 18, 18, 4], '[Kr] 4d¹⁰ 5s² 5p²', 1.96, 505.08, 2875, 7.265, '+2, +4', '#668080', 4, 'Malleable metal alloying with copper to make bronze and used in lead-free electronic solders.'],
    [51, 'Sb', 'Antimony', 121.76, 'metalloid', 15, 5, [2, 8, 18, 18, 5], '[Kr] 4d¹⁰ 5s² 5p³', 2.05, 903.78, 1908, 6.697, '-3, +3, +5', '#9E63B5', 3, 'Lustrous pnictogen metalloid used in flame retardants, lead-acid battery grids, and semiconductor dopants.'],
    [52, 'Te', 'Tellurium', 127.60, 'metalloid', 16, 5, [2, 8, 18, 18, 6], '[Kr] 4d¹⁰ 5s² 5p⁴', 2.10, 722.66, 1261, 6.24, '-2, +4, +6', '#D47A00', 2, 'Rare chalcogen metalloid key to CdTe solar panels and bismuth telluride thermoelectric coolers.'],
    [53, 'I', 'Iodine', 126.90, 'reactive-nonmetal', 17, 5, [2, 8, 18, 18, 7], '[Kr] 4d¹⁰ 5s² 5p⁵', 2.66, 386.85, 457.4, 4.933, '-1, +1, +5, +7', '#940094', 1, 'Dark violet halogen that sublimes into purple vapor; essential for thyroid hormones and starch redox titrations.'],
    [54, 'Xe', 'Xenon', 131.29, 'noble-gas', 18, 5, [2, 8, 18, 18, 8], '[Kr] 4d¹⁰ 5s² 5p⁶', 2.60, 161.40, 165.051, 0.005894, '0, +2, +4, +6', '#429EB0', 0, 'First noble gas found to form stable compounds (XePtF₆, XeF₄); powers spacecraft Hall-effect ion thrusters.'],
    [55, 'Cs', 'Cesium', 132.91, 'alkali-metal', 1, 6, [2, 8, 18, 18, 8, 1], '[Xe] 6s¹', 0.79, 301.7, 944, 1.93, '+1', '#57178F', 1, 'Soft golden alkali metal defining the SI second via hyperfine transitions of ¹³³Cs.'],
    [56, 'Ba', 'Barium', 137.33, 'alkaline-earth', 2, 6, [2, 8, 18, 18, 8, 2], '[Xe] 6s²', 0.89, 1000, 2118, 3.51, '+2', '#00C900', 2, 'Heavy alkaline earth metal whose insoluble sulfate BaSO₄ serves as an X-ray GI contrast agent.'],
    [57, 'La', 'Lanthanum', 138.91, 'lanthanide', 4, 9, [2, 8, 18, 18, 9, 2], '[Xe] 5d¹ 6s²', 1.10, 1193, 3737, 6.162, '+3', '#70D4FF', 3, 'Prototype lanthanide metal used in high-refractive-index camera lenses and NiMH battery electrodes.'],
    [58, 'Ce', 'Cerium', 140.12, 'lanthanide', 5, 9, [2, 8, 18, 19, 9, 2], '[Xe] 4f¹ 5d¹ 6s²', 1.12, 1068, 3716, 6.77, '+3, +4', '#FFFFC7', 3, 'Most abundant rare-earth metal; Ce⁴⁺/Ce³⁺ oxygen buffering makes CeO₂ essential in catalytic converters.'],
    [59, 'Pr', 'Praseodymium', 140.91, 'lanthanide', 6, 9, [2, 8, 18, 21, 8, 2], '[Xe] 4f³ 6s²', 1.13, 1208, 3403, 6.77, '+3', '#D9FFC7', 3, 'Lanthanide imparting yellow-green color to welder’s didymium glass and strengthening magnesium aircraft alloys.'],
    [60, 'Nd', 'Neodymium', 144.24, 'lanthanide', 7, 9, [2, 8, 18, 22, 8, 2], '[Xe] 4f⁴ 6s²', 1.14, 1297, 3347, 7.01, '+3', '#C7FFC7', 3, 'Core of Nd₂Fe₁₄B permanent magnets, the strongest commercial magnets powering EV motors and wind turbines.'],
    [61, 'Pm', 'Promethium', 145.0, 'lanthanide', 8, 9, [2, 8, 18, 23, 8, 2], '[Xe] 4f⁵ 6s²', 1.13, 1315, 3273, 7.26, '+3', '#A3FFC7', 3, 'Only radioactive lanthanide; ¹⁴⁷Pm beta decay powers miniature nuclear betavoltaic batteries.'],
    [62, 'Sm', 'Samarium', 150.36, 'lanthanide', 9, 9, [2, 8, 18, 24, 8, 2], '[Xe] 4f⁶ 6s²', 1.17, 1345, 2173, 7.52, '+2, +3', '#8FFFC7', 3, 'Forms high-temperature SmCo₅ permanent magnets and SmI₂ one-electron reducing reagents in organic chemistry.'],
    [63, 'Eu', 'Europium', 151.96, 'lanthanide', 10, 9, [2, 8, 18, 25, 8, 2], '[Xe] 4f⁷ 6s²', 1.20, 1099, 1802, 5.264, '+2, +3', '#61FFC7', 3, 'Most reactive lanthanide; Eu³⁺ red and Eu²⁺ blue phosphors enable Euro banknote anti-counterfeiting and LEDs.'],
    [64, 'Gd', 'Gadolinium', 157.25, 'lanthanide', 11, 9, [2, 8, 18, 25, 9, 2], '[Xe] 4f⁷ 5d¹ 6s²', 1.20, 1585, 3273, 7.90, '+3', '#45FFC7', 3, 'Seven unpaired 4f electrons give high paramagnetism utilized in MRI contrast chelates and magnetic refrigeration.'],
    [65, 'Tb', 'Terbium', 158.93, 'lanthanide', 12, 9, [2, 8, 18, 27, 8, 2], '[Xe] 4f⁹ 6s²', 1.20, 1629, 3396, 8.23, '+3', '#30FFC7', 3, 'Produces bright green luminescence in trichromatic lighting phosphors and Terfenol-D magnetostrictive actuators.'],
    [66, 'Dy', 'Dysprosium', 162.50, 'lanthanide', 13, 9, [2, 8, 18, 28, 8, 2], '[Xe] 4f¹⁰ 6s²', 1.22, 1680, 2840, 8.54, '+3', '#1FFFC7', 3, 'Added to neodymium magnets to prevent demagnetization at high operating temperatures inside EV traction motors.'],
    [67, 'Ho', 'Holmium', 164.93, 'lanthanide', 14, 9, [2, 8, 18, 29, 8, 2], '[Xe] 4f¹¹ 6s²', 1.23, 1734, 2873, 8.79, '+3', '#00FF9C', 3, 'Possesses the highest magnetic moment of any naturally occurring element; used in medical surgical lasers.'],
    [68, 'Er', 'Erbium', 167.26, 'lanthanide', 15, 9, [2, 8, 18, 30, 8, 2], '[Xe] 4f¹² 6s²', 1.24, 1802, 3141, 9.066, '+3', '#00E675', 3, 'Er³⁺ ions amplify 1550 nm light signals directly inside transoceanic fiber-optic telecommunications cables.'],
    [69, 'Tm', 'Thulium', 168.93, 'lanthanide', 16, 9, [2, 8, 18, 31, 8, 2], '[Xe] 4f¹³ 6s²', 1.25, 1818, 2223, 9.32, '+3', '#00D452', 3, 'Rarest non-radioactive lanthanide; used in portable X-ray sources and 2-micron thulium fiber lasers.'],
    [70, 'Yb', 'Ytterbium', 173.05, 'lanthanide', 17, 9, [2, 8, 18, 32, 8, 2], '[Xe] 4f¹⁴ 6s²', 1.10, 1097, 1469, 6.90, '+2, +3', '#00BF38', 3, 'Closed 4f¹⁴ shell lanthanide deployed in ultra-stable optical lattice atomic clocks and high-power fiber lasers.'],
    [71, 'Lu', 'Lutetium', 174.97, 'lanthanide', 18, 9, [2, 8, 18, 32, 9, 2], '[Xe] 4f¹⁴ 5d¹ 6s²', 1.27, 1925, 3675, 9.841, '+3', '#00AB24', 3, 'Densest and hardest lanthanide; lutetium oxyorthosilicate crystals detect gamma rays in medical PET scanners.'],
    [72, 'Hf', 'Hafnium', 178.49, 'transition-metal', 4, 6, [2, 8, 18, 32, 10, 2], '[Xe] 4f¹⁴ 5d² 6s²', 1.30, 2506, 4876, 13.31, '+4', '#4DC2FF', 4, 'Chemically nearly identical to zirconium due to lanthanide contraction; HfO₂ is the high-κ gate dielectric in modern CPUs.'],
    [73, 'Ta', 'Tantalum', 180.95, 'transition-metal', 5, 6, [2, 8, 18, 32, 11, 2], '[Xe] 4f¹⁴ 5d³ 6s²', 1.50, 3290, 5731, 16.69, '+5', '#4DA6FF', 5, 'Acid-proof refractory metal immune to aqua regia below 150 °C; critical in miniature solid electrolytic capacitors.'],
    [74, 'W', 'Tungsten', 183.84, 'transition-metal', 6, 6, [2, 8, 18, 32, 12, 2], '[Xe] 4f¹⁴ 5d⁴ 6s²', 2.36, 3695, 6203, 19.25, '+4, +6', '#2194D6', 6, 'Highest melting point of all pure metals (3695 K); forms ultra-hard tungsten carbide cutting tools and filaments.'],
    [75, 'Re', 'Rhenium', 186.21, 'transition-metal', 7, 6, [2, 8, 18, 32, 13, 2], '[Xe] 4f¹⁴ 5d⁵ 6s²', 1.90, 3459, 5903, 21.02, '+4, +7', '#267DAB', 7, 'Rare, dense refractory metal strengthening single-crystal nickel superalloys in jet turbine blades.'],
    [76, 'Os', 'Osmium', 190.23, 'transition-metal', 8, 6, [2, 8, 18, 32, 14, 2], '[Xe] 4f¹⁴ 5d⁶ 6s²', 2.20, 3306, 5285, 22.59, '+4, +8', '#266696', 4, 'Densest naturally occurring element (22.59 g/cm³); OsO₄ performs stereospecific syn-dihydroxylation of alkenes.'],
    [77, 'Ir', 'Iridium', 192.22, 'transition-metal', 9, 6, [2, 8, 18, 32, 15, 2], '[Xe] 4f¹⁴ 5d⁷ 6s²', 2.20, 2719, 4403, 22.56, '+3, +4', '#175487', 4, 'Most corrosion-resistant metal known; enriched in the K-Pg asteroid impact clay layer and used in OLED phosphors.'],
    [78, 'Pt', 'Platinum', 195.08, 'transition-metal', 10, 6, [2, 8, 18, 32, 17, 1], '[Xe] 4f¹⁴ 5d⁹ 6s¹', 2.28, 2041.4, 4098, 21.45, '+2, +4', '#D0D0E0', 4, 'Noble catalytic metal central to hydrogen fuel cells, catalytic converters, and cisplatin chemotherapy.'],
    [79, 'Au', 'Gold', 196.97, 'transition-metal', 11, 6, [2, 8, 18, 32, 18, 1], '[Xe] 4f¹⁴ 5d¹⁰ 6s¹', 2.54, 1337.33, 3243, 19.30, '+1, +3', '#FFD123', 3, 'Relativistic 6s contraction gives gold its yellow color and exceptional nobility; inert to oxygen and most acids.'],
    [80, 'Hg', 'Mercury', 200.59, 'transition-metal', 12, 6, [2, 8, 18, 32, 18, 2], '[Xe] 4f¹⁴ 5d¹⁰ 6s²', 2.00, 234.321, 629.88, 13.534, '+1, +2', '#B8B8D0', 2, 'Only metal liquid at standard room temperature, again due to relativistic stabilization of its filled 6s² valence shell.'],
    [81, 'Tl', 'Thallium', 204.38, 'post-transition', 13, 6, [2, 8, 18, 32, 18, 3], '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p¹', 1.62, 577, 1746, 11.85, '+1, +3', '#A6544D', 1, 'Exhibits the inert-pair effect favoring the +1 oxidation state; used in specialized infrared optics and scintillators.'],
    [82, 'Pb', 'Lead', 207.2, 'post-transition', 14, 6, [2, 8, 18, 32, 18, 4], '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p²', 1.87, 600.61, 2022, 11.34, '+2, +4', '#575961', 2, 'Dense, malleable metal ending major actinide decay chains; used in radiation shielding and lead-acid storage batteries.'],
    [83, 'Bi', 'Bismuth', 208.98, 'post-transition', 15, 6, [2, 8, 18, 32, 18, 5], '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p³', 2.02, 544.7, 1837, 9.78, '+3, +5', '#9E4FB5', 3, 'Brittle, strongly diamagnetic heavy metal forming iridescent hopper crystals and non-toxic bismuth subsalicylate.'],
    [84, 'Po', 'Polonium', 209.0, 'post-transition', 16, 6, [2, 8, 18, 32, 18, 6], '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁴', 2.00, 527, 1235, 9.196, '+2, +4', '#AB5C00', 2, 'Intensely alpha-radioactive chalcogen discovered by Marie and Pierre Curie; used in anti-static industrial brushes.'],
    [85, 'At', 'Astatine', 210.0, 'metalloid', 17, 6, [2, 8, 18, 32, 18, 7], '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁵', 2.20, 575, 610, 8.91, '-1, +1', '#754F45', 1, 'Rarest naturally occurring element in Earth’s crust; ²¹¹At is researched for targeted alpha-particle radiotherapy.'],
    [86, 'Rn', 'Radon', 222.0, 'noble-gas', 18, 6, [2, 8, 18, 32, 18, 8], '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁶', 2.20, 202, 211.5, 0.00973, '0, +2', '#428296', 0, 'Dense radioactive noble gas produced naturally during radium decay inside uranium-bearing rocks and soils.'],
    [87, 'Fr', 'Francium', 223.0, 'alkali-metal', 1, 7, [2, 8, 18, 32, 18, 8, 1], '[Rn] 7s¹', 0.70, 300, 950, 2.48, '+1', '#420066', 1, 'Heaviest alkali metal with a half-life of only 22 minutes for ²²³Fr; relativistic effects heighten its 7s ionization energy.'],
    [88, 'Ra', 'Radium', 226.0, 'alkaline-earth', 2, 7, [2, 8, 18, 32, 18, 8, 2], '[Rn] 7s²', 0.90, 973, 2010, 5.5, '+2', '#007D00', 2, 'Luminescent radioactive alkaline earth metal isolated from pitchblende; ²²³Ra treats metastatic bone tumors.'],
    [89, 'Ac', 'Actinium', 227.0, 'actinide', 4, 10, [2, 8, 18, 32, 18, 9, 2], '[Rn] 6d¹ 7s²', 1.10, 1323, 3471, 10.0, '+3', '#70ABFA', 3, 'Prototype actinide metal glowing faint blue in the dark due to intense alpha-induced air ionization.'],
    [90, 'Th', 'Thorium', 232.04, 'actinide', 5, 10, [2, 8, 18, 32, 18, 10, 2], '[Rn] 6d² 7s²', 1.30, 2115, 5061, 11.72, '+4', '#00BAFF', 4, 'Weakly radioactive fertile actinide usable in thorium molten-salt breeder reactors and high-temperature gas mantles.'],
    [91, 'Pa', 'Protactinium', 231.04, 'actinide', 6, 10, [2, 8, 18, 32, 20, 9, 2], '[Rn] 5f² 6d¹ 7s²', 1.50, 1841, 4300, 15.37, '+5', '#00A1FF', 5, 'Scarce, dense, highly toxic actinide bridging thorium and uranium in the actinium natural decay series.'],
    [92, 'U', 'Uranium', 238.03, 'actinide', 7, 10, [2, 8, 18, 32, 21, 9, 2], '[Rn] 5f³ 6d¹ 7s²', 1.38, 1405.3, 4404, 19.1, '+4, +6', '#008FFF', 6, 'Primary nuclear fission fuel (²³⁵U) and heavy actinide forming the bright yellow linear uranyl ion UO₂²⁺.'],
    [93, 'Np', 'Neptunium', 237.0, 'actinide', 8, 10, [2, 8, 18, 32, 22, 9, 2], '[Rn] 5f⁴ 6d¹ 7s²', 1.36, 917, 4273, 20.45, '+3 to +7', '#0080FF', 5, 'First synthetic transuranium element; exhibits rich aqueous redox chemistry across +3 through +7 oxidation states.'],
    [94, 'Pu', 'Plutonium', 244.0, 'actinide', 9, 10, [2, 8, 18, 32, 24, 8, 2], '[Rn] 5f⁶ 7s²', 1.28, 912.5, 3501, 19.85, '+3 to +6', '#006BFF', 4, 'Complex metal with six solid allotropes; ²³⁸Pu radioisotope thermoelectric generators power deep-space probes.'],
    [95, 'Am', 'Americium', 243.0, 'actinide', 10, 10, [2, 8, 18, 32, 25, 8, 2], '[Rn] 5f⁷ 7s²', 1.30, 1449, 2880, 12.0, '+3', '#545CF2', 3, 'Man-made transuranic metal whose ²⁴¹Am isotope provides reliable ionization sources in household smoke detectors.'],
    [96, 'Cm', 'Curium', 247.0, 'actinide', 11, 10, [2, 8, 18, 32, 25, 9, 2], '[Rn] 5f⁷ 6d¹ 7s²', 1.30, 1613, 3383, 13.51, '+3', '#785CE3', 3, 'Alpha-emitting actinide used in Mars rover Alpha Particle X-Ray Spectrometers to analyze Martian rock composition.'],
    [97, 'Bk', 'Berkelium', 247.0, 'actinide', 12, 10, [2, 8, 18, 32, 27, 8, 2], '[Rn] 5f⁹ 7s²', 1.30, 1259, 2900, 14.78, '+3, +4', '#8A4FE3', 3, 'Synthesized at Berkeley in 1949; ²⁴⁹Bk targets enabled the discovery of superheavy element 117 (tennessine).'],
    [98, 'Cf', 'Californium', 251.0, 'actinide', 13, 10, [2, 8, 18, 32, 28, 8, 2], '[Rn] 5f¹⁰ 7s²', 1.30, 1173, 1743, 15.1, '+3', '#A136D4', 3, '²⁵²Cf undergoes spontaneous fission emitting intense neutron bursts used for reactor startup and mineral analysis.'],
    [99, 'Es', 'Einsteinium', 252.0, 'actinide', 14, 10, [2, 8, 18, 32, 29, 8, 2], '[Rn] 5f¹¹ 7s²', 1.30, 1133, 1269, 8.84, '+3', '#B31FD4', 3, 'Discovered in 1952 thermonuclear test debris; studied at nanogram scale for relativistic f-orbital bonding.'],
    [100, 'Fm', 'Fermium', 257.0, 'actinide', 15, 10, [2, 8, 18, 32, 30, 8, 2], '[Rn] 5f¹² 7s²', 1.30, 1800, null, 9.7, '+3', '#B31FBA', 3, 'Heaviest element reachable by neutron bombardment of lighter elements without heavy-ion particle accelerators.'],
    [101, 'Md', 'Mendelevium', 258.0, 'actinide', 16, 10, [2, 8, 18, 32, 31, 8, 2], '[Rn] 5f¹³ 7s²', 1.30, 1100, null, 10.3, '+2, +3', '#B30DA6', 3, 'Named after Dmitri Mendeleev; first element produced and chemically identified one atom at a time.'],
    [102, 'No', 'Nobelium', 259.0, 'actinide', 17, 10, [2, 8, 18, 32, 32, 8, 2], '[Rn] 5f¹⁴ 7s²', 1.30, 1100, null, 9.9, '+2, +3', '#BD0D87', 2, 'Unusually stable in the +2 oxidation state in solution because of its completely filled 5f¹⁴ subshell.'],
    [103, 'Lr', 'Lawrencium', 266.0, 'actinide', 18, 10, [2, 8, 18, 32, 32, 8, 3], '[Rn] 5f¹⁴ 7s² 7p¹', 1.30, 1900, null, 14.4, '+3', '#C70066', 3, 'Final actinide whose relativistic 7p₁/₂ ground state replaces the expected 6d electron configuration.'],
    [104, 'Rf', 'Rutherfordium', 267.0, 'transition-metal', 4, 7, [2, 8, 18, 32, 32, 10, 2], '[Rn] 5f¹⁴ 6d² 7s²', null, 2400, 5800, 17.0, '+4', '#CC0059', 4, 'First transactinide superheavy element; fast-flow aqueous experiments confirm +4 Group 4 behavior like Hf.'],
    [105, 'Db', 'Dubnium', 268.0, 'transition-metal', 5, 7, [2, 8, 18, 32, 32, 11, 2], '[Rn] 5f¹⁴ 6d³ 7s²', null, null, null, 21.6, '+5', '#D1004F', 5, 'Synthetic Group 5 transactinide produced in heavy-ion cyclotrons; exhibits pentavalent chloride volatility.'],
    [106, 'Sg', 'Seaborgium', 269.0, 'transition-metal', 6, 7, [2, 8, 18, 32, 32, 12, 2], '[Rn] 5f¹⁴ 6d⁴ 7s²', null, null, null, 23.0, '+6', '#D90045', 6, 'Group 6 superheavy element forming volatile hexacarbonyl Sg(CO)₆ analogous to tungsten and molybdenum.'],
    [107, 'Bh', 'Bohrium', 270.0, 'transition-metal', 7, 7, [2, 8, 18, 32, 32, 13, 2], '[Rn] 5f¹⁴ 6d⁵ 7s²', null, null, null, 26.0, '+7', '#E00038', 7, 'Named after Niels Bohr; gas-phase thermochromatography shows it forms volatile oxychloride BhO₃Cl like Re.'],
    [108, 'Hs', 'Hassium', 277.0, 'transition-metal', 8, 7, [2, 8, 18, 32, 32, 14, 2], '[Rn] 5f¹⁴ 6d⁶ 7s²', null, null, null, 27.0, '+8', '#E6002E', 4, 'Group 8 transactinide experimentally observed to form volatile tetroxide HsO₄ analogous to osmium.'],
    [109, 'Mt', 'Meitnerium', 278.0, 'transition-metal', 9, 7, [2, 8, 18, 32, 32, 15, 2], '[Rn] 5f¹⁴ 6d⁷ 7s²', null, null, null, 28.0, '+3', '#EB0026', 3, 'Named in honor of physicist Lise Meitner; short-lived synthetic Group 9 element studied by single-atom physics.'],
    [110, 'Ds', 'Darmstadtium', 281.0, 'transition-metal', 10, 7, [2, 8, 18, 32, 32, 16, 2], '[Rn] 5f¹⁴ 6d⁸ 7s²', null, null, null, 26.0, '+2, +4', '#ED1C24', 2, 'Synthetic Group 10 element named for GSI Darmstadt; relativistic 7s stabilization alters its valence shell.'],
    [111, 'Rg', 'Roentgenium', 282.0, 'transition-metal', 11, 7, [2, 8, 18, 32, 32, 17, 2], '[Rn] 5f¹⁴ 6d⁹ 7s²', null, null, null, 22.0, '+3', '#F03838', 3, 'Group 11 element named after Wilhelm Röntgen; predicted to exhibit noble metal properties stronger than gold.'],
    [112, 'Cn', 'Copernicium', 285.0, 'transition-metal', 12, 7, [2, 8, 18, 32, 32, 18, 2], '[Rn] 5f¹⁴ 6d¹⁰ 7s²', null, 283, 340, 14.0, '+2', '#F25252', 2, 'Group 12 superheavy element predicted to be extremely volatile—possibly a gas or low-boiling liquid at STP.'],
    [113, 'Nh', 'Nihonium', 286.0, 'post-transition', 13, 7, [2, 8, 18, 32, 32, 18, 3], '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p¹', null, 700, 1400, 16.0, '+1', '#F46C6C', 1, 'First element discovered in Asia (RIKEN, Japan); strong spin-orbit splitting favors the +1 oxidation state.'],
    [114, 'Fl', 'Flerovium', 289.0, 'post-transition', 14, 7, [2, 8, 18, 32, 32, 18, 4], '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p²', null, 200, 380, 11.4, '+2', '#F58585', 2, 'Relativistic closure of the 7p₁/₂ subshell makes flerovium behave almost like a volatile quasi-noble metal.'],
    [115, 'Mc', 'Moscovium', 290.0, 'post-transition', 15, 7, [2, 8, 18, 32, 32, 18, 5], '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p³', null, 670, 1400, 13.5, '+1, +3', '#F69D9D', 3, 'Heavy Group 15 element decaying rapidly through nihonium; predicted to prefer +1 and +3 oxidation states.'],
    [116, 'Lv', 'Livermorium', 293.0, 'post-transition', 16, 7, [2, 8, 18, 32, 32, 18, 6], '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁴', null, 709, 1085, 12.9, '+2', '#F7B4B4', 2, 'Group 16 superheavy chalcogen produced by bombarding curium targets with intense calcium-48 ion beams.'],
    [117, 'Ts', 'Tennessine', 294.0, 'metalloid', 17, 7, [2, 8, 18, 32, 32, 18, 7], '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁵', null, 723, 883, 7.2, '-1, +1, +3', '#F8CACA', 1, 'Second-heaviest known element; strong relativistic spin-orbit effects likely make it metalloid rather than halogen-like.'],
    [118, 'Og', 'Oganesson', 294.0, 'noble-gas', 18, 7, [2, 8, 18, 32, 32, 18, 8], '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁶', null, 325, 450, 7.2, '0, +2', '#F9DFDF', 0, 'Heaviest known element (Z = 118); relativistic shell smearing suggests it may be a solid semiconductor at STP rather than a gas.']
  ];

  const ELEMENTS = RAW_ELEMENTS.map(function (row) {
    return {
      number: row[0],
      symbol: row[1],
      name: row[2],
      mass: row[3],
      category: row[4],
      xpos: row[5],
      ypos: row[6],
      period: row[6] <= 7 ? row[6] : row[6] - 3,
      group: row[6] <= 7 ? row[5] : 3,
      shells: row[7],
      config: row[8],
      en: row[9],
      melt: row[10],
      boil: row[11],
      density: row[12],
      oxidation: row[13],
      cpk: row[14],
      valence: row[15],
      summary: row[16]
    };
  });

  const ELEMENT_BY_SYMBOL = Object.create(null);
  const ELEMENT_BY_NUMBER = Object.create(null);
  ELEMENTS.forEach(function (el) {
    ELEMENT_BY_SYMBOL[el.symbol] = el;
    ELEMENT_BY_NUMBER[el.number] = el;
  });

  function phaseAtTemperature(el, tempK) {
    if (el.melt === null && el.boil === null) return 'unknown';
    if (el.boil !== null && tempK >= el.boil) return 'gas';
    if (el.melt !== null && tempK >= el.melt) return 'liquid';
    if (el.melt !== null && tempK < el.melt) return 'solid';
    return 'unknown';
  }

  Valence.CATEGORIES = CATEGORIES;
  Valence.ELEMENTS = ELEMENTS;
  Valence.ELEMENT_BY_SYMBOL = ELEMENT_BY_SYMBOL;
  Valence.ELEMENT_BY_NUMBER = ELEMENT_BY_NUMBER;
  Valence.phaseAtTemperature = phaseAtTemperature;
})(window);

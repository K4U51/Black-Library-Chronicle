import { EraDefinition, PubEraDefinition } from '../types/timeline';

export const IMPERIAL_ERAS: EraDefinition[] = [
  {
    id: 'great-crusade',
    romanNumeral: 'I',
    title: 'Unification & The Great Crusade',
    subtitle: 'Reclaiming the Scattered Worlds of Humanity',
    imperialSpan: 'M30.000 — M31.004',
    minImperial: 30000,
    maxImperial: 31004,
    accentHex: '#854D0E',
    summary:
      'Emerging from the Age of Strife, the Emperor forged the Legiones Astartes and led the Great Crusade across the galaxy to reunite humanity before the Ullanor Triumph.',
    plateImage: './src/assets/images/era_great_crusade_1796191670699.jpg',
    plateCaption: 'Plate I · Armada assembling beneath the Imperial Astrolabe prior to Ullanor, c. M30.990.',
    keyMilestones: [
      { imperialYear: 30790, label: 'Unification & Palace Founding', dateLabel: 'M30.790' },
      { imperialYear: 30950, label: 'Primarch Expeditions', dateLabel: 'M30.950' },
      { imperialYear: 31000, label: 'Triumph at Ullanor', dateLabel: 'M31.000' },
    ],
  },
  {
    id: 'horus-heresy',
    romanNumeral: 'II',
    title: 'The Horus Heresy & Siege of Terra',
    subtitle: 'The Warmaster’s Rebellion and the Galactic Civil War',
    imperialSpan: 'M31.005 — M31.014',
    minImperial: 31005,
    maxImperial: 31015,
    accentHex: '#991B1B',
    summary:
      'From the atrocity of Isstvan III and the Drop Site Massacre to the fifty-five days of the Siege of Terra, half the Space Marine Legions turned against the Golden Throne.',
    plateImage: './src/assets/images/era_horus_heresy_1796191671549.jpg',
    plateCaption: 'Plate II · Breach of the Inner Ramparts during the Siege of Terra, M31.014.',
    keyMilestones: [
      { imperialYear: 31005, label: 'Isstvan III & Drop Site Massacre', dateLabel: 'M31.005' },
      { imperialYear: 31008, label: 'Imperium Secundus & Ruinstorm', dateLabel: 'M31.008' },
      { imperialYear: 31014, label: 'The Siege of Terra', dateLabel: 'M31.014' },
    ],
  },
  {
    id: 'scouring-interregnum',
    romanNumeral: 'III',
    title: 'The Scouring & Long Interregnum',
    subtitle: 'Codex Reforms, the Beast Arises & Age of Apostasy',
    imperialSpan: 'M31.015 — M40.999',
    minImperial: 31015,
    maxImperial: 40999,
    accentHex: '#1E3A8A',
    summary:
      'In the aftermath of the Heresy, the Legions were broken into Chapters, Terra weathered the devastating War of the Beast in M32, and the Imperium solidified across ten millennia.',
    plateImage: './src/assets/images/era_scouring_interregnum_1796191672146.jpg',
    plateCaption: 'Plate III · Fortress-Monastery of the Second Founding, c. M32.544.',
    keyMilestones: [
      { imperialYear: 31021, label: 'The Great Scouring', dateLabel: 'M31.021' },
      { imperialYear: 32544, label: 'The War of the Beast', dateLabel: 'M32.544' },
      { imperialYear: 36300, label: 'Reign of Blood & Ecclesiarchy', dateLabel: 'M36.300' },
    ],
  },
  {
    id: 'time-of-ending',
    romanNumeral: 'IV',
    title: 'The Time of Ending',
    subtitle: 'Inquisition Chronicles, Great Crusades & Fall of Cadia',
    imperialSpan: 'M41.000 — M41.999',
    minImperial: 41000,
    maxImperial: 41999,
    accentHex: '#7C2D12',
    summary:
      'The closing millennium of the Imperium’s relative stability: the Sabbat Worlds Crusade, the Gothic War, Armageddon, Inquisition shadow wars, and Abaddon’s Thirteenth Black Crusade.',
    plateImage: './src/assets/images/era_time_of_ending_1796191672774.jpg',
    plateCaption: 'Plate IV · Battlefleet assembly above the Cadian Gate prior to the Thirteenth Black Crusade, M41.999.',
    keyMilestones: [
      { imperialYear: 41240, label: 'Eisenhorn & Inquisition Annals', dateLabel: 'M41.240' },
      { imperialYear: 41755, label: 'Sabbat Worlds Crusade', dateLabel: 'M41.755' },
      { imperialYear: 41998, label: 'Third War for Armageddon', dateLabel: 'M41.998' },
      { imperialYear: 41999, label: 'Fall of Cadia & Cicatrix Maledictum', dateLabel: 'M41.999' },
    ],
  },
  {
    id: 'era-indomitus',
    romanNumeral: 'V',
    title: 'Era Indomitus & Imperium Nihilus',
    subtitle: 'The Return of the Primarchs and the Great Rift',
    imperialSpan: 'M42.000 — Present',
    minImperial: 42000,
    maxImperial: 42200,
    accentHex: '#14532D',
    summary:
      'Torn in two by the Great Rift, humanity launches the Indomitus Crusade under Roboute Guilliman while Lion El’Jonson awakens in Imperium Nihilus and ancient xenos empires stir.',
    plateImage: './src/assets/images/era_indomitus_1796191672679.jpg',
    plateCaption: 'Plate V · Torchbearer fleets of Fleet Primus crossing the Great Rift, M42.012.',
    keyMilestones: [
      { imperialYear: 42001, label: 'Indomitus Crusade Launched', dateLabel: 'M42.001' },
      { imperialYear: 42012, label: 'Plague Wars of Ultramar', dateLabel: 'M42.012' },
      { imperialYear: 42100, label: 'Arks of Omen & Lion Awakens', dateLabel: 'M42.100' },
    ],
  },
];

export const PUBLICATION_ERAS: PubEraDefinition[] = [
  {
    id: 'pub-early',
    romanNumeral: 'I',
    title: 'Early Boxtree & GW Books',
    yearSpan: '1990 — 1998',
    minYear: 1990,
    maxYear: 1998,
    accentHex: '#854D0E',
    summary:
      'Before Black Library existed, Ian Watson, William King, and early anthologies defined the baroque, surreal foundations of Warhammer 40,000 fiction.',
  },
  {
    id: 'pub-founding',
    romanNumeral: 'II',
    title: 'Founding of Black Library',
    yearSpan: '1999 — 2005',
    minYear: 1999,
    maxYear: 2005,
    accentHex: '#1E3A8A',
    summary:
      'Black Library’s formative years introduced Gaunt’s Ghosts, Eisenhorn, Space Wolf, Ultramarines, and Ciaphas Cain—creating the enduring pillars of 40k literature.',
  },
  {
    id: 'pub-heresy-rise',
    romanNumeral: 'III',
    title: 'The Horus Heresy & Audio Era',
    yearSpan: '2006 — 2013',
    minYear: 2006,
    maxYear: 2013,
    accentHex: '#991B1B',
    summary:
      'Horus Rising ignited a 54-volume epic alongside Black Library’s groundbreaking full-cast audio dramas and unabridged audiobooks.',
  },
  {
    id: 'pub-storm',
    romanNumeral: 'IV',
    title: 'War of the Beast & Gathering Storm',
    yearSpan: '2014 — 2019',
    minYear: 2014,
    maxYear: 2019,
    accentHex: '#7C2D12',
    summary:
      'Twelve-volume series experiments, Vaults of Terra, Primarch monographs, and the pivotal shift from M41 into Dark Imperium.',
  },
  {
    id: 'pub-indomitus',
    romanNumeral: 'V',
    title: 'Siege of Terra & Era Indomitus',
    yearSpan: '2020 — 2025',
    minYear: 2020,
    maxYear: 2025,
    accentHex: '#14532D',
    summary:
      'The monumental climax of the Siege of Terra alongside Dawn of Fire, acclaimed xenos classics, and simultaneous audiobook releases.',
  },
];

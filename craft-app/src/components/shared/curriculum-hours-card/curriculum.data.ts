import type {
  CompetenceProgress,
  CurriculumItem,
  CurriculumKindLabels,
  CurriculumVersion,
  FsrsSummary,
  Qualification,
} from '@/components/ui/curriculum-hours-card'

export type SampleCurriculum = {
  qualification: Qualification
  version: CurriculumVersion
  items: CurriculumItem[]
  progress: CompetenceProgress[]
  kindLabels: Partial<CurriculumKindLabels>
}

type Level = CompetenceProgress['level']

const fsrs = (
  cards: number,
  difficulty: number,
  stability: number,
  retrievability: number,
  reps: number,
  lapses: number,
): FsrsSummary => ({ cards, difficulty, stability, retrievability, reps, lapses })

/* ── Pflegefachfrau / Pflegefachmann: PflAPrV Anlage 2 ─────────────────────────────────────
   Area hours are the regulation's. The split of an area's hours over its competences and the
   whole learner state are sample values. */

const PFF_VERSION = 'pflaprv-2020'

type AreaSeed = {
  code: string
  title: string
  short: string
  hours: number
  /** [title, hours, done, level, fsrs, exam_relevant, key_focus] */
  fields: [string, number, number, Level, FsrsSummary | null, boolean, boolean][]
}

const PFF_AREAS: AreaSeed[] = [
  {
    code: 'I',
    title:
      'Pflegeprozesse und Pflegediagnostik verantwortlich planen, organisieren, gestalten, durchführen, steuern und evaluieren',
    short: 'Pflegeprozess',
    hours: 1000,
    fields: [
      [
        'Pflege von Menschen aller Altersstufen verantwortlich steuern',
        200,
        148,
        3,
        fsrs(64, 4.2, 41, 0.93, 352, 22),
        true,
        true,
      ],
      [
        'Pflegeprozesse bei gesundheitlichen Problemlagen – Fokus Gesundheitsförderung und Prävention',
        220,
        132,
        3,
        fsrs(71, 5.1, 33, 0.9, 441, 39),
        true,
        true,
      ],
      [
        'Pflege in hoch belasteten und kritischen Lebenssituationen',
        180,
        76,
        2,
        fsrs(52, 6.4, 19, 0.84, 364, 51),
        true,
        false,
      ],
      [
        'In lebensbedrohlichen sowie Krisen- und Katastrophensituationen zielgerichtet handeln',
        100,
        38,
        2,
        fsrs(38, 7.1, 12, 0.79, 304, 58),
        true,
        true,
      ],
      [
        'Menschen bei der Lebensgestaltung unterstützen und beraten',
        160,
        84,
        3,
        fsrs(44, 3.6, 52, 0.95, 198, 9),
        false,
        false,
      ],
      [
        'Entwicklung und Autonomie in der Lebensspanne fördern',
        140,
        42,
        2,
        fsrs(31, 4.8, 28, 0.88, 174, 14),
        false,
        false,
      ],
    ],
  },
  {
    code: 'II',
    title: 'Kommunikation und Beratung personen- und situationsorientiert gestalten',
    short: 'Kommunikation',
    hours: 280,
    fields: [
      [
        'Kommunikation und Interaktion gestalten, Information sichern',
        120,
        96,
        3,
        fsrs(40, 3.2, 58, 0.96, 172, 6),
        true,
        false,
      ],
      [
        'Information, Schulung und Beratung verantwortlich steuern',
        100,
        54,
        2,
        fsrs(34, 5.4, 24, 0.87, 221, 23),
        true,
        true,
      ],
      ['Ethisch reflektiert handeln', 60, 18, 1, fsrs(18, 6.8, 9, 0.74, 108, 21), false, false],
    ],
  },
  {
    code: 'III',
    title: 'Intra- und interprofessionelles Handeln verantwortlich gestalten',
    short: 'Teamarbeit',
    hours: 300,
    fields: [
      [
        'Verantwortung im qualifikationsheterogenen Pflegeteam',
        100,
        62,
        3,
        fsrs(36, 4.4, 37, 0.91, 187, 13),
        false,
        false,
      ],
      [
        'Ärztliche Anordnungen im Pflegekontext eigenständig durchführen',
        110,
        71,
        2,
        fsrs(58, 6.1, 21, 0.85, 412, 54),
        true,
        true,
      ],
      [
        'In interdisziplinären Teams mitwirken, Kontinuität an Schnittstellen sichern',
        90,
        27,
        2,
        fsrs(27, 5.2, 16, 0.82, 148, 15),
        true,
        false,
      ],
    ],
  },
  {
    code: 'IV',
    title:
      'Eigenes Handeln auf Grundlage von Gesetzen, Verordnungen und ethischen Leitlinien reflektieren und begründen',
    short: 'Recht',
    hours: 160,
    fields: [
      [
        'Qualität der pflegerischen Leistungen sicherstellen',
        80,
        34,
        2,
        fsrs(29, 5.9, 18, 0.83, 186, 24),
        true,
        true,
      ],
      [
        'Versorgungskontexte und Systemzusammenhänge berücksichtigen, ökonomisch und ökologisch handeln',
        80,
        12,
        1,
        fsrs(14, 7.4, 6, 0.71, 92, 22),
        false,
        false,
      ],
    ],
  },
  {
    code: 'V',
    title:
      'Eigenes Handeln auf Grundlage wissenschaftlicher Erkenntnisse und berufsethischer Werthaltungen reflektieren und begründen',
    short: 'Wissenschaft',
    hours: 160,
    fields: [
      [
        'Pflegehandeln an wissenschaftlichen Erkenntnissen ausrichten',
        90,
        22,
        1,
        fsrs(21, 6.6, 11, 0.78, 131, 24),
        true,
        false,
      ],
      [
        'Verantwortung für lebenslanges Lernen und berufliches Selbstverständnis übernehmen',
        70,
        0,
        null,
        null,
        false,
        false,
      ],
    ],
  },
]

function seedAreas(versionId: string, areas: AreaSeed[]) {
  const items: CurriculumItem[] = []
  const progress: CompetenceProgress[] = []
  areas.forEach((area, areaIndex) => {
    const areaId = `${versionId}-${area.code}`
    items.push({
      id: areaId,
      curriculum_version_id: versionId,
      parent_id: null,
      kind: 'area',
      code: area.code,
      title: area.title,
      short_title: area.short,
      hours: area.hours,
      position: areaIndex,
      exam_relevant: area.fields.some((field) => field[5]),
      key_focus: area.fields.some((field) => field[6]),
    })
    area.fields.forEach(([title, hours, done, level, state, examRelevant, keyFocus], index) => {
      const id = `${areaId}.${index + 1}`
      items.push({
        id,
        curriculum_version_id: versionId,
        parent_id: areaId,
        kind: 'field',
        code: `${area.code}.${index + 1}`,
        title,
        hours,
        position: index,
        exam_relevant: examRelevant,
        key_focus: keyFocus,
      })
      progress.push({ item_id: id, hours_done: done, level, fsrs: state })
    })
  })
  return { items, progress }
}

const pff = seedAreas(PFF_VERSION, PFF_AREAS)

const PFLEGEFACH: SampleCurriculum = {
  qualification: {
    id: 'pflegefachfrau-pflegefachmann',
    title: 'Pflegefachfrau / Pflegefachmann',
    legal_basis: '§ 1 PflBG',
  },
  version: {
    id: PFF_VERSION,
    qualification_id: 'pflegefachfrau-pflegefachmann',
    status: 'published',
    valid_from: '2020-01-01',
    valid_until: null,
    regulation_title: 'PflAPrV Anlage 2, Kompetenzen für die staatliche Prüfung (§ 9)',
    regulation_url: 'https://www.gesetze-im-internet.de/pflaprv/anlage_2.html',
  },
  items: [
    ...pff.items,
    {
      id: `${PFF_VERSION}-frei`,
      curriculum_version_id: PFF_VERSION,
      parent_id: null,
      kind: 'area',
      code: null,
      title: 'Stunden zur freien Verteilung',
      short_title: 'Frei',
      hours: 200,
      position: PFF_AREAS.length,
      exam_relevant: false,
      key_focus: false,
    },
  ],
  progress: [
    ...pff.progress,
    { item_id: `${PFF_VERSION}-frei`, hours_done: 60, level: null, fsrs: null },
  ],
  kindLabels: {
    area: { one: 'Kompetenzbereich', many: 'Kompetenzbereiche' },
    field: { one: 'Kompetenzschwerpunkt', many: 'Kompetenzschwerpunkte' },
  },
}

/* ── Three-level example: Jahrgang → Lernbereich → Lernfeld ────────────────────────────────
   Placeholder names and hours, only to show the year / area / field case. Not a regulation. */

const PFH_VERSION = 'pfh-beispiel'

function seedYears(): Pick<SampleCurriculum, 'items' | 'progress'> {
  const items: CurriculumItem[] = []
  const progress: CompetenceProgress[] = []
  // per year: Lernbereiche, each a list of Lernfeld hours
  const years = [
    [
      [80, 60, 40],
      [70, 50],
      [60, 40, 40, 30],
    ],
    [
      [90, 70],
      [60, 60, 40],
    ],
  ]
  years.forEach((areas, yearIndex) => {
    const yearId = `${PFH_VERSION}-j${yearIndex + 1}`
    items.push({
      id: yearId,
      curriculum_version_id: PFH_VERSION,
      parent_id: null,
      kind: 'year',
      code: `J${yearIndex + 1}`,
      title: `Jahrgang ${yearIndex + 1}`,
      short_title: 'Jahrgang',
      hours: null,
      position: yearIndex,
      exam_relevant: false,
      key_focus: false,
    })
    areas.forEach((fields, areaIndex) => {
      const areaCode = `LB ${yearIndex + 1}.${areaIndex + 1}`
      const areaId = `${yearId}-lb${areaIndex + 1}`
      items.push({
        id: areaId,
        curriculum_version_id: PFH_VERSION,
        parent_id: yearId,
        kind: 'area',
        code: areaCode,
        title: 'Lernbereich (Platzhalter)',
        short_title: '',
        hours: null,
        position: areaIndex,
        exam_relevant: areaIndex === 0,
        key_focus: false,
      })
      fields.forEach((hours, fieldIndex) => {
        const id = `${areaId}-lf${fieldIndex + 1}`
        // a steady spread of made-up learner values, further along in year 1
        const seed = (yearIndex * 7 + areaIndex * 3 + fieldIndex * 5) % 10
        const share = yearIndex === 0 ? 0.45 + seed * 0.05 : 0.05 + seed * 0.03
        const cards = 16 + seed * 3
        items.push({
          id,
          curriculum_version_id: PFH_VERSION,
          parent_id: areaId,
          kind: 'field',
          code: `LF ${yearIndex + 1}.${areaIndex + 1}.${fieldIndex + 1}`,
          title: 'Lernfeld (Platzhalter)',
          hours,
          position: fieldIndex,
          exam_relevant: areaIndex === 0,
          key_focus: fieldIndex === 0,
        })
        progress.push({
          item_id: id,
          hours_done: Math.round(hours * share),
          level: (yearIndex === 0 ? 2 + (seed % 2) : 1) as Level,
          fsrs: fsrs(
            cards,
            3.5 + seed * 0.4,
            10 + seed * 5,
            0.75 + seed * 0.02,
            cards * 5,
            seed + 4,
          ),
        })
      })
    })
  })
  return { items, progress }
}

const PFLEGEFACHHILFE: SampleCurriculum = {
  qualification: { id: 'pflegefachhelfer', title: 'Pflegefachhelfer/in (Beispielstruktur)' },
  version: {
    id: PFH_VERSION,
    qualification_id: 'pflegefachhelfer',
    status: 'draft',
    valid_from: '2026-09-01',
    valid_until: null,
    regulation_title: 'Beispiel: Jahrgang → Lernbereich → Lernfeld',
    regulation_url: null,
  },
  ...seedYears(),
  kindLabels: {
    area: { one: 'Lernbereich', many: 'Lernbereiche' },
    field: { one: 'Lernfeld', many: 'Lernfelder' },
  },
}

export const SAMPLE_CURRICULA = {
  'Pflegefach (PflAPrV)': PFLEGEFACH,
  'Jahrgang → LB → LF': PFLEGEFACHHILFE,
} satisfies Record<string, SampleCurriculum>

export type SampleCurriculumName = keyof typeof SAMPLE_CURRICULA
export const SAMPLE_CURRICULUM_NAMES = Object.keys(SAMPLE_CURRICULA) as SampleCurriculumName[]

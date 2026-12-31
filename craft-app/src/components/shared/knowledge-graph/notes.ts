import { BookOpen, FlaskConical, Newspaper, Target, TriangleAlert } from 'lucide-react'

import type { KnowledgeGraphNote } from '@/components/ui/knowledge-graph'

export const KIND_ICONS = {
  Incidents: TriangleAlert,
  Guides: BookOpen,
  Stories: Newspaper,
  Projects: FlaskConical,
  Objectives: Target,
}

export type NoteKind = keyof typeof KIND_ICONS

export const KIND_NAMES = Object.keys(KIND_ICONS) as NoteKind[]

// a made-up mission team's notes: incidents, runbooks, projects and objectives that link up
export const NOTES: KnowledgeGraphNote[] = [
  {
    id: 'drill',
    title: 'Relay Outage Drill',
    kind: 'Incidents',
    tag: 'graph.notes',
    properties: [
      { label: 'Date', value: '2026-01-26' },
      { label: 'Type', value: 'Incident report' },
    ],
    heading: 'Drill: relay network outage',
    summary: 'A rehearsal where the relay network drops to half capacity during a thruster test.',
    bullets: [
      'Check that offline fallbacks still load',
      'Make sure crews can reach the key procedures',
      'Time how long it takes to rebuild context once links are back',
    ],
    links: ['library', 'cross-mission', 'thermal', 'propulsion', 'ion-drive', 'playbooks'],
  },
  {
    id: 'library',
    title: 'Incident Library Index',
    kind: 'Guides',
    properties: [{ label: 'Type', value: 'Index' }],
    summary: 'Every incident write-up in one place, grouped by system and severity.',
    links: ['ion-drive', 'thermal', 'propulsion', 'runbook'],
  },
  {
    id: 'cross-mission',
    title: 'Cross-Mission Story: From Incident to Policy',
    kind: 'Stories',
    properties: [
      { label: 'Date', value: '2026-02-04' },
      { label: 'Type', value: 'Essay' },
    ],
    summary: 'How three small incidents on separate missions turned into one fleet-wide rule.',
    links: ['thermal', 'risk', 'control'],
  },
  {
    id: 'thermal',
    title: 'Thermal Shield Investigation Report',
    kind: 'Incidents',
    tag: 'graph.reports',
    properties: [
      { label: 'Date', value: '2026-01-19' },
      { label: 'Type', value: 'Incident report' },
      { label: 'Severity', value: 'High' },
    ],
    heading: 'Shield temperature spike during burn',
    summary: 'Sensors read a 40° jump on the aft panels for nine seconds before the burn was cut.',
    bullets: [
      'Root cause: a stuck coolant valve',
      'Fix: valve swap and a new pre-burn check',
      'Follow-up review in March',
    ],
    links: ['ion-drive', 'propulsion', 'control', 'risk', 'runbook'],
  },
  {
    id: 'propulsion',
    title: 'Next-Gen Propulsion System',
    kind: 'Objectives',
    properties: [
      { label: 'Owner', value: 'Propulsion team' },
      { label: 'Quarter', value: 'Q2' },
    ],
    summary: 'Get the new thruster through qualification with no open high-severity findings.',
    links: ['ion-drive', 'control'],
  },
  {
    id: 'ion-drive',
    title: 'Ion Drive Development',
    kind: 'Projects',
    tag: 'graph.projects',
    properties: [
      { label: 'Status', value: 'Active' },
      { label: 'Budget', value: '82' },
    ],
    heading: 'Project summary',
    summary: 'Building and testing the low-thrust drive for the long-range probe.',
    bullets: ['Bench test complete', 'Vacuum chamber run booked', 'Flight unit due in autumn'],
    links: ['playbooks', 'runbook'],
  },
  {
    id: 'playbooks',
    title: 'Standard Incident Playbooks',
    kind: 'Guides',
    properties: [{ label: 'Type', value: 'Guide' }],
    summary: 'One playbook per failure mode, written so a new crew member can follow it alone.',
    links: ['runbook'],
  },
  {
    id: 'control',
    title: 'Mission Control Knowledge Graph',
    kind: 'Projects',
    tag: 'graph.platform',
    properties: [
      { label: 'Status', value: 'Active' },
      { label: 'Budget', value: '45' },
    ],
    heading: 'What it is',
    summary: 'The shared map of notes, people and systems that the control room works from.',
    bullets: [
      'Links every report to the systems it touches',
      'Shows who owns what',
      'Feeds the morning briefing',
    ],
    links: ['risk', 'runbook', 'briefing', 'telemetry', 'comms', 'ground'],
  },
  {
    id: 'risk',
    title: 'Automated Graph-Based Risk Detection',
    kind: 'Projects',
    properties: [
      { label: 'Owner', value: 'Platform team' },
      { label: 'Priority', value: 'Critical' },
    ],
    summary: 'Flags notes that link to two or more open high-severity incidents.',
    links: ['runbook', 'telemetry'],
  },
  {
    id: 'runbook',
    title: 'Mission Control Graph Runbook',
    kind: 'Guides',
    tag: 'graph.runbooks',
    properties: [
      { label: 'Date', value: '2026-01-26' },
      { label: 'Type', value: 'Runbook' },
    ],
    heading: 'Daily checks',
    summary: 'Step-by-step checks the duty lead runs at the start of each shift.',
    bullets: [
      'Start at an incident note',
      'Expand two links to find nearby work',
      'Log anything that looks orphaned',
    ],
    links: ['briefing'],
  },
  {
    id: 'briefing',
    title: 'Morning Briefing Template',
    kind: 'Guides',
    properties: [{ label: 'Type', value: 'Template' }],
    summary: 'Five headings, read aloud at 08:00: weather, burns, incidents, people, asks.',
    links: ['comms'],
  },
  {
    id: 'telemetry',
    title: 'Telemetry Gap Postmortem',
    kind: 'Incidents',
    properties: [
      { label: 'Date', value: '2026-02-11' },
      { label: 'Type', value: 'Postmortem' },
    ],
    summary: 'Forty minutes of missing telemetry traced to a full disk on a ground relay.',
    links: ['ground', 'comms'],
  },
  {
    id: 'comms',
    title: 'Deep Space Comms Plan',
    kind: 'Objectives',
    properties: [{ label: 'Quarter', value: 'Q3' }],
    summary: 'Two independent paths home for every message, at all times.',
    links: ['ground'],
  },
  {
    id: 'ground',
    title: 'Ground Station Upgrade',
    kind: 'Projects',
    properties: [{ label: 'Status', value: 'Planned' }],
    summary: 'New dishes and bigger buffers at the two southern stations.',
    links: [],
  },
]

import {
  BookOpen,
  FileText,
  Folder,
  Gamepad2,
  GraduationCap,
  Image,
  Layers,
  User,
  Users,
} from 'lucide-react'

import type { CommandSearchScope } from '@/components/ui/command-palette'

export const SEARCH_SCOPES: readonly CommandSearchScope[] = [
  {
    id: 'content',
    label: 'Content',
    placeholder: 'Search your content',
    groups: [
      {
        label: 'Courses',
        items: [
          { id: 'c1', label: 'Wound care', detail: '8 lessons', icon: BookOpen },
          { id: 'c2', label: 'Heart and circulation', detail: '12 lessons', icon: BookOpen },
          { id: 'c3', label: 'Talking with patients', detail: '6 lessons', icon: BookOpen },
        ],
      },
      {
        label: 'Lessons',
        items: [
          { id: 'l1', label: 'Change a dressing', detail: 'Wound care', icon: Layers },
          { id: 'l2', label: 'Measure blood pressure', detail: 'Heart', icon: Layers },
          { id: 'l3', label: 'Give bad news well', detail: 'Talking', icon: Layers },
        ],
      },
      {
        label: 'Games',
        items: [
          { id: 'g1', label: 'Night shift', detail: '10 minutes', icon: Gamepad2 },
          { id: 'g2', label: 'Find the pulse', detail: '4 minutes', icon: Gamepad2 },
        ],
      },
    ],
  },
  {
    id: 'people',
    label: 'People',
    placeholder: 'Search people',
    groups: [
      {
        label: 'Teachers',
        items: [
          { id: 'p1', label: 'Mara Lindt', detail: 'Wound care', icon: GraduationCap },
          { id: 'p2', label: 'Jonas Obi', detail: 'Anatomy', icon: GraduationCap },
        ],
      },
      {
        label: 'Students',
        items: [
          { id: 'p3', label: 'Ada Novak', detail: 'Class 2B', icon: User },
          { id: 'p4', label: 'Emre Falk', detail: 'Class 2B', icon: User },
          { id: 'p5', label: 'Lin Baker', detail: 'Class 1A', icon: User },
        ],
      },
    ],
  },
]

export const ADD_OPTIONS = [
  { label: 'Course', detail: 'Topics and lessons', icon: BookOpen },
  { label: 'Classroom', detail: 'A group of students', icon: Users },
  { label: 'Game', detail: 'Built from nodes', icon: Gamepad2 },
  { label: 'Student', detail: 'Invite by email', icon: User },
] as const

export const CLOUD_FILES = [
  { label: 'Anatomy', detail: '14 files', icon: Folder },
  { label: 'Hygiene plan.pdf', detail: '2.1 MB', icon: FileText },
  { label: 'Heart diagram.png', detail: '640 KB', icon: Image },
] as const

export const QUESTIONS = [
  'Explain the four heart valves',
  'Make a quiz about hygiene',
  'What is on for today?',
] as const

export const COURSES = [
  { title: 'Wound care', done: 72 },
  { title: 'Heart and circulation', done: 38 },
  { title: 'Talking with patients', done: 90 },
  { title: 'Hygiene basics', done: 15 },
] as const

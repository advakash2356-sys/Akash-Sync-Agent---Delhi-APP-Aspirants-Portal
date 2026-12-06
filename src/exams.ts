import { EXAM, UPSC_ADDENDUM } from './content'

export type ExamCard = { id: string; name: string; line: string; status: 'active' | 'soon'; src?: { label: string; url: string } }
/**
 * One exam is live. The others are placeholders with generic wording only.
 * Never add exam facts (dates, posts, syllabus) here unless the exam is officially notified and the card carries a source link.
 */
export const EXAMS: ExamCard[] = [
  { id: 'delhi-app', name: 'Delhi APP', status: 'active', line: `Combined Recruitment Test, ${EXAM.facts[0].k}`, src: { label: 'UPSC Addendum Notice', url: UPSC_ADDENDUM } },
  { id: 'next-law-exam', name: 'Next law exam', status: 'soon', line: 'Coming soon. We add an exam only after an official notification is published.' },
  { id: 'more-exams', name: 'More exams', status: 'soon', line: 'Coming soon.' },
]

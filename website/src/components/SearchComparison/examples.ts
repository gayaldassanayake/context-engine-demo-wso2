import type { Example } from './index';

const SEARCH_SUBTITLE = 'Vector search over 965 Drive chunks, keeps the 6 most similar';
const ENGINE_SUBTITLE =
  'get_context returns statements the engine extracted when the documents arrived: subject → relation → object, each with its source document';

export const finalPresentations: Example = {
  eyebrow: 'Example 1 · An answer spread over many look-alike documents',
  question: '“What engagements have their final presentation on December 21, 2026?”',
  summary:
    'Document search keeps six passages, three of them statements of work with other dates. The engine returns a "scheduled on 2026-12-21" statement for each of the six engagements.',
  search: {
    subtitle: SEARCH_SUBTITLE,
    hits: [
      { right: false, title: 'Statement of work: Foxtail Metalworks supply chain review', note: 'final presentation Dec 23' },
      { right: true, title: 'Statement of work: Burdock Garden Centres roles and grades review', note: 'Dec 21' },
      { right: true, title: 'Statement of work: Lantern Home Stores scheduling review', note: 'Dec 21' },
      { right: false, title: 'Statement of work: Pennyroyal Marine quality programme', note: 'final presentation Jan 4, 2027' },
      { right: false, title: 'Statement of work: Millrace Clothing Co. rota review', note: 'final presentation Jan 5, 2027' },
      { right: true, title: 'Interim findings: Moorhen Solar new markets plan', note: 'Dec 21' },
    ],
    found: 'Found: Burdock Garden Centres, Lantern Home Stores, Moorhen Solar',
    missed: 'Missed: Jasper Hardware, Mainsail Inns, Vetch Builders',
  },
  why: [
    '20 statements of work share one template, so “statement of work … final presentation … December” matches them all about equally.',
    'An embedding captures what a passage is about, not the exact day: Dec 21 is barely closer than Dec 23 or Jan 4.',
    '25 documents mention December 21, 2026, and 12 of them belong to the answer. Six slots can’t hold them, and nothing in the results says that some are missing.',
    'Final presentation dates are only in the Drive documents, so no other system can fill the gap.',
  ],
  engine: {
    subtitle: ENGINE_SUBTITLE,
    statements: [
      { subject: 'final presentation: burdock garden centres roles and grades review', relation: 'scheduled on', object: '2026-12-21', source: 'Statement of work' },
      { subject: 'final presentation: jasper hardware supply chain review', relation: 'scheduled on', object: '2026-12-21', source: 'Statement of work' },
      { subject: 'final presentation: lantern home stores scheduling review', relation: 'scheduled on', object: '2026-12-21', source: 'Statement of work' },
      { subject: 'final presentation: mainsail inns procurement review', relation: 'scheduled on', object: '2026-12-21', source: 'Statement of work' },
      { subject: 'final presentation: moorhen solar new markets plan', relation: 'scheduled on', object: '2026-12-21', source: 'Statement of work' },
      { subject: 'final presentation: vetch builders new markets plan', relation: 'scheduled on', object: '2026-12-21', source: 'Statement of work' },
    ],
    answer: 'Answer: all six engagements',
  },
};

export const reviewer: Example = {
  eyebrow: 'Example 2 · A person mentioned once, and someone else with the same first name',
  question: '“What interim findings reports did Xavier Vance review?”',
  summary:
    'Document search’s top six passages are mostly Capstan Grocers documents by Xavier Pham and Quill Removals meeting notes. The engine returns "reviewed by Xavier Vance" statements for both reports.',
  search: {
    subtitle: SEARCH_SUBTITLE,
    hits: [
      { right: false, title: 'Interim findings review: Capstan Grocers scheduling review', note: 'meeting notes by Xavier Pham' },
      { right: true, title: 'Interim findings: Quill Removals procurement review', note: 'Reviewed by Xavier Vance' },
      { right: false, title: 'Interim findings review: Quill Removals procurement review', note: 'meeting notes, not a report' },
      { right: false, title: 'Steering call 1: Quill Removals procurement review', note: 'meeting notes' },
      { right: false, title: 'Interim findings: Capstan Grocers scheduling review', note: 'prepared by Xavier Pham' },
      { right: false, title: 'Interim findings: Vetch Builders new markets plan', note: 'reviewed by Kamal Zeller' },
    ],
    found: 'Found: Quill Removals only',
    missed: 'Missed: Foxtail Metalworks supply chain review',
  },
  why: [
    '“Reviewed by Xavier Vance” is one line at the top of each report. The rest of that passage is about the client, so the name adds little to its vector.',
    'Xavier Pham, a different person, prepared the Capstan Grocers report and wrote its meeting notes. To an embedding, “Xavier” is “Xavier”.',
    'The Foxtail Metalworks report, which Xavier Vance reviewed, doesn’t make the top 6 (it isn’t in the top 8 either).',
    'Whether it shows up depends on how the search is worded, so the result changes with the wording.',
  ],
  engine: {
    subtitle: ENGINE_SUBTITLE,
    statements: [
      { subject: 'interim findings', relation: 'reviewed by', object: 'Xavier Vance', source: 'Interim findings report' },
      { subject: 'interim findings', relation: 'reports on', object: 'Foxtail Metalworks: supply chain review', source: 'Interim findings report' },
      { subject: 'interim findings', relation: 'prepared by', object: 'Rosalind Zeller', source: 'Interim findings report' },
      { subject: 'interim findings: quill removals procurement review', relation: 'reviewed by', object: 'Xavier Vance', source: 'Interim findings report' },
      { subject: 'interim findings: quill removals procurement review', relation: 'prepared by', object: 'Cormac Park', source: 'Interim findings report' },
      { subject: 'Xavier Vance', relation: 'oversees', object: 'Foxtail Metalworks: supply chain review', source: 'Statement of work' },
    ],
    answer: 'Answer: Foxtail Metalworks and Quill Removals',
  },
};

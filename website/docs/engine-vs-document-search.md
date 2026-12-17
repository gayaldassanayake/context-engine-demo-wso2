---
title: The Engine vs Document Search
---

import {Flow, Statement} from '@site/src/components/Diagram';
import SearchComparison from '@site/src/components/SearchComparison';

# The Engine vs Document Search

Plain document search returns the few passages that read most like the question. That works when one passage holds the answer, but it can miss answers that are spread over many documents, or that depend on one small detail, such as a date or a name, in a passage that is mostly about something else. The two examples below show both, and the engine answers each correctly.

## Two ways to read the same documents

**Plain document search** cuts documents into chunks and keeps the few closest to the question:

<Flow
  label="Plain document search"
  tone="neutral"
  steps={[{title: 'Documents'}, {title: 'Chunk index'}, {title: 'Top few chunks'}]}
  edges={['chunked and embedded', 'closest to the question']}
/>

**The Context Engine** turns documents into statements when they arrive, and an agent explores those statements to answer the question:

<Flow
  label="The Context Engine"
  steps={[{title: 'Documents'}, {title: 'Context graph'}, {title: 'Statements with their evidence'}]}
  edges={['statements extracted', 'an agent explores the graph']}
/>

Document search ranks passages by how close they are in meaning to the question and keeps the top few. If the answer needs more passages than that, or the right one ranks lower, it is left out, and nothing in the results says so.

The engine has already turned each document into statements, such as this one:

<Statement subject="final presentation" relation="scheduled on" object="2026-12-21" />

The agent searches by meaning over the graph's statements and entities as well as passages, follows relationships, and reads the evidence behind each statement until it has enough, so a question about a date or a person reaches the statements that hold it, not just the passages that read most like the question. See [how a question is answered](./context-engine.md#how-a-question-is-answered).

## An answer spread over many look-alike documents

> What engagements have their final presentation on December 21, 2026?

The answer is six engagements: Burdock Garden Centres, Jasper Hardware, Lantern Home Stores, Mainsail Inns, Moorhen Solar, and Vetch Builders. Each date is in the engagement's statement of work.

<SearchComparison example="finalPresentations" />

- **What document search gets wrong.** Every statement of work is written from the same template, so they all look alike to the search. The Foxtail, Pennyroyal, and Millrace statements of work, with final presentations on other days, rank alongside the right ones and take half the slots.
- **How the engine gets it right.** Each statement of work gave the engine a statement linking that engagement's final presentation to its date. The agent reaches all six through the date, each backed by its statement of work.

## A person mentioned once, and someone else with the same first name

> What interim findings reports did Xavier Vance review?

The answer is two reports: Foxtail Metalworks supply chain review (prepared by Rosalind Zeller) and Quill Removals procurement review (prepared by Cormac Park).

<SearchComparison example="reviewer" />

- **What document search gets wrong.** "Reviewed by Xavier Vance" is one line at the top of each report, and the rest of the passage is about the client. Xavier Pham, a different person, prepared the Capstan Grocers report and wrote its meeting notes, and those passages outrank the Foxtail report. Whether Foxtail makes the cut depends on how the search is worded.
- **How the engine gets it right.** Xavier Vance and Xavier Pham are separate entities in the graph. The engine returns a *reviewed by Xavier Vance* statement for each report, with who prepared each one.

## Beyond these two questions

Getting the right list once is only part of it:

- **Consistent answers.** Every turn and every agent reads from the same graph and the same statements, so answers rest on the same evidence instead of whatever each run happens to find.
- **No repeated discovery work.** Documents are turned into statements once, when they arrive. Nobody has to re-read and re-interpret the same files for each new question.
- **A record of what each answer rested on.** Every statement links to its source document, so you can see which documents an answer came from.

Ask these on the [demo site]({{demo_site_url}}), or [connect your own agent](./connect/index.md).

import React, {type ReactNode} from 'react';
import clsx from 'clsx';

import styles from './styles.module.css';

type Mark = 'right' | 'wrong';

function Tick({mark}: {mark: Mark}): ReactNode {
  return (
    <span className={clsx(styles.tick, styles[mark])}>
      <span aria-hidden="true">{mark === 'right' ? '✓' : '✕'}</span>
      <span className="visually-hidden">{mark === 'right' ? 'correct:' : 'wrong:'}</span>
    </span>
  );
}

function Asks({who, question}: {who: string; question: string}): ReactNode {
  return (
    <div className={styles.asks}>
      <span className={styles.who}>{who}</span>
      <span className={styles.questionText}>“{question}”</span>
    </div>
  );
}

function Caption({lead, children}: {lead: string; children?: ReactNode}): ReactNode {
  return (
    <figcaption className={styles.caption}>
      <span className={styles.captionLead}>{lead}</span> {children}
    </figcaption>
  );
}

type PipeStep = {title: string; edge?: string; strong?: boolean};

function describe(steps: PipeStep[]): string {
  return steps
    .map((step, i) => {
      const edge = steps[i - 1]?.edge;
      return i === 0 ? step.title : `then${edge ? ` (${edge})` : ''} ${step.title}`;
    })
    .join(', ');
}

function Pipe({label, steps}: {label: string; steps: PipeStep[]}): ReactNode {
  return (
    <>
      <p className="visually-hidden">{`${label}: ${describe(steps)}.`}</p>
      <ol className={styles.pipe} aria-hidden="true">
      {steps.map((step, i) => (
        <React.Fragment key={step.title}>
          <li className={clsx(styles.pipeNode, step.strong && styles.pipeStrong)}>{step.title}</li>
          {i < steps.length - 1 && (
            <li className={styles.pipeEdge} aria-hidden="true">
              {step.edge && <span className={styles.pipeLabel}>{step.edge}</span>}
              <span className={styles.pipeArrow} />
            </li>
          )}
        </React.Fragment>
      ))}
      </ol>
    </>
  );
}

export function RagBaseline(): ReactNode {
  return (
    <figure className={styles.figure}>
      <div className={styles.eyebrow}>Ahead of time</div>
      <Pipe
        label="Ahead of time"
        steps={[
          {title: 'Documents', edge: 'chunk'},
          {title: 'Chunks', edge: 'embed'},
          {title: 'Vector index'},
        ]}
      />
      <div className={clsx(styles.eyebrow, styles.gap)}>At query time</div>
      <Pipe
        label="At query time"
        steps={[
          {title: 'Question', edge: 'embed, search the index'},
          {title: 'Relevant chunks'},
          {title: 'Question + chunks'},
          {title: 'Model'},
          {title: 'Answer', strong: true},
        ]}
      />
      <div className={clsx(styles.trio, styles.gap)}>
        <div className={styles.card}>
          <div className={styles.meta}>Question</div>
          <div className={styles.quote}>“What is the laptop allowance for a new joinee?”</div>
        </div>
        <div className={styles.card}>
          <div className={styles.meta}>Retrieved · Equipment policy v3 · §2</div>
          <div className={styles.quote}>“New employees may expense one laptop up to USD 1,500.”</div>
        </div>
        <div className={clsx(styles.card, styles.rightCard)}>
          <div className={styles.meta}>
            <Tick mark="right" /> Answer
          </div>
          <div className={styles.quote}>“Up to USD 1,500 for one laptop.”</div>
        </div>
      </div>
      <Caption lead="For a bounded question whose answer sits inside the retrieved text, this is enough." />
    </figure>
  );
}

export function ChunkCannotTell(): ReactNode {
  return (
    <figure className={styles.figure}>
      <Asks who="A contractor asks:" question="Can I claim home-office equipment?" />
      <div className={styles.gapRow}>
        <div className={styles.card}>
          <div className={styles.meta}>Equipment policy v3 · §4 · Google Drive</div>
          <div className={styles.quote}>“Staff may claim home-office equipment up to USD 800 per year.”</div>
          <div className={clsx(styles.verdict, styles.right)}>
            <Tick mark="right" /> Semantically relevant. Correctly retrieved.
          </div>
        </div>
        <div className={styles.unknown}>
          <span className={styles.unknownLine} aria-hidden="true" />
          <span className={styles.unknownMark} aria-hidden="true">
            ?
          </span>
          <span className={styles.unknownLine} aria-hidden="true" />
          <span className="visually-hidden">no link found</span>
        </div>
        <div className={clsx(styles.card, styles.personCard)}>
          <div className={styles.meta}>This person</div>
          <div className={styles.personGlyph} aria-hidden="true" />
        </div>
      </div>
      <div className={styles.well}>
        <div className={styles.wellTitle}>Does it apply to this person?</div>
        The chunk doesn’t say that the allowance may apply only to employees, or whether this person is one.
      </div>
      <Caption lead="Retrieval works as expected.">The missing piece is often a relationship, not another paragraph.</Caption>
    </figure>
  );
}

export function ToolsNoRelationships(): ReactNode {
  return (
    <figure className={styles.figure}>
      <div className={styles.tools}>
        <span className={styles.meta}>Tools</span>
        {['get_person', 'search_documents', 'get_approval', 'submit_claim'].map((t) => (
          <code key={t} className={styles.tool}>
            {t}
          </code>
        ))}
      </div>
      <Asks who="A contractor asks:" question="Can I claim home-office equipment?" />
      <div className={styles.gapRow}>
        <div className={styles.card}>
          <code className={styles.call}>get_person("PER-3391")</code>
          <div className={styles.result}>
            <Tick mark="right" /> → the person · HR system
          </div>
        </div>
        <div className={styles.unknown}>
          <span className={styles.unknownLine} aria-hidden="true" />
          <span className={styles.unknownMark} aria-hidden="true">
            ?
          </span>
          <span className={styles.unknownLine} aria-hidden="true" />
          <span className="visually-hidden">no link found</span>
        </div>
        <div className={styles.card}>
          <code className={styles.call}>search_documents("home-office equipment")</code>
          <div className={styles.result}>
            <Tick mark="right" /> → Equipment policy v3 · §4 · Google Drive
          </div>
        </div>
      </div>
      <div className={clsx(styles.well, styles.missWell)}>
        <div className={styles.wellTitle}>Both calls succeeded.</div>
        <span className={styles.wrong}>
          <Tick mark="wrong" /> But neither found the engagement record that decides which policy applies.
        </span>
      </div>
      <Caption lead="The tools work as intended.">The missing piece is what connects the results.</Caption>
    </figure>
  );
}

type Link = {id: string; kind: string; source: string; note?: ReactNode};

const chains: Record<'contractor' | 'acme', {question: string; who: string; links: Link[]}> = {
  contractor: {
    who: 'A contractor asks:',
    question: 'Can I claim home-office equipment?',
    links: [
      {id: 'PER-3391', kind: 'Person', source: 'HR system'},
      {id: 'ENG-2208', kind: 'Engagement', source: 'HR system'},
      {id: 'contractor, agency-supplied', kind: 'Contract type', source: 'HR system'},
      {
        id: 'Contractor engagement policy · §7',
        kind: 'Governing policy',
        source: 'Google Drive',
        note: (
          <>
            effective from <span className={styles.nowrap}>2026-03-01</span>
          </>
        ),
      },
    ],
  },
  acme: {
    who: 'Sales asks:',
    question: 'Can we offer Acme a 15% renewal discount?',
    links: [
      {id: 'ACC-4471', kind: 'Account · Acme Ltd', source: 'Salesforce'},
      {id: 'OPP-5512', kind: 'Renewal opportunity', source: 'Salesforce'},
      {id: 'MSA-2019', kind: 'Governing agreement', source: 'Google Drive'},
      {id: 'AMEND-2021', kind: 'Changed the discount terms', source: 'Google Drive'},
      {id: 'Discount Policy v5', kind: 'Above 10% requires regional finance approval', source: 'Google Drive'},
      {id: 'APR-88', kind: 'Approval · Pending', source: 'Salesforce'},
    ],
  },
};

export function ContextChain({example = 'contractor'}: {example?: 'contractor' | 'acme'}): ReactNode {
  const {who, question, links} = chains[example];
  const across = example === 'contractor';
  return (
    <figure className={styles.figure}>
      <Asks who={who} question={question} />
      <ol className={clsx(styles.chain, across ? styles.across : styles.compact)}>
        {links.map((link) =>
          across ? (
            <li key={link.id} className={styles.link}>
              <span className={styles.linkMeta}>
                {link.kind} · {link.source}
              </span>
              <span className={styles.linkId}>{link.id}</span>
              {link.note && <span className={styles.linkNote}>{link.note}</span>}
            </li>
          ) : (
            <li key={link.id} className={styles.link}>
              <span className={styles.linkId}>{link.id}</span>
              <span className={styles.linkKind}>{link.kind}</span>
              <span className={styles.linkMeta}>{link.source}</span>
            </li>
          ),
        )}
      </ol>
      {example === 'contractor' ? (
        <>
          <div className={styles.eyebrow}>No single source holds the answer</div>
          <div className={clsx(styles.pair, styles.tight)}>
            <div className={clsx(styles.card, styles.rightCard)}>
              <div className={styles.meta}>
                <Tick mark="right" /> Contractor engagement policy · §7
              </div>
              <div className={styles.quote}>“Equipment entitlements do not extend to non-employees.”</div>
            </div>
            <div className={clsx(styles.card, styles.wrongCard)}>
              <div className={styles.meta}>
                <Tick mark="wrong" /> What the retrieval tool returned
              </div>
              <div className={styles.quote}>Equipment policy v3 · §4</div>
              <div className={clsx(styles.verdict, styles.wrong)}>Not the governing policy for this person.</div>
            </div>
          </div>
          <Caption lead="Records, documents, and the relationships between them, assembled for one question.">
            That is context.
          </Caption>
        </>
      ) : (
        <>
          <div className={clsx(styles.card, styles.rightCard)}>
            <div className={styles.quote}>
              <Tick mark="right" /> The discount cannot yet be offered: approval is pending.
            </div>
          </div>
          <Caption lead="The question named one of these six.">Nothing says when you’ve found the rest.</Caption>
        </>
      )}
    </figure>
  );
}

type RunRow = {step: string; a: ReactNode; b: string; mark?: boolean};

const runRows: RunRow[] = [
  {
    step: 'Entity resolution',
    a: (
      <>
        Recognises the CRM account <span className={styles.nowrap}>ACC-4471</span> and the company named in the
        agreement as the same entity
      </>
    ),
    b: 'Searches by account name',
  },
  {
    step: 'References',
    a: 'Finds the agreement, then the amendment',
    b: 'Finds the agreement, misses the amendment',
    mark: true,
  },
  {step: 'Current state', a: 'Checks approval status', b: 'Assumes approval is not required', mark: true},
];

export function TwoRuns(): ReactNode {
  return (
    <figure className={styles.figure}>
      <Asks who="Same question, two runs:" question="Can we offer Acme a 15% renewal discount?" />
      <div className={styles.runs} role="table" aria-label="Run A and Run B compared">
        <div className={styles.runHead} role="row">
          <span className={styles.runCorner} role="columnheader" />
          <span className={styles.runName} role="columnheader">
            Run A
          </span>
          <span className={styles.runName} role="columnheader">
            Run B
          </span>
        </div>
        {runRows.map((row) => (
          <div key={row.step} className={styles.runRow} role="row">
            <span className={styles.runStep} role="rowheader">
              {row.step}
            </span>
            <span className={styles.runCell} role="cell">
              {row.mark && <Tick mark="right" />} {row.a}
            </span>
            <span className={styles.runCell} role="cell">
              {row.mark && <Tick mark="wrong" />} {row.b}
            </span>
          </div>
        ))}
        <div className={clsx(styles.runRow, styles.outcome)} role="row">
          <span className={styles.runStep} role="rowheader">
            Outcome
          </span>
          <span className={clsx(styles.runCell, styles.rightCard)} role="cell">
            <Tick mark="right" /> Do not offer: approval <span className={styles.nowrap}>APR-88</span> is pending
          </span>
          <span className={clsx(styles.runCell, styles.wrongCard)} role="cell">
            <Tick mark="wrong" /> Offer the discount
          </span>
        </div>
      </div>
      <Caption lead="Same question. Same tools. Same permissions. Different answer.">
        Run A did the work correctly, then discarded it.
      </Caption>
    </figure>
  );
}

type Piece = {system: string; piece: string; via: string};

const pieces: Piece[] = [
  {system: 'CRM', piece: 'A record', via: 'get_account'},
  {system: 'HR system', piece: 'A record', via: 'get_person'},
  {system: 'Document store', piece: 'A relevant passage', via: 'search_documents'},
  {system: 'ERP', piece: 'A record', via: 'get_invoice'},
];

export function ContextGap(): ReactNode {
  return (
    <figure className={styles.figure}>
      <div className={styles.eyebrow}>What the agent can fetch</div>
      <ol className={styles.gapBand}>
        {pieces.map((p, i) => (
          <React.Fragment key={p.system}>
            <li className={styles.gapSystem}>
              <span className={styles.meta}>{p.system}</span>
              <span className={styles.gapPiece}>
                <Tick mark="right" /> {p.piece}
              </span>
              <span className={styles.gapVia}>
                via <code>{p.via}</code>
              </span>
            </li>
            {i < pieces.length - 1 && (
              <li className={styles.gapLink} aria-hidden="true">
                <span className={styles.unknownLine} />
                <span className={styles.unknownMark}>?</span>
                <span className={styles.unknownLine} />
              </li>
            )}
          </React.Fragment>
        ))}
      </ol>
      <div className={styles.gapMissing}>
        <span className={styles.unknownMark} aria-hidden="true">
          ?
        </span>
        <span>
          <strong>What it can’t fetch:</strong> the links between them. Who a passage applies to, which agreement
          governs a deal, what changed since.
        </span>
      </div>
    </figure>
  );
}

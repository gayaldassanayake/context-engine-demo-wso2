---
title: The Context Problem
---

import {ContextGap, RagBaseline, ChunkCannotTell, ToolsNoRelationships, ContextChain, TwoRuns} from '@site/src/components/ProblemFigures';

# The Context Problem

An AI agent can have access to data via tools and still give the wrong answer. The problem isn't the model's reasoning but the context it reasons over: a paragraph without the facts that decide whether it applies, or records without the connections between them.

Each tool returns one piece: a passage from a document search, a record from a lookup. The context an agent needs spans several systems, nothing returns the links between the pieces, and those gaps cost the business.

<ContextGap />

## Agents reach enterprise data through tools

To be useful at work, an agent has to answer from the organisation's own data: the CRM, the HR system, the ERP, application databases, document stores, and operational services. Each holds records and documents in its own shape, with its own identifiers, and changes at its own pace.

An agent reaches that data through **tools**: functions it can call to look something up or act, such as fetching a person's record, querying the CRM, or searching documents. Each **tool call** returns a result, and the model decides what to do next. Agents don't follow a fixed pipeline, and that is where their value comes from: they work autonomously, so they can handle questions nobody planned for.

## Retrieval tools answer bounded questions

For documents, the tool is usually a retrieval tool built on **RAG** (retrieval-augmented generation). Ahead of time, documents are cut into short passages called **chunks**. Each chunk is turned into an **embedding**, a list of numbers that captures its meaning, and stored in a vector index where passages with similar meaning sit close together. When the agent calls the tool with a question, the question is embedded the same way, the closest chunks are returned, and the model answers from them.

<RagBaseline />

Ask about the laptop allowance for a new joinee, and the retrieval tool returns the right paragraph with the answer in it.

## A chunk can't say whether it applies

Now a contractor asks whether they can claim home-office equipment. The retrieval tool finds the equipment policy, and the passage is exactly on topic. But whether it covers this person depends on facts held somewhere else: who they are, and on what terms they work here.

<ChunkCannotTell />

## More tools reach the data, not the relationships

So the agent calls another tool to look up the person. Both calls succeed. It now has the person and a policy, but not the record that links them: the engagement that says this person is an agency-supplied contractor.

<ToolsNoRelationships />

## Context is a chain across systems

The answer sits at the end of a chain. The person's record leads to their engagement, the engagement records the contract type, and the contract type points to the policy that governs it. Three of those links are in the HR system; the last is a document on Google Drive.

<ContextChain example="contractor" />

Business questions work the same way. To decide whether Acme can get a 15% renewal discount, an agent has to go from the account to the renewal opportunity, to the agreement that governs it, to the amendment that changed the discount terms, to the discount policy, and finally to the approval record in the CRM. The question names only Acme.

<ContextChain example="acme" />

## Assembling it at run time is unreliable

An agent left to find that chain by itself, one tool call at a time, won't always find all of it. Ask the Acme question twice, with the same tools and the same permissions, and you can get two different answers.

<TwoRuns />

In Run A, the agent recognises that the Acme account in the CRM and the company named in the agreement are the same, follows the agreement to its amendment, and checks the approval. In Run B, it searches by name, misses the amendment, and offers a discount that isn't approved yet. And even when a run gets it right, nothing keeps that work: the next question, or the next agent, starts again from scratch.

## The cost

Models reason well over what they are given, but that may be missing, wrong, or ungoverned.

Detailed prompts, fine-grained tools, and skills (packaged instructions for a task) help because they write the missing context in by hand: which record to check first, which policy applies to whom. But that costs autonomy and assumes the questions are known up front, which is rarely true in natural language. The same knowledge is written again for each agent and kept up to date by hand as the systems change. Left to work it out at run time instead, agents can break down at scale:

- **Missed.** Not every tool gets called, and not every relationship is found.
- **Inconsistent.** Context differs across turns and across agents.
- **Repeated.** The same discovery work, again and again, at run time or in hand-written prompts.
- **Unrecorded.** Little record of what an agent relied on when it acted.
- **Rebuilt.** Each team rewires data access and access control.

**Agent failures are increasingly context failures, not model failures.**

What agents need instead is a governed, maintained context layer over the organisation's systems, and that is what [the Context Engine](./context-engine.md) provides.

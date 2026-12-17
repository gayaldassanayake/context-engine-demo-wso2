---
slug: /
title: Choreo Context Engine
sidebar_label: Overview
---

import StartHere from '@site/src/components/StartHere';
import OverviewHero from '@site/src/components/OverviewHero';

# Choreo Context Engine

<OverviewHero />

The Choreo Context Engine is the context layer for your AI agents.

With tools to access individual data sources, an agent can call the right tools and still answer wrong, because the facts it needs sit in several systems with nothing explicitly linking them.

The engine reads records and documents from your systems and connects them into one context graph that the whole organisation shares. Each statement in the graph keeps the passage or row, source, and record it came from, so you can trace every part of an answer. Agents ask the engine questions over MCP and applications use the REST API.

<StartHere
  items={[
    {
      title: 'The context problem',
      text: 'Why an agent with tools for every data source can still answer wrong.',
      to: '/context-problem',
    },
    {
      title: 'How the engine works',
      text: 'The context graph, the evidence behind each statement, and how a question gets answered.',
      to: '/context-engine',
    },
    {
      title: 'See it on sample data',
      text: 'The engine running on data from HHM Consulting, a fictional firm.',
      to: '/scenario',
    },
  ]}
/>

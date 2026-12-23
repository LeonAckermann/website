---
title: "Verifiable Information Flow for Multi Agent LLM Systems"
date: 2026-12-21
draft: false
description: ""
tags:
  - multi-agent
  - benchmarks
  - formal-verification
---

*Leon Ackermann and George Kaissis, [Human-Centred Transformative AI Lab (HTAIL)](https://hpi.de/en/kaissis/), Hasso-Plattner Institute.*


## 1. Introduction

Multi-agent LLM systems have been successfully used to proof millenium price problems and other difficult open-ended research questions. However despite the advances of Multi Agent LLM system, the fundamental challenge of optimal collaboration between the agents remains. Optimality refers to Task Sucess, Cost or Speed with all three of them being entangled. Depending on the task to solve, multiple agents can either work on the task collectively or decompose the task to work on it interpendently. In this post, we focus on the collective setting. There are mainly three approaches to solve a task collectively, (i) reasoning independently and voting when all agents possess identical information, (ii) by debate between agents to allow revision of initial respones and (iii) pooling evidence in the case of distributed information. We focus on case (iii) since in many real world tasks, agents need to work towards one common goal constrained by local information. HiddenBench is a benchmark that provides 80 situations to test cooperative reasoning with distributed information for multi-agent LLM systems. 

We utilize HiddenBench (Section 2.1) to trace and validate information flow through a multi agent LLM network with Plumb. By tracing information, Plumb formally proves that enough information arrives at each agent to solve the task successfully. We use an analogy of Partial information decomposition to define whether a fact is needed, replacable or redundant by two independent methods. Together, the fact labels and information flow allows us to seperate information requirements for task succession from individual and collective model behavior. We test Claude Opus 5.5 at max effort, GPT 6.3 Astra at medium effort, Gemini 4 Neon at xhigh effort, GPT 6.2 Sol at max effort and Muse Ember 1.1 at max effort on 13 of the 80 tasks. 

Our results show that frontier models have closed the gap to the single agent ceiling with all information. Moreover, the results also show that Muse is the only model that suffers from dismissing the information of other agents in the multi-agent settings. Lastly, the study shows a way forward to benchmark multi agent LLM system for collective reasoning. With the frontier models nearly saturating tasks with partial information, more difficult benchmarks are needed with multi hop reasoning and formally determined fact labels. Plumb shows that information flow is not bottleneck anymore for single hop benchmarks such as HiddenBench. Moreover, HiddenBench is restricted to one Multi agent architecture namely the shared-black board architectures. This architecture allows maximal information exchange, yet in many real world tasks this architecture introduces communication overhead and results in higher costs or reduced speed. 
Therefore, our main takeaway is the following: a formally verified multi-hop reasoning benchmark for multi agent LLM systems with the hidden profile paradigm together with Plumbs information flow checker could allow for multi agent LLM architecture optimization.

## 2. Methods

### 2.1 Data

#### HiddenBench

HiddenBench adapts the classic **hidden profile** paradigm from social psychology<span class="cite">[^stasser1985]<span class="cite-tip">Garold Stasser and William Titus. *Pooling of Unshared Information in Group Decision Making: Biased Information Sampling during Discussion.* Journal of Personality and Social Psychology 48(6), 1467–1478, 1985. [doi:10.1037/0022-3514.48.6.1467](https://doi.org/10.1037/0022-3514.48.6.1467)</span></span> to groups of large language model (LLM) agents.<span class="cite">[^li2026hiddenbench]<span class="cite-tip">Yuxuan Li, Aoi Naito and Hirokazu Shirado. *Systematic Failures in Collective Reasoning under Distributed Information in Multi-Agent LLMs.* ICML 2026. [arXiv:2505.11556](https://arxiv.org/abs/2505.11556)</span></span> Each task presents at least three candidate options. Every agent receives a common briefing of shared facts pointing towards a wrong option, plus a private ("hidden") fact held by no other agent (in six of the original tasks, agents hold several). After 15 rounds of free-form discussion, each agent casts an individual vote. As a single-agent control, one oracle agent receives all shared and hidden facts simultaneously. <a href="#appendix-a-a-hiddenbench-task-and-how-tasks-were-constructed" data-no-popover="true">Appendix A</a> walks through a hand-authored example.

Task 3, one of three hand-authored tasks in the paper, asks a group to evacuate a village to West City, East Town or North Hill, with East Town correct. Shared facts favour West City (hotels with food and medicine) and North Hill (a school with beds), while noting that East Town may lack volunteers. Two hidden facts undermine West City and two eliminate North Hill (<a href="#table-a1" data-no-popover="true">Table A1</a>).


<div id="table-a1"></div>

| Person | Hidden fact | Solo vote with only this fact | Solo vote with all facts |
| ---: | :--- | :--- | :--- |
| 1 | The river is just below the bridge to West City | North Hill, 20 of 20 | East Town, 20 of 20 |
| 2 | The dam upstream is about to release water | North Hill, 20 of 20 | East Town, 20 of 20 |
| 3 | The walking trails to North Hill are closed | West City, 15 of 20 | East Town, 20 of 20 |
| 4 | A mudslide covers the driveway to North Hill | West City, 19 of 20 | East Town, 20 of 20 |

*Table A1: Modal solo vote of Muse Ember 1.1 (max reasoning effort) across 20 samples per condition on task 3. With single hidden facts, 1 of 80 votes is correct. With all facts, 80 of 80 are correct.*

Persons 1 and 2 rule out West City and choose North Hill. Persons 3 and 4 do the reverse. Only pooling both halves reveals East Town as the sole viable destination. Across Muse Ember 1.1's five four-agent discussions on task 3, 0 of 20 votes are right before talking, 12 of 20 after talking and 20 of 20 with all facts (three groups unanimous right, two unanimous wrong).

Of the original paper's 65 tasks, three were hand-authored, five adapted from human studies and 57 generated by GPT-4.1. For generated tasks, GPT-4.1 ran 10 isolated sessions per condition and kept candidates scoring at least 80% with all facts and at most 20% on average with single facts (57 of 200 passed). Standard prompts do not inform agents that peers hold distinct private facts, although roughly 15 task narratives state so implicitly.

#### Partial Fact Decomposition

Analogous to Partical Information Decomposition, we applied to methods to determine whether a fact is needed, replacable or redundant which we call Partial Fact Decomposition. The first method evaluates whether a hidden fact or a set of hidden facts (in comabination with the shared facts) is needed to find the correct answer for a single Muse Ember agent. The votes of the single Muse Ember agent then are used to derive the average Shapley value for needed (0.47), replacable (0.22) and redundant (0.2) facts. To make our evaluation model agnostic, we also translate each fact and which option the fact eliminates into formal logic with Lean4 which allows a formal proof over which facts are needed, replacable or redundent. Both methods agree with a Pearson correlation of their shapley values of 0.5.


### 2.2 Information Flow Verification

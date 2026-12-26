# Podium evidence audit

Checked 26 December 2026. The [Cognizant announcement](https://www.cognizant.com/us/en/ai-lab/blog/ai-lab-rewind-2026) calls this the first contest in a planned series. There is no 2025 podium for the Open Agentic Web Challenge. The closest 2025 comparison below is a different event and one of its three themes. Its results cannot establish a lead in this challenge.

## 2025 Descope purposeful-agent theme

The [organizer's results](https://www.descope.com/blog/post/global-mcp-hackathon-winners) explicitly label these first, second and third. No numeric scores are published in that recap. The four columns below are our low-confidence reconstructions under the [Cognizant criteria](https://cognizant-agenticweb.devpost.com/rules), assuming conformance solely for comparison. None of the historical entries has been checked against the current specification. We inspected the organizer descriptions and linked videos' descriptions, and did not run the builds.

| Published place | Project | Technology | Design | Impact | Idea | Estimated mean |
|---|---|---:|---:|---:|---:|---:|
| 1 | FutureCommit | 7.5 | 8 | 8 | 7.5 | 7.75 |
| 2 | Travel AI Planner | 7.5 | 8 | 7 | 6.5 | 7.25 |
| 3 | Guardian of Mental Wellbeing | 7.5 | 7.5 | 7 | 7 | 7.25 |
| — | LotBridge | 8.5 | 8.25 | 7.25 | 7.75 | 7.94 |

FutureCommit's repository analysis and updates across several services make its workflow credible. The organizer describes a focused developer problem. Its implementation quality, actual outcomes and current-spec interoperability are unknown. LotBridge exposes reviewable constraints and local checks, but has weaker evidence of real use.

Travel AI Planner has a clear itinerary-to-calendar handoff. Its described scope is understandable and its distinctiveness is hard to establish from a summary. Guardian links scheduling and reminders to a specific student routine. The organizer description gives no observed wellbeing outcomes. Our tie cannot reproduce their published ordering.

## 2026 Symfony AI & MCP comparison

The [organizer's results](https://symfony.com/blog/symfony-ai-and-mcp-hackathon-results-and-winners) list a ranked podium and publish ballot totals from five jurors. These are points from ranked ballots, not scores on Cognizant's rubric. This is a more recent comparison, not the 2025 edition of the current contest. Public repositories are linked by the organizer. We inspected their descriptions and selected code, and did not reproduce the deployments.

| Published place | Project | Published ballot points | Technology | Design | Impact | Idea | Estimated mean |
|---|---|---:|---:|---:|---:|---:|---:|
| 1 | SpongeCity AI | 34 | 8.5 | 8 | 8 | 8.5 | 8.25 |
| 2 | Alone-No-More | 32 | 8 | 7.5 | 7 | 7.5 | 7.50 |
| 3 | Draw It If You Can | 30 | 8.5 | 8.5 | 6.5 | 8.5 | 8.00 |

SpongeCity's geographic data, constrained placement and visual explanation form a compelling demonstration. Alone-No-More integrates game companions through a tool interface. Draw offers an immediately playable agent interaction. The last two estimates reverse the jury's order. Our reconstruction likely overweights immediate interaction or misses information the jury saw.

## What the comparison supports

The current LotBridge estimate is conditional on stage-one conformance and remains unverified by the organizer. Its apparent 0.19 lead over FutureCommit is smaller than plausible judgment variation. The tie and reversed Symfony pair demonstrate that this judge cannot reliably reproduce placements. Different contests also have different rules and judging populations. No superiority claim is supported.

The strongest practical gaps are observed coordinator outcomes, public conformance, independent interoperability, first-use usability and differentiation from existing food-rescue software. Local tests support specific behaviors. They do not establish field impact, adoption or public sharing. See [the judge audit](JUDGE-AUDIT.md) and [the five gaps](TOP-FIVE-GAPS.md).

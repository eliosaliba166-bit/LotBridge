# Submission draft

## Title

LotBridge — Traceable surplus allocation

## Description

LotBridge helps a surplus coordinator inspect how shelf-stable lots could be allocated to receiving sites. It checks recorded intake status, category, declared allergens, arrival shelf life, receiver closure days, packaging and recall declarations before proposing case movements. A held lot can be reviewed in the sandbox to see how the draft changes.

The open agentic interface exposes read-only grounded questions and constraint actions. A bundled receiver network publishes its own profile and supports a scoped read action. The browser workbench runs the reference runtime and shows the tool trace. The default model is scripted, and the default records are synthetic. An optional local import accepts anonymized scenario inputs with network actions disabled.

An agent can also preview a hypothetical receiver demand change. The tool returns before-and-after proposal counts without applying the change. The interface checks that the requested receiver and case count match the successful tool call before showing locally calculated results.

The coordinator can inspect blocked matches, compare priority and coverage policies, review a receiver profile and export a draft with a SHA-256 integrity digest. Coordinators can also revise compatible case counts, preview the changes and export a separate reviewed draft with a reason. A paired study tool supports future consented usability observations. Informal feedback informed revisions. No structured usability study or field outcome has been recorded. The prototype does not authorize shipments, certify food safety or establish the authenticity of source records.

## Testing instructions

For an imported draft, use **Ask local guide** to inspect recorded questions or preview a demand change. This deterministic guide makes no network calls and does not change the draft.

The release also includes a standalone MIT-licensed quantity checker in `community-tools/`. It accepts a generic allocation file or a current LotBridge export. It is prepared for reuse and has not been publicly shared.

Open the public site, inspect the held lot and simulate its review. Use Ask about plan for a source-linked answer or Evidence register to inspect a blocked pair. In Agent workbench, select Fill a capacity preview request, run the network and expand Execution trace. The proposal stays unchanged. The default demo also supports a scoped receiver read. No account or API key is required for the default demo.

## Links to replace

- Public site: OWNER TO ADD
- Public YouTube demonstration: OWNER TO ADD
- Screenshots: OWNER TO ADD

Review the description for accuracy after deployment. Add actual implementation and assistance disclosures as required by the rules.


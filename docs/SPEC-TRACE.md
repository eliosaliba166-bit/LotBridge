# Start-date specification trace

The [contest rules](https://cognizant-agenticweb.devpost.com/rules) refer to the specification at the start of the submission period. The opening was 11 November 2026 at 20:00 PST, equivalent to 12 November 04:00 UTC.

The [public repository history](https://github.com/cognizant-ai-labs/agentic-web/commits/main/docs/worldwide_agentic_web_mvp_spec.md) returned commit e4a8727d5c6807233b8976f28494bbdac7bc1c6e as the latest default-branch commit before that instant. Its [specification](https://github.com/cognizant-ai-labs/agentic-web/blob/e4a8727d5c6807233b8976f28494bbdac7bc1c6e/docs/worldwide_agentic_web_mvp_spec.md) is Profile 0.2, dated 6 November. The local copy was checked against Git blob 7a09be795cc3eee47f601f1a6bc7dc26d408f7a9. This inference assumes the public history has not been rewritten.

A line diff against the pinned Profile 0.3 shows a version header, two replaced source links and two typographical corrections. The normative requirements are unchanged. This does not establish organizer acceptance.

## Evidence and limits

| Start-profile requirement | Local evidence | Remaining limitation |
|---|---|---|
| Declarative network and manifest | Both manifests and resolved networks validated in unit tests | Public HTTPS access remains untested |
| Cross-origin action bridge | Two-origin loopback browser test reads the bundled example and checks local-state isolation | Public hosting and independent site access remain unverified |
| Browser execution and grounded action | Browser test runs reference runtime and receiver read action | Default inference is a scripted browser mock |
| Second origin and consent | Two-origin browser test covers denial and approval | Local proxy and intercepted metadata simulate independent hosting |
| Inference selection and credentials | Local Qwen and synthetic HTTP provider tests exercise inference and key handling | Hosted-provider compatibility and public deployment remain unverified |
| Private context and execution limits | Product sends public synthetic receiver request only | Isolated cycle, budget and private-field tests pass; full live-provider isolation is unverified |
| Public release and judging materials | Local release and owner checklist prepared | Hosting, video, screenshots on entry page and submission remain owner tasks |

The implementation should be treated as locally tested and conditionally conforming. The official gate is decided by the organizers.

The sponsor's own [checker](OFFICIAL-CHECK.md) now passes locally with scripted inference after a landing-page key-entry fix. The real-model check and public HTTPS deployment remain unverified.

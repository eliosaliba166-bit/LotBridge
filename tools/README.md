# Offline agent-site preflight

Run `node tools/preflight.mjs .` and `node tools/preflight.mjs receiver` from the release root with Node.js 22 or later. Add `--json` for machine-readable output. Exit code 1 means an error was found, and 2 means the directory argument was omitted.

The checker reads local manifests and resolved network data, checks referenced local files and front-agent consistency, and uses the bundled reference kernel to validate each network. It rejects paths escaping the site directory and does not execute site modules or contact peers. Mock inference and non-HTTPS peers produce warnings. Files larger than 2 MiB are outside this checker's scope.

This is a reusable developer aid. It cannot establish public CORS, HTTPS, consent behavior, provider quality or contest conformance. Review the [profile](https://github.com/cognizant-ai-labs/agentic-web/blob/e4a8727d5c6807233b8976f28494bbdac7bc1c6e/docs/worldwide_agentic_web_mvp_spec.md) and test the deployed browser flow separately. The checker is included in the handoff for optional owner sharing. It has not been publicly published.

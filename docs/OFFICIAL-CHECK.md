# Sponsor conformance checker

## Partner checker

The sponsor's separate `check_partner.mjs` inspected the local manifest, network, links and action bridge using a simulated caller origin. The release binds its output to the current source fingerprint. It does not establish public HTTPS availability or prove that an independently operated partner can call the network.

From the release folder, run `node judging/capture-partner.mjs PATH_TO_CHECK_PARTNER_MJS` using the pinned public repository checkout. Then run the main capture command documented below and `node judging/verify-evidence.mjs`. The checker entrypoint is verified against its normalized SHA-256. The local report still lists the bundled loopback receiver; configure the deployed copy with `configure-host.mjs` before hosting.

The [Cognizant checker](https://github.com/cognizant-ai-labs/agentic-web/tree/287d599e180256b79786e30e5a435ef6de88050e/conformance) was run from the public repository at commit 287d599e180256b79786e30e5a435ef6de88050e. It is Apache-2.0 licensed. The checker is not bundled with this release.

The first local run failed P1 because the landing page did not expose a visitor-key entry point. A working agent form and session-scoped key controls were added to the synthetic allocation board. The revised site passed the checker locally. Reports are in [before](../evidence/official-stage1-before.json) and [after](../evidence/official-stage1-local.json).

The check used an isolated copy configured for loopback, Chrome and `--local-site --scripted-only`. It skipped the real model request. It reported the expected local HTTP warning. The checker did not verify public hosting, actual provider acceptance or the organizer's final decision.

## Reproduce

Use Node.js 22 or newer and Chrome or Chromium 120 or newer. Run the release locally with `npm start`. From a separate checkout of the pinned public repository, run

```sh
node conformance/check_site.mjs http://127.0.0.1:4173/ --local-site --scripted-only --json
```

Use `--chrome PATH` if the checker cannot locate Chrome. Keep the local site running during the check. The result is a local test, not a public submission or a real-provider test.

The local scripted check was rerun on the version containing offline site request exchange. The sponsor checker returned PASS across 28 checks. It skipped real model inference and used loopback HTTP. The report remains a local check only.

The local scripted checker was rerun after guided routing was added. It returned PASS across 28 checks. Real provider inference and public HTTPS remain unverified.

## Current release recheck

The sponsor checker was rerun against the current local build with `--local-site --scripted-only`. The [report](../evidence/official-stage1-current-local.json) records PASS across 28 checks, including 25 pass, 2 info and 1 local HTTP warning. This confirms the scripted local flow only. The live model request was skipped, and the published HTTPS site and organizer decision remain unverified.

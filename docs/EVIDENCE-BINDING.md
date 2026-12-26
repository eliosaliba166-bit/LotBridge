# Release evidence binding

Run `node judging/verify-evidence.mjs` from the release folder to check that the recorded local unit run and scripted sponsor check match the release fingerprint and their recorded digests. The fingerprint includes all release files except the three generated evidence files, Git metadata and dependency directories. Editing a file invalidates the record.

To reproduce, obtain the public [sponsor checker](https://github.com/cognizant-ai-labs/agentic-web/tree/287d599e180256b79786e30e5a435ef6de88050e/conformance) at commit `287d599e180256b79786e30e5a435ef6de88050e` in a separate checkout. With Node.js 22+ and Chrome available, run

```sh
node judging/capture-evidence.mjs PATH_TO_CHECKOUT/conformance/check_site.mjs
node judging/verify-evidence.mjs
```

Capture runs the unit suite and the checker against a temporary loopback server with scripted inference. It checks the pinned checker entrypoint hash and records the source fingerprint, TAP output and checker report. The verifier checks all 28 expected check IDs and their local statuses. Review the checkout revision and its dependencies independently. The capture does not run a live provider or verify a public deployment. The browser suite is a separate test. The main judge command also checks the bound evidence.

The record is an integrity check, not a signed attestation. Someone who can edit the release can also regenerate its hashes. The internal judge cannot certify an official pass or establish real-world impact. Official decisions and independent field evidence remain outstanding.

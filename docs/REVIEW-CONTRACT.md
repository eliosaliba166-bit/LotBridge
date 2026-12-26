# Review contract and verification

Current exports use `lotbridge-draft/2` with compatibility version 6. Local drafts require the intake review protocol, a valid attestation for each reviewed lot, and an explicit receiver review-window state. A `null` window means unconfirmed and blocks allocation. Missing fields fail verification.

The recorded intake review date must be on or before the planning date. The local form limits the date to the earlier of today and the planning date. The planner, independent proposal checker and export verifier also enforce the recorded chronology. Changing the planning date to precede a recorded review requires revoking or updating that review first.

The verifier accepts older synthetic drafts with a legacy notice. Older local drafts require a fresh scenario review and a current export. A draft’s declared kind is editable, so a synthetic label cannot establish provenance.

Recipients expecting an operational handoff can select **Require a current local proposal** before opening the file in Receipt reconciliation. The CLI equivalent is `node verify-audit.mjs --require-local PATH_TO_JSON`. Both reject declared synthetic and legacy drafts even when the digest has been recomputed. A fabricated local record can still pass structural checks. Verify its source and the responsible reviewer independently.

## Reproduce

Run `npm test` and `node tests/review-contract.test.mjs` from the project directory. The latter covers missing, null, future-dated and valid states, including version downgrade attempts.

`verify-audit.mjs` checks the digest and recorded proposal constraints. A valid digest does not authenticate an author, a food-safety lead or a source record. The tool does not authorize shipments or certify food safety.

## Evidence

The local CLI was exercised with a valid control, an invalid digest, removed review evidence, a future review and an omitted receiver window. The valid control passed and each invalid case failed. An explicitly unconfirmed receiver produced zero proposed cases. The Chrome test also checked the review date field and local review workflow. These are synthetic verification results.

The recipient-kind test exercises the actual CLI with a valid local file, a synthetic file and a relabelled file with a recomputed digest. The browser checks rejection of a synthetic upload and acceptance of a current local upload with the setting enabled.

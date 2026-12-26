# Local intake attestation

Imported lots begin pending. To record a local review, open a lot, select **Mark reviewed locally**, and enter an anonymous review reference and date. Record the responsible food-safety lead's reported checks of labels, handling, recalls and cross-contact. The lead must decide whether a lot can be released under the applicable procedures. Do not enter personal information.

The application records the attestation in the draft inventory and includes it in the exported audit. The verifier rejects a new local audit if a verified lot lacks a valid attestation. Returning a lot to pending removes its attestation. Editable scenario exports intentionally omit review status and must be reviewed again after import.

The attestation is self-reported. The application does not verify credentials, inspect the physical product, check a recall service or authenticate source records. Unknown cross-contact still blocks receivers with recorded exclusions. The draft never authorizes shipment or certifies food safety. Older audits without the protocol field can be checked for feasibility but provide no attestation guarantee.

Run `npm test` for missing, malformed, revoked and tampered attestation cases. Browser checks also exercise the required form and visible review reference.

# Local guide for imported drafts

Imported records can now be inspected in the Agent workbench without enabling a model or sending records to a provider. Choose **Ask local guide** on the allocation board. Ask a supported question about the current records, or fill a hypothetical request such as `Preview receiver SITE-01 at 10 cases.`

The guide routes the request through fixed local functions. Its trace names the function used. It returns recorded facts or asks for clarification, and it never applies a change. Previewing a different demand does not confirm that the receiver can accept it. Unsupported actions are refused.

The synthetic public network remains a separate workflow. Imported records are still excluded from its network actions. This local guide is deterministic and does not demonstrate live model selection.

Unit tests cover supported questions, numeric IDs, invalid requests, unknown receivers and draft immutability. The headless browser test exercises the imported draft, preview, refusal, stale-result clearing and zero calls to the page's fetch function during the guide run.

Record matching uses whole names and IDs. Longer names take precedence over names contained inside them. Overlapping records with the same name require clarification. Plain-word and very short IDs need a label such as `lot A` or `receiver A`. Tests include nested English names and Arabic word boundaries.

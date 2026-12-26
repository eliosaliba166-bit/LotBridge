# Shortage and live-answer checks

The remainder panel can show a limiting group of receivers and the compatible source lots. Its maximum-flow calculation treats cases as interchangeable and uses the recorded compatibility rules. The displayed difference between group demand and compatible stock equals the total shortfall in the calculated maximum. A group may share stock, so adding individual receiver gaps can give a misleading explanation.

Run `node --test tests/shortage.test.mjs`. The tests compare the certificate with exhaustive receiver subsets and a separate maximum-flow implementation across 60 seeded scenarios. Both checks rely on the same compatibility interpretation. They cannot establish physical stock, safety or delivery.

In live model mode, the workbench requires a successful local read and displays an answer computed from the original question and current local records. Unsupported questions are withheld. Raw live model prose is not shown. The scripted demo retains its raw response for inspection.

The browser fixture tests an invented shipment claim after a successful read and verifies that the claim never appears in the interface. It also tests a response with no read. The fixture uses a synthetic provider and does not establish live model reliability.

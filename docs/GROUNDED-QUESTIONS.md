# Grounded questions

The board’s Ask about plan dialog and the network’s answer_question action use the same bounded resolver in questions.js. It handles a lot, a receiver, a lot–receiver pair, allocation totals and the two policy comparisons. Answers identify the records used. A question that does not match a supported pattern asks for clarification. Requests to change or ship records are refused.

This is a deterministic, limited vocabulary interface. It does not understand arbitrary language or establish that a record is true. The browser mock still follows a scripted tool sequence. Live model tool selection and interpretation remain unverified. Imported local scenarios can use the local dialog but are blocked from network actions.

The root network calls the new action through the reference runtime. The evidence reviewer reads the compatibility matrix and the receiver network reads its published profile after consent. The public root action bridge shares no actions. Run npm test and node tests/browser.mjs to verify the local paths. See TEST-EVIDENCE.md for the optional fixture settings.

## Schedule and hold explanations

Receiver opening questions now describe the planned arrival day and distinguish a recorded weekday closure, missing hours, missing arrival time and a time outside a recorded window. Questions about today or a named date ask for clarification because the resolver checks the plan's arrival only. Actual opening remains unverified. Held-lot explanations name recorded intake blockers. Unfilled-receiver answers also identify compatible stock proposed elsewhere and a fully used shared site limit when applicable.

The question unit tests cover these branches and boundary times. The browser test exercises the schedule answer and the unsupported relative-date path. These checks establish behavior for the tested wording only.

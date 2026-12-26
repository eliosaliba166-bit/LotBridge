# Case-weight comparison

The allocation board compares policies using cases. A case may have a different gross weight in each lot. Open **Compare case weights** in the policy comparison section to enter a weight per whole case for each known lot. Leave other fields blank. The view compares both policies by receiver and shows unassigned inventory. The JSON download includes the entered weights, quantities and known subtotals.

The calculation converts decimal kilograms to integer grams, then multiplies by the proposed number of cases. Unknown weights remain unknown. The displayed kilograms are known subtotals and cannot establish total shipment weight when cases are unweighed. The calculation assumes every case in a lot has the same gross weight. Use a separate weighing process for variable-weight cases.

The view is local and read-only. It does not change policy, allocate by mass, check vehicle capacity or certify safety. Entered weights are not independently verified and are cleared when the dialog closes.

Tests cover decimal boundaries, invalid entries, conservation of cases and known grams, missing weights, and input immutability. The browser test checks the download, edit invalidation, narrow layout and automated accessibility. These tests use synthetic records.

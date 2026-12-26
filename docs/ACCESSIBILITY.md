# Automated accessibility audit

The local Chrome browser suite was run with [axe-core 4.10.3](https://github.com/dequelabs/axe-core), licensed MPL-2.0. The tool is a test dependency and is not bundled in the release. The npm tarball was verified against the registry's SHA-512 integrity value.

`sha512-Xm7bpRXnDSX2YE2YFfBk2FnF0ep6tmG7xPh8iHee8MIcrgq762Nkce856dYtJYLkuIoYZvGfTs/PbZhideTcEg==`

To reproduce, obtain the pinned axe-core package from the [npm registry](https://registry.npmjs.org/axe-core/4.10.3), verify its integrity, and point LOTBRIDGE_AXE_PATH at its axe.min.js file. Run `node tests/browser.mjs`. The optional audit checks WCAG 2 A/AA, 2.1 A/AA and 2.2 AA tags. The browser test writes evidence/accessibility.json and fails on reported violations.

The first run found a serious contrast issue in the highlighted metric's text. The text color was darkened and the second run reported no violations in allocation, compatibility dialog, evidence, policy comparison, capacity preview, agent workbench or pilot notebook. The engine marked color contrast incomplete for some elements on allocation and workbench. Manual contrast review, keyboard testing with assistive technology and broader browser testing remain necessary. Automated results do not establish WCAG conformance.

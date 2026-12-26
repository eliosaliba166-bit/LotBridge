# Static hosting rehearsal

The release was exercised in Chrome with the main site at both `/` and `/lotbridge/`. A separate static server supplied the receiver network and public profile under `/community/receiver`. A third run used the bundled receiver under the main site. The browser made real loopback HTTP requests without request interception.

The tests checked the displayed profile destination, the applied source, refusal and approval of a cross-origin request, successful receiver reads, and the absence of cookies and authorization headers on requests to the separate receiver. The bundled run checked that no separate receiver requests were made. The model was scripted. Public HTTPS, independent operation and real model behavior remain unverified.

## Reproduce

With Node.js 22 or newer and Chrome installed, run from the release folder.

```sh
node tests/split-hosts.mjs
node tests/split-hosts.mjs --root
node tests/split-hosts.mjs --bundled
```

Set `CHROME_PATH` if Chrome is installed elsewhere. The test copies the site to a temporary directory, starts loopback servers and opens an isolated browser profile. It removes its temporary files afterward.

## Before hosting

Configure a copy with `node configure-host.mjs https://YOUR-HOST/OPTIONAL-PATH`. Add `--peer https://PARTNER-HOST/receiver` only when that separate receiver is actually hosted and controlled by its operator. Serve the complete directory, including `.well-known`, with JavaScript and JSON MIME types and CORS for public receiver files. Redirect the directory URL without a trailing slash to the slash form. Verify both manifests and the real browser trace on the public HTTPS site before recording the demo.

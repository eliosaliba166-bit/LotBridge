# Offline site request exchange

A receiving site can provide its requested items and shared capacity as a small JSON file without transferring the coordinator’s inventory, other sites or agent settings. The coordinator reviews the file before applying it. Files are exchanged manually outside the application. LotBridge sends nothing automatically.

## Try it

1. Open **Exchange site requests**. Download the synthetic template or fill the example to inspect its format. Replace the fictional values with anonymized, confirmed site requirements. Use stable site and line IDs.
2. On the coordinator’s board, open **Exchange site requests**. Open the JSON file or paste its contents, then validate and preview.
3. Review each new, changed or removed line. Expand **Review field changes** to inspect quantities, restrictions, schedules and capacity. **Who gains or loses cases?** shows the effect on every affected receiver, including losses hidden by an unchanged total. A packet for an existing site replaces all of that site’s lines.
4. Check the sender and current requirements through your normal process. Set or review the confirmation and review-by dates, confirm the checkbox and validate again. Every incoming line needs a window covering arrival before it can be applied. The board recalculates its draft. Importing from the public demo switches to local mode and resets all intake reviews. Existing local intake reviews are retained.
5. To export a site already on the board, select it and download its request file. The file includes that site’s names and requirements, so inspect it before sharing.

The format is `lotbridge-site-request/1` with `siteId`, `siteCapacity` and up to eight `lines`. The whole board supports up to eight request lines. Unknown fields, duplicate IDs, invalid constraints, conflicting site IDs and excessive board size are rejected. Local imported records stay unavailable to network actions.

## Evidence and limitations

Run `node benchmarks/site-handoff.mjs` for a reproducible two-board synthetic handoff. It transfers two request lines and zero inventory records, checks a changed and removed line, and rejects a packet containing inventory. A separate scarce-stock fixture keeps the total at 10 cases while an existing receiver loses 10. The preview exposes that loss. The comparison uses the current intake status. A public-demo import separately resets reviews and shows the actual post-import total. The benchmark compares serialized sizes for its fictional example only. Unit tests and local Chrome exercise validation, displacement, preview invalidation, export and import.

The file is unsigned and does not authenticate a site or prove a request is current. Text fields may contain sensitive information if entered by the user. Use anonymized records and an approved sharing channel. This is a manual exchange, with no delivery receipt or automatic synchronization. The board does not verify food safety, actual storage space, time savings or adoption. No real organization has tested this workflow.

See [Receiver request review dates](REQUEST-FRESHNESS.md) for the dated guard, legacy behavior and a comparison of pinned public snapshots.

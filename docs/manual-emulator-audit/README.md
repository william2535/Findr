# FINDR manual-pack audit: source work before test builds

Snapshot: FINDR main at `c59bd73ba04378d5d7299ed0909acc1d6d4b62cc`, using its Manual Archives snapshot `7d37ac3035c2024e906fcc4453d52ffcfbde87c2`. The previous dropdown prototype is not part of this branch. Existing app files, emulator cards, gameplay and site releases are unchanged.

## What the 86 packs contain

| First-pass classification | Unique model entries |
|---|---:|
| Model-linked operator, programming or troubleshooting PDF candidate | 223 |
| Check installation/reference/quick-start material or fascia | 236 |
| No model-linked operational PDF found in this snapshot | 137 |
| Explicitly associated with an existing trainer; leave unchanged | 21 |
| **Total** | **617** |

The 223 candidates occur in 54 packs (109 fire, 40 intruder, 55 CCTV, 9 access control, 10 warden call). The inventory includes entire panel families, repeaters, accessories and different pictures of similar equipment. A row or a PDF link is not a new playable emulator. Even an exact-looking model ID needs its revision and keypad checked. There are 8 pack entries with no linked catalogue records, and there are documents usable only as reference.

- [Per-pack audit](packs.csv)
- [Per-model audit and first candidate source](models.csv)
- Regenerate locally: `python scripts/audit-manual-emulator-packs.py --output /tmp/findr-manual-audit`

## Efficient build queue

1. Join models and PDFs by record ID, not by brand or approximate text. The 223 candidates have 296 operator/programming document references but only 225 distinct documents under the catalogue hash/URL rule. Fetch a selected PDF once, record its SHA-256 and edition, and reuse it **only** for the variants it explicitly covers.
2. Prefer fire panels and intruder keypads with sourced fascia, readable operating instructions and demonstrable display transitions. Check the original PDF face and page evidence; an installation wiring diagram, support landing page or shared catalogue link is not proof of interactive behaviour.
3. Retain an evidence sheet per model: exact variant and firmware scope, source version, fascia reference, key/page mapping, known states and test cases. Keep unresolved controls and other firmware editions out. Reuse generic display/key/state machinery, not unverified behaviour from another model.
4. Start with three to five documented actions, fictional data and no real panel connection. Only list a test build as playable after the supported actions and return/cancel paths pass browser tests.
5. After this review phase, add a single **Manual-based test builds** entry under Emulators that opens a separate full page with a back link, not a dropdown. Leave the current emulator picker and play screens alone. On the new page, rank only new playable builds by their working coverage, and keep the manuals and unreviewed candidates separate.

## Spot-checked pilot sources

| Candidate | Verified source | First test-build scope | Current limit |
|---|---|---|---|
| Advanced MxPro 5 / MX-5404 | [Manufacturer model family](https://datasheets.advancedco.com/advancedco/english/uk/mxpro/mxpro-5/panels-and-loop-cards/1-4-loop-fire-alarm-control-panel/); [Advanced 680-166 Rev 04 manual, mirrored](https://irp-cdn.multiscreensite.com/cdbd5f30/files/uploaded/Liberty%20Systems_Advanced%20MxPro5%20Fire%20Alarm%20User%20Manual.pdf); [680-165 Rev 05 product manual, mirrored](https://www.srsalertfire.ie/uploads/FCpZ1eWk/680-165-05MxPro5ProductManual.pdf) | Fault View and Event Log, PDFs pp. 20 and 24 of the user manual | User manual baseline starts at software 5000-050-04. Review fascia and screen sequence before coding. |
| Texecom Veritas R8 | [Texecom INS036-5](https://texecom-live.s3.eu-west-2.amazonaws.com/wp-content/uploads/2022/02/01102941/Veritas-Compact_8_R8-User-INS036-5.pdf) | Show the keypad and simulate zone indications from fictional inputs, starting with PDF p. 3 | Manual covers 8, 8Compact and R8. Identify the R8 fascia separately; do not claim installer-level coverage. |
| Notifier ID3000 | [Notifier 997-505-000-3 Issue 3, mirrored](https://www.plpfire.co.uk/wp-content/uploads/2019/12/Notifier-ID3000-Fire-Control-Panel-User-Manual.pdf) | Control and indicator recognition, then event-log display; PDF pp. 7 and 59 | October 2007 operating guide only. Do not imply this covers ID2000, Pearl or commissioning functions. |

Pilot links above returned parseable PDFs on 2026-12-02. The 223-candidate list is catalogue triage, not 223 verified downloads or models approved for building. The first test build recommendation is **MxPro 5**, then **Veritas R8** to prove the same workflow works for an intruder keypad.

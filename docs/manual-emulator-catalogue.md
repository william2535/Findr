# Manual-backed emulator catalogue

At the bottom of Emulators, the collapsed **Emulators based on manuals** section lists working trainers in descending order of interactive coverage. The panel-pack index still includes packs with no trainer. A matching pack is not a compatibility claim about every model in it.

## Coverage

- Intruder: count distinct reachable controls, editable settings and active/status screens with source citations in the keypad engine. Exclude aliases, unsupported actions, menu folders and reference-only entries.
- Fire: count implemented, source-linked settings, commands and status entries in the reviewed fire maps. Conditional or unresolved entries do not inflate the ranking.
- These counts describe practice coverage, not fidelity, complete firmware coverage or hardware verification.

Regenerate the small offline index after adding a pack, changing a reviewed map or releasing an emulator: `node scripts/build-manual-emulator-catalog.mjs`. The checked-in index must match the runtime data; the catalogue test catches drift. The picker loads the index only when opened.

## Adding the next model

1. Choose an exact model, fascia and manual edition from the pack. Record source pages for the controls, menus and state changes being implemented. Keep sibling models and conflicting editions separate.
2. Start with a small set of working operator workflows using fictional events and readings. Start from an authorised training state where appropriate. Do not implement real panel connections or infer unlisted menus, codes or outcomes.
3. Add a model-specific visual and test the supported key sequences, navigation, cancellations and display states. Keep non-simulated behaviour labelled reference-only.
4. Link the verified model to the corresponding pack and regenerate the catalogue. Publish more walkthroughs only as each is reviewed.

Suggested first new family: Advanced MxPro 5, followed by one exact Notifier model selected from its pack. Treat the older or visually similar variants as separate until compatibility is documented.

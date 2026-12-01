# Built-in Toolbox essentials

The six On-site essentials calculators and six original picture guides are included in FINDR and listed directly in Toolbox alongside the original tools. There is no separate pack download, installation, storage check or AI model requirement.

The calculators cover DC current/power, two resistors in series/parallel, CCTV storage, camera bandwidth, PoE allocation and DC load totals. The picture guides cover Ohm’s law, resistor combinations, PSU/device measurement points, camera network paths, PoE limits and relay contacts.

## Application content

- `public/app/toolbox-essentials.mjs` contains the built-in definitions, source references and a synchronous navigation catalogue.
- `public/app/toolbox-guides/` contains six original SVG files. They retain the exact artwork and bytes of the original On-site essentials release.
- `public/app/toolbox-pack.mjs` re-exports `BUNDLED_TOOLBOX_CATALOGUE`, renders the calculators and guides directly from the bundled content, and performs no download or IndexedDB access. Previously saved pack files cannot override the built-in definitions.
- `BUNDLED_TOOLBOX_CATALOGUE.tools` includes each calculator’s `id`, `title`, `description`, definition and `href`. Its `guides` array includes each guide’s `id`, `title`, `description`, `alt`, notes, `href` and `imageURL`. Image URLs resolve relative to the module, so they work at both `/app/` and GitHub Pages’ `/Findr/app/` paths.
- `public/app/toolbox-pack-calculators.mjs` continues to implement fixed deterministic arithmetic. Definitions are not executable expressions.

The historical `#toolbox/pack-tool--<id>` and `#toolbox/pack-guide--<id>` links still open their calculators and guides. `#toolbox/pack` remains an index for old bookmarks. All of those pages link directly back to `#toolbox`.

The app’s normal offline manifest includes the definitions and SVGs with the rest of the field kit. Once FINDR is available offline, these tools are available with it. Opening a calculator does not require working persistent storage, a saved optional pack, a storage estimate, or a network request. Guide files are ordinary bundled app assets; a first visit still needs the app assets to be delivered, as does any part of FINDR. Publisher reference links need a connection.

Each calculator and guide retains its formula, assumptions, applicability notes and source links. The publishers’ artwork and applications are not redistributed: FINDR created the illustrations and calculator implementation. The references point to Fluke, DigiKey, Axis, Cisco and Omron documentation. These tools do not establish panel-specific connections, compliance, lock fail state or a manufacturer-approved procedure. The original source-review date is retained; bundling is not a new technical review.

## Existing downloaded packs

The original optional release and its recovery implementation remain intact:

- `toolbox-packs/onsite-v1/` is the immutable historical JSON/SVG release.
- `public/app/toolbox-pack-manifest.mjs` still pins its exact lengths and SHA-256 values to commit `d6cfb85034994f73cbbf6b24a8490a9002ed7c62`.
- `public/app/toolbox-pack-store.mjs` remains available for legacy recovery. Its `toolbox-pack:asset:<sha256>` IndexedDB entries are not read, overwritten or removed by the built-in controller.

There is no automatic migration or cleanup. Earlier saved pack bytes, manuals, Panel Pals, conversations and fault logs are preserved. Incomplete, corrupt or inaccessible old pack storage cannot hide or disable the bundled tools.

## Verification

Run:

```sh
node --test tests/toolbox-bundled.test.mjs tests/toolbox-pack.test.mjs tests/toolbox-calculators.test.mjs
```

The bundled-tool checks cover every calculator and guide route without pack/network/storage access, the synchronous catalogue, unchanged original SVG bytes and inert artwork, all six arithmetic examples and their form fields, legacy bookmarks, and controller disposal. Existing tests continue to verify the historical store’s checksum validation, persistence, interruption/resume, failure recovery and scoped removal.

Regenerate the app’s offline manifest after changing bundled content, and run the existing offline-manifest and Pages packaging checks. Browser checks should include opening Toolbox with no saved optional pack, all twelve built-in links and an offline reopen after normal app preparation.

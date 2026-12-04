# CAST ZFP touchscreen research and coverage

**Target:** C-TEC CAST ZFP standard cabinet, Z41/CA controller. Not the Apollo-protocol ZFP, CAST XFP, compact controller, or every optional fascia configuration.

## Evidence checked

- [DFU5030050 Rev 3 — CAST User Manual & Log Book](https://c-tec.com/download/cast-zfp-user-manual/), including the menu map on p. 2, fascia and indicators on pp. 7–8, status lists on pp. 9–12, AL1 on pp. 14–15, and AL2 on pp. 16–22. Used actual menu images as the operator baseline.
- [DFU5030060 Rev 3 — CAST Quick Start User Guide](https://c-tec.com/download?wpdmdl=12964), both pages; corroborates the top tabs, bottom navigation, menu branches and conditional options.
- [DFU5030000 Rev 5 — CAST Engineering Manual](https://c-tec.com/download/cast-zfp-engineer-manual/), section 8 contents. Used only as a feature inventory, not as a source of operator commands.
- [Z41/CA product specification](https://c-tec.com/product/addressable-fire-systems/c-tec-cast/zfp-1-8-loop-fire-panels/zfp-touchscreen-control-module-cast-protocol/) and [manufacturer field photos at Leigh Sports Village](https://c-tec.com/news/case-studies/cast-zfp-scores-at-sports-village/) corroborate the controller, enclosure and optional fascia context.
- [C-TEC Device Manager short](https://www.youtube.com/watch?v=_m6J7Hz4pcc), its available frames, and [distributor walkthrough](https://www.ivv-aut.com/pt/pt/noticias-list/noticias/veja-como-e-facil-trocar-um-detetor-com-defeito-nas-centrais-c-tec) confirm the separate CAST engineering workflow exists. They are not a complete operator-menu walkthrough and aren't used to infer missing screens. The [Spectra CAST overview](https://www.youtube.com/watch?v=SRHbBk9Rkx0) covers both ZFP and XFP, so it is not used to transfer model-specific steps. No public walkthrough verified all firmware variants.

## Menu map and gaps

| CAST document section | Screen/function | This build |
|---|---|---|
| §4.1–4.4, §5.1–5.3 | Top event tabs, indicators, fire and fault cards | Interactive fictional examples; scroll, select a card and return to the same entry. |
| §5.4–5.5 | Disablement and test lists | Read-only snapshots; no setting or cancellation. |
| §6.2–6.3 | Access level labels | Reference only. No access prompt, credentials or permission changes. |
| §6.4 | Lamps Test / firmware version display | Interactive two-second indicator test. Version fields are placeholders, not a claim about what's installed at any site. No buzzer. |
| §6.5, §7.9 | Alarm counter | Two read-only fictional counts. No clearing. |
| §6.6 | Clean the Display | Label mapped, lockout timer intentionally not simulated. |
| §7.7 | Display Event Log → Show Event Log / Show Alarm Log | Interactive read-only lists, newest first. No printing, clearing, or input of real site data. |
| §7.2–7.6, §7.8, §7.10–7.13 | Output controls, disablement settings, printer, time/date, code edits, supervisory controls | Names mapped where documented. Conditional or configuration-dependent branches are not simulated. |
| Engineering §8.5 (notably §8.5.1 Device Manager, §8.5.8 Show Loop Status, §8.5.13 Show System Details) | Engineering functions | Device Manager, simulated walk test and Clear All Tests support fictional fixtures. Loop Status and System Details remain reference only; no real diagnostic readings or commands. |
| Engineering §§8.6–8.8 | Commissioning and Engineer event logs | The offline Find New Devices exercise handles only the fictional spare. The Engineer menu opens both read-only logs. Disablement functions are not simulated. |

The numbered **sections** index the documentation. They are not codes or keypad menu options. On the documented CAST user interface, menus are labelled touch buttons. Numbers in the demo are counts, panel/loop/device addresses or list positions; the firmware fields aren't real site data. Don't assume one installation's options, optional module wiring, printer or firmware apply to another.

### Depth pass
- [CAST engineer manual §8.5.1, pp. 33–34](https://c-tec.com/download?wpdmdl=12958#page=33): Device Manager shows fitted and unpopulated loop positions. The exercise uses a small fictional subset and adds an inert empty position, plus type and location for a fitted device.
- [CAST engineer manual §8.7, p. 54](https://c-tec.com/download?wpdmdl=12958#page=54): Level 3 Event Log Functions now opens the fictional mixed or alarm-only log. Back retains the choice and returns to Level 3. No printing or log clearing is supported.
- Read Live Data, Intensive Poll and output controls are not simulated; they are not harmless read-only lookups on the installed panel.

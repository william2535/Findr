# Experimental trainer menu-depth pass

Only FINDR Test Lab builds are in scope. The original emulator pages and trainer engines are untouched. These are model-specific, offline exercises with fictional records, not commissioning tools or hardware validation. A menu label, reference page or example of an active state is not an implemented control.

## Pass 1

| Test Lab build | New playable menus | Evidence | Still open |
| --- | --- | --- | --- |
| Fike Duonet V3 main panel | Supervisor → View Logs has independently browsable warning, fault, disablement and test reports. Event Log → By Event Type has distinct samples for user actions, panel events, fire and faults. Escape restores the parent selection. | [Fike 26-0810 Issue 5, pp. 14–15](https://my.fike.com/_fike_docs/Fire_Detection/Control_Panels/EN_Panels_FST/Duonet_and_Quadnet/Manuals/DN_UserGuide_V2V3_26-0810-5.pdf#page=14); exact V3 menu diagram and descriptions. | Device/address/date/network filters need verified entry screens. The Current Tests report is a snapshot; starting or ending a walk test remains reference only. |
| Tynetec Advent XT2 Manager’s Display Panel | Manager and Engineer can open Version, Notes and Flat Activity from Settings. User cannot. Version shows separate fictional display/controller values, and Flat Activity shows three demo tally rows. | [Legrand Care FM0817-6, pp. 11 and 16–17](https://www.tynetec.co.uk/wp-content/uploads/2026/01/FM0817-6-Managers-Panel-User-Manual.pdf#page=16); same unit and edition. | Privileged commands, tally reset and real settings are intentionally inactive. The manufacturer's update video is listed but was not used as evidence for these menu paths. |

## Next evidence checks

Use the [capability audit](capability-audit.md) for earlier model-specific checks. Review the current registry, not the number at the end of that older report. For each model record the hardware/firmware boundary, source edition and page or timestamp, menu entry and return, and cases that remain reference only. Start with manufacturer menu diagrams and screen images; use vendor demos or bench footage to corroborate ambiguous keys and not to substitute a different product. Expand the verified menu by category rather than copying controls between manufacturers.

## Pass 2

| Test Lab build | New playable menus | Evidence | Still open |
| --- | --- | --- | --- |
| Ziton ZP3 main panel, software 3.12 | Numbered Operator tree opens Point status, Archives, and System status. Report rows browse independently, Escape restores the highlighted parent choice, and the Keypad test reports supported keys until one is pressed twice consecutively. | [503-1160ZE-U-12 Rev 12.0, PDF pp. 36–38](https://rfsystems.co.za/wp-content/uploads/2024/07/ZP3-V3.12-User-Guide.pdf#page=36), Figure 14 and Table 18/21. The guide shows the first two numbered menu levels and report tree, but not screenshots of the individual report screens. Those LCD details are trainer renderings and the report numbering follows the documented order. The existing video link is for fascia reference only. | Archives has a preselected practice date, and Point status uses a browseable sample. The real address/date-entry screens, printer, lamp timing and privileged controls are not reproduced. |

## Pass 3

| Test Lab build | New playable menus | Evidence | Still open |
| --- | --- | --- | --- |
| Protec Algo-Tec 6500 | System View opens Panel Summary, Device State and Device Detail. The two device routes use the same fictional loop records. The single-panel example skips panel selection, and the empty loop is shown but unavailable. | Protec RDM0001/3_2, [selection on pp. 24–25](https://www.manualslib.com/manual/1836500/Protec-Algo-Tec-6500.html?page=24), [System View on p. 32](https://www.manualslib.com/manual/1836500/Protec-Algo-Tec-6500.html?page=32) and [Device State on p. 37](https://www.manualslib.com/manual/1836500/Protec-Algo-Tec-6500.html?page=37). The manual confirms up to 20 devices per view and no pre-alarm indication in this grid. Tiles, report rendering and Help copy are FINDR adaptations, not exact hardware artwork. | Multi-panel selection, exact icon artwork, and other System View options are not reproduced. Guide text did not independently establish exact Exit focus; the trainer restores the originating list. Existing History and fault displays are unchanged. |

## Pass 4

| Test Lab build | New playable menus | Evidence | Still open |
| --- | --- | --- | --- |
| Bosch AVENAR panel 8000 | Diagnostics opens Panel passport and Modules → By number → Module status with two selectable example slots. Diagnostics and Maintenance both open the same filterable History log; Back returns to its own parent and Home clears the exercise. | Bosch F.01U.378.877 rev. 9.0, [menu diagram p. 11](https://cdn.commerce.boschsecurity.com/public/documents/AVENAR_panel_series_Operation_Manual_enUS_79561169035.pdf#page=11), [§15.3 p. 59](https://cdn.commerce.boschsecurity.com/public/documents/AVENAR_panel_series_Operation_Manual_enUS_79561169035.pdf#page=59) and [§15.5 p. 61](https://cdn.commerce.boschsecurity.com/public/documents/AVENAR_panel_series_Operation_Manual_enUS_79561169035.pdf#page=61). Navigation follows the manual. The report layout, slots and status values are fictional, not firmware captures; no exact diagnostic walkthrough video was verified. | Element details, other module reports, hardware tests, network pages and reset commands are not implemented. Historical faults do not imply any current device state in the exercise. |

# Test Lab capability retrofit

Scope: all 35 detailed trainers present at FINDR 0.43.78. The original Emulators section is not part of this change. The top practice-role dropdown must change actual simulated menu availability. No credential entry or real hardware changes.

Status meanings: **functional** is a tested, offline fictional workflow; **reference only** or snapshot does not operate a function; **not applicable** denotes a different hardware class; **pending** requires exact model and role evidence. No lamp test, historical test log, or read-only test preview counts as a working walk test. For each supported walk test verify start, synthetic activity, end, and cleanup. For any supported device editing verify that a fictional record really appears/disappears under the right role. Do not mark unknown family variants complete.

| Model/variant | Access modes | Add/remove demo device | Start/end demo walk test | Main evidence issue |
| --- | --- | --- | --- | --- |
| Orisec W-CP-40K | User, Manager, Master and Engineer implemented | Add one fictional wireless spare; removal unverified | Implemented for Manager/Master | W-CP-40 installation manual pp.17 and 70 confirm Engineer → Setup Wireless Zones. Do not copy removal from INS008. |
| MxPro5 MX-5404 | Level 1, Level 2 and Level 3 implemented | AL3 one fictional spare via Auto Learn; no bulk actions | TEST → ZONES → WITHOUT SOUNDERS; FINISHED TEST | Advanced 680-166 §§3.1, 3.13.1 and 680-165 §§3.2–3.3.3. Training fixtures only. |
| CAST ZFP | AL1 General user, AL2 Authorised user, AL3 Engineer implemented | Implemented in AL3 for one fictional spare; existing fixtures never change | Implemented for AL3, including Clear All Tests | DFU5030000 Rev 5 §§8.5.1.4, 8.5.6–8.5.7 and 8.6.2; removal confirmation is a simulator control. |
| CAST XFP502/CA | Level 1, 2 and 3 implemented | AL3 can add a spare with Replace/Add Device; single removal unverified | AL3 toggles Normal operation/Walk Test Mode; AL1/2 can view | Exact DFU5010020 Rev 5 pp.2, 27, 42; not Apollo or 16-zone. |
| Advanced MxPro4 MX4200 | Level 1, 2 and 3 implemented | AL3 learns/forgets one fictional spare | AL2 TEST → ZONES; FINISHED TEST clears | Separate 680-015-10A §§3.1, 3.10 and 680-014-13 pp.28–37. |
| Advanced Axis EN 5200V UK | Level 1 read-only, Level 2 Authorised, Level 3 Engineer, Level 4 recognition | Single fictional spare via Loop 1 Auto Learn ACCEPT/DELETE | TEST → ZONES → WITHOUT SOUNDERS; FINISHED TEST | 680-166 Rev 04 pp.33–34 and 680-165V Rev 07 §§3.1.3, 3.3.1–3.3.3. Not Axis AX. |
| NOTIFIER ID3000 | Level 1, User and Service implemented | Fictional single sensor, Manual Learn ACCEPT/DELETE | AL2 Test → Zone Walk Test; reselect and CANCEL TEST MODE | 997-505 Issue 3 + 997-506 Issue 3. No bulk learning. |
| NOTIFIER ID2000 | Level 1 and User; Engineer recognition only | Unverified for exact 997-435 configuration | AL2 0 Test → 0 Zone; return and repeat to cancel | 997-434 Issue 4, standalone. No copied ID3000 menus. |
| NOTIFIER Pearl (two-loop) | Level 1 status and Level 2 menus; Level 3 recognition | Unverified; not implemented | AL2 Start/End Tests → Zones; check TEST tab, clear each zone on MENU | Operating manual 997-670-000-2 §§3.2, 5.2.1–5.2.1.2. No other test or commissioning action. |
| Morley DXc1 ConneXion | Level 1, 2 and 3 implemented | AL3 Loop → Learn adds/removes one fictional spare | AL2 1 Run Test → 4 Zones; choose NOT IN TEST to clear | 996-202-600-3 Rev03 and 996-203 Rev02; separate DXc controls. |
| Morley Dimension DX1e-20S | Level 1, 2 and 3 implemented | AL3 3 Loop → 2 Learn adds/removes one fictional spare | AL2 2 Test → 3 Zones, separate Stop All | 996-148-000-5 Rev05 and 996-147-000-4 Rev04; not ConneXion. Read-only shortcut preserves the chosen role. |
| Protec 6100 | Level 1, User and Engineer | Fictional allocation/deallocation of one prelogged spare | Zone Options → Testing on/off, one zone at a time | N93-571-87 Issue 5 §14.6; N93-572-88 Issue 12 §7.18 only. |
| Protec 6300 (Rev 6) | Normal display, User and High Security recognition | Standalone add/remove unverified; same-type exchange reference only | Configured User → Advanced Options → Walk Test; OFF clears | 93-518-18 Issue 3 Rev 6 §6.7. Older issue uses a different key label. |
| Protec 6500 | Pending | Pending | Pending | Tests log filter is not a walk test. |
| SMS SenTRI ONE | Level 1 General and Level 2 Customer; Levels 3 and 4 recognition | Not verified; operating guide does not cover Engineering and Maintenance | User → Zones; Test YES/NO then Save; Quit discards drafts | Gent/Honeywell 4188-978 Issue 1 p.21. Not the separate Weekly Test. |
| Ziton ZP3 and Fike Duonet V3 | Pending separately | Pending | Pending | Exact available level operations and exit path. |
| Fike original TWINFLEXpro V2.00 | Normal, User, Supervisor; Engineer recognition only | Not applicable: conventional zones | Supervisor Silent Test; 1.START / 2.END for selected zone | 26-1028 pp.17, 19–21; no Audible/System or bulk tests. |
| Kentec Sigma CP-A KA11080M2 | Level 1 general, Level 2 test and Level 3 recognition | Not applicable: conventional zones | AL2 Mode t → Select → Enter, then reverse | Exact Man-1138 Issue 08 §17.12; output controls not simulated. |
| C-TEC CFP704-2 AlarmSense | Level 1 general, Level 2 lamp exercise and Level 3 test | Not applicable: conventional zones | AL3 practice select/toggle; repeat to clear, then Escape Access | DFU7002020 pp.15–17 and DFU0000702; lamp test remains separate. |
| Haes Esprit Apollo UI-EAP-01 Issue 1.2 | Level 1 display, Level 2 Authorised User, Level 3 Config recognition | Single-device add/remove unverified; whole-panel Learn inert | AL2 Test Settings → Zones, then On/Off starts silent test and OFF clears | Exact 18-zone Apollo, pp.42–43 and 53–55. Not Argus, Gas or a later revision. |
| Menvier TS690 | Open, Standard, Master and Engineer recognition | Not applicable to the wired circuit-walk exercise; installer mapping not implemented | User Menu 1 → 2; ESC ends, ENT browses circuit review | Issue 02 pp.15–16, 25 and 28; Master-only log; legacy LCD only. |
| Menvier TS510 | Unset, User 1, User 2 and Engineer recognition | Not applicable to the integrated wired zone-walk exercise | User 1 → 2; zone LEDs, 0/End returns to Unset | 496525 Issue A p.9; separate display-free unit, not TS500 or remote. |
| Scantronic 9851/9930 | Pending | Pending | Pending | Model and remote keypad must match. |
| Texecom Veritas R8 | Unset, Authorised User, Engineer recognition | Not applicable to wired exercise | PROG → 06, RESET twice ends | Exact standard R8 INS036-5 p.7; LED remote and fold cover. |
| Texecom Veritas R8 Plus | Unset, Authorised User, Engineer recognition | Not applicable to wired exercise | PROG → 06, RESET twice ends | Exact R8 Plus INS046-8 pp.2, 7; Basic Log retained, not LCD. |
| Castle EURO mini | Unset, Standard, Manager, Engineer recognition | Not implemented in the documented user exercise | Walk Test → select areas; auto-completes when all demo inputs register | Exact Issue 5 pp.20, 29; physical early cancellation not confirmed. |
| Pyronix Sterling 10 LCD | Unset, Limited, Master and Engineer practice | Not implemented in the documented user exercise | FUNC → Walk Test → choose set; simulated Unset clears | RINS211-4 vintage LCD p.3; separate from ICON and no real arming. |
| RISCO Agility 4 and LightSYS Air | Pending separately | Pending | Pending | Different enclosures, Panda variants and device setup. |
| Tynetec Advent XT2 Manager | Pending | Pending; different device class | Fire/intruder walk test not applicable | Manager display functions not engineer commissioning. |
| Comelit IPNVR125A | Different CCTV roles, pending | Camera registration is a distinct exercise | Not applicable | Do not equate logs with walk test; 125A only. |
| Paxton Net2 Plus and Nano | Different software roles, pending | Controller registration is distinct | Not applicable | Wired / wireless variants; keep local fictional log. |
| Advanced ExGo EX-3001 | Read-only status and fault history only | Not applicable to this exercise | Recognition only; no suppression testing | Life-safety control; no release, inhibit, disablement or output simulation. |

Update this audit after model-specific review and testing. Do not generalise the first implementation to other models based on appearance alone.

# FINDR manual-based test builds: tester checklist

Open [Emulators](https://william2535.github.io/Findr/app/#emulator), then tap **Show experimental emulators** in the divider under the original panels. You can also open [the Test Lab directly](https://william2535.github.io/Findr/app/test-builds/index.html). Start with **Reset demo**. See the [original 35-trainer audit](capability-audit.md) for model-specific limits and steps we could not verify.

Pick a panel you know and check one route. Note any difference in the fascia, label, highlighted selection, or what a key does.

- [Advanced MxPro 5](https://william2535.github.io/Findr/app/test-builds/index.html#build/mxpro5): open Menu, check that VIEW is highlighted, and move the highlight with the arrows.
- [Notifier ID3000](https://william2535.github.io/Findr/app/test-builds/index.html#build/notifier-id3000): use Change Tabs, find Log/display/print, and open the demo event history.
- [Morley DXc1](https://william2535.github.io/Findr/app/test-builds/index.html#build/morley-dx-connexion): press OK, then 5 for Actions and 4 for View. Open Devices, then check that Back restores the highlighted row.
- [Ziton ZP3](https://william2535.github.io/Findr/app/test-builds/index.html#build/ziton-zp3): use Menu → 1 Operator → 2 Reports to display → 2 Software version. The example main panel reports 3.12.
- [SMS SenTRI ONE](https://william2535.github.io/Findr/app/test-builds/index.html#build/gent-sentri-one): use Menu → Logs, press the circular arrow to highlight Historic, then choose View. The plus and minus keys browse the records, not the menu.

- [Advanced MxPro 4 MX4200](https://william2535.github.io/Findr/app/test-builds/index.html#build/mxpro4): open Menu → VIEW → LOG, use ↓ to highlight FIRE EVENTS ONLY, and select. Check Esc returns with LOG highlighted.

- [Fike Duonet V3](https://william2535.github.io/Findr/app/test-builds/index.html#build/fike-duonet): load the sample loop fault, open Supervisor demo and choose View Logs → Current Faults. Esc should return with Current Faults highlighted.

- [Kentec Sigma CP-A](https://william2535.github.io/Findr/app/test-builds/index.html#build/kentec-sigma-cpa): Lamp Test lights all 26 lamps. Open the zone-test preview and press Select (+1) to check that the highlighted zone updates.
- [C-TEC CFP704-2 AlarmSense](https://william2535.github.io/Findr/app/test-builds/index.html#build/c-tec-cfp-alarmsense): load the zone 3 fault and silence the internal sounder. The two fault lights should stay marked as flashing. Open the lamp-test demo, press Lamp Test, and press it again to return to the fault.

- [Haes Esprit Apollo](https://william2535.github.io/Findr/app/test-builds/index.html#build/haes-esprit): Open report demo → Report → History. Use Down to highlight a different record, press Enter for its time, and use Return to get back to the Report menu with History highlighted.

- [C-TEC CAST ZFP](https://william2535.github.io/Findr/app/test-builds/index.html#build/c-tec-cast-zfp): Menu → Lamps Test shows the firmware display; view the two alarm counters separately. Open read-only AL2 demo → Display Event Log → Show Alarm Log, then check Back highlights the selected filter. The CAST menu audit is on the trainer.

- [C-TEC CAST XFP502/CA](https://william2535.github.io/Findr/app/test-builds/index.html#build/c-tec-cast-xfp): load two sample faults, then press More Information twice for the selected device and sample address. The read-only AL2 History route opens the newest event first.

- [NOTIFIER Pearl](https://william2535.github.io/Findr/app/test-builds/index.html#build/notifier-pearl): Open View Status, choose 2, then Loop 2 → Sensors → address 20 → ✓. Use * to refresh the sample and × to return. Option 3 displays the alarm count.

- [Protec Algo-Tec 6500](https://william2535.github.io/Findr/app/test-builds/index.html#build/protec-6500): open History → View By Type → Faults → Today → Accept. Exit should restore the highlighted filter. Historic Alarm Count is a separate read-only popup.

- [Advanced Axis EN 5200V](https://william2535.github.io/Findr/app/test-builds/index.html#build/advanced-axis-en): Menu → View → Next Menu → Log. Use Down to highlight Fire Events Only and ✓ to open it. Type 0074 and ✓ to read that sample entry. Escape returns with Log highlighted.

- [Original Fike TWINFLEXpro](https://william2535.github.io/Findr/app/test-builds/index.html#build/fike-twinflexpro): load a zone fault, open Normal events, and choose View Events → Current Faults. Supervisor → 5 View Logs adds four history filters.

Other playable trainers remain available, including the Veritas R8 and Menvier TS510 recognition scenarios.

After each test, try the back link. On mobile check for any clipped controls or unreadable text. Once the main app reports ready offline, test opening the lab from Emulators without a connection. The linked PDFs themselves may still need internet access.

If you find a difference, use **Copy test note** and keep the automatically included build number and add your phone/browser, sequence used, expected display, actual display, and the exact manual edition or page. Only use fictional examples; do not include codes, customer names, or system details.

All 86 packs are listed in **Manual pack coverage**. That is the review queue, not a claim that there are 86 playable builds.

### NOTIFIER ID2000 (UK Issue 4)
From the normal display, press **2 → 1 → ✓**. The date highlights first; press **✓** again and the time highlights instead. Press **×** to cancel the search. For the fictional Zone 2 sensor reading, reset the demo and press **2 → 0 → 0 → 0 → 2 → ✓ → ▲ → ✓ → ✓**. The reading is 31%. The separately loaded sample fault lights the amber Zone 4 row. Number 5 shows the sample alarm count; the greyed physical controls are recognition-only.

### Protec Algo-Tec 6300 (Rev 6, software 4.54)
From normal, press **Menu → Previous → Previous → Silence Alarms** to select Advanced Options. The centre key only selects read-only screens in FINDR. Select **Display Event Log**, leave reset on **No**, then select **All Events**. Next browses older entries; select toggles location text. Back in Advanced Options, step to **Read Analogue Data** and check that select cycles **Loop → ADD → Ch → T** and each field highlights. The manufacturer gives a different key layout for other releases.

### Morley-IAS Dimension DX1e-20S
Choose **Read-only menu exercise → 5 → ↓ → 6** to read the fictional alarm count. The selected value highlights; **×** returns to View page two. Go back to page one, then **1** to open Loop 1 directly and **↓** to compare devices. Choose **Zone fault sample**, then press the **right arrow twice** to go from the zone through its point to the location. The 20-zone photo and controls are not the newer DX ConneXion.

### Protec Algo-Tec 6100 (UK, Issue 5)
Choose **Open read-only user menu**, browse left/right to **View Alarm Count** and press **Enter**. Press Enter to return to the selected option, then move right to **View Fire Event Log**. Event 001 is newest. Press left for older sample entries. Under **Show two-zone fire**, Enter opens the sample device details. The centre blue key is read-only; there is no code or panel control simulation.

### Tynetec Advent XT2 Manager’s Display Panel
Open **Event Log**, change **Flat ID** to **Demo Flat B**, then tap **Refresh**. The list stays put until Refresh, then shows one sample smoke-alarm entry. **Clear Filter** restores the list. **Show sample calls → Alarm Status** compares red new and yellow already-accepted calls without answering them. **Flat Status → 9–16 → More information** opens a fictional flat. Settings, Notice Board and the mode slider are not interactive.

### Menvier TS690 Networker LCD
Choose **Open read-only User Menu 2 → 9 → A → A → B** to see the sample circuit label. **C** returns towards newer entries, and **ESC** three times returns to SYSTEM OPEN. Closing the keypad cover prevents key input while leaving the LCD visible. Under **Simulate mains loss** a ring indicates the green Power light would flash.

### Scantronic 9851 with 9930 LCD
Choose **Show demo mains fault → Restore demo mains → Open read-only log exercise → 5**. **1** selects the earlier sample fault, **✓** shows its timestamp and **×** leaves the log. **3** moves back towards newer entries. The original Scantronic i-on emulator is separate.

### Texecom Veritas R8 Plus LED
Choose **Open read-only Basic Log menu → 4 → 1**. Zone 6 has the ring for the first recorded zone; zones 2 and 8 are steady. **RESET → 4 → 7** displays the oldest fictional example. RESET twice returns to overview. The training message is separate from the physical LED remote, which has no LCD.

### Pyronix / Castle EURO mini (legacy green LCD)
Start **Open authorised log exercise → YES → YES**. **B/D** browse the fictional history, **C** shows area and user context, and **NO** twice leaves the exercise. Use **Show information waiting** and **Show sample mains fault** to compare the flashing-marker Alert lamp with the steady Fault lamp.

### Pyronix Sterling 10 (older LCD, not ICON)
Select **Open read-only event log exercise → ▲**. The highlighted row becomes **INTRUDER ALARM** and the cursor below shows entry 2 of 3. Use **▼** for the newest record or **FUNC** to leave. After selecting **Demo: Mains (AC) failure**, check that the display says **Power Fail**. The blue legacy keypad cover can be closed and reopened.

### Texecom Veritas R8 (standard, LED)
Toggle demo zone 8, then choose **Open sample alarm history → 1**. Zone 3 has the first-zone ring and zones 5 and 7 stay steady. Press **RESET → 7** for the oldest sample, or **RESET** twice to return to the open-zone exercise with zone 8 still lit. The standard R8 has its own manual and build, separate from the R8 Plus.

### Menvier TS510 (integrated LED keypad)
Choose **Open sample event history → 8** for the newest sample and check that zone 3 is lit. **1** moves to the oldest sample, and **0** returns to the prior status. Try **Simulate monitored line problem** for a flashing ring around CALL ENGR. The green LCD TS690 is separate.

### Orisec W-CP-40K (physical keys)
Open **Sample System Event Logs**; use **Down → Enter** for the mandatory samples. Press **Back** and check that the same choice stays highlighted. **Down → Enter** opens the separate chime history, with the zone number and label on different lines.

### RISCO Agility 4 (UK cabinet with wireless Panda)
Compare **Simulate an AC fault** and **Simulate a low battery fault** on the cabinet's Power light. Open **Read-only Panda exercise → Event Log → OK**, and press the upper scroll key to see the earlier fictional AC fault. The **gear/return key** goes back to the highlighted view.

### RISCO LightSYS Air (voice-style cabinet with Air Panda)
Select **Simulate communication trouble**, then **Open read-only LightSYS Air menu → View → Trouble**. Check that the bottom cabinet light has the flash marker while the Panda shows **Comms trouble**. Press the **gear/return** key, choose **Alarm Memory**, and check that Back preserves the highlighted choice. **Event Log** is a separate view.

### Comelit IPNVR125A (IP100 recorder)
In **System → Device Log**, set **Main Type: Exception**, **Sub Type: Video lost** and **From: 12 September 2026, 14:20**. Press **Search**, then select the remaining **14:32** row. It should highlight and show **Channel 2**. An end time before the start time should show an error. The monitor has read-only Stream Info and HDD status views too.

### Paxton Net2 Plus (682-493 yellow board)
Set **Server connected · 10 Mbit/s**, then **Open sample Net2 Events**. Search **Workshop**, select **10:18**, and check the row highlight. **Clear** restores the newest **10:24** Reception record. Choose **Reception** in the Door filter for two sample rows. The amber Server Link stays visible during the exercise.

### Paxton Net2 Nano (654-772 plastic cabinet)
Choose **Show: Net2Air activity shown**. The light beside **Net2Air** is blue while the green **OK** heartbeat has a ring. Open **Sample Net2 Events**, select **Workshop** from Door, then select the **10:14** row. Switch to **Show cabinet exterior** and back: the selected sample should remain highlighted.

### Advanced ExGo EX-3001 (status and history only)
Press **Next sample** twice, then **▼** to highlight the second fictional fault. Choose **Open sample fault history**, press **▲** for an earlier record, then **Return to the sample status**. The second fault should still be highlighted. Only the read-only navigation arrows respond on the illustrated panel.

### W-CP-40K practice modes and walk test
Switch to **User mode** and check that System tests and the event-log shortcuts are unavailable. Switch to **Manager mode**, scroll to **System tests → Walk test zones**, and simulate each demo detector. **Back** ends the test. Opening it again starts the counter at zero. In **Engineer mode**, open **Setup Wireless Zones**, go to the demo ID slot, and use the sample learn button to add one fictional PIR. Removing it on this exact variant is still unverified.

### Eaton Cooper CF3000 (UK touchscreen)
Choose **Show two sample faults**, tap **Faults 2**, and use **▼** to select the store room in Zone 7. In **Open sample View Log**, choose **Fault → Oldest** to highlight the north lobby first. **Restore** narrows the demo list to the incoming restore sample. Changing the history query does not change the panel's status.

### More experimental trainers

- [Tunstall CareAssist](https://william2535.github.io/Findr/app/test-builds/#build/tunstall-careassist): open sample Alarm History → View Locally. Next demo field reveals Demo lounge. Right moves to the next record.
- [Simplex 4100ES colour touchscreen](https://william2535.github.io/Findr/app/test-builds/#build/simplex-4100es): load fictional trouble and supervisory activity. Check TRBL 2, then Menu → Trouble Log for its reference label.
- [AXIS A1001](https://william2535.github.io/Findr/app/test-builds/#build/axis-a1001): filter the Event Log to the lobby and card topic. Apply filters should narrow four rows to one. Expand the remaining row.
- [Hikvision iDS-7208HQHI-K2/4S](https://william2535.github.io/Findr/app/test-builds/#build/hikvision-ids7208hqhi-k2-4s): Camera 3 has no sample recording for the starting date. Choose 2 December and the 10:45–10:53 range, then move the timeline to 10:46.
- [Hochiki FireNET Plus 1127](https://william2535.github.io/Findr/app/test-builds/#build/hochiki-firenet-plus): select read-only Level 3 and open the sample Trouble history. The second record should show 2 of 2. Exit returns to Trouble.
- [Vanderbilt SPC Comfort keypad](https://william2535.github.io/Findr/app/test-builds/#build/acre-vanderbilt-spc-comfort-keypad): switch to User mode, select Event Log and choose the 2 December demo date. Next demo event shows 14:41 while the newest event stays at 15:05 on the bottom line.

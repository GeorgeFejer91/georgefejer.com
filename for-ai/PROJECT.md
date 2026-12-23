# Academic website

The root homepage is George Fejer's public academic profile. The site is served as static files through the existing GitHub Pages setup. Keep the homepage, academic assets, and the presentations index within their established paths.

## Current goal

Give the profile a black background and white text, replace duplicate menus with one ordered stretch index, and add a page where future academic presentations can be hosted.

- [x] Replace the homepage navigation with Profile, Research, Presentations, and Contact. Keep existing section IDs and academic content.
- [x] Add the presentation index at `Academic/presentations/` and document how to add a PDF or an HTML deck.
- [x] Pin and use Pretext to measure the four navigation labels. Verify keyboard navigation, text reflow, and the presentation round trip in a rendered browser.

## Verification and handoff

Run `py -3.12 for-ai/check_academic_site.py` with Python Playwright and its Chromium installed. The check starts a local HTTP server for the static site. Pass `--screenshots <directory>` to save previews.

On 2026-11-08, Chromium 148 passed ten viewport pairs from 320 by 568 to 1920 by 1080, including a short landscape viewport and both sides of the stretch breakpoints. The check covered menu spacing and anchors, no internal overflow, the four Pretext measurements, a long label's reflow, 200% text size and custom text spacing, keyboard focus and native fragment links, and the presentation page round trip with and without JavaScript.

The refresh is based on `origin/main` at `2d86262` in the isolated `codex/academic-site-refresh` worktree. The primary checkout has unrelated staged changes. The next content task is to add a presentation using the [repository instructions](../README.md#academic-presentations). Publish only through a separate authorized action.

For UI work, start with [SKILLS.md](SKILLS.md).

## Humboldt presentation handoff

- [x] Prepare and check the archive entry for Altered States of Viscereality.
- [x] Save and verify all 12 transfer files locally. Verified the six GLB headers and the archive integrity of the six PowerPoint files.
- [x] Verify the final PowerPoint package and its embedded media. The 35-slide deck contains 66 embedded media files and has SHA-256 `39e4f7134549f2ee5756e1456f575dc6c08f27cfe31780894bc639c85dda1d4c`.

GitHub verified the uploaded asset against the local SHA-256 and byte count. The archive entry links to the final PowerPoint on the Humboldt release. Keep the original slides and supporting assets with the local transfer.

## Humboldt online presentation

The archive links to `Academic/presentations/humboldt-viscereality/` for browser playback and retains the verified PowerPoint download. Desktop PowerPoint rendered all 35 slides and all 34 original object Morph transitions at their source durations. The export used an unsaved copy. It added playback cues for the videos on slides 19 and 22, which are triggered manually in the original deck.

The 1080p H.264/AAC web file is 80,687,128 bytes and runs 15 minutes 7 seconds. `slides.js` maps the entry, settled frame, and stop for each slide. The cues were aligned with PowerPoint's own slide stills and checked against the rendered motion and all five video segments. The browser plays the rendered animation sequence. Use the PowerPoint download for editable objects and manual animation cues.

The site check covers the archive link, keyboard advance, the automatic stop, slide jumps, reduced motion, and narrow layouts. Its local server supports MP4 byte ranges to exercise the same seek behavior the hosted player needs.

## Humboldt interactive website deck

The presentation archive opens `Academic/presentations/humboldt-viscereality/live/` by default. Like Creations of Ra, it renders independent layers in a browser stage and plays each embedded clip in its own video element. The desktop render and original PPTX are still linked. The interactive player fetches the assets and embedded clips for each slide as needed.

Desktop PowerPoint exports the base artwork and transparent object layers from the verified final deck. The manifest records the source slide order, Morph durations and explicitly paired object names. The browser also pairs unambiguous repeated images and text. It moves paired objects with Web Animations and fades other layers. It preserves the 18 click groups and five independent videos. The source video parked off the slide canvas on slide 22 is accessible through a demonstration dialog. The 3D model appears as its PowerPoint preview. The browser recreates the motion with web transforms. The PPTX retains Microsoft's native playback.

On Windows with desktop PowerPoint, pywin32, Pillow, NumPy and FFmpeg, run `py -3.12 for-ai/export_humboldt_live.py SOURCE_PPTX NEW_OUTPUT_DIR` with the current release PowerPoint. The exporter uses PowerPoint to render static art and object layers, and extracts the source media and hyperlinks. Verify the asset inventory and run `py -3.12 for-ai/check_academic_site.py` after replacing the live page's `deck/` files with the completed export.

The current interactive edition has 37 slides. Slide 29 links to BeAnotherLab's Library of Ourselves and slide 37 closes the talk. The November 9 PowerPoint release asset has 154,499,042 bytes and SHA-256 `df9574c1b04eac10a793f193045b85886181069cf8a3e83fea24bdbc0a7da583`. The earlier 35-slide desktop recording remains available as a separate reference.

The browser check covers every adjacent Morph pair in both directions, the named embodiment objects, the speech samples, click-to-play video, the zoom cue, the Library hyperlink, the YouTube embed and fallback link, the breathing loop, full screen, reduced motion and reflow. Animated GLB models are rendered locally with Model Viewer 4.1.0. The static model on slide 24 uses its original PowerPoint render. The PowerPoint keeps native Microsoft Morph and the website animates its exported objects using the Web Animations API.

The remote uses the vendored BRSP/1 core and VDO.Ninja SDK 1.5.5. The discovery room publishes random beacon IDs. A private QR code or copied link carries the session secret, and the private data channel grants only `presentation.navigate`. The presenter applies previous and next commands, then returns the current slide and cue. Both browsers load their own slide and media assets from the site. QR Code Generator 2.0.4 runs locally.

Run `py -3.12 for-ai/check_academic_site.py --remote` to also exercise signaling with two isolated Chromium contexts. The November 9 local run discovered the beacon, paired, applied both commands, mirrored host navigation and disconnected over a direct WebRTC route. The animated model preview confirmed both clockwise stroking clips playing. Physical-phone camera scanning and TURN relay remain unqualified.

GitHub Pages deployed `118d7a26c3f3e1af1eceee5d445bcd453fbcb3f2` from `main`. The live URL passed the same 36 forward and 36 reverse transitions, the two-context direct WebRTC check, and an independent load of the YouTube player. The served HTML, scripts, SDK and deck manifest matched the committed bytes. The public PowerPoint download returned the verified release size. The next optional qualification is a physical-phone scan across two devices.

## Family history archive · 23 December 2026

[The family tree](../Hobby/family-tree/index.html) is an independent section at [georgefejer.com/Hobby/family-tree/](https://www.georgefejer.com/Hobby/family-tree/). The homepage and academic presentation routes remain unchanged. The owner authorized publication of the historical research, newspaper scans and tree. The working genealogy repository is separate. Rebuild the public data from the GEDCOM and reviewed media catalogue there. Copy only the chart, styles, scripts, GEDCOM and reviewed archive files into this section.

- [x] Build a single tree from the GEDCOM. The new view has 290 profiles, 121 family groups, 176 sources, 63 images and 35 newspaper PDFs. Each person has one position. Search reveals the route to a person. The timeline retains the household filters and dated events. The main marriage links the Fried and Szőllősy families. Uncertain connections keep their labels.
- [x] Document the Beer, Kuffler, Róth and Goldner families and the Mandel and Mándy branches. Keep both records for Ilona Beer’s murder in 1944. The death date conflicts. Her sister Margit Beer married Tivadar Szőllősy. Nine profiles now have Shoah annotations. A Debrecen gravestone supports Regina Békés’s likely survival. Retain the conflicting memorial entry.
- [x] Include the locally bundled Pretext 1.0.0 script and MIT licence when synchronizing the tree. The genealogy project at revision `8ab2d13` has the locked build, UI checks and sources. Rebuild there first. The academic landing page has its own sizing code.
- [x] Chromium 156 verified all 283 nodes, opening and collapsing branches, keyboard navigation, married names, nine Shoah annotations, direct links, gallery decoding and GEDCOM download. Local checks covered 320–1440 CSS pixels, portrait and landscape, doubled text and increased spacing. The academic suite passed ten viewport pairs. No physical phone test.
- [x] Support compact navigation, touch search, a full-screen profile with family and image shortcuts, and gallery swipes. Touch emulation passed on Chromium 156 and WebKit 27.2 at 320×568, 360×800, 390×844, 412×915, 430×932, 568×320, 844×390 and 932×430. Each covered normal and doubled text and a spacing override. Tested gallery swipes in Chromium.
- [x] Add a family chart, ancestor fan and connection paths. Selecting a person changes the focus. Each view has zoom controls, keyboard navigation, a text list and SVG export. The [five-page PDF](../Hobby/family-tree/archive/charts/Fejer-family-charts.pdf) links to the interactive charts. To regenerate it and the five SVGs, run `npm run bundle` and `py -3.12 export_charts.py` in the genealogy project.
- [x] Check all 283 profiles in each of the three diagrams at 320, 390 and 1280 pixels. Touch navigation and enlarged text passed in Chromium and WebKit at 320×568, 390×844, 844×390 and 1280×920. The GEDCOM passed reciprocal link checks. All five PDF links have matching charts. The chart lists and SVG descriptions preserve the name variants for each relative. Verified 485 name entries across 283 profiles, including both the earlier surname and the married name for Otília.
- [x] Record the artist József Mandl (Mandel) in the Mandel family. The ELTE register gives his father and birth date. Keep the 1944 death year separate from any conclusion about the cause.
- [x] Add the [Bükkösd branch](../Hobby/family-tree/archive/research.html#bukkosd) through Thyra Mándy and Ferenc Jeszenszky. Keep the two cousins called Ferenc separate. Four 1933 and 1934 wedding photographs now link to profiles from the album. Regenerate the wide Mándy diagram and printable booklet with the six grandchildren.
- [x] Check the GEDCOM for reciprocal links, cycles and retained names, sources, media and family links. Verify all 1,863 chart layouts in Chromium and the two mobile browsers on the wedding gallery, search for Hanna and return to the tree. The additional name comparison against the Holocaust compilation found no new confirmed identities.
- [x] Arrange the tree by the earlier birth of each couple. Show undated households with an open circle and place parents before children. Connect only recorded parents. Show the difference between a marriage, a marriage report and unverified marital status. Provide [the Fejér line](../Hobby/family-tree/#line) and [the timeline](../Hobby/family-tree/#timeline) with 256 events spanning 1710 to 1986. The timeline opens the 1889, 1898, 1907 and 1914 notices and three wedding photographs from 1933.
- [x] Add the doctor's two publication bylines, their sources and the corresponding name forms. Keep the fictional name separate. Regenerate the chart booklet with spouse links in earlier generations.
- [x] Verify that the order of the 283 unique people respects all parent links and household dates. Check the 23 dated marriage entries, opening the wedding notice and photographs, phone reflow at double text size, navigation, and the GEDCOM references. Local tests covered Chromium and WebKit at 320, 390, 844 and 1280 pixels. Recheck the public tree and dated views after the main branch deploys.
- [x] Add 76 historical profiles, 31 source entries, eight document excerpts, a 1918 portrait of Béla Gerenday and six newspaper issues verified against the Hungarian Electronic Periodicals Archive. [The Gerenday branch](../Hobby/family-tree/archive/research.html#gerenday) reaches 1710 through Alice’s marriage. Give siblings with the same name separate year labels.
- [x] Connect Olga’s husband Ignác Bettelheim to the Balla surname under 70574/1920. [The brothers’ records](../Hobby/family-tree/archive/research.html#bettelheim) establish the deaths of Ignác and Jakab in the Shoah. Preserve both dates for Ignác. Keep Alice’s cause of death open. Compare all 283 profiles against the Elődeink text. The new name matches are too early to be the people in those entries.
- [x] Put every name and its explanatory note together above the events in a person’s profile. Open the sources for any individual spelling in place. Verified every profile and all 485 name entries on Chromium and WebKit at 320 and 390 CSS pixels with normal and doubled text. The profile revision on genealogy main is `bab1047`.
- [x] Make the [connected tree](../Hobby/family-tree/index.html#tree) the default. Branch controls reveal and fold households. Both parents share a connector only when supported by the evidence. Include the Dagre and Graphlib licences when copying the offline bundle. Chromium and WebKit at 320, 390, 844 and 1340 CSS pixels verified the 290 unique positions, each parent and spouse, branch controls, zoom, full screen, overview and married name search. Chromium also passed touch pinch, drag and mouse wheel tests. Checked all 2,610 chart, fan and connection layouts at three widths.
- [x] Identify [Kornélia Fried](../Hobby/family-tree/archive/research.html#kornelia) as József’s daughter and Károly Weisz’s wife. Keep both Weisz and Weiss. The register lists establish December 1907. The announced day awaits civil confirmation. Check all 489 name entries and repeat the comparison against the memorial compilation. No new wartime identification resulted.
- [x] Make the full tree usable on phones. Fit spreads the generations and a tap zooms to a family. Zooming in reveals dates, then additional names. Hebrew and married-name searches open a path to the match. Tested touch navigation, branch growth, collapse, full view, single-household zoom and searching for Regina Kohn in Chromium and WebKit. All 290 people have one position. No physical phone test.
- [x] Document the [Debrecen branch](../Hobby/family-tree/archive/research.html#debrecen), seven new people and two distinct couples in Amália Nagy’s notice. Add eleven excerpts, eight newspapers and fifteen links to original cemetery photos. Verified the fifteen external photographs and internal archive links and all GEDCOM family references. Checked the 528 names and search variants against the local Holocaust index. The four hits among the seven additions concern relatives of named victims.
- [ ] Seek the civil death entries for Regina Frankovics (5 December 1959), Erzsébet Békés (18 January 1913) and Dr. Sándor Békés (15 September 1900). Check original Arolsen records for Kálmán and Ágnes when the viewer responds.
- [ ] Seek the Debrecen marriage entry for Kornélia and Károly, her mother and his parents. The 1902 engagement is documented separately.
- [ ] Seek [Cornell Emery’s will](../Hobby/family-tree/archive/research.html#kornel), passport application 411655 on M1490 roll 2508, New York death certificate 60706 of 1929 and trust file. The Westchester index timed out. Keep Kornél separate pending proof. Check the original 1930 Miskolc notice for the spelling of Móric’s wife and the widowed Ilona. Full newspaper scans there require access.
- [ ] Compare the 1919 family notice cited by Ernyes, the Bükkösd marriage entry and the 1991 death notice. Check the different Anna Jeszenszky marriages against original records. Resolve the 1934 wedding caption conflict before assigning the bride to a family.
- [ ] Check the original surname decrees and civil register films, the unresolved survivor card, the mothers left open in the tree and evidence for Gabrielle’s birth family. Keep private scans, mailbox information, identifying details of living relatives and unverified parent links out of the public tree.

Pages served the connected tree at `21f5139` on main before the phone overview and Debrecen updates. The new archive follows genealogy main at `8ab2d13`. After each update check the latest Pages build and compare the public files with the committed files.

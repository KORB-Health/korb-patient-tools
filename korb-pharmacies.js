/*
   KORB HEALTH — SHARED PHARMACY & STATE LAYER

   One source of truth for which pharmacy ships where, which is preferred where,
   and what each one is used for. Extracted from korb-glp1-data.js on 2026-09-11
   because the same facts were being restated in korb-dosing-data.js, the Add-On
   Clinical Reference and the provider tools, and they had drifted:

     - The Add-On Clinical Reference published FarmaKeio's PREFERRED list as its
       SHIP-TO list, wrongly excluding AZ, FL, NV and TX.
     - The Women's Health Clinical Reference said Belmar is not used for women's
       testosterone. It is, everywhere except Texas.

   PREFERRED IS NOT THE SAME AS SHIPS-TO. Preferred states are a GLP-1 routing
   default and are overridable. Ships-to is licensure and is not. Do not collapse
   the two. Confirmed with Don Stevenson 2026-09-10.

   2026-09-11 — GREENWICH CHANGE. Two separate things happened on the same day
   and they should not be collapsed into one:

     1. Greenwich stopped shipping to AR, CA, IN, NH and WA. That is licensure,
        it is not overridable, and because Premier cannot ship to any of those
        five either, Functional Health & Longevity is now closed in all five.
        The FH&L state lists live in korb-dosing-data.js.
     2. Greenwich GLP-1 is retired outright, in every state. Not California
        only. All tirzepatide moves to Belmar. Greenwich is a peptide pharmacy
        now and nothing else.

   2026-09-12 — GREENWICH ROSTER LOADED FROM THE PHARMACY'S OWN NOTICE.
   Greenwich's customer letter of 11 Sept 2026 (Kelli Gay, Director of
   Strategic Account Support) is the source. Greenwich stopped relying on
   central-fill arrangements with affiliated pharmacies after Board of
   Pharmacy guidance in Texas and other states, so from 11:59 pm on 11 Sept
   it dispenses ONLY into the 23 states where it is itself licensed:

     AK AZ CO FL HI IA ID KS MA MD ME MO MT NE NY OH OR PA RI TX UT WI WY

   footprint and footprintExcludes below are now that list exactly. Applications are
   pending in the uncovered states and Greenwich expects to substantially
   resume within 30 to 60 days.

   WHAT THIS ACTUALLY COSTS KORB. Premier fills peptides across its own
   38-state footprint, so most of what Greenwich dropped is covered:

     1. NEWLY WITHOUT A PEPTIDE PHARMACY — AR, CA, IN, NH, WA. Five states,
        not eight. Premier is not licensed in any of them either. These are
        the only states this change closed, and the only ones on the restore
        clock. Recorded as a PAUSE: documents say temporarily unavailable
        with the restore window, never discontinued.
     2. ALSO LOST GREENWICH BUT ALREADY CLOSED — AL, MN, SC. Every one was
        out of the peptide program before this happened (AL and SC as
        compliance exclusions, MN from Phase One). The prior reason governs,
        and none of the three reopens when Greenwich comes back, so none is
        on the restore clock. Named for the record only.
     3. SINGLE-SOURCE GREENWICH — AK, HI, IA, ID, MA. Greenwich ships here
        and Premier cannot, so there is no backup. IA and ID are the two
        that are open and taking patients and carry a provider-facing
        caution. AK, HI and MA are already closed for other reasons.

   The FH&L closed list is unchanged at 18 states and matches the peptide
   program notice Ops sent on 11 Sept. GLP-1 is untouched: all 50 states and
   DC are still served by Premier, Belmar and FarmaKeio.

   WHAT CHANGED IN 1.4  (2026-09-15) — open item 2, the pharmacy x program reshape

     The flat shipsTo could hold one answer per pharmacy, and Greenwich has two:
     it ships peptides and it does not ship GLP-1 at all. That is why this file
     and korb-glp1-data.js disagreed for four days while both were internally
     consistent.

     A pharmacy now carries a LICENSURE FOOTPRINT, which is one fact and does not
     vary by program, plus a `programs` block giving each program a status and,
     where it genuinely differs, a narrowing:

       footprint          where the pharmacy may ship at all
       footprintExcludes  permanent exclusions from that licence
       programs.<x>.status    active | retired | not-offered
       programs.<x>.excludes  states this PROGRAM does not reach, inside the
                              footprint. Rare. Use only for a real per-program
                              difference, never to restate the footprint.

     The alternative shape, a full state list per program, was rejected: it would
     write Belmar's 51 states four times inside the one file whose purpose is
     that a fact appears once.

     Effective coverage is COMPUTED, never stored: statesFor(pharmacy, program)
     applies the three gates in order. Nothing can drift from the footprint it is
     derived from because nothing is copied from it.

     Every list was verified to reproduce the old data exactly before this was
     written: 12 active pharmacy x program combinations, all matching.

     Greenwich is an ordinary pharmacy in this shape, with footprint 23 and GLP-1
     retired. A first attempt modelled its 23 states as a commercial PAUSE
     narrowing a 46-state footprint. That was wrong and the header above says so:
     Greenwich ended its central-fill arrangements with affiliated pharmacies and
     now dispenses only where it is ITSELF licensed. The 46 was reach through
     affiliates, never Greenwich's own licence, and it survives only as a stale
     copy in korb-glp1-data.js that open item 3 removes.

     New: crossCheck(), which compares this file against the program files that
     still carry their own copy. selfCheck() validates this file against itself
     and could never have caught the Greenwich split. Run `node check-pharmacies.js`.

   VERSION: 1.4   CREATED: 2026-09-11   UPDATED: 2026-09-15
   OWNER: Director of Clinical Operations
*/

var KORB_PHARMACIES = {
  meta: {
    version: "1.22",
    created: "2026-09-11",
    updated: "2026-12-17",
    owner: "Director of Clinical Operations",
    derivedFrom: "korb-glp1-data.js v2.15",
    note: "Products live in the per-program files. This file holds pharmacies and states only.",
    changelog: [
      "2026-12-17 (v1.22): TESTOSTERONE IS TEXAS ONLY. EMPOWER RETIRED. Don Stevenson, PA-C, 2026-12-17: KORB is closing its California office address, holds no California DEA registration, and prescribes no testosterone outside Texas. Testosterone, men's and women's, is Texas only, prescribed by Don. Empower Pharmacy, which existed in this file only for California male TRT, is retired: top-level status and programs.trt.status are retired, so statesFor('empower', 'trt') returns nothing and korb-mens-data.js routes TRT to Texas (Premier) alone. The California CURES entry is removed from pdmp, because no state outside Texas offers a controlled substance; the Texas entry is unchanged.",
      "2026-12-07 (v1.21): NOVOCARE TEBRA SEARCH TIP. Don, 2026-12-07: Novocare is not EPCS certified, so it does not appear in Tebra's Find a Pharmacy while the EPCS Certified box is checked. New field tebraSearch on novocare, printed in the dispensing pharmacy box of the generated brand references and in the GLP-1 Provider Reference tool.",
      "2026-12-07 (v1.20): NOVOCARE MOVED TO BOISE. Don Stevenson, PA-C, 2026-12-07: brand Wegovy prescriptions sent to the Orlando listing (now 'NovoCare Legacy' in Tebra, CoAssist Pharmacy) were being bounced to an unrelated compounding pharmacy. Novo's prescriber page (novocare.com/hcp/delivery.html, read 2026-12-07) names Lifefill I, LLC d/b/a Novocare as the prescribe-to pharmacy: 12639 W Explorer Dr, Ste 125, Boise, ID 83713, phone (866) 898-9368, fax (855) 251-0222, NCPDP 1311961, NPI 1225959968. dispensingName, address1, cityStateZip and phone updated; fax, ncpdp, npi and a doNotUse note added. Do not send to NovoCare Legacy.",
      "2026-11-27 (v1.19): FARMAKEIO ADD-ONS ON HOLD; NO ADD-ONS IN ARKANSAS. Don Stevenson, PA-C, 2026-11-27: FarmaKeio is used for Arkansas semaglutide and tirzepatide injections, and it is the only pharmacy that ships to Arkansas; nothing for Arkansas goes to Premier, Belmar or any other pharmacy. FarmaKeio add-ons stay out until KORB decides on them, so farmakeio.programs.addons is retired and statesFor('farmakeio', 'addons') is empty. KORB_Optimization_Products.html drops the Arkansas FarmaKeio checkbox and shows no add-ons for Arkansas. FarmaKeio GLP-1 in Arkansas is unchanged. WOMEN'S HEALTH IN ARKANSAS, same day (Don): local pharmacy only. belmar.programs.womens excludes AR, and korb-womens-data.js routes Arkansas to the patient's own pharmacy for commercial products; no compounded hormones in Arkansas until KORB says otherwise.",
      "2026-11-25 (v1.18): GREENWICH RETIRED IN EVERY PROGRAM. Greenwich Rx issued a voluntary nationwide recall of its compounded sterile products on 2026-11-20 (potential lack of sterility assurance). Effective 2026-11-25 KORB sends nothing to Greenwich in any program (Don Stevenson, PA-C). Greenwich status is now retired and programs.peptides is retired, so statesFor('greenwich', any program) is empty and no tool can offer it. GLP-1 was already retired here on 2026-09-11. FH&L peptides go to Premier only. Every open FH&L state was already routed to Premier, so no open state changes pharmacy; AR, CA and WA stay closed because no KORB peptide pharmacy is licensed there, and the 30 to 60 day Greenwich restore framing is withdrawn. The footprint is kept as a record of the licence. selfCheck() no longer requires a retired pharmacy to offer an active program, and crossCheck() now fails if korb-dosing-data.js prescribes from a pharmacy whose peptide program is not active.",
      "2026-11-19 (v1.17): MISSISSIPPI WOMEN'S HEALTH TO BELMAR. Don, 2026-11-19, on review of the Women's Health tool: Premier womens excludes MS, so Mississippi routes to Belmar for Women's Health as it already does for GLP-1 and peptides. Premier's MS licence is non-sterile only and the Women's Health products are non-sterile, so Premier could fill them; this is Don's choice of one pharmacy per state, not a licence fact. Women's Health: Premier 40 states and DC, Belmar only in AL, AR, CA, HI, MA, MI, MS, SC, VA, WA.",
      "2026-11-19 (v1.16): PREMIER LOSES MICHIGAN AND MASSACHUSETTS. Premier weekly, 2026-11-18 (Miguel Sanchez): Premier is no longer licensed in Michigan, which now requires NABP accreditation, and it has switched Massachusetts off in its portal after another telehealth company sent scripts for states it is not licensed in; Massachusetts orders already received were filled, future ones go elsewhere. MI and MA removed from the Premier footprint and preferredStates and added to footprintExcludes; Belmar preferredStates gains both. The Michigan licencePending caution is removed: the answer came. Every program on the footprint follows, as with Virginia on 2026-10-16: GLP-1 and Women's Health route MI and MA to Belmar; add-ons and peptides can no longer reach them through Premier. Premier 41 for GLP-1, Belmar 9 (AL, CA, HI, MA, MI, MS, SC, VA, WA), FarmaKeio 1 (AR). Effective 2026-11-19 (Don). Don Stevenson, PA-C.",
      "2026-11-12 (v1.15): PRESCRIPTION MONITORING DATABASES. pdmp holds the name and login link of each state's prescription-monitoring database, for the states where KORB writes a controlled substance (testosterone, TX and CA). Moved here from korb-mens-data.js so the Men's and Women's Health provider tools read one entry; both show a button per state. Texas link from Don. California is CURES, run by the California Department of Justice; Don opened the link and confirmed it the same day. selfCheck fails if a state where any pharmacy offers TRT has no database or no https link. No pharmacy, footprint or routing changed. Don Stevenson, PA-C.",
      "2026-10-29 (v1.14): PREMIER GAINS MASSACHUSETTS. Premier confirmed 2026-10-29 that it can send sterile products to Massachusetts, for existing and new patients (Don). The 2026-10-15 licence list had shown MA as non-sterile only, which is why it was held back. MA added to the Premier footprint and preferredStates and removed from footprintExcludes; Belmar preferredStates loses MA. Every program on the footprint follows: GLP-1 and Women's Health route MA to Premier, add-ons and peptides can reach it. Premier 43 for GLP-1, Belmar 7. FH&L stays closed in MA: it is in korb-dosing-data.js unavailable for provider coverage, not for a pharmacy, and is not changed here. Don Stevenson, PA-C.",
      "2026-10-28 (v1.13): ARKANSAS GLP-1 BACK TO FARMAKEIO. Belmar cannot collect payment from KORB for Arkansas prescriptions: Arkansas only lets it collect from the patient (Don, 2026-10-28). FarmaKeio programs.glp1 is active again and its preferredStates is AR; Belmar preferredStates loses AR. The GLP-1 routing rule that sends Arkansas to FarmaKeio lives in korb-glp1-data.js; this file only records the pharmacy fact. Injectable semaglutide and tirzepatide only: FarmaKeio oral semaglutide stays retired. Women's Health and add-ons in Arkansas still name Belmar and are NOT changed here; the same payment limit may apply, flagged to Don. Don Stevenson, PA-C.",
      "2026-10-22 (v1.12): PREMIER GAINS NEW HAMPSHIRE. Licence NR2802, expires 2028-10-21 (Miguel Sanchez, Premier, by email 2026-10-22). NH added to the Premier footprint and removed from footprintExcludes; Premier preferredStates gains NH and Belmar loses it, so NH GLP-1 and Women's Health route to Premier. Premier 42 for GLP-1, Belmar 9. FH&L still lists NH as closed for no pharmacy, which is no longer true; that is Don's call and is not changed here.",
      "2026-10-22 (v1.11): FARMAKEIO OUT OF GLP-1; MISSISSIPPI TO BELMAR. FarmaKeio programs.glp1 retired (add-ons untouched, a separate decision). Premier glp1 and peptides exclude MS: its Mississippi licence is non-sterile only and injections are sterile. GLP-1 routing is now Premier wherever it can fill, Belmar everywhere else: Belmar preferredStates widened from CA to the 10 non-Premier states (AL, AR, CA, HI, MA, MS, NH, SC, VA, WA); Premier preferred drops MS; FarmaKeio preferred emptied. Don Stevenson, PA-C.",
      "2026-10-16 (v1.10): PREMIER LOSES VIRGINIA. Premier is no longer licensed in VA and would need an NABP inspection to return (Miguel Sanchez, Premier, by email 2026-10-16). VA removed from the footprint and added to footprintExcludes, out of Premier preferredStates and into FarmaKeio preferredStates. Every program on the footprint follows: GLP-1 VA routes to FarmaKeio, Women's health VA routes to Belmar, and Functional Health & Longevity CLOSES in VA because Premier was its only peptide pharmacy there (korb-dosing-data.js v2.16, Don 2026-10-16). The same email confirmed Connecticut renewed to 2027-08-31 and Colorado to 2028-10-31, recorded in licenceExpires. Michigan renewal is still being checked: MI stays on Premier on Don's call and carries a licencePending caution that the GLP-1 routing pages print. Mississippi non-sterile-only from v1.8 is still open. Don Stevenson, PA-C.",
      "2026-10-16 (v1.9): GLP-1 ROUTING, PREMIER FIRST WHEREVER IT SHIPS. Premier preferredStates is now its whole GLP-1 footprint, 43 states; FarmaKeio preferredStates is the 7 Premier cannot reach (AL, AR, HI, MA, NH, SC, WA); Belmar stays CA. No footprint changed. The typed copy of the GLP-1 routing rule under states.routing was DELETED: nothing read it, the rule lives in korb-glp1-data.js, and it would have gone stale the next time Premier gained a state. Don Stevenson, PA-C.",
      "2026-10-15 (v1.8): PREMIER GAINS FIVE STATES. Alaska, Idaho, Iowa, Indiana and Minnesota added to Premier's footprint and removed from footprintExcludes, from Premier's current state licence list (States licensed.xlsx, sent by Don). Premier now ships to 43 jurisdictions including DC. Every program on the footprint follows: GLP-1, peptides, add-ons and women's health (Premier is the women's default wherever licensed, so these five move from Belmar to Premier). TRT stays Texas only. Three things on that list are NOT applied and wait for Don: Mississippi and Massachusetts are licensed for non-sterile compounding only (injectables are sterile); Virginia is on our list but not on Premier's; Michigan and Connecticut show licences that expired 2026-08-06 and 2026-08-31. Don Stevenson, PA-C.",
      "2026-10-12 (v1.7): NORTH CAROLINA ONLY. FarmaKeio does not ship to NC. NC removed from the FarmaKeio footprint and preferred list, added to footprintExcludes, and added to Premier's preferred states and routing. Every other state and pharmacy is unchanged. Don Stevenson, PA-C.",
      "2026-09-16 (v1.6): PROGRAMS CAN NOW NARROW A FOOTPRINT, not just subtract from it. servesState honours an `only` list on a program. Added for TRT: testosterone cypionate is Schedule III and a pharmacy's controlled-substance licensure is far narrower than the states it can ship an ordinary compound to - Premier ships peptides to 38 states and testosterone to Texas. Saying that with `excludes` would mean typing the other 37 and re-typing them whenever the general footprint moves, which is a list kept in step by hand. No program declared `only` before this, and every existing GLP-1 and peptide footprint was captured before the change and compared after: none moved. Also filled in the trt program for premier (TX) and empower (CA), both verified:false - they record what KORB_Mens_Health_Provider_Tool.html has asserted since before this file existed and have NOT been checked against DEA registration or state licences. suppliesKit records that Empower ships the injection kit and Premier does not, which is why the Tebra pharmacy note differs by pharmacy rather than by state.",
      "2026-09-15 (v1.5): korb-dosing-data.js wired on under open item 4, joining korb-glp1-data.js. Its premierRouting now comes from statesFor('premier', 'peptides') at load instead of being typed there. crossCheck reports derived files by name and states plainly that their lists were NOT independently verified, since comparing a value with itself is agreement it did not earn. Also added dispensingName, address1, cityStateZip and phone for lillydirect and novocare, which the brand GLP-1 documents print.",
      "2026-09-11 (v1.0-1.4): extracted from korb-glp1-data.js; reshaped to pharmacy x program keying; GLP-1 wired on under open item 3."
    ]
  },

  pharmacies: {
    "empower": {
      "key": "empower",
      "name": "Empower Pharmacy",
      "type": "compounding",
      "visibility": "provider",
      "status": "retired",
      "statusNote": "RETIRED 2026-12-17 (Don Stevenson, PA-C). Empower was used for one thing, California male TRT, and KORB no longer prescribes testosterone in California: the California office address is closing and KORB holds no California DEA registration. Send nothing here. Testosterone is Texas only, through Premier.",
      "billing": "Bill to office, ship to patient",
      "footprint": [
        "CA"
      ],
      "footprintExcludes": [],
      "footprintNote": "Kept as a record: California only, used for one thing, commercial testosterone for male TRT (confirmed with Don Stevenson 2026-09-10). It routes nothing since 2026-12-17.",
      "preferredStates": [],
      "programs": {
        "glp1": {
          "status": "not-offered"
        },
        "peptides": {
          "status": "not-offered"
        },
        "addons": {
          "status": "not-offered"
        },
        "trt": {
          "status": "retired",
          "retiredOn": "2026-12-17",
          "movesTo": null,
          "decidedBy": "Don Stevenson, PA-C",
          "reason": "Testosterone is Texas only from 2026-12-17. KORB is closing its California office address, holds no California DEA registration, and prescribes no testosterone outside Texas.",
          "opsAction": "Place no Empower order. A California patient asking for testosterone is not prescribed it and is offered other programs.",
          "only": ["CA"],
          "note": "Commercial testosterone for male TRT. California only, which is also Empower's whole footprint, so `only` is redundant here and stated anyway - it makes the Schedule III scope explicit rather than a side effect of the footprint happening to be one state.",
          "suppliesKit": true,
          "suppliesKitNote": "Empower ships the injection kit with the vial - alcohol pads, syringes and both needles, counted to the injections the prescription covers. Premier does not, so the Tebra pharmacy note differs by PHARMACY, not by state.",
          "sourcedFrom": "KORB_Mens_Health_Provider_Tool.html, 2026-09-16",
          "inUse": "RETIRED 2026-12-17. Previously: LIVE for California. Don confirmed 2026-09-19 that Empower is a yes rather than pending. The earlier note read 'test prescriptions submitted and approved; no live patient prescription yet', which described VOLUME and was taken as READINESS - routing and licensure were verified on 2026-09-16 and never changed.",
          "verified": true,
          "verifiedBy": "Don Stevenson, PA-C",
          "verifiedOn": "2026-09-16",
          "liveConfirmedOn": "2026-09-19"
        },
        "womens": {
          "status": "not-offered"
        }
      },
      "notes": [
        "Supplies are itemised on the Tebra favorite: alcohol pads, syringes, draw-up and injecting needles, one set per injection in the fill.",
        "Added to this file 2026-09-11. Empower was named in the Men's Health Clinical Reference and hardcoded in the TRT Provider Tool, but was absent from every data file."
      ]
    },
    "premier": {
      "key": "premier",
      "name": "Premier Pharmacy",
      "color": "#1565C0",
      "type": "compounding",
      "visibility": "provider",
      "status": "active",
      "orderVia": "Tebra Compound",
      "billing": "Bill to KORB Health Group, ship to patient",
      "footprint": [
        "AK",
        "AZ",
        "CO",
        "CT",
        "DC",
        "DE",
        "FL",
        "GA",
        "IA",
        "ID",
        "IL",
        "IN",
        "KS",
        "KY",
        "LA",
        "MD",
        "ME",
        "MN",
        "MO",
        "MS",
        "MT",
        "NC",
        "ND",
        "NE",
        "NH",
        "NJ",
        "NM",
        "NV",
        "NY",
        "OH",
        "OK",
        "OR",
        "PA",
        "RI",
        "SD",
        "TN",
        "TX",
        "UT",
        "VT",
        "WI",
        "WV",
        "WY"
      ],
      "footprintExcludes": [
        "AL",
        "AR",
        "CA",
        "HI",
        "MA",
        "MI",
        "SC",
        "VA",
        "WA"
      ],
      "footprintNote": "Licensed shipping list. Premier cannot ship anywhere outside it, including California. Confirmed 2026-08-09; Alaska, Idaho, Iowa, Indiana and Minnesota added 2026-10-15 from Premier's state licence list (States licensed.xlsx, Don). Texas is Premier's home state and is not on that non-resident list. Virginia REMOVED 2026-10-16: Premier is no longer licensed there and would need an NABP inspection to return (Miguel Sanchez, Premier, by email to Don). Connecticut confirmed renewed to 2027-08-31 and Colorado licensed to 2028-10-31, same email. Michigan and Massachusetts REMOVED 2026-11-19: Premier is no longer licensed in Michigan (NABP now required) and has switched Massachusetts off (Miguel Sanchez, Premier weekly, 2026-11-18).",
      "licenceExpires": {
        "CT": "2027-08-31",
        "CO": "2028-10-31"
      },
      "licencePending": {},
      "footprintIsSettled": "SETTLED — do not soften this back to a preference. Two different things were being confused: the ROUTING DEFAULT for a state is overridable (a provider may choose Premier where FarmaKeio is default, or vice versa), but Premier’s LICENSED FOOTPRINT is not. States outside shipsTo are hard exclusions.",
      "preferredStates": [
        "AK",
        "AZ",
        "CO",
        "CT",
        "DC",
        "DE",
        "FL",
        "GA",
        "IA",
        "ID",
        "IL",
        "IN",
        "KS",
        "KY",
        "LA",
        "MD",
        "ME",
        "MN",
        "MO",
        "MT",
        "NC",
        "ND",
        "NE",
        "NH",
        "NJ",
        "NM",
        "NV",
        "NY",
        "OH",
        "OK",
        "OR",
        "PA",
        "RI",
        "SD",
        "TN",
        "TX",
        "UT",
        "VT",
        "WI",
        "WV",
        "WY"
      ],
      "programs": {
        "glp1": {
          "status": "active",
          "excludes": ["MS"],
          "excludesNote": "Mississippi: Premier is licensed for NON-STERILE compounding only (States licensed.xlsx, Miguel Sanchez, 2026-10-15). Compounded GLP-1 injections are sterile. Mississippi GLP-1 goes to Belmar (Don, 2026-10-22)."
        },
        "peptides": {
          "status": "active",
          "excludes": ["MS"],
          "excludesNote": "Mississippi: non-sterile licence only, and peptide injections are sterile. FH&L was already closed in MS; this makes the pharmacy fact match."
        },
        "addons": {
          "status": "active"
        },
        "trt": {
          "status": "active",
          "only": ["TX"],
          "note": "Testosterone cypionate 200 mg/mL, commercial generic, for male TRT. TEXAS ONLY - Schedule III, and controlled-substance licensure is narrower than the general footprint above. Taken from KORB_Mens_Health_Provider_Tool.html, which has routed TX to Premier since before korb-pharmacies.js existed. NOT INDEPENDENTLY VERIFIED against Premier's DEA registration or state licences - it records what the live provider tool asserts. Confirm with Premier before adding a state.",
          "suppliesKit": true,
          "suppliesKitNote": "Premier ships the injection kit with the vial too - medication, syringes, needles and alcohol pads. Corrected 2026-09-16 by Don. Both the TRT Provider Tool and the February Men's Health protocol had Premier shipping nothing, which was wrong and would have had a Texas patient waiting on supplies nobody ordered.",
          "sourcedFrom": "KORB_Mens_Health_Provider_Tool.html, 2026-09-16",
          "inUse": "LIVE. Premier is the pharmacy for Texas TRT patients today.",
          "verified": true,
          "verifiedBy": "Don Stevenson, PA-C",
          "verifiedOn": "2026-09-16"
        },
"womens": {
          "status": "active",
          "excludes": ["MS"],
          "excludesNote": "Mississippi Women's Health goes to Belmar, Don's decision 2026-11-19, so Mississippi has one pharmacy for every program. Premier's Mississippi licence is non-sterile only; the Women's Health products are non-sterile and Premier could fill them, but Don chose Belmar.",
          "note": "Menopausal hormone therapy. Premier is the DEFAULT pharmacy wherever it is licensed - Don, 2026-09-16 - and Belmar picks up the remaining 10 states (count corrected 2026-11-19). No `only` here: the whole footprint applies, unlike trt.",
          "verified": true,
          "verifiedBy": "Don Stevenson, PA-C",
          "verifiedOn": "2026-09-16"
        }
      },
      "notes": [
        "All Premier programs offer a 4-week, an 8-week and a 12-week option — semaglutide, semaglutide with glycine, and tirzepatide alike.",
        "Premier compounds semaglutide and tirzepatide with B-12 or with B-6 (pyridoxine 10 mg/mL), the provider's choice. Same GLP-1 concentration, doses, volumes and charge codes. No glycine with B-6. Added 2026-10-22.",
        "All Premier compounds carry a 90-day BUD as of 2026-08. There is no longer a difference between the glycine and non-glycine products on this.",
        "8-week programs ship the full eight weeks of medication and supplies in a single initial shipment. No refill and no second shipment.",
        "Vials remain 28 days from first use regardless of BUD. On lower doses this produces overage. Counsel the patient to discard at 28 days."
      ]
    },
    "belmar": {
      "key": "belmar",
      "name": "Belmar Pharmacy",
      "color": "#6A1B9A",
      "type": "compounding",
      "visibility": "provider",
      "status": "active",
      "orderVia": "Tebra Compound",
      "billing": "Bill to KORB Health Group, ship to patient",
      "footprint": [
        "AL",
        "AK",
        "AZ",
        "AR",
        "CA",
        "CO",
        "CT",
        "DE",
        "DC",
        "FL",
        "GA",
        "HI",
        "ID",
        "IL",
        "IN",
        "IA",
        "KS",
        "KY",
        "LA",
        "ME",
        "MD",
        "MA",
        "MI",
        "MN",
        "MS",
        "MO",
        "MT",
        "NE",
        "NV",
        "NH",
        "NJ",
        "NM",
        "NY",
        "NC",
        "ND",
        "OH",
        "OK",
        "OR",
        "PA",
        "RI",
        "SC",
        "SD",
        "TN",
        "TX",
        "UT",
        "VT",
        "VA",
        "WA",
        "WV",
        "WI",
        "WY"
      ],
      "footprintExcludes": [],
      "footprintNote": "Ships to all 50 states and DC. Preferred wherever Premier cannot ship. Arkansas GLP-1 goes to FarmaKeio instead.",
      "preferredStates": [
        "AL",
        "CA",
        "HI",
        "MA",
        "MI",
        "MS",
        "SC",
        "VA",
        "WA"
      ],
      "programs": {
        "glp1": {
          "status": "active"
        },
        "peptides": {
          "status": "not-offered"
        },
        "addons": {
          "status": "active"
        },
        "trt": {
          "status": "not-offered"
        },
"womens": {
          "status": "active",
          "excludes": ["AR"],
          "excludesNote": "Arkansas: nothing for Arkansas goes to Belmar (Don, 2026-11-27). FarmaKeio is the only pharmacy that ships to Arkansas and it does not do Women's Health, so Arkansas Women's Health is the patient's own pharmacy only, for commercial products. See localOnly in korb-womens-data.js.",
          "note": "Menopausal hormone therapy in every state Premier does not cover - 13 of them. Belmar is licensed in all 51, so it is the fallback that makes the routing total. It also carries estradiol cream strengths Premier does not (0.4% and 0.8%), which is the commonest way a prescription goes wrong when a patient moves between them.",
          "verified": true,
          "verifiedBy": "Don Stevenson, PA-C",
          "verifiedOn": "2026-09-16"
        }
      },
      "notes": [
        "ARKANSAS PAYMENT LIMIT, 2026-10-28: Belmar cannot collect payment from KORB for an Arkansas prescription, because Arkansas only lets it collect from the patient. Arkansas GLP-1 goes to FarmaKeio (Don). Women's Health and add-ons in Arkansas still name Belmar and are not yet reviewed for this.",
        "Carries both semaglutide and tirzepatide. All new California starts go here regardless of drug.",
        "SINGLE FILL as of 2026-09-05. Belmar now ships the full 8-week supply at one time for both semaglutide and tirzepatide. The split fill is retired. Belmar no longer differs from the other pharmacies on fill structure.",
        "Belmar 8-week now bills on the standard 8-week charge code. The Belmar-specific codes are retired — they existed only to trigger the second fill, and there is no second fill.",
        "Semaglutide 2.5 mg / 1 mg / ml is used for 1.7 and 2.4 mg doses; 1 mg / 1 mg / ml for 0.25, 0.5 and 1.0 mg doses.",
        "SYRINGES GO IN THE DIRECTIONS, NOT PHARMACY INSTRUCTIONS. Belmar reads the patient directions field. If the insulin-syringe note is moved to Pharmacy Instructions they may not see it and will not ship syringes. Keep \"(Include one pack of insulin syringes)\" at the end of every Belmar sig."
      ]
    },
    "farmakeio": {
      "key": "farmakeio",
      "name": "FarmaKeio Pharmacy",
      "abbrev": "FKO",
      "color": "#EF6C00",
      "type": "compounding",
      "visibility": "provider",
      "status": "active",
      "orderVia": "Tebra Compound",
      "billing": "Bill to KORB Health Group, ship to patient",
      "footprint": [
        "AK",
        "AL",
        "AR",
        "AZ",
        "CO",
        "CT",
        "DC",
        "DE",
        "FL",
        "GA",
        "HI",
        "IA",
        "ID",
        "IL",
        "IN",
        "KS",
        "KY",
        "LA",
        "MA",
        "MD",
        "ME",
        "MI",
        "MN",
        "MO",
        "MS",
        "MT",
        "ND",
        "NE",
        "NH",
        "NJ",
        "NM",
        "NV",
        "NY",
        "OH",
        "OK",
        "OR",
        "PA",
        "RI",
        "SC",
        "SD",
        "TN",
        "TX",
        "UT",
        "VA",
        "VT",
        "WA",
        "WI",
        "WV",
        "WY"
      ],
      "footprintExcludes": [
        "CA",
        "NC"
      ],
      "footprintNote": "Ships to 48 states plus DC. FarmaKeio will not ship to California or North Carolina, and that cannot be overridden. North Carolina was removed 2026-10-12 when Don learned FarmaKeio does not ship there; NC routes to Premier. From 2026-10-16 FarmaKeio is the GLP-1 default only where Premier cannot ship (AL, AR, HI, MA, NH, SC, WA) and the backup in every Premier state except NC.",
      "preferredStates": [
        "AR"
      ],
      "programs": {
        "glp1": {
          "status": "active",
          "arkansasOnly": true,
          "reactivatedOn": "2026-10-28",
          "reactivatedNote": "ARKANSAS ONLY. Belmar cannot collect payment for Arkansas prescriptions, so Arkansas GLP-1 (injectable semaglutide and tirzepatide) goes back to FarmaKeio (Don, 2026-10-28). In every other state FarmaKeio is still out of GLP-1: the routing in korb-glp1-data.js sends no other state here. The footprint is left whole because shipping is not the reason; routing is.",
          "previouslyRetiredOn": "2026-10-22",
          "movesToOutsideArkansas": "premier, or belmar where Premier cannot fill",
          "decidedBy": "Don Stevenson",
          "reason": "KORB is phasing FarmaKeio out of GLP-1. Premier now offers B-6 as well as B-12, so every patient Premier can reach moves to Premier, and every other patient moves to Belmar. Add-ons at FarmaKeio are a separate decision and are NOT retired here.",
          "opsAction": "Outside Arkansas, providers convert each FarmaKeio GLP-1 patient at their next follow-up: Premier in a Premier state, Belmar otherwise. Arkansas patients stay on FarmaKeio."
        },
        "peptides": {
          "status": "not-offered"
        },
        "addons": {
          "status": "retired"
        },
        "trt": {
          "status": "not-offered"
        },
        "womens": {
          "status": "not-offered"
        }
      },
      "notes": [
        "Products ship as a HOME KIT that includes syringes and supplies.",
        "Compounded with pyridoxine (B-6) for nausea prevention, not B-12.",
        "Semaglutide is a single concentration (2.5 mg/25 mg per mL). Dose is set by volume; the only variable on the Rx is how many mL.",
        "Tirzepatide is a single concentration (18 mg/25 mg per mL)."
      ]
    },
    "greenwich": {
      "key": "greenwich",
      "name": "Greenwich Pharmacy",
      "abbrev": "GWP",
      "color": "#2E7D32",
      "type": "compounding",
      "visibility": "provider",
      "status": "retired",
      "statusNote": "RETIRED IN EVERY PROGRAM, effective 2026-11-25 (Don Stevenson, PA-C). Greenwich Rx issued a voluntary nationwide recall of its compounded sterile products on 2026-11-20 for potential lack of sterility assurance. KORB sends nothing to Greenwich in any program: no new order, no refill, no continuation. GLP-1 was already retired here on 2026-09-11. Functional Health & Longevity peptides go to Premier only. Do not offer, name or route to Greenwich anywhere.",
      "orderVia": "Tebra Compound",
      "billing": "Bill to KORB Health Group, ship to patient",
      "footprint": [
        "AK",
        "AZ",
        "CO",
        "FL",
        "HI",
        "IA",
        "ID",
        "KS",
        "MA",
        "MD",
        "ME",
        "MO",
        "MT",
        "NE",
        "NY",
        "OH",
        "OR",
        "PA",
        "RI",
        "TX",
        "UT",
        "WI",
        "WY"
      ],
      "footprintExcludes": [
        "AL",
        "AR",
        "CA",
        "CT",
        "DC",
        "DE",
        "GA",
        "IL",
        "IN",
        "KY",
        "LA",
        "MI",
        "MN",
        "MS",
        "NC",
        "ND",
        "NH",
        "NJ",
        "NM",
        "NV",
        "OK",
        "SC",
        "SD",
        "TN",
        "VA",
        "VT",
        "WA",
        "WV"
      ],
      "footprintNote": "Kept as a record of Greenwich's own licensed footprint as of 2026-09-11. It routes nothing: every program here is retired as of 2026-11-25 (recall of 2026-11-20), so statesFor() returns no state for Greenwich in any program.",
      "preferredStates": [],
      "programs": {
        "glp1": {
          "status": "retired",
          "retiredOn": "2026-09-11",
          "movesTo": "belmar",
          "decidedBy": "Don Stevenson",
          "reason": "Greenwich stopped shipping to California, which removed the last reason to keep a second tirzepatide route open. Rather than carve California out, the whole Greenwich GLP-1 line is retired and every tirzepatide patient moves to Belmar.",
          "opsAction": "Every established Greenwich tirzepatide patient is moved to Belmar at their next fill, California first. Do not place another Greenwich GLP-1 order."
        },
        "peptides": {
          "status": "retired",
          "retiredOn": "2026-11-25",
          "movesTo": "premier",
          "decidedBy": "Don Stevenson",
          "reason": "Greenwich Rx issued a voluntary nationwide recall of its compounded sterile products on 2026-11-20 (potential lack of sterility assurance). Effective 2026-11-25 KORB sends nothing to Greenwich in any program, and Functional Health & Longevity peptides go to Premier only. Every open FH&L state was already routed to Premier, so no open state changes pharmacy.",
          "opsAction": "Place no Greenwich order of any kind. Any peptide prescription goes to Premier. AR, CA and WA stay closed for FH&L: no KORB peptide pharmacy is licensed there."
        },
        "addons": {
          "status": "not-offered"
        },
        "trt": {
          "status": "not-offered"
        },
        "womens": {
          "status": "not-offered"
        }
      },
      "notes": [
        "RETIRED 2026-11-25 in every program after the Greenwich Rx recall of compounded sterile products on 2026-11-20. Send nothing here. FH&L peptides go to Premier only.",
        "HISTORICAL, kept as a record: GLP-1 at Greenwich ended 2026-09-11, and on 2026-09-11 Greenwich restricted itself to the 23 states where it is directly licensed. The restore framing used for AR, CA and WA from then until 2026-11-25 no longer applies; those three stay closed because no KORB peptide pharmacy is licensed there."
      ]
    },
    "lillydirect": {
      "key": "lillydirect",
      /* DISPENSING ADDRESS. Supplied by Don 2026-09-15 from the brand
         prescribing document. A provider writing a brand prescription has to
         pick the right pharmacy in Tebra, and until now no address or phone
         existed anywhere in the repo - the 2026-08-09 changelog said they had
         been loaded and they had not. Stored here because a pharmacy fact
         belongs in the pharmacy layer and nowhere else. */
      "dispensingName": "LillyDirect Self Pay Pharmacy Solutions",
      "address1": "4343 Equity Dr",
      "cityStateZip": "Columbus, OH, 432283842",
      "phone": "(833) 432-4322",
      "name": "LillyDirect",
      "color": "#C62828",
      "type": "manufacturer-direct",
      "visibility": "provider",
      "status": "active",
      "orderVia": "Tebra Standard prescription (NOT Tebra Compound)",
      "billing": "Patient pays the manufacturer program directly. See brandRules.",
      "footprint": [],
      "footprintExcludes": [],
      "preferredStates": [],
      "programs": {
        "glp1": {
          "status": "active",
          "note": "Manufacturer-direct brand channel. No footprint of its own."
        },
        "peptides": {
          "status": "not-offered"
        },
        "addons": {
          "status": "not-offered"
        },
        "trt": {
          "status": "not-offered"
        },
        "womens": {
          "status": "not-offered"
        }
      },
      "notes": [
        "Cash-pay, direct-to-patient. Dispensing, payment, shipping and delivery are managed by the manufacturer. KORB does not manage fulfillment.",
        "Carries Zepbound KwikPen and Foundayo (orforglipron) oral tablets.",
        "Not a KORB compounding pharmacy. Provider-side only."
      ]
    },
    "novocare": {
      "key": "novocare",
      /* DISPENSING ADDRESS. Supplied by Don 2026-09-15 from the brand
         prescribing document. A provider writing a brand prescription has to
         pick the right pharmacy in Tebra, and until now no address or phone
         existed anywhere in the repo - the 2026-08-09 changelog said they had
         been loaded and they had not. Stored here because a pharmacy fact
         belongs in the pharmacy layer and nowhere else. */
      "dispensingName": "Novocare",
      "address1": "12639 W Explorer Dr, Ste 125",
      "cityStateZip": "Boise, ID, 83713",
      "phone": "(866) 898-9368",
      "fax": "(855) 251-0222",
      "ncpdp": "1311961",
      "npi": "1225959968",
      "tebraSearch": "In Tebra Find a Pharmacy, search Novocare and UNCHECK EPCS Certified, or it will not show (Novocare is not EPCS certified). Pick Novocare, Boise ID. Not NovoCare Legacy (Orlando).",
      "doNotUse": "NovoCare Legacy, 2400 Sand Lake Rd, Orlando FL (CoAssist). Retired 2026-12-07.",
      "name": "NovoCare",
      "color": "#00695C",
      "type": "manufacturer-direct",
      "visibility": "provider",
      "status": "active",
      "orderVia": "Tebra Standard prescription (NOT Tebra Compound)",
      "billing": "Patient pays the manufacturer program directly. See brandRules.",
      "footprint": [],
      "footprintExcludes": [],
      "preferredStates": [],
      "programs": {
        "glp1": {
          "status": "active",
          "note": "Manufacturer-direct brand channel. No footprint of its own."
        },
        "peptides": {
          "status": "not-offered"
        },
        "addons": {
          "status": "not-offered"
        },
        "trt": {
          "status": "not-offered"
        },
        "womens": {
          "status": "not-offered"
        }
      },
      "notes": [
        "Cash-pay manufacturer program. KORB does not manage fulfillment.",
        "Carries the Wegovy pen and the Wegovy oral tablet.",
        "Not a KORB compounding pharmacy. Provider-side only."
      ]
    },
    "local_pharmacy": {
      "key": "local_pharmacy",
      "name": "Patient’s local pharmacy",
      "color": "#455A64",
      "type": "retail",
      "visibility": "provider",
      "status": "active",
      "brandOnly": true,
      "orderVia": "Tebra Standard prescription (NOT Tebra Compound)",
      "billing": "Patient pays the pharmacy directly. See brandRules.",
      "footprint": [],
      "footprintExcludes": [],
      "preferredStates": [],
      "programs": {
        "glp1": {
          "status": "active",
          "note": "Brand-name products only, dispensed by the patient’s own pharmacy. See brandRules."
        },
        "peptides": {
          "status": "not-offered"
        },
        "addons": {
          "status": "not-offered"
        },
        "trt": {
          "status": "not-offered"
        },
        "womens": {
          "status": "not-offered"
        }
      },
      "notes": [
        "BRAND-NAME PRODUCTS ONLY. Compounded products cannot be sent here.",
        "Available on patient request, under the same brand rules.",
        "KORB will not re-send a prescription between pharmacies to find a lower price. The patient compares pricing before asking for the prescription."
      ]
    }
  },
  states: {
  "korbActive": [
    "AL",
    "AK",
    "AZ",
    "AR",
    "CA",
    "CO",
    "CT",
    "DE",
    "DC",
    "FL",
    "GA",
    "HI",
    "ID",
    "IL",
    "IN",
    "IA",
    "KS",
    "KY",
    "LA",
    "ME",
    "MD",
    "MA",
    "MI",
    "MN",
    "MS",
    "MO",
    "MT",
    "NE",
    "NV",
    "NH",
    "NJ",
    "NM",
    "NY",
    "NC",
    "ND",
    "OH",
    "OK",
    "OR",
    "PA",
    "RI",
    "SC",
    "SD",
    "TN",
    "TX",
    "UT",
    "VT",
    "VA",
    "WA",
    "WV",
    "WI",
    "WY"
  ]
},

  /* ---- helpers ---- */

  /* Can this pharmacy ship this program to this state?

     Three gates, in order:
       footprint          licensure. Where the pharmacy may ship at all.
       footprintExcludes  permanent exclusions from that licence.
       programs[x].excludes  a narrowing of that program only, such as a
                          commercial pause. The footprint is untouched by it,
                          which is the distinction the old flat shipsTo could
                          not hold and the reason Greenwich read two ways.

     `program` is optional. Omitted, it answers the licensure question only,
     which is what the old two-argument shipsTo() meant. Callers that care
     about a specific program must say which. */
  /* Display names for the 51 jurisdictions. Here because a state fact belongs
     in the state file, and because SEVEN pages were each typing their own copy
     of this map - see open item 12. A name is low-stakes until one of them
     spells a state differently from the others on a clinical document. */
  /* SUPPLIES. Shared because it is true of every pharmacy, and it lives here
     because korb-glp1-data.js and korb-dosing-data.js both load this file.

     A PACK IS TEN SYRINGES. Don Stevenson, PA-C, 2026-09-20, all pharmacies.
     Until today this number existed nowhere in the repo - the phrase "pack of
     insulin syringes" appeared 23 times and no file said what a pack was, so
     the rule below could only be applied from memory.

     HOW MANY PACKS A PRESCRIPTION NEEDS:
       syringesPerDose = ceil(units / syringeCapacityUnits)
       syringes        = syringesPerDose * doses in the supply
       packs           = ceil(syringes / insulinSyringePack)

     That reproduces the 2026-09-20 decision exactly. Belmar tirzepatide is
     10 mg/mL, so 12.5 mg and 15 mg are 125 and 150 units - two syringes a
     dose. The 4-week supply needs 8, which is one pack; the 8-week needs 16,
     which is two. Every other dose in every product needs one. */
  supplies: {
    insulinSyringePack: 10,
    syringeCapacityUnits: 100,
    setBy: "Don Stevenson, PA-C",
    setOn: "2026-09-20"
  },

  stateNames: {
    AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California",
    CO: "Colorado", CT: "Connecticut", DE: "Delaware", DC: "District of Columbia",
    FL: "Florida", GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois",
    IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky", LA: "Louisiana",
    ME: "Maine", MD: "Maryland", MA: "Massachusetts", MI: "Michigan",
    MN: "Minnesota", MS: "Mississippi", MO: "Missouri", MT: "Montana",
    NE: "Nebraska", NV: "Nevada", NH: "New Hampshire", NJ: "New Jersey",
    NM: "New Mexico", NY: "New York", NC: "North Carolina", ND: "North Dakota",
    OH: "Ohio", OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania",
    RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota",
    TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont", VA: "Virginia",
    WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming"
  },

  stateName: function (abbr) { return this.stateNames[abbr] || abbr; },

  /* PRESCRIPTION MONITORING DATABASE PER STATE. Checked before every
     controlled-substance prescription, in the PATIENT'S state. A state fact,
     not a program fact, so it lives here and both testosterone tools read it.
     Don, 2026-11-12. `verified` means someone at KORB has opened this exact
     link and confirmed it is the login page. */
  pdmp: {
    TX: { name: "Texas Prescription Monitoring Program (PMP Aware)", short: "Texas PMP Aware",
          url: "https://texas.pmpaware.net/login", verified: true,
          source: "Don, 2026-11-12. The system KORB uses daily." }
    /* California CURES removed 2026-12-17: testosterone is Texas only. */
  },

  pdmpFor: function (abbr) { return this.pdmp[abbr] || null; },

  servesState: function (pharmacyKey, state, program) {
    var p = this.pharmacies[pharmacyKey];
    if (!p) return false;
    if ((p.footprintExcludes || []).indexOf(state) > -1) return false;
    if (p.footprint && p.footprint.length && p.footprint.indexOf(state) < 0) return false;
    if (!program) return true;
    var pr = (p.programs || {})[program];
    if (!pr || pr.status !== 'active') return false;
    /* A program may NARROW the footprint, not just subtract from it. Added
       2026-09-16 for TRT: testosterone cypionate is Schedule III, and a
       pharmacy's controlled-substance licensure is a separate and much smaller
       thing than the states it can ship an ordinary compound to. Premier ships
       peptides to 38 states and testosterone to Texas. Expressing that with
       `excludes` would mean typing the other 37 and re-typing them every time
       the general footprint moves, which is a list kept in step by hand - the
       failure mode this file exists to remove. `only` says the narrow thing
       directly. No program declared it before TRT, so nothing else changes. */
    if (pr.only && pr.only.indexOf(state) < 0) return false;
    return (pr.excludes || []).indexOf(state) < 0;
  },

  /* Kept so existing callers do not silently change meaning. It answers the
     licensure question, not the program one. */
  shipsTo: function (pharmacyKey, state) {
    return this.servesState(pharmacyKey, state, null);
  },

  /* Every state this pharmacy actually serves for a program, computed rather
     than stored, so it cannot drift from the footprint it is derived from. */
  statesFor: function (pharmacyKey, program) {
    var self = this, p = this.pharmacies[pharmacyKey];
    if (!p || !p.footprint) return [];
    return p.footprint.filter(function (st) { return self.servesState(pharmacyKey, st, program); });
  },

  /* Which programs this pharmacy offers at all. */
  programsFor: function (pharmacyKey) {
    var p = this.pharmacies[pharmacyKey];
    if (!p || !p.programs) return [];
    return Object.keys(p.programs).filter(function (k) { return p.programs[k].status === 'active'; });
  },

  isPreferred: function (pharmacyKey, state) {
    var p = this.pharmacies[pharmacyKey];
    return !!(p && p.preferredStates && p.preferredStates.indexOf(state) > -1);
  },

  /* Every pharmacy that can legally ship to a state, preferred ones first. */
  optionsForState: function (state, program) {
    var self = this, out = [];
    Object.keys(this.pharmacies).forEach(function (k) {
      if (self.servesState(k, state, program)) {
        out.push({ key: k, name: self.pharmacies[k].name, preferred: self.isPreferred(k, state) });
      }
    });
    return out.sort(function (a, b) { return (b.preferred ? 1 : 0) - (a.preferred ? 1 : 0); });
  },

  selfCheck: function () {
    var problems = [], self = this;
    Object.keys(this.pharmacies).forEach(function (k) {
      var p = self.pharmacies[k];
      if (!p.name) problems.push(k + ": no name");
      /* Brand channels (LillyDirect, NovoCare) and the retail route have no
         ship-to list of their own - the manufacturer or the patient's own
         pharmacy handles it. Only compounding pharmacies must declare one. */
      if (p.type === "compounding" && (!p.footprint || !p.footprint.length)) {
        problems.push(k + ": compounding pharmacy with an empty footprint");
      }
      (p.footprintExcludes || []).forEach(function (s) {
        if (p.footprint && p.footprint.indexOf(s) > -1) {
          problems.push(k + ": " + s + " is in both footprint and footprintExcludes");
        }
      });
      /* A program may narrow the footprint. It may not reach outside it, which
         would be a claim to ship somewhere the pharmacy is not licensed. */
      Object.keys(p.programs || {}).forEach(function (pr) {
        (p.programs[pr].excludes || []).forEach(function (s) {
          if (p.footprint && p.footprint.indexOf(s) < 0) {
            problems.push(k + "/" + pr + ": excludes " + s + ", which is not in the footprint anyway");
          }
        });
      });
      /* A pharmacy retired outright (Greenwich, 2026-11-25) offers nothing by
         design. Every other compounding pharmacy must offer something. */
      if (p.type === "compounding" && p.programs && p.status !== "retired" &&
          !Object.keys(p.programs).some(function (pr) { return p.programs[pr].status === "active"; })) {
        problems.push(k + ": compounding pharmacy offering no active program");
      }
      (p.preferredStates || []).forEach(function (s) {
        if (!self.shipsTo(k, s)) problems.push(k + ": preferred in " + s + " but cannot ship there");
      });
    });
    /* Every state where a testosterone prescription can be written must name
       its monitoring database and link to it. */
    Object.keys(this.pharmacies).forEach(function (k) {
      self.statesFor(k, "trt").forEach(function (s) {
        var d = self.pdmp[s];
        if (!d || !d.name) problems.push("pdmp: " + s + " offers TRT but has no prescription-monitoring database");
        else if (!/^https:\/\//.test(d.url || "")) problems.push("pdmp: " + s + " has no https login link");
      });
    });
    if (problems.length) { console.warn("KORB_PHARMACIES.selfCheck found " + problems.length + " problem(s):");
      problems.forEach(function (p) { console.warn("  - " + p); }); }
    else console.log("KORB_PHARMACIES.selfCheck passed.");
    return problems;
  },

  /* --------------------------------------------------------------------------
     CROSS-FILE CHECK — open item 2.

     selfCheck() above validates this file against itself, which is exactly how
     the Greenwich drift went unnoticed for two days: both files were internally
     consistent and said different things. This one compares the shared layer
     against the program files that still carry their own copy of the same facts.

     Pass the program data in rather than loading it, so this works unchanged in
     a browser and in a builder:

       KORB_PHARMACIES.crossCheck({ glp1: KORB_GLP1, dosing: KORB_DOSING })

     Every argument is optional. A file that is not passed is not checked, and
     the result says so rather than counting as agreement — a check that scores
     an absent file as a pass is the "green light earned by not looking" this
     repo keeps re-learning.
     -------------------------------------------------------------------------- */
  crossCheck: function (sources) {
    var problems = [], checked = [], self = this, derived = [];
    sources = sources || {};

    /* Names a program file whose lists come FROM here, so the report can say
       plainly that nothing was verified for it rather than counting it as
       agreement. */
    function mark(f) { if (derived.indexOf(f) < 0) derived.push(f); }

    function setEq(a, b) {
      a = a || []; b = b || [];
      if (a.length !== b.length) return false;
      for (var i = 0; i < a.length; i++) if (b.indexOf(a[i]) < 0) return false;
      return true;
    }
    function only(a, b) {
      return (a || []).filter(function (x) { return (b || []).indexOf(x) < 0; }).sort();
    }

    /* 1. A program file that carries its own pharmacy block must agree with
          this one, field by field. */
    if (sources.glp1 && sources.glp1.pharmacies) {
      checked.push("korb-glp1-data.js");
      Object.keys(sources.glp1.pharmacies).forEach(function (k) {
        var mine = self.pharmacies[k], theirs = sources.glp1.pharmacies[k];
        if (!mine) {
          problems.push('korb-glp1-data.js describes pharmacy "' + k + '" which this file does not have');
          return;
        }
        /* Since open item 3, korb-glp1-data.js takes these lists FROM this file
           at load. Comparing them then proves nothing: it compares a value with
           itself and reports agreement it did not earn. Say so instead. */
        if (sources.glp1.hydrated) { mark('korb-glp1-data.js'); return; }

        /* Compare the EFFECTIVE GLP-1 list, not the raw footprint. A pharmacy
           whose GLP-1 is retired serves no states for it, and that is the
           comparison that matters — comparing footprints would reopen exactly
           the Greenwich confusion this reshape closed. */
        var prog = (mine.programs || {}).glp1 || { status: "not-offered" };
        var effective = prog.status === "active" ? self.statesFor(k, "glp1") : [];
        var theirsList = (theirs.shipsTo || []).filter(function (st) {
          return (theirs.hardExcludes || []).indexOf(st) < 0;
        });
        if (prog.status === "retired") {
          /* korb-glp1-data.js may still carry the pre-retirement footprint on a
             retired pharmacy. That is a stale copy rather than a disagreement,
             so it is reported once and plainly, not as a per-state diff. */
          if (theirsList.length) {
            problems.push(k + ": GLP-1 is retired here, but korb-glp1-data.js still lists a " +
              theirsList.length + "-state GLP-1 footprint for it. Remove it when GLP-1 is wired onto this file (open item 3).");
          }
        } else if (!setEq(effective, theirsList)) {
          problems.push(k + " GLP-1 states: this file computes " + effective.length +
            ", korb-glp1-data.js lists " + theirsList.length +
            (only(effective, theirsList).length ? " | only here: " + only(effective, theirsList).join(",") : "") +
            (only(theirsList, effective).length ? " | only there: " + only(theirsList, effective).join(",") : ""));
        }
        if (!setEq(mine.preferredStates, theirs.preferredStates)) {
          problems.push(k + ".preferredStates: this file has " + (mine.preferredStates || []).length +
            ", korb-glp1-data.js has " + (theirs.preferredStates || []).length);
        }
      });
    }

    /* 2. A pharmacy this file calls peptides-only must not be offering a live
          GLP-1 product. A record kept for history is marked retired and does
          not count. */
    if (sources.glp1 && sources.glp1.products) {
      Object.keys(sources.glp1.products).forEach(function (k) {
        var pr = sources.glp1.products[k];
        if (pr.retired || pr.status === "retired") return;
        var ph = self.pharmacies[pr.pharmacy];
        var g = ph && ph.programs && ph.programs.glp1;
        if (g && g.status !== "active") {
          problems.push(pr.pharmacy + ": GLP-1 is " + g.status + " here, but korb-glp1-data.js offers live product " + k);
        }
      });
    }

    /* 3. A pharmacy named by a program file must exist here. This is the
          direction that catches a new pharmacy added to a program and never
          added to the shared layer. */
    if (sources.dosing && sources.dosing.prescribing) {
      checked.push("korb-dosing-data.js");
      /* Since open item 4 its premierRouting comes from here too. The pharmacy
         KEYS below are still worth checking - that direction catches a new
         pharmacy named by the program and never added here - but its state
         list is not independently verified, and the report must say so. */
      if (sources.dosing.hydrated) mark('korb-dosing-data.js');
      var seen = {};
      Object.keys(sources.dosing.prescribing).forEach(function (k) {
        var e = sources.dosing.prescribing[k];
        Object.keys(e).forEach(function (sub) {
          if (e[sub] && e[sub].label) seen[sub] = true;
        });
      });
      Object.keys(seen).forEach(function (k) {
        if (!self.pharmacies[k]) {
          problems.push('korb-dosing-data.js prescribes from pharmacy "' + k + '" which this file does not have');
          return;
        }
        /* 2026-11-25: a pharmacy whose peptide program is not active must not
           carry a Tebra favorite in the FH&L file. Greenwich was retired that
           day after its recall; this is what keeps it from coming back by a
           pasted entry. */
        var pp = (self.pharmacies[k].programs || {}).peptides;
        if (!pp || pp.status !== 'active') {
          problems.push('korb-dosing-data.js prescribes from pharmacy "' + k + '" whose peptide program is ' + (pp ? pp.status : 'not declared'));
        }
      });
      Object.keys(sources.dosing.pharmacies || {}).forEach(function (k) {
        var pp = self.pharmacies[k] && (self.pharmacies[k].programs || {}).peptides;
        if (!pp || pp.status !== 'active') {
          problems.push('korb-dosing-data.js lists pharmacy "' + k + '" whose peptide program is ' + (pp ? pp.status : 'not declared'));
        }
      });
    }

    var absent = ["glp1", "dosing"].filter(function (k) { return !sources[k]; });
    if (problems.length) {
      console.warn("KORB_PHARMACIES.crossCheck found " + problems.length + " disagreement(s):");
      problems.forEach(function (p) { console.warn("  - " + p); });
    } else {
      console.log("KORB_PHARMACIES.crossCheck: " + checked.length + " file(s) agree" +
        (checked.length ? " (" + checked.join(", ") + ")" : ""));
    }
    derived.forEach(function (f) {
      console.log("  " + f + " takes its state lists from this file at load, so there is");
      console.log("  nothing left to disagree. Those lists were NOT independently verified");
      console.log("  here because there is no longer a second copy to verify against.");
    });
    if (absent.length) console.warn("  NOT CHECKED, not passed in: " + absent.join(", "));
    return { problems: problems, checked: checked, notChecked: absent, derived: derived };
  }
};

if (typeof module !== 'undefined' && module.exports) { module.exports = KORB_PHARMACIES; }

/* ============================================================================
   KORB HEALTH - MALE TRT CLINICAL DATA                    SOURCE OF TRUTH

   Testosterone cypionate for male testosterone replacement. Every fact a KORB
   tool or document states about TRT is written here once and read from here.

   WHERE THIS CAME FROM

   Open item 6. Until 2026-09-16 there was no TRT data file, and every fact
   below lived inside Provider_Reference/KORB_Mens_Health_Provider_Tool.html as
   JavaScript - the dose ladder, the lab panel, the titration thresholds, the
   contraindications, the Tebra favorite, the visit-note template. That tool is
   hand-built, which CLAUDE.md lists as the liability it is: the Dose Guide went
   stale in production the same way and told providers to prescribe a retired
   Greenwich ladder.

   The content here is EXTRACTED, not authored. Nothing clinical was invented,
   reworded or improved on the way across. Where the tool was ambiguous it is
   marked below rather than resolved.

   WHAT IS NOT HERE, ON PURPOSE

   State and pharmacy facts. Those live in korb-pharmacies.js and are read at
   load by hydrate(), the same wiring korb-glp1-data.js took under open item 3
   and korb-dosing-data.js under open item 4. The tool typed its own:

       var PHARM = { TX: {name:"Premier Pharmacy", ...},
                     CA: {name:"Empower Pharmacy", ...} };

   plus its own 51-entry STATE_NAME map. Both are gone from here. A program file
   may name a pharmacy by key and may never hold a state list.

   TESTOSTERONE IS SCHEDULE III and that shaped the shared layer. A pharmacy's
   controlled-substance licensure is much narrower than the states it can ship
   an ordinary compound to - Premier ships peptides to 38 states and testosterone
   to Texas. korb-pharmacies.js v1.6 gained `only` on a program so it can narrow
   a footprint rather than subtract 37 states from it by hand.

   TEXAS ONLY FROM 2026-12-17 (Don). KORB is closing its California office
   address, holds no California DEA registration, and prescribes no
   testosterone outside Texas. Empower is retired in korb-pharmacies.js, so
   hydrate() routes TRT to Texas (Premier) alone. The paragraph below is the
   history of the two-state routing and is kept as a record.

   VERIFIED 2026-09-16, and CALIFORNIA UPGRADED 2026-09-19. Don confirmed the
   routing. Premier is in live use for Texas patients today. Empower is LIVE for
   California - Don confirmed 2026-09-19 that it is a yes rather than pending.
   The 2026-09-16 wording said Empower had "accepted and approved test
   prescriptions, with no live patient prescription sent there yet", which was
   a statement about VOLUME and read as a statement about READINESS. Routing and
   licensure were confirmed on 16 September and never changed; both states have
   carried verified:true in korb-pharmacies.js since then.

   NOT COMPOUNDED, and this is the thing to get right. Testosterone cypionate
   200 mg/mL is a COMMERCIAL product that happens to be dispensed by a compounding
   pharmacy. Those are two different facts, and conflating them is what produced
   the original Compounded Drug Favorite entry carrying a Reason for Compounding
   on a commercial generic. It is a Tebra STANDARD prescription: the drug is
   selected from the drop-down, and the word compounded appears nowhere a provider
   can see. selfCheck asserts all of that.
   ============================================================================ */

var KORB_MENS = {

  meta: {
    version: '1.10',
    created: '2026-09-16',
    updated: '2026-12-17',
    owner: 'Director of Clinical Operations',
    extractedFrom: 'Provider_Reference/KORB_Mens_Health_Provider_Tool.html as at 2026-09-16',
    scope: 'Male testosterone replacement only. Female testosterone is a women\'s ' +
           'health question and belongs in korb-womens-data.js, not here.',
    entity: 'KORB Health Medical Texas PA',
    changelog: [
      '2026-12-17 (v1.10): TESTOSTERONE IS TEXAS ONLY, DON PRESCRIBING. Don, ' +
      '2026-12-17: the California office address is closing, KORB holds no ' +
      'California DEA registration, and no testosterone is prescribed outside ' +
      'Texas. Empower is retired in korb-pharmacies.js v1.22, so routing is ' +
      '{ TX: premier } and the PMP list is Texas only. The California prescribers, ' +
      'the Empower prescribing section and the CURES line are removed. Dose, ' +
      'labs, safety and the Premier prescribing blocks are unchanged.',
      '2026-11-16 (v1.9): THE 300 ng/dL THRESHOLD. Don asked for it on the tool. The ' +
      'follow-up screen asks the morning total testosterone band (under 300, 300 to 400, ' +
      'over 400 ng/dL) and, under 300, how many low draws; the eligibility gates state ' +
      'it. From SOP 1.1 and 3.2: one low draw with documented symptoms is provider ' +
      'discretion, 300 to 400 needs free T and SHBG, over 400 looks for other causes. ' +
      'Items can now carry `flags`, a list, read through preScreenFlagFor().',
      '2026-11-12 (v1.8): NEXT VISIT FROM THE VISIT DATE. Don, 2026-11-12: a patient seen ' +
      'that morning was shown a next visit a week in the past, because the tool counted the ' +
      'next visit, the lab order and the next prescription from the PMP last fill date. ' +
      'The PMP fill is the supply the patient is on now; the prescription written at this ' +
      'visit starts the next cycle. So the follow-up, labs and next send date now count ' +
      'from the visit date, and the PMP last fill date decides only when the pharmacy can ' +
      'release the prescription written today. scheduling.followUpCountsFrom added, ' +
      'refillCountsFrom reworded, and the two reference sentences that said refills run ' +
      'from the PMP and not the visit date corrected. pdmp is no longer typed here: it is ' +
      'read from korb-pharmacies.js at hydrate, with a login link per state, so the Men\'s ' +
      'and Women\'s tools show the same buttons. No dose, route, sig or Tebra field changed. ' +
      'Don Stevenson, PA-C.',
      '2026-10-19 (v1.7): TWO VISITS. Don asked for a toggle between the initial consult, ' +
      'which screens and orders baseline labs, and the follow-up, which reviews labs and is ' +
      'where testosterone is prescribed and dosed. Every preScreen section names its visit; ' +
      'the consult gains a PLAN section, the follow-up a SINCE THE CONSULT section that ' +
      're-confirms fertility plans before a prescription.',
      '2026-10-19 (v1.6): SCREEN MADE INTERACTIVE. Don asked for buttons instead of a fill-in ' +
      'template. preScreen items now carry a type, an optional detail box, showIf and a flag; ' +
      'preScreenItems(), preScreenFlags() and preScreenNote() replace preScreenText(), and the ' +
      'tool writes the finished chart note from the answers.',
      '2026-10-19 (v1.5): PRE-PRESCRIBING SCREEN. preScreen and preScreenText() added, ' +
      'a plain-text EMR template of the questions to ask before a first prescription, ' +
      'built from the contraindications, precautions, eligibility, cardiometabolic and ' +
      'fertility sections. States and baseline labs are filled from this file. The ' +
      'MEDICATIONS / PRIOR USE section is new and not from the SOP (Don, 2026-10-19). ' +
      'Rendered on the Mens Health Provider Tool with a Copy button.',
      '2026-09-16 (v1.0): CREATED. Open item 6. Extracted whole from ' +
      'KORB_Mens_Health_Provider_Tool.html, which had held every one of these facts as ' +
      'JavaScript inside a hand-built page. No clinical content was changed, ' +
      'reworded or added in the move; two things the tool got wrong are recorded ' +
      'as questions rather than fixed silently. Pharmacy and state facts were NOT ' +
      'copied; they come from korb-pharmacies.js at load.',
      '2026-09-16 (v1.1): NOT COMPOUNDED. Don answered all three questions. The ' +
      'Tebra entry matches the brand products: a STANDARD prescription, the drug ' +
      'selected from the drop-down, no Reason for Compounding, and the word ' +
      'compounded nowhere - the field and its cap are removed rather than emptied, ' +
      'because an empty field still renders a blank row and still invites somebody ' +
      'to fill it in. Routing verified. SHBG recorded as an add-on lab and left as ' +
      'is, pending the formal program review.',
      '2026-09-16 (v1.2): CLINICAL CONTENT CHANGED - THE 96 MG STEP IS GONE. ' +
      'Premier will not fill a 90-day supply at 96 mg/week: the vial runs 145 days ' +
      'at that dose, so a 90-day prescription leaves more than a third unused. The ' +
      'ladder now starts at 120, which is also the only starting dose. What this ' +
      'does and does not fix, measured rather than assumed: leftover volume on a ' +
      '90-day Rx goes 96mg=55 days wasted, 120mg=26, 144mg=7, 168mg=0. Removing 96 ' +
      'removes by far the worst case, but 120 and 144 still cap at 90 and still ' +
      'discard a remainder, and 168 is written for 83 days and discards nothing. So ' +
      'the discard counselling is NOT one rule across the ladder - an earlier draft ' +
      'of this entry claimed it was, which was wrong. A patient who needs less than 120 is ' +
      'instructed to take less and titrate up rather than being put back on a step ' +
      'the pharmacy will not dispense. The dose is recorded in removedDoses with ' +
      'the reason so it is not reinstated by someone reading an old document. ' +
      'Source: Don Stevenson, after speaking with Premier the week of 2026-09-08.',
      '2026-09-16 (v1.3): THE SAFETY PROTOCOL, which was entirely absent. This file ' +
      'was first extracted from KORB_Mens_Health_Provider_Tool.html, and that tool is a ' +
      'calculator - it carries dosing and Tebra fields and no safety protocol at all. ' +
      'So the reference shipped without an eligibility gate, precautions, hematologic ' +
      'or prostate management, cardiovascular screening, fertility counselling, a ' +
      'monitoring timeline, side effects or any discontinuation guidance. Don noticed ' +
      'and named most of it. Added from the Men\'s Health Testosterone SOP of ' +
      '2026-02-10: eligibility gate (Hct below 52, age-adjusted PSA, symptoms and labs ' +
      'aligned), relative contraindications, hematologic safety with the phlebotomy ' +
      'rule, age-banded PSA ranges, cardiometabolic screening, fertility with the ' +
      'adjuncts KORB does NOT offer stated as such, the baseline / 4-6 week / 12-week / ' +
      'annual timeline, the side-effect table, and stopping therapy. Two absolute ' +
      'contraindications gained the numbers the SOP carries and the tool did not: ' +
      'hematocrit above 52 at baseline, and desire for fertility WITHOUT gonadotropin ' +
      'or enclomiphene support. ' +
      'DOSING WAS NOT TAKEN FROM THE SOP. Don reworked TRT dosing the week of ' +
      '2026-09-08 and the SOP is last year, so the live values govern. The three ' +
      'disagreements - target band 400-700 against 600-800, ladder steps against ' +
      '10-15 percent adjustments, and the SOP Tebra favorites at 150 and 165 mg/week ' +
      'in units rather than mL - are recorded in sourceConflicts rather than ' +
      'reconciled, because reconciling them is a clinical decision.',
      '2026-09-16 (v1.4): FERTILITY MADE UNMISSABLE, and a cap check that was not ' +
      'checking. Don asked for both. Fertility moved from section 15 to section 3, ' +
      'so it is read before the dose ladder and before any prescribing block, and ' +
      'the standing warning is written once and rendered in three places - the ' +
      'baseline gate, its own section, and above BOTH sets of prescribing blocks, ' +
      'which is where a provider actually is when it matters. It uses the house ' +
      '.callout.warn style, which nothing else on this document claims. ' +
      'selfCheck now measures PHARMACY instructions as well as patient ' +
      'instructions; it had only ever measured the latter, and on the ' +
      'kit-shipping pharmacies the pharmacy note is the longer of the two.'
    ]
  },

  /* ── PRESCRIBING SIGN-OFF ──────────────────────────────────────────────────
     See rx-signoff.js. Empty: no TRT document has been through review, and the
     provider tool is not yet generated so it is not in the inventory either. */
  rxSignoff: {
    records: {
      /* Signed 2026-09-16, after Don read the document through on screen and
         asked for the last two changes himself - the Tebra character limits
         checked, and fertility moved up and made to stand out. "This document
         looks clean. Everything looks great. Let us go ahead and sign off." */
      /* KEY MIGRATED from "trt:trt" on 2026-09-17 when the program was renamed
         to Men's Health. The FINGERPRINT is unchanged and was re-verified after
         the rename: it is taken over the rendered prescribing blocks, which carry
         drug names and Tebra fields and no document title, so renaming the
         programme cannot and did not move it. Don's review of 2026-09-16 stands
         and has NOT been re-attested here. */
      "mens:mens": {
        "signedBy": "Donald Stevenson, PA-C",
        "role": "Director of Clinical Operations and Lead Provider",
        "date": "2026-09-16",
        "dataVersion": "1.4",
        "fingerprint": "fp-cf8e8b4e-39860",
        "blocks": 18,
        "attests": "Reviewed the prescribing blocks on this document as rendered - drug formulation, Tebra favorite name, quantity, unit, refill, days supply, patient instructions, pharmacy instructions and the charge codes - and approve them for use in prescribing."
      }
    }
  },
  /* See artifact-signoff.js. The TOOL is signed separately from the clinical
     reference even though both render from this file. The reference's signature
     covers the prescribing blocks; this one covers which state resolves to which
     pharmacy and whether it is prescribable at all - the Schedule III question,
     which is the fact a DEA registration or a state licence would move and which
     the reference's fingerprint would not notice. */
  artifactSignoff: {
    records: {
      "tool:mens": {
        "signedBy": "Donald Stevenson, PA-C",
        "role": "Director of Clinical Operations and Lead Provider",
        "date": "2026-11-21",
        "fingerprint": "fp-7346640d-18002",
        "covers": "2 states, 18 prescribing blocks",
        "attests": "Reviewed this tool as rendered - the states it covers, the pharmacies and products it offers for each of them, what it blocks and where, and the Tebra prescribing blocks it produces - and approve it for use by the provider team.",
        "note": "Re-signed 2026-11-21 on Don's instruction in chat (\"Re-sign the Men's Health Provider Tool\"). Bisected before signing: the 2026-10-21 signature held through 1b9fe95 and went stale at 2636643 (2026-11-16, korb-mens-data v1.9), the 300 ng/dL total testosterone threshold: the follow-up screen asks the morning band (under 300, then how many low draws, one with documented symptoms being provider discretion per SOP 1.1; 300 to 400, add free T and SHBG first; over 400, look for other causes), with matching eligibility gates. The same commit made the probe press every choice answer, so this signature covers the flag wording of every answer on the screen. The fingerprint now equals the one at 2636643: nothing else has moved. Tebra blocks (18) and TX/CA routing unchanged. Scheduling dates remain outside the probe.",
        "superseded": {
          "signedBy": "Donald Stevenson, PA-C",
          "role": "Director of Clinical Operations and Lead Provider",
          "date": "2026-10-21",
          "fingerprint": "fp-8c1ec8ed-15248",
          "covers": "2 states, 18 prescribing blocks",
          "attests": "Reviewed this tool as rendered - the states it covers, the pharmacies and products it offers for each of them, what it blocks and where, and the Tebra prescribing blocks it produces - and approve it for use by the provider team.",
          "note": "Signed 2026-10-21 on Don's instruction in chat: 'I've read it and approve the screen as written.' What moved since the 2026-09-26 signature: the pre-prescribing screen and the Initial consult / Follow-up toggle (commits 335754a, c230444, 2fbf4d6, korb-mens-data v1.5 to v1.7). Tebra blocks (18) and TX/CA routing unchanged. Approved as written, including five judgment calls raised in review: PSA stops at the age-adjusted range rather than only above 4.0/3.0; hematocrit stops at 52.0% exactly; clot history is settle-first pending thrombophilia; family history counts as high risk for the 3.0 PSA hold; and the MEDICATIONS / PRIOR USE notes (opioids, finasteride/dutasteride, prior steroid use), which are not from the SOP.",
          "superseded": {
            "signedBy": "Donald Stevenson, PA-C",
            "role": "Director of Clinical Operations and Lead Provider",
            "date": "2026-09-26",
            "fingerprint": "fp-366e7e0a-10590",
            "covers": "2 states, 18 prescribing blocks",
            "attests": "Reviewed this tool as rendered - the states it covers, the pharmacies and products it offers for each of them, what it blocks and where, and the Tebra prescribing blocks it produces - and approve it for use by the provider team.",
            "note": "Signed 2026-09-25 on Don's instruction in chat. What moved since the 2026-09-21 signature: testosterone is drawn midway between injections, not at trough (commits d301775, e00185d). The panel note, the titration table, and the Tebra note and lab-queue text now name the midway point for the chosen route.",
            "superseded": {
              "signedBy": "Donald Stevenson, PA-C",
              "role": "Director of Clinical Operations and Lead Provider",
              "date": "2026-09-21",
              "fingerprint": "fp-ddf4b597-10572",
              "covers": "2 states, 18 prescribing blocks",
              "attests": "Reviewed this tool as rendered - the states it covers, the pharmacies and products it offers for each of them, what it blocks and where, and the Tebra prescribing blocks it produces - and approve it for use by the provider team.",
              "note": "Re-read on the live Pages site 2026-09-21 and approved. What moved since the 2026-09-17 signature: California upgraded from pending to LIVE with Empower, the needles renamed to draw-up needle and injection needle, lab results anchored to the draw, and the shared plan note brought inside the fingerprint. Don confirmed California shows Empower.",
              "superseded": {
                "signedBy": "Donald Stevenson, PA-C",
                "role": "Director of Clinical Operations and Lead Provider",
                "date": "2026-09-17",
                "fingerprint": "fp-e48db880-8894",
                "covers": "2 states, 18 prescribing blocks",
                "attests": "Reviewed this tool as rendered - the states it covers, the pharmacies and products it offers for each of them, what it blocks and where, and the Tebra prescribing blocks it produces - and approve it for use by the provider team."
              }
            }
          }
        }
      }
    }
  },



  /* -- DECISIONS -------------------------------------------------------------
     Three things were flagged on 2026-09-16 when this file was extracted from
     the hand-built tool. Don answered all three the same day. Recorded with the
     answer AND the reasoning, because the reasoning is what stops the next
     person quietly re-opening them. */
  decisions: [
    {
      id: 'commercial-not-compounded',
      question: 'The Tebra entry was built as a Compounded Drug Favorite with a ' +
        'Reason for Compounding field, while the drug string read "commercial generic".',
      answer: 'NOT COMPOUNDED. Testosterone cypionate 200 mg/mL is a commercial ' +
        'product. It is dispensed BY a compounding pharmacy, which is a different ' +
        'fact, and conflating the two is what produced the original entry. It is a ' +
        'Tebra STANDARD prescription: the drug is selected from the drop-down, there ' +
        'is no Reason for Compounding because nothing is compounded, and the word ' +
        'compounded appears nowhere. Same treatment as the brand GLP-1 products took ' +
        'on 2026-09-15.',
      decidedBy: 'Don Stevenson, PA-C',
      decidedOn: '2026-09-16'
    },
    {
      id: 'trt-pharmacy-licensure',
      question: 'TX to Premier and CA to Empower had never been verified against ' +
        'anything except the provider tool asserting it.',
      answer: 'CONFIRMED. Both pharmacies are set up and both states are LIVE. ' +
        'Premier is in live use for Texas patients today; Empower is live for ' +
        'California. korb-pharmacies.js carries verified:true on both. ' +
        'Testosterone is TEXAS AND CALIFORNIA ONLY - the two states where a KORB ' +
        'provider holds the DEA registration for Schedule III.',
      decidedBy: 'Don Stevenson, PA-C',
      decidedOn: '2026-09-19',
      supersededOn: '2026-12-17',
      supersededBy: 'Testosterone is Texas only, Don prescribing (Don, 2026-12-17). ' +
        'California ended with the California office address and DEA; Empower is retired.',
      supersedes: {
        decidedOn: '2026-09-16',
        answer: 'Empower has accepted and approved test prescriptions for ' +
          'California; no live patient prescription has gone there yet.',
        why: 'That sentence described how much the route had been USED and was ' +
          'read as whether it was READY. The routing itself was never pending.'
      }
    },
    {
      id: 'shbg-not-on-panel',
      question: 'The criterion for second-line SQ three times weekly is low SHBG, ' +
        'and SHBG is not on the standard panel.',
      answer: 'LEAVE IT. SHBG is an ADD-ON lab, ordered when it is wanted rather ' +
        'than drawn by default, so the criterion is reachable - it just is not ' +
        'answered by the standard panel. Whether SHBG should join that panel belongs ' +
        'to the formal TRT and Men\'s Health program review, not to a piecemeal change.',
      decidedBy: 'Don Stevenson, PA-C',
      decidedOn: '2026-09-16'
    }
  ],

  /* ── THE PRODUCT ───────────────────────────────────────────────────────────
     One presentation. Everything downstream is arithmetic on these numbers, so
     they are stated once and never restated. */
  product: {
    drug: 'Testosterone cypionate',
    schedule: 'III',
    concentrationMgPerMl: 200,
    vialMl: 10,
    vialMg: 2000,
    /* The exact string a provider SELECTS in the Tebra drug drop-down. Named
       `drug` rather than `drugFormulation` to match the brand GLP-1 products,
       because that is what it is: a commercial listing, not a compounded recipe. */
    drug: 'Testosterone Cypionate 200mg per mL inj (commercial generic)',
    commercial: true,
    compounded: false,
    dispensingNote: 'Dispensed BY a compounding pharmacy - Premier, in Texas - ' +
      'but the product itself is commercial. Those are different facts, and ' +
      'conflating them is what produced the original Compounded Drug Favorite entry ' +
      'on a commercial generic. Confirmed by Don 2026-09-16.',
    storage: 'Room temperature. Do NOT refrigerate at any point, including in ' +
             'transit. Discard 90 days after first use.',
    storageDays: 90
  },

  /* ── SCHEDULING CONSTANTS ──────────────────────────────────────────────────
     Controlled-substance workflow. Lifted unchanged from the tool. */
  scheduling: {
    sendLeadDays: 4,
    sendLeadWhy: 'Send the prescription 4 days before the pharmacy can release ' +
                 'it. Earlier is what triggers the too-early callback.',
    labLeadDays: 14,
    labLeadWhy: 'Order labs 14 days before the next visit. Results can take a ' +
                'week from the draw, so it must not be left to the final days.',
    maxDays: 90,
    maxDaysWhy: 'Nothing is dispensed or scheduled beyond 90 days. At 120 and ' +
                '144 mg per week the vial physically outlasts 90 days and the ' +
                'remainder is discarded; at 168 it runs out at 83 days and the ' +
                'prescription is written for 83. Never tell a patient the vial ' +
                'lasts longer than 90 days.',
    refillCountsFrom: 'PMP last fill date. It decides only when the pharmacy can release ' +
                      'the prescription written at this visit.',
    followUpCountsFrom: 'Visit date. The next visit, the lab order and the next ' +
                        'prescription count from the day the patient is seen, because the ' +
                        'prescription written that day starts the next cycle. Don, 2026-11-12.',
    /* Checking the state prescription-monitoring database before writing a
       Schedule III is a per-state legal requirement, and the database has a
       different name in each state. Added at Don's request 2026-09-16. Since
       2026-11-12 the name and login link live in korb-pharmacies.js `pdmp`,
       a state fact both testosterone tools read, and hydrate() fills this. */
    pdmp: {},
    pdmpRule: 'Check the patient prescription-monitoring database in THEIR state before ' +
      'every controlled-substance prescription, not just the first. It is how you find ' +
      'a patient receiving testosterone or other controlled substances from another ' +
      'prescriber. Record that you checked, and the last fill date, in the visit note.'
  },

  /* ── DOSES AND ROUTES ──────────────────────────────────────────────────────
     Every weekly dose divides exactly by every frequency at 200 mg/mL, which is
     why the ladder needs no rounding and the weekly dose in the chart is the
     weekly dose in the patient whatever the route. selfCheck asserts it. */
  /* 96 mg/week was removed on 2026-09-16. Premier will not fill a 90-day
     supply at that dose: at 96 mg a 10 mL vial runs 145 days, so a 90-day
     prescription leaves more than a third of the vial unused and the pharmacy
     would not dispense against it. Starting at 120 brings the written days and
     the vial closer together - 96 mg wasted 55 days of vial against a 90-day
     prescription, 120 wastes 26 - and a patient who needs less can be instructed
     to take less and titrate up. It does NOT make the discard rule uniform: 120
     and 144 still cap at 90 and discard a remainder, 168 runs the vial out at
     83 days and discards nothing.
     Source: Don Stevenson, after speaking with Premier the week of 2026-09-08. */
  weeklyDosesMg: [120, 144, 168],
  startingDosesMg: [120],
  removedDoses: [
    { mg: 96, removedOn: '2026-09-16',
      why: 'Premier will not fill 90 days at 96 mg/week - the vial runs 145 days ' +
           'and too much goes unused. Instruct a patient who needs less to take ' +
           'less from the 120 mg regimen rather than reinstating this step.' }
  ],

  routes: {
    im1: {
      key: 'im1', label: 'IM once weekly', short: 'IM', freq: 1, sq: false,
      freqWord: 'weekly',
      syringe: '3 mL Luer lock', drawNeedle: '23G 1in', injectNeedle: '25G 1in',
      secondLine: false
    },
    sq2: {
      key: 'sq2', label: 'SQ twice weekly', short: 'SQ', freq: 2, sq: true,
      freqWord: 'two times a week',
      syringe: '1 mL Luer lock', drawNeedle: '23G 1in', injectNeedle: '27G 1/2in',
      secondLine: false
    },
    sq3: {
      key: 'sq3', label: 'SQ three times weekly', short: 'SQ', freq: 3, sq: true,
      freqWord: 'three times a week',
      syringe: '1 mL Luer lock', drawNeedle: '23G 1in', injectNeedle: '27G 1/2in',
      secondLine: true,
      secondLineNote: 'Use when a patient on twice weekly has low SHBG, trough ' +
        'symptoms, or rising estradiol or hematocrit. It is not a starting ' +
        'regimen. Document the reason for the frequency in the note.'
    }
  },

  /* ── DOSE ROUTING ──────────────────────────────────────────────────────────
     ONE decision, written as data so a tool can render it and nobody can type a
     threshold into a page. Added 2026-09-21, after Robin proposed a provider
     decision tree for gut health on 2026-09-18 and Don asked to prove the shape
     on a programme whose rules already exist and are signed.

     THIS BLOCK STATES WHAT IS MISSING RATHER THAN FILLING IT IN. Every criterion
     below is copied from routes.sq3.secondLineNote, which is the protocol. Not
     one of the four carries a number, and one of them cannot be evaluated at all
     on the standard panel. A decision tree is the thing that makes that visible,
     because a branch cannot be drawn without saying where its value comes from.

     `threshold: null` means the protocol does not state one. Do not invent it
     here: it is a clinical judgement and it belongs to Don and Robin, recorded
     the same way every other ruling in this file is. */
  doseRouting: {
    question: 'Should this patient move from SQ twice weekly to SQ three times weekly?',
    from: 'sq2',
    to: 'sq3',
    source: 'routes.sq3.secondLineNote, Mens Health protocol 2026-02-10',
    rule: 'any',   /* the note reads "low SHBG, trough symptoms, or rising
                      estradiol or hematocrit" - any ONE is sufficient */
    notAStartingRegimen: true,
    documentation: 'Document the reason for the frequency in the note.',

    criteria: [
      {
        id: 'shbg',
        label: 'Low SHBG',
        kind: 'lab',
        lab: 'Sex Hormone-Binding Globulin (SHBG)',
        onStandardPanel: false,
        addOn: { quest: '30740', code: 'KLAB30740', price: '$105' },
        threshold: null,
        comparison: 'absolute',
        /* THE GAP THIS WHOLE EXERCISE FOUND, and it was already written down in
           decisions as 'shbg-not-on-panel'. A provider following the protocol
           cannot apply this criterion, because the number is not ordered. */
        blocked: 'SHBG is an add-on lab and is not on the KORB TRT panel. A ' +
                 'provider who has not ordered it separately has no value to judge.'
      },
      {
        id: 'trough',
        label: 'Trough symptoms',
        kind: 'symptom',
        onStandardPanel: null,
        threshold: null,
        comparison: 'clinical',
        note: 'Reported by the patient, not a lab: symptoms returning toward the ' +
              'end of the dosing interval. Labs are drawn midway between injections, ' +
              'per labPanel.timing, so a mid-interval level can sit in band while ' +
              'the patient is symptomatic before the next dose.'
      },
      {
        id: 'estradiol',
        label: 'Rising estradiol',
        kind: 'lab',
        lab: 'Estradiol',
        onStandardPanel: true,
        quest: '4021',
        threshold: null,
        comparison: 'trend',
        /* "Rising" is a comparison against this patient's own prior draw, not a
           number. So the criterion needs TWO results, which means it cannot be
           applied at baseline at all. */
        needsPrior: true
      },
      {
        id: 'hematocrit',
        label: 'Rising hematocrit',
        kind: 'lab',
        lab: 'Hematocrit (from CBC)',
        onStandardPanel: true,
        quest: '1759',
        threshold: null,
        comparison: 'trend',
        needsPrior: true,
        note: 'Separate from the eligibility gate. Hct above 52 is a hold and ' +
              'manage - donate or draw, then resume - and not a permanent ' +
              'exclusion. Don, 2026-09-17.'
      }
    ],

    /* Every one of these is a question for Don and Robin, not a defect to fix in
       code. They are listed here so the tool can show them rather than paper
       over them, and so the next person does not quietly invent an answer. */
    openQuestions: [
      'What SHBG value is "low"? The protocol gives no number.',
      'Should SHBG join the standard TRT panel? It is the only criterion here ' +
        'that cannot be evaluated without a separate order, and it costs $105. ' +
        'Already raised as decisions.shbg-not-on-panel and left open.',
      'How much of a rise in estradiol or hematocrit counts? Both are trends ' +
        'against the patients own prior draw, so neither can be applied at ' +
        'baseline.',
      'Is any one criterion really sufficient, or do some combinations matter ' +
        'more than others? The note reads as "any", which is how this is coded.'
    ]
  },

  /* Two needles, always. The one instruction most likely to be dropped in a
     rewrite and the one that makes the injection possible. */
  technique: 'Testosterone cypionate is a viscous oil: draw up with the draw-up ' +
    'needle, then change to the injection needle to inject. Gauges are per route ' +
    'in routes.*.drawNeedle and routes.*.injectNeedle. Do not use insulin ' +
    'syringes, which have a fixed needle and are marked in units. All volumes ' +
    'are read in mL on a Luer lock barrel.',

  /* ── LAB PANEL ─────────────────────────────────────────────────────────────
     Quest codes. Ordered in full at baseline and at every follow-up. */
  labPanel: {
    tests: [
      { name: 'FSH & LH', code: '7137' },
      { name: 'PSA, Total', code: '5363' },
      { name: 'Prolactin', code: '746' },
      { name: 'CBC', code: '1759' },
      { name: 'Estradiol', code: '4021' },
      { name: 'Testosterone, Total, MS', code: '15983' }
    ],
    orderedAs: 'Select the KORB TRT panel in the Quest integration in Tebra. The ' +
               'panel is already built; the tests below are listed for reference and are ' +
               'NOT ordered individually.',
    timing: 'Draw in the MORNING, FASTING, before 10:00 - the KORB standard for all ' +
            'lab draws, and the window the Men\'s Health SOP specifies for testosterone ' +
            '(7 to 10 AM). Draw testosterone MIDWAY BETWEEN INJECTIONS: day 3 to 4 ' +
            'after an IM once weekly dose, about 48 hours after an SQ twice weekly ' +
            'dose, about 24 hours after an SQ three times weekly dose. This is the ' +
            'Endocrine Society timing for cypionate, and the 400 - 700 ng/dL goal ' +
            'band is a mid-interval band. Don, 2026-09-25.',
    cadence: 'Full panel at baseline and at each follow-up. Recheck 6 to 8 weeks ' +
             'after any change.',
    /* ADD-ON LABS, with the billing code and price. From the Men's Health
       protocol of 2026-02-10, which is where this table lives; the provider tool
       never carried it and the first cut of the reference did not either. The
       provider who orders one of these owns every result it returns, including
       findings unrelated to testosterone - that disclaimer is the SOP's and is
       reproduced rather than summarised. */
    addOn: [
      { name: 'Testosterone, Free (Dialysis) and Total, LC/MS/MS', quest: '37073', code: 'KLAB37073', price: '$275' },
      { name: 'Sex Hormone-Binding Globulin (SHBG)', quest: '30740', code: 'KLAB30740', price: '$105' },
      { name: 'Comprehensive Metabolic Panel', quest: '10231', code: 'KLAB10231', price: '$45' },
      { name: 'Lipid Panel', quest: '7600', code: 'KLAB7600', price: '$95' },
      { name: 'Hemoglobin A1c', quest: '496', code: 'KLAB496', price: '$55' },
      { name: 'Thyroid Panel with TSH, Free T3, Free T4', quest: '34429', code: 'KLAB34429', price: '$165' },
      { name: 'Vitamin D, 25-Hydroxy, Total, Immunoassay', quest: '17306', code: 'KLAB17306', price: '$185' },
      { name: 'DHEA Sulfate', quest: '402', code: 'KLAB402', price: '$155' },
      { name: 'C-Reactive Protein, Cardiac (High Sensitivity)', quest: '10124', code: 'KLAB10124', price: '$75' },
      { name: 'Ferritin', quest: '457', code: 'KLAB457', price: '$85' }
    ],
    addOnDisclaimer: 'Providers who order optional or add-on labs are responsible for ' +
      'reviewing, addressing and documenting ALL results, including abnormalities not ' +
      'directly related to TRT. Ordering additional labs expands the clinical scope of ' +
      'the encounter and may uncover comorbidities that require counselling, follow-up ' +
      'or referral. Order them when clinically indicated and when you are prepared to ' +
      'manage whatever comes back.',
    addOnLabs: ['SHBG', 'Free testosterone'],
    addOnLabsNote: 'ADD-ON labs, not part of the standard panel - ordered when they ' +
      'are wanted. The criterion for moving to SQ three times weekly is written ' +
      'against low SHBG, so that call needs the add-on drawn; it is reachable, just ' +
      'not answered by the default panel. Whether SHBG should join the standard ' +
      'panel belongs to the formal TRT and Men\'s Health program review. ' +
      'Confirmed by Don 2026-09-16: leave as is.'
  },

  /* ── TITRATION ─────────────────────────────────────────────────────────────
     Marker, threshold, action. Kept as rows because that is how it is read. */
  titration: {
    rule: 'Change one variable at a time. Adjusting dose and frequency together ' +
          'makes it impossible to know which one worked. Recheck labs 6 to 8 ' +
          'weeks after any change, drawn midway between injections.',
    rows: [
      { marker: 'Total testosterone (mid-interval)', threshold: 'Goal band 400 - 700 ng/dL',
        action: 'In band with symptoms resolved: hold current dose.' },
      { marker: 'Total testosterone (mid-interval)', threshold: 'Below 400 ng/dL with persistent symptoms',
        action: 'Move up one step on the ladder. Recheck in 6 to 8 weeks.' },
      { marker: 'Total testosterone (mid-interval)', threshold: 'Above 700 ng/dL',
        action: 'Move down one step, even if the patient feels well.' },
      { marker: 'Total testosterone (mid-interval)', threshold: 'Above 1000 ng/dL',
        action: 'Reduce dose regardless of symptoms. Supraphysiologic levels carry ' +
                'cardiovascular and polycythemia risk.' },
      { marker: 'Hematocrit', threshold: '50 - 53%',
        action: 'Warning range. Recheck, review sleep apnea and hydration, consider ' +
                'increasing injection frequency.' },
      { marker: 'Hematocrit', threshold: 'Above 54%',
        action: 'Intervene. Hold or reduce dose, increase frequency, and discuss ' +
                'therapeutic phlebotomy. Do not continue unchanged.' },
      { marker: 'Estradiol', threshold: 'Elevated with symptoms (gynecomastia, nipple ' +
                'tenderness, mood, fluid retention)',
        action: 'Increase injection frequency first. Reduce dose if that is ' +
                'insufficient. An aromatase inhibitor is a last resort.' },
      { marker: 'PSA', threshold: 'Rise greater than 1.4 ng/mL within 12 months, or ' +
                'absolute above 4.0 ng/mL',
        action: 'Refer to urology before continuing therapy.' }
    ]
  },

  /* ── DO NOT INITIATE ───────────────────────────────────────────────────────
     Absolute unless marked relative. Refer out. */
  contraindications: {
    lead: 'Do not initiate testosterone therapy with any of the following. Refer ' +
          'to PCP, urology, or the appropriate specialist.',
    items: [
      'Known or suspected prostate or breast cancer',
      'Hematocrit above 52% at baseline - hold and evaluate for erythrocytosis, ' +
      'dehydration or sleep apnea',
      'Severe untreated obstructive sleep apnea',
      'Uncontrolled heart failure; MI or stroke within the last 6 months',
      'Thrombophilia',
      'Active desire for fertility WITHOUT concurrent gonadotropin or enclomiphene ' +
      'support - KORB does not currently offer either, so this means refer',
      'PSA above 4.0 ng/mL, or above 3.0 ng/mL with high prostate cancer risk, ' +
      'without urological evaluation first'
    ]
  },

  /* ── PRICING ───────────────────────────────────────────────────────────────
     Program-wide, not per dose or per route. */
  pricing: {
    rows: [
      { item: 'Initial TRT labs', price: '$99', code: 'FITTRTQ100' },
      { item: 'Quarterly TRT - visit, medication, shipping', price: '$399', code: 'FITTRTQ001' }
    ],
    notes: [
      'KORB does not accept insurance.',
      'Add-on pricing is in the Optimization Products tool, so it is maintained in one place.'
    ]
  },

  /* ── TEBRA ─────────────────────────────────────────────────────────────────
     Caps are the house values. reasonForCompounding at 30 is tighter than
     anything in the other programs and came from the tool; it is kept because a
     cap that is too small only ever fails safe. */
  tebra: {
    /* STANDARD prescription, not a Compounded Drug Favorite. The drug is chosen
       from the Tebra drop-down. There is no Reason for Compounding field on a
       standard prescription, and nothing is being compounded to state in one, so
       the field and its 30-character cap are REMOVED from this file rather than
       left empty - an empty field still renders a blank row and still invites
       somebody to fill it in. Decided 2026-09-16; the same rule the brand GLP-1
       documents took on 2026-09-15. */
    kind: 'standard',
    caps: { ptInstructions: 140, pharmacyNotes: 170 },
    selectOnly: ['Drug'],
    selectOnlyNote: 'Select this from the Tebra drop-down. Do not copy and paste.',
    allowSubstitution: true,
    refill: '0',
    unit: 'ml',
    quantity: '10'
  },

  /* ── PHARMACY, FROM THE SHARED LAYER ───────────────────────────────────────
     Empty in source and filled by hydrate(). A typed fallback here would be a
     second copy of a pharmacy fact, and a stale one answers confidently. */
  states: {
    /* COMPUTED AT LOAD. { TX: 'premier' } since 2026-12-17. */
    routing: {},
    /* COMPUTED AT LOAD. Every state where any pharmacy can fill TRT. */
    offered: []
  },

  /* Who may prescribe a Schedule III in each state. A licensure fact about
     PEOPLE, not about a pharmacy, so korb-pharmacies.js is the wrong home and it
     stays here. korb-licensing is the register; this is the operating summary. */
  /* Names and credentials as the licensing register spells them - Don asked for
     consistency on 2026-09-16 after seeing "Larisa or LaTonya" here against
     "Latanya" elsewhere. korb-licensing is the register; these are copied from
     korb-providers.js in that repo, not typed from memory. */
  /* Texas only from 2026-12-17 (Don). California is gone: the California
     office address is closing and KORB holds no California DEA registration. */
  prescribers: {
    TX: 'Don Stevenson, PA-C',
    warning: 'Testosterone may only be prescribed in a state by the provider named ' +
             'for it. If that is not you, do not send the prescription. Route the ' +
             'patient to a provider registered in that state.'
  },

  /* -- WHERE THE SAFETY CONTENT CAME FROM -------------------------------------
     Sections below marked `source: 'SOP'` are from the Men's Health Testosterone
     SOP dated 2026-02-10, in korb-clinical-docs/docs/programs/. The first cut of
     this file was extracted only from the provider tool, which is a calculator
     and carries no safety protocol at all, so everything here was missing:
     the eligibility gate, precautions, hematologic and prostate management,
     cardiovascular screening, fertility, the monitoring timeline, side effects
     and discontinuation.

     DOSING WAS NOT TAKEN FROM THE SOP. Don reworked the TRT dosing in the week
     of 2026-09-08 and the SOP predates that, so on anything to do with dose,
     ladder, titration targets or Tebra fields the live data above governs and
     the SOP is stale. See sourceConflicts for the specific disagreements, which
     are recorded rather than reconciled - reconciling them is a clinical
     decision and belongs to Don, not to this file. */
  sourceConflicts: [
    {
      topic: 'Total testosterone target band',
      current: '400 - 700 ng/dL mid-interval, per titration.rows above.',
      sop: 'SOP 4.3 says target 600 - 800 ng/dL (mid-normal), sub-therapeutic ' +
           'below 500, supraphysiologic above 900.',
      resolution: 'CURRENT GOVERNS. The band is part of the dosing work of ' +
        '2026-09-08 and the SOP predates it. NOT merged. Flagged for Don because ' +
        'the two documents will be read side by side and the difference is large ' +
        'enough to change a dose decision.'
    },
    {
      topic: 'Titration step size',
      current: 'Move one step on the ladder - 120 / 144 / 168 mg per week.',
      sop: 'SOP 5.3 says adjust the total weekly dose by 10 - 15%.',
      resolution: 'CURRENT GOVERNS. A fixed ladder and a percentage adjustment ' +
        'are different methods, and the ladder is what the pharmacy fills.'
    },
    {
      topic: 'Starting dose and available doses',
      current: 'Start 120 mg/week. Ladder 120 / 144 / 168.',
      sop: 'SOP 5.3 says start 100 mg/week, with alternatives at 80 and 120 - 140. ' +
           'Its Tebra favorites are written at 150 and 165 mg/week and express the ' +
           'dose in UNITS rather than mL.',
      resolution: 'CURRENT GOVERNS, confirmed by Don 2026-09-16. The SOP favorites ' +
        'are last year and would not fill: 96 mg was removed because Premier will ' +
        'not dispense 90 days at that dose.'
    },
    {
      topic: 'When testosterone is drawn',
      current: 'Midway between injections, per labPanel.timing.',
      sop: 'This file said trough (injection day, before the dose) in labPanel and ' +
           'titration, and 48 hours post-injection in the 12-week monitoring row.',
      resolution: 'RESOLVED by Don 2026-09-25: midway, everywhere. The Endocrine ' +
        'Society 2018 guideline measures cypionate and enanthate midway between ' +
        'injections against a 400 - 700 ng/dL target, which is this file\'s band. ' +
        'A trough draw against a mid-interval band reads low and pushes the dose ' +
        'up. The SOP wording is a recommendation to Robin, who owns the protocol.'
    }
  ],

  /* -- ELIGIBILITY AND THE BASELINE GATE --------------------------------------
     source: SOP 2.4.2 and 3.3. What must be true before a first prescription.
     The provider tool had no concept of this at all - it would compute a
     perfectly good prescription for a patient who should not be started. */
  eligibility: {
    source: 'SOP',
    lead: 'Confirm ALL of the following before the first prescription. If any is ' +
          'not met, defer therapy and repeat testing or refer - hematology, ' +
          'urology or endocrinology as the finding indicates.',
    gates: [
      'Hematocrit below 52%.',
      'PSA within the age-adjusted normal range for the patient (see Prostate safety).',
      'Normal liver and kidney function, if tested.',
      'No absolute contraindication present.',
      'Morning total testosterone (7 to 10 AM) below 300 ng/dL: two low draws on ' +
      'separate days, or one low draw with documented symptoms at provider ' +
      'discretion. 300 to 400 ng/dL is borderline - add free testosterone and SHBG ' +
      'before deciding. Above 400 ng/dL with symptoms, look for other causes first ' +
      '(SOP 1.1, 3.2).',
      'Symptoms and laboratory findings align. Testosterone deficiency is diagnosed ' +
      'on both, not on a number alone.',
      'FERTILITY HAS BEEN ASKED ABOUT AND THE ANSWER DOCUMENTED. See the next section.'
    ],
    documentation: 'Abnormal labs must be documented in Tebra with an interpretation ' +
      'and a plan, not merely filed. Where therapy proceeds despite a borderline ' +
      'finding, the note must carry the rationale.'
  },

  /* -- PRECAUTIONS. Not absolute bars; things to settle first. source: SOP 3.4 */
  precautions: {
    source: 'SOP',
    lead: 'Relative contraindications. These are not absolute bars, but each needs ' +
          'addressing before therapy rather than after.',
    items: [
      'Polycythemia, or hematocrit above 50% - re-evaluate for sleep apnea, ' +
      'dehydration or high-dose therapy.',
      'Prostate enlargement (BPH) - monitor urinary symptoms and the PSA trend.',
      'Severe lower urinary tract symptoms (AUA score above 19) - refer to urology first.',
      'Untreated thyroid dysfunction, metabolic syndrome or severe obesity - optimise first.',
      'Psychiatric instability or uncontrolled mood disorder - stabilise first, and ' +
      'coordinate with the PCP.',
      'High cardiovascular risk or active atherosclerosis - obtain clearance from the ' +
      'PCP or a cardiologist.'
    ]
  },

  /* -- HEMATOLOGIC SAFETY. source: SOP 3.5 and 4.3 ---------------------------
     The one safety rule most likely to be needed and least likely to be
     remembered: what to do when the hematocrit climbs. */
  hematologic: {
    source: 'SOP',
    rules: [
      'Hold or reduce the dose if hematocrit reaches 54%.',
      'Require documented blood donation or therapeutic phlebotomy before restarting.',
      'Resume only after hematocrit is below 52%, with the intervention documented in the EHR.',
      'If hematocrit stays elevated despite intervention, refer to hematology.',
      'Above 52% on therapy, re-evaluate for dehydration or dosing interval before ' +
      'assuming the dose is the cause.'
    ],
    note: 'Erythrocytosis is the commonest reason to stop testosterone. More frequent ' +
      'smaller injections lower the peak and often resolve it without a dose reduction.'
  },

  /* -- PROSTATE SAFETY. source: SOP 3.6 -------------------------------------- */
  prostate: {
    source: 'SOP',
    lead: 'Obtain a baseline PSA for all men, and particularly those 40 and older ' +
          'or with risk factors. Use age-adjusted ranges.',
    ranges: [
      { age: '40 - 49', range: '0.0 - 2.5 ng/mL', action: 'Above 2.5, evaluate family history and risk.' },
      { age: '50 - 59', range: '0.0 - 3.5 ng/mL', action: 'Above 3.5, consider urology referral.' },
      { age: '60 - 69', range: '0.0 - 4.5 ng/mL', action: 'Above 4.5, further diagnostic review.' },
      { age: '70 and older', range: '0.0 - 6.5 ng/mL', action: 'Evaluate in the context of comorbidities.' }
    ],
    holdRule: 'Hold TRT and refer to urology if PSA is above 4.0 ng/mL, or above ' +
      '3.0 in a high-risk group, or has risen more than 1.4 ng/mL in 12 months. ' +
      'Resume only after urology clearance and a documented negative malignancy ' +
      'evaluation.'
  },

  /* -- CARDIOVASCULAR AND METABOLIC. source: SOP 3.7 ------------------------- */
  cardiometabolic: {
    source: 'SOP',
    items: [
      'Do not begin TRT until blood pressure is controlled, below 140/90. This is ' +
      'harder over telemedicine - confirm the PCP or specialist is managing it and ' +
      'that it is in range.',
      'Screen for sleep apnea and obesity-related hypoventilation by referring the ' +
      'patient to their PCP.',
      'Assess HbA1c and a lipid panel for metabolic syndrome.',
      'Coordinate with the PCP or cardiology for known ASCVD or diabetes.',
      'Emphasise lifestyle optimisation - nutrition, exercise, stress reduction.'
    ]
  },

  /* -- FERTILITY. source: SOP 3.8 and 6 --------------------------------------
     Stated carefully. The SOP records that KORB does NOT currently offer the
     adjuncts, while listing them, and a document that lists a drug without that
     qualifier reads as an offer. */
  fertility: {
    source: 'SOP',
    /* One sentence, written once and rendered in three places: the baseline
       gate, its own section near the top, and above both sets of prescribing
       blocks. Don, 2026-09-16 - the providers who need it are the ones about to
       write a prescription, so it has to be where they are looking then, not
       eleven sections further down. */
    standingWarning: 'ASK ABOUT FERTILITY BEFORE YOU PRESCRIBE. Testosterone ' +
      'suppresses sperm production, and it can do so in a man who never raised ' +
      'the subject because he came in about energy or libido. Ask every patient ' +
      'whether he may want children, document the answer, and refer rather than ' +
      'treat if he does - KORB does not currently offer the adjuncts that ' +
      'preserve fertility alongside therapy.',
    lead: 'Testosterone suppresses spermatogenesis. Counsel every patient who may ' +
          'want children before starting, and document the discussion and the ' +
          'patient preference in the chart.',
    adjuncts: 'Enclomiphene 25 mg orally daily, or hCG 500 IU two to three times ' +
      'weekly, are the adjuncts that preserve fertility alongside therapy. ' +
      'KORB DOES NOT CURRENTLY OFFER EITHER. They are recorded here so the option ' +
      'is discussed and referred rather than overlooked, and they may be offered ' +
      'if a need arises.',
    absolute: 'An active desire for fertility WITHOUT that support is an absolute ' +
      'contraindication, not a relative one. Refer rather than treat.'
  },

  /* -- MONITORING TIMELINE. source: SOP 4.2 ---------------------------------- */
  monitoring: {
    source: 'SOP',
    rows: [
      { when: 'Baseline, before TRT', labs: 'TT, E2, LH/FSH, CBC, PSA, prolactin',
        why: 'Establish the diagnosis, confirm eligibility, identify contraindications.' },
      { when: '4 to 6 weeks after starting', labs: 'TT, E2, LH/FSH, CBC, PSA, prolactin',
        why: 'Initial therapeutic response, erythrocytosis risk, dose accuracy.' },
      { when: 'Every 12 weeks', labs: 'TT, E2, CBC, drawn midway between injections',
        why: 'Therapeutic response, erythrocytosis risk, dose accuracy.' },
      { when: 'Annually', labs: 'Full panel - TT, E2, LH/FSH, CBC, PSA, prolactin',
        why: 'Full annual review.' },
      { when: 'As indicated', labs: 'Any of the above, plus add-ons',
        why: 'Dose changes, side effects, or abnormal prior results.' }
    ],
    note: 'PSA applies to men 40 and older or with risk factors. Recheck 6 to 8 ' +
      'weeks after any dose or frequency change, drawn midway between injections.'
  },

  /* -- PRE-PRESCRIBING SCREEN. Don, 2026-10-19 ------------------------------
     The questions a provider asks before a first testosterone prescription,
     answered by clicking, and turned into a finished chart note by
     preScreenNote(). Built from the contraindications, precautions,
     eligibility, cardiometabolic and fertility sections above.

     Each item:  q      what the provider reads out (plain words)
                 label  how the answer is written in the chart note
                 type   yn (Yes / No), text (free entry), multi (tick any)
                 detail a box that opens for that answer, written after it
                 showIf only asked when another answer is set
                 flag   what an answer means: stop (do not start, refer),
                        first (settle before starting) or note (record it)

                 flags  the same, as a list, for a choice where more than
                        one answer raises a flag (read with preScreenFlagFor)

     The flag wording restates rules held above in this file - the
     contraindications, precautions and eligibility gates. If one of those
     rules changes, change its flag here in the same commit.

     The MEDICATIONS / PRIOR USE section is NOT from the SOP. Don added it on
     2026-10-19 as standard intake. The note is ASCII only, because it is
     pasted into an EMR field - same rule as the plan note. */
  preScreen: {
    /* Two visits, chosen by the toggle at the top of the tool. The initial
       consult screens the patient and orders baseline labs; the follow-up
       reviews those labs and decides, and is where a prescription is written.
       Don, 2026-10-19. Every section names the visit it belongs to. */
    visits: {
      initial:  { label: 'Initial consult', sub: 'Screen and order labs',
                  title: 'TRT INITIAL CONSULTATION' },
      followup: { label: 'Follow-up', sub: 'Review labs, prescribe and dose',
                  title: 'TRT FOLLOW-UP - LABS AND PRESCRIBING' }
    },
    sections: [
      { head: 'PATIENT', visit: 'initial', items: [
        { id: 'pcp', type: 'text', q: 'Who is your primary care provider?',
          label: 'PCP' }
      ] },
      { head: 'FERTILITY', visit: 'initial', items: [
        { id: 'kids', type: 'yn', q: 'Do you want children now or in the future?',
          label: 'Desires children now or in future',
          detail: { when: 'Y', label: 'Referred to' },
          flag: { when: 'Y', level: 'stop', text: 'Wants children. Testosterone suppresses sperm production and KORB does not offer fertility-preserving adjuncts. Refer rather than treat.' } },
        { id: 'fertCounsel', type: 'yn', q: 'Counseled that testosterone lowers sperm production?',
          label: 'Counseled on fertility effect',
          flag: { when: 'N', level: 'first', text: 'Fertility counseling not done. Ask and document before prescribing.' } }
      ] },
      { head: 'PROSTATE / BREAST', visit: 'initial', items: [
        { id: 'cancer', type: 'yn', q: 'Ever had prostate or breast cancer, or been told you might?',
          label: 'History of prostate or breast cancer, known or suspected',
          detail: { when: 'Y', label: 'Details' },
          flag: { when: 'Y', level: 'stop', text: 'Prostate or breast cancer, known or suspected. Do not start. Refer.' } },
        { id: 'psaHx', type: 'yn', q: 'Ever told your PSA was high, or sent to a urologist?',
          label: 'Prior elevated PSA or urology referral',
          detail: { when: 'Y', label: 'Details' },
          flag: { when: 'Y', level: 'first', text: 'Prior high PSA or urology referral. Check PSA against the age range; urology clearance first if above it.' } },
        { id: 'famPca', type: 'yn', q: 'Any prostate cancer in your family?',
          label: 'Family history of prostate cancer',
          flag: { when: 'Y', level: 'note', text: 'Family history of prostate cancer: PSA hold is 3.0 ng/mL, not 4.0.' } },
        { id: 'luts', type: 'yn', q: 'Urinary trouble: weak stream, up at night, hard to start, not emptying?',
          label: 'Urinary symptoms',
          flag: { when: 'Y', level: 'first', text: 'Urinary symptoms. Get an AUA score; above 19 means urology first.' } },
        { id: 'aua', type: 'text', q: 'AUA symptom score', label: 'AUA score',
          showIf: { id: 'luts', is: 'Y' } }
      ] },
      { head: 'BLOOD / CLOTTING', visit: 'initial', items: [
        { id: 'clot', type: 'yn', q: 'Ever had a blood clot, or told you have a clotting disorder?',
          label: 'History of blood clot or clotting disorder',
          detail: { when: 'Y', label: 'Details' },
          flag: { when: 'Y', level: 'first', text: 'Clot history. Thrombophilia is a contraindication; rule it out before starting.' } },
        { id: 'hctHx', type: 'yn', q: 'Ever told your blood count was high, or had blood drawn off for it?',
          label: 'Prior high hematocrit, donation or phlebotomy',
          flag: { when: 'Y', level: 'first', text: 'Prior high hematocrit. Re-evaluate for sleep apnea and dehydration before starting.' } }
      ] },
      { head: 'HEART / BLOOD PRESSURE', visit: 'initial', items: [
        { id: 'miStroke', type: 'yn', q: 'Heart attack or stroke in the last 6 months?',
          label: 'MI or stroke in the last 6 months',
          flag: { when: 'Y', level: 'stop', text: 'MI or stroke within 6 months. Do not start.' } },
        { id: 'hf', type: 'yn', q: 'Heart failure?', label: 'Heart failure' },
        { id: 'hfCtrl', type: 'yn', q: 'Is the heart failure under control?', label: 'Heart failure controlled',
          showIf: { id: 'hf', is: 'Y' },
          flag: { when: 'N', level: 'stop', text: 'Uncontrolled heart failure. Do not start.' } },
        { id: 'ascvd', type: 'yn', q: 'Known heart disease or blocked arteries?',
          label: 'Known heart disease or atherosclerosis',
          detail: { when: 'Y', label: 'Managed by' },
          flag: { when: 'Y', level: 'first', text: 'Known heart disease. PCP or cardiology clearance first.' } },
        { id: 'htn', type: 'yn', q: 'High blood pressure?', label: 'Hypertension',
          detail: { when: 'Y', label: 'Recent BP and who manages it' },
          flag: { when: 'Y', level: 'first', text: 'Hypertension. Confirm BP is below 140/90 and managed before starting.' } },
        { id: 'dm', type: 'yn', q: 'Diabetes?', label: 'Diabetes',
          flag: { when: 'Y', level: 'note', text: 'Diabetes. Check HbA1c and lipids; coordinate with the PCP.' } }
      ] },
      { head: 'SLEEP', visit: 'initial', items: [
        { id: 'snore', type: 'yn', q: 'Loud snoring, stop breathing in sleep, or wake up gasping?',
          label: 'Snoring, witnessed apneas or waking gasping',
          flag: { when: 'Y', level: 'first', text: 'Possible sleep apnea. Refer to the PCP for screening.' } },
        { id: 'osa', type: 'yn', q: 'Diagnosed with sleep apnea?', label: 'Diagnosed sleep apnea' },
        { id: 'cpap', type: 'yn', q: 'Using CPAP or other treatment?', label: 'Sleep apnea treated',
          showIf: { id: 'osa', is: 'Y' },
          flag: { when: 'N', level: 'stop', text: 'Untreated sleep apnea. Severe untreated OSA is a contraindication.' } }
      ] },
      { head: 'OTHER CONDITIONS', visit: 'initial', items: [
        { id: 'thyroid', type: 'yn', q: 'Thyroid problem?', label: 'Thyroid disease' },
        { id: 'thyroidTx', type: 'yn', q: 'Is the thyroid treated?', label: 'Thyroid treated',
          showIf: { id: 'thyroid', is: 'Y' },
          flag: { when: 'N', level: 'first', text: 'Untreated thyroid disease. Optimize first.' } },
        { id: 'liverKidney', type: 'yn', q: 'Liver or kidney disease?', label: 'Liver or kidney disease',
          flag: { when: 'Y', level: 'first', text: 'Liver or kidney disease. Function must be normal before starting.' } },
        { id: 'mood', type: 'yn', q: 'Depression, anxiety, bipolar or another mood condition?',
          label: 'Mood disorder' },
        { id: 'moodStable', type: 'yn', q: 'Is it stable right now?', label: 'Mood disorder stable',
          showIf: { id: 'mood', is: 'Y' },
          flag: { when: 'N', level: 'first', text: 'Mood disorder not stable. Stabilize first and coordinate with the PCP.' } }
      ] },
      { head: 'SYMPTOMS', visit: 'initial', items: [
        { id: 'symptoms', type: 'multi', q: 'What brought you in?', label: 'Presenting symptoms',
          options: ['Low energy', 'Low libido', 'Erectile dysfunction', 'Low mood',
                    'Loss of muscle or strength', 'Poor sleep', 'Brain fog'] },
        { id: 'symptomsOther', type: 'text', q: 'Other symptoms', label: 'Other symptoms' }
      ] },
      { head: 'MEDICATIONS / PRIOR USE', visit: 'initial', items: [
        { id: 'aas', type: 'yn', q: 'Ever used testosterone or steroids, from any clinic or online?',
          label: 'Prior testosterone or anabolic steroid use',
          detail: { when: 'Y', label: 'What, when, last dose' },
          flag: { when: 'Y', level: 'note', text: 'Prior testosterone or steroid use. Baseline labs may not reflect natural levels.' } },
        { id: 'opioids', type: 'yn', q: 'Taking opioid pain medicine?', label: 'Opioids',
          flag: { when: 'Y', level: 'note', text: 'Opioids can lower testosterone.' } },
        { id: 'fiveAri', type: 'yn', q: 'Taking finasteride or dutasteride?', label: 'Finasteride or dutasteride',
          flag: { when: 'Y', level: 'note', text: 'Finasteride or dutasteride lowers PSA; read PSA with that in mind.' } },
        { id: 'hormones', type: 'yn', q: 'Taking clomiphene or any other hormone?', label: 'Clomiphene or other hormone therapy',
          detail: { when: 'Y', label: 'Which' } },
        { id: 'medsOther', type: 'text', q: 'Other relevant medications', label: 'Other medications' }
      ] },
      { head: 'PLAN', visit: 'initial', items: [
        { id: 'consultDecision', type: 'choice', q: 'Decision', label: 'Decision',
          options: ['Order baseline labs', 'Refer', 'Not a candidate'] },
        { id: 'labsOrdered', type: 'yn', q: 'Baseline labs ordered ({BASELINE_LABS})?',
          label: 'Baseline labs ordered ({BASELINE_LABS})',
          showIf: { id: 'consultDecision', is: 'Order baseline labs' } },
        { id: 'consultPlan', type: 'text', q: 'Plan or referral', label: 'Plan' }
      ] },
      { head: 'SINCE THE CONSULT', visit: 'followup', items: [
        { id: 'changed', type: 'yn', q: 'Any change in health or medications since the consult?',
          label: 'Change in health or medications since consult',
          detail: { when: 'Y', label: 'What changed' },
          flag: { when: 'Y', level: 'first', text: 'Health or medications changed since the consult. Re-check what it affects before prescribing.' } },
        { id: 'stillNoKids', type: 'yn', q: 'Still no plans for children?',
          label: 'Still no plans for children',
          flag: { when: 'N', level: 'stop', text: 'Now wants children. Testosterone suppresses sperm production and KORB does not offer fertility-preserving adjuncts. Refer rather than treat.' } }
      ] },
      { head: 'LABS AND DECISION', visit: 'followup', items: [
        { id: 'labsReviewed', type: 'yn', q: 'Baseline labs reviewed ({BASELINE_LABS})?',
          label: 'Baseline labs reviewed ({BASELINE_LABS})',
          flag: { when: 'N', level: 'first', text: 'Baseline labs not reviewed. Review before prescribing.' } },
        /* The diagnostic threshold, SOP 1.1 and 3.2. Don, 2026-11-16. */
        { id: 'ttRange', type: 'choice', q: 'Morning total testosterone (7 to 10 AM draw)?',
          label: 'Morning total testosterone',
          options: ['Under 300 ng/dL', '300 to 400 ng/dL', 'Over 400 ng/dL'],
          flags: [
            { when: '300 to 400 ng/dL', level: 'first', text: 'Borderline total testosterone, 300 to 400 ng/dL. Add free testosterone and SHBG before deciding.' },
            { when: 'Over 400 ng/dL', level: 'first', text: 'Total testosterone over 400 ng/dL. Look for other causes first: thyroid, sleep apnea, depression, medications. Do not start on symptoms alone.' }
          ] },
        { id: 'ttDraws', type: 'choice', q: 'How many low morning draws?', label: 'Low morning draws',
          options: ['Two, on separate days', 'One, symptoms documented'],
          showIf: { id: 'ttRange', is: 'Under 300 ng/dL' },
          flag: { when: 'One, symptoms documented', level: 'note', text: 'One low draw with documented symptoms: allowed at provider discretion (SOP 1.1). National guidelines (AUA) ask for two.' } },
        { id: 'hctOk', type: 'yn', q: 'Hematocrit below 52%?', label: 'Hematocrit below 52%',
          flag: { when: 'N', level: 'stop', text: 'Hematocrit 52% or above. Hold and evaluate for erythrocytosis, dehydration or sleep apnea.' } },
        { id: 'psaOk', type: 'yn', q: 'PSA within the age-adjusted range?', label: 'PSA within age-adjusted range',
          flag: { when: 'N', level: 'stop', text: 'PSA above the age-adjusted range. Urology evaluation first.' } },
        { id: 'align', type: 'yn', q: 'Do symptoms and labs agree?', label: 'Symptoms and labs align',
          flag: { when: 'N', level: 'first', text: 'Symptoms and labs do not agree. Do not diagnose on a number alone.' } },
        { id: 'decision', type: 'choice', q: 'Decision', label: 'Decision',
          options: ['Start TRT', 'Defer', 'Refer'] },
        { id: 'plan', type: 'text', q: 'Plan or referral', label: 'Plan' }
      ] }
    ],
    levels: {
      stop:  'DO NOT START / REFER',
      first: 'SETTLE BEFORE STARTING',
      note:  'NOTES'
    }
  },

  /* -- SIDE EFFECTS. source: SOP 9.4 ----------------------------------------- */
  sideEffects: {
    source: 'SOP',
    rows: [
      { system: 'Hematologic', effect: 'Elevated hematocrit',
        action: 'Increase hydration; consider dose adjustment, more frequent smaller ' +
                'injections, or phlebotomy if hematocrit reaches 54%.' },
      { system: 'Endocrine', effect: 'Elevated estradiol',
        action: 'Review for mood change, bloating and gynecomastia. Treat only if symptomatic.' },
      { system: 'Dermatologic', effect: 'Acne, oily skin, hair thinning',
        action: 'Advise skin hygiene; avoid over-supplementation such as DHEA.' },
      { system: 'Mood and CNS', effect: 'Irritability, mood swings',
        action: 'Assess estradiol and stress. Avoid abrupt dose increases.' },
      { system: 'Cardiovascular', effect: 'Fluid retention, raised blood pressure',
        action: 'Monitor blood pressure; ensure hydration and reduce sodium.' },
      { system: 'Genitourinary', effect: 'Reduced fertility, testicular atrophy',
        action: 'Discuss fertility preservation. See Fertility - KORB does not ' +
                'currently offer the adjuncts.' }
    ],
    note: 'Document the symptom review, the education given and the plan for any ' +
      'side effect the patient reports.'
  },

  /* -- DISCONTINUATION. source: SOP 9.7 -------------------------------------- */
  discontinuation: {
    source: 'SOP',
    triggers: [
      'Hematocrit persistently above 54%.',
      'PSA elevation not cleared by urology.',
      'Patient preference, or side effects that outweigh the benefit.'
    ],
    counselling: [
      'Endogenous testosterone may take 6 to 12 weeks to return to normal.',
      'Taper gradually rather than stopping abruptly, or transition to enclomiphene ' +
      'to support recovery, noting that KORB does not currently offer it.',
      'Schedule a follow-up telemedicine visit 6 to 8 weeks after stopping, to ' +
      'review labs and symptoms.'
    ],
    refusal: 'If the patient declines recommended labs, phlebotomy or a follow-up ' +
      'visit, document the refusal and the counselling on the associated risks.'
  },

  /* -- THE STANDALONE DOCUMENT ------------------------------------------------
     Every other KORB program has a reference a provider can read without
     driving a tool: GLP-1 has ten monographs, FH&L four references, add-ons
     one. TRT had only the interactive tool, so a provider who wanted to read
     the protocol had to operate a calculator to see it. This is that document.

     Generated by build-clinical-docs.js from this file, so it cannot drift from
     the tool - both read the same doses, the same ladder, the same thresholds.
     Sections are ordered the way a provider actually needs them: what this is,
     what it costs, where it can go, then the dosing, then the prescriptions,
     then the monitoring, then the stop conditions.

     The tables are NOT typed here. Anything derivable is built in documentBuild()
     below from the same values the tool uses, because a second copy of the dose
     ladder is a second thing to forget. */
  document: {
    id: 'mens',
    file: 'KORB_Mens_Health_Clinical_Reference',
    title: "Men's Health Clinical Reference",
    subtitle: 'Testosterone replacement - testosterone cypionate',
    kicker: 'Provider use only',
    entity: 'KORB Health Medical Texas PA',
    version: '1.1',
    effective: '2026-09-16',
    supersedes: 'Nothing. This is the first standalone TRT reference; before it, ' +
      'the protocol existed only inside the TRT Provider Tool.',
    intro: 'Testosterone cypionate 200 mg/mL for male testosterone replacement. ' +
      'This document is the protocol. The TRT Provider Tool computes the visit, ' +
      'refill and lab dates for a specific patient and produces the same ' +
      'prescribing fields shown here; both read this data file, so they cannot ' +
      'disagree.',
    pharmacyOrder: ['premier'],
    sections: []   /* built below - see documentBuild() */
  },

  /* Fills document.sections from the clinical data above. Called at the bottom
     of this file, so the document is ready whether it is loaded in a browser or
     required by the builder, and so no fact in it is typed twice. */
  documentBuild: function () {
    var T = this, d = this.document;
    var money = function (r) { return [r.item, r.price, r.code]; };
    var ladder = T.ladder();
    var routeOrder = ['im1', 'sq2', 'sq3'];

    d.sections = [
      {
        id: 'how', heading: 'How TRT works at KORB',
        body: [
          T.product.drug + '. One presentation, one concentration: ' +
            T.product.concentrationMgPerMl + ' mg/mL in a ' + T.product.vialMl +
            ' mL vial (' + T.product.vialMg + ' mg).',
          'This is a COMMERCIAL product. It is dispensed by a compounding pharmacy, ' +
            'which is a different thing, and the Tebra entry is an ordinary standard ' +
            'prescription - the drug is selected from the drop-down and there is no ' +
            'reason for compounding, because nothing is compounded.',
          'Testosterone is a Schedule ' + T.product.schedule + ' controlled substance. ' +
            'The pharmacy releases a refill no earlier than the PMP last fill date plus ' +
            'the days supply. The next visit and labs count from the visit date. Nothing ' +
            'is dispensed or scheduled beyond ' + T.scheduling.maxDays + ' days.',
          'Storage: ' + T.product.storage
        ]
      },
      {
        id: 'eligibility', heading: 'Before you start - the baseline gate',
        render: 'bullets',
        body: [T.eligibility.lead],
        bullets: T.eligibility.gates,
        callouts: [T.eligibility.documentation]
      },
      {
        id: 'fertility', heading: 'Fertility - ask before you prescribe',
        render: 'bullets',
        warn: true,
        body: [T.fertility.lead],
        bullets: [T.fertility.absolute, T.fertility.adjuncts],
        callouts: [T.fertility.standingWarning]
      },
      {
        id: 'pricing', heading: 'Pricing and charge codes',
        render: 'table',
        columns: ['Item', 'Price', 'Charge code'],
        rows: T.pricing.rows.map(money),
        copyColumn: 2,
        /* Only the patient-facing fact. "Add-on pricing is in the Optimization
           Products tool" is an instruction to whoever maintains the data, not
           something a prescriber needs mid-consultation - Don, 2026-09-16. */
        callouts: [T.pricing.notes[0]]
      },
      {
        id: 'availability', heading: 'Pharmacy, states and who may prescribe',
        render: 'table',
        columns: ['State', 'Pharmacy', 'Prescriber', 'Ships the injection kit'],
        rows: Object.keys(T.states.routing).sort().map(function (st) {
          var key = T.states.routing[st];
          var ph = KORB_PHARMACIES.pharmacies[key];
          return [KORB_PHARMACIES.stateName(st) + ' (' + st + ')', ph.name,
                  T.prescribers[st] || 'NONE NAMED',
                  ph.programs.trt.suppliesKit ? 'Yes' : 'No'];
        }),
        body: ['TRT is offered in these states only. Testosterone is Schedule ' +
               T.product.schedule + ' and controlled-substance licensure is far narrower ' +
               'than a pharmacy general shipping footprint, so a pharmacy that fills ' +
               'peptides into a state cannot necessarily fill testosterone there.'],
        callouts: [T.prescribers.warning]
      },
      {
        id: 'ladder', heading: 'Dose ladder',
        render: 'table',
        columns: ['Weekly dose'].concat(routeOrder.map(function (rk) {
          return T.routes[rk].label + ' (' + T.routes[rk].syringe + ')';
        })).concat(['Vial lasts', 'Days written']),
        rows: ladder.map(function (r) {
          return [r.weeklyMg + ' mg'].concat(routeOrder.map(function (rk) {
            return r.volumes[rk].toFixed(2) + ' mL';
          })).concat([r.vialDays + ' days', r.rxDays + ' days']);
        }),
        body: ['Start at ' + T.startingDosesMg.join(' or ') + ' mg per week. Every step ' +
               'is exact on all three routes at ' + T.product.concentrationMgPerMl +
               ' mg/mL, so the weekly dose in this table is the weekly dose in the ' +
               'patient regardless of route. All volumes are read in mL on a Luer lock barrel.'],
        callouts: [
          T.technique,
          'Where the vial lasts longer than the days written, the prescription stops at ' +
            T.scheduling.maxDays + ' days and the patient discards the remainder when the ' +
            'next supply arrives. Never tell a patient the vial lasts longer than ' +
            T.scheduling.maxDays + ' days.',
          T.routes.sq3.secondLineNote
        ]
      },
      {
        id: 'rx-premier', heading: 'Prescribing - Premier Pharmacy',
        render: 'trtPrescribing', pharmacy: 'premier',
        warnBefore: T.fertility.standingWarning,
        body: ['One complete entry per dose and route. The Name field encodes both, ' +
               'so each combination is its own Tebra favorite and is written out in full ' +
               'rather than factored - a provider copies a whole block into Tebra.']
      },
      {
        id: 'labs', heading: 'Standard lab panel',
        render: 'table',
        columns: ['Test', 'Quest code'],
        rows: T.labPanel.tests.map(function (t) { return [t.name, t.code]; }),
        /* No copy buttons. The panel is already built in the Quest integration
           in Tebra - a provider selects "KORB TRT panel" and does not order
           these one at a time, so a Copy button offers a workflow nobody uses.
           Don, 2026-09-16. */
        body: [T.labPanel.orderedAs, T.labPanel.cadence],
        callouts: [T.labPanel.timing]
      },
      {
        id: 'addon-labs', heading: 'Add-on labs',
        render: 'table',
        columns: ['Lab', 'Quest code', 'Charge code', 'Price'],
        rows: T.labPanel.addOn.map(function (l) { return [l.name, l.quest, l.code, l.price]; }),
        copyColumn: 2,
        body: ['Ordered individually when clinically indicated, not part of the KORB ' +
               'TRT panel. Same draw conditions as the standard panel.'],
        callouts: [T.labPanel.addOnDisclaimer]
      },
      {
        id: 'monitoring', heading: 'Monitoring timeline',
        render: 'table',
        columns: ['When', 'Labs', 'Purpose'],
        rows: T.monitoring.rows.map(function (r) { return [r.when, r.labs, r.why]; }),
        callouts: [T.monitoring.note]
      },
      {
        id: 'titration', heading: 'Titration targets and action thresholds',
        render: 'table',
        columns: ['Marker', 'Threshold', 'Action'],
        rows: T.titration.rows.map(function (r) { return [r.marker, r.threshold, r.action]; }),
        callouts: [T.titration.rule]
      },
      {
        id: 'hematologic', heading: 'Hematologic safety and phlebotomy',
        render: 'bullets',
        body: [T.hematologic.note],
        bullets: T.hematologic.rules
      },
      {
        id: 'prostate', heading: 'Prostate safety and PSA',
        render: 'table',
        columns: ['Age', 'Age-adjusted PSA range', 'Action above the range'],
        rows: T.prostate.ranges.map(function (r) { return [r.age, r.range, r.action]; }),
        body: [T.prostate.lead],
        callouts: [T.prostate.holdRule]
      },
      {
        id: 'cardiometabolic', heading: 'Cardiovascular and metabolic safety',
        render: 'bullets',
        bullets: T.cardiometabolic.items
      },
      {
        id: 'side-effects', heading: 'Side effects and counselling',
        render: 'table',
        columns: ['System', 'Effect', 'Counselling and action'],
        rows: T.sideEffects.rows.map(function (r) { return [r.system, r.effect, r.action]; }),
        callouts: [T.sideEffects.note]
      },
      {
        id: 'workflow', heading: 'Controlled substance workflow',
        render: 'bullets',
        body: ['Timing is computed per patient by the TRT Provider Tool. The rules it ' +
               'applies are these.'],
        bullets: [
          T.scheduling.pdmpRule,
          'Texas: ' + T.scheduling.pdmp.TX.name + '. Testosterone is prescribed in ' +
            'Texas only.',
          'The pharmacy can release the prescription written at this visit no earlier ' +
            'than the PMP last fill date plus the days supply.',
          'The next visit, the lab order and the next prescription count from the visit ' +
            'date, not the PMP last fill date.',
          'Order labs ' + T.scheduling.labLeadDays + ' days before the next visit. ' +
            T.scheduling.labLeadWhy,
          'Send the prescription ' + T.scheduling.sendLeadDays + ' days before the ' +
            'pharmacy can release it. ' + T.scheduling.sendLeadWhy,
          'Nothing is dispensed or scheduled beyond ' + T.scheduling.maxDays + ' days. ' +
            T.scheduling.maxDaysWhy,
          'Review the PMP at every visit and record the last fill date in the note.'
        ]
      },
      {
        id: 'contra', heading: 'Do not initiate - absolute contraindications',
        render: 'bullets',
        body: [T.contraindications.lead],
        bullets: T.contraindications.items
      },
      {
        id: 'precautions', heading: 'Precautions - settle these first',
        render: 'bullets',
        body: [T.precautions.lead],
        bullets: T.precautions.items
      },
      {
        id: 'discontinuation', heading: 'Stopping therapy',
        render: 'bullets',
        body: ['TRT may be discontinued under supervision when any of the following ' +
               'applies. Stopping is a clinical event with its own follow-up, not ' +
               'simply the absence of a prescription.'],
        bullets: T.discontinuation.triggers
          .concat(T.discontinuation.counselling)
          .concat([T.discontinuation.refusal])
      }
    ];
    return d;
  },

  hydrated: false,

  hydrate: function (PH) {
    if (!PH || !PH.pharmacies) throw new Error(
      'korb-mens-data.js: korb-pharmacies.js must be loaded first.');
    var routing = {}, offered = [];
    Object.keys(PH.pharmacies).forEach(function (key) {
      PH.statesFor(key, 'trt').forEach(function (st) {
        /* Two pharmacies claiming the same state is not a preference to resolve
           quietly - it is a question about a controlled substance. Throw. */
        if (routing[st] && routing[st] !== key) {
          throw new Error('korb-mens-data.js: ' + st + ' is claimed for TRT by both ' +
            routing[st] + ' and ' + key + '. Controlled-substance routing cannot be ' +
            'ambiguous. Fix korb-pharmacies.js.');
        }
        routing[st] = key;
        if (offered.indexOf(st) < 0) offered.push(st);
      });
    });
    this.states.routing = routing;
    this.states.offered = offered.sort();
    var pd = {};
    offered.forEach(function (st) {
      if (!PH.pdmp || !PH.pdmp[st]) throw new Error('korb-mens-data.js: ' + st +
        ' offers TRT but korb-pharmacies.js names no prescription-monitoring database for it.');
      pd[st] = PH.pdmp[st];
    });
    this.scheduling.pdmp = pd;
    this.hydrated = true;
    return this;
  },

  requireHydrated: function () {
    if (!this.hydrated) throw new Error(
      'korb-mens-data.js: TRT pharmacy routing was asked for before ' +
      'korb-pharmacies.js was loaded. Add <script src="korb-pharmacies.js"></script> ' +
      'BEFORE this file.');
  },

  /* ── CALCULATION ───────────────────────────────────────────────────────────
     The one piece of arithmetic in the program, written once so the provider
     tool, the patient handout and any future document cannot each round it
     their own way. */
  calc: function (weeklyMg, routeKey) {
    var R = this.routes[routeKey];
    if (!R) throw new Error('korb-mens-data.js: unknown route "' + routeKey + '"');
    if (this.weeklyDosesMg.indexOf(weeklyMg) < 0) {
      throw new Error('korb-mens-data.js: ' + weeklyMg + ' mg/week is not on the ladder');
    }
    var conc = this.product.concentrationMgPerMl;
    var mgDose = weeklyMg / R.freq;
    var mlWeek = weeklyMg / conc;
    var vialDays = Math.floor((this.product.vialMl / mlWeek) * 7);
    /* Injections are counted over the days actually WRITTEN on the Rx, not over
       the days the vial physically lasts. Counting on vialDays over-ordered
       supplies for Empower and printed an injection count the prescription does
       not cover. */
    var rxDays = Math.min(vialDays, this.scheduling.maxDays);
    return {
      route: R,
      weeklyMg: weeklyMg,
      mgDose: mgDose,
      mlDose: mgDose / conc,
      mlWeek: mlWeek,
      vialDays: vialDays,
      rxDays: rxDays,
      capped: vialDays > this.scheduling.maxDays,
      injections: Math.ceil(rxDays * R.freq / 7)
    };
  },

  /* The ladder is COMPUTED, never typed. The tool printed it as a static table
     beside the live calculation, which is two places for one number. */
  /* The pre-prescribing screen, resolved: placeholders filled from this file
     (never typed twice) and every item that should be asked given the answers
     so far. The tool renders from this, and preScreenNote() writes from it. */
  preScreenItems: function (answers, visit) {
    var self = this, a = answers || {};
    var fill = { BASELINE_LABS: self.monitoring.rows[0].labs };
    var sub = function (s) {
      return s.replace(/\{([A-Z_]+)\}/g, function (m, k) {
        if (!fill[k]) throw new Error('korb-mens-data.js preScreen: nothing fills {' + k + '}');
        return fill[k];
      });
    };
    if (!self.preScreen.visits[visit]) throw new Error(
      'korb-mens-data.js preScreen: unknown visit "' + visit + '"');
    return self.preScreen.sections.filter(function (sec) {
      return sec.visit === visit;
    }).map(function (sec) {
      return { head: sec.head, items: sec.items.filter(function (it) {
        return !it.showIf || a[it.showIf.id] === it.showIf.is;
      }).map(function (it) {
        var c = {}; Object.keys(it).forEach(function (k) { c[k] = it[k]; });
        c.q = sub(it.q); c.label = sub(it.label);
        if (it.options) c.options = it.options.map(sub);
        return c;
      }) };
    });
  },

  /* Which flags the answers raise, grouped by level. */
  preScreenFlags: function (answers, visit) {
    var self = this, a = answers || {}, out = { stop: [], first: [], note: [] };
    this.preScreenItems(a, visit).forEach(function (sec) {
      sec.items.forEach(function (it) {
        var f = self.preScreenFlagFor(it, a[it.id]);
        if (f) out[f.level].push(f.text);
      });
    });
    return out;
  },

  /* The flag an answer raises on one item, from `flag` or `flags`, or null. */
  preScreenFlagFor: function (it, value) {
    var fs = it.flags || (it.flag ? [it.flag] : []);
    for (var i = 0; i < fs.length; i++) if (fs[i].when === value) return fs[i];
    return null;
  },

  /* The finished chart note. answers: { id: 'Y' | 'N' | text | [ticked] },
     plus id + '_detail' for a detail box. ctx: { state, date } from the tool.
     Only answered items are written. ASCII is enforced: common typographic
     characters are folded and anything else is dropped, because the note is
     pasted into an EMR field. */
  preScreenNote: function (answers, ctx) {
    var self = this, a = answers || {}, c = ctx || {};
    var fold = function (s) {
      return String(s).replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
        .replace(/[–—]/g, '-').replace(/…/g, '...')
        .replace(/[^\x09\x0A\x0D\x20-\x7E]/g, '').trim();
    };
    var visit = c.visit || 'initial';
    var lines = [self.preScreen.visits[visit].title];
    if (c.date) lines.push('Date: ' + c.date);
    lines.push('State: ' + (c.state || 'not selected'));
    self.preScreenItems(a, visit).forEach(function (sec) {
      var body = [];
      sec.items.forEach(function (it) {
        var v = a[it.id];
        if (v == null || v === '' || (Array.isArray(v) && !v.length)) return;
        var shown = it.type === 'yn' ? (v === 'Y' ? 'Yes' : 'No')
                  : Array.isArray(v) ? v.join(', ') : v;
        var d = it.detail && v === it.detail.when && a[it.id + '_detail'];
        body.push('- ' + it.label + ': ' + fold(shown) +
                  (d ? ' (' + it.detail.label + ': ' + fold(d) + ')' : ''));
      });
      if (body.length) { lines.push(''); lines.push(sec.head); lines = lines.concat(body); }
    });
    var f = self.preScreenFlags(a, visit);
    ['stop', 'first', 'note'].forEach(function (lv) {
      if (!f[lv].length) return;
      lines.push(''); lines.push(self.preScreen.levels[lv]);
      f[lv].forEach(function (t) { lines.push('- ' + t); });
    });
    return lines.join('\n');
  },

  ladder: function () {
    var self = this;
    return this.weeklyDosesMg.map(function (w) {
      var row = { weeklyMg: w, volumes: {} };
      Object.keys(self.routes).forEach(function (rk) {
        var c = self.calc(w, rk);
        row.volumes[rk] = c.mlDose;
        row.rxDays = c.rxDays;
        row.vialDays = c.vialDays;
      });
      return row;
    });
  },

  /* Patient instructions, built rather than stored, because the text restates
     numbers that must agree with calc(). */
  ptInstructions: function (weeklyMg, routeKey) {
    var c = this.calc(weeklyMg, routeKey);
    return 'Inject ' + c.mlDose.toFixed(2) + ' ml (' + c.mgDose.toFixed(0) + ' mg) ' +
      c.route.short + ' ' + c.route.freqWord + ' or as directed by the physician. ' +
      c.rxDays + ' day supply.' +
      (c.capped ? ' Discard unused portion after 90 days.' : '');
  },

  /* Empower supplies the injection kit and Premier does not, so the pharmacy
     note differs by pharmacy rather than by state. */
  pharmacyNotes: function (weeklyMg, routeKey, pharmacyKey, PH) {
    var c = this.calc(weeklyMg, routeKey);
    var base = 'Bill to office/ship to patient';
    var ph = PH && PH.pharmacies[pharmacyKey];
    var supplies = !!(ph && ph.programs && ph.programs.trt && ph.programs.trt.suppliesKit);
    if (!supplies) return base;
    var n = c.injections;
    var syr = c.route.sq ? '1mL LL syr' : '3mL LL syr';
    return 'Alc pads x' + n + '; ' + syr + ' x' + n + '; ' +
      c.route.drawNeedle + ' x' + n + ' (draw); ' +
      c.route.injectNeedle + ' x' + n + ' (inject), ' + base;
  },

  favoriteName: function (weeklyMg, routeKey, pharmacyKey) {
    var R = this.routes[routeKey];
    return String(pharmacyKey).toUpperCase() + ' - Testosterone ' + weeklyMg + ' mg - ' +
      (R.freq === 1 ? 'IM Weekly' : 'SQ ' + R.freq + 'x Weekly');
  },

  /* ── SELF CHECK ────────────────────────────────────────────────────────────
     Negative-tested when written: breaking the exactness assertion, the cap
     assertion and the ladder assertion each made this return a problem. */
  selfCheck: function () {
    var problems = [], self = this;

    /* Every dose must divide exactly by every frequency at this concentration.
       The whole ladder rests on it and the tool asserted it only in prose. */
    this.weeklyDosesMg.forEach(function (w) {
      Object.keys(self.routes).forEach(function (rk) {
        var ml = (w / self.routes[rk].freq) / self.product.concentrationMgPerMl;
        if (Math.abs(ml * 100 - Math.round(ml * 100)) > 1e-9) {
          problems.push(w + ' mg/week on ' + rk + ' gives ' + ml +
            ' mL, which is not exact to 2 decimal places');
        }
      });
    });

    if (this.product.vialMl * this.product.concentrationMgPerMl !== this.product.vialMg) {
      problems.push('vialMg does not equal vialMl x concentration');
    }

    this.startingDosesMg.forEach(function (d) {
      if (self.weeklyDosesMg.indexOf(d) < 0) problems.push('starting dose ' + d + ' is not on the ladder');
    });

    /* The cap itself, not the clamped value. An earlier version of this check
       asserted calc().rxDays <= maxDays, which calc() guarantees with a
       Math.min - it compared a value against the thing that had just clamped it
       and could never fail. Found by breaking maxDays and watching the check
       stay silent. 90 days is the controlled-substance limit, so the number is
       what needs guarding, not the arithmetic. */
    if (this.scheduling.maxDays > 90) {
      problems.push('maxDays is ' + this.scheduling.maxDays + '. Nothing may be ' +
        'written past 90 days on a Schedule III prescription; confirm the ' +
        'dispense length is permitted in the patient state before changing this.');
    }

    this.weeklyDosesMg.forEach(function (w) {
      Object.keys(self.routes).forEach(function (rk) {
        var c = self.calc(w, rk);
        /* The instructions restate the days supply, so they must agree with it.
           This is the pair that can actually diverge. */
        if (self.ptInstructions(w, rk).indexOf(c.rxDays + ' day supply') < 0) {
          problems.push(w + '/' + rk + ' patient instructions do not state the ' +
            c.rxDays + '-day supply that calc() produces');
        }
        /* BOTH copied values, for every pharmacy. Only patient instructions were
           checked here until 2026-09-16; pharmacy instructions were not, and they
           are the longer of the two on the kit-shipping pharmacies. Tebra
           truncates silently, so a sig that loses its tail still looks like a sig
           and a supply list that loses its tail ships the wrong needles. */
        var pi = self.ptInstructions(w, rk);
        if (pi.length > self.tebra.caps.ptInstructions) {
          problems.push(w + '/' + rk + ' patient instructions are ' + pi.length +
            ' characters, over the ' + self.tebra.caps.ptInstructions + ' cap');
        }
        if (typeof KORB_PHARMACIES !== 'undefined' && self.hydrated) {
          Object.keys(self.states.routing).forEach(function (st) {
            var phKey = self.states.routing[st];
            var pn = self.pharmacyNotes(w, rk, phKey, KORB_PHARMACIES);
            if (pn.length > self.tebra.caps.pharmacyNotes) {
              problems.push(w + '/' + rk + ' pharmacy instructions for ' + phKey +
                ' are ' + pn.length + ' characters, over the ' +
                self.tebra.caps.pharmacyNotes + ' cap');
            }
          });
        }
      });
    });

    /* Nothing provider-facing in this program may say compounded. The product is
       commercial; only the dispensing pharmacy compounds other things. This is
       the assertion that stops the original mistake returning through a
       copy-paste from one of the peptide files, where the wording is correct. */
    if (this.tebra.kind !== 'standard') {
      problems.push('tebra.kind is "' + this.tebra.kind + '". Testosterone cypionate ' +
        'is commercial and must be a Tebra STANDARD prescription.');
    }
    if (this.tebra.reasonForCompounding !== undefined) {
      problems.push('tebra.reasonForCompounding exists. Nothing is compounded, so ' +
        'there is no reason to give and no field to give it in.');
    }
    if (this.product.compounded !== false) {
      problems.push('product.compounded is not false');
    }
    [this.product.drug, this.tebra.selectOnlyNote, this.tebra.kind].forEach(function (v) {
      if (/compound/i.test(String(v))) {
        problems.push('the word "compound" appears in a provider-facing TRT value: ' +
          String(v).slice(0, 60));
      }
    });

    /* A route's rxDays must not depend on the route - the days supply comes from
       the vial and the weekly dose, and a route that changed it would mean the
       ladder's single Days column is a lie. */
    this.weeklyDosesMg.forEach(function (w) {
      var seen = Object.keys(self.routes).map(function (rk) { return self.calc(w, rk).rxDays; });
      if (seen.filter(function (v, i) { return seen.indexOf(v) === i; }).length !== 1) {
        problems.push(w + ' mg/week gives different days supply by route: ' + seen.join(', '));
      }
    });

    if (this.hydrated) {
      var offered = this.states.offered;
      if (!offered.length) {
        problems.push('hydrated but no state offers TRT - check korb-pharmacies.js');
      }
      offered.forEach(function (st) {
        if (!self.prescribers[st]) {
          problems.push(st + ' can be filled but has no named prescriber. ' +
            'Testosterone is Schedule III; a state with no named prescriber is a ' +
            'state nobody may write in.');
        }
      });
    }

    if (typeof console !== 'undefined' && console.log) {
      console.log('KORB_MENS selfCheck: ' +
        (problems.length ? problems.length + ' problem(s)' : 'OK') +
        ', ' + this.decisions.length + ' recorded decision(s)');
    }
    return problems;
  }
};

/* Hydrate on load when the pharmacy layer is present - the same line the other
   two program files carry. A Node caller requiring this file directly must call
   hydrate() itself. */
if (typeof KORB_PHARMACIES !== 'undefined') { KORB_MENS.hydrate(KORB_PHARMACIES); }

/* Sections are derived from the clinical data, so they are built after
   hydrate() - the availability table reads the routing it produces. */
if (KORB_MENS.hydrated) { KORB_MENS.documentBuild(); }

if (typeof module !== 'undefined' && module.exports) { module.exports = KORB_MENS; }

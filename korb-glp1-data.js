/* ============================================================================
   KORB HEALTH — SHARED GLP-1 DOSING, PHARMACY & PRESCRIBING DATA
   Single source of truth for GLP-1 (semaglutide / tirzepatide) dosing,
   pharmacy routing, state coverage, Tebra prescribing fields, and charge
   codes across KORB tools and documents.

   VERSION: 1.0   CREATED: 2026-08-06

   WHY THIS FILE EXISTS
     The same facts — Premier's ship-to state list, dose ladders, Tebra
     Compounded Drug Favorite fields, charge codes — were duplicated across
     eight pharmacy documents plus the provider and patient tools. A single
     typo in one copy (UT rendered as UV in a Premier state list) survived
     because there was no canonical copy to check against. Every downstream
     document and tool should now derive from this file.

   HOW TO USE
     <script src="korb-glp1-data.js"></script>
   Then reference KORB_GLP1 instead of any local copy.

   VISIBILITY MODEL — READ THIS BEFORE BUILDING ANY TOOL
     Every product carries a `visibility` value. The data lives here in full;
     what surfaces is a rendering decision, not a data decision.
       'patient'   safe to render in patient-facing tools and documents
       'provider'  provider tools only — never render patient-side

     CONFIRMED POLICY (2026-08-06): patients never see dose ladders, mg values,
     unit counts, pharmacy names or pricing. Every product in this file is
     therefore 'provider'. `patientSafeProducts()` returning an empty array is
     correct behaviour, not a bug — do not "fix" it by relabelling products.

     Patient-facing tools render from `patientView()`, which strips the ladder
     and returns only route, frequency, and the counseling and safety language.
     Brand-name products (Zepbound, Oral Wegovy) are additionally never named
     patient-side: KORB prescribes them for existing patients but does not
     advertise them.

   CONVENTIONS
     - `supply4` / `supply8` = 4-week and 8-week program variants.
     - `rx` blocks are the exact Tebra Compounded Drug Favorite field values.
       Copy them literally. Do not paraphrase into a prescription.
     - `derived: true` marks a value this file computed rather than copied
       from a source document. Verify before it reaches a patient.
     - Anything in KORB_GLP1.needsConfirmation is NOT cleared for use.
   ============================================================================ */

var KORB_GLP1 = {

  /* ── PRESCRIBING SIGN-OFF ──────────────────────────────────────────────────
     Records that Don has read the prescribing blocks on a document and approved
     them, stamped with a fingerprint of what he read.

       node rx-signoff.js                 what is signed, stale and unsigned
       node rx-signoff.js --sign <key>    prints the record to paste in here

     SEPARATE FROM THE MONOGRAPH SIGN-OFF, on purpose. The monograph fingerprint
     in korb-glp1-data.js covers clinical writing: indications, interactions,
     contraindications, monitoring, the counselling script. This one covers the
     Tebra fields and charge codes. They are different reviews, and merging them
     would mean a hyphen fix in a sig expiring a contraindication sign-off -
     which teaches people to re-sign without re-reading.

     A record holds a FINGERPRINT, not a boolean. A boolean says somebody looked
     once; a fingerprint says somebody looked at THIS, and goes stale by itself
     when the content moves afterwards. See rx-signoff.js for the reasoning.

     Empty because nothing has been signed yet. All 10 GLP-1 documents are unsigned. */
  rxSignoff: {
    records: {
      "glp1:farmakeio_oral_ar": {
        "signedBy": "Donald Stevenson, PA-C",
        "role": "Director of Clinical Operations and Lead Provider",
        "date": "2026-11-25",
        "dataVersion": "2.45",
        "fingerprint": "fp-ef59765d-2482",
        "blocks": 1,
        "attests": "Reviewed the prescribing blocks on this document as rendered - drug formulation, Tebra favorite name, quantity, unit, refill, days supply, patient instructions, reason for compounding, pharmacy instructions and the charge codes - and approve them for use in prescribing.",
        "note": "First signature, 2026-11-25, on Don's instruction in chat (\"Sign all 38\") after reviewing the one block: FARMAKEIO - Oral Semaglutide 1 mg - 90 Day Supply, Semaglutide Oral RDT 1mg, #90, 0 refills, sig DISSOLVE 1 TABLET UNDER TONGUE DAILY ON EMPTY STOMACH. NO FOOD OR DRINK 15 MIN AFTER., code FITSemOrl90."
      },
      "glp1:premier_sema_b6": {
        "signedBy": "Donald Stevenson, PA-C",
        "role": "Director of Clinical Operations and Lead Provider",
        "date": "2026-10-22",
        "dataVersion": "2.32",
        "fingerprint": "fp-03baccf3-53656",
        "blocks": 21,
        "attests": "Reviewed the prescribing blocks on this document as rendered - drug formulation, Tebra favorite name, quantity, unit, refill, days supply, patient instructions, reason for compounding, pharmacy instructions and the charge codes - and approve them for use in prescribing."
      },
      "glp1:premier_tirz_b6": {
        "signedBy": "Donald Stevenson, PA-C",
        "role": "Director of Clinical Operations and Lead Provider",
        "date": "2026-10-22",
        "dataVersion": "2.32",
        "fingerprint": "fp-38d65b2f-45886",
        "blocks": 18,
        "attests": "Reviewed the prescribing blocks on this document as rendered - drug formulation, Tebra favorite name, quantity, unit, refill, days supply, patient instructions, reason for compounding, pharmacy instructions and the charge codes - and approve them for use in prescribing."
      },
    /* Signed 2026-09-15. Don reviewed each of these on screen, one at a time,
       and said so before moving to the next. Recorded from the transcript
       rather than from memory, and every fingerprint was checked against the
       document AS IT STOOD AT 7f993ba - the commit that was HEAD when he gave
       the last of these approvals. All six were byte-identical then and now,
       so each record is a fingerprint of content he actually saw. */
    /* Signed 2026-09-15, this session. Don opened the live HTML at the
       GitHub Pages URL, read it, and approved it. Reviewed at v2.22 against
       fingerprint fp-f04a5641-27038, which is the document as served.

       The malformed LillyDirect ZIP was raised with him and is NOT covered by
       this signature: it renders in the Brand pathway section, not in a
       prescribing block. Tested rather than assumed - correcting cityStateZip
       in korb-pharmacies.js leaves this fingerprint identical, and the same
       fingerprint provably moves when a block does change. So fixing the ZIP
       will not stale this attestation, and this attestation does not bless
       the ZIP. */
    /* Signed 2026-09-15, this session, and the review found a real defect
       before it was signed rather than after.

       Don read the live page and asked whether the oral should carry two
       charges, the second with a code ending 180. It should: his source
       document, docs/pharmacy/Belmar_Semaglutide_2025-11-26.md in
       korb-clinical-docs, lists #45 at $299 / FITSemOrl90 and #90 at $399 /
       FITSemOrl180. The data file held both; sectionPricing was dropping the
       second. Fixed in provider-doc-render.js, then he confirmed both rows on
       the live page before this was recorded.

       The fix did not touch the 12 prescribing blocks, so the fingerprint he
       reviewed is the one recorded here. The charge codes are NOT inside it -
       see the note at the top of rx-signoff.js.

       He also confirmed the 0.5 mg discard wording is deliberate: the sig
       states the doses the vial really holds, and one 1 ml vial at 1 mg/ml is
       two doses at that strength, not four. Rationale recorded at the dose. */
    /* Signed 2026-09-15, this session. The most-checked document in the set so
       far, because three separate things were changed under it during review.

       Verified against the source before it went to Don: all eight pricing rows
       match docs/pharmacy/Premier_Tirzepatide_2025-11-26.md in korb-clinical-docs
       - T1A 349/599, T2A 399/649, T3A 449/799, oral 499/599, each against the
       right code. The Corp Partner column in that source is deliberately absent,
       dropped 2026-09-15. Dose arithmetic is exact at 18 mg/ml across all six
       doses, and every copied value is plain ASCII.

       Changed during the review, all at Don's direction: the Tier column with a
       copy button, because Tebra charge entry for injectable tirzepatide takes
       the tier as well as the code; the oral #180 tier restored, which the
       renderer had been dropping; and the pricing table geometry, which took
       three attempts.

       He confirmed the discard wording is correct on all six doses and that the
       oral dot pricing is right as universal codes across programs. Recorded at
       the product and in BELMAR-DAY28-DOSE-CEILING respectively.

       None of that is inside this fingerprint - it is all pricing and layout,
       and the fingerprint covers prescribing blocks only. See rx-signoff.js. */
    /* Signed 2026-09-15, this session.

       The review raised one thing and Don settled it: FarmaKeio 2.5 mg is
       13 units, which at 18 mg/ml delivers 2.34 mg where the nearest unit
       would be 14. It is the pharmacy's rounding, it matches their own
       document, and it is what has been dispensed for about a year. Reasoning
       recorded at the product so nobody "corrects" it.

       Everything else checked clean before it went to him: pricing identical
       to Premier and matching the source, every copied value plain ASCII, and
       the discard wording following the same vial rule he confirmed earlier.

       The page typography was rebuilt under this document during the review -
       one screen type scale instead of three partial ones - but that is CSS in
       provider-doc-render.js and touches no prescribing value, so it is not in
       this fingerprint. */
    /* Signed 2026-09-15, this session.

       The cleanest document in the set on the numbers: dose arithmetic is
       EXACT at 2.5 mg/ml on all five doses, no rounding compromise anywhere,
       and every value matches docs/pharmacy/Farmakeio_Semaglutide_2025-11-26.md
       in korb-clinical-docs line for line, sig text included.

       Two things were put to Don and he settled both. The top dose of 2.5 mg is
       not over a ceiling - 2.4 mg is outdated and the maximum is 7.2 mg, the
       branded Wegovy high dose; reasoning recorded at the product. And the
       pricing tables lost their empty fourth column and got their Copy buttons
       back on the right rail, to match every other document.

       NOT FULLY SETTLED: Don said the pricing table layout still looks "a little
       bit off" and chose to keep it rather than iterate further tonight. That is
       cosmetic, it is outside this fingerprint, and it is open. */
    /* Signed 2026-09-15, this session. Completes the GLP-1 set: all ten
       monographs signed.

       Checked before it went to Don: dose arithmetic exact at 3 mg/ml on all
       five doses, identical ladder to plain Premier semaglutide and differing
       only by the glycine in the formulation and the GLYCINE- prefix on every
       sig, every value matching the source in korb-clinical-docs, all copied
       values plain ASCII, and the discard wording correct at "28 days after
       first use" on all five - no dose here holds four doses in one vial.

       He asked for two checks before signing and both passed. Tebra character
       caps: 523 capped values across all 15 documents, 0 over, verified with
       check-tebra-caps.js which was negative-tested the same day. Typography:
       Montserrat only, no class rendering at two sizes, all four brand colours
       present.

       And item 12 closed on his diagnosis: the tables looked wrong because they
       had no background, so odd rows were the page itself. Page is now brand
       cream with white table surfaces. Colour, not geometry - four layout
       passes had been chasing the wrong thing. */
      "glp1:premier_glycine": {
        "signedBy": "Donald Stevenson, PA-C",
        "role": "Director of Clinical Operations and Lead Provider",
        "date": "2026-11-18",
        "dataVersion": "2.42",
        "fingerprint": "fp-f3bef7f9-54954",
        "blocks": 21,
        "document": "Premier — Semaglutide with Glycine",
        "attests": "Reviewed the prescribing blocks on this document as rendered - drug formulation, Tebra favorite name, quantity, unit, refill, days supply, patient instructions, reason for compounding, pharmacy instructions and the charge codes - and approve them for use in prescribing.",
        "note": "Re-signed after 4.5 mg and 6 mg were added, 2026-11-18. SIX new blocks, 1 ml vials only (Don). The 8-week sigs at these two doses drop the \"Maintenance - \" prefix: with the syringe pack count they ran to 150 of 140 characters, same reasoning as the 12-week sigs on 2026-09-28. Signed 2026-11-18 on Don's approval in chat (\"Sign and push\") of the page as rendered.",
        "superseded": {
          "signedBy": "Donald Stevenson, PA-C",
          "role": "Director of Clinical Operations and Lead Provider",
          "date": "2026-09-28",
          "dataVersion": "2.25",
          "fingerprint": "fp-383465dc-39224",
          "blocks": 15,
          "attests": "Reviewed the prescribing blocks on this document as rendered - drug formulation, Tebra favorite name, quantity, unit, refill, days supply, patient instructions, reason for compounding, pharmacy instructions and the charge codes - and approve them for use in prescribing."
        }
      },
      "glp1:farmakeio_sema": {
        "signedBy": "Donald Stevenson, PA-C",
        "role": "Director of Clinical Operations and Lead Provider",
        "date": "2026-09-15",
        "dataVersion": "2.22",
        "fingerprint": "fp-bc233a3f-30092",
        "blocks": 12,
        "attests": "Reviewed the prescribing blocks on this document as rendered - drug formulation, Tebra favorite name, quantity, unit, refill, days supply, patient instructions, reason for compounding, pharmacy instructions and the charge codes - and approve them for use in prescribing."
      },
      "glp1:farmakeio_tirz": {
        "signedBy": "Donald Stevenson, PA-C",
        "role": "Director of Clinical Operations and Lead Provider",
        "date": "2026-09-15",
        "dataVersion": "2.22",
        "fingerprint": "fp-d080c761-30094",
        "blocks": 12,
        "attests": "Reviewed the prescribing blocks on this document as rendered - drug formulation, Tebra favorite name, quantity, unit, refill, days supply, patient instructions, reason for compounding, pharmacy instructions and the charge codes - and approve them for use in prescribing."
      },
      "glp1:premier_tirz": {
        "signedBy": "Donald Stevenson, PA-C",
        "role": "Director of Clinical Operations and Lead Provider",
        "date": "2026-09-28",
        "dataVersion": "2.25",
        "fingerprint": "fp-abc0131e-50359",
        "blocks": 20,
        "document": "Premier — Tirzepatide",
        "attests": "Reviewed the prescribing blocks on this document as rendered - drug formulation, Tebra favorite name, quantity, unit, refill, days supply, patient instructions, reason for compounding, pharmacy instructions and the charge codes - and approve them for use in prescribing.",
        "note": "Re-signed after the 12-week Premier programme was added, 2026-09-28. SIX new blocks, one per dose. No sig on this document carried a syringe pack count before, so all six gained one. Separately, 13.5 mg vials8 moved from \"2 ml x 3\" to \"1 ml x 2 & 2 ml x 2\" - the same 6 ml, now the 4-week pack doubled, because the old string implied a consolidation Premier does not do. That is a vial-table value rather than a prescribing field, so it did not itself move this fingerprint. Every Premier dose now reads 1x / 2x / 3x across the three programmes, verified as quantity and as vial millilitres. Don approved 2026-09-28.",
        "superseded": {
          "signedBy": "Donald Stevenson, PA-C",
          "role": "Director of Clinical Operations and Lead Provider",
          "date": "2026-09-15",
          "dataVersion": "2.22",
          "fingerprint": "fp-038c8b92-34975",
          "blocks": 14,
          "attests": "Reviewed the prescribing blocks on this document as rendered - drug formulation, Tebra favorite name, quantity, unit, refill, days supply, patient instructions, reason for compounding, pharmacy instructions and the charge codes - and approve them for use in prescribing."
        }
      },
      "glp1:belmar_sema": {
        "signedBy": "Donald Stevenson, PA-C",
        "role": "Director of Clinical Operations and Lead Provider",
        "date": "2026-10-28",
        "dataVersion": "2.35",
        "fingerprint": "fp-8174c5d8-28034",
        "blocks": 11,
        "attests": "Reviewed the prescribing blocks on this document as rendered - drug formulation, Tebra favorite name, quantity, unit, refill, days supply, patient instructions, reason for compounding, pharmacy instructions and the charge codes - and approve them for use in prescribing.",
        "note": "Re-signed 2026-10-28 on Don's approval in chat (\"Yes, re-sign\") after the Semaglutide Dots change (v2.35): 1, 5 (30 and 90 days), 10 and 20 mg Dots, 1 mg on FITSemOrl90, oral 0.5 mg retired at Premier and Belmar.",
        "superseded": {
          "signedBy": "Donald Stevenson, PA-C",
          "role": "Director of Clinical Operations and Lead Provider",
          "date": "2026-09-15",
          "dataVersion": "2.22",
          "fingerprint": "fp-fadb2bb3-30516",
          "blocks": 12,
          "attests": "Reviewed the prescribing blocks on this document as rendered - drug formulation, Tebra favorite name, quantity, unit, refill, days supply, patient instructions, reason for compounding, pharmacy instructions and the charge codes - and approve them for use in prescribing."
        }
      },
      "glp1:foundayo": {
        "signedBy": "Donald Stevenson, PA-C",
        "role": "Director of Clinical Operations and Lead Provider",
        "date": "2026-09-15",
        "dataVersion": "2.22",
        "fingerprint": "fp-f04a5641-27038",
        "blocks": 18,
        "attests": "Reviewed the prescribing blocks on this document as rendered - drug formulation, Tebra favorite name, quantity, unit, refill, days supply, patient instructions, reason for compounding, pharmacy instructions and the charge codes - and approve them for use in prescribing."
      },
      "glp1:premier_sema": {
        "signedBy": "Donald Stevenson, PA-C",
        "role": "Director of Clinical Operations and Lead Provider",
        "date": "2026-12-10",
        "dataVersion": "2.48",
        "fingerprint": "fp-6643626c-70436",
        "blocks": 28,
        "attests": "Reviewed the prescribing blocks on this document as rendered - drug formulation, Tebra favorite name, quantity, unit, refill, days supply, patient instructions, reason for compounding, pharmacy instructions and the charge codes - and approve them for use in prescribing.",
        "note": "Re-signed 2026-12-10 on Don's instruction in chat (\"Sign and push\") after the 10 and 20 mg 30-day Dots change (v2.48): two new blocks, PREMIER - Oral Semaglutide 10 mg and 20 mg - 30 Day Supply, Oral Dot #30, one Dot daily, both on FITSemOrlFUL_30. The other 26 blocks unchanged.",
        "superseded": {
          "signedBy": "Donald Stevenson, PA-C",
          "role": "Director of Clinical Operations and Lead Provider",
          "date": "2026-10-28",
          "dataVersion": "2.35",
          "fingerprint": "fp-4bee6869-65470",
          "blocks": 26,
          "attests": "Reviewed the prescribing blocks on this document as rendered - drug formulation, Tebra favorite name, quantity, unit, refill, days supply, patient instructions, reason for compounding, pharmacy instructions and the charge codes - and approve them for use in prescribing.",
          "note": "Re-signed 2026-10-28 on Don's approval in chat (\"Yes, re-sign\") after the Semaglutide Dots change (v2.35): 1, 5 (30 and 90 days), 10 and 20 mg Dots, 1 mg on FITSemOrl90, oral 0.5 mg retired at Premier and Belmar.",
          "superseded": {
            "signedBy": "Donald Stevenson, PA-C",
            "role": "Director of Clinical Operations and Lead Provider",
            "date": "2026-09-28",
            "dataVersion": "2.25",
            "fingerprint": "fp-073778e7-58056",
            "blocks": 23,
            "document": "Premier — Semaglutide",
            "attests": "Reviewed the prescribing blocks on this document as rendered - drug formulation, Tebra favorite name, quantity, unit, refill, days supply, patient instructions, reason for compounding, pharmacy instructions and the charge codes - and approve them for use in prescribing.",
            "note": "Re-signed after the 12-week Premier programme was added, 2026-09-28. SEVEN new blocks, one per dose: quantity three times the 4-week, days 84, refill 0, single shipment. The two 8-WEEK sigs were also reworded, from \"(Include two packs of insulin syringes)\" to \"(Include two syringe packs)\" - at twelve weeks even a one-syringe dose needs two packs, so every 12-week sig carries a pack count and the longer wording would not fit 140 characters. One wording across Premier; Belmar keeps its own, placed at the end of the sig by its recorded instruction. Don read the rendered page and found three defects that were fixed before he signed: the 12-week price rows named one dose instead of the mg range, Vials dispensed had no 12-week column, and Before you prescribe still said Premier offers 4-week and 8-week only. Approved 2026-09-28: \"these three monograms look good ... Go ahead and sign off on those now.\""
          }
        }
      },
      "glp1:zepbound": {
        "signedBy": "Donald Stevenson, PA-C",
        "role": "Director of Clinical Operations and Lead Provider",
        "date": "2026-09-15",
        "dataVersion": "2.22",
        "fingerprint": "fp-69aaed96-26798",
        "blocks": 18,
        "document": "Zepbound \u2014 brand tirzepatide",
        "attests": "Reviewed the prescribing blocks on this document as rendered - drug formulation, Tebra favorite name, quantity, unit, refill, days supply, patient instructions, reason for compounding, pharmacy instructions and the charge codes - and approve them for use in prescribing.",
        "note": "Approved 2026-09-15 after the LillyDirect dispensing address, the four-state limit, the brand headers and the select-only drug field were added: \"lets just leave as it is\"."
      },
      "glp1:belmar_tirz": {
      "signedBy": "Donald Stevenson, PA-C",
      "role": "Director of Clinical Operations and Lead Provider",
      "date": "2026-09-20",
      "dataVersion": "2.23",
      "fingerprint": "fp-6b45f2e3-30828",
      "blocks": 12,
      "document": "Belmar — Tirzepatide",
      "attests": "Reviewed the prescribing blocks on this document as rendered - drug formulation, Tebra favorite name, quantity, unit, refill, days supply, patient instructions, reason for compounding, pharmacy instructions and the charge codes - and approve them for use in prescribing.",
      "note": "Re-signed after the 2026-09-20 syringe change. 12.5 mg and 15 mg now ask for TWO packs of insulin syringes on the 8-WEEK supply only: at 10 mg/mL those doses are 1.25 mL and 1.5 mL, so each is two injections, and at two syringes a dose the 8-week supply needs 16 where a pack is 10. The 4-week instructions and the 10 mg rung are unchanged. Don confirmed the wording 2026-09-20: \"Yes that's right\".",
      "superseded": {
          "signedBy": "Donald Stevenson, PA-C",
          "role": "Director of Clinical Operations and Lead Provider",
          "date": "2026-09-15",
          "dataVersion": "2.22",
          "fingerprint": "fp-804eb133-30824",
          "blocks": 12,
          "document": "Belmar \u2014 Tirzepatide",
          "attests": "Reviewed the prescribing blocks on this document as rendered - drug formulation, Tebra favorite name, quantity, unit, refill, days supply, patient instructions, reason for compounding, pharmacy instructions and the charge codes - and approve them for use in prescribing.",
          "note": "Approved 2026-09-15 after the copy buttons were made one size, the Tebra character caps were checked, and the FITTirz corporate codes CP2/CP3/CP4 were removed: \"Looks great.\""
        }
    },
      "glp1:wegovy": {
        "signedBy": "Donald Stevenson, PA-C",
        "role": "Director of Clinical Operations and Lead Provider",
        "date": "2026-09-15",
        "dataVersion": "2.22",
        "fingerprint": "fp-e35288b6-43568",
        "blocks": 30,
        "document": "Wegovy \u2014 brand semaglutide",
        "attests": "Reviewed the prescribing blocks on this document as rendered - drug formulation, Tebra favorite name, quantity, unit, refill, days supply, patient instructions, reason for compounding, pharmacy instructions and the charge codes - and approve them for use in prescribing.",
        "note": "Approved 2026-09-15 after one charge and one code for brand, the NovoCare address near the top, and BMI capitalised. Don said in terms: \"Sign off on this form.\""
      },
    }
  },

  /* See artifact-signoff.js. THE TOOLS, not the documents.

     This file already carries two registers: monographSignoff for the clinical
     content and rxSignoff for the prescribing blocks per document. This is the
     third kind - an interactive page a provider operates - and it is separate
     for the usual reason: a routing change should not expire a monograph.

     KORB_GLP1_Pharmacy_Routing.html decides WHERE a prescription goes and
     writes none itself, so its fingerprint is the full routing message for all
     51 states rather than any prescribing block. The page's own
     KORB_ROUTING_SELFCHECK() asserts the routing is internally consistent; this
     records what it decided, so a change shows up as a stale signature rather
     than as a check that still passes. */
  artifactSignoff: {
    records: {
      "medpage:farmakeio_tirzepatide": {
        "signedBy": "Donald Stevenson, PA-C",
        "role": "Director of Clinical Operations and Lead Provider",
        "date": "2026-11-25",
        "fingerprint": "fp-0d7d8a3b-20435",
        "covers": "20353 characters, 6 dose cases",
        "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
        "note": "Re-signed 2026-11-25 on Don's instruction in chat (\"Sign all 38\") after a sentence-level review of every change since his last signature, each before-render verified against the signed fingerprint: the 2026-11-21 contact block (\"Questions? Contact KORB\", four rows, emergency line), \"our Care Team\" in place of \"KORB Operations\", the Men's Health overview no longer naming Functional Health & Longevity, \"Patient Portal\" capitalised on the Sexual Health handout, and on the injectable GLP-1 medication pages the vial check box of 2026-11-25 (ee82a16).",
        "superseded": {
          "signedBy": "Donald Stevenson, PA-C",
          "role": "Director of Clinical Operations and Lead Provider",
          "date": "2026-10-28",
          "fingerprint": "fp-ba6f6b9f-17507",
          "covers": "17425 characters, 6 dose cases",
          "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
          "note": "Signed 2026-10-28 on Don's review in chat (\"signed, all five pages\") of the page as rendered. New page for Arkansas patients, who stay on FarmaKeio."
        }
      },
      "medpage:farmakeio_semaglutide": {
        "signedBy": "Donald Stevenson, PA-C",
        "role": "Director of Clinical Operations and Lead Provider",
        "date": "2026-11-25",
        "fingerprint": "fp-b71e4e24-17055",
        "covers": "16973 characters, 5 dose cases",
        "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
        "note": "Re-signed 2026-11-25 on Don's instruction in chat (\"Sign all 38\") after a sentence-level review of every change since his last signature, each before-render verified against the signed fingerprint: the 2026-11-21 contact block (\"Questions? Contact KORB\", four rows, emergency line), \"our Care Team\" in place of \"KORB Operations\", the Men's Health overview no longer naming Functional Health & Longevity, \"Patient Portal\" capitalised on the Sexual Health handout, and on the injectable GLP-1 medication pages the vial check box of 2026-11-25 (ee82a16).",
        "superseded": {
          "signedBy": "Donald Stevenson, PA-C",
          "role": "Director of Clinical Operations and Lead Provider",
          "date": "2026-10-28",
          "fingerprint": "fp-5257764d-14615",
          "covers": "14533 characters, 5 dose cases",
          "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
          "note": "Signed 2026-10-28 on Don's review in chat (\"signed, all five pages\") of the page as rendered. New page for Arkansas patients, who stay on FarmaKeio."
        }
      },
      "medpage:premier_semaglutide": {
        "signedBy": "Donald Stevenson, PA-C",
        "role": "Director of Clinical Operations and Lead Provider",
        "date": "2026-11-25",
        "fingerprint": "fp-9ec9598a-58757",
        "covers": "58676 characters, 12 dose cases",
        "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
        "note": "Re-signed 2026-11-25 on Don's instruction in chat (\"Sign all 38\") after a sentence-level review of every change since his last signature, each before-render verified against the signed fingerprint: the 2026-11-21 contact block (\"Questions? Contact KORB\", four rows, emergency line), \"our Care Team\" in place of \"KORB Operations\", the Men's Health overview no longer naming Functional Health & Longevity, \"Patient Portal\" capitalised on the Sexual Health handout, and on the injectable GLP-1 medication pages the vial check box of 2026-11-25 (ee82a16).",
        "superseded": {
          "signedBy": "Donald Stevenson, PA-C",
          "role": "Director of Clinical Operations and Lead Provider",
          "date": "2026-11-09",
          "fingerprint": "fp-f399c4f3-52249",
          "covers": "52168 characters, 12 dose cases",
          "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
          "note": "Re-signed 2026-11-09 on Don's approval in chat (\"Sign and push\") of the FarmaKeio switch box: strength column, before-and-now syringes, and the strength and dose sentences from medPage.strength (\"The mg is your dose\").",
          "superseded": {
            "signedBy": "Donald Stevenson, PA-C",
            "role": "Director of Clinical Operations and Lead Provider",
            "date": "2026-10-25",
            "fingerprint": "fp-ebe7a4dc-50268",
            "covers": "50187 characters, 12 dose cases",
            "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
            "note": "Re-signed 2026-10-25 on Don's approval in chat 2026-10-25 (\"Approved. Sign the five pages and push patient-tools live.\") for the B-12 colour lines: amber vial, red or pink medication is normal, the storage note that allows for it, and the switch line for converted patients.",
            "superseded": {
              "signedBy": "Donald Stevenson, PA-C",
              "role": "Director of Clinical Operations and Lead Provider",
              "date": "2026-10-25",
              "fingerprint": "fp-30dcc4f0-47057",
              "covers": "46976 characters, 12 dose cases",
              "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
              "note": "Re-signed 2026-10-25 on Don's approval in chat (\"Approved as drafted. Merge to main, re-sign the eight pages and push.\") of the new sections: why your pharmacy changed and what to expect from the switch (FarmaKeio links only), what the added vitamin is for, the 12-week start window (Premier injectables), and what to expect with same-day symptoms read from the signed handouts. Rendered and checked on all 52 conversion links and every bare page."
            }
          }
        }
      },
      "medpage:premier_semaglutide_b6": {
        "signedBy": "Donald Stevenson, PA-C",
        "role": "Director of Clinical Operations and Lead Provider",
        "date": "2026-11-25",
        "fingerprint": "fp-d23dbead-54167",
        "covers": "54086 characters, 12 dose cases",
        "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
        "note": "Re-signed 2026-11-25 on Don's instruction in chat (\"Sign all 38\") after a sentence-level review of every change since his last signature, each before-render verified against the signed fingerprint: the 2026-11-21 contact block (\"Questions? Contact KORB\", four rows, emergency line), \"our Care Team\" in place of \"KORB Operations\", the Men's Health overview no longer naming Functional Health & Longevity, \"Patient Portal\" capitalised on the Sexual Health handout, and on the injectable GLP-1 medication pages the vial check box of 2026-11-25 (ee82a16).",
        "superseded": {
          "signedBy": "Donald Stevenson, PA-C",
          "role": "Director of Clinical Operations and Lead Provider",
          "date": "2026-11-09",
          "fingerprint": "fp-2a363d36-47659",
          "covers": "47578 characters, 12 dose cases",
          "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
          "note": "Re-signed 2026-11-09 on Don's approval in chat (\"Sign and push\") of the FarmaKeio switch box: strength column, before-and-now syringes, and the strength and dose sentences from medPage.strength (\"The mg is your dose\").",
          "superseded": {
            "signedBy": "Donald Stevenson, PA-C",
            "role": "Director of Clinical Operations and Lead Provider",
            "date": "2026-10-29",
            "fingerprint": "fp-91530b97-45678",
            "covers": "45597 characters, 12 dose cases",
            "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
            "note": "Re-signed 2026-10-29 on Don's approval in chat (\"Sign and push\") after B-6 became an ordinary choice: the sentence tying B-6 to not tolerating B-12 was removed.",
            "superseded": {
              "signedBy": "Donald Stevenson, PA-C",
              "role": "Director of Clinical Operations and Lead Provider",
              "date": "2026-10-25",
              "fingerprint": "fp-e749ddcf-46398",
              "covers": "46317 characters, 12 dose cases",
              "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
              "note": "Re-signed 2026-10-25 on Don's approval in chat (\"Approved as drafted. Merge to main, re-sign the eight pages and push.\") of the new sections: why your pharmacy changed and what to expect from the switch (FarmaKeio links only), what the added vitamin is for, the 12-week start window (Premier injectables), and what to expect with same-day symptoms read from the signed handouts. Rendered and checked on all 52 conversion links and every bare page.",
              "superseded": {
                "signedBy": "Donald Stevenson, PA-C",
                "role": "Director of Clinical Operations and Lead Provider",
                "date": "2026-10-22",
                "fingerprint": "fp-eba7d5b9-23842",
                "covers": "23761 characters, 12 dose cases",
                "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
                "note": "Signed 2026-10-22 on Don's review in chat (\"signed, all eight medication pages\") of the page as rendered, after the house logo masthead was added. Not released: goes live with the FarmaKeio conversion once Nick confirms."
              }
            }
          }
        }
      },
      "medpage:premier_tirzepatide": {
        "signedBy": "Donald Stevenson, PA-C",
        "role": "Director of Clinical Operations and Lead Provider",
        "date": "2026-11-25",
        "fingerprint": "fp-06b82224-60652",
        "covers": "60571 characters, 12 dose cases",
        "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
        "note": "Re-signed 2026-11-25 on Don's instruction in chat (\"Sign all 38\") after a sentence-level review of every change since his last signature, each before-render verified against the signed fingerprint: the 2026-11-21 contact block (\"Questions? Contact KORB\", four rows, emergency line), \"our Care Team\" in place of \"KORB Operations\", the Men's Health overview no longer naming Functional Health & Longevity, \"Patient Portal\" capitalised on the Sexual Health handout, and on the injectable GLP-1 medication pages the vial check box of 2026-11-25 (ee82a16).",
        "superseded": {
          "signedBy": "Donald Stevenson, PA-C",
          "role": "Director of Clinical Operations and Lead Provider",
          "date": "2026-11-09",
          "fingerprint": "fp-1fdd7eb6-54058",
          "covers": "53977 characters, 12 dose cases",
          "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
          "note": "Re-signed 2026-11-09 on Don's approval in chat (\"Sign and push\") of the FarmaKeio switch box: strength column, before-and-now syringes, and the strength and dose sentences from medPage.strength (\"The mg is your dose\").",
          "superseded": {
            "signedBy": "Donald Stevenson, PA-C",
            "role": "Director of Clinical Operations and Lead Provider",
            "date": "2026-10-28",
            "fingerprint": "fp-2549bff6-51702",
            "covers": "51621 characters, 12 dose cases",
            "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
            "note": "Signed 2026-10-28 on Don's review in chat (\"signed, all five pages\") of the page as rendered, after the strength per mL was read from the formulation (18 mg) instead of dose over rounded units (18.1 to 18.2 at four doses).",
            "superseded": {
              "signedBy": "Donald Stevenson, PA-C",
              "role": "Director of Clinical Operations and Lead Provider",
              "date": "2026-10-25",
              "fingerprint": "fp-f08e30b0-51718",
              "covers": "51637 characters, 12 dose cases",
              "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
              "note": "Re-signed 2026-10-25 on Don's approval in chat 2026-10-25 (\"Approved. Sign the five pages and push patient-tools live.\") for the B-12 colour lines: amber vial, red or pink medication is normal, the storage note that allows for it, and the switch line for converted patients.",
              "superseded": {
                "signedBy": "Donald Stevenson, PA-C",
                "role": "Director of Clinical Operations and Lead Provider",
                "date": "2026-10-25",
                "fingerprint": "fp-aa36e7bc-48424",
                "covers": "48343 characters, 12 dose cases",
                "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
                "note": "Re-signed 2026-10-25 on Don's approval in chat (\"Approved as drafted. Merge to main, re-sign the eight pages and push.\") of the new sections: why your pharmacy changed and what to expect from the switch (FarmaKeio links only), what the added vitamin is for, the 12-week start window (Premier injectables), and what to expect with same-day symptoms read from the signed handouts. Rendered and checked on all 52 conversion links and every bare page."
              }
            }
          }
        }
      },
      "medpage:premier_tirzepatide_b6": {
        "signedBy": "Donald Stevenson, PA-C",
        "role": "Director of Clinical Operations and Lead Provider",
        "date": "2026-11-25",
        "fingerprint": "fp-8833890e-55852",
        "covers": "55771 characters, 12 dose cases",
        "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
        "note": "Re-signed 2026-11-25 on Don's instruction in chat (\"Sign all 38\") after a sentence-level review of every change since his last signature, each before-render verified against the signed fingerprint: the 2026-11-21 contact block (\"Questions? Contact KORB\", four rows, emergency line), \"our Care Team\" in place of \"KORB Operations\", the Men's Health overview no longer naming Functional Health & Longevity, \"Patient Portal\" capitalised on the Sexual Health handout, and on the injectable GLP-1 medication pages the vial check box of 2026-11-25 (ee82a16).",
        "superseded": {
          "signedBy": "Donald Stevenson, PA-C",
          "role": "Director of Clinical Operations and Lead Provider",
          "date": "2026-11-09",
          "fingerprint": "fp-90414cd0-49258",
          "covers": "49177 characters, 12 dose cases",
          "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
          "note": "Re-signed 2026-11-09 on Don's approval in chat (\"Sign and push\") of the FarmaKeio switch box: strength column, before-and-now syringes, and the strength and dose sentences from medPage.strength (\"The mg is your dose\").",
          "superseded": {
            "signedBy": "Donald Stevenson, PA-C",
            "role": "Director of Clinical Operations and Lead Provider",
            "date": "2026-10-29",
            "fingerprint": "fp-f3807a5c-46902",
            "covers": "46821 characters, 12 dose cases",
            "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
            "note": "Re-signed 2026-10-29 on Don's approval in chat (\"Sign and push\") after B-6 became an ordinary choice: the sentence tying B-6 to not tolerating B-12 was removed.",
            "superseded": {
              "signedBy": "Donald Stevenson, PA-C",
              "role": "Director of Clinical Operations and Lead Provider",
              "date": "2026-10-28",
              "fingerprint": "fp-cf0c3c24-47622",
              "covers": "47541 characters, 12 dose cases",
              "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
              "note": "Signed 2026-10-28 on Don's review in chat (\"signed, all five pages\") of the page as rendered, after the strength per mL was read from the formulation (18 mg) instead of dose over rounded units (18.1 to 18.2 at four doses).",
              "superseded": {
                "signedBy": "Donald Stevenson, PA-C",
                "role": "Director of Clinical Operations and Lead Provider",
                "date": "2026-10-25",
                "fingerprint": "fp-742d8126-47638",
                "covers": "47557 characters, 12 dose cases",
                "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
                "note": "Re-signed 2026-10-25 on Don's approval in chat (\"Approved as drafted. Merge to main, re-sign the eight pages and push.\") of the new sections: why your pharmacy changed and what to expect from the switch (FarmaKeio links only), what the added vitamin is for, the 12-week start window (Premier injectables), and what to expect with same-day symptoms read from the signed handouts. Rendered and checked on all 52 conversion links and every bare page.",
                "superseded": {
                  "signedBy": "Donald Stevenson, PA-C",
                  "role": "Director of Clinical Operations and Lead Provider",
                  "date": "2026-10-22",
                  "fingerprint": "fp-21a1e01a-23223",
                  "covers": "23142 characters, 12 dose cases",
                  "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
                  "note": "Signed 2026-10-22 on Don's review in chat (\"signed, all eight medication pages\") of the page as rendered, after the house logo masthead was added. Not released: goes live with the FarmaKeio conversion once Nick confirms."
                }
              }
            }
          }
        }
      },
      "medpage:belmar_semaglutide": {
        "signedBy": "Donald Stevenson, PA-C",
        "role": "Director of Clinical Operations and Lead Provider",
        "date": "2026-11-25",
        "fingerprint": "fp-8d2d1bcd-46124",
        "covers": "46044 characters, 10 dose cases",
        "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
        "note": "Re-signed 2026-11-25 on Don's instruction in chat (\"Sign all 38\") after a sentence-level review of every change since his last signature, each before-render verified against the signed fingerprint: the 2026-11-21 contact block (\"Questions? Contact KORB\", four rows, emergency line), \"our Care Team\" in place of \"KORB Operations\", the Men's Health overview no longer naming Functional Health & Longevity, \"Patient Portal\" capitalised on the Sexual Health handout, and on the injectable GLP-1 medication pages the vial check box of 2026-11-25 (ee82a16).",
        "superseded": {
          "signedBy": "Donald Stevenson, PA-C",
          "role": "Director of Clinical Operations and Lead Provider",
          "date": "2026-11-09",
          "fingerprint": "fp-85f9a037-41240",
          "covers": "41160 characters, 10 dose cases",
          "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
          "note": "Re-signed 2026-11-09 on Don's approval in chat (\"Sign and push\") of the FarmaKeio switch box: strength column, before-and-now syringes, and the strength and dose sentences from medPage.strength (\"The mg is your dose\").",
          "superseded": {
            "signedBy": "Donald Stevenson, PA-C",
            "role": "Director of Clinical Operations and Lead Provider",
            "date": "2026-10-25",
            "fingerprint": "fp-1afecae0-39193",
            "covers": "39113 characters, 10 dose cases",
            "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
            "note": "Re-signed 2026-10-25 on Don's approval in chat 2026-10-25 (\"Approved. Sign the five pages and push patient-tools live.\") for the B-12 colour lines: amber vial, red or pink medication is normal, the storage note that allows for it, and the switch line for converted patients.",
            "superseded": {
              "signedBy": "Donald Stevenson, PA-C",
              "role": "Director of Clinical Operations and Lead Provider",
              "date": "2026-10-25",
              "fingerprint": "fp-6540d29e-36448",
              "covers": "36368 characters, 10 dose cases",
              "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
              "note": "Re-signed 2026-10-25 on Don's approval in chat (\"Approved as drafted. Merge to main, re-sign the eight pages and push.\") of the new sections: why your pharmacy changed and what to expect from the switch (FarmaKeio links only), what the added vitamin is for, the 12-week start window (Premier injectables), and what to expect with same-day symptoms read from the signed handouts. Rendered and checked on all 52 conversion links and every bare page."
            }
          }
        }
      },
      "medpage:belmar_tirzepatide": {
        "signedBy": "Donald Stevenson, PA-C",
        "role": "Director of Clinical Operations and Lead Provider",
        "date": "2026-11-25",
        "fingerprint": "fp-7d4a2700-53864",
        "covers": "53784 characters, 12 dose cases",
        "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
        "note": "Re-signed 2026-11-25 on Don's instruction in chat (\"Sign all 38\") after a sentence-level review of every change since his last signature, each before-render verified against the signed fingerprint: the 2026-11-21 contact block (\"Questions? Contact KORB\", four rows, emergency line), \"our Care Team\" in place of \"KORB Operations\", the Men's Health overview no longer naming Functional Health & Longevity, \"Patient Portal\" capitalised on the Sexual Health handout, and on the injectable GLP-1 medication pages the vial check box of 2026-11-25 (ee82a16).",
        "superseded": {
          "signedBy": "Donald Stevenson, PA-C",
          "role": "Director of Clinical Operations and Lead Provider",
          "date": "2026-11-09",
          "fingerprint": "fp-c137bc8c-47878",
          "covers": "47798 characters, 12 dose cases",
          "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
          "note": "Re-signed 2026-11-09 on Don's approval in chat (\"Sign and push\") of the FarmaKeio switch box: strength column, before-and-now syringes, and the strength and dose sentences from medPage.strength (\"The mg is your dose\").",
          "superseded": {
            "signedBy": "Donald Stevenson, PA-C",
            "role": "Director of Clinical Operations and Lead Provider",
            "date": "2026-10-25",
            "fingerprint": "fp-054ece6b-44824",
            "covers": "44744 characters, 12 dose cases",
            "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
            "note": "Re-signed 2026-10-25 on Don's approval in chat (\"Approved as drafted. Merge to main, re-sign the eight pages and push.\") of the new sections: why your pharmacy changed and what to expect from the switch (FarmaKeio links only), what the added vitamin is for, the 12-week start window (Premier injectables), and what to expect with same-day symptoms read from the signed handouts. Rendered and checked on all 52 conversion links and every bare page.",
            "superseded": {
              "signedBy": "Donald Stevenson, PA-C",
              "role": "Director of Clinical Operations and Lead Provider",
              "date": "2026-10-22",
              "fingerprint": "fp-4c19cf31-23671",
              "covers": "23591 characters, 12 dose cases",
              "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
              "note": "Signed 2026-10-22 on Don's review in chat (\"signed, all eight medication pages\") of the page as rendered, after the house logo masthead was added. Not released: goes live with the FarmaKeio conversion once Nick confirms."
            }
          }
        }
      },
      "medpage:premier_oral_semaglutide": {
        "signedBy": "Donald Stevenson, PA-C",
        "role": "Director of Clinical Operations and Lead Provider",
        "date": "2026-12-10",
        "fingerprint": "fp-6debbe16-12784",
        "covers": "12697 characters, 9 dose cases",
        "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
        "note": "Re-signed 2026-12-10 on Don's instruction in chat (\"Sign and push\") after the 10 and 20 mg 30-day Dots change (v2.48): the page now opens at the 10 mg and 20 mg 30-day doses (9 dose cases, was 7). No wording change.",
        "superseded": {
          "signedBy": "Donald Stevenson, PA-C",
          "role": "Director of Clinical Operations and Lead Provider",
          "date": "2026-11-25",
          "fingerprint": "fp-4361567f-12408",
          "covers": "12321 characters, 7 dose cases",
          "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
          "note": "Re-signed 2026-11-25 on Don's instruction in chat (\"Sign all 38\") after a sentence-level review of every change since his last signature, each before-render verified against the signed fingerprint: the 2026-11-21 contact block (\"Questions? Contact KORB\", four rows, emergency line), \"our Care Team\" in place of \"KORB Operations\", the Men's Health overview no longer naming Functional Health & Longevity, \"Patient Portal\" capitalised on the Sexual Health handout, and on the injectable GLP-1 medication pages the vial check box of 2026-11-25 (ee82a16).",
          "superseded": {
            "signedBy": "Donald Stevenson, PA-C",
            "role": "Director of Clinical Operations and Lead Provider",
            "date": "2026-10-28",
            "fingerprint": "fp-670c1f91-11754",
            "covers": "11667 characters, 7 dose cases",
            "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
            "note": "Re-signed 2026-10-28 on Don's approval in chat (\"Yes, re-sign\") after the Semaglutide Dots change (v2.35): 1, 5 (30 and 90 days), 10 and 20 mg Dots, 1 mg on FITSemOrl90, oral 0.5 mg retired at Premier and Belmar.",
            "superseded": {
              "signedBy": "Donald Stevenson, PA-C",
              "role": "Director of Clinical Operations and Lead Provider",
              "date": "2026-10-25",
              "fingerprint": "fp-4f1c57ae-8424",
              "covers": "8337 characters, 4 dose cases",
              "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
              "note": "Re-signed 2026-10-25 on Don's approval in chat (\"Approved as drafted. Merge to main, re-sign the eight pages and push.\") of the new sections: why your pharmacy changed and what to expect from the switch (FarmaKeio links only), what the added vitamin is for, the 12-week start window (Premier injectables), and what to expect with same-day symptoms read from the signed handouts. Rendered and checked on all 52 conversion links and every bare page."
            }
          }
        }
      },
      "medpage:belmar_oral_semaglutide": {
        "signedBy": "Donald Stevenson, PA-C",
        "role": "Director of Clinical Operations and Lead Provider",
        "date": "2026-11-25",
        "fingerprint": "fp-4b413253-7200",
        "covers": "7114 characters, 3 dose cases",
        "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
        "note": "Re-signed 2026-11-25 on Don's instruction in chat (\"Sign all 38\") after a sentence-level review of every change since his last signature, each before-render verified against the signed fingerprint: the 2026-11-21 contact block (\"Questions? Contact KORB\", four rows, emergency line), \"our Care Team\" in place of \"KORB Operations\", the Men's Health overview no longer naming Functional Health & Longevity, \"Patient Portal\" capitalised on the Sexual Health handout, and on the injectable GLP-1 medication pages the vial check box of 2026-11-25 (ee82a16).",
        "superseded": {
          "signedBy": "Donald Stevenson, PA-C",
          "role": "Director of Clinical Operations and Lead Provider",
          "date": "2026-10-28",
          "fingerprint": "fp-a59ae3cc-6873",
          "covers": "6787 characters, 3 dose cases",
          "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
          "note": "Re-signed 2026-10-28 on Don's approval in chat (\"Yes, re-sign\") after the Semaglutide Dots change (v2.35): 1, 5 (30 and 90 days), 10 and 20 mg Dots, 1 mg on FITSemOrl90, oral 0.5 mg retired at Premier and Belmar.",
          "superseded": {
            "signedBy": "Donald Stevenson, PA-C",
            "role": "Director of Clinical Operations and Lead Provider",
            "date": "2026-10-25",
            "fingerprint": "fp-09eab3a1-8399",
            "covers": "8313 characters, 4 dose cases",
            "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
            "note": "Re-signed 2026-10-25 on Don's approval in chat (\"Approved as drafted. Merge to main, re-sign the eight pages and push.\") of the new sections: why your pharmacy changed and what to expect from the switch (FarmaKeio links only), what the added vitamin is for, the 12-week start window (Premier injectables), and what to expect with same-day symptoms read from the signed handouts. Rendered and checked on all 52 conversion links and every bare page."
          }
        }
      },
      "medpage:farmakeio_oral_semaglutide": {
        "signedBy": "Donald Stevenson, PA-C",
        "role": "Director of Clinical Operations and Lead Provider",
        "date": "2026-11-25",
        "fingerprint": "fp-22d5a7d9-1744",
        "covers": "1655 characters, 1 dose cases",
        "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
        "note": "Re-signed 2026-11-25 on Don's instruction in chat (\"Sign all 38\") after a sentence-level review of every change since his last signature, each before-render verified against the signed fingerprint: the 2026-11-21 contact block (\"Questions? Contact KORB\", four rows, emergency line), \"our Care Team\" in place of \"KORB Operations\", the Men's Health overview no longer naming Functional Health & Longevity, \"Patient Portal\" capitalised on the Sexual Health handout, and on the injectable GLP-1 medication pages the vial check box of 2026-11-25 (ee82a16).",
        "superseded": {
          "signedBy": "Donald Stevenson, PA-C",
          "role": "Director of Clinical Operations and Lead Provider",
          "date": "2026-11-21",
          "fingerprint": "fp-da9ff848-1635",
          "covers": "1546 characters, 1 dose cases",
          "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
          "note": "First signature, 2026-11-21, on Don's instruction in chat (\"Sign the FarmaKeio oral semaglutide page\"). Arkansas only: 1 mg RDT #90 (farmakeio_oral_sema_ar, v2.38). One dose case and no switch section, since Arkansas patients stay on FarmaKeio, which is why it is short. Checked rendered at ?dose=1 before signing: dose, how to take, contents, side effects read from the signed semaglutide handout, ER signs, contact. Not yet in CLAUDE.md's release table."
        }
      },
      "medpage:premier_oral_tirzepatide": {
        "signedBy": "Donald Stevenson, PA-C",
        "role": "Director of Clinical Operations and Lead Provider",
        "date": "2026-11-25",
        "fingerprint": "fp-c9a9b78d-3385",
        "covers": "3298 characters, 2 dose cases",
        "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
        "note": "Re-signed 2026-11-25 on Don's instruction in chat (\"Sign all 38\") after a sentence-level review of every change since his last signature, each before-render verified against the signed fingerprint: the 2026-11-21 contact block (\"Questions? Contact KORB\", four rows, emergency line), \"our Care Team\" in place of \"KORB Operations\", the Men's Health overview no longer naming Functional Health & Longevity, \"Patient Portal\" capitalised on the Sexual Health handout, and on the injectable GLP-1 medication pages the vial check box of 2026-11-25 (ee82a16).",
        "superseded": {
          "signedBy": "Donald Stevenson, PA-C",
          "role": "Director of Clinical Operations and Lead Provider",
          "date": "2026-10-25",
          "fingerprint": "fp-cc493f0d-3167",
          "covers": "3080 characters, 2 dose cases",
          "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
          "note": "Signed 2026-10-25 on Don's approval in chat 2026-10-25 (\"Approved. Sign the five pages and push patient-tools live.\"). New page, built for educational send-outs and the prescription message tool; not a FarmaKeio conversion target."
        }
      },
      "medpage:premier_semaglutide_glycine": {
        "signedBy": "Donald Stevenson, PA-C",
        "role": "Director of Clinical Operations and Lead Provider",
        "date": "2026-11-25",
        "fingerprint": "fp-5cc5103b-28642",
        "covers": "28562 characters, 7 dose cases",
        "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
        "note": "Re-signed 2026-11-25 on Don's instruction in chat (\"Sign all 38\") after a sentence-level review of every change since his last signature, each before-render verified against the signed fingerprint: the 2026-11-21 contact block (\"Questions? Contact KORB\", four rows, emergency line), \"our Care Team\" in place of \"KORB Operations\", the Men's Health overview no longer naming Functional Health & Longevity, \"Patient Portal\" capitalised on the Sexual Health handout, and on the injectable GLP-1 medication pages the vial check box of 2026-11-25 (ee82a16).",
        "superseded": {
          "signedBy": "Donald Stevenson, PA-C",
          "role": "Director of Clinical Operations and Lead Provider",
          "date": "2026-11-21",
          "fingerprint": "fp-85ace7b9-24968",
          "covers": "24888 characters, 7 dose cases",
          "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
          "note": "Re-signed 2026-11-21 on Don's instruction in chat (\"Re-sign the Premier glycine semaglutide page\") after the v2.43 glycine two-vial wording of 2026-11-19: 1 mL vials only, so every 4.5 mg and 6 mg dose uses two vials and the patient keeps the half vial.",
          "superseded": {
            "signedBy": "Donald Stevenson, PA-C",
            "role": "Director of Clinical Operations and Lead Provider",
            "date": "2026-11-18",
            "fingerprint": "fp-b9a32ac1-24420",
            "covers": "24340 characters, 7 dose cases",
            "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
            "note": "Re-signed 2026-11-18 on Don's approval in chat (\"Sign and push\") after 4.5 mg and 6 mg were added: two new dose cases, with the higher-dose line telling the patient to follow the provider's escalation instructions.",
            "superseded": {
              "signedBy": "Donald Stevenson, PA-C",
              "role": "Director of Clinical Operations and Lead Provider",
              "date": "2026-10-25",
              "fingerprint": "fp-bdc79519-16844",
              "covers": "16764 characters, 5 dose cases",
              "attests": "Reviewed this patient handout as rendered - the clinical content, the dosing and administration guidance, the storage and travel instructions, the side effect and safety sections and the instructions on when to make contact - and approve it for release to patients.",
              "note": "Signed 2026-10-25 on Don's approval in chat 2026-10-25 (\"Approved. Sign the five pages and push patient-tools live.\"). New page, built for educational send-outs and the prescription message tool; not a FarmaKeio conversion target."
            }
          }
        }
      },
      "tool:glp1routing": {
        "signedBy": "Donald Stevenson, PA-C",
        "role": "Director of Clinical Operations and Lead Provider",
        "date": "2026-11-19",
        "fingerprint": "fp-8f803d34-4217",
        "covers": "51 states, 0 prescribing blocks",
        "attests": "Reviewed this tool as rendered - the states it covers, the pharmacies and products it offers for each of them, what it blocks and where, and the Tebra prescribing blocks it produces - and approve it for use by the provider team.",
        "note": "Re-signed 2026-11-19 on Don's review of the live tool in chat (Sign off on one). What moved: Michigan and Massachusetts route to Belmar (korb-pharmacies.js v1.16).",
        "superseded": {
        "signedBy": "Donald Stevenson, PA-C",
        "role": "Director of Clinical Operations and Lead Provider",
        "date": "2026-11-10",
        "fingerprint": "fp-67bcc91e-3975",
        "covers": "51 states, 0 prescribing blocks",
        "attests": "Reviewed this tool as rendered - the states it covers, the pharmacies and products it offers for each of them, what it blocks and where, and the Tebra prescribing blocks it produces - and approve it for use by the provider team.",
        "note": "Re-signed 2026-11-10 on Don's approval in chat (\"sign off on the pharmacy routing by state. Looks good.\") after the B-6 exception: Belmar states AL, HI, MS, SC, VA, WA show the FarmaKeio B-6 note; California shows no B-6 and the other-drug or brand advice. Routing unchanged: Premier 43, Belmar 7, FarmaKeio 1 (AR).",
        "superseded": {
          "signedBy": "Donald Stevenson, PA-C",
          "role": "Director of Clinical Operations and Lead Provider",
          "date": "2026-10-29",
          "fingerprint": "fp-a239a04f-2301",
          "covers": "51 states, 0 prescribing blocks",
          "attests": "Reviewed this tool as rendered - the states it covers, the pharmacies and products it offers for each of them, what it blocks and where, and the Tebra prescribing blocks it produces - and approve it for use by the provider team.",
          "note": "Re-signed 2026-10-29 on Don's approval in chat (\"Sign and push\") after Massachusetts moved to Premier: Premier 43, Belmar 7, FarmaKeio 1 (AR).",
          "superseded": {
            "signedBy": "Donald Stevenson, PA-C",
            "role": "Director of Clinical Operations and Lead Provider",
            "date": "2026-10-28",
            "fingerprint": "fp-4d368fe0-2300",
            "covers": "51 states, 0 prescribing blocks",
            "attests": "Reviewed this tool as rendered - the states it covers, the pharmacies and products it offers for each of them, what it blocks and where, and the Tebra prescribing blocks it produces - and approve it for use by the provider team.",
            "note": "Signed 2026-10-28 on Don's review in chat (\"signed, all five pages\") of the page as rendered, after Arkansas went back to FarmaKeio: Premier 42, Belmar 8, FarmaKeio Arkansas only.",
            "superseded": {
              "signedBy": "Donald Stevenson, PA-C",
              "role": "Director of Clinical Operations and Lead Provider",
              "date": "2026-10-22",
              "fingerprint": "fp-5362c512-2297",
              "covers": "51 states, 0 prescribing blocks",
              "attests": "Reviewed this tool as rendered - the states it covers, the pharmacies and products it offers for each of them, what it blocks and where, and the Tebra prescribing blocks it produces - and approve it for use by the provider team.",
              "note": "Re-signed 2026-10-22 on Don's review in chat (\"signed, routing tool and both handouts\") of the tool as rendered, after FarmaKeio left GLP-1 (Premier 42, Belmar 9, NH added, MS to Belmar), one pharmacy per state with no backup, and the card cut to \"Send to\" the state's pharmacy.",
              "superseded": {
                "signedBy": "Donald Stevenson, PA-C",
                "role": "Director of Clinical Operations and Lead Provider",
                "date": "2026-10-16",
                "fingerprint": "fp-45992a70-27126",
                "covers": "51 states, 0 prescribing blocks",
                "attests": "Reviewed this tool as rendered - the states it covers, the pharmacies and products it offers for each of them, what it blocks and where, and the Tebra prescribing blocks it produces - and approve it for use by the provider team.",
                "note": "Re-signed 2026-10-16 on Don's review in chat (\"This looks good\") of the live tool, for the routing change of the same day: Premier is the default in every state it ships GLP-1 to (43) with FarmaKeio as backup, NC Premier with Belmar as backup, CA Belmar with no backup, FarmaKeio default in AL, AR, HI, MA, NH, SC, WA. Also covers the five Premier states added 2026-10-15 (AK, ID, IA, IN, MN), which had already made the 2026-10-13 signature stale, and the override reasons losing Provider preference (v2.29). KORB_ROUTING_SELFCHECK() returns 51 states, problems: [].",
                "superseded": {
                  "signedBy": "Donald Stevenson, PA-C",
                  "role": "Director of Clinical Operations and Lead Provider",
                  "date": "2026-10-13",
                  "fingerprint": "fp-fdaa203b-25648",
                  "covers": "51 states, 0 prescribing blocks",
                  "attests": "Reviewed this tool as rendered - the states it covers, the pharmacies and products it offers for each of them, what it blocks and where, and the Tebra prescribing blocks it produces - and approve it for use by the provider team.",
                  "note": "Re-signed 2026-10-13 on Don's instruction in chat, for one change: North Carolina moved from FarmaKeio to Premier on 2026-10-12 (e7e8b27; FarmaKeio does not ship to NC). Verified the NC move was the ONLY routing change since the 2026-09-17 signature: at e7e8b27^ this tool was still current against it. Now FarmaKeio 39, Premier 11, Belmar 1 (CA); KORB_ROUTING_SELFCHECK() returns 51 states, problems: [], scope premier/belmar/farmakeio; NC shows Premier Pharmacy, preferred.",
                  "superseded": {
                    "signedBy": "Donald Stevenson, PA-C",
                    "role": "Director of Clinical Operations and Lead Provider",
                    "date": "2026-09-17",
                    "fingerprint": "fp-79fb1a74-25617",
                    "covers": "51 states, 0 prescribing blocks",
                    "attests": "Reviewed this tool as rendered - the states it covers, the pharmacies and products it offers for each of them, what it blocks and where, and the Tebra prescribing blocks it produces - and approve it for use by the provider team.",
                    "note": "Approved 2026-09-17. Don: \"we used the other day and it is good to go.\" KORB_ROUTING_SELFCHECK() returns 51 states, problems: [], scope premier/belmar/farmakeio."
                  }
                }
              }
            }
          }
        }
      }
      }
    }
  },


  meta: {
    version: '2.49',
    created: '2026-08-06',
    lastUpdated: '2026-12-07',
    owner: 'Director of Clinical Operations',
    signoff: {
      clinical: 'Clinical Director — dosing, titration, contraindications',
      compliance: 'VP Finance/Compliance — pricing, charge codes, program structure'
    },
    derivedFrom: [
      'Premier_Pharmacy_-_Semaglutide_11-26-2025',
      'Glycine_Premier_Pharmacy_-_Semaglutide_11-26-2025',
      'Premier_Pharmacy_-_Tirzepatide_11-26-2025',
      'Belmar_Pharmacy_-_Semaglutide_11-26-2025',
      'Belmar_Pharmacy_-_Tirzepatide_06-01-2026',
      'Farmakeio_Pharmacy_-_Semaglutide_11-26-2025',
      'Farmakeio_Pharmacy_-_Tirzepatide_11-26-2025',
      'Greenwich_Pharmacy_-_Tirzepatide_11-26-2025',
      'Zepbound_and_Oral_Wegovy'
    ],
    changelog: [
      '2026-12-17 (v2.49): CALIFORNIA OFF THE BRAND MANUFACTURER-PROGRAM LIST (Don, 17 Dec). KORB is closing its '+
      'California office address, so it no longer has a California practice address to give LillyDirect or NovoCare. '+
      'brandRules.availableStates and practiceAddresses drop CA. A California patient can still have a brand-name '+
      'GLP-1 sent to their own local pharmacy. No dose, price, code or compounded routing change.',
      '2026-12-10 (v2.48): DOTS 10 MG AND 20 MG AS A 30-DAY SUPPLY (Don, 10 Dec). premier_oral_sema gains '+
      '10 mg (30 days) and 20 mg (30 days), Oral Dot #30, one Dot daily, same directions as the 5 mg 30-day. '+
      'Both bill FITSemOrlFUL_30 ($199 in Nick\u2019s sheet, KORB Get Fit Oral Semaglutide 10mg/20mg MID/HIGH 30 Day); '+
      'pricing.oral gains semaglutide10mg30 and semaglutide20mg30. 90-day codes and every other dose unchanged. '+
      'The Dots Quick Reference and Program Guide now call only the 5 mg 30-day a starter.',
      '2026-12-07 (v2.47): NOVOCARE BOISE. Wegovy pen and Wegovy pill pharmacyAddress moved from the Orlando NovoCare listing (now NovoCare Legacy, retired) to Novocare, 12639 W Explorer Dr, Ste 125, Boise, ID 83713, (866) 898-9368, NCPDP 1311961, per novocare.com/hcp/delivery.html read 2026-12-07 (Don). Matches korb-pharmacies.js v1.20. No dose, product, price or code change.',
      '2026-12-02 (v2.46): ANY PHARMACY TO ANY PHARMACY (Don, 2 Dec, after Ops asked for a switching-from-Premier button: Premier lost Virginia and Mississippi). New pharmacySwitch converts a GLP-1 prescription from FarmaKeio, Premier or Belmar to the one pharmacy for the state, by the FarmaKeio rules of 2026-10-22 applied to every pair: same step for semaglutide, nearest lower for tirzepatide, same dose for oral. Off the end of a ladder it lands on the highest (capped) or lowest (raised) dose the new pharmacy makes and flags it. FarmaKeio products are handed to farmakeioConversion unchanged. medPage switchExpect and vitaminChanged take {oldPharmacy} and {oldAdditive} instead of the word FarmaKeio; FarmaKeio links render exactly as before. Read by KORB_GLP1_Patient_Message_Builder.html and korb-med-page.js (&from=). Rules not yet confirmed by Don. No dose, product, price or code change.',
      '2026-11-25 (v2.45): GREENWICH RETIRED IN EVERY PROGRAM. NO GLP-1 ROUTING, DOSE, PRICE OR CODE CHANGE. Greenwich Rx issued a voluntary nationwide recall of its compounded sterile products on 2026-11-20 and KORB sends nothing to Greenwich in any program from 2026-11-25 (Don Stevenson, PA-C; korb-pharmacies.js v1.18). Greenwich GLP-1 was already retired on 2026-09-11, so nothing here routes differently. The Greenwich record statusNote, shipsToNote and last note no longer say it remains a peptide pharmacy, and the California routing note no longer names it.',
      '2026-11-21 (v2.44): B-12 SYRINGE COLOUR (Don, 21 Nov). medPage.b12Colour gains syringe (#D6336C) and plain (#00B2C3). The medication pages and the Dose Guide fill the syringe drawing red-pink for any product whose additive names B-12 (Premier semaglutide, glycine semaglutide and tirzepatide, Belmar semaglutide) and teal for the rest, including the FarmaKeio Before syringe on a conversion. Drawing only: no patient wording changed. Don Stevenson, PA-C.',
      '2026-11-19 (v2.43): GLYCINE TWO-VIAL WORDING FOR PATIENTS (Don, 19 Nov). Glycine semaglutide comes in 1 mL vials only, so at 4.5 mg every dose uses two vials and the patient keeps the half vial, and at 6 mg every dose uses two full vials. The provider reference already said so (PREMIER-GLYCINE-45-SPLIT-VIAL); the patient medication page and the portal messages did not. New glycineVials text and glycineVialNote(), read by korb-med-page.js and KORB_GLP1_Patient_Message_Builder.html. No dose, product or price change. Don Stevenson, PA-C.',
      '2026-11-18 (v2.42): GLYCINE SEMAGLUTIDE 4.5 MG AND 6 MG (Don, 18 Nov). Premier now offers both doses in all three semaglutide products. B-12 has had them since v2.24 and B-6 derives from B-12, so glycine was the gap. Glycine comes in 1 ml vials only (Don): 4.5 mg is 6 / 12 / 18 vials and every dose draws from two vials, recorded as acceptedLimitations PREMIER-GLYCINE-45-SPLIT-VIAL with patientUsesLeftover so the Dose Guide shows the two-vial note; 6 mg is 8 / 16 / 24 vials, two whole vials a dose. priceBand max, the existing FITSema001MAX / FITSemaMNTMAX / FITSema12wkMAX codes, no price or code changed. 8-week sigs drop "Maintenance - " (150 of 140 with it), as the 12-week glycine sigs already did. highDose.appliesTo gains premier_sema_glycine, so the provider escalation warning and patient line apply. Don Stevenson, PA-C.',
      '2026-11-13 (v2.41): DOTS PRICES FROM THE CHARGE SHEET. The four Dots codes (FITSemOrlLOW_30, FITSemOrlLOW_90, FITSemOrlMID_90, FITSemOrlHIGH_90) reached the sheet in a new Oral Semaglutide section and are added to pricing.oral, so priceForCode() finds them; prices are filled from korb-charges.js, none typed here. Don Stevenson, PA-C.',
      '2026-11-09 (v2.40): THE B-6 EXCEPTION (Don, after talking with Nick). Belmar has no B-6 GLP-1: its semaglutide carries B-12 and its tirzepatide L-carnitine. In a Belmar state a patient who cannot have that additive (documented allergy, or a documented reaction they have had to it) may go to FarmaKeio for the B-6 version of the same drug: farmakeio_sema for semaglutide, farmakeio_tirz for tirzepatide. New states.b6Exception and states.b6ExceptionFor(state); the states are derived (Belmar-routed and FarmaKeio ships there: AL, HI, MS, SC, VA, WA today), never typed. California is Belmar-routed but FarmaKeio will not ship there, so it gets noOption advice: the other drug at Belmar or brand. checkPharmacyForState answers warning, not error, for FarmaKeio in an exception state. FarmaKeio is otherwise still Arkansas only. Expected to be very few patients. Don Stevenson, PA-C.',
      '2026-11-02 (v2.38): ARKANSAS ORAL SEMAGLUTIDE 1 MG (Don). FarmaKeio confirmed it fills oral semaglutide for Arkansas. New product farmakeio_oral_sema_ar: 1 mg RDT #90, 90 days, FITSemOrl90, own patient page. ONE 1 MG PRICE (Nick, 2026-11-03): every 1 mg 90-day supply is FITSemOrl90 ($299) at all three pharmacies; belmar_oral_sema 1 mg FastSL moves from FITSemOrl180 ($399) to FITSemOrl90. FITSemOrl180 is left only on the retired farmakeio_oral_sema record, as history. farmakeio_oral_sema stays retired and unchanged so FarmaKeio 0.5 mg patients elsewhere still convert. In Arkansas the conversion tool now points to a new prescription for the Arkansas product instead of brand only. Which Arkansas patients it is for is internal, not in this file.',
      '2026-10-29 (v2.37): MASSACHUSETTS BACK TO PREMIER (Don). Premier confirmed it can send sterile products to Massachusetts for existing and new patients (korb-pharmacies.js v1.14). No edit to routing here: the Premier rule reads its states from the Premier footprint, so MA moves from Belmar to Premier on its own. Premier 43, Belmar 7 (AL, CA, HI, MS, SC, VA, WA), FarmaKeio 1 (AR).',
      '2026-10-29 (v2.36): B-6 IS AN ORDINARY CHOICE (Don). Providers pick B-12 or B-6 for Premier semaglutide and tirzepatide as they would any formulation; a B-12 intolerance no longer has to be documented. restrictedUse is removed from the derived B-6 records, so no tool, monograph or plan note carries the intolerance wording. B-12 stays the first choice listed. Patient wording: the semaglutide and tirzepatide handouts and the B-6 medication pages no longer tie B-6 to not tolerating B-12.',
      '2026-10-28 (v2.35): SEMAGLUTIDE DOTS 1, 5, 10 AND 20 MG; 0.5 MG ORAL RETIRED (Don). premier_oral_sema now carries 1 mg #90 FITSemOrl90 (moved from FITSemOrl180; Metabolic Low-Dose Pathway and maintenance only), 5 mg #90 FITSemOrlLOW_90, 5 mg #30 FITSemOrlLOW_30 (the 30-day starter, dose label "5 mg (30 days)" so the tools can tell the two 5 mg records apart), 10 mg #90 FITSemOrlMID_90 and 20 mg #90 FITSemOrlHIGH_90. Codes and prices are from Don’s pricing summary of 2026-10-27; the four new codes are not yet in Nick’s published sheet, so korb-charges.js has no price for them and the Provider Reference shows Varies until the daily charge check picks them up. Formulation names follow the existing pattern (Semaglutide Oral Dot Nmg), set by KORB. Positioning carries the weight loss titration (start 5 mg, 10 mg after 4 weeks if needed, 20 mg only after 10 mg stalls, never a start; restart at 5 mg from injections, never convert by equivalence). 0.5 mg retired at Premier and Belmar (the Belmar half tablet). farmakeioConversion sameDose now sends FarmaKeio 0.5 mg oral to 1 mg, the lowest dose left, and the message tool and patient page say the dose changed instead of that it stays. Message tool: oral supply length now comes from the dose record, not a fixed 90 days. Patient page lists each strength once. NOT CHANGED: tirzepatide Dots; reason for compounding (Don handles wording with snippets). Sign-offs left stale for Don: rx Premier and Belmar semaglutide, medpage premier_oral_semaglutide and belmar_oral_semaglutide.',
      '2026-10-28 (v2.34): REASON FOR COMPOUNDING PRE-FILLED AGAIN (Don). The change of 2026-10-27 (545fd41, LegitScript #40) is reverted: all 118 compounded favourites carry "N/V mitigation & flexibility" again, Pharmacy Instructions carry the "Custom Rx for..." justification again, and the WRITE FOR THIS PATIENT marker, reasonPrompt and the selfCheck that refused a pre-filled reason are gone. Don: the default goes back on the prescription information, and providers customize the reason for each patient in the prescription, the order or the note. POL-COMPOUND statement 3 and the LegitScript #40 response still describe the removed version; flagged to Don.',
      '2026-10-28 (v2.33): ARKANSAS GLP-1 BACK TO FARMAKEIO (Don). Belmar cannot collect payment from KORB for Arkansas prescriptions, because Arkansas only lets it collect from the patient. A routing rule sends Arkansas to FarmaKeio, above the Belmar catch-all; every other state is unchanged (Premier 42, Belmar 8, FarmaKeio 1). FarmaKeio is an active GLP-1 pharmacy again and its injectable semaglutide and tirzepatide are active again; routing reaches them only in Arkansas. FarmaKeio oral semaglutide stays retired, so Arkansas has brand oral only. The FarmaKeio conversion does not apply in Arkansas: convert() says the patient stays on FarmaKeio. Two patient pages added, KORB_My_GLP1_FarmaKeio_Semaglutide and _Tirzepatide. selfCheck asserts Arkansas routes to FarmaKeio and no other state does.',
      '2026-10-22 (v2.32): NO BACKUP, NO OVERRIDE (Don). One pharmacy per state for every compounded GLP-1 prescription: Premier where it can fill, Belmar everywhere else. routing has no backup; checkPharmacyForState returns error for any compounding pharmacy that is not the state pharmacy, so no tool can select it; the backup and default-override branches are removed. pharmacySelection.overrideAllowed false, no override reasons. Brand channels (LillyDirect, NovoCare, local pharmacy) unchanged.',
      '2026-10-22 (v2.31): FARMAKEIO OUT OF GLP-1; TWO PHARMACIES. Routing is Premier wherever Premier can fill GLP-1 (backup Belmar) and Belmar everywhere else (no backup): Premier 41, Belmar 10 (AL, AR, CA, HI, MA, MS, NH, SC, VA, WA). Mississippi moves Premier to Belmar: Premier holds a non-sterile licence there. The NC special rule is gone, NC is an ordinary Premier state. FarmaKeio pharmacy is glp1-retired and its three products are retired for prescribing but flagged patientGuideUntilConverted, so the patient Dose Guide keeps them until each patient is converted. selfCheck now fails if a routing rule names a retired pharmacy as default or backup. Don Stevenson, PA-C.',
      '2026-10-22 (v2.30): NEW PRODUCTS, PREMIER B-6. premier_sema_b6 (semaglutide 3 mg / pyridoxine 10 mg per mL) and premier_tirz_b6 (tirzepatide 18 mg / pyridoxine 10 mg per mL), 4-, 8- and 12-week, every dose. No glycine B-6. Derived at load from premier_sema and premier_tirz by deriveB6 at the end of this file: doses, units, volumes, vials, patient instructions and charge codes are the B-12 ones, and only the additive, compound name, Tebra name (PREMIER - B6 ...) and pharmacy note differ. B-12 stays the default; B-6 is for patients who cannot tolerate B-12 and carries restrictedUse. selfCheck fails if any B-12 wording reaches a B-6 record. Don Stevenson, PA-C.',
      '2026-10-16 (v2.29): OVERRIDE WORDING ONLY, NO ROUTING CHANGE. "Provider preference" removed from pharmacySelection.overrideReasons, and pharmacySelection.overrideRule added: every patient, current and new, goes to the pharmacy for their state, and a patient stays on another pharmacy only for an explicit reason documented in the visit note. Don, 2026-10-16. KORB_GLP1_Premier_Shipping_States.html now reads routing from this file and prints that rule. Don Stevenson, PA-C.',
      '2026-10-16 (v2.28): ROUTING. PREMIER IS THE DEFAULT IN EVERY STATE IT SHIPS GLP-1 TO, FARMAKEIO THE BACKUP. Don, 2026-10-16. The Premier rule is no longer a typed list of 11: hydrate() fills it from korb-pharmacies.js statesFor(premier, glp1), 43 states, so the five Premier gained on 2026-10-15 (AK, ID, IA, IN, MN) route there and the next one will too. NC keeps its own rule with BELMAR as backup, because FarmaKeio does not ship to NC. CA stays Belmar with NO backup. FarmaKeio is the default only in the 7 states Premier cannot reach: AL, AR, HI, MA, NH, SC, WA. Tally Premier 43, FarmaKeio 7, Belmar 1, was 11/39/1. Routing rules gained `backup`; checkPharmacyForState answers info for the backup and skips the Belmar discouraged-outside-CA warning where Belmar is the backup. APPLIES TO CURRENT PATIENTS TOO: every patient moves to the state default unless there is a very specific reason, so the first override reason now says that. routeTo() now refuses to answer before hydrate(), because an unhydrated Premier rule is empty and would send all 43 states to FarmaKeio silently. selfCheck gained two assertions: each state default is in that pharmacy preferredStates, and each backup can ship there. No dose, sig, product or price changed. Don Stevenson, PA-C.',
      '2026-10-12 (v2.27): NORTH CAROLINA ONLY. FarmaKeio does not ship to NC, so NC moves from FarmaKeio to Premier for new GLP-1 starts. NC added to the Premier routing rule; the FarmaKeio footprint in korb-pharmacies.js now excludes NC, which makes FarmaKeio a hard block there. Every other state is unchanged: FarmaKeio 39, Premier 11, Belmar 1. Don Stevenson, PA-C.',
      '2026-10-02 (v2.26): BRAND STATES. Nevada added to brandRules.availableStates, and every brand state now carries the KORB practice address LillyDirect and NovoCare ask for, in brandRules.practiceAddresses, read from the office records in korb-licensing. No warning on Nevada: Don confirmed the Nevada providers hold their Board of Pharmacy Prescribe Registration, one renewing, and have been prescribing there. Austin is Suite 100 with no building number, as Tebra lists it. selfCheck fails if a brand state has no address or an address has no brand state. No dose, sig, price or charge code changed. Don Stevenson, PA-C, 2026-10-02.',
      '2026-09-28 (v2.25): NEW PROGRAMME. 12-WEEK, PREMIER ONLY. supply12 on all 18 Premier dose records - 7 semaglutide, 5 glycine, 6 tirzepatide. Don, 2026-09-28: all 84 days in ONE shipment, so quantity is three times the 4-week, days 84, refill 0. Deliberately NOT the brand rx12 shape of 28 days with two refills, which also exists in this file. BUD IS THE RISK AND IT IS NEW. 12 weekly doses fall on days 0 to 77, against a 90-day beyond-use date, so only 13 days separate the start of the BUD clock from the first injection - transit included. acceptedLimitations PREMIER-12WK-BUD-WINDOW, severity high: counsel a prompt start, and put a patient who cannot start promptly on 8-week instead. It is counselling and not sig text because Patient Instructions caps at 140. Don confirmed the same day that the 90 days runs from COMPOUNDING, not dispensing, and that Premier takes 3 to 5 days from compounding to dispatch - so 8 to 10 of the 13 days remain when the box ships, and transit comes out of those. Counselling is therefore to start WITHIN 5 DAYS of delivery. The numbers are in that entry’s budMath as numbers. Transit itself is still unconfirmed and is the only remaining unknown. SYRINGE WORDING CHANGED ON PREMIER ONLY. At 12 weeks even a one-syringe dose needs 12 syringes, which is 2 packs, so every 12-week sig carries a pack count where only 4.5 mg and 6 mg did at 8 weeks. "(Include two packs of insulin syringes)" would not fit, so Premier now reads "(Include two syringe packs)" on 8-week and 12-week alike - one wording across Premier. BELMAR IS DELIBERATELY UNTOUCHED: its 22 sigs place the phrase at the END by a recorded Belmar instruction, it has no 12-week programme and no character pressure. The glycine 12-week sigs also drop the "Maintenance - " prefix, which does not fit and says nothing a 12-week fill does not already say; the 8-week glycine sigs keep it. Worst sig is 137 of 140. PRICING: pricing.semaglutide.twelveWeek is BANDED by dose where 8-week is flat - low $399 FITSema12WKL, high $449 FITSema12WKH, and doseBands.max.twelveWeek $569 FITSema12wkMAX - plus tirzepatideTiers T1A/T2A/T3A twelveWeek at $699/$799/$949. Every figure is Nick’s, verified the same day against the live workbook and carried in korb-charges.js. TWO 8-WEEK RECORDS CORRECTED, both Premier, both from Don on 2026-09-28 after reading the rendered vial tables. premier_sema_glycine 1.8 mg 8-week quantity 5 to 6 and vials8 five vials to six: Premier ships six, it multiplies the 4-week pack rather than filling to need, and five was a prescription for something they do not send. It was the only dose in the file whose 8-week quantity was not exactly double its 4-week, which is what made the 12-week derivation look wrong when it was the 8-week that was. premier_tirz 13.5 mg vials8 from \u201c2 ml x 3\u201d to \u201c1 ml x 2 & 2 ml x 2\u201d - the same 6 ml, the 4-week pack doubled, no quantity change. Every Premier dose now reads 1x / 2x / 3x across the three programmes. THREE RENDERING DEFECTS, also Don, also from the rendered page: the 12-week price rows were labelled with one dose instead of the mg range and now carry it; Vials dispensed gained a 12-week column, on products that have a 12-week programme only; and Before you prescribe said Premier offers 4-week and 8-week, and now names the 12-week option and carries the start-within-5-days counselling. vials12 is on all 18 Premier doses and every one reconciles to its supply12 quantity in millilitres. No price or charge code changed. Don Stevenson, PA-C, 2026-09-28.',
      '2026-09-23 (v2.24): NEW DOSES. Premier semaglutide 4.5 mg (150 units) and 6 mg (200 units) weekly, 4-week and 8-week. Vial combinations are Kelby Wilson\'s, Premier PIC, by email 2026-09-22, and Don ruled that table the source of truth: 4.5 mg is 3.6 ml + 2.4 ml per four weeks, 6 mg is one 2 ml vial per dose. 4.5 mg does not divide into its vials, so the fourth dose of every four weeks is the leftover of both - recorded as acceptedLimitations PREMIER-SEMA-45-CROSS-VIAL, whose mitigation is the counselling a provider gives and whose requiresSigText keeps the 28-day line on the sig. The leftover step is NOT in the sig, matching every other cross-vial dose in this file. NEW PRICE BAND, Nick 2026-09-21: pricing.semaglutide.doseBands.max, 4-week $319 FITSema001MAX website and $249 FITSemaCP9MAX discounted, 8-week $449 FITSemaMNTMAX, reached from a dose through priceBand. No existing dose, sig, price or code changed. Same day, Don: the two 8-WEEK sigs open with "(Include two packs of insulin syringes)" - both doses are over 100 units, so two syringes a dose and 16 over 8 weeks, the same reasoning as Belmar tirzepatide in v2.23. Placed at the FRONT at Don\'s direction; 138 and 136 of 140 characters. Don Stevenson, PA-C, 2026-09-23.',
      '2026-09-20 (v2.23): SUPPLY CHANGE, NO DOSE OR ROUTING CHANGE. Belmar tirzepatide 12.5 mg and 15 mg now ask for TWO packs of insulin syringes on the 8-WEEK supply only. Belmar is 10 mg/mL, so those two doses are 1.25 mL and 1.5 mL - over a 1 mL syringe, so each dose is two injections. At two syringes a dose the 4-week supply needs 8 and fits one pack; the 8-week needs 16 and does not. They are the only doses over 100 units in ANY Belmar product, so semaglutide is unaffected, and Premier and FarmaKeio tirzepatide are 18 mg/mL whose top doses are 89 and 83 units - one syringe throughout. 10 mg is deliberately LEFT at one pack: it is exactly 100 units, one full syringe, and splitting it would make a patient give two shots and KORB buy a second pack. Don Stevenson, PA-C, 2026-09-20.',
      '2026-09-15 (v2.22): NO CLINICAL CONTENT CHANGE. Added rxSignoff, the prescribing sign-off register, plus rx-signoff.js which reports and computes it. Nothing on the 10 GLP-1 documents had ever been signed: the monograph records date from 2026-09-06 and correctly still read current, because the monograph had not changed - but the prescribing blocks corrected over 13-15 September were covered by no record at all. The monograph fingerprint in korb-glp1-data.js is untouched and stays separate: it covers clinical writing, this covers the Tebra fields and charge codes, and merging them would mean a hyphen fix in a sig expiring a contraindication sign-off. Records hold a fingerprint of the document as signed rather than a boolean, so a change after sign-off shows as STALE instead of being invisible.',
      '2026-09-14 (v2.19): SPELLING ONLY, NO CLINICAL OR DOSE CHANGE. "L-Carnatine" corrected to "L-Carnitine" in all 7 Belmar tirzepatide strings: one display `formulation` and six `drugFormulation`. v2.18 left these alone on the reasoning that drugFormulation is the Tebra field a pharmacy matches against, and this repo keeps Greenwich formulation strings byte-identical for exactly that reason. Don confirmed 2026-09-14 that the exact-match constraint is GREENWICH ONLY - Greenwich matches on the compounded name and will flag a difference; Belmar does not. So the caution was right to raise and wrong to keep. No dose, quantity, unit, days supply or instruction changed, and no Greenwich string was touched.',
      '2026-09-14 (v2.18): NO CLINICAL CHANGE TO ANY DOSE. Two facts that lived only inside KORB_GLP1_Dose_Guide.html were moved here so that page can be derived rather than typed, which is open item 5. Added `additive` to the seven compounded injectables - the vitamin or amino acid each product carries, which the guide had been typing in its own table. Added per-dose `conc` to the five belmar_sema doses, because Belmar supplies semaglutide at two concentrations by dose band and this file held only the sentence "two concentrations by dose band" while the guide held the actual numbers. Every mg, unit count and 4- and 8-week vial string is byte-identical to v2.17: verified by rendering all 48 medication/pharmacy/dose combinations of the Dose Guide before and after, 48 of 48 identical apart from the concentration line, which now reads from `formulation` here instead of a separate typed string. NOT CHANGED, deliberately: "L-Carnatine" appears 7 times, once as display `formulation` and six times as `drugFormulation`. The latter is the Tebra field Belmar matches against, and this repo already keeps Greenwich formulation strings byte-identical for that reason, so correcting the spelling needs Belmar to confirm first. Raised with Don 2026-09-14 and ANSWERED in v2.19: Belmar does not require an exact match, that constraint is Greenwich only.',
      '2026-09-13 (v2.17): WORDING ONLY, NO ROUTING OR DOSING CHANGE. pharmacySelection.overrideReasons described L-carnitine as an "added vitamin". L-carnitine is an amino acid derivative, not a vitamin. Changed to "added agent" in the reason string and in the explanatory comment above it. Flagged because the GLP-1 Pharmacy Routing tool renders that string verbatim to providers, so the error was on screen rather than buried in the file. Nothing else in this file was touched: pharmacy routing, state lists, sigs, doses and pricing are byte-identical to v2.16.',
      '2026-09-11 (v2.16): GREENWICH GLP-1 RETIRED, EVERY STATE. Greenwich told KORB ' +
      'it can no longer ship to California. California was the trigger, but the ' +
      'decision Don made is wider than California: rather than carve one state out of ' +
      'a pharmacy that was already continuation-only, the whole Greenwich GLP-1 line ' +
      'is retired. greenwich_tirz is status "retired" and is no longer a prescribable ' +
      'option anywhere, for a new start or an established patient. All tirzepatide ' +
      'moves to Belmar, California first. The pharmacy record stays in the file and ' +
      'the product record stays with its sigs and charge codes, because an order ' +
      'placed before today still has to be readable - neither is a live route. ' +
      'Greenwich is removed from the three 8-week standard charge-code pharmacy lists ' +
      'for the same reason: the codes are unchanged, Greenwich simply cannot be on a ' +
      'new order. SEPARATELY, and do not collapse the two: Greenwich also stopped ' +
      'shipping to AR, CA, IN, NH and WA outright. That is a peptide and Functional ' +
      'Health & Longevity question, not a GLP-1 one, and it closes FH&L in all five ' +
      'states because Premier cannot ship to any of them either. The FH&L state lists ' +
      'live in korb-dosing-data.js and were updated in the same pass. Source: Don ' +
      'Stevenson, 2026-09-11.',

      '2026-09-06 (v2.15): BRAND TYPEFACE. The KORB guidelines specify Montserrat ' +
      'ExtraBold for headlines and Montserrat Regular for body copy. The documents ' +
      'were set in Archivo and Source Serif and the provider tool in Arial, so none ' +
      'of them was on brand. All three are now Montserrat throughout. Four weights ' +
      'are EMBEDDED in provider-doc-render.js as subsetted woff2 data URIs rather ' +
      'than pulled from Google Fonts: a document opened from an intranet behind a ' +
      'proxy that blocks external CDNs still renders in the brand face, the PDF ' +
      'build does not depend on Montserrat being installed on whichever machine ' +
      'runs it, and an offline copy keeps its typography. Subsetted to Latin plus ' +
      'the punctuation these documents actually use - 68 KB for all four weights ' +
      'against 350 KB for the full families. The literal Tebra values lost their ' +
      'monospace face, since that face is not in the guidelines; the copy-this- ' +
      'exactly signal is now a tinted panel and open letter-spacing instead. The ' +
      'provider tool also moves off the near-miss shades #1E2D5B and #00B4C8 onto ' +
      'brand navy #21275B and teal #00B2C3. GUARD ADDED, proved by renaming the ' +
      'family and watching the build fail: the builder inspects every PDF it ' +
      'produces and refuses to report success if any non-Montserrat face is ' +
      'embedded. A dropped @font-face falls back to Helvetica silently and the page ' +
      'still looks plausible, which is exactly the kind of defect that ships. ' +
      'Presentation only - no data changed, and the three sign-off records stay ' +
      'current, verified rather than assumed.',

      '2026-09-06 (v2.14): SIGNED OFF. Don Stevenson, PA-C, Director of Clinical ' +
      'Operations and Lead Provider, reviewed all three monographs against v2.13 and ' +
      'approved them with no changes and no exceptions. Records written to ' +
      'monographSignoff.records, each pinning the fingerprint that monograph had ' +
      'when he read it. All eleven provider documents lose the red "Not cleared for ' +
      'distribution" gate and instead carry a line naming him as reviewer, the date ' +
      'and the fingerprint. Orforglipron is signed flat rather than with an ' +
      'exception, at his direction; its own verify-against-prescribing-information ' +
      'flag still renders on the Foundayo document independently of the sign-off, ' +
      'so the newest agent keeps its caveat either way. WHAT THIS DOES NOT DO: the ' +
      'sign-off covers the text as it stood. Editing any monograph turns its record ' +
      'STALE, restores the gate on that molecule\'s documents and fails the build ' +
      'until it is re-reviewed. That is the point of the fingerprint and it is ' +
      'verified by regression, not asserted.',

      '2026-09-06 (v2.13): COST IS OUT OF THIS FILE, IN WORDS AS WELL AS FIGURES, ' +
      'AND THE FINANCE ITEMS ARE GONE. Don, 2026-09-06: this is a clinical project ' +
      'and cost was only ever working data for sizing vials. That work is finished. ' +
      'Removed BELMAR-VIAL-RATE-QUOTES (a procurement task, every word about what ' +
      'KORB pays) and BELMAR-8WK-CODE-RETIRE (a Finance confirmation; the ' +
      'retirement decision itself stays recorded in this changelog and in the ' +
      'pharmacy record). BELMAR-DAY28-USABLE stops being an open question and ' +
      'becomes a stated assumption, BELMAR-DAY28-DOSE-CEILING: four doses per vial, ' +
      'never five, as the conservative reading of a 28-day in-use limit on a vial a ' +
      'patient draws from at home. needsConfirmation is now EMPTY. THE PART THAT ' +
      'MATTERED MORE THAN THE DELETIONS: v2.5 removed the cost FIGURES but left the ' +
      'cost REASONING - text still said one vial option cost materially more and ' +
      'that a Belmar confirmation would make several rows cheaper. That is ' +
      'acquisition cost stated in words rather than numbers, and on a public file ' +
      'it is the same disclosure. Rewritten in the accepted limitation, the Belmar ' +
      'routing note and the vial constraints. GUARD REWRITTEN AND WIDENED: it ' +
      'checked currency symbols in two lists; it now walks the WHOLE file except ' +
      'the patient-pricing block and costPolicy, and fails on cost LANGUAGE as well ' +
      '- acquisition cost, rate card, what KORB pays, negotiated rate, rows getting ' +
      'cheaper. Both leaks found today were outside the two lists the old guard ' +
      'looked at. Verified by regression on four separate injections. SIG: the ' +
      '8-week and 12-week brand injectable records drop "for 4 weeks" - on a ' +
      'prescription carrying refills that reads as an instruction to stop. Fill ' +
      'length is carried by quantity, refill and days supply. The 4-week records ' +
      'keep it, because there the sig and the fill say the same thing.',

      '2026-09-06 (v2.12): PERI-PROCEDURAL HOLD IS NOW A NUMBER, AND THE BRAND ' +
      'PROGRAMS ARE REBUILT. Don, 2026-09-06. All three monographs previously told ' +
      'a provider to hold GLP-1 therapy before an elective procedure and did not ' +
      'say for how long, which in practice meant each provider picked their own ' +
      'answer. They now state: hold 7 days (one week) before an elective procedure ' +
      'requiring sedation, or longer if the anaesthesia team or the surgeon\'s ' +
      'office requires it - their instruction takes precedence. BRAND SUPPLY: brand ' +
      'pharmacies will not ship more than 4 weeks of an INJECTABLE per shipment, so ' +
      'Zepbound and the Wegovy pen now offer 4-week (refill 0), 8-week (refill 1) ' +
      'and 12-week (refill 2) - the same fill repeated, days supply 28 throughout ' +
      'because days supply describes the fill. Orals are not subject to that ' +
      'ceiling and dispense as one fill, so oral Wegovy and Foundayo now offer 30, ' +
      '60 and 90 day supplies, quantity equal to days, no refills. Every new record ' +
      'was CLONED from its 4-week or 30-day sibling rather than retyped, so it ' +
      'cannot disagree on drug string, sig or quantity. RENDERER FIX FOUND WHILE ' +
      'DOING THIS: sectionRx read supply keys from a hardcoded array, so every ' +
      'rx12 and rx90 record would have silently not rendered - the documents would ' +
      'have looked complete while missing a program providers had been told to use. ' +
      'It now reads the keys from the product\'s own dispensing list and surfaces ' +
      'any record the list does not declare. THREE GUARDS ADDED, each proved by ' +
      'deliberate breakage: a program declared with no matching dose records, a ' +
      'dose record no program declares, a dose record whose quantity/refill/days ' +
      'disagree with its program, and a label whose week count does not equal ' +
      '(refill + 1) x days. All four are the copy-a-sibling-and-forget-a-field ' +
      'mistake this change was one slip away from making.',

      '2026-09-06 (v2.11): CLINICAL SIGN-OFF IS NOW A MECHANISM, NOT A TO-DO. ' +
      'MONOGRAPH-CLINICAL-SIGNOFF is removed from needsConfirmation and replaced ' +
      'by monographSignoff plus signoffStatus(), a state computed per molecule at ' +
      'render time. Each record pins a fingerprint of the monograph AS SIGNED ' +
      '(monographFingerprint: FNV-1a over a canonical sorted serialisation, ' +
      'covering every field except the molecule name). Three states: unsigned ' +
      'renders the red gate, current renders an attribution line at the foot of ' +
      'the clinical section, and stale - meaning the monograph was edited after ' +
      'signing - renders the gate again AND fails selfCheck. The reason for the ' +
      'fingerprint is the whole point: a sign-off recorded as a date and a name ' +
      'would sit on top of text the signer never saw the moment anyone edited a ' +
      'contraindication, putting a clinician\'s name over content they did not ' +
      'approve. Verified end to end by signing tirzepatide, confirming the gate ' +
      'cleared, then appending one caution and confirming the gate returned and ' +
      'the build refused. BRAND-DOC-OUTDATED CLOSED: three brand documents now ' +
      'generate from this file, and both defects it named were checked and are ' +
      'absent - Foundayo present, Zepbound/Wegovy quantities not swapped. ' +
      'Remaining open items are all external: two need Belmar in writing, one ' +
      'needs Finance.',

      '2026-09-06 (v2.10): THE TWO OPEN INDICATION QUESTIONS ARE CLOSED. Don ' +
      'confirmed KORB treats adults 18 and older only, so the sixth semaglutide ' +
      'indication held in v2.9 is now permanently absent rather than pending, and ' +
      'SEMA-ADOLESCENT-INDICATION is removed from needsConfirmation. The rule is ' +
      'stated POSITIVELY as clinical.candidateCriteria.age - "adults 18 and older, ' +
      'KORB does not treat patients under 18" - which renders on all eleven ' +
      'documents. An omission is not a policy: semaglutide is approved from age 12, ' +
      'so a provider reading an approval list with no age line has nothing telling ' +
      'them KORB is narrower. Orforglipron indications supplied by Don and stored, ' +
      'with a korbScope note, closing the Foundayo gap where the document rendered ' +
      'with no Indications section at all. GUARDS ADDED, both regression-tested by ' +
      'deliberate breakage: selfCheck now fails if any of the three molecules loses ' +
      'its indications, its korbScope or its indicationsSource, and fails if the age ' +
      'rule is dropped. A missing indications section and a wrong one are the same ' +
      'defect - the provider is not reading this drug\'s indications.',

      '2026-09-05 (v2.9): INDICATIONS ARE NOW PER MOLECULE, WITH A SCOPE NOTE. Don ' +
      'supplied semaglutide\'s. Both monographs now carry their own indications plus a ' +
      'korbScope note stating that KORB treats weight loss ONLY and every other ' +
      'indication stays with the patient\'s PCP or specialist - KORB does not manage ' +
      'type 2 diabetes, cardiovascular risk, chronic kidney disease, MASH or sleep ' +
      'apnea and does not order or monitor labs for them. The renderer places that ' +
      'note immediately beneath the indication list inside the same section, because ' +
      'separated the list reads to a provider as a menu of things KORB does. ' +
      'clinical.candidateCriteria.fdaApproved is RETIRED - that shared list was ' +
      'semaglutide\'s and every drug inherited it, which is how the Belmar tirzepatide ' +
      'document came to carry semaglutide indications. Marked fdaApprovedRetired and ' +
      'skipped by the renderer. FIXED A REGRESSION OF MY OWN: skipping that shared ' +
      'list in v2.8 left the five semaglutide documents and Foundayo with no ' +
      'Indications section at all - a wrong list traded for a missing one. Semaglutide ' +
      'is now correct; orforglipron still has none and needs Don. HELD, NOT GUESSED: ' +
      'the sixth semaglutide indication Don listed reads "adolescents >= 18 years", ' +
      'which is internally inconsistent - adolescent means 12 to 17 and 18-plus is an ' +
      'adult already covered by the first indication. The approved adolescent ' +
      'threshold is 12. It is deliberately absent rather than corrected, because a ' +
      'provider document listing an adolescent indication reads as authorising ' +
      'treatment of a minor, and the prior question is whether KORB treats under-18s ' +
      'at all. See SEMA-ADOLESCENT-INDICATION. ALSO FIXED: sectionGate rendered every ' +
      'high-severity open item on every document, so the moment a semaglutide-specific ' +
      'item existed it appeared on the tirzepatide and orforglipron documents - the ' +
      'same cross-molecule leak this rebuild exists to fix, reproduced inside the gate ' +
      'meant to warn about it. Items carrying appliesTo now render only on matching ' +
      'documents; items without it still render everywhere. Verified: the adolescent ' +
      'item appears on the three semaglutide documents and none of the others.',

      '2026-09-05 (v2.8): BELMAR TRIMMED TO MATCH THE OTHER PHARMACIES. Belmar was ' +
      'carrying ten pharmacy notes where Premier and FarmaKeio carry four, plus a ' +
      'rendered vial-plan panel no other pharmacy had. None of the extra weight was ' +
      'clinical - it was accumulated working notes. Don asked for it cleaned up and ' +
      'made consistent, and this is that pass. REMOVED FROM THE SIGS: the ' +
      '"Compound date must be within 41 days of ship date" clause, off all 11 8-week ' +
      'pharmacy-instruction fields. The BUD is the pharmacy\'s to manage and stating ' +
      'it on the order added nothing a prescriber acts on; the figures stay in ' +
      'vialConstraints.bud as reference, marked deliberately not stated. Pharmacy ' +
      'notes drop from 158 characters back to 114. NOTES REMOVED, five of ten: the ' +
      'stale QUANTITY NOT YET CONFIRMED warning, which the v2.2 vial plans closed ' +
      'and which had been contradicting the file ever since; the L-carnitine line, ' +
      'which is tirzepatide-specific and was surfacing on the semaglutide view ' +
      'because pharmacy notes are shared across both drugs; and three notes stating ' +
      'things a provider already knows - that Belmar doses in mg, that the sig ' +
      'describes the fill, and that 1.0 mg draws a full 100-unit syringe. The ' +
      'historical Greenwich note was tightened to its one operational sentence. Five ' +
      'notes remain, all of them things a provider cannot infer: routing, the single ' +
      'fill, the standard charge code, the two concentrations by dose band, and the ' +
      'syringes-go-in-the-directions rule, which is the one that actually bites. ' +
      'PANEL REMOVED from the provider tool: the vial-plan block that rendered ' +
      'doses-per-vial, leftover volume and the compound-to-ship window. The data ' +
      'stays in the file and selfCheck still enforces it - it is simply no longer ' +
      'rendered. NOTE FOR THE RECORD: this also removed the cross-vial draw line for ' +
      'tirzepatide 7.5, 12.5 and 15 mg, which told a provider that some doses finish ' +
      'one vial and draw the remainder from the next. That was the one item in the ' +
      'panel a provider could not work out unaided, and it does not fit the ' +
      '140-character sig. Flagged to Don rather than silently kept.',

      '2026-09-05 (v2.7): DISCARD INSTRUCTION MADE PROGRAM-WIDE, PLUS TIRZEPATIDE ' +
      'INDICATIONS. Three answers from Don landed together. (1) The vial-discard ' +
      'instruction now reads "Discard after 4 doses or 28 days." and sits on all 88 ' +
      'compounded injectable sigs across Premier, Premier glycine, Belmar, FarmaKeio ' +
      'and Greenwich, both programs - not just the three oversize semaglutide doses ' +
      'it was added to on the first pass. Don asked for consistency, and the wording ' +
      'is harmless where a vial empties before four doses and protective where it ' +
      'does not. It was sized to the cap before being written: at 139 of 140 ' +
      'characters on the longest record, belmar_sema 0.25 mg 4-week, it fits with one ' +
      'character spare, and "Discard vial after 4 doses or 28 days" does not fit at ' +
      'all. Oral products are excluded - there is no vial to discard. 66 sigs also ' +
      'gained a full stop where the base sentence previously ran straight into the ' +
      'new one. The accepted-limitation requiresSigText was updated to match, so the ' +
      'guard tracks the new wording rather than the old. (2) Tirzepatide indications ' +
      'are now stored on its monograph, supplied by Don. This surfaced because the ' +
      'Belmar tirzepatide source document carried SEMAGLUTIDE\'s indication list - a ' +
      'provider reading the tirzepatide document was reading the wrong drug. Storing ' +
      'them per molecule means no generated document can inherit the wrong set. ' +
      '(3) The two-code oral semaglutide arrangement was confirmed CORRECT, not a ' +
      'defect. Belmar makes one tablet strength at twice the concentration, so a ' +
      '0.5 mg patient takes half a tablet and needs 45 for 90 days; Premier and ' +
      'FarmaKeio stock a dot per strength and dispense 90 either way. The 90 and 180 ' +
      'in the code names are price tiers, not tablet counts. Reasoning is now written ' +
      'into the pricing block with an explicit do-not-fix note, because it reads as ' +
      'an inconsistency to anyone auditing it and the quantities are right.',

      '2026-09-05 (v2.6): ONE ACCESSOR FOR BILLING. Confirmed with Don that program ' +
      'pricing and charge codes stay in the provider documents; only KORB cost prices ' +
      'come out. This entry is the consistency pass on top of that. There were SIX ' +
      'different shapes for "the charge code": tirzepatideTiers.<tier>.fourWeek.code, ' +
      'tirzepatideTiers.<tier>.eightWeek.codes.standard.code, ' +
      'semaglutide.fourWeek.bands[].code (absent on two of the three bands), ' +
      'semaglutide.eightWeek.codes.standard.code, oral reached through the dose\'s ' +
      'chargeCode, and brandName.billingCode. Every consumer had to branch on product ' +
      'type to find one, and each could get it wrong differently - which is exactly ' +
      'how the retired Belmar code stayed live in the 8-week table after it was ' +
      'retired. NEW: billingPrograms(productKey) lists the program lengths a product ' +
      'offers, and billingFor(productKey, program, dose) returns the SAME object for ' +
      'all 16 products and all 28 product-program combinations: { productKey, ' +
      'program, programLabel, options[], note }. options is always an array, because ' +
      'semaglutide 4-week genuinely has three price bands; one code is simply one ' +
      'option rather than a special case. A null code paired with a codeNote is a ' +
      'real answer meaning Operations supplies it, and is distinguishable from a ' +
      'missing one. GUARD ADDED and verified by regression: every product must ' +
      'resolve billing for every program it offers, every option must carry a code or ' +
      'a note naming who supplies one, and every option must carry a price or a note ' +
      'explaining why not - a blank where a charge code belongs reads as "none ' +
      'needed" rather than "ask Operations". The provider tool now renders pricing ' +
      'from this accessor and its three-way branch is gone.',

      '2026-09-05 (v2.5): PHARMACY ACQUISITION COST REMOVED FROM THIS FILE. While ' +
      'working out the Belmar vial plans, per-vial acquisition figures were written ' +
      'into two needsConfirmation entries - BELMAR-SEMA-VIAL-OVERSIZE and ' +
      'BELMAR-VIAL-RATE-QUOTES. That is what KORB pays Belmar, not what a patient ' +
      'pays, and no provider needs it. This repository is public and the file is ' +
      'served from GitHub Pages without authentication, so those figures were ' +
      'world-readable. Both entries are rewritten to describe the cost difference in ' +
      'words and point at Operations. Nothing else used them: the vial plans stand on ' +
      'volume and the 28-day puncture limit alone, which is why removing the figures ' +
      'changes no quantity, no vial count and no prescribing field. NEW costPolicy ' +
      'block states the line explicitly - program pricing and charge codes may be ' +
      'stored because a provider needs them and the patient is quoted them anyway; ' +
      'acquisition cost, pharmacy rate cards, negotiated tiers, partner-funded rates ' +
      'and the legacy cohort rate must not be. This was not a new rule; the ' +
      'grandfathered block already applied it and gave the reason, and it was simply ' +
      'broken. GUARD ADDED and verified by regression: selfCheck fails on any ' +
      'currency figure appearing anywhere in needsConfirmation or ' +
      'acceptedLimitations, which is where working notes get pasted. The pricing ' +
      'block is deliberately exempt.',

      '2026-09-05 (v2.4): BILLING SHAPE VERIFIED AND NOW ENFORCED. Audited every ' +
      'injectable compounded dose against its charge code, both programs. Result: ' +
      'all 20 semaglutide doses across Premier, Premier glycine, Belmar and FarmaKeio ' +
      'resolve to the single 8-week code FITSemaMNT at $349, and all 24 tirzepatide ' +
      'doses across Premier, Belmar, FarmaKeio and Greenwich resolve to their tier ' +
      'code - FITTirzMT1 $599, FITTirzMT2 $649, FITTirzMT3 $799. Pharmacy no longer ' +
      'affects code selection anywhere on the program; that ended when the ' +
      'Belmar-specific codes were retired in v2.0. All eight injectable products ' +
      'carry both supply4 and supply8 on every dose. No defects found - this entry ' +
      'records the check, and the guards that keep it true. THREE GUARDS ADDED, each ' +
      'verified by deliberate regression: every pharmacy dispensing a drug must be ' +
      'listed on that drug\'s 8-week code, since that list stopped being a selection ' +
      'mechanism and became a roster that can silently go stale when a pharmacy is ' +
      'added; every injectable compounded dose must offer both program lengths; and ' +
      'every tirzepatide dose must carry a priceTier, because without one no charge ' +
      'code resolves for either program. NOT IN SCOPE, by design rather than ' +
      'omission: compounded orals are 90-day only and brand products use their own ' +
      'record shape, so neither has a 4-week/8-week pair to check.',

      '2026-09-05 (v2.3): SEMAGLUTIDE VIAL OVERSIZE ACCEPTED AND SHIPPED. Don decided ' +
      '2026-09-05 to ship 1.0, 1.7 and 2.4 mg on the existing 5 ml vials. Belmar ' +
      'stocks 1 ml and 5 ml at 1 mg/ml and 5 ml at 2.5 mg/ml, no new sizes will be ' +
      'requested, and none of those divides into four doses for these three weekly ' +
      'volumes - so this is the best configuration that exists, not a compromise ' +
      'waiting on something better. The BELMAR-SEMA-VIAL-OVERSIZE item therefore ' +
      'moves out of needsConfirmation into a new acceptedLimitations array. That ' +
      'array exists so a decided problem stays visible: an open item is waiting on an ' +
      'answer, an accepted limitation already has one and the answer was to ship. The ' +
      'risk did not disappear when the decision was made and the file should not read ' +
      'as though it did. MITIGATION, and it is now the only thing holding these rows ' +
      'inside the puncture limit: all six affected records (three doses across both ' +
      'programs) carry "Discard each vial after 4 doses." appended to the sig, at ' +
      '135-137 characters against the 140 cap. selfCheck enforces it - the accepted ' +
      'limitation declares requiresSigText and any flagged record missing that exact ' +
      'string is a problem, so the instruction cannot be lost to a reword or a ' +
      'regeneration. selfCheck now also resolves a record flag against either array. ' +
      'RESIDUAL RISK, recorded rather than solved: counseling does not fully work here ' +
      'because the premise of the original concern is that patients do not discard a ' +
      'vial with drug in it. Expect extra doses at these three tiers and expect the ' +
      'short-supply complaint on stepping up from 1.7 mg, where the spare is 6.7 ' +
      'doses. opsNote records that such a report is expected behaviour, not a ' +
      'dispensing error. Revisit only if Belmar changes stocked sizes or confirms a ' +
      'day-28 dose is usable.',

      '2026-09-05 (v2.2): BELMAR 8-WEEK VIAL PLANS LANDED. Closes the quantity item ' +
      'that had blocked the v2.0 change. All 11 supply8 records now carry a verified ' +
      'dispensed quantity, vial breakdown and vialPlan block. Every figure was ' +
      're-derived from dose, concentration and the 28-day puncture limit rather than ' +
      'transcribed, and the cross-vial timelines for tirzepatide 7.5, 12.5 and 15 mg ' +
      'were simulated dose by dose - no vial is in use beyond 21 days on any ' +
      'tirzepatide row. Tirzepatide is zero-leftover at every dose because 10 mg/ml ' +
      'divides evenly into the stocked vial sizes. Semaglutide 0.25 and 0.5 mg are ' +
      'also zero-leftover. NEW DATA: pharmacies.belmar.vialConstraints stores the ' +
      '28-day in-use limit, the 4-dose ceiling, the sizing principle, and the 90-day ' +
      'BUD measured from COMPOUND date with its 41-day compound-to-ship window, which ' +
      'is now stated in the 8-week Pharmacy Instructions (158 chars, cap 170). The ' +
      '41-day figure is 8-week only - a 4-week fill\'s last dose is day 21, so its ' +
      'window is 69 days, and the 4-week records were deliberately left unchanged. ' +
      'vialPlan blocks were added to the 4-week records too, so both programs are ' +
      'checkable. NEW GUARDS in selfCheck, each verified by deliberate regression: ' +
      'vialPlan.totalMl must equal the dispensed quantity; withinPunctureLimit must ' +
      'agree with dosesPerVial against the pharmacy limit; any record exceeding the ' +
      'limit must carry a needsConfirmation flag; and both Tebra character caps are ' +
      'now enforced rather than merely documented. STILL OPEN AND BLOCKING FOR THREE ' +
      'ROWS: semaglutide 1.0, 1.7 and 2.4 mg ship 5 ml vials yielding 5.00, 7.35 and ' +
      '5.21 doses against a limit of 4, so the first vial stays in use to day 28, 49 ' +
      'and 35 under ordinary use. That is a sterility and potency exposure rather than ' +
      'a cost question. It is NOT introduced by this change - the same three doses ' +
      'already breach the limit on the live 4-week program. See ' +
      'BELMAR-SEMA-VIAL-OVERSIZE. Two further items opened: BELMAR-VIAL-RATE-QUOTES ' +
      'for the vial counts Belmar\'s tiers do not price, and BELMAR-DAY28-USABLE, ' +
      'since every plan here assumes a day-28 dose is not permitted.',

      '2026-09-05 (v2.1): PREPARATION IS NOW A PROPERTY OF THE PRODUCT, NOT THE ' +
      'MOLECULE. Fixes a live defect with patient-facing and medico-legal ' +
      'consequences. The compounded-preparation disclosure was stored as ' +
      'monographs.<drug>.compoundedNote, so it was keyed to the molecule. Zepbound ' +
      'is tirzepatide and the Wegovy pen and tablet are semaglutide, so all three ' +
      'brand products inherited "KORB dispenses a COMPOUNDED preparation" even ' +
      'though they are FDA-approved brand products fulfilled by LillyDirect and ' +
      'NovoCare. The generated provider documents printed it as a callout, put it ' +
      'in the counseling script the provider reads aloud, and put it in the chart ' +
      'attestation - so a provider was instructed to tell a Zepbound patient they ' +
      'were receiving a compounded product and to sign that into the record. It was ' +
      'false. Foundayo escaped only because orforglipron has exactly one product and ' +
      'someone wrote a brand-shaped note into its monograph; it still rendered under ' +
      'a "Compounded preparation" heading because the heading came from elsewhere. ' +
      'WHAT CHANGED: a new top-level `preparation` block holds the compounded and ' +
      'brand variants, each carrying heading, note, counselingLine and ' +
      'attestationClause together so a renderer cannot mix them; every one of the 16 ' +
      'products declares `compounded: true|false` (12 true, 4 false); ' +
      'preparationFor(productKey) is the only supported accessor and returns null ' +
      'rather than defaulting when the flag is absent; the three ' +
      'monographs.<drug>.compoundedNote entries are REMOVED, not deprecated, so no ' +
      'consumer can keep reading them. GUARDS ADDED to selfCheck, each verified by ' +
      'deliberate regression: every product must declare the flag; brandName true ' +
      'must mean compounded false and vice versa, so the two can never disagree; and ' +
      'no monograph may carry compoundedNote again. That last one is what makes the ' +
      'original mistake structurally impossible rather than merely corrected. ' +
      'BREAKING for consumers: monographs.<drug>.compoundedNote is gone - call ' +
      'preparationFor(productKey) and take the heading and body from the same block. ' +
      'DOCUMENTS AFFECTED: the Zepbound and both Wegovy references are wrong until ' +
      'rebuilt; the Foundayo reference has the right body under the wrong heading. ' +
      'The provider tool reads no monograph content and is unaffected.',

      '2026-09-05 (v2.0): BELMAR 8-WEEK IS NOW A SINGLE FILL. Belmar ships the full ' +
      'eight-week supply at one time for both semaglutide and tirzepatide. The split ' +
      'fill - a 4-week fill plus one manually placed Operations refill - is retired. ' +
      'This was the last remaining pharmacy-specific fill structure on the GLP-1 ' +
      'program; no pharmacy splits a fill now. Changed together so nothing can ' +
      'disagree: every belmar_sema and belmar_tirz supply8 record moves to refill 0 ' +
      'and days 56 (11 records), the 8-week sigs move from "AS DIRECTED FOR 4 WEEKS" ' +
      'to "AS DIRECTED FOR 8 WEEKS", vials8 loses its "(each fill)" qualifier, ' +
      'daysConvention drops belmar from injectableWithRefill, opsView.include is ' +
      'rewritten, and pharmacies.belmar.splitFill is replaced by fillStructure plus ' +
      'splitFillRetired. CHARGE CODES RETIRED: the Belmar-specific 8-week codes ' +
      'FITSemaMBL, FITTirzMTB1, FITTirzMTB2 and FITTirzMTB3 existed only to flag an ' +
      'order for Ops to place the second fill, so they are retired and Belmar bills ' +
      'the standard code. Retirement decided by Don 2026-09-05; Finance confirmation ' +
      'is open under BELMAR-8WK-CODE-RETIRE. BREAKING for consumers: codes.belmar no ' +
      'longer exists, read codes.standard for every pharmacy; codes.retired is ' +
      'historical and must never be rendered as a current code. TRANSITION: patients ' +
      'already dispensed under the split fill finish that cycle on the old structure ' +
      'and convert at their next 8-week order - Ops still owes those second fills. ' +
      'See pharmacies.belmar.transition, which Operations closes when the backlog ' +
      'clears. NOT DONE IN THIS CHANGE, AND BLOCKING: the dispensed quantity. Every ' +
      'supply8 quantity and vials8 value still holds the old per-fill figure, which ' +
      'was right for a four-week fill and is almost certainly short for eight. Every ' +
      'other pharmacy doubles its vial count between supply4 and supply8, so double ' +
      'is the expected shape, but this file does not derive a quantity it cannot ' +
      'verify against the pharmacy. See needsConfirmation BELMAR-8WK-QTY. Do not ' +
      'prescribe from the Belmar 8-week quantity fields until that is closed.',

      '2026-08-12 (v1.4): Premier Pharmacy becomes the preferred and default pharmacy ' +
      'for AZ, MO, IL, FL, NJ, MD, OH and NY on the GLP-1 program. AZ and FL were ' +
      'already Premier; the six that moved are MO, IL, NJ, MD, OH and NY, all of which ' +
      'previously fell through to FarmaKeio on the catch-all rule. Verified before the ' +
      'change that Premier ships to all six and hard-excludes none of them. Three fields ' +
      'updated together so the tool and the documents cannot disagree: states.routing, ' +
      'premier.preferredStates, and farmakeio.preferredStates. Established patients are ' +
      'not moved - routing sets the default for a NEW start, and the provider can still ' +
      'override. Functional Health already routed all eight to Premier and is unaffected.',

      '2026-08-12 (v1.3): Belmar 8-week tirzepatide charge codes issued by Finance ' +
      'and stored: FITTirzMTB1 (T1), FITTirzMTB2 (T2), FITTirzMTB3 (T3). This closes ' +
      'open item BELMAR-TIRZ-8WK-CODE, which has been removed. The placeholder held ' +
      'one code, but Belmar dispenses tirzepatide across all three tiers, so the ' +
      'shape changed: each tier eightWeek now carries codes.standard and codes.belmar, ' +
      'identical to how semaglutide already worked. FIXES A LIVE DEFECT - the 8-week ' +
      'table rendered tier.eightWeek.code for every pharmacy, so Belmar patients were ' +
      'shown the standard code, which does not trigger Ops to place the second fill. ' +
      'Price is unchanged and deliberately not duplicated per pharmacy: Belmar 8-week ' +
      'is the same tier price as everywhere else, only the code differs. Confirmed by ' +
      'Don 2026-08-12. BREAKING for consumers: tier.eightWeek.code no longer exists, ' +
      'select by pharmacy. The provider tool and both PDF builders were updated in the ' +
      'same change.',

      '2026-08-06 (v1.0): Initial consolidation. Eight pharmacy documents plus ' +
      'the brand-name document merged into one structure. Boilerplate that was ' +
      'identical across all eight (indications, candidate criteria, ' +
      'contraindications, side effects) collapsed into KORB_GLP1.clinical and ' +
      'is now stated once.',

      '2026-08-06: Premier glycine semaglutide BUD extended to 90 days. The ' +
      '8-week program moves from a 1-month supply with 1 refill to the full ' +
      '8-week supply shipped in a single fill. Rx records updated: Refill 0, ' +
      'Days 56, two vials per fill. Vial quantities are derived (2x the 4-week ' +
      'quantity) and need pharmacy confirmation — see needsConfirmation.',

      '2026-08-06: California routing resolved. Belmar now carries tirzepatide in ' +
      'addition to semaglutide and is the single California pharmacy for both drugs. ' +
      'Greenwich moves to legacy-continuity status: no new starts, existing ' +
      'tirzepatide patients stay only if they choose to. The earlier ' +
      'CA-PHARMACY-CONFLICT item is closed.',

      '2026-08-06: Semaglutide pricing captured. 4-week standard $269, 4-week ' +
      'corporate $199, 8-week $349. A closed legacy cohort exists at a different ' +
      '8-week rate; details held by Operations and deliberately not stored here.',

      '2026-08-06: Indiana routed to Premier provisionally. FarmaKeio ships ' +
      'everywhere except California and Indiana, which leaves Premier as the only ' +
      'option for an Indiana patient. Premier does not list IN in its documented ' +
      'ship-to. Marked unconfirmed pending verification with Premier.',

      '2026-08-11 (OPS VIEW SPEC): Operations confirmed they work from the same ' +
      'documents as providers but need less depth. Dose, quantity and vials stay in ' +
      'the Ops view because Ops handles patient questions, short-dose complaints and ' +
      'pharmacy follow-up, and cannot resolve those without knowing what should have ' +
      'shipped. Spec recorded in opsView. To be built as a third visibility value and ' +
      'a toggle, not a separate document set.',

      '2026-08-10 (MONOGRAPHS): Deep clinical reference added for semaglutide, ' +
      'tirzepatide and orforglipron \u2014 definition, mechanism, evidence, absolute ' +
      'contraindications separated from cautions, medication interactions, monitoring, ' +
      'counseling script, chart attestation and ICD-10 documentation codes. Also a ' +
      'program-wide escalation block. NEWLY AUTHORED CLINICAL CONTENT \u2014 requires ' +
      'Clinical Director sign-off before distribution. Note the framing differs from the ' +
      'peptide program: these molecules ARE FDA-approved with large RCT evidence; what is ' +
      'off-label is the compounded preparation, not the molecule.',

      '2026-08-10 (ADDRESSES): Dispensing addresses added for all four compounding ' +
      'pharmacies. Belmar carries a warning \u2014 they have several US locations and KORB ' +
      'must use the ARIZONA one; selecting another Belmar location in Tebra sends the ' +
      'prescription to the wrong pharmacy.',

      '2026-08-09 (PUBLIC-SAFE): Legacy cohort rate and the client organisations ' +
      'behind it removed from this file ahead of publishing to GitHub Pages, which ' +
      'serves without authentication. The fact that a closed cohort exists is retained ' +
      'so an unexpected legacy charge is not mistaken for an error; the figure and the ' +
      'organisation names are held by Operations. Do not add them back to this file.',

      '2026-08-09 (FINAL AUDIT): Days supply convention settled and recorded \u2014 the ' +
      'field describes the fill, not the program. Injectable single fills are 28 or 56; ' +
      'fill-plus-refill programs are 28 per fill; brand orals 30 or 60; compounded orals ' +
      '90 only. Audited across all 140 records with no exceptions. Wegovy tablet sig ' +
      'shortened from 191 to 129 characters \u2014 it came in over the 140 cap from the ' +
      'source document and would have truncated in Tebra. Dead MDToolbox rendering ' +
      'removed from the provider tool.',

      '2026-08-09 (TEBRA STRINGS VERIFIED): All 22 brand drug-dropdown strings captured ' +
      'from the Tebra drug search and stored verbatim, including the lowercase ' +
      '\u201ckwikpen\u201d and \u201chd\u201d, and the inconsistent spacing before the bracketed ' +
      'pen content. Zepbound KwikPen entries carry a total-content figure (4 doses x ' +
      '0.6 mL = 2.4 mL) that independently confirms quantity 1. Wegovy pen volume varies ' +
      'by dose: 0.5 mL at 0.25/0.5/1 mg, 0.75 mL at 1.7/2.4/7.2 mg. Wegovy tablet and ' +
      'Foundayo strings already matched. BRAND-KWIKPEN-STRING and WEGOVY-PEN-QUANTITY ' +
      'both closed.',

      '2026-08-09 (BRAND CORRECTIONS): Zepbound corrected to ONE KwikPen per 4-week ' +
      'supply. The pen is a multi-dose device holding 4 fixed weekly doses; the source ' +
      'document quantity of 4 referred to single-dose vials, so prescribing 4 pens ' +
      'would have dispensed sixteen weeks. Foundayo and Wegovy pen prescribing values ' +
      'added, both previously missing entirely. Foundayo and Wegovy tablet long ' +
      'programs are a 60-day supply with no refill; the pens are 4-week plus one ' +
      'refill. Semaglutide 4-week website code FITSema001 added at $269.',

      '2026-08-09 (BRAND PRESCRIBING): Real Tebra Standard prescribing values loaded ' +
      'from the brand prescribing document for Zepbound (6 doses x 2 programs) and the ' +
      'Wegovy oral tablet (4 doses x 2 programs), including pharmacy addresses and ' +
      'phone numbers. Brand pathways restricted to TX, CA, AL and WI \u2014 a program ' +
      'limit the data did not previously capture. Brand visit fee confirmed identical ' +
      'for both program lengths; the short/long choice is clinical, driven by dose ' +
      'stability. Premier glycine 8-week ladder strings corrected \u2014 they had implied ' +
      '2, 3 and 4 mL vial sizes that do not exist, when Premier stocks 1 mL only.',

      '2026-08-09 (BRAND SELECTION): Brand products now carry brandFamily and ' +
      'presentationLabel so they are chosen by brand rather than molecule. A provider ' +
      'picks Wegovy then Pen or Oral tablet, not semaglutide then a formulation. ' +
      'Zepbound and Foundayo have a single presentation each, so the formulation step ' +
      'resolves itself.',

      '2026-08-09 (PROVIDER TOOL PASS): Premier notes made consistent \u2014 all three ' +
      'products offer 4-week and 8-week, all carry a 90-day BUD, and every 8-week ' +
      'program ships complete in one initial shipment. Brand-name billing consolidated ' +
      'to a single $79 prescription visit fee under code FITGLP1001 across LillyDirect, ' +
      'NovoCare and local pharmacy. Oral pricing now resolves from the charge code via ' +
      'priceForCode() rather than being duplicated on each dose.',

      '2026-08-09 (PRESCRIBING REWORK COMPLETE): All 96 compounded records converted ' +
      'to the Functional Health field layout. Premier\u2019s cyanocobalamin dropdown ' +
      'workaround is gone \u2014 every pharmacy now uses a real Tebra Compound drug ' +
      'formulation. QUANTITY IS NOW TOTAL MILLILITRES, not a vial count, matching how ' +
      'Tebra calculates the dose. Oral formulations split by strength: Premier and ' +
      'FarmaKeio each have a 0.5 mg and a 1 mg entry that were previously collapsed ' +
      'into one. Naming settled: Premier orals are Dots (KORB marketing term, though ' +
      'Premier compounds them as troches), FarmaKeio is RDT, Belmar is FastSL. Seven ' +
      '8-week quantities corrected where the entered figure was the 4-week value; the ' +
      'row notes and the drug math both confirmed the doubled figure.',

      '2026-08-09 (BELMAR): Belmar tirzepatide sig converted from units/mL to mg so it ' +
      'matches Belmar semaglutide, which has been ordered in mg for a couple of years. ' +
      'Semaglutide left byte-identical. Insulin-syringe note stays in the patient ' +
      'directions, not Pharmacy Instructions, because that is the field Belmar reads. ' +
      'Belmar 100-unit no-headroom draw confirmed as intended, no callout.',

      '2026-08-09 (TEBRA FIELDS): Character caps recorded \u2014 Reason for Compounding 30, ' +
      'Patient Instructions 140, Pharmacy Instructions 170. Premier keeps mg-based sig ' +
      'text: that is what Premier wants, has been in place three years, and a previous ' +
      'attempt to standardise it had to be reversed. Greenwich 50-unit dosing into ' +
      '50-unit syringes confirmed deliberate, so the Functional Health syringe callout ' +
      'rule explicitly does not apply to Greenwich GLP-1. Belmar oral semaglutide ' +
      'confirmed as rapid-dissolving tablets. Empty-stomach and 15-minute sublingual ' +
      'instructions extended to all oral products.',

      '2026-08-09 (DECISIONS): Three items settled. Premier\u2019s licensed footprint is ' +
      'final \u2014 routing defaults are overridable, the footprint is not. Manufacturer ' +
      'brand pricing will NOT be stored, by policy: it changes without notice, KORB does ' +
      'not control it, and a stale figure becomes a wrong price quoted to a patient. ' +
      'Oral products follow a 30-day or 60-day provider-set follow-up rather than the ' +
      'injectable 4-week / 8-week cadence, for both compounded and brand orals.',

      '2026-08-09 (STRUCTURAL ROUND): Routing and pharmacy records reworked. Florida ' +
      'added to Premier\u2019s preferred states and routing. KORB active states set to ' +
      'all 50 plus DC. Premier\u2019s shipping list confirmed as a hard licensed ' +
      'footprint \u2014 13 jurisdictions it does not serve are now hard exclusions. ' +
      'Belmar widened to all 50 plus DC but flagged as discouraged outside California ' +
      'on price. FarmaKeio set to 49 states plus DC with California the single hard ' +
      'exclusion, and Lifefile removed. Greenwich moved off MDToolbox, preferred states ' +
      'cleared, and restricted to continuing tirzepatide patients only. Every ' +
      'compounding pharmacy now orders via Tebra Compound and bills identically. ' +
      'Brand-name pathways moved to Tebra Standard with a shared brandRules block, ' +
      'and a local-pharmacy channel added. Brand catalogue rebuilt: Zepbound KwikPen ' +
      '(vial presentation dropped), Foundayo added, Wegovy split into pen and tablet ' +
      'with the 7.2 mg pen marked as Wegovy HD. Visit cadence now allows video or ' +
      'asynchronous visits.',

      '2026-08-06 (CONFIRMATION ROUND — supersedes the entry above): Seven open items ' +
      'closed on direct confirmation. Indiana goes to FARMAKEIO, not Premier — the ' +
      'provisional Premier routing has been reversed and removed. FarmaKeio ships to ' +
      'all states and DC with California as the only exclusion. Premier glycine 8-week ' +
      'confirmed as a single full-supply fill. Belmar refill trigger confirmed at ' +
      'week 3. FarmaKeio top semaglutide dose corrected from 2.4 to 2.5 mg on the ' +
      'label. Greenwich 8-week corrected to Days 56 with two vials. Oral charge codes ' +
      'confirmed for Premier and Belmar only and stripped from FarmaKeio oral. ' +
      'Two items remain open, neither blocking.'
    ]
  },

  /* ── NEEDS CONFIRMATION ──────────────────────────────────────────────────
     Open items surfaced by consolidating the documents. Each is a place the
     sources disagreed, were silent, or where this file derived a value.
     Nothing here should reach a patient or a prescription until closed. */
  /* -- ACCEPTED LIMITATIONS ------------------------------------------------
     Known problems that have been DECIDED, not resolved. Separate from
     needsConfirmation on purpose: an open item is waiting on an answer, an
     accepted limitation already has one and the answer was "ship it anyway".

     Both still have to be declared. A record that breaks a stored constraint
     must point at an entry in one array or the other, so selfCheck can tell
     "we know and we chose this" apart from "nobody noticed". What must never
     happen is the constraint quietly disappearing because the decision went
     the other way - the risk did not go away when the decision was made, and
     whoever reads this file in six months needs to see that. */
  acceptedLimitations: [
    {
      id: 'PREMIER-SEMA-45-CROSS-VIAL',
      severity: 'medium',
      status: 'accepted',
      decidedBy: 'Don',
      decidedOn: '2026-09-23',
      appliesTo: ['premier_sema'],
      doses: ['4.5 mg'],
      programs: ['4-week', '8-week', '12-week'],
      issue: '4.5 mg is 1.5 ml a week, and Premier fills four weeks as one 3.6 ml ' +
             'vial and one 2.4 ml vial. Neither holds a whole number of doses: the ' +
             '3.6 ml vial gives two doses with 0.6 ml left and the 2.4 ml vial gives ' +
             'one dose with 0.9 ml left. The fourth dose is those two leftovers ' +
             'together. A patient who discards a vial with medication in it runs a ' +
             'dose short every four weeks.',
      decision: 'Ship as Premier fills it. Kelby Wilson, Premier PIC, set the vial ' +
                'combination by email on 2026-09-22, and Don ruled on 2026-09-23 that ' +
                'his table is the source of truth. This is a deliberate exception to ' +
                'the sizing principle in pharmacies.belmar.vialConstraints, which says ' +
                'not to ship meaningful leftover: here the leftover is not spare, it ' +
                'is the fourth dose.',
      mitigation: 'Counsel every 4.5 mg patient to use the leftovers rather than ' +
                  'discard them. Weeks 1 and 2 come from the 3.6 ml vial and week 3 ' +
                  'from the 2.4 ml vial. Week 4 is what is left in both: 60 units from ' +
                  'the 3.6 ml vial and 90 units from the 2.4 ml vial, one syringe for ' +
                  'each vial, 150 units in total. On the 8-week supply, repeat the same ' +
                  'order with the second pair for weeks 5 to 8 and do not open the ' +
                  'second pair before week 5. That order keeps every vial inside 28 ' +
                  'days of first use.',
      /* Machine-checked, as on BELMAR-SEMA-VIAL-OVERSIZE. The leftover is only
         safe because the vials are still inside their 28 days, so the 28-day
         line must stay on the sig. */
      requiresSigText: 'Discard 28 days after first use.',
      /* The patient is TOLD to use the leftover here, so the Dose Guide shows
         its two-vial note on records carrying this flag. Belmar's cross-vial
         doses do not carry it: on the oversized semaglutide vials the patient
         is told the opposite, discard after 4 doses. */
      patientUsesLeftover: true,
      /* No residualRisk, deliberately. Don, 2026-09-23: providers do not need
         the reason the step is off the label (the 140-character Patient
         Instructions cap, same as every cross-vial dose in this file). They
         need the counselling above. */
      opsNote: 'A 4.5 mg patient reporting they ran out a week early most likely ' +
               'discarded the leftovers. Walk them through combining the two vials ' +
               'rather than treating it as a short fill.',
      revisitIf: 'Premier changes the vial combination for 4.5 mg.'
    },

    {
      id: 'PREMIER-GLYCINE-45-SPLIT-VIAL',
      severity: 'medium',
      status: 'accepted',
      decidedBy: 'Don',
      decidedOn: '2026-11-18',
      appliesTo: ['premier_sema_glycine'],
      doses: ['4.5 mg'],
      programs: ['4-week', '8-week', '12-week'],
      issue: '4.5 mg is 1.5 ml a week, and glycine semaglutide comes in 1 ml vials ' +
             'only. Every dose is drawn from two vials, and every other vial is ' +
             'shared between two weeks. A patient who discards a vial with ' +
             'medication in it runs short.',
      decision: 'Ship as Premier fills it. Don, 2026-11-18: 1 ml is the only size ' +
                'glycine comes in.',
      mitigation: 'Counsel every glycine 4.5 mg patient to keep the half vial. Odd ' +
                  'weeks: one full vial (100 units) and 50 units from a new vial. Even ' +
                  'weeks: the 50 units left in that vial and one full new vial. Two ' +
                  'syringes every week, one per vial. No opened vial is kept past the ' +
                  'next week, so every vial stays well inside 28 days.',
      requiresSigText: 'Discard 28 days after first use.',
      patientUsesLeftover: true,
      opsNote: 'A glycine 4.5 mg patient reporting they ran out early most likely ' +
               'discarded the half vials. Walk them through using them at the next dose.',
      revisitIf: 'Premier offers glycine semaglutide in a vial larger than 1 ml.'
    },

    {
      id: 'BELMAR-SEMA-VIAL-OVERSIZE',
      severity: 'high',
      status: 'accepted',
      decidedBy: 'Don',
      decidedOn: '2026-09-05',
      appliesTo: ['belmar_sema'],
      doses: ['1.0 mg', '1.7 mg', '2.4 mg'],
      programs: ['4-week', '8-week'],
      issue: 'These three doses use a 5 ml vial that yields 5.00, 7.35 and 5.21 weekly ' +
             'doses against a 4-dose ceiling. A patient who finishes the open vial ' +
             'rather than discarding it draws from it past the 28-day in-use limit, ' +
             'and gets 1.0 to 6.7 doses more than intended.',
      decision: 'Ship as-is. Belmar offers 1 ml and 5 ml at 1 mg/ml and 5 ml at ' +
                '2.5 mg/ml, and no new vial sizes will be requested. These are the ' +
                'sizes available, so this is the best configuration that exists rather ' +
                'than a compromise pending something better.',
      whyNotFixable: 'Semaglutide 1.0 mg needs 1.00 ml a week, 1.7 mg needs 0.68 ml and ' +
                     '2.4 mg needs 0.96 ml. No stocked vial size divides into four doses ' +
                     'for any of them. The only zero-leftover alternative is 8 x 1 ml ' +
                     'for 1.0 mg, which Operations ruled out, and nothing at all for ' +
                     '1.7 and 2.4 mg. BELMAR tirzepatide avoids this entirely because it is ' +
                     '10 mg/ml, which divides evenly into the stocked sizes. This used to ' +
                     'read "Tirzepatide avoids this entirely", which was wrong: Premier ' +
                     'and FarmaKeio tirzepatide are 18 mg/ml, and Premier 2 mg draws ' +
                     '0.11 ml from a 0.6 ml vial - 5.45 doses against a four-dose intent, ' +
                     'the same shape as the semaglutide case above. Those doses are ' +
                     'capped by the 28-day line in their sig rather than a dose count, ' +
                     'which Don confirmed correct on 2026-09-15. Scope corrected the same ' +
                     'day; no dosing value changed.',
      mitigation: 'Every compounded injectable sig now carries "Discard after 4 doses ' +
                  'or 28 days." On these three doses that instruction is the whole ' +
                  'mitigation rather than a reminder - the vial physically holds a 5th ' +
                  'dose, so if the line is dropped the limitation becomes an ' +
                  'uncontrolled 28-day breach. Applied program-wide on 2026-09-05 at ' +
                  'Don\'s direction, for consistency: harmless where a vial empties ' +
                  'before four doses, protective where it does not.',
      /* Machine-checked. selfCheck asserts every record carrying this flag has this
         exact string in its Patient Instructions, so the mitigation cannot be lost
         to a reword, a regeneration or a well-meant tidy-up. */
      requiresSigText: 'Discard after 4 doses or 28 days.',
      residualRisk: 'Counseling does not fully solve it. The reason this was raised in ' +
                    'the first place is that patients do not discard a vial with drug ' +
                    'left in it. Expect extra doses at these three tiers and expect the ' +
                    'short-supply complaint at the next escalation, particularly moving ' +
                    'off 1.7 mg where the spare is 6.7 doses.',
      opsNote: 'A patient reporting they "ran out early" after stepping up from 1.7 mg ' +
               'is almost certainly comparing against extra doses they should not have ' +
               'had. Treat it as expected rather than as a dispensing error.',
      revisitIf: 'Belmar changes its stocked vial sizes, or confirms a day-28 dose is ' +
                 'usable - see BELMAR-DAY28-USABLE.'
    },

    {
      id: 'BELMAR-DAY28-DOSE-CEILING',
      decidedBy: 'Don',
      decidedOn: '2026-09-06',
      limitation: 'Every vial plan in this file assumes a vial yields at most FOUR ' +
                  'weekly doses. A fifth dose would fall on day 28 itself, and 28 days ' +
                  'is the stated in-use limit rather than a day that sits inside it.',
      decision: 'Four doses per vial, never five. This is the operating assumption and ' +
                'it is not pending anything - it is the conservative reading of the ' +
                'in-use limit, which is the right way to read a limit on a multi-dose ' +
                'vial a patient is drawing from at home.',
      consequence: 'Some vial plans carry leftover volume they would not carry under a ' +
                   'five-dose reading. That leftover is controlled by the sig, which ' +
                   'tells the patient to discard after 4 doses or 28 days - see ' +
                   'BELMAR-SEMA-VIAL-OVERSIZE.',
      revisitIf: 'Belmar states in writing that a dose drawn on day 28 is acceptable. ' +
                 'Then vialConstraints.maxDosesPerVial and every vialPlan derived from ' +
                 'it need revisiting. A verbal answer is not enough to move a patient- ' +
                 'facing in-use limit.'
    },

    {
      id: 'PREMIER-12WK-BUD-WINDOW',
      severity: 'high',
      status: 'accepted',
      decidedBy: 'Don',
      decidedOn: '2026-09-28',
      appliesTo: ['premier_sema', 'premier_sema_glycine', 'premier_tirz'],
      doses: ['all'],
      programs: ['12-week'],
      issue: 'The 12-week programme ships all 84 days in ONE shipment, and the ' +
             'compounded preparation carries a 90-day beyond-use date. Twelve weekly ' +
             'doses fall on days 0 through 77 of treatment, so the LAST dose is drawn ' +
             '77 days after the patient starts. That leaves only 13 days between the ' +
             'start of the BUD clock and the first injection, and shipping transit ' +
             'comes out of those 13, and so does any time the box spends at Premier ' +
             'between compounding and dispatch - Don confirmed on 2026-09-28 that the ' +
             '90 days runs from COMPOUNDING, not from dispensing. The patient cannot ' +
             'see any of that: they receive a box on a day they did not choose, with ' +
             'a clock that started before it was packed. A patient who sets it aside ' +
             'for two weeks ' +
             'is injecting past the beyond-use date by the end of the programme, and ' +
             'nothing on the label will tell them at the time. No other programme in ' +
             'this file has this problem: 4-week and 8-week finish far inside 90 days ' +
             'however long the patient waits.',
      decision: 'Offer the 12-week programme, and make the start date part of the ' +
                'counselling rather than a detail. Don, 2026-09-28. The supply is one ' +
                'shipment by Premier’s design, so the exposure cannot be removed ' +
                'by splitting the fill - it can only be managed at the point the ' +
                'patient receives the box.',
      mitigation: 'Counsel every 12-week patient to start WITHIN 5 DAYS of delivery, ' +
                  'and to tell KORB if they cannot. Five days, not “soon”, and ' +
                  'not the week this said before Don gave the lag on 2026-09-28: the ' +
                  'clock starts at COMPOUNDING, Premier uses 3 to 5 of the 13 days ' +
                  'before it ships, and transit comes out of the 8 to 10 that are ' +
                  'left. Neither the patient nor the provider can see how much has ' +
                  'already gone. Do not offer the ' +
                  '12-week programme to a patient who is travelling, between ' +
                  'addresses, or otherwise unlikely to start promptly - put them on ' +
                  '8-week instead. The per-vial rule is unchanged and additional: a ' +
                  'vial is discarded 28 days after ITS first use, so a patient must ' +
                  'not open a later vial early. The BUD governs the whole box; the ' +
                  '28-day rule governs each vial once opened.',
      /* The 28-day line stays on every sig, same as the cross-vial doses. The
         BUD sentence does NOT go on the sig - Patient Instructions is capped at
         140 and the 8-week max-dose sigs already sit at 138 and 136 of 140, so
         there is no room and never will be. It is counselling, like the
         cross-vial step. */
      requiresSigText: 'Discard 28 days after first use.',
      patientUsesLeftover: false,
      /* The numbers, as numbers. Prose above explains them; a tool should not
         have to parse a sentence to work out how much slack a patient has. */
      budMath: {
        budDays: 90,
        budRunsFrom: 'compounding',
        budRunsFromSetBy: 'Don, 2026-09-28',
        lastDoseDayOfTreatment: 77,
        daysFromBudStartToFirstDose: 13,
        premierCompoundToDispatchDays: [3, 5],
        premierLagSetBy: 'Don, 2026-09-28',
        daysRemainingAtDispatch: [8, 10],
        transitDays: null,
        transitNote: 'NOT CONFIRMED. Transit comes out of the 8 to 10 days left at ' +
                     'dispatch. The counselling figure below is safe for transit of ' +
                     'up to 3 days at the worst lag; confirm transit with Premier to ' +
                     'relax it, and do not shorten it on an assumption.',
        counselStartWithinDaysOfDelivery: 5
      },
      opsNote: 'A 12-week patient asking to delay the start, or reporting they were ' +
               'away when it arrived, is a clinical call and not a scheduling one. ' +
               'Route it to the provider rather than confirming the delay.',
      revisitIf: 'Premier states the BUD in writing and it is not 90 days, or its ' +
                 'compounding-to-dispatch lag moves off the 3 to 5 days Don gave on ' +
                 '2026-09-28. TRANSIT IS STILL UNCONFIRMED and is the remaining ' +
                 'unknown: 5 days is safe for transit up to 3 at the worst lag, and ' +
                 'a confirmed faster transit would relax it. Worth asking Premier ' +
                 'that 12-week orders not be compounded ahead of dispatch, which ' +
                 'removes most of this on its own.'
    }
  ],

  needsConfirmation: [
  ],


  /* ── PROGRAM PROGRESSION ─────────────────────────────────────────────────
     How a patient moves between the 4-week and 8-week programs. Provider-driven
     throughout, and internal only. */
  progression: {
    appliesTo: ['semaglutide', 'tirzepatide'],
    appliesToNote: 'Identical for both drugs. No drug-specific variation.',
    visibility: 'internal',
    doNotPublish: true,
    publishNote: 'Internal and provider-facing only. Do not put this rule in a patient handout, the website, a pricing flyer, or any Circle post. A patient should not arrive expecting to graduate to 8-week or 12-week.',
    startsAt: '4-week',
    startRule: 'Every patient starts on the 4-week program. No exceptions.',
    eightWeekEligibility: 'A patient may be offered the 8-week program once they are stable at the dose they have landed on after escalation.',
    /* Don, 2026-09-29, asked directly: 12-week carries the SAME eligibility as
       8-week. A stable patient who knows what they are doing may be offered it,
       and 8-week is NOT a required step on the way - a patient may go from
       4-week straight to 12-week if the provider offers it.
       The one thing that is genuinely different is the length of the
       commitment, and it is Don's own wording: they are stuck with that dose
       for twelve weeks. It is recorded as its own field rather than folded into
       the sentence above, because it is the question a provider has to ask
       before offering 12-week and does not have to ask before offering 8. */
    twelveWeekEligibility: 'Same as the 8-week program: a patient may be offered 12-week once they are stable at the dose they have landed on after escalation. 8-week is not a required step - a stable patient may go from 4-week straight to 12-week.',
    twelveWeekDoseCommitment: 'Before offering 12-week, confirm the patient is comfortable staying on this dose for twelve weeks. The whole supply ships at once, so a dose change inside the programme means unused medication.',
    mandatory: false,
    decisionOwner: 'Provider',
    patientInitiated: false,
    decisionNote: 'The 8-week and 12-week programs are an offer the provider extends, not a milestone the patient reaches or requests. Escalation, holding, reducing and weaning off are all provider discretion.',
    weaning: { decisionOwner: 'Provider', note: 'Dose reduction and weaning off therapy are entirely at provider discretion. No fixed taper schedule is defined at the program level.' },
    reasonsToStayOnFourWeek: [
      'Cost \u2014 the 4-week program is the lower per-visit outlay and carries the discounted rate.',
      'Accountability \u2014 some patients want to see the provider monthly.',
      'Clinical \u2014 the provider judges that side effects are not adequately controlled and the patient needs to be seen more often.'
    ],
    visitCadence: {
      fourWeek: 'Monthly provider visit',
      eightWeek: 'Provider visit every 8 weeks',
      /* The visit follows the fill, as it does at 4 and 8 weeks: the patient is
         seen when the supply runs out, not partway through it. Derived from
         that pattern rather than stated by Don on 2026-09-29, and flagged to
         him as the one value here that was. If a 12-week patient should still
         be seen at 8 weeks, this is the line to change and nothing else. */
      twelveWeek: 'Provider visit every 12 weeks',
      /* Matched to POL-ASYNC v2.0 (Don, 2026-11-06). The old line said video
         or async at any length, with no word that a new patient is video only;
         a new provider could have booked an async first follow-up from it. */
      modality: 'Video until the patient meets the Async Visit Eligibility standard: established by video, at least one follow-up video visit, and at least 8 weeks of continuous therapy. After that, video or asynchronous at 4, 8 or 12 weeks. Any dose increase is a video visit.'
    },
    /* Oral products do not follow the injectable 4-week / 8-week rhythm.
       2026-10-26 (Don): split by product type. Compounded orals (Premier Dots,
       Belmar FastSL) are seen when the supply runs out, 30 or 90 days, never
       60. This REVERSES the earlier supplyIsNotCadence rule, which saw a
       90-day supply at 30 or 60 days. Brand orals follow the same principle
       (Don, later the same day): seen at the length of the fill, 30, 60 or 90
       days. The Provider Reference picks the block by `compounded`. */
    oral: {
      appliesTo: 'All oral products. Compounded (Premier Dots, Belmar FastSL) and brand (Foundayo, Wegovy tablet) follow different rules.',
      decisionOwner: 'Provider',
      modality: 'Visit type as for injectables: video until the patient meets the Async Visit Eligibility standard, then video or asynchronous.',
      compounded: {
        appliesTo: 'Premier Dots and Belmar FastSL.',
        followUpOptions: ['30 days', '90 days'],
        rule: 'Follow-up matches the supply prescribed: a 30-day supply is seen at 30 days, a 90-day supply at 90 days. Asynchronous is offered once the patient is stable on a dose they like.',
        supplyNote: 'There is no 60-day follow-up for Dots or FastSL. The follow-up is the supply length.'
      },
      brand: {
        appliesTo: 'Foundayo and Wegovy tablet.',
        followUpOptions: ['30 days', '60 days', '90 days'],
        rule: 'Follow-up matches the supply prescribed: a 30-day fill is seen at 30 days, a 60-day fill at 60, a 90-day fill at 90.',
        supplyNote: 'The follow-up is the length of the fill.'
      }
    }
  },

  /* ── OPS VIEW ────────────────────────────────────────────────────────────
     Operations works from the same documents as providers, filtered down.
     Confirmed with Clinical Ops and Operations 2026-08-11.

     WHY OPS NEEDS DOSE AND QUANTITY: they field patient questions directly,
     handle short-dose complaints, and reissue refills when a pharmacy has made
     an error. Ops also follows up with pharmacies when there is a problem. They
     cannot resolve "I did not get enough" without knowing what should have
     shipped. This is the reason the numbers stay in the Ops view even though
     Ops does not prescribe.

     Ops also schedules patients and manages subscriptions for both patients
     and providers. */
  opsView: {
    confirmed: '2026-08-11',
    principle: 'Same documents, less depth. Ops needs enough to answer a patient ' +
               'and chase a pharmacy, not enough to prescribe.',
    include: [
      'Pharmacy routing by state, and which pharmacy a patient belongs to',
      'Order path (Tebra Compound vs Tebra Standard)',
      'Filling and dispensing address',
      'Program length (4-week / 8-week / 30-day / 60-day / 90-day)',
      'Charge codes and pricing, including the discounted bands',
      'Dose, quantity, and vials dispensed \u2014 needed to resolve short-dose reports',
      'Refill and days supply',
      'The Belmar transition \u2014 Ops still owes second fills to patients dispensed ' +
      'under the retired split fill, and must stop placing new ones',
      'If the patient moves state',
      'Escalation contacts'
    ],
    exclude: [
      'Drug Formulation dropdown strings',
      'Patient Instructions / sig text',
      'Reason for Compounding',
      'Pharmacy Instructions',
      'Agent monographs \u2014 mechanism, evidence, contraindications, interactions',
      'Monitoring checklists',
      'Counseling scripts and chart attestation',
      'ICD-10 codes',
      'Clinical escalation and discontinuation',
      'Candidate selection / is-this-the-right-patient'
    ],
    openQuestions: [
      'Patient Instructions are currently excluded. They may actually help Ops ' +
      'reason about a short-dose report \u2014 knowing a patient injects 0.6 mL weekly ' +
      'explains how long a 2.4 mL vial should last. Confirm with Operations before ' +
      'building.'
    ],
    implementation: 'Every product already carries a `visibility` field and the tool ' +
                    'routes rendering through filter functions, so this is a third ' +
                    'visibility value plus a toggle rather than a separate document set. ' +
                    'Do NOT fork the documents \u2014 one source, one build, two views.'
  },

  /* ── TEBRA FIELD LIMITS ─────────────────────────────────────────────────
     Hard character caps in Tebra. Confirmed 2026-08-09. Any tool or document
     that generates prescribing text must respect these. */
  /* ── DAYS SUPPLY CONVENTION ──────────────────────────────────────────────
     Settled 2026-08-09. Days supply describes THE FILL, not the whole program.
       Injectable, single fill      4-week = 28   8-week = 56
       Injectable, fill + refill    28 per fill, refill 1 (Zepbound, Wegovy pen)
       2026-09-05: Belmar moved from fill+refill to single fill and is no longer
       listed on the refill convention. Its 8-week records are now 56 / refill 0.
       Oral, brand                  30 or 60
       Oral, compounded             90 only
     Writing 56 on a refill fill would read as 112 days of medication. Audited
     across all 140 records; every value conforms. */
  daysConvention: {
    /* twelveWeek is 84 on ONE fill, refill 0. Don, 2026-09-28: Premier ships
       the whole 84-day supply in a single shipment, not as a 28-day fill with
       two refills. That matters because both shapes exist in this file - the
       brand pens use rx12 as quantity 1 / days 28 / refill 2 - and they produce
       different Tebra fields for the same programme length. Do not infer one
       from the other.
       See acceptedLimitations PREMIER-12WK-BUD-WINDOW: an 84-day supply in one
       shipment runs close to the 90-day beyond-use date, which is the whole
       reason the start date matters on this programme and on no other. */
    injectableSingleFill: { fourWeek: 28, eightWeek: 56, twelveWeek: 84 },
    injectableWithRefill: { perFill: 28, refills: 1,
      appliesTo: ['zepbound', 'wegovy_pen'],
      removed: [{ pharmacy: 'belmar', on: '2026-09-05',
                  reason: 'Belmar now ships the full 8-week supply in one fill.' }] },
    oralBrand: [30, 60],
    oralCompounded: [90],
    rule: 'Days supply describes the fill, not the program.'
  },

  tebraLimits: {
    reasonForCompounding: 30,
    patientInstructions: 140,
    pharmacyInstructions: 170,
    note: 'Exceeding a cap truncates silently in some views, so text is written ' +
          'to fit rather than trimmed later.'
  },

  /* -- PREPARATION: COMPOUNDED vs BRAND ------------------------------------
     Added 2026-09-05 to fix a live defect.

     This text used to live on the MOLECULE, as monographs.<drug>.compoundedNote.
     That is the wrong key. Zepbound is tirzepatide and Wegovy is semaglutide, so
     both inherited "KORB dispenses a COMPOUNDED preparation" from their molecule
     even though both are brand products fulfilled by the manufacturer. The
     generated provider documents printed it as a callout, put it in the spoken
     counseling script, and put it in the chart attestation - so a provider was
     told to counsel a Zepbound patient that they were receiving a compounded
     product, and to sign that statement into the record. It was false.

     Foundayo escaped only because orforglipron happens to have exactly one
     product and someone wrote a brand-shaped note into its monograph. That is
     luck, not design - and it still printed under a "Compounded preparation"
     heading, because the heading came from somewhere else.

     Preparation is a property of the PRODUCT, never of the molecule. Every
     product now declares `compounded: true|false` and every consumer resolves
     through preparationFor(). The three monograph-level notes are REMOVED
     rather than deprecated, so nothing can quietly keep reading them.

     RENDERING RULE: take the heading, the note, the counseling line and the
     attestation clause from the SAME resolved block. Mixing sources is the
     specific mistake that produced the Foundayo heading. */
  preparation: {
    compounded: {
      key: 'compounded',
      appliesTo: 'Compounded products from Premier and Belmar.',
      heading: 'Compounded preparation',
      note: 'KORB dispenses a COMPOUNDED preparation, not the FDA-approved branded ' +
            'product. The molecule is approved; this specific formulation is not, and ' +
            'compounded products are not reviewed by the FDA for safety, efficacy or ' +
            'quality. Counsel accordingly and document that the distinction was ' +
            'explained.',
      counselingLine: 'This is a compounded preparation rather than the brand-name product.',
      attestationClause: 'including that a compounded preparation is being dispensed ' +
                         'rather than the FDA-approved branded product'
    },
    brand: {
      key: 'brand',
      appliesTo: 'Brand products fulfilled by the manufacturer - Zepbound and Foundayo ' +
                 'through LillyDirect, Wegovy pen and Wegovy tablet through NovoCare.',
      heading: 'Brand product',
      note: 'Brand product dispensed through the manufacturer programme. Not ' +
            'compounded. Fulfilment, payment and shipping are handled by the ' +
            'manufacturer, not KORB.',
      counselingLine: 'This is the FDA-approved brand-name product, filled and shipped ' +
                      'by the manufacturer rather than by KORB.',
      attestationClause: 'including that the FDA-approved branded product is dispensed ' +
                         'through the manufacturer programme'
    }
  },

  /* ── STATES ──────────────────────────────────────────────────────────────
     The canonical state data. This is the block that caused the original
     typo. It is now stated exactly once. Every document and tool that shows
     a state list must read from here. */
  states: {

    // KORB's affiliated practice is active in all 50 states and DC.
    korbActive: [
      'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'DC', 'FL',
      'GA', 'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME',
      'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH',
      'NJ', 'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI',
      'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI',
      'WY'
    ],

    // Routing rule, evaluated in order. First match wins.
    // Applies to EVERY patient, current and new, from 2026-10-16 (Don): a patient
    // on another pharmacy moves to the state default unless there is a very
    // specific reason not to. A default can be overridden; whether a given
    // pharmacy can actually serve the state is a separate question answered by
    // hardExcludes. `backup` names the pharmacy to use when the default cannot
    // fill; null means there is no second route.
    routing: [
      /* 2026-10-22: FARMAKEIO IS OUT OF GLP-1. TWO PHARMACIES, ONE RULE (Don).
         PREMIER wherever Premier can fill GLP-1, with Belmar as the backup.
         BELMAR everywhere else, with no backup.
         The Premier list is NOT typed: hydrate() fills it from
         korb-pharmacies.js statesFor('premier', 'glp1'), so a licence gained or
         lost moves the routing with no edit here. Mississippi left Premier the
         same day: its Mississippi licence is non-sterile only.
         History: until 2026-10-22 FarmaKeio was the backup in Premier states and
         the default in the eight Premier could not reach, and NC had its own
         rule because FarmaKeio does not ship there. Neither is needed now. */
      /* 2026-10-22 (later the same day): NO BACKUP, NO OVERRIDE. One pharmacy per
         state for every compounded prescription (Don). */
      { states: [], fromFootprint: 'premier', pharmacy: 'premier', backup: null,
        basis: 'Premier is the GLP-1 pharmacy wherever it can fill' },
      { states: ['CA'],                   pharmacy: 'belmar', backup: null,
        basis: 'sole California pharmacy \u2014 semaglutide and tirzepatide',
        note: 'Belmar is the only California option. Premier cannot ship to CA, and ' +
              'no other compounding pharmacy KORB uses fills GLP-1 there.' },
      /* 2026-10-28: ARKANSAS GOES TO FARMAKEIO (Don). Belmar cannot collect
         payment from KORB for an Arkansas prescription: Arkansas only lets it
         collect from the patient. FarmaKeio fills Arkansas, injectable
         semaglutide and tirzepatide. It must stay ABOVE the catch-all. */
      { states: ['AR'],                   pharmacy: 'farmakeio', backup: null,
        basis: 'FarmaKeio is the GLP-1 pharmacy for Arkansas',
        note: 'Belmar cannot collect payment for Arkansas prescriptions, so Arkansas ' +
              'stays on FarmaKeio. Injectable semaglutide and tirzepatide only; there is ' +
              'no compounded oral semaglutide for Arkansas.' },
      { states: ['*'],                    pharmacy: 'belmar', backup: null,
        basis: 'Premier cannot fill GLP-1 in this state' }
    ],

    // Resolve a two-letter state code to a pharmacy key.
    routeTo: function (stateCode) {
      /* The Premier rule is empty until hydrate() fills it. Answering before then
         would send every Premier state to FarmaKeio on the catch-all, silently. */
      KORB_GLP1.requireHydrated();
      var s = String(stateCode || '').toUpperCase();
      for (var i = 0; i < KORB_GLP1.states.routing.length; i++) {
        var r = KORB_GLP1.states.routing[i];
        if (r.states.indexOf('*') !== -1 || r.states.indexOf(s) !== -1) return r;
      }
      return null;
    },

    /* 2026-11-09: THE B-6 EXCEPTION (Don, after talking with Nick). Belmar
       semaglutide carries B-12 and Belmar tirzepatide carries L-carnitine, and
       Belmar has no B-6 version of either. Premier has B-6 for both, so this
       only matters where the state pharmacy is Belmar. A Belmar-state patient
       who CANNOT have the Belmar additive may go to FarmaKeio for the B-6
       version of the same drug, and only then. "Cannot have" means a documented
       allergy to it, or a documented reaction the patient has had to it. A
       preference is not a reason. It should be few patients; if it grows, Don
       revisits it. The states are NOT typed: they are every state routed to
       Belmar that FarmaKeio can ship to, so California (FarmaKeio will not ship
       there) is left out and gets the noOption advice instead. */
    b6Exception: {
      since: '2026-11-09',
      decidedBy: 'Don Stevenson, with Nick',
      pharmacy: 'farmakeio',
      appliesWhereRoutedTo: 'belmar',
      drugs: {
        semaglutide: { from: 'belmar_sema', to: 'farmakeio_sema', avoids: 'B-12',
                       label: 'Semaglutide with B-6 (cannot have B-12)' },
        tirzepatide: { from: 'belmar_tirz', to: 'farmakeio_tirz', avoids: 'L-carnitine',
                       label: 'Tirzepatide with B-6 (cannot have L-carnitine)' }
      },
      qualifies: 'Only when the patient cannot have the additive in the Belmar product: ' +
                 'B-12 for semaglutide, L-carnitine for tirzepatide. That means a documented ' +
                 'allergy to it, or a documented reaction the patient has had to it. ' +
                 'A preference for B-6 is not a reason.',
      chartLine: 'Sent to FarmaKeio under the B-6 exception: the patient cannot have ' +
                 '{additive} ({reason}). Belmar, the state pharmacy, has no B-6 version.',
      noOption: 'FarmaKeio does not ship to {state}, so there is no compounded B-6 here. ' +
                'A patient who cannot have B-12 can take Belmar tirzepatide (L-carnitine) or a ' +
                'brand-name medication. A patient who cannot have L-carnitine can take Belmar ' +
                'semaglutide (B-12) or a brand-name medication.',
      watch: 'Expected to be very few patients. If it grows, Don revisits it.'
    },

    /* The B-6 exception for a state: { drugs, qualifies, ... } where it applies,
       { noOption: text } in a Belmar state FarmaKeio cannot ship to, or null. */
    b6ExceptionFor: function (stateCode) {
      var s = String(stateCode || '').toUpperCase();
      var r = KORB_GLP1.states.routeTo(s);
      var x = KORB_GLP1.states.b6Exception;
      if (!r || r.pharmacy !== x.appliesWhereRoutedTo) return null;
      var fko = KORB_GLP1.pharmacies[x.pharmacy] || {};
      var hard = (fko.hardExcludes || []).concat(fko.excludes || []);
      if (hard.indexOf(s) !== -1) return { state: s, noOption: x.noOption.replace('{state}', s) };
      return { state: s, drugs: x.drugs, qualifies: x.qualifies, chartLine: x.chartLine,
               since: x.since, pharmacy: x.pharmacy };
    }
  },

  /* ── PHARMACIES ──────────────────────────────────────────────────────── */
  pharmacies: {

    premier: {
      key: 'premier',
      name: 'Premier Pharmacy',
      color: '#1565C0',
      type: 'compounding',
      visibility: 'provider',
      status: 'active',
      /* FILLED BY hydrate() FROM korb-pharmacies.js. */
      preferredStates: [],
      /* FILLED BY hydrate() FROM korb-pharmacies.js. Editing this does nothing. */
      shipsTo: [],
      // Premier's list IS its licensed footprint. Anything not on it is a hard
      // exclusion, not a preference. The routing default can be overridden;
      // the shipping footprint cannot.
      /* FILLED BY hydrate(). Everything outside the GLP-1 footprint, whether that
         is a licensure exclusion or the program being retired. */
      hardExcludes: [],
      shipsToNote: 'Licensed shipping list. Premier cannot ship anywhere outside it, ' +
                   'including California. Confirmed 2026-08-09.',
      footprintIsSettled:
        'SETTLED \u2014 do not soften this back to a preference. Two different things were ' +
        'being confused: the ROUTING DEFAULT for a state is overridable (a provider may ' +
        'choose Belmar where Premier is the default), but Premier\u2019s ' +
        'LICENSED FOOTPRINT is not. States outside shipsTo are hard exclusions.',
      address: 'Premier Pharmacy, 2425 Babcock Rd, Ste 108A, San Antonio, TX 78229',
      orderVia: 'Tebra Compound',
      billing: 'Bill to KORB Health Group, ship to patient',
      notes: [
        'All Premier programs offer a 4-week, an 8-week and a 12-week option \u2014 ' +
        'semaglutide, semaglutide with glycine, and tirzepatide alike. The 12-week ' +
        'programme is PREMIER ONLY; no other pharmacy offers one.',
        'All Premier compounds carry a 90-day BUD as of 2026-08. There is no longer a ' +
        'difference between the glycine and non-glycine products on this.',
        '8-week and 12-week programs ship the full supply of medication and ' +
        'supplies in a single initial shipment. No refill and no second shipment. ' +
        'A 12-week quantity is three times the 4-week quantity.',
        '12-WEEK: COUNSEL THE PATIENT TO START WITHIN 5 DAYS OF DELIVERY. The ' +
        '90-day BUD runs from COMPOUNDING, twelve weekly doses reach day 77 of ' +
        'treatment, and Premier takes 3 to 5 days from compounding to dispatch \u2014 ' +
        'so the box arrives with part of its clock already spent and the patient ' +
        'cannot see how much. A patient who is travelling, between addresses or ' +
        'otherwise unlikely to start promptly goes on 8-week instead. See ' +
        'acceptedLimitations PREMIER-12WK-BUD-WINDOW.',
        'Vials remain 28 days from first use regardless of BUD. On lower doses this ' +
        'produces overage. Counsel the patient to discard at 28 days.'
      ]
    },

    belmar: {
      key: 'belmar',
      name: 'Belmar Pharmacy',
      color: '#6A1B9A',
      type: 'compounding',
      visibility: 'provider',
      status: 'active',
      /* FILLED BY hydrate() FROM korb-pharmacies.js. */
      preferredStates: [],
      /* FILLED BY hydrate() FROM korb-pharmacies.js. Editing this does nothing. */
      shipsTo: [],
      /* FILLED BY hydrate(). Everything outside the GLP-1 footprint, whether that
         is a licensure exclusion or the program being retired. */
      hardExcludes: [],
      shipsToNote: 'Ships to all 50 states and DC. Preferred for California only.',
      discouragedOutsidePreferred: true,
      discouragedReason:
        'Belmar is the California pharmacy. Patients are routed here for California ' +
        'and kept on the other compounding pharmacies elsewhere. Selecting Belmar ' +
        'outside California is allowed but should be a deliberate exception.',
      address: 'Belmar Pharmacy \u2014 ARIZONA location, 12012 N 111th Ave, Youngtown, AZ 85363-1339',
      addressWarning: 'Belmar has several locations across the US. KORB uses the ARIZONA address. Confirm the Arizona address is the one selected in Tebra before sending \u2014 another Belmar location will be wrong.',
      orderVia: 'Tebra Compound',
      billing: 'Bill to KORB Health Group, ship to patient',
      notes: [
        'Carries both semaglutide and tirzepatide. All new California starts go ' +
        'here regardless of drug.',
        'SINGLE FILL as of 2026-09-05. Belmar now ships the full 8-week supply at ' +
        'one time for both semaglutide and tirzepatide. The split fill is retired. ' +
        'Belmar no longer differs from the other pharmacies on fill structure.',
        'Belmar 8-week now bills on the standard 8-week charge code. The ' +
        'Belmar-specific codes are retired \u2014 they existed only to trigger the ' +
        'second fill, and there is no second fill.',
        'Semaglutide 2.5 mg / 1 mg / ml is used for 1.7 and 2.4 mg doses; ' +
        '1 mg / 1 mg / ml for 0.25, 0.5 and 1.0 mg doses.',
        'SYRINGES GO IN THE DIRECTIONS, NOT PHARMACY INSTRUCTIONS. Belmar reads the ' +
        'patient directions field. If the insulin-syringe note is moved to Pharmacy ' +
        'Instructions they may not see it and will not ship syringes. Keep ' +
        '"(Include one pack of insulin syringes)" at the end of every Belmar sig.',
      ],
      /* splitFill removed 2026-09-05. Belmar 8-week is a single fill. The retired
         structure is preserved in splitFillRetired below so a billing or supply
         question about a patient dispensed before the change can still be answered.
         Consumers must not read splitFillRetired as current behaviour. */
      /* -- VIAL AND PUNCTURE CONSTRAINTS -------------------------------------
         Added 2026-09-05 with the 8-week vial plans. These are the rules the
         plans were sized against, stored so a future change can be checked
         rather than re-reasoned.

         The binding constraint is the 28-day in-use limit, and the number that
         matters is how many doses ONE VIAL yields - not how much is shipped in
         total. Weekly doses land on days 0, 7, 14 and 21. A fifth dose from the
         same vial falls on day 28 itself, which is outside the window.

         Sizing rule, per Don, and it overrides both cost and convenience:
         do not ship a vial with meaningful leftover. Patients are told to
         discard after 4 doses or 28 days and they do not - they use the vial
         until it is empty, get extra doses, and then report the next dose tier
         as short when it behaves correctly. Size the vial so a 5th dose is
         physically impossible rather than merely discouraged. */
      vialConstraints: {
        punctureDays: 28,
        maxDosesPerVial: 4,
        doseDays: [0, 7, 14, 21],
        rule: 'single-vial volume divided by weekly volume must be <= 4',
        whyNotFive: 'A fifth dose from the same vial lands on day 28 itself, which ' +
                    'is the limit rather than inside it.',
        sizingPrinciple: 'Do not ship a vial with meaningful leftover. Make a fifth ' +
                         'dose impossible, not merely discouraged.',
        bud: {
          days: 90,
          from: 'compound date, NOT ship date',
          lastDoseDay: 49,
          maxCompoundToShipDays: 41,
          note: 'Reference only. Deliberately NOT stated on the order or in the sig - ' +
                'removed 2026-09-05, the pharmacy manages its own BUD.'
        },
        dosesPerVial: 'Four doses per vial, never five. A fifth dose would fall on ' +
                      'day 28 itself, and the 28-day in-use limit is read as a limit ' +
                      'rather than a day inside the window. See acceptedLimitations ' +
                      'BELMAR-DAY28-DOSE-CEILING.'
      },

      fillStructure: {
        fourWeek: 'Single fill, 28 days, no refill.',
        eightWeek: 'Single fill, 56 days, no refill.',
        changedOn: '2026-09-05',
        note: 'Belmar previously split the 8-week program into two 4-week fills. ' +
              'It no longer does. No pharmacy on the GLP-1 program splits a fill.'
      },

      splitFillRetired: {
        retired: true,
        retiredOn: '2026-09-05',
        historicalOnly: true,
        doNotApplyToNewOrders: true,
        appliedTo: ['8-week semaglutide', '8-week tirzepatide'],
        structure: '4-week supply with 1 refill, second fill placed manually by Operations',
        trigger: 'A Belmar-specific 8-week charge code flagged the order for Ops.',
        opsTriggeredAt: 'Week 3',
        whyRetained: 'A patient dispensed under this structure is still working through ' +
                     'it. Ops and Finance need the old shape to answer questions about ' +
                     'those orders. It is not a live workflow.'
      },

      /* ── TRANSITION ────────────────────────────────────────────────────────
         Both structures are live at once for a period. This block exists so a
         provider or Ops person can tell which patient is on which. */
      transition: {
        active: true,
        decision: 'Patients already dispensed under the split fill finish that 8-week ' +
                  'cycle on the old structure. They convert to the single fill at their ' +
                  'next 8-week order, not mid-cycle.',
        decidedBy: 'Don',
        decidedOn: '2026-09-05',
        appliesTo: 'California Belmar patients on the 8-week program',
        newStarts: 'Any 8-week order placed on or after 2026-09-05 is a single fill.',
        opsAction: 'Operations still owes a second fill to every patient whose first ' +
                   '4-week Belmar fill went out before 2026-09-05. Do not cancel those ' +
                   'second fills. Stop placing new ones once the backlog clears.',
        providerScript: 'A California patient starting the 8-week program now receives ' +
                        'their full eight weeks in one shipment. A patient who started ' +
                        'before the change still has a second shipment coming and does ' +
                        'not need to request it.',
        endsWhen: 'The last pre-change second fill has shipped. Operations closes this ' +
                  'block and sets active to false.'
      }
    },

    farmakeio: {
      key: 'farmakeio',
      name: 'FarmaKeio Pharmacy',
      abbrev: 'FKO',
      color: '#EF6C00',
      type: 'compounding',
      visibility: 'provider',
      status: 'active',
      statusNote: 'Used for two groups only. (1) Arkansas: injectable semaglutide and ' +
                  'tirzepatide, and oral semaglutide 1 mg, because Belmar cannot collect payment ' +
                  'for Arkansas prescriptions. (2) The B-6 exception: a patient in a Belmar state ' +
                  'who cannot have B-12 (semaglutide) or L-carnitine (tirzepatide), with the reason ' +
                  'documented. Everyone else goes to Premier or Belmar.',
      /* History. FarmaKeio left GLP-1 in every state on 2026-10-22 (Premier now
         carries B-6) and came back for Arkansas alone on 2026-10-28. The routing
         rule is what limits it to Arkansas; checkPharmacyForState answers
         'Do not send to FarmaKeio' everywhere else. */
      arkansasOnly: {
        since: '2026-10-28',
        decidedBy: 'Don Stevenson',
        reason: 'Belmar cannot collect payment from KORB for Arkansas prescriptions; ' +
                'Arkansas only lets it collect from the patient.',
        previouslyRetiredOn: '2026-10-22'
      },
      /* FILLED BY hydrate() FROM korb-pharmacies.js. */
      preferredStates: [],
      /* FILLED BY hydrate() FROM korb-pharmacies.js. Editing this does nothing. */
      shipsTo: [],
      /* FILLED BY hydrate(). Everything outside the GLP-1 footprint, whether that
         is a licensure exclusion or the program being retired. */
      hardExcludes: [],
      shipsToNote: 'Ships to 48 states plus DC. FarmaKeio does not ship to California or, ' +
                   'since 2026-10-12, North Carolina. ' +
                   'Previously: Ships to 49 states plus DC. California is the single state FarmaKeio ' +
                   'will not ship to, and that cannot be overridden. From 2026-10-16 FarmaKeio ' +
                   'is the default only where Premier cannot ship, and the backup in every ' +
                   'Premier state except NC.',
      address: 'FarmaKeio Pharmacy, 1736 N Greenville Ave, Richardson, TX 75081',
      orderVia: 'Tebra Compound',
      billing: 'Bill to KORB Health Group, ship to patient',
      notes: [
        'Products ship as a HOME KIT that includes syringes and supplies.',
        'Compounded with pyridoxine (B-6) for nausea prevention, not B-12.',
        'Semaglutide is a single concentration (2.5 mg/25 mg per mL). Dose is set by ' +
        'volume; the only variable on the Rx is how many mL.',
        'Tirzepatide is a single concentration (18 mg/25 mg per mL).'
      ]
    },

    greenwich: {
      key: 'greenwich',
      name: 'Greenwich Pharmacy',
      abbrev: 'GWP',
      color: '#2E7D32',
      type: 'compounding',
      visibility: 'provider',
      status: 'glp1-retired',
      statusNote: 'RETIRED IN EVERY PROGRAM as of 2026-11-25, after the Greenwich Rx ' +
                  'recall of compounded sterile products on 2026-11-20. GLP-1 was ' +
                  'already retired here on 2026-09-11 and all tirzepatide moved to ' +
                  'Belmar. Send nothing here, GLP-1 or peptide, new or established.',
      glp1Retired: {
        retired: true,
        retiredOn: '2026-09-11',
        movesTo: 'belmar',
        decidedBy: 'Don Stevenson',
        reason: 'Greenwich stopped shipping to California, which removed the last ' +
                'reason to keep a second tirzepatide route open. Rather than carve ' +
                'California out, the whole Greenwich GLP-1 line is retired and every ' +
                'tirzepatide patient moves to Belmar.',
        opsAction: 'Move every established Greenwich tirzepatide patient to Belmar at ' +
                   'their next fill, California first. Place no further Greenwich GLP-1 ' +
                   'orders.'
      },
      /* FILLED BY hydrate() FROM korb-pharmacies.js. */
      preferredStates: [],
      /* FILLED BY hydrate() FROM korb-pharmacies.js. Editing this does nothing. */
      shipsTo: [],
      /* FILLED BY hydrate(). Everything outside the GLP-1 footprint, whether that
         is a licensure exclusion or the program being retired. */
      hardExcludes: [],
      shipsToNote: 'Irrelevant: Greenwich is retired in every program as of 2026-11-25 ' +
                   'and fills nothing for KORB anywhere.',
      address: 'Greenwich Rx, 9733 FM 2920 Rd, Suite 100, Tomball, TX 77375',
      orderVia: 'Tebra Compound',
      orderViaNote: 'Moved from MDToolbox to Tebra Compound. MDToolbox is being turned ' +
                    'off at the end of August 2026.',
      billing: 'Bill to KORB Health Group, ship to patient',
      bud: '90 days',
      notes: [
        'Ships FedEx next-day only, Monday through Thursday. Patient should receive ' +
        'within three business days of order.',
        'The patient does not receive a shipping confirmation from the pharmacy.',
        'Ships in disposable coolers with ice packs in summer, Kangaroo Pouch Mailers ' +
        'the rest of the year.',
        'Will NOT accept a do-not-fill date.',
        'B-12 only. No other added formulations.',
        'Patient is automatically shipped a 10-pack of 50-unit insulin syringes.',
        'Ordering 4 mL on the prescription ships two 2 mL vials.',
        'Dose is set by concentration, not volume.',
        'HISTORICAL \u2014 every Greenwich GLP-1 dose was exactly 50 units in a 50-unit ' +
        'syringe, and the 100-UNIT SYRINGE callout used for Functional Health peptides ' +
        'was deliberately kept off those sigs. Greenwich GLP-1 ended 2026-09-11; this ' +
        'is here for anyone reading an order placed before then. It says nothing about ' +
        'peptide sigs, which do follow the FH&L syringe rule.',
        'Send nothing here, peptide or otherwise, in any state: retired 2026-11-25 ' +
        'after the recall of 2026-11-20.'
      ]
    },

    lillydirect: {
      key: 'lillydirect',
      name: 'LillyDirect',
      color: '#C62828',
      type: 'manufacturer-direct',
      visibility: 'provider',
      status: 'active',
      preferredStates: [],
      shipsTo: [],
      hardExcludes: [],
      orderVia: 'Tebra Standard prescription (NOT Tebra Compound)',
      billing: 'Patient pays the manufacturer program directly. See brandRules.',
      notes: [
        'Cash-pay, direct-to-patient. Dispensing, payment, shipping and delivery ' +
        'are managed by the manufacturer. KORB does not manage fulfillment.',
        'Carries Zepbound KwikPen and Foundayo (orforglipron) oral tablets.',
        'Not a KORB compounding pharmacy. Provider-side only.'
      ]
    },

    novocare: {
      key: 'novocare',
      name: 'NovoCare',
      color: '#00695C',
      type: 'manufacturer-direct',
      visibility: 'provider',
      status: 'active',
      preferredStates: [],
      shipsTo: [],
      hardExcludes: [],
      orderVia: 'Tebra Standard prescription (NOT Tebra Compound)',
      billing: 'Patient pays the manufacturer program directly. See brandRules.',
      notes: [
        'Cash-pay manufacturer program. KORB does not manage fulfillment.',
        'Carries the Wegovy pen and the Wegovy oral tablet.',
        'Not a KORB compounding pharmacy. Provider-side only.'
      ]
    },

    local_pharmacy: {
      key: 'local_pharmacy',
      name: 'Patient\u2019s local pharmacy',
      color: '#455A64',
      type: 'retail',
      visibility: 'provider',
      status: 'active',
      brandOnly: true,
      preferredStates: [],
      shipsTo: [],
      hardExcludes: [],
      orderVia: 'Tebra Standard prescription (NOT Tebra Compound)',
      billing: 'Patient pays the pharmacy directly. See brandRules.',
      notes: [
        'BRAND-NAME PRODUCTS ONLY. Compounded products cannot be sent here.',
        'Available on patient request, under the same brand rules.',
        'KORB will not re-send a prescription between pharmacies to find a lower ' +
        'price. The patient compares pricing before asking for the prescription.'
      ]
    }
  },

  /* ── BRAND-NAME RULES ────────────────────────────────────────────────────
     Apply to every brand-name pathway regardless of channel: LillyDirect,
     NovoCare, or the patient's local pharmacy. */
  brandRules: {
    /* A STATE IS ON THIS LIST BECAUSE KORB HAS A PRACTICE ADDRESS THERE.
       LillyDirect and NovoCare ask for a KORB practice address in the
       patient's state, and KORB holds one in only a few. availableStates and
       practiceAddresses must name exactly the same states; selfCheck fails if
       they do not. Addresses come from the office records in korb-licensing
       (korb-states.js, states.<XX>.office), Don 2026-10-02. Lease terms,
       costs and the provider each lease was taken for stay in that private
       repo - this one is public.

       Nevada added 2026-10-02. Don confirmed the same day that the Nevada
       providers hold their Board of Pharmacy Prescribe Registration (NRS
       639.2351), one renewing, and have been prescribing there; the
       licensing record had simply not caught up. AZ, IL and MO are left off
       because those leases have ended (Don, 2026-10-02). NJ and NY have
       ended too. CA removed 2026-12-17: the California office address is
       closing (Don). */
    availableStates: ['TX', 'AL', 'WI', 'NV'],
    availableStatesNote:
      'Brand-name GLP-1 through the manufacturer programs is only available in states ' +
      'where KORB has a practice address for LillyDirect or NovoCare. ' +
      'This is a program limit, not a shipping limit \u2014 do not offer a brand pathway ' +
      'to a patient in any other state.',
    practiceAddressNote:
      'LillyDirect and NovoCare require a KORB practice address in the patient\u2019s ' +
      'state. Give the address for the state the patient lives in.',
    practiceAddresses: {
      TX: { address: '6801 N Capital of Texas Hwy, Suite 100, Austin, TX 78731' },
      AL: { address: '445 Dexter Avenue, Suite 4050, Montgomery, AL 36104' },
      WI: { address: '11 Scott St, 1st Floor, Wausau, WI 54403' },
      NV: { address: '9805 Double R Blvd, Suite 300, Reno, NV 89521' }
    },
    orderVia: 'Tebra Standard prescription (NOT Tebra Compound)',
    billing: 'Patient pays the manufacturer program or the local pharmacy directly.',
    noPriorAuth: true,
    noCoupons: true,
    patientResponsibility:
      'KORB does not complete insurance prior authorizations and does not handle ' +
      'coupons or manufacturer savings cards. The patient is responsible for ' +
      'checking pricing, coverage and every other aspect of the medication.',
    localPharmacyAllowed: true,
    noPharmacyShopping:
      'A brand prescription can be sent to the patient\u2019s local pharmacy on request, ' +
      'under the same rules. KORB will not re-send a prescription between pharmacies ' +
      'to chase a lower price. The patient does that comparison before ordering.'
  },

  /* ── CLINICAL BOILERPLATE ────────────────────────────────────────────────
     Identical in all eight pharmacy documents. Stated once here. */
  clinical: {

    programName: 'Metabolic Health & Weight Loss Program',
    visitCadence: 'Every 4 to 8 weeks',

    indications: [
      'Weight loss',
      'Medically driven weight loss',
      'Increased energy',
      'Better sleep',
      'Improved mental health',
      'Improved cardiovascular health'
    ],

    candidateCriteria: {
      /* Don, 2026-09-06. KORB sees adults only. Stated here rather than left
         implicit, because these molecules carry approved adolescent indications
         (semaglutide from age 12) and a provider reading an approval list with no
         age line has nothing telling them KORB's scope is narrower. */
      age: 'Adults 18 years and older. KORB does not treat patients under 18.',
      bmi: [
        'BMI greater than 25 is overweight',
        'BMI greater than 30 is obese'
      ],
      /* RETIRED 2026-09-05. This list is semaglutide's and it was shared by every
         drug, which is how the Belmar tirzepatide document came to carry semaglutide's
         indications. Each monograph now holds its own. Kept only so an older consumer
         does not throw; the renderer deliberately skips it. DO NOT render this. */
      fdaApprovedRetired: true,
      fdaApproved: [
        'Weight loss',
        'Type 2 diabetes',
        'Prevention of cardiovascular death, myocardial infarction and stroke in ' +
        'adults with established cardiovascular disease who are overweight or obese'
      ],
      diabetesNote:
        'KORB treats weight loss. Patients who are diabetic or pre-diabetic are ' +
        'acceptable. The patient must continue diabetes management with their PCP \u2014 ' +
        'KORB does not manage diabetes and does not order or monitor labs for it.'
    },

    contraindications: [
      'Personal or family history of medullary thyroid carcinoma (MTC)',
      'Multiple endocrine neoplasia syndrome type 2 (MEN2)',
      'Hypersensitivity to the active drug or any component of the formulation',
      'Current pregnancy, breastfeeding, or planning pregnancy',
      'Active gallbladder disease or history of gallbladder-related surgical complications',
      'History of pancreatitis (use with caution)',
      'Severe gastrointestinal disorders such as gastroparesis',
      'Severe renal impairment (eGFR below 30 mL/min/1.73 m²)',
      'Uncontrolled diabetic retinopathy (primarily relevant in type 2 diabetes)'
    ],

    sideEffects: {
      common: [
        'Pain, redness or swelling at the injection site',
        'Nausea and vomiting',
        'Diarrhea',
        'Stomach pain',
        'Constipation',
        'Low appetite',
        'Headaches',
        'Dizziness'
      ],
      lessCommon: [
        'Pancreatitis',
        'Gastroparesis',
        'Bowel obstruction',
        'Gallstone attacks'
      ]
    },

    counseling: [
      'Gastrointestinal side effects are most common during dose escalation.',
      'Slower titration or holding at the current dose may improve tolerability.',
      'Instruct the patient to report persistent, severe or worsening symptoms.',
      'New or severe symptoms may require dose adjustment, temporary hold, or discontinuation.',
      'Vials are good for 28 days from first use regardless of the pharmacy BUD. ' +
      'Counsel the patient to discard at 28 days even if medication remains.'
    ]
  },

// ── DRUG MONOGRAPHS ────────────────────────────────────────────────────────
//  Deep clinical reference, one entry per molecule. Mirrors the structure of the
//  Functional Health clinician reference.
//
//  IMPORTANT DIFFERENCE FROM THE PEPTIDE PROGRAM: semaglutide and tirzepatide are
//  FDA-approved molecules with large randomised trial evidence. The peptides in
//  Functional Health are not. Do not carry the "investigational, preclinical only"
//  framing across. What IS off-label here is the COMPOUNDED preparation, not the
//  molecule, and that distinction should be stated accurately to patients.
  monographs: {

    semaglutide: {
      drug: 'semaglutide',
      /* Supplied by Don 2026-09-05. Five of the six he listed. The sixth - chronic
         weight management in adolescents - is CLOSED, not pending: Don confirmed on
         2026-09-06 that KORB treats adults 18 and older only, so the adolescent
         indication is deliberately absent and stays absent. The adults-only rule is
         stated positively in clinical.candidateCriteria.age rather than left as an
         omission a reader has to notice. */
      indications: [
        'Chronic weight management and long-term maintenance of weight reduction in ' +
        'adults with obesity, or overweight with at least one weight-related comorbid condition',
        'Improvement of glycemic control in adults with type 2 diabetes mellitus',
        'Reduction of cardiovascular risk in adults with type 2 diabetes and ' +
        'established cardiovascular disease',
        'Reduction of kidney disease progression and cardiovascular death in adults ' +
        'with type 2 diabetes and chronic kidney disease',
        'Treatment of noncirrhotic MASH with moderate-to-advanced liver fibrosis ' +
        '(F2-F3) in adults'
      ],
      indicationsSource: 'Don, 2026-09-05',
      /* Don, 2026-09-05: applies to BOTH molecules. The indication list is what the
         molecule is approved for; it is not what KORB treats. Rendered directly
         beneath the indications on every document so the two are never read apart. */
      korbScope:
        'KORB treats weight loss only. Every other indication above stays with the ' +
        'patient\'s PCP or specialist - KORB does not manage type 2 diabetes, ' +
        'cardiovascular risk, chronic kidney disease or MASH, and does not order or ' +
        'monitor labs for them. A patient carrying one of those diagnoses is ' +
        'acceptable on the weight-loss program provided that care continues elsewhere.',
      title: 'Semaglutide \u2014 GLP-1 receptor agonist',
      definition:
        'Long-acting glucagon-like peptide-1 (GLP-1) receptor agonist. A 31-amino-acid ' +
        'analogue with roughly 94% homology to human GLP-1, acylated with a C18 fatty ' +
        'diacid that binds albumin and extends the half-life to about one week, allowing ' +
        'once-weekly dosing. FDA-approved as Ozempic and Rybelsus for type 2 diabetes and ' +
        'as Wegovy for chronic weight management.',
      mechanism: [
        'Agonises the GLP-1 receptor.',
        'Glucose-dependent insulin secretion from pancreatic beta cells.',
        'Suppression of inappropriate glucagon release.',
        'Slowed gastric emptying, which prolongs satiety.',
        'Direct action on hypothalamic appetite centres, principally the arcuate nucleus, ' +
        'reducing hunger and energy intake.',
        'Insulin release is glucose-dependent, so hypoglycaemia risk is low as monotherapy.'
      ],
      evidence: [
        'Strong randomised evidence \u2014 for the BRANDED product.',
        'STEP 1: mean weight loss near 15% of body weight at 68 weeks, against roughly 2.4% on placebo.',
        'SELECT: significant reduction in major adverse cardiovascular events in adults with ' +
        'overweight or obesity and established cardiovascular disease, without diabetes.',
        'Weight regain is common after discontinuation. Raise this at the start rather than ' +
        'letting it become a later surprise.'
      ],
      absoluteContraindications: [
        'Personal or family history of medullary thyroid carcinoma (MTC)',
        'Multiple endocrine neoplasia syndrome type 2 (MEN2)',
        'Known hypersensitivity to semaglutide or any component of the formulation',
        'Pregnancy, breastfeeding, or planning pregnancy',
        'Active or suspected pancreatitis \u2014 stop and refer for same-day evaluation. If ' +
        'pancreatitis is confirmed on any GLP-1, do not restart it or switch to another'
      ],
      cautions: [
        'History of pancreatitis \u2014 avoid if the episode happened on a GLP-1, was ' +
        'recurrent, unexplained or chronic, or its cause persists (ongoing alcohol use, ' +
        'triglycerides above 500 mg/dL). One episode with a resolved cause (gallstones ' +
        'after cholecystectomy, sustained abstinence, triglycerides controlled) may be ' +
        'considered with documented shared decision-making. Do not check lipase in a ' +
        'patient without symptoms',
        'Gastroparesis or other significant gastrointestinal motility disorder',
        'Active gallbladder disease or prior gallbladder-related surgical complications',
        'Severe renal impairment (eGFR below 30 mL/min/1.73 m\u00b2)',
        'Diabetic retinopathy \u2014 rapid glycaemic improvement can transiently worsen it',
        'History of suicidal ideation or active depression \u2014 no causal link has been ' +
        'established in regulatory review, but monitor and ask'
      ],
      interactions: [
        'Delayed gastric emptying can alter absorption of concomitant oral medication. ' +
        'Use caution with narrow-therapeutic-index drugs such as levothyroxine and warfarin.',
        'Insulin and sulfonylureas: additive hypoglycaemia risk. Dose reduction of the ' +
        'concomitant agent is often required. Coordinate with the prescribing PCP.',
        'Alcohol may increase hypoglycaemia risk and worsen gastrointestinal side effects.',
        'ANAESTHESIA AND PROCEDURES: delayed gastric emptying raises aspiration ' +
        'risk under sedation. HOLD for 7 days (one week) before an elective ' +
        'procedure requiring sedation, or for whatever longer period the ' +
        'anaesthesia team or the surgeon\'s office requires - their instruction ' +
        'takes precedence over this one. Tell the patient to disclose GLP-1 use to ' +
        'any surgeon, proceduralist or anaesthetist.',
        'Other GLP-1 receptor agonists: do not combine. Concomitant use is not recommended.'
      ],
      monitoring: [
        'Weight and BMI at each visit',
        'Ask about blood pressure \u2014 monitored by the PCP, not measured by KORB',
        'Ask about recent HbA1c or glucose if diabetic \u2014 ordered by the PCP, not by KORB',
        'Gastrointestinal tolerance, especially through dose escalation',
        'Abdominal pain that is severe or radiates to the back \u2014 assess for pancreatitis',
        'Right-upper-quadrant pain \u2014 assess for gallbladder disease',
        'Mood and mental health',
        'Lean mass preservation \u2014 protein intake and resistance training',
        'Injection site and adherence'
      ],
      counselingScript:
        'Semaglutide works on the same pathway as a hormone your body already makes. It ' +
        'slows how quickly your stomach empties and reduces appetite signalling, so you ' +
        'feel full sooner and stay full longer. Nausea is the most common side effect and ' +
        'is usually worst in the first days after a dose increase. This is a compounded ' +
        'preparation rather than the brand-name product. Weight tends to come back if the ' +
        'medication stops, so we should talk about this as a long-term plan rather than a ' +
        'short course. Tell any surgeon or anaesthetist that you are taking this.',
      attestation:
        'Patient counseled on semaglutide as a GLP-1 receptor agonist for chronic weight ' +
        'management, including that a compounded preparation is being dispensed rather ' +
        'than the FDA-approved branded product. Mechanism, expected time course, ' +
        'gastrointestinal side effects during titration, pancreatitis and gallbladder ' +
        'warning signs, the need to disclose GLP-1 use before any procedure requiring ' +
        'sedation, likelihood of weight regain on discontinuation, and the monitoring and ' +
        'follow-up plan were reviewed. Patient verbalized understanding and consented to ' +
        'proceed.',
      icd10: {
        note: 'DOCUMENTATION ONLY \u2014 NOT BILLING. Select the code matching the documented presentation.',
        primary: ['E66.9 \u2014 Obesity, unspecified',
                  'E66.01 \u2014 Morbid (severe) obesity due to excess calories',
                  'E66.3 \u2014 Overweight'],
        secondary: ['Z68.\u2013 \u2014 Body mass index (add the matching BMI code)',
                    'Z71.3 \u2014 Dietary counseling and surveillance',
                    'Z72.3 \u2014 Lack of physical exercise']
      }
    },

    tirzepatide: {
      drug: 'tirzepatide',
      title: 'Tirzepatide \u2014 dual GIP and GLP-1 receptor agonist',
      /* Supplied by Don 2026-09-05. The Belmar tirzepatide source document carried
         semaglutide's indication list, which is how this surfaced - a provider
         reading the tirzepatide document was reading the wrong drug's indications.
         Stored here so every generated tirzepatide document renders the same four
         and none of them inherits semaglutide's by accident. */
      indications: [
        'Chronic weight management in adults with obesity (BMI >= 30 kg/m2), or ' +
        'overweight (BMI >= 27 kg/m2) with at least one weight-related comorbid condition',
        'Long-term maintenance of weight reduction',
        'Improvement of glycemic control in patients with type 2 diabetes mellitus',
        'Treatment of moderate-to-severe obstructive sleep apnea in adults with obesity'
      ],
      indicationsSource: 'Don, 2026-09-05',
      /* Don, 2026-09-05: same rule as semaglutide. */
      korbScope:
        'KORB treats weight loss only. Every other indication above stays with the ' +
        'patient\'s PCP or specialist - KORB does not manage type 2 diabetes or ' +
        'obstructive sleep apnea, and does not order or monitor labs for them. A ' +
        'patient carrying one of those diagnoses is acceptable on the weight-loss ' +
        'program provided that care continues elsewhere.',
      definition:
        'A 39-amino-acid synthetic peptide based on the native GIP sequence, engineered to ' +
        'agonise both the glucose-dependent insulinotropic polypeptide (GIP) receptor and ' +
        'the GLP-1 receptor. A C20 fatty diacid moiety extends the half-life to roughly ' +
        'five days, allowing once-weekly dosing. FDA-approved as Mounjaro for type 2 ' +
        'diabetes and as Zepbound for chronic weight management and obstructive sleep ' +
        'apnoea in adults with obesity.',
      mechanism: [
        'Dual incretin agonism \u2014 both the GIP and the GLP-1 receptor.',
        'GLP-1 component: glucose-dependent insulin secretion, glucagon suppression, delayed ' +
        'gastric emptying, central appetite reduction.',
        'GIP component: enhanced insulin secretion and improved insulin sensitivity in adipose tissue.',
        'GIP agonism may also blunt the nausea seen with GLP-1 activity alone, one proposed ' +
        'reason tolerability holds up at higher relative efficacy.'
      ],
      evidence: [
        'SURMOUNT-1: mean weight loss around 20% of body weight at 15 mg over 72 weeks \u2014 the ' +
        'largest effect seen with a pharmacological agent in this class.',
        'SURPASS programme: glycaemic efficacy in type 2 diabetes, generally exceeding ' +
        'semaglutide in head-to-head comparison.',
        'SURMOUNT-OSA: supported the obstructive sleep apnoea indication.',
        'As with semaglutide, weight regain after discontinuation is well documented.'
      ],
      absoluteContraindications: [
        'Personal or family history of medullary thyroid carcinoma (MTC)',
        'Multiple endocrine neoplasia syndrome type 2 (MEN2)',
        'Known hypersensitivity to tirzepatide or any component of the formulation',
        'Pregnancy, breastfeeding, or planning pregnancy',
        'Active or suspected pancreatitis \u2014 stop and refer for same-day evaluation. If ' +
        'pancreatitis is confirmed on any GLP-1, do not restart it or switch to another'
      ],
      cautions: [
        'History of pancreatitis \u2014 avoid if the episode happened on a GLP-1, was ' +
        'recurrent, unexplained or chronic, or its cause persists (ongoing alcohol use, ' +
        'triglycerides above 500 mg/dL). One episode with a resolved cause (gallstones ' +
        'after cholecystectomy, sustained abstinence, triglycerides controlled) may be ' +
        'considered with documented shared decision-making. Do not check lipase in a ' +
        'patient without symptoms',
        'Gastroparesis or other significant gastrointestinal motility disorder',
        'Active gallbladder disease or prior gallbladder-related surgical complications',
        'Severe renal impairment (eGFR below 30 mL/min/1.73 m\u00b2)',
        'Diabetic retinopathy \u2014 rapid glycaemic improvement can transiently worsen it',
        'History of suicidal ideation or active depression \u2014 monitor and ask'
      ],
      interactions: [
        'ORAL CONTRACEPTIVES: tirzepatide reduces the effectiveness of oral hormonal ' +
        'contraception. Advise a non-oral method, or add a barrier method, for four weeks ' +
        'after initiation and for four weeks after each dose increase. This is specific to ' +
        'tirzepatide and is easy to miss.',
        'Delayed gastric emptying can alter absorption of concomitant oral medication. ' +
        'Use caution with narrow-therapeutic-index drugs such as levothyroxine and warfarin.',
        'Insulin and sulfonylureas: additive hypoglycaemia risk. Dose reduction of the ' +
        'concomitant agent is often required. Coordinate with the prescribing PCP.',
        'Alcohol may increase hypoglycaemia risk and worsen gastrointestinal side effects.',
        'ANAESTHESIA AND PROCEDURES: delayed gastric emptying raises aspiration ' +
        'risk under sedation. HOLD for 7 days (one week) before an elective ' +
        'procedure requiring sedation, or for whatever longer period the ' +
        'anaesthesia team or the surgeon\'s office requires - their instruction ' +
        'takes precedence over this one. Tell the patient to disclose GLP-1 use to ' +
        'any surgeon, proceduralist or anaesthetist.',
        'Other GLP-1 or dual incretin agonists: do not combine.'
      ],
      monitoring: [
        'Weight and BMI at each visit',
        'Ask about blood pressure \u2014 monitored by the PCP, not measured by KORB',
        'Ask about recent HbA1c or glucose if diabetic \u2014 ordered by the PCP, not by KORB',
        'Gastrointestinal tolerance, especially through dose escalation',
        'Abdominal pain that is severe or radiates to the back \u2014 assess for pancreatitis',
        'Right-upper-quadrant pain \u2014 assess for gallbladder disease',
        'Contraceptive method if the patient uses oral hormonal contraception',
        'Mood and mental health',
        'Lean mass preservation \u2014 protein intake and resistance training',
        'Injection site and adherence'
      ],
      counselingScript:
        'Tirzepatide works on two gut hormone pathways rather than one, which is why it ' +
        'tends to produce more weight loss than semaglutide. It slows stomach emptying and ' +
        'reduces appetite. Nausea is the most common side effect and is usually worst in ' +
        'the days after a dose increase. This is a compounded preparation rather than the ' +
        'brand-name product. If you take a birth control pill, it may not work as reliably ' +
        'for four weeks after we start and after each dose increase, so use a backup ' +
        'method. Weight tends to come back if the medication stops. Tell any surgeon or ' +
        'anaesthetist that you are taking this.',
      attestation:
        'Patient counseled on tirzepatide as a dual GIP/GLP-1 receptor agonist for chronic ' +
        'weight management, including that a compounded preparation is being dispensed ' +
        'rather than the FDA-approved branded product. Mechanism, expected time course, ' +
        'gastrointestinal side effects during titration, pancreatitis and gallbladder ' +
        'warning signs, reduced oral contraceptive effectiveness with the recommended ' +
        'backup precautions, the need to disclose use before any procedure requiring ' +
        'sedation, likelihood of weight regain on discontinuation, and the monitoring and ' +
        'follow-up plan were reviewed. Patient verbalized understanding and consented to ' +
        'proceed.',
      icd10: {
        note: 'DOCUMENTATION ONLY \u2014 NOT BILLING. Select the code matching the documented presentation.',
        primary: ['E66.9 \u2014 Obesity, unspecified',
                  'E66.01 \u2014 Morbid (severe) obesity due to excess calories',
                  'E66.3 \u2014 Overweight'],
        secondary: ['Z68.\u2013 \u2014 Body mass index (add the matching BMI code)',
                    'G47.33 \u2014 Obstructive sleep apnea (if documented and relevant)',
                    'Z71.3 \u2014 Dietary counseling and surveillance',
                    'Z72.3 \u2014 Lack of physical exercise']
      }
    },

    orforglipron: {
      drug: 'orforglipron',
      title: 'Orforglipron \u2014 oral non-peptide GLP-1 receptor agonist',
      /* Supplied by Don 2026-09-06. Before this, Foundayo rendered with no
         Indications section at all. Narrower than semaglutide's and tirzepatide's -
         weight management only, no diabetes or cardiovascular claim - which is
         consistent with the agent being the newest in the program. */
      indications: [
        'Reduction of excess body weight in adults with obesity',
        'Reduction of excess body weight in adults with overweight who have at least ' +
        'one weight-related comorbid condition',
        'Long-term maintenance of weight reduction',
        'Used in combination with a reduced-calorie diet and increased physical activity'
      ],
      indicationsSource: 'Don, 2026-09-06',
      /* Same rule as the other two molecules. Stated even though this list is
         already weight-only, so the three documents read identically and a provider
         is never left inferring scope from which note happens to be present. */
      korbScope:
        'KORB treats weight loss. The indications above are the approved uses of the ' +
        'molecule and are not a list of conditions KORB manages - any other diagnosis ' +
        'the patient carries stays with their PCP or specialist, and KORB does not ' +
        'order or monitor labs for it. Adults 18 and older only.',
      dataFreshnessFlag:
        'NEWEST AGENT IN THE PROGRAM. This monograph is the least certain in this document. ' +
        'Verify against the current FDA prescribing information before relying on any ' +
        'specific claim, particularly dosing intervals, contraindications and interactions.',
      definition:
        'A small-molecule, non-peptide GLP-1 receptor agonist taken orally once daily. ' +
        'Because it is not a peptide, it does not require the absorption enhancer that ' +
        'oral semaglutide depends on, and it is taken without the empty-stomach and ' +
        'water-volume restrictions that apply to oral semaglutide.',
      mechanism: [
        'Binds and activates the GLP-1 receptor as a small molecule rather than a peptide analogue.',
        'Glucose-dependent insulin secretion and glucagon suppression.',
        'Slowed gastric emptying and central appetite reduction, as with the class.',
        'Not a peptide, so it needs no absorption enhancer and carries none of the ' +
        'empty-stomach or water-volume restrictions that apply to oral semaglutide.'
      ],
      evidence: [
        'Supported by the phase 3 programme in obesity and type 2 diabetes.',
        'Evidence base is smaller and shorter than for semaglutide or tirzepatide, simply ' +
        'because the agent is newer.',
        'Long-term outcome data are correspondingly limited.'
      ],
      absoluteContraindications: [
        'Personal or family history of medullary thyroid carcinoma (MTC)',
        'Multiple endocrine neoplasia syndrome type 2 (MEN2)',
        'Known hypersensitivity to orforglipron or any component of the formulation',
        'Pregnancy, breastfeeding, or planning pregnancy',
        'Active or suspected pancreatitis \u2014 stop and refer for same-day evaluation. If ' +
        'pancreatitis is confirmed on any GLP-1, do not restart it or switch to another'
      ],
      cautions: [
        'History of pancreatitis \u2014 avoid if the episode happened on a GLP-1, was ' +
        'recurrent, unexplained or chronic, or its cause persists (ongoing alcohol use, ' +
        'triglycerides above 500 mg/dL). One episode with a resolved cause (gallstones ' +
        'after cholecystectomy, sustained abstinence, triglycerides controlled) may be ' +
        'considered with documented shared decision-making. Do not check lipase in a ' +
        'patient without symptoms',
        'Gastroparesis or other significant gastrointestinal motility disorder',
        'Active gallbladder disease',
        'Severe renal impairment',
        'History of suicidal ideation or active depression \u2014 monitor and ask'
      ],
      interactions: [
        'Delayed gastric emptying can alter absorption of concomitant oral medication.',
        'Insulin and sulfonylureas: additive hypoglycaemia risk.',
        'ANAESTHESIA AND PROCEDURES: the same rule as the injectable GLP-1 agents. ' +
        'HOLD for 7 days (one week) before an elective procedure requiring ' +
        'sedation, or for whatever longer period the anaesthesia team or the ' +
        'surgeon\'s office requires - their instruction takes precedence. The ' +
        'patient must disclose use before any procedure requiring sedation.',
        'Other GLP-1 receptor agonists: do not combine.',
        'Verify the current prescribing information \u2014 the interaction profile for this ' +
        'agent is less established than for the older molecules.'
      ],
      monitoring: [
        'Weight and BMI at each visit',
        'Ask about blood pressure \u2014 monitored by the PCP, not measured by KORB',
        'Ask about recent HbA1c or glucose if diabetic \u2014 ordered by the PCP, not by KORB',
        'Gastrointestinal tolerance through titration',
        'Abdominal pain that is severe or radiates to the back \u2014 assess for pancreatitis',
        'Mood and mental health',
        'Lean mass preservation \u2014 protein intake and resistance training',
        'Adherence \u2014 daily dosing is easier to miss than weekly'
      ],
      counselingScript:
        'This is a once-daily tablet that works on the same gut hormone pathway as the ' +
        'injectable medications, but it is a different kind of molecule, so you can take ' +
        'it with or without food and without the water restrictions that apply to some ' +
        'other oral options. Swallow it whole. Nausea is the most common side effect and ' +
        'is usually worst after a dose increase. It is newer than the injectables, so ' +
        'there is less long-term data. Tell any surgeon or anaesthetist that you take it.',
      attestation:
        'Patient counseled on orforglipron as an oral GLP-1 receptor agonist for chronic ' +
        'weight management. Mechanism, once-daily administration, expected time course, ' +
        'gastrointestinal side effects during titration, pancreatitis warning signs, the ' +
        'more limited long-term evidence base relative to the injectable agents, the need ' +
        'to disclose use before any procedure requiring sedation, and the monitoring and ' +
        'follow-up plan were reviewed. Patient verbalized understanding and consented to ' +
        'proceed.',
      icd10: {
        note: 'DOCUMENTATION ONLY \u2014 NOT BILLING. Select the code matching the documented presentation.',
        primary: ['E66.9 \u2014 Obesity, unspecified',
                  'E66.01 \u2014 Morbid (severe) obesity due to excess calories',
                  'E66.3 \u2014 Overweight'],
        secondary: ['Z68.\u2013 \u2014 Body mass index (add the matching BMI code)',
                    'Z71.3 \u2014 Dietary counseling and surveillance',
                    'Z72.3 \u2014 Lack of physical exercise']
      }
    }
  },

  /* Applies across every GLP-1 agent, regardless of molecule or pharmacy. */
  escalation: {
    hardStop: [
      'Suspected pancreatitis \u2014 severe persistent abdominal pain, often radiating to the ' +
      'back, with or without vomiting. Stop the medication and evaluate.',
      'Hypersensitivity or anaphylaxis-type reaction.',
      'Pregnancy identified or confirmed.',
      'Medullary thyroid carcinoma or MEN2 identified at any point.',
      'Persistent severe vomiting with dehydration or acute kidney injury.'
    ],
    flagAndReassess: [
      'Gastrointestinal side effects that do not settle within two weeks of a dose increase ' +
      '\u2014 hold at the current dose or step back rather than pushing forward.',
      'Right-upper-quadrant pain, or gallstone symptoms.',
      'Rapid or excessive weight loss, or loss of lean mass.',
      'New or worsening depression, or any mention of suicidal thoughts.',
      'Worsening retinopathy in a diabetic patient during rapid glycaemic improvement.',
      'Plateau with no further response at the maximum tolerated dose \u2014 reassess the plan ' +
      'rather than continuing indefinitely.',
      'Patient scheduled for surgery or a procedure requiring sedation \u2014 coordinate holding.'
    ]
  },

  /* WADA does not currently prohibit GLP-1 receptor agonists, unlike the growth
     hormone secretagogues in the Functional Health program. The athlete hard stop
     that applies there does NOT transfer here. Verify current status if a
     competitive athlete is being considered. */
  athleteNote:
    'GLP-1 receptor agonists are not currently on the WADA prohibited list, so the athlete ' +
    'hard stop used in the Functional Health peptide program does not apply to this ' +
    'program. Confirm current WADA status before treating a tested competitive athlete.',

  /* ── PRODUCTS ────────────────────────────────────────────────────────────
     One entry per pharmacy + drug + formulation. Prescribing fields follow the
     Functional Health layout exactly, in Tebra Compound order:
       Drug Formulation, Name, Allow Substitution, Quantity, Unit, Refill,
       Days Supply, Patient Instructions, Reason for Compounding,
       Pharmacy Instructions.

     QUANTITY IS TOTAL MILLILITRES, not a vial count. Greenwich 15 mg 8-week is
     quantity 4 = two 2 mL vials. Do not "correct" these to vial counts.

     Reviewed line by line and corrected 2026-08-09. Brand-name products further
     down are Tebra STANDARD prescriptions and deliberately do not use this shape.
     ──────────────────────────────────────────────────────────────────────── */
  products: {

    premier_sema: {
      key: 'premier_sema',
      /* What this product carries besides the GLP-1. Shown by the Dose Guide,
         which used to type it in its own table. */
      additive: 'Cyanocobalamin (Vitamin B-12)',
      compounded: true,   // compounded by the pharmacy
      pharmacy: 'premier',
      drug: 'semaglutide',
      label: 'Premier \u2014 Semaglutide / B-12',
      visibility: 'provider',
      route: 'subcutaneous',
      frequency: 'once weekly',
      orderVia: 'Tebra Compound',
      formulation: 'Semaglutide 3 mg / B-12 0.5 mg per mL',
      doses: [
        {
          dose: '0.3 mg', mg: 0.3, units: 10,
          vials4: '0.6 ml', vials8: '0.6 ml x 2',
          vials12: '0.6 ml x 3',
          drugFormulation: 'Semaglutide/B-12 3mg/0.5mg per mL inj',
          supply4: {
            name: 'PREMIER - Semaglutide 0.3 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 0.6,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 0.3 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 4 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          },
          supply8: {
            name: 'PREMIER - Semaglutide 0.3 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 1.2,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 0.3 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 8 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          },
          supply12: {
            name: 'PREMIER - Semaglutide 0.3 mg - 12-Week Supply',
            allowSubstitution: true,
            quantity: 1.8,
            unit: 'ml',
            refill: 0,
            days: 84,
            ptInstructions: '(Include two syringe packs) INJECT 0.3 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 12 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          }
        },
        {
          dose: '0.6 mg', mg: 0.6, units: 20,
          vials4: '1 ml', vials8: '1 ml x 2',
          vials12: '1 ml x 3',
          drugFormulation: 'Semaglutide/B-12 3mg/0.5mg per mL inj',
          supply4: {
            name: 'PREMIER - Semaglutide 0.6 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 1,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 0.6 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 4 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          },
          supply8: {
            name: 'PREMIER - Semaglutide 0.6 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 2,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 0.6 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 8 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          },
          supply12: {
            name: 'PREMIER - Semaglutide 0.6 mg - 12-Week Supply',
            allowSubstitution: true,
            quantity: 3,
            unit: 'ml',
            refill: 0,
            days: 84,
            ptInstructions: '(Include two syringe packs) INJECT 0.6 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 12 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          }
        },
        {
          dose: '1.2 mg', mg: 1.2, units: 40,
          vials4: '0.6 ml x 1 & 1 ml x 1', vials8: '0.6 ml x 2 & 1 ml x 2',
          vials12: '0.6 ml x 3 & 1 ml x 3',
          drugFormulation: 'Semaglutide/B-12 3mg/0.5mg per mL inj',
          supply4: {
            name: 'PREMIER - Semaglutide 1.2 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 1.6,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 1.2 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 4 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          },
          supply8: {
            name: 'PREMIER - Semaglutide 1.2 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 3.2,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 1.2 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 8 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          },
          supply12: {
            name: 'PREMIER - Semaglutide 1.2 mg - 12-Week Supply',
            allowSubstitution: true,
            quantity: 4.8,
            unit: 'ml',
            refill: 0,
            days: 84,
            ptInstructions: '(Include two syringe packs) INJECT 1.2 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 12 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          }
        },
        {
          dose: '1.8 mg', mg: 1.8, units: 60,
          vials4: '2.4 ml', vials8: '2.4 ml x 2',
          vials12: '2.4 ml x 3',
          drugFormulation: 'Semaglutide/B-12 3mg/0.5mg per mL inj',
          supply4: {
            name: 'PREMIER - Semaglutide 1.8 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 2.4,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 1.8 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 4 WEEKS. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          },
          supply8: {
            name: 'PREMIER - Semaglutide 1.8 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 4.8,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 1.8 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 8 WEEKS. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          },
          supply12: {
            name: 'PREMIER - Semaglutide 1.8 mg - 12-Week Supply',
            allowSubstitution: true,
            quantity: 7.2,
            unit: 'ml',
            refill: 0,
            days: 84,
            ptInstructions: '(Include two syringe packs) INJECT 1.8 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 12 WEEKS. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          }
        },
        {
          dose: '2.7 mg', mg: 2.7, units: 90,
          vials4: '3.6 ml', vials8: '3.6 ml x 2',
          vials12: '3.6 ml x 3',
          drugFormulation: 'Semaglutide/B-12 3mg/0.5mg per mL inj',
          supply4: {
            name: 'PREMIER - Semaglutide 2.7 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 3.6,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 2.7 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 4 WEEKS. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          },
          supply8: {
            name: 'PREMIER - Semaglutide 2.7 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 7.2,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 2.7 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 8 WEEKS. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          },
          supply12: {
            name: 'PREMIER - Semaglutide 2.7 mg - 12-Week Supply',
            allowSubstitution: true,
            quantity: 10.8,
            unit: 'ml',
            refill: 0,
            days: 84,
            ptInstructions: '(Include two syringe packs) INJECT 2.7 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 12 WEEKS. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          }
        },
        /* 4.5 mg AND 6 mg, added 2026-09-23 (v2.24). Vial combinations are
           Kelby Wilson's, Premier PIC, by email 2026-09-22, and Don ruled that
           table the source of truth over his own proposal. Both doses are over
           100 units, so every dose is two syringes - see the Dose Guide.

           4.5 mg does NOT divide into its vials. 3.6 ml is two doses plus
           0.6 ml, 2.4 ml is one dose plus 0.9 ml, and the fourth dose is the two
           leftovers together. That is deliberate and it must be counselled - see
           acceptedLimitations PREMIER-SEMA-45-CROSS-VIAL. 6 mg is one 2 ml vial
           per dose and leaves nothing.

           priceBand 'max' is the higher price band, pricing.semaglutide.doseBands.
           It is NOT priceTier, which is the tirzepatide tier a provider types
           into Tebra and would pull these doses into the tirzepatide checks. */
        {
          dose: '4.5 mg', mg: 4.5, units: 150, priceBand: 'max',
          vials4: '3.6 ml x 1 & 2.4 ml x 1', vials8: '3.6 ml x 2 & 2.4 ml x 2',
          vials12: '3.6 ml x 3 & 2.4 ml x 3',
          drugFormulation: 'Semaglutide/B-12 3mg/0.5mg per mL inj',
          supply4: {
            name: 'PREMIER - Semaglutide 4.5 mg - 4-Week Supply',
            flag: 'PREMIER-SEMA-45-CROSS-VIAL',
            allowSubstitution: true,
            quantity: 6,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 4.5 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 4 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.',
            vialPlan: {
              ship: '1 x 3.6 ml & 1 x 2.4 ml @ 3 mg/ml',
              totalMl: 6,
              leftoverMl: 0,
              leftoverDoses: 0,
              dosesPerVial: 2.4,
              withinPunctureLimit: true,
              crossVialDoses: [4],
              crossVialNote: 'Dose 4 finish one vial and draw the '  +
                             'remainder from the next. Counsel this directly - it '  +
                             'does not fit the 140-character Patient Instructions field.'
            }
          },
          supply8: {
            name: 'PREMIER - Semaglutide 4.5 mg - 8-Week Supply',
            flag: 'PREMIER-SEMA-45-CROSS-VIAL',
            allowSubstitution: true,
            quantity: 12,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: '(Include two syringe packs) INJECT 4.5 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 8 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.',
            vialPlan: {
              ship: '2 x 3.6 ml & 2 x 2.4 ml @ 3 mg/ml',
              totalMl: 12,
              leftoverMl: 0,
              leftoverDoses: 0,
              dosesPerVial: 2.4,
              withinPunctureLimit: true,
              crossVialDoses: [4, 8],
              crossVialNote: 'Dose 4, 8 finish one vial and draw the '  +
                             'remainder from the next. Counsel this directly - it '  +
                             'does not fit the 140-character Patient Instructions field.'
            }
          },
          supply12: {
            name: 'PREMIER - Semaglutide 4.5 mg - 12-Week Supply',
            flag: 'PREMIER-SEMA-45-CROSS-VIAL',
            allowSubstitution: true,
            quantity: 18,
            unit: 'ml',
            refill: 0,
            days: 84,
            ptInstructions: '(Include three syringe packs) INJECT 4.5 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 12 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.',
            vialPlan: {
              ship: '3 x 3.6 ml & 3 x 2.4 ml @ 3 mg/ml',
              totalMl: 18,
              leftoverMl: 0,
              leftoverDoses: 0,
              dosesPerVial: 2.4,
              withinPunctureLimit: true,
              crossVialDoses: [4, 8, 12],
              crossVialNote: 'Dose 4, 8, 12 finish one vial and draw the remainder from the next. Counsel this directly - it does not fit the 140-character Patient Instructions field.'
            }
          }
        },
        {
          dose: '6 mg', mg: 6, units: 200, priceBand: 'max',
          vials4: '2 ml x 4', vials8: '2 ml x 8',
          vials12: '2 ml x 12',
          drugFormulation: 'Semaglutide/B-12 3mg/0.5mg per mL inj',
          supply4: {
            name: 'PREMIER - Semaglutide 6 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 8,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 6 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 4 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.',
            vialPlan: {
              ship: '4 x 2 ml @ 3 mg/ml',
              totalMl: 8,
              leftoverMl: 0,
              leftoverDoses: 0,
              dosesPerVial: 1,
              withinPunctureLimit: true,
              crossVialDoses: []
            }
          },
          supply8: {
            name: 'PREMIER - Semaglutide 6 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 16,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: '(Include two syringe packs) INJECT 6 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 8 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.',
            vialPlan: {
              ship: '8 x 2 ml @ 3 mg/ml',
              totalMl: 16,
              leftoverMl: 0,
              leftoverDoses: 0,
              dosesPerVial: 1,
              withinPunctureLimit: true,
              crossVialDoses: []
            }
          },
          supply12: {
            name: 'PREMIER - Semaglutide 6 mg - 12-Week Supply',
            allowSubstitution: true,
            quantity: 24,
            unit: 'ml',
            refill: 0,
            days: 84,
            ptInstructions: '(Include three syringe packs) INJECT 6 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 12 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.',
            vialPlan: {
              ship: '12 x 2 ml @ 3 mg/ml',
              totalMl: 24,
              leftoverMl: 0,
              leftoverDoses: 0,
              dosesPerVial: 1,
              withinPunctureLimit: true,
              crossVialDoses: []
            }
          }
        }
      ]
    },

    premier_sema_glycine: {
      key: 'premier_sema_glycine',
      /* What this product carries besides the GLP-1. Shown by the Dose Guide,
         which used to type it in its own table. */
      additive: 'Cyanocobalamin (Vitamin B-12) + Glycine',
      compounded: true,   // compounded by the pharmacy
      pharmacy: 'premier',
      drug: 'semaglutide',
      label: 'Premier \u2014 Semaglutide / B-12 / Glycine',
      exclusiveTo: 'premier',
      exclusiveNote: 'The glycine formulation is only available from Premier. A patient ' +
        'moving to a state Premier cannot ship to must move to another pharmacy and ' +
        'switch to semaglutide WITHOUT glycine \u2014 there is no glycine equivalent elsewhere.',
      visibility: 'provider',
      route: 'subcutaneous',
      frequency: 'once weekly',
      orderVia: 'Tebra Compound',
      formulation: 'Semaglutide 3 mg / B-12 0.5 mg / Glycine 5 mg per mL',
      doses: [
        {
          dose: '0.3 mg', mg: 0.3, units: 10,
          vials4: '1 ml vial', vials8: '1 ml x 2 vials',
          vials12: '1 ml x 3 vials',
          drugFormulation: 'Semaglutide/B-12/Glycine 3mg/0.5mg/5mg per mL inj',
          supply4: {
            name: 'PREMIER - Glycine Semaglutide 0.3 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 1,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'GLYCINE - INJECT 0.3 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 4 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12 and glycine.'
          },
          supply8: {
            name: 'PREMIER - Glycine Semaglutide 0.3 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 2,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'Maintenance - GLYCINE - INJECT 0.3 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 8 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12 and glycine.'
          },
          supply12: {
            name: 'PREMIER - Glycine Semaglutide 0.3 mg - 12-Week Supply',
            allowSubstitution: true,
            quantity: 3,
            unit: 'ml',
            refill: 0,
            days: 84,
            ptInstructions: '(Include two syringe packs) GLYCINE - INJECT 0.3 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 12 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12 and glycine.'
          }
        },
        {
          dose: '0.6 mg', mg: 0.6, units: 20,
          vials4: '1 ml vial', vials8: '1 ml x 2 vials',
          vials12: '1 ml x 3 vials',
          drugFormulation: 'Semaglutide/B-12/Glycine 3mg/0.5mg/5mg per mL inj',
          supply4: {
            name: 'PREMIER - Glycine Semaglutide 0.6 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 1,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'GLYCINE - INJECT 0.6 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 4 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12 and glycine.'
          },
          supply8: {
            name: 'PREMIER - Glycine Semaglutide 0.6 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 2,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'Maintenance - GLYCINE - INJECT 0.6 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 8 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12 and glycine.'
          },
          supply12: {
            name: 'PREMIER - Glycine Semaglutide 0.6 mg - 12-Week Supply',
            allowSubstitution: true,
            quantity: 3,
            unit: 'ml',
            refill: 0,
            days: 84,
            ptInstructions: '(Include two syringe packs) GLYCINE - INJECT 0.6 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 12 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12 and glycine.'
          }
        },
        {
          dose: '1.2 mg', mg: 1.2, units: 40,
          vials4: '1 ml x 2 vials', vials8: '1 ml x 4 vials',
          vials12: '1 ml x 6 vials',
          drugFormulation: 'Semaglutide/B-12/Glycine 3mg/0.5mg/5mg per mL inj',
          supply4: {
            name: 'PREMIER - Glycine Semaglutide 1.2 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 2,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'GLYCINE - INJECT 1.2 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 4 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12 and glycine.'
          },
          supply8: {
            name: 'PREMIER - Glycine Semaglutide 1.2 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 4,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'Maintenance - GLYCINE - INJECT 1.2 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 8 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12 and glycine.'
          },
          supply12: {
            name: 'PREMIER - Glycine Semaglutide 1.2 mg - 12-Week Supply',
            allowSubstitution: true,
            quantity: 6,
            unit: 'ml',
            refill: 0,
            days: 84,
            ptInstructions: '(Include two syringe packs) GLYCINE - INJECT 1.2 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 12 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12 and glycine.'
          }
        },
        {
          dose: '1.8 mg', mg: 1.8, units: 60,
          vials4: '1 ml x 3 vials', vials8: '1 ml x 6 vials',
          vials12: '1 ml x 9 vials',
          drugFormulation: 'Semaglutide/B-12/Glycine 3mg/0.5mg/5mg per mL inj',
          supply4: {
            name: 'PREMIER - Glycine Semaglutide 1.8 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 3,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'GLYCINE - INJECT 1.8 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 4 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12 and glycine.'
          },
          supply8: {
            name: 'PREMIER - Glycine Semaglutide 1.8 mg - 8-Week Supply',
            allowSubstitution: true,
            /* 6, not 5. Premier ships six 1 ml vials for eight weeks - Don\u2019s
               correction 2026-09-28, from Premier. Eight weeks of 1.8 mg is
               4.8 ml, so five vials would cover it and this file said five;
               Premier does not fill to need, it multiplies the 4-week pack.
               The 5 was therefore a prescription for something they do not
               send. It was the ONLY dose in the file whose 8-week quantity
               was not exactly double its 4-week, which is what made the
               12-week derivation look wrong when it was the 8-week that was. */
            quantity: 6,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'Maintenance - GLYCINE - INJECT 1.8 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 8 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12 and glycine.'
          },
          supply12: {
            name: 'PREMIER - Glycine Semaglutide 1.8 mg - 12-Week Supply',
            allowSubstitution: true,
            quantity: 9,
            unit: 'ml',
            refill: 0,
            days: 84,
            ptInstructions: '(Include two syringe packs) GLYCINE - INJECT 1.8 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 12 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12 and glycine.'
          }
        },
        {
          dose: '2.7 mg', mg: 2.7, units: 90,
          vials4: '1 ml x 4 vials', vials8: '1 ml x 8 vials',
          vials12: '1 ml x 12 vials',
          drugFormulation: 'Semaglutide/B-12/Glycine 3mg/0.5mg/5mg per mL inj',
          supply4: {
            name: 'PREMIER - Glycine Semaglutide 2.7 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 4,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'GLYCINE - INJECT 2.7 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 4 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12 and glycine.'
          },
          supply8: {
            name: 'PREMIER - Glycine Semaglutide 2.7 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 8,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'Maintenance - GLYCINE - INJECT 2.7 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 8 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12 and glycine.'
          },
          supply12: {
            name: 'PREMIER - Glycine Semaglutide 2.7 mg - 12-Week Supply',
            allowSubstitution: true,
            quantity: 12,
            unit: 'ml',
            refill: 0,
            days: 84,
            ptInstructions: '(Include two syringe packs) GLYCINE - INJECT 2.7 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 12 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12 and glycine.'
          }
        },
        /* 4.5 mg AND 6 mg, added 2026-11-18 (v2.42). Don, 18 Nov: Premier now
           offers both doses in all three semaglutide products, glycine
           included, same price, 4-, 8- and 12-week. Glycine comes in 1 ml
           vials ONLY (Don, 18 Nov), unlike the B-12 3.6 / 2.4 / 2 ml plan.

           4.5 mg is 1.5 ml, so every dose uses two vials: dose 1 is a full
           vial plus half the next, dose 2 is that half plus a full vial. Every
           opened vial is finished the following week. See acceptedLimitations
           PREMIER-GLYCINE-45-SPLIT-VIAL. 6 mg is 2 ml, two whole vials a dose,
           nothing left over.

           The 8-week sigs drop "Maintenance - ", as the 12-week glycine sigs
           already do: with the syringe pack count it ran to 150 of 140.
           priceBand 'max' as on premier_sema. */
        {
          dose: '4.5 mg', mg: 4.5, units: 150, priceBand: 'max',
          vials4: '1 ml x 6 vials', vials8: '1 ml x 12 vials',
          vials12: '1 ml x 18 vials',
          drugFormulation: 'Semaglutide/B-12/Glycine 3mg/0.5mg/5mg per mL inj',
          supply4: {
            name: 'PREMIER - Glycine Semaglutide 4.5 mg - 4-Week Supply',
            flag: 'PREMIER-GLYCINE-45-SPLIT-VIAL',
            allowSubstitution: true,
            quantity: 6,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'GLYCINE - INJECT 4.5 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 4 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12 and glycine.',
            vialPlan: {
              ship: '6 x 1 ml @ 3 mg/ml',
              totalMl: 6,
              leftoverMl: 0,
              leftoverDoses: 0,
              dosesPerVial: 0.67,
              withinPunctureLimit: true,
              crossVialDoses: [1, 2, 3, 4]
            }
          },
          supply8: {
            name: 'PREMIER - Glycine Semaglutide 4.5 mg - 8-Week Supply',
            flag: 'PREMIER-GLYCINE-45-SPLIT-VIAL',
            allowSubstitution: true,
            quantity: 12,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: '(Include two syringe packs) GLYCINE - INJECT 4.5 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 8 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12 and glycine.',
            vialPlan: {
              ship: '12 x 1 ml @ 3 mg/ml',
              totalMl: 12,
              leftoverMl: 0,
              leftoverDoses: 0,
              dosesPerVial: 0.67,
              withinPunctureLimit: true,
              crossVialDoses: [1, 2, 3, 4, 5, 6, 7, 8]
            }
          },
          supply12: {
            name: 'PREMIER - Glycine Semaglutide 4.5 mg - 12-Week Supply',
            flag: 'PREMIER-GLYCINE-45-SPLIT-VIAL',
            allowSubstitution: true,
            quantity: 18,
            unit: 'ml',
            refill: 0,
            days: 84,
            ptInstructions: '(Include three syringe packs) GLYCINE - INJECT 4.5 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 12 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12 and glycine.',
            vialPlan: {
              ship: '18 x 1 ml @ 3 mg/ml',
              totalMl: 18,
              leftoverMl: 0,
              leftoverDoses: 0,
              dosesPerVial: 0.67,
              withinPunctureLimit: true,
              crossVialDoses: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
            }
          }
        },
        {
          dose: '6 mg', mg: 6, units: 200, priceBand: 'max',
          vials4: '1 ml x 8 vials', vials8: '1 ml x 16 vials',
          vials12: '1 ml x 24 vials',
          drugFormulation: 'Semaglutide/B-12/Glycine 3mg/0.5mg/5mg per mL inj',
          supply4: {
            name: 'PREMIER - Glycine Semaglutide 6 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 8,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'GLYCINE - INJECT 6 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 4 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12 and glycine.',
            vialPlan: {
              ship: '8 x 1 ml @ 3 mg/ml',
              totalMl: 8,
              leftoverMl: 0,
              leftoverDoses: 0,
              dosesPerVial: 0.5,
              withinPunctureLimit: true,
              crossVialDoses: []
            }
          },
          supply8: {
            name: 'PREMIER - Glycine Semaglutide 6 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 16,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: '(Include two syringe packs) GLYCINE - INJECT 6 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 8 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12 and glycine.',
            vialPlan: {
              ship: '16 x 1 ml @ 3 mg/ml',
              totalMl: 16,
              leftoverMl: 0,
              leftoverDoses: 0,
              dosesPerVial: 0.5,
              withinPunctureLimit: true,
              crossVialDoses: []
            }
          },
          supply12: {
            name: 'PREMIER - Glycine Semaglutide 6 mg - 12-Week Supply',
            allowSubstitution: true,
            quantity: 24,
            unit: 'ml',
            refill: 0,
            days: 84,
            ptInstructions: '(Include three syringe packs) GLYCINE - INJECT 6 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 12 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12 and glycine.',
            vialPlan: {
              ship: '24 x 1 ml @ 3 mg/ml',
              totalMl: 24,
              leftoverMl: 0,
              leftoverDoses: 0,
              dosesPerVial: 0.5,
              withinPunctureLimit: true,
              crossVialDoses: []
            }
          }
        }
      ]
    },

    premier_tirz: {
      /* WHY THE DISCARD WORDING DIFFERS BY DOSE HERE TOO.

         Confirmed by Don on 2026-09-15 when it was raised during the prescribing
         review: correct as it stands, and the reason is the vial sizes.

           2 mg, 6.5 mg, 13.5 mg    "Discard 28 days after first use."
           4 mg, 8.5 mg, 16 mg      "Discard after 4 doses or 28 days."

         Same principle as Belmar semaglutide 0.5 mg: the sig only claims a dose
         COUNT when that count is true of the container the patient is holding.
         At 18 mg/ml the three doses that say "4 doses" draw from a vial holding
         about four - 4.04, 4.26 and 4.55. The three that say "28 days" either
         hold materially more (2 mg draws 0.11 ml from a 0.6 ml vial, 5.45 doses)
         or ship as TWO different vial sizes at once (6.5 mg gets 0.6 ml plus
         1 ml, 13.5 mg gets 1 ml plus 2 ml), where no single dose count is true
         of anything in the box.

         DO NOT normalise these six strings to one wording. Four of them would
         become false statements about the vial. FarmaKeio tirzepatide is also
         18 mg/ml and follows the same pattern for the same reason. */
      key: 'premier_tirz',
      /* What this product carries besides the GLP-1. Shown by the Dose Guide,
         which used to type it in its own table. */
      additive: 'Cyanocobalamin (Vitamin B-12)',
      compounded: true,   // compounded by the pharmacy
      pharmacy: 'premier',
      drug: 'tirzepatide',
      label: 'Premier \u2014 Tirzepatide / B-12',
      visibility: 'provider',
      route: 'subcutaneous',
      frequency: 'once weekly',
      orderVia: 'Tebra Compound',
      formulation: 'Tirzepatide 18 mg / B-12 0.5 mg per mL',
      doses: [
        {
          dose: '2 mg', mg: 2, units: 11, priceTier: 'T1A',
          vials4: '0.6 ml', vials8: '0.6 ml x 2',
          vials12: '0.6 ml x 3',
          drugFormulation: 'Tirzepatide/B-12 18mg/0.5mg per mL inj',
          supply4: {
            name: 'PREMIER - Tirzepatide 2 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 0.6,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 2 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 4 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          },
          supply8: {
            name: 'PREMIER - Tirzepatide 2 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 1.2,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 2 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 8 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          },
          supply12: {
            name: 'PREMIER - Tirzepatide 2 mg - 12-Week Supply',
            allowSubstitution: true,
            quantity: 1.8,
            unit: 'ml',
            refill: 0,
            days: 84,
            ptInstructions: '(Include two syringe packs) INJECT 2 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 12 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          }
        },
        {
          dose: '4 mg', mg: 4, units: 22, priceTier: 'T1A',
          vials4: '1 ml', vials8: '1 ml x 2',
          vials12: '1 ml x 3',
          drugFormulation: 'Tirzepatide/B-12 18mg/0.5mg per mL inj',
          supply4: {
            name: 'PREMIER - Tirzepatide 4 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 1,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 4 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 4 WEEKS. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          },
          supply8: {
            name: 'PREMIER - Tirzepatide 4 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 2,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 4 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 8 WEEKS. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          },
          supply12: {
            name: 'PREMIER - Tirzepatide 4 mg - 12-Week Supply',
            allowSubstitution: true,
            quantity: 3,
            unit: 'ml',
            refill: 0,
            days: 84,
            ptInstructions: '(Include two syringe packs) INJECT 4 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 12 WEEKS. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          }
        },
        {
          dose: '6.5 mg', mg: 6.5, units: 36, priceTier: 'T2A',
          vials4: '0.6 ml & 1 ml', vials8: '0.6 ml x 2 & 1 ml x 2',
          vials12: '0.6 ml x 3 & 1 ml x 3',
          drugFormulation: 'Tirzepatide/B-12 18mg/0.5mg per mL inj',
          supply4: {
            name: 'PREMIER - Tirzepatide 6.5 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 1.6,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 6.5 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 4 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          },
          supply8: {
            name: 'PREMIER - Tirzepatide 6.5 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 3.2,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 6.5 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 8 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          },
          supply12: {
            name: 'PREMIER - Tirzepatide 6.5 mg - 12-Week Supply',
            allowSubstitution: true,
            quantity: 4.8,
            unit: 'ml',
            refill: 0,
            days: 84,
            ptInstructions: '(Include two syringe packs) INJECT 6.5 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 12 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          }
        },
        {
          dose: '8.5 mg', mg: 8.5, units: 47, priceTier: 'T2A',
          vials4: '2 ml', vials8: '2 ml x 2',
          vials12: '2 ml x 3',
          drugFormulation: 'Tirzepatide/B-12 18mg/0.5mg per mL inj',
          supply4: {
            name: 'PREMIER - Tirzepatide 8.5 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 2,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 8.5 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 4 WEEKS. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          },
          supply8: {
            name: 'PREMIER - Tirzepatide 8.5 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 4,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 8.5 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 8 WEEKS. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          },
          supply12: {
            name: 'PREMIER - Tirzepatide 8.5 mg - 12-Week Supply',
            allowSubstitution: true,
            quantity: 6,
            unit: 'ml',
            refill: 0,
            days: 84,
            ptInstructions: '(Include two syringe packs) INJECT 8.5 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 12 WEEKS. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          }
        },
        {
          dose: '13.5 mg', mg: 13.5, units: 75, priceTier: 'T3A',
          /* vials8 was '2 ml x 3', which is the right 6 ml in the wrong
             vials - it read as a consolidation Premier does not actually do.
             Doubled from the 4-week pack, Don 2026-09-28. Quantity unchanged. */
          vials4: '1 ml & 2 ml', vials8: '1 ml x 2 & 2 ml x 2',
          vials12: '1 ml x 3 & 2 ml x 3',
          drugFormulation: 'Tirzepatide/B-12 18mg/0.5mg per mL inj',
          supply4: {
            name: 'PREMIER - Tirzepatide 13.5 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 3,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 13.5 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 4 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          },
          supply8: {
            name: 'PREMIER - Tirzepatide 13.5 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 6,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 13.5 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 8 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          },
          supply12: {
            name: 'PREMIER - Tirzepatide 13.5 mg - 12-Week Supply',
            allowSubstitution: true,
            quantity: 9,
            unit: 'ml',
            refill: 0,
            days: 84,
            ptInstructions: '(Include two syringe packs) INJECT 13.5 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 12 WEEKS. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          }
        },
        {
          dose: '16 mg', mg: 16, units: 89, priceTier: 'T3A',
          vials4: '3.6 ml', vials8: '3.6 ml x 2',
          vials12: '3.6 ml x 3',
          drugFormulation: 'Tirzepatide/B-12 18mg/0.5mg per mL inj',
          supply4: {
            name: 'PREMIER - Tirzepatide 16 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 3.6,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 16 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 4 WEEKS. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          },
          supply8: {
            name: 'PREMIER - Tirzepatide 16 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 7.2,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 16 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 8 WEEKS. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          },
          supply12: {
            name: 'PREMIER - Tirzepatide 16 mg - 12-Week Supply',
            allowSubstitution: true,
            quantity: 10.8,
            unit: 'ml',
            refill: 0,
            days: 84,
            ptInstructions: '(Include two syringe packs) INJECT 16 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 12 WEEKS. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12.'
          }
        }
      ]
    },

    belmar_sema: {
      key: 'belmar_sema',
      /* What this product carries besides the GLP-1. Shown by the Dose Guide,
         which used to type it in its own table. */
      additive: 'Cyanocobalamin (Vitamin B-12)',
      compounded: true,   // compounded by the pharmacy
      pharmacy: 'belmar',
      drug: 'semaglutide',
      label: 'Belmar \u2014 Semaglutide / B-12',
      visibility: 'provider',
      route: 'subcutaneous',
      frequency: 'once weekly',
      orderVia: 'Tebra Compound',
      formulation: 'Semaglutide / B-12, two concentrations by dose band',
      supplyNote: '8-week program ships as a single fill, 56 days, no refill ' +
                  '(changed 2026-09-05). Dispensed quantity pending confirmation ' +
                  '— see needsConfirmation BELMAR-8WK-QTY.',
      doses: [
        {
          dose: '0.25 mg', mg: 0.25, conc: '1 mg/1 mg/ml', units: 25,
          conc: '1 mg/1 mg/ml',
          vials4: '1 ml x 1 vial', vials8: '1 ml x 2 vials',
          drugFormulation: 'Semaglutide/B-12 1mg/1mg/ml',
          supply4: {
            name: 'BELMAR - Semaglutide 0.25 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 1,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 0.25 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 4 WEEKS, (Include one pack of insulin syringes) Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation and dosing flexibility. Allergies:',
            vialPlan: {
              ship: '1 x 1 ml @ 1 mg/ml',
              totalMl: 1,
              leftoverMl: 0,
              leftoverDoses: 0,
              dosesPerVial: 4,
              withinPunctureLimit: true,
              crossVialDoses: []
            },
          },
          supply8: {
            name: 'BELMAR - Semaglutide 0.25 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 2,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 0.25 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 8 WEEKS, (Include one pack of insulin syringes) Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation and dosing flexibility. Allergies:',
            /* Vial plan verified 2026-09-05 against the 28-day puncture limit.
               dosesPerVial is what ONE full vial yields, which is the number that
               matters - not the total shipped. Above 4 the vial still holds drug
               after day 21, so a patient who does not discard it takes a 5th. */
            vialPlan: {
              ship: '2 x 1 ml @ 1 mg/ml',
              totalMl: 2,
              leftoverMl: 0,
              leftoverDoses: 0,
              dosesPerVial: 4,
              withinPunctureLimit: true,
              crossVialDoses: []
            },
          }
        },
        {
          /* WHY THIS DOSE SAYS "Discard 28 days after first use." AND THE OTHERS
             SAY "Discard after 4 doses or 28 days."

             Deliberate, and confirmed by Don on 2026-09-15 when he was asked about
             it directly during the prescribing review. The sig states the number of
             doses the vial actually holds, and at 0.5 mg that number is not four.

             0.5 mg draws 0.5 ml a week from a 1 ml vial at 1 mg/ml, so ONE VIAL IS
             TWO DOSES and the four-week supply ships as 1 ml x 2 vials. Telling that
             patient to discard "after 4 doses" would be a false statement about the
             container in their hand, and it would invite them to keep drawing from
             an empty vial looking for doses three and four. 0.25 mg is the case the
             standard wording was written for: 0.25 ml a week from the same 1 ml vial
             is exactly four doses.

             So this is not drift and it is not an inconsistency to tidy up. DO NOT
             normalise this string to the program-wide wording. The vial sigs were
             reworked in the days before 2026-09-15 specifically to state true doses
             per vial, and this is that work, not a survivor of the old wording.

             Note that acceptedLimitations BELMAR-DAY28-DOSE-CEILING and its
             machine-checked requiresSigText cover 1.0, 1.7 and 2.4 mg only - the
             doses whose 5 ml vial physically holds a fifth dose. This dose is not
             in that set, which is why selfCheck does not demand the other string
             here. */
          dose: '0.5 mg', mg: 0.5, conc: '1 mg/1 mg/ml', units: 50,
          conc: '1 mg/1 mg/ml',
          vials4: '1 ml x 2 vials', vials8: '1 ml x 4 vials',
          drugFormulation: 'Semaglutide/B-12 1mg/1mg/ml',
          supply4: {
            name: 'BELMAR - Semaglutide 0.5 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 2,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 0.5 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 4 WEEKS, (Include one pack of insulin syringes) Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation and dosing flexibility. Allergies:',
            vialPlan: {
              ship: '2 x 1 ml @ 1 mg/ml',
              totalMl: 2,
              leftoverMl: 0,
              leftoverDoses: 0,
              dosesPerVial: 2,
              withinPunctureLimit: true,
              crossVialDoses: []
            },
          },
          supply8: {
            name: 'BELMAR - Semaglutide 0.5 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 4,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 0.5 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 8 WEEKS, (Include one pack of insulin syringes) Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation and dosing flexibility. Allergies:',
            /* Vial plan verified 2026-09-05 against the 28-day puncture limit.
               dosesPerVial is what ONE full vial yields, which is the number that
               matters - not the total shipped. Above 4 the vial still holds drug
               after day 21, so a patient who does not discard it takes a 5th. */
            vialPlan: {
              ship: '4 x 1 ml @ 1 mg/ml',
              totalMl: 4,
              leftoverMl: 0,
              leftoverDoses: 0,
              dosesPerVial: 2,
              withinPunctureLimit: true,
              crossVialDoses: []
            },
          }
        },
        {
          dose: '1.0 mg', mg: 1, conc: '1 mg/1 mg/ml', units: 100,
          conc: '1 mg/1 mg/ml',
          vials4: '5 ml x 1 vial', vials8: '5 ml x 2 vials',
          drugFormulation: 'Semaglutide/B-12 1mg/1mg/ml',
          supply4: {
            name: 'BELMAR - Semaglutide 1.0 mg - 4-Week Supply',
            flag: 'BELMAR-SEMA-VIAL-OVERSIZE',
            allowSubstitution: true,
            quantity: 5,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 1 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 4 WEEKS, (Include one pack of insulin syringes) Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation and dosing flexibility. Allergies:',
            vialPlan: {
              ship: '1 x 5 ml @ 1 mg/ml',
              totalMl: 5,
              leftoverMl: 1,
              leftoverDoses: 1,
              dosesPerVial: 5,
              withinPunctureLimit: false,
              crossVialDoses: []
            },
          },
          supply8: {
            name: 'BELMAR - Semaglutide 1.0 mg - 8-Week Supply',
            flag: 'BELMAR-SEMA-VIAL-OVERSIZE',
            allowSubstitution: true,
            quantity: 10,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 1 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 8 WEEKS, (Include one pack of insulin syringes) Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation and dosing flexibility. Allergies:',
            /* Vial plan verified 2026-09-05 against the 28-day puncture limit.
               dosesPerVial is what ONE full vial yields, which is the number that
               matters - not the total shipped. Above 4 the vial still holds drug
               after day 21, so a patient who does not discard it takes a 5th. */
            vialPlan: {
              ship: '2 x 5 ml @ 1 mg/ml',
              totalMl: 10,
              leftoverMl: 2,
              leftoverDoses: 2,
              dosesPerVial: 5,
              withinPunctureLimit: false,
              crossVialDoses: []
            },
          }
        },
        {
          dose: '1.7 mg', mg: 1.7, conc: '2.5 mg/1 mg/ml', units: 68,
          conc: '2.5 mg/1 mg/ml',
          vials4: '5 ml x 1 vial', vials8: '5 ml x 2 vials',
          drugFormulation: 'Semaglutide/B-12 2.5mg/1mg/ml',
          supply4: {
            name: 'BELMAR - Semaglutide 1.7 mg - 4-Week Supply',
            flag: 'BELMAR-SEMA-VIAL-OVERSIZE',
            allowSubstitution: true,
            quantity: 5,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 1.7 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 4 WEEKS, (Include one pack of insulin syringes) Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation and dosing flexibility. Allergies:',
            vialPlan: {
              ship: '1 x 5 ml @ 2.5 mg/ml',
              totalMl: 5,
              leftoverMl: 2.28,
              leftoverDoses: 3.35,
              dosesPerVial: 7.35,
              withinPunctureLimit: false,
              crossVialDoses: []
            },
          },
          supply8: {
            name: 'BELMAR - Semaglutide 1.7 mg - 8-Week Supply',
            flag: 'BELMAR-SEMA-VIAL-OVERSIZE',
            allowSubstitution: true,
            quantity: 10,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 1.7 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 8 WEEKS, (Include one pack of insulin syringes) Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation and dosing flexibility. Allergies:',
            /* Vial plan verified 2026-09-05 against the 28-day puncture limit.
               dosesPerVial is what ONE full vial yields, which is the number that
               matters - not the total shipped. Above 4 the vial still holds drug
               after day 21, so a patient who does not discard it takes a 5th. */
            vialPlan: {
              ship: '2 x 5 ml @ 2.5 mg/ml',
              totalMl: 10,
              leftoverMl: 4.56,
              leftoverDoses: 6.71,
              dosesPerVial: 7.35,
              withinPunctureLimit: false,
              crossVialDoses: [8],
              crossVialNote: 'Dose 8 finish one vial and draw the '  +
                             'remainder from the next. Counsel this directly - it '  +
                             'does not fit the 140-character Patient Instructions field.'
            },
          }
        },
        {
          dose: '2.4 mg', mg: 2.4, conc: '2.5 mg/1 mg/ml', units: 96,
          conc: '2.5 mg/1 mg/ml',
          vials4: '5 ml x 1 vial', vials8: '5 ml x 2 vials',
          drugFormulation: 'Semaglutide/B-12 2.5mg/1mg/ml',
          supply4: {
            name: 'BELMAR - Semaglutide 2.4 mg - 4-Week Supply',
            flag: 'BELMAR-SEMA-VIAL-OVERSIZE',
            allowSubstitution: true,
            quantity: 5,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 2.4 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 4 WEEKS, (Include one pack of insulin syringes) Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation and dosing flexibility. Allergies:',
            vialPlan: {
              ship: '1 x 5 ml @ 2.5 mg/ml',
              totalMl: 5,
              leftoverMl: 1.16,
              leftoverDoses: 1.21,
              dosesPerVial: 5.21,
              withinPunctureLimit: false,
              crossVialDoses: []
            },
          },
          supply8: {
            name: 'BELMAR - Semaglutide 2.4 mg - 8-Week Supply',
            flag: 'BELMAR-SEMA-VIAL-OVERSIZE',
            allowSubstitution: true,
            quantity: 10,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 2.4 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 8 WEEKS, (Include one pack of insulin syringes) Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation and dosing flexibility. Allergies:',
            /* Vial plan verified 2026-09-05 against the 28-day puncture limit.
               dosesPerVial is what ONE full vial yields, which is the number that
               matters - not the total shipped. Above 4 the vial still holds drug
               after day 21, so a patient who does not discard it takes a 5th. */
            vialPlan: {
              ship: '2 x 5 ml @ 2.5 mg/ml',
              totalMl: 10,
              leftoverMl: 2.32,
              leftoverDoses: 2.42,
              dosesPerVial: 5.21,
              withinPunctureLimit: false,
              crossVialDoses: [6],
              crossVialNote: 'Dose 6 finish one vial and draw the '  +
                             'remainder from the next. Counsel this directly - it '  +
                             'does not fit the 140-character Patient Instructions field.'
            },
          }
        }
      ]
    },

    belmar_tirz: {
      key: 'belmar_tirz',
      /* What this product carries besides the GLP-1. Shown by the Dose Guide,
         which used to type it in its own table. */
      additive: 'L-Carnitine',
      compounded: true,   // compounded by the pharmacy
      pharmacy: 'belmar',
      drug: 'tirzepatide',
      label: 'Belmar \u2014 Tirzepatide / L-Carnitine',
      visibility: 'provider',
      route: 'subcutaneous',
      frequency: 'once weekly',
      orderVia: 'Tebra Compound',
      formulation: 'Tirzepatide/L-Carnitine 10mg/50mg/ml',
      supplyNote: '8-week program ships as a single fill, 56 days, no refill ' +
                  '(changed 2026-09-05). Dispensed quantity pending confirmation ' +
                  '— see needsConfirmation BELMAR-8WK-QTY.',
      doses: [
        {
          dose: '2.5 mg', mg: 2.5, units: 25, priceTier: 'T1A',
          vials4: '1 ml x 1 vial', vials8: '1 ml x 2 vials',
          drugFormulation: 'Tirzepatide/L-Carnitine 10mg/50mg/ml',
          supply4: {
            name: 'BELMAR - Tirzepatide 2.5 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 1,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 2.5 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 4 WEEKS, (Include one pack of insulin syringes) Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation and dosing flexibility. Allergies:',
            vialPlan: {
              ship: '1 x 1 ml',
              totalMl: 1,
              leftoverMl: 0,
              leftoverDoses: 0,
              dosesPerVial: 4,
              withinPunctureLimit: true,
              crossVialDoses: []
            },
          },
          supply8: {
            name: 'BELMAR - Tirzepatide 2.5 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 2,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 2.5 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 8 WEEKS, (Include one pack of insulin syringes) Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation and dosing flexibility. Allergies:',
            /* Vial plan verified 2026-09-05 against the 28-day puncture limit.
               dosesPerVial is what ONE full vial yields, which is the number that
               matters - not the total shipped. Above 4 the vial still holds drug
               after day 21, so a patient who does not discard it takes a 5th. */
            vialPlan: {
              ship: '2 x 1 ml',
              totalMl: 2,
              leftoverMl: 0,
              leftoverDoses: 0,
              dosesPerVial: 4,
              withinPunctureLimit: true,
              crossVialDoses: []
            },
          }
        },
        {
          dose: '5 mg', mg: 5, units: 50, priceTier: 'T1A',
          vials4: '1 ml x 2 vials', vials8: '1 ml x 4 vials',
          drugFormulation: 'Tirzepatide/L-Carnitine 10mg/50mg/ml',
          supply4: {
            name: 'BELMAR - Tirzepatide 5 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 2,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 5 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 4 WEEKS, (Include one pack of insulin syringes) Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation and dosing flexibility. Allergies:',
            vialPlan: {
              ship: '2 x 1 ml',
              totalMl: 2,
              leftoverMl: 0,
              leftoverDoses: 0,
              dosesPerVial: 2,
              withinPunctureLimit: true,
              crossVialDoses: []
            },
          },
          supply8: {
            name: 'BELMAR - Tirzepatide 5 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 4,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 5 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 8 WEEKS, (Include one pack of insulin syringes) Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation and dosing flexibility. Allergies:',
            /* Vial plan verified 2026-09-05 against the 28-day puncture limit.
               dosesPerVial is what ONE full vial yields, which is the number that
               matters - not the total shipped. Above 4 the vial still holds drug
               after day 21, so a patient who does not discard it takes a 5th. */
            vialPlan: {
              ship: '4 x 1 ml',
              totalMl: 4,
              leftoverMl: 0,
              leftoverDoses: 0,
              dosesPerVial: 2,
              withinPunctureLimit: true,
              crossVialDoses: []
            },
          }
        },
        {
          dose: '7.5 mg', mg: 7.5, units: 75, priceTier: 'T2A',
          vials4: '1 ml x 3 vials', vials8: '1 ml x 6 vials',
          drugFormulation: 'Tirzepatide/L-Carnitine 10mg/50mg/ml',
          supply4: {
            name: 'BELMAR - Tirzepatide 7.5 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 3,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 7.5 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 4 WEEKS, (Include one pack of insulin syringes) Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation and dosing flexibility. Allergies:',
            vialPlan: {
              ship: '3 x 1 ml',
              totalMl: 3,
              leftoverMl: 0,
              leftoverDoses: 0,
              dosesPerVial: 1.33,
              withinPunctureLimit: true,
              crossVialDoses: [2, 3]
            },
          },
          supply8: {
            name: 'BELMAR - Tirzepatide 7.5 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 6,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 7.5 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 8 WEEKS, (Include one pack of insulin syringes) Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation and dosing flexibility. Allergies:',
            /* Vial plan verified 2026-09-05 against the 28-day puncture limit.
               dosesPerVial is what ONE full vial yields, which is the number that
               matters - not the total shipped. Above 4 the vial still holds drug
               after day 21, so a patient who does not discard it takes a 5th. */
            vialPlan: {
              ship: '6 x 1 ml',
              totalMl: 6,
              leftoverMl: 0,
              leftoverDoses: 0,
              dosesPerVial: 1.33,
              withinPunctureLimit: true,
              crossVialDoses: [2, 3, 6, 7],
              crossVialNote: 'Dose 2, 3, 6, 7 finish one vial and draw the '  +
                             'remainder from the next. Counsel this directly - it '  +
                             'does not fit the 140-character Patient Instructions field.'
            },
          }
        },
        {
          dose: '10 mg', mg: 10, units: 100, priceTier: 'T2A',
          vials4: '4 ml x 1 vial', vials8: '4 ml x 2 vials',
          drugFormulation: 'Tirzepatide/L-Carnitine 10mg/50mg/ml',
          supply4: {
            name: 'BELMAR - Tirzepatide 10 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 4,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 10 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 4 WEEKS, (Include one pack of insulin syringes) Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation and dosing flexibility. Allergies:',
            vialPlan: {
              ship: '1 x 4 ml',
              totalMl: 4,
              leftoverMl: 0,
              leftoverDoses: 0,
              dosesPerVial: 4,
              withinPunctureLimit: true,
              crossVialDoses: []
            },
          },
          supply8: {
            name: 'BELMAR - Tirzepatide 10 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 8,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 10 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 8 WEEKS, (Include one pack of insulin syringes) Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation and dosing flexibility. Allergies:',
            /* Vial plan verified 2026-09-05 against the 28-day puncture limit.
               dosesPerVial is what ONE full vial yields, which is the number that
               matters - not the total shipped. Above 4 the vial still holds drug
               after day 21, so a patient who does not discard it takes a 5th. */
            vialPlan: {
              ship: '2 x 4 ml',
              totalMl: 8,
              leftoverMl: 0,
              leftoverDoses: 0,
              dosesPerVial: 4,
              withinPunctureLimit: true,
              crossVialDoses: []
            },
          }
        },
        {
          dose: '12.5 mg', mg: 12.5, units: 125, priceTier: 'T3A',
          vials4: '1 ml x 1 vial & 4 ml x 1 vial', vials8: '4 ml x 2 vials & 1 ml x 2 vials',
          drugFormulation: 'Tirzepatide/L-Carnitine 10mg/50mg/ml',
          supply4: {
            name: 'BELMAR - Tirzepatide 12.5 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 5,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 12.5 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 4 WEEKS, (Include one pack of insulin syringes) Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation and dosing flexibility. Allergies:',
            vialPlan: {
              ship: '1 x 4 ml + 1 x 1 ml',
              totalMl: 5,
              leftoverMl: 0,
              leftoverDoses: 0,
              dosesPerVial: 3.2,
              withinPunctureLimit: true,
              crossVialDoses: [4]
            },
          },
          supply8: {
            name: 'BELMAR - Tirzepatide 12.5 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 10,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 12.5 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 8 WEEKS, (Include two packs of insulin syringes) Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation and dosing flexibility. Allergies:',
            /* Vial plan verified 2026-09-05 against the 28-day puncture limit.
               dosesPerVial is what ONE full vial yields, which is the number that
               matters - not the total shipped. Above 4 the vial still holds drug
               after day 21, so a patient who does not discard it takes a 5th. */
            vialPlan: {
              ship: '2 x 4 ml + 2 x 1 ml',
              totalMl: 10,
              leftoverMl: 0,
              leftoverDoses: 0,
              dosesPerVial: 3.2,
              withinPunctureLimit: true,
              crossVialDoses: [4, 7, 8],
              crossVialNote: 'Dose 4, 7, 8 finish one vial and draw the '  +
                             'remainder from the next. Counsel this directly - it '  +
                             'does not fit the 140-character Patient Instructions field.'
            },
          }
        },
        {
          dose: '15 mg', mg: 15, units: 150, priceTier: 'T3A',
          vials4: '1 ml x 2 vials & 4 ml x 1 vial', vials8: '4 ml x 3 vials',
          drugFormulation: 'Tirzepatide/L-Carnitine 10mg/50mg/ml',
          supply4: {
            name: 'BELMAR - Tirzepatide 15 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 6,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 15 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 4 WEEKS, (Include one pack of insulin syringes) Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation and dosing flexibility. Allergies:',
            vialPlan: {
              ship: '1 x 4 ml + 2 x 1 ml',
              totalMl: 6,
              leftoverMl: 0,
              leftoverDoses: 0,
              dosesPerVial: 2.67,
              withinPunctureLimit: true,
              crossVialDoses: [3]
            },
          },
          supply8: {
            name: 'BELMAR - Tirzepatide 15 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 12,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 15 MG SUBCUTANEOUSLY ONCE WEEKLY AS DIRECTED FOR 8 WEEKS, (Include two packs of insulin syringes) Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation and dosing flexibility. Allergies:',
            /* Vial plan verified 2026-09-05 against the 28-day puncture limit.
               dosesPerVial is what ONE full vial yields, which is the number that
               matters - not the total shipped. Above 4 the vial still holds drug
               after day 21, so a patient who does not discard it takes a 5th. */
            vialPlan: {
              ship: '3 x 4 ml',
              totalMl: 12,
              leftoverMl: 0,
              leftoverDoses: 0,
              dosesPerVial: 2.67,
              withinPunctureLimit: true,
              crossVialDoses: [3, 6],
              crossVialNote: 'Dose 3, 6 finish one vial and draw the '  +
                             'remainder from the next. Counsel this directly - it '  +
                             'does not fit the 140-character Patient Instructions field.'
            },
          }
        }
      ]
    },

    farmakeio_sema: {
      /* THE TOP DOSE IS 2.5 mg AND THAT IS NOT OVER ANY CEILING.

         Raised with Don on 2026-09-15 because the three compounded pharmacies
         stop at three different places and 2.4 mg looked like the limit:

           Belmar      0.25  0.5  1.0  1.7  2.4
           FarmaKeio   0.25  0.5  1.0  1.7  2.5
           Premier     0.3   0.6  1.2  1.8  2.7

         His answer: 2.4 mg is OLD. The maximum for semaglutide is now 7.2 mg,
         the branded Wegovy high dose, so every ladder here sits well under it
         and the differences between pharmacies are their own formulations
         rather than anyone exceeding a limit. This file already carries 7.2 mg
         in two dozen places, which is the same answer from the other side.

         So do not "correct" FarmaKeio down to 2.4 to match Belmar, and do not
         read Premier's 2.7 as an overshoot. Three pharmacies, three ladders,
         all below the ceiling. */
      key: 'farmakeio_sema',
      status: 'active',
      /* Arkansas only, by routing (2026-10-28). Outside Arkansas a patient may
         still hold FarmaKeio vials until converted, so the Dose Guide keeps it
         for them too. */
      patientGuideUntilConverted: true,
      statusNote: 'Arkansas patients, and Belmar-state patients under the B-6 exception (cannot have the Belmar additive, reason documented, from 2026-11-09). Everyone else converts to Premier or Belmar at their next follow-up.',
      /* What this product carries besides the GLP-1. Shown by the Dose Guide,
         which used to type it in its own table. */
      additive: 'Pyridoxine (Vitamin B-6)',
      compounded: true,   // compounded by the pharmacy
      pharmacy: 'farmakeio',
      drug: 'semaglutide',
      label: 'FarmaKeio \u2014 Semaglutide / B-6 Home Kit',
      visibility: 'provider',
      route: 'subcutaneous',
      frequency: 'once weekly',
      orderVia: 'Tebra Compound',
      formulation: 'Semaglutide 2.5 mg / Pyridoxine (B-6) 25 mg per mL \u2014 HOME KIT',
      formulationNote: 'Single concentration for every dose. Dose is set by volume; the only variable is how many mL (1, 2, 3, 4, 5).',
      doses: [
        {
          dose: '0.25 mg', mg: 0.25, units: 10,
          vials4: '1 ml', vials8: '1 ml x 2',
          drugFormulation: 'Semaglutide/B-6 2.5mg/25mg per mL Home Kit',
          supply4: {
            name: 'FARMAKEIO - Semaglutide 0.25 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 1,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 0.10ML (10 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Home Kit. Custom Rx for N/V mitigation, dosing flexibility, and added B-6.'
          },
          supply8: {
            name: 'FARMAKEIO - Semaglutide 0.25 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 2,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 0.10ML (10 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Home Kit. Custom Rx for N/V mitigation, dosing flexibility, and added B-6.'
          }
        },
        {
          dose: '0.5 mg', mg: 0.5, units: 20,
          vials4: '1 ml', vials8: '1 ml x 2',
          drugFormulation: 'Semaglutide/B-6 2.5mg/25mg per mL Home Kit',
          supply4: {
            name: 'FARMAKEIO - Semaglutide 0.5 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 1,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 0.20ML (20 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Home Kit. Custom Rx for N/V mitigation, dosing flexibility, and added B-6.'
          },
          supply8: {
            name: 'FARMAKEIO - Semaglutide 0.5 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 2,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 0.20ML (20 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Home Kit. Custom Rx for N/V mitigation, dosing flexibility, and added B-6.'
          }
        },
        {
          dose: '1.0 mg', mg: 1, units: 40,
          vials4: '2 ml', vials8: '2 ml x 2',
          drugFormulation: 'Semaglutide/B-6 2.5mg/25mg per mL Home Kit',
          supply4: {
            name: 'FARMAKEIO - Semaglutide 1.0 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 2,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 0.40ML (40 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Home Kit. Custom Rx for N/V mitigation, dosing flexibility, and added B-6.'
          },
          supply8: {
            name: 'FARMAKEIO - Semaglutide 1.0 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 4,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 0.40ML (40 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Home Kit. Custom Rx for N/V mitigation, dosing flexibility, and added B-6.'
          }
        },
        {
          dose: '1.7 mg', mg: 1.7, units: 68,
          vials4: '3 ml', vials8: '3 ml x 2',
          drugFormulation: 'Semaglutide/B-6 2.5mg/25mg per mL Home Kit',
          supply4: {
            name: 'FARMAKEIO - Semaglutide 1.7 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 3,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 0.68ML (68 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Home Kit. Custom Rx for N/V mitigation, dosing flexibility, and added B-6.'
          },
          supply8: {
            name: 'FARMAKEIO - Semaglutide 1.7 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 6,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 0.68ML (68 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Home Kit. Custom Rx for N/V mitigation, dosing flexibility, and added B-6.'
          }
        },
        {
          dose: '2.5 mg', mg: 2.5, units: 100,
          vials4: '4 ml', vials8: '4 ml x 2',
          drugFormulation: 'Semaglutide/B-6 2.5mg/25mg per mL Home Kit',
          supply4: {
            name: 'FARMAKEIO - Semaglutide 2.5 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 4,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 1.00ML (100 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Home Kit. Custom Rx for N/V mitigation, dosing flexibility, and added B-6.'
          },
          supply8: {
            name: 'FARMAKEIO - Semaglutide 2.5 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 8,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 1.00ML (100 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Home Kit. Custom Rx for N/V mitigation, dosing flexibility, and added B-6.'
          }
        }
      ]
    },

    farmakeio_tirz: {
      /* THE UNIT COUNTS ARE FARMAKEIO'S ROUNDING, NOT OURS, AND 2.5 mg IS
         DELIBERATELY NOT THE NEAREST UNIT.

         Raised with Don on 2026-09-15 during the prescribing review and
         confirmed: correct as it stands, use it.

         At 18 mg/ml every other row here rounds to the nearest unit. 2.5 mg
         does not:

           dose      stated  delivers   needed   nearest
           2.5 mg     13      2.34 mg    13.89     14      <- rounds DOWN, -6.4%
           4.5 mg     25      4.50 mg    25.00     25
           7.5 mg     42      7.56 mg    41.67     42
           9 mg       50      9.00 mg    50.00     50
           13.5 mg    75      13.50 mg   75.00     75
           15 mg      83      14.94 mg   83.33     83

         FarmaKeio asked for the 2.5 / 4.5 / 7.5 ladder, and the awkward
         arithmetic only appeared when they moved to a single 18 mg/ml
         concentration - before that the numbers came out clean. KORB and the
         pharmacy went back and forth on the rounding and settled on this,
         which is what has been dispensed for roughly a year. Don's words:
         not as accurate as he would like, and it is what we are using.

         So DO NOT "correct" 13 to 14. It matches the pharmacy's own document,
         docs/pharmacy/Farmakeio_Tirzepatide_2025-11-26.md in
         korb-clinical-docs, and changing it here would put the sig out of step
         with what FarmaKeio actually compounds and labels. If it is ever
         revisited, it is revisited with the pharmacy first. */
      key: 'farmakeio_tirz',
      status: 'active',
      /* Arkansas only, by routing (2026-10-28). Outside Arkansas a patient may
         still hold FarmaKeio vials until converted, so the Dose Guide keeps it
         for them too. */
      patientGuideUntilConverted: true,
      statusNote: 'Arkansas patients, and Belmar-state patients under the B-6 exception (cannot have the Belmar additive, reason documented, from 2026-11-09). Everyone else converts to Premier or Belmar at their next follow-up.',
      /* What this product carries besides the GLP-1. Shown by the Dose Guide,
         which used to type it in its own table. */
      additive: 'Pyridoxine (Vitamin B-6)',
      compounded: true,   // compounded by the pharmacy
      pharmacy: 'farmakeio',
      drug: 'tirzepatide',
      label: 'FarmaKeio \u2014 Tirzepatide / B-6 Home Kit',
      visibility: 'provider',
      route: 'subcutaneous',
      frequency: 'once weekly',
      orderVia: 'Tebra Compound',
      formulation: 'Tirzepatide 18 mg / Pyridoxine (B-6) 25 mg per mL \u2014 HOME KIT',
      formulationNote: 'Single concentration for every dose. Dose is set by volume.',
      doses: [
        {
          dose: '2.5 mg', mg: 2.5, units: 13, priceTier: 'T1A',
          vials4: '1 ml', vials8: '1 ml x 2',
          drugFormulation: 'Tirzepatide/B-6 18mg/25mg per mL Home Kit',
          supply4: {
            name: 'FARMAKEIO - Tirzepatide 2.5 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 1,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 0.13ML (13 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Home Kit. Custom Rx for N/V mitigation, dosing flexibility, and added B-6.'
          },
          supply8: {
            name: 'FARMAKEIO - Tirzepatide 2.5 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 2,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 0.13ML (13 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard 28 days after first use.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Home Kit. Custom Rx for N/V mitigation, dosing flexibility, and added B-6.'
          }
        },
        {
          dose: '4.5 mg', mg: 4.5, units: 25, priceTier: 'T1A',
          vials4: '1 ml', vials8: '1 ml x 2',
          drugFormulation: 'Tirzepatide/B-6 18mg/25mg per mL Home Kit',
          supply4: {
            name: 'FARMAKEIO - Tirzepatide 4.5 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 1,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 0.25ML (25 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Home Kit. Custom Rx for N/V mitigation, dosing flexibility, and added B-6.'
          },
          supply8: {
            name: 'FARMAKEIO - Tirzepatide 4.5 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 2,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 0.25ML (25 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Home Kit. Custom Rx for N/V mitigation, dosing flexibility, and added B-6.'
          }
        },
        {
          dose: '7.5 mg', mg: 7.5, units: 42, priceTier: 'T2A',
          vials4: '2 ml', vials8: '2 ml x 2',
          drugFormulation: 'Tirzepatide/B-6 18mg/25mg per mL Home Kit',
          supply4: {
            name: 'FARMAKEIO - Tirzepatide 7.5 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 2,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 0.42ML (42 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Home Kit. Custom Rx for N/V mitigation, dosing flexibility, and added B-6.'
          },
          supply8: {
            name: 'FARMAKEIO - Tirzepatide 7.5 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 4,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 0.42ML (42 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Home Kit. Custom Rx for N/V mitigation, dosing flexibility, and added B-6.'
          }
        },
        {
          dose: '9 mg', mg: 9, units: 50, priceTier: 'T2A',
          vials4: '2 ml', vials8: '2 ml x 2',
          drugFormulation: 'Tirzepatide/B-6 18mg/25mg per mL Home Kit',
          supply4: {
            name: 'FARMAKEIO - Tirzepatide 9 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 2,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 0.50ML (50 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Home Kit. Custom Rx for N/V mitigation, dosing flexibility, and added B-6.'
          },
          supply8: {
            name: 'FARMAKEIO - Tirzepatide 9 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 4,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 0.50ML (50 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Home Kit. Custom Rx for N/V mitigation, dosing flexibility, and added B-6.'
          }
        },
        {
          dose: '13.5 mg', mg: 13.5, units: 75, priceTier: 'T3A',
          vials4: '3 ml', vials8: '3 ml x 2',
          drugFormulation: 'Tirzepatide/B-6 18mg/25mg per mL Home Kit',
          supply4: {
            name: 'FARMAKEIO - Tirzepatide 13.5 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 3,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 0.75ML (75 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Home Kit. Custom Rx for N/V mitigation, dosing flexibility, and added B-6.'
          },
          supply8: {
            name: 'FARMAKEIO - Tirzepatide 13.5 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 6,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 0.75ML (75 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Home Kit. Custom Rx for N/V mitigation, dosing flexibility, and added B-6.'
          }
        },
        {
          dose: '15 mg', mg: 15, units: 83, priceTier: 'T3A',
          vials4: '4 ml', vials8: '4 ml x 2',
          drugFormulation: 'Tirzepatide/B-6 18mg/25mg per mL Home Kit',
          supply4: {
            name: 'FARMAKEIO - Tirzepatide 15 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 4,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 0.83ML (83 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Home Kit. Custom Rx for N/V mitigation, dosing flexibility, and added B-6.'
          },
          supply8: {
            name: 'FARMAKEIO - Tirzepatide 15 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 8,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 0.83ML (83 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Home Kit. Custom Rx for N/V mitigation, dosing flexibility, and added B-6.'
          }
        }
      ]
    },

    greenwich_tirz: {
      key: 'greenwich_tirz',
      compounded: true,   // compounded by the pharmacy
      pharmacy: 'greenwich',
      drug: 'tirzepatide',
      label: 'Greenwich \u2014 Tirzepatide / B-12 (RETIRED)',
      visibility: 'provider',
      status: 'retired',
      retired: true,
      retiredOn: '2026-09-11',
      movesTo: 'belmar_tirz',
      statusNote: 'RETIRED 2026-09-11 in every state. Do not prescribe, do not continue, ' +
                  'do not order. All tirzepatide moves to Belmar, California first. This ' +
                  'record is kept so anyone reading an order placed before 2026-09-11 can ' +
                  'still see what was dispensed. It is not a live option.',
      route: 'subcutaneous',
      frequency: 'once weekly',
      orderVia: 'Tebra Compound',
      formulation: 'KBH Tirzepatide + B12 Injection \u2014 concentration varies by dose',
      formulationNote: 'Dose is set by concentration, not volume. Every dose injects 0.50 mL (50 units). 4-week supply is written as 2 ml (one 2 ml vial); 8-week supply is written as 4 ml (two 2 ml vials).',
      doses: [
        {
          dose: '2.5 mg', mg: 2.5, units: 50, priceTier: 'T1A',
          conc: '5 mg/500 mcg/ml',
          vials4: '2 ml vial', vials8: '2 ml x 2 vials',
          drugFormulation: 'KBH    Tirzepatide + B12 Injection 5mg/0.5mg/mL',
          supply4: {
            name: 'GREENWICH - Tirzepatide 2.5 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 2,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 0.50ML (50 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12'
          },
          supply8: {
            name: 'GREENWICH - Tirzepatide 2.5 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 4,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 0.50ML (50 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12'
          }
        },
        {
          dose: '5 mg', mg: 5, units: 50, priceTier: 'T1A',
          conc: '10 mg/500 mcg/ml',
          vials4: '2 ml vial', vials8: '2 ml x 2 vials',
          drugFormulation: 'KBH    Tirzepatide + B12 Injection 10mg/0.5mg/mL',
          supply4: {
            name: 'GREENWICH - Tirzepatide 5 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 2,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 0.50ML (50 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12'
          },
          supply8: {
            name: 'GREENWICH - Tirzepatide 5 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 4,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 0.50ML (50 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12'
          }
        },
        {
          dose: '7.5 mg', mg: 7.5, units: 50, priceTier: 'T2A',
          conc: '15 mg/500 mcg/ml',
          vials4: '2 ml vial', vials8: '2 ml x 2 vials',
          drugFormulation: 'KBH    Tirzepatide + B12 Injection 15mg/0.5mg/mL',
          supply4: {
            name: 'GREENWICH - Tirzepatide 7.5 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 2,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 0.50ML (50 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12'
          },
          supply8: {
            name: 'GREENWICH - Tirzepatide 7.5 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 4,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 0.50ML (50 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12'
          }
        },
        {
          dose: '10 mg', mg: 10, units: 50, priceTier: 'T2A',
          conc: '20 mg/500 mcg/ml',
          vials4: '2 ml vial', vials8: '2 ml x 2 vials',
          drugFormulation: 'KBH    Tirzepatide + B12 Injection 20mg/0.5mg/mL',
          supply4: {
            name: 'GREENWICH - Tirzepatide 10 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 2,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 0.50ML (50 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12'
          },
          supply8: {
            name: 'GREENWICH - Tirzepatide 10 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 4,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 0.50ML (50 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12'
          }
        },
        {
          dose: '12.5 mg', mg: 12.5, units: 50, priceTier: 'T3A',
          conc: '25 mg/500 mcg/ml',
          vials4: '2 ml vial', vials8: '2 ml x 2 vials',
          drugFormulation: 'KBH    Tirzepatide + B12 Injection 25mg/0.5mg/mL',
          supply4: {
            name: 'GREENWICH - Tirzepatide 12.5 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 2,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 0.50ML (50 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12'
          },
          supply8: {
            name: 'GREENWICH - Tirzepatide 12.5 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 4,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 0.50ML (50 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12'
          }
        },
        {
          dose: '15 mg', mg: 15, units: 50, priceTier: 'T3A',
          conc: '30 mg/500 mcg/ml',
          vials4: '2 ml vial', vials8: '2 ml x 2 vials',
          drugFormulation: 'KBH    Tirzepatide + B12 Injection 30mg/0.5mg/mL',
          supply4: {
            name: 'GREENWICH - Tirzepatide 15 mg - 4-Week Supply',
            allowSubstitution: true,
            quantity: 2,
            unit: 'ml',
            refill: 0,
            days: 28,
            ptInstructions: 'INJECT 0.50ML (50 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12'
          },
          supply8: {
            name: 'GREENWICH - Tirzepatide 15 mg - 8-Week Supply',
            allowSubstitution: true,
            quantity: 4,
            unit: 'ml',
            refill: 0,
            days: 56,
            ptInstructions: 'INJECT 0.50ML (50 UNITS) SUBCUTANEOUSLY ONCE WEEKLY. Discard after 4 doses or 28 days.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx for N/V mitigation, dosing flexibility, and added B-12'
          }
        }
      ]
    },

    premier_oral_sema: {
      key: 'premier_oral_sema',
      compounded: true,   // compounded by the pharmacy
      pharmacy: 'premier',
      drug: 'semaglutide',
      label: 'Premier \u2014 Oral Semaglutide Dots',
      visibility: 'provider',
      route: 'sublingual',
      frequency: 'once daily',
      orderVia: 'Tebra Compound',
      positioning: 'Consider for patients who prefer a daily option to injections, or who cannot tolerate injectables. Longevity alone is not an indication: document the condition being treated. Weight loss: start at 5 mg (30-day starter or 90 days); 10 mg after at least 4 weeks if response is short and side effects are mild; 20 mg only if 10 mg has stalled and is tolerated, never as a start. 1 mg is the Metabolic Low-Dose Pathway and maintenance only. Coming from injections, restart at 5 mg: never convert by equivalence. Prescribe by Dot strength.',
      doses: [
        {
          dose: '1 mg', mg: 1,
          presentation: 'Oral Dot #90',
          chargeCode: 'FITSemOrl90',
          drugFormulation: 'Semaglutide Oral Dot 1mg',
          rx: {
            name: 'PREMIER - Oral Semaglutide 1 mg - 90 Day Supply',
            allowSubstitution: true,
            quantity: 90,
            unit: 'each',
            refill: 0,
            days: 90,
            ptInstructions: 'DISSOLVE 1 DOT UNDER TONGUE DAILY ON EMPTY STOMACH. NO FOOD OR DRINK 15 MIN AFTER.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx - no FDA-approved or commercially available equivalent.'
          }
        },
        {
          dose: '5 mg', mg: 5,
          presentation: 'Oral Dot #90',
          chargeCode: 'FITSemOrlLOW_90',
          drugFormulation: 'Semaglutide Oral Dot 5mg',
          rx: {
            name: 'PREMIER - Oral Semaglutide 5 mg - 90 Day Supply',
            allowSubstitution: true,
            quantity: 90,
            unit: 'each',
            refill: 0,
            days: 90,
            ptInstructions: 'DISSOLVE 1 DOT UNDER TONGUE DAILY ON EMPTY STOMACH. NO FOOD OR DRINK 15 MIN AFTER.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx - no FDA-approved or commercially available equivalent.'
          }
        },
        {
          dose: '5 mg (30 days)', mg: 5,
          presentation: 'Oral Dot #30',
          chargeCode: 'FITSemOrlLOW_30',
          drugFormulation: 'Semaglutide Oral Dot 5mg',
          rx: {
            name: 'PREMIER - Oral Semaglutide 5 mg - 30 Day Supply',
            allowSubstitution: true,
            quantity: 30,
            unit: 'each',
            refill: 0,
            days: 30,
            ptInstructions: 'DISSOLVE 1 DOT UNDER TONGUE DAILY ON EMPTY STOMACH. NO FOOD OR DRINK 15 MIN AFTER.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx - no FDA-approved or commercially available equivalent.'
          }
        },
        {
          dose: '10 mg', mg: 10,
          presentation: 'Oral Dot #90',
          chargeCode: 'FITSemOrlMID_90',
          drugFormulation: 'Semaglutide Oral Dot 10mg',
          rx: {
            name: 'PREMIER - Oral Semaglutide 10 mg - 90 Day Supply',
            allowSubstitution: true,
            quantity: 90,
            unit: 'each',
            refill: 0,
            days: 90,
            ptInstructions: 'DISSOLVE 1 DOT UNDER TONGUE DAILY ON EMPTY STOMACH. NO FOOD OR DRINK 15 MIN AFTER.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx - no FDA-approved or commercially available equivalent.'
          }
        },
        {
          dose: '10 mg (30 days)', mg: 10,
          presentation: 'Oral Dot #30',
          chargeCode: 'FITSemOrlFUL_30',
          drugFormulation: 'Semaglutide Oral Dot 10mg',
          rx: {
            name: 'PREMIER - Oral Semaglutide 10 mg - 30 Day Supply',
            allowSubstitution: true,
            quantity: 30,
            unit: 'each',
            refill: 0,
            days: 30,
            ptInstructions: 'DISSOLVE 1 DOT UNDER TONGUE DAILY ON EMPTY STOMACH. NO FOOD OR DRINK 15 MIN AFTER.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx - no FDA-approved or commercially available equivalent.'
          }
        },
        {
          dose: '20 mg', mg: 20,
          presentation: 'Oral Dot #90',
          chargeCode: 'FITSemOrlHIGH_90',
          drugFormulation: 'Semaglutide Oral Dot 20mg',
          rx: {
            name: 'PREMIER - Oral Semaglutide 20 mg - 90 Day Supply',
            allowSubstitution: true,
            quantity: 90,
            unit: 'each',
            refill: 0,
            days: 90,
            ptInstructions: 'DISSOLVE 1 DOT UNDER TONGUE DAILY ON EMPTY STOMACH. NO FOOD OR DRINK 15 MIN AFTER.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx - no FDA-approved or commercially available equivalent.'
          }
        },
        {
          dose: '20 mg (30 days)', mg: 20,
          presentation: 'Oral Dot #30',
          chargeCode: 'FITSemOrlFUL_30',
          drugFormulation: 'Semaglutide Oral Dot 20mg',
          rx: {
            name: 'PREMIER - Oral Semaglutide 20 mg - 30 Day Supply',
            allowSubstitution: true,
            quantity: 30,
            unit: 'each',
            refill: 0,
            days: 30,
            ptInstructions: 'DISSOLVE 1 DOT UNDER TONGUE DAILY ON EMPTY STOMACH. NO FOOD OR DRINK 15 MIN AFTER.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx - no FDA-approved or commercially available equivalent.'
          }
        }
      ]
    },

    premier_oral_tirz: {
      key: 'premier_oral_tirz',
      compounded: true,   // compounded by the pharmacy
      pharmacy: 'premier',
      drug: 'tirzepatide',
      label: 'Premier \u2014 Oral Tirzepatide Dots',
      exclusiveTo: 'premier',
      exclusiveNote: 'Oral tirzepatide is only available from Premier. No other pharmacy ' +
        'offers an oral tirzepatide product.',
      visibility: 'provider',
      route: 'sublingual',
      frequency: 'once daily',
      orderVia: 'Tebra Compound',
      doses: [
        {
          dose: '3 mg', mg: 3,
          presentation: 'Oral Dot #90',
          chargeCode: 'FITTirOrl90',
          drugFormulation: 'Tirzepatide Oral Dot 3mg',
          rx: {
            name: 'PREMIER - Oral Tirzepatide 3 mg - 90 Day Supply',
            allowSubstitution: true,
            quantity: 90,
            unit: 'each',
            refill: 0,
            days: 90,
            ptInstructions: 'DISSOLVE 1 DOT UNDER TONGUE DAILY ON EMPTY STOMACH. NO FOOD OR DRINK 15 MIN AFTER.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx - no FDA-approved or commercially available equivalent.'
          }
        },
        {
          dose: '6 mg', mg: 6,
          presentation: 'Oral Dot #180',
          chargeCode: 'FITTirOrl180',
          drugFormulation: 'Tirzepatide Oral Dot 3mg',
          rx: {
            name: 'PREMIER - Oral Tirzepatide 6 mg - 90 Day Supply',
            allowSubstitution: true,
            quantity: 180,
            unit: 'each',
            refill: 0,
            days: 90,
            ptInstructions: 'DISSOLVE 2 DOTS UNDER TONGUE DAILY ON EMPTY STOMACH. NO FOOD OR DRINK 15 MIN AFTER.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx - no FDA-approved or commercially available equivalent.'
          }
        }
      ]
    },

    belmar_oral_sema: {
      key: 'belmar_oral_sema',
      compounded: true,   // compounded by the pharmacy
      pharmacy: 'belmar',
      drug: 'semaglutide',
      label: 'Belmar \u2014 Oral Semaglutide FastSL',
      visibility: 'provider',
      route: 'sublingual',
      frequency: 'once daily',
      orderVia: 'Tebra Compound',
      doses: [
        {
          dose: '1 mg', mg: 1,
          presentation: 'FastSL Tablet #90',
          chargeCode: 'FITSemOrl90',
          drugFormulation: 'Semaglutide FastSL 1mg',
          rx: {
            name: 'BELMAR - Oral Semaglutide 1 mg - 90 Day Supply',
            allowSubstitution: true,
            quantity: 90,
            unit: 'each',
            refill: 0,
            days: 90,
            ptInstructions: 'DISSOLVE 1 TABLET UNDER TONGUE DAILY ON EMPTY STOMACH. NO FOOD OR DRINK 15 MIN AFTER.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx - no FDA-approved or commercially available equivalent.'
          }
        }
      ]
    },

    /* ARKANSAS ORAL LOW DOSE (Don, 2026-11-02). FarmaKeio confirmed it fills
       oral semaglutide for Arkansas. A separate product from the retired
       farmakeio_oral_sema, which stays as it is so FarmaKeio 0.5 mg patients in
       other states can still be converted. 1 mg only, matching the 0.5 mg
       retirement everywhere else. FITSemOrl90 ($299): Nick, 2026-11-03, set
       every 1 mg 90-day supply to one code and price at all three pharmacies
       (Premier Dot, Belmar FastSL, FarmaKeio RDT). Which Arkansas
       patients it is for is in the internal provider reference, not here. */
    farmakeio_oral_sema_ar: {
      key: 'farmakeio_oral_sema_ar',
      compounded: true,   // compounded by the pharmacy
      pharmacy: 'farmakeio',
      drug: 'semaglutide',
      label: 'FarmaKeio — Oral Semaglutide (Arkansas)',
      exclusiveTo: 'farmakeio',
      exclusiveNote: 'Arkansas only. 1 mg low daily dose: Metabolic Low-Dose Pathway and maintenance. No weight loss strengths. Check the internal provider reference for which Arkansas patients it is for.',
      visibility: 'provider',
      route: 'sublingual',
      frequency: 'once daily',
      orderVia: 'Tebra Compound',
      positioning: 'Arkansas only. A low daily dose (1 mg) for maintenance or a documented metabolic diagnosis, for patients who prefer a daily option to injections. Prescribe by tablet strength; never convert from an injected dose.',
      doses: [
        {
          dose: '1 mg', mg: 1,
          presentation: 'Oral RDT #90',
          chargeCode: 'FITSemOrl90',
          drugFormulation: 'Semaglutide Oral RDT 1mg',
          rx: {
            name: 'FARMAKEIO - Oral Semaglutide 1 mg - 90 Day Supply',
            allowSubstitution: true,
            quantity: 90,
            unit: 'each',
            refill: 0,
            days: 90,
            ptInstructions: 'DISSOLVE 1 TABLET UNDER TONGUE DAILY ON EMPTY STOMACH. NO FOOD OR DRINK 15 MIN AFTER.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx - no FDA-approved or commercially available equivalent.'
          }
        }
      ]
    },

    farmakeio_oral_sema: {
      key: 'farmakeio_oral_sema',
      status: 'retired',
      retired: true,
      retiredOn: '2026-10-22',
      patientGuideUntilConverted: true,
      statusNote: 'RETIRED FOR PRESCRIBING 2026-10-22 with the rest of FarmaKeio GLP-1, and still retired in Arkansas when FarmaKeio injectables came back there on 2026-10-28 (Don): Arkansas has brand oral only. Kept so a patient still holding FarmaKeio vials can read their draw-up in the Dose Guide until they are converted, and so a provider can see what the patient was on.',
      compounded: true,   // compounded by the pharmacy
      pharmacy: 'farmakeio',
      drug: 'semaglutide',
      label: 'FarmaKeio \u2014 Oral Semaglutide',
      visibility: 'provider',
      route: 'sublingual',
      frequency: 'once daily',
      orderVia: 'Tebra Compound',
      presentationNote: 'The FarmaKeio pricing section calls these Oral Dots; the Tebra favorites section calls them Oral RDT. Same product, 90-day supply.',
      doses: [
        {
          dose: '0.5 mg', mg: 0.5,
          presentation: 'Oral Dot / RDT #90',
          chargeCode: 'FITSemOrl90', price: 299,
          drugFormulation: 'Semaglutide Oral RDT 0.5mg',
          rx: {
            name: 'FARMAKEIO - Oral Semaglutide 0.5 mg - 90 Day Supply',
            allowSubstitution: true,
            quantity: 90,
            unit: 'each',
            refill: 0,
            days: 90,
            ptInstructions: 'DISSOLVE 1 TABLET UNDER TONGUE DAILY ON EMPTY STOMACH. NO FOOD OR DRINK 15 MIN AFTER.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx - no FDA-approved or commercially available equivalent.'
          }
        },
        {
          dose: '1 mg', mg: 1,
          presentation: 'Oral Dot / RDT #90',
          chargeCode: 'FITSemOrl180', price: 399,
          drugFormulation: 'Semaglutide Oral RDT 1mg',
          rx: {
            name: 'FARMAKEIO - Oral Semaglutide 1 mg - 90 Day Supply',
            allowSubstitution: true,
            quantity: 90,
            unit: 'each',
            refill: 0,
            days: 90,
            ptInstructions: 'DISSOLVE 1 TABLET UNDER TONGUE DAILY ON EMPTY STOMACH. NO FOOD OR DRINK 15 MIN AFTER.',
            reasonForCompounding: 'N/V mitigation & flexibility',
            pharmacyNotes: 'Bill to KORB Health Group and ship to the patient. Custom Rx - no FDA-approved or commercially available equivalent.'
          }
        }
      ]
    },

    /* ── BRAND NAME — Tebra STANDARD prescriptions, not Compound ─────────── */
    zepbound: {
      key: 'zepbound',
      compounded: false,  // brand product, fulfilled by the manufacturer
      brandFamily: 'Zepbound',
      presentationLabel: 'KwikPen',
      pharmacy: 'lillydirect',
      altChannels: ['local_pharmacy'],
      drug: 'tirzepatide',
      label: 'Zepbound (tirzepatide) \u2014 brand name',
      brandName: true,
      visibility: 'provider',
      route: 'subcutaneous',
      frequency: 'once weekly',
      presentation: 'KwikPen \u2014 disposable multi-dose, single-patient-use prefilled pen',
      presentationNote: 'KwikPen only. Do NOT prescribe the single-dose vial presentation.',
      penContains: 'One KwikPen holds 4 fixed weekly doses. The pen locks out after the ' +
        'fourth dose and is then discarded, including any leftover medicine. Do not ' +
        'transfer from the pen into a syringe.',
      dropdownWarning: 'Tebra lists BOTH presentations. The vial reads "Zepbound X mg/' +
        '0.5 ml subcutaneous solution"; the pen reads "Zepbound kwikpen X mg/0.6 ml ...". ' +
        'Selecting the 0.5 mL vial with quantity 1 dispenses ONE WEEK instead of four. ' +
        'The bracketed figure in the pen entry is total pen content \u2014 4 doses x 0.6 mL ' +
        '= 2.4 mL \u2014 which is Tebra confirming the 4-dose device.',
      dropdownNote: 'Strings verified against the Tebra drug search 2026-08-09. The 12.5 mg ' +
        'entry displays as "...pen inject" in the dropdown; that is the list truncating ' +
        'on width, not the stored text.',
      strengths: '2.5, 5, 7.5, 10, 12.5 and 15 mg \u2014 all 0.6 mL',
      retailOption: 'LillyDirect self-pay with free home delivery, or retail pickup at ' +
                    'Walmart Pharmacy.',
      orderVia: 'Tebra Standard prescription',
      pharmacyAddress: 'LillyDirect Self Pay Pharmacy Solutions, 4343 Equity Dr, Columbus, OH 43228-3842 \u00b7 (833) 432-4322',
      dispensing: [
        { key: 'rx4', label: '4-week (28-day)', quantity: 1, unit: 'pen', refill: 0, days: 28,
          use: 'New prescription or any dose change. Use until the dose is stable.' },
        { key: 'rx8', label: '8-week (56-day) \u2014 1 pen + 1 refill', quantity: 1, unit: 'pen', refill: 1, days: 28,
          use: 'Clinically stable patients only. Each fill is one pen covering 4 weeks.' },
        /* Don, 2026-09-06. Brand pharmacies will not ship more than 4 weeks of an
           injectable at a time, so a 12-week program is the same 4-week fill with two
           refills rather than a bigger shipment. Days supply stays 28 because it
           describes the fill, which is the rule used everywhere in this file. */
        { key: "rx12", label: "12-week (84-day) \u2014 1 pen + 2 refills", quantity: 1, unit: "pen", refill: 2, days: 28,
          use: "Clinically stable patients on a settled dose. Three fills of one pen, four weeks each." }
      ],
      doses: [
        { dose: '2.5 mg', mg: 2.5, use: 'Initiation',
          rx4: { drug: 'Zepbound kwikpen 2.5 mg/0.6 ml(10 mg/2.4 ml) subcutaneous pen injector', label: 'Zepbound 2.5 mg SQ 4-week',
                 ptInstructions: 'Inject 2.5 mg subcutaneously once weekly for 4 weeks. Multi-dose pen - discard after 4 doses.',
                 quantity: 1, refill: 0, days: 28 },
          rx12: { drug: 'Zepbound kwikpen 2.5 mg/0.6 ml(10 mg/2.4 ml) subcutaneous pen injector', label: 'Zepbound 2.5 mg SQ 12-week',
                 ptInstructions: 'Inject 2.5 mg subcutaneously once weekly. Multi-dose pen - discard after 4 doses.',
                 quantity: 1, refill: 2, days: 28 },
          rx8: { drug: 'Zepbound kwikpen 2.5 mg/0.6 ml(10 mg/2.4 ml) subcutaneous pen injector', label: 'Zepbound 2.5 mg SQ 8-week',
                 ptInstructions: 'Inject 2.5 mg subcutaneously once weekly. Multi-dose pen - discard after 4 doses.',
                 quantity: 1, refill: 1, days: 28 } },
        { dose: '5 mg', mg: 5, use: 'Titration',
          rx4: { drug: 'Zepbound kwikpen 5 mg/0.6 ml (20 mg/2.4 ml) subcutaneous pen injector', label: 'Zepbound 5 mg SQ 4-week',
                 ptInstructions: 'Inject 5 mg subcutaneously once weekly for 4 weeks. Multi-dose pen - discard after 4 doses.',
                 quantity: 1, refill: 0, days: 28 },
          rx12: { drug: 'Zepbound kwikpen 5 mg/0.6 ml (20 mg/2.4 ml) subcutaneous pen injector', label: 'Zepbound 5 mg SQ 12-week',
                 ptInstructions: 'Inject 5 mg subcutaneously once weekly. Multi-dose pen - discard after 4 doses.',
                 quantity: 1, refill: 2, days: 28 },
          rx8: { drug: 'Zepbound kwikpen 5 mg/0.6 ml (20 mg/2.4 ml) subcutaneous pen injector', label: 'Zepbound 5 mg SQ 8-week',
                 ptInstructions: 'Inject 5 mg subcutaneously once weekly. Multi-dose pen - discard after 4 doses.',
                 quantity: 1, refill: 1, days: 28 } },
        { dose: '7.5 mg', mg: 7.5, use: 'Titration',
          rx4: { drug: 'Zepbound kwikpen 7.5 mg/0.6 ml(30 mg/2.4 ml) subcutaneous pen injector', label: 'Zepbound 7.5 mg SQ 4-week',
                 ptInstructions: 'Inject 7.5 mg subcutaneously once weekly for 4 weeks. Multi-dose pen - discard after 4 doses.',
                 quantity: 1, refill: 0, days: 28 },
          rx12: { drug: 'Zepbound kwikpen 7.5 mg/0.6 ml(30 mg/2.4 ml) subcutaneous pen injector', label: 'Zepbound 7.5 mg SQ 12-week',
                 ptInstructions: 'Inject 7.5 mg subcutaneously once weekly. Multi-dose pen - discard after 4 doses.',
                 quantity: 1, refill: 2, days: 28 },
          rx8: { drug: 'Zepbound kwikpen 7.5 mg/0.6 ml(30 mg/2.4 ml) subcutaneous pen injector', label: 'Zepbound 7.5 mg SQ 8-week',
                 ptInstructions: 'Inject 7.5 mg subcutaneously once weekly. Multi-dose pen - discard after 4 doses.',
                 quantity: 1, refill: 1, days: 28 } },
        { dose: '10 mg', mg: 10, use: 'Advanced dose',
          rx4: { drug: 'Zepbound kwikpen 10 mg/0.6 ml (40 mg/2.4 ml) subcutaneous pen injector', label: 'Zepbound 10 mg SQ 4-week',
                 ptInstructions: 'Inject 10 mg subcutaneously once weekly for 4 weeks. Multi-dose pen - discard after 4 doses.',
                 quantity: 1, refill: 0, days: 28 },
          rx12: { drug: 'Zepbound kwikpen 10 mg/0.6 ml (40 mg/2.4 ml) subcutaneous pen injector', label: 'Zepbound 10 mg SQ 12-week',
                 ptInstructions: 'Inject 10 mg subcutaneously once weekly. Multi-dose pen - discard after 4 doses.',
                 quantity: 1, refill: 2, days: 28 },
          rx8: { drug: 'Zepbound kwikpen 10 mg/0.6 ml (40 mg/2.4 ml) subcutaneous pen injector', label: 'Zepbound 10 mg SQ 8-week',
                 ptInstructions: 'Inject 10 mg subcutaneously once weekly. Multi-dose pen - discard after 4 doses.',
                 quantity: 1, refill: 1, days: 28 } },
        { dose: '12.5 mg', mg: 12.5, use: 'Advanced dose',
          rx4: { drug: 'Zepbound kwikpen 12.5 mg/0.6 ml (50 mg/2.4 ml) subcutaneous pen injector', label: 'Zepbound 12.5 mg SQ 4-week',
                 ptInstructions: 'Inject 12.5 mg subcutaneously once weekly for 4 weeks. Multi-dose pen - discard after 4 doses.',
                 quantity: 1, refill: 0, days: 28 },
          rx12: { drug: 'Zepbound kwikpen 12.5 mg/0.6 ml (50 mg/2.4 ml) subcutaneous pen injector', label: 'Zepbound 12.5 mg SQ 12-week',
                 ptInstructions: 'Inject 12.5 mg subcutaneously once weekly. Multi-dose pen - discard after 4 doses.',
                 quantity: 1, refill: 2, days: 28 },
          rx8: { drug: 'Zepbound kwikpen 12.5 mg/0.6 ml (50 mg/2.4 ml) subcutaneous pen injector', label: 'Zepbound 12.5 mg SQ 8-week',
                 ptInstructions: 'Inject 12.5 mg subcutaneously once weekly. Multi-dose pen - discard after 4 doses.',
                 quantity: 1, refill: 1, days: 28 } },
        { dose: '15 mg', mg: 15, use: 'Maintenance / maximum dose',
          rx4: { drug: 'Zepbound kwikpen 15 mg/0.6 ml (60 mg/2.4 ml) subcutaneous pen injector', label: 'Zepbound 15 mg SQ 4-week',
                 ptInstructions: 'Inject 15 mg subcutaneously once weekly for 4 weeks. Multi-dose pen - discard after 4 doses.',
                 quantity: 1, refill: 0, days: 28 },
          rx12: { drug: 'Zepbound kwikpen 15 mg/0.6 ml (60 mg/2.4 ml) subcutaneous pen injector', label: 'Zepbound 15 mg SQ 12-week',
                 ptInstructions: 'Inject 15 mg subcutaneously once weekly. Multi-dose pen - discard after 4 doses.',
                 quantity: 1, refill: 2, days: 28 },
          rx8: { drug: 'Zepbound kwikpen 15 mg/0.6 ml (60 mg/2.4 ml) subcutaneous pen injector', label: 'Zepbound 15 mg SQ 8-week',
                 ptInstructions: 'Inject 15 mg subcutaneously once weekly. Multi-dose pen - discard after 4 doses.',
                 quantity: 1, refill: 1, days: 28 } }
      ],
      prescribingNotes: [
        'Sent electronically through Tebra as a STANDARD prescription. No insurance ' +
        'billing and no prior authorization.',
        'Patient completes enrolment, payment and shipping directly with LillyDirect.',
        'PEN NEEDLES ARE REQUIRED and are not included. The patient purchases them, ' +
        'and they can be added at LillyDirect checkout. Each injection uses a new needle.',
        'Zepbound is sold in three formats. KORB uses the KwikPen only.',
        'Rotate injection sites. Follow standard tirzepatide titration principles.',
        'Early refills or replacement shipments are decided by the pharmacy, not KORB.'
      ]
    },
    foundayo: {
      key: "foundayo",
      compounded: false,  // brand product, fulfilled by the manufacturer
      brandFamily: "Foundayo",
      presentationLabel: "Oral tablet",
      pharmacy: "lillydirect",
      altChannels: [
        "local_pharmacy"
      ],
      drug: "orforglipron",
      label: "Foundayo (orforglipron) — brand name oral",
      brandName: true,
      visibility: "provider",
      route: "oral",
      frequency: "once daily",
      presentation: "Oral tablet",
      orderVia: "Tebra Standard prescription",
      pharmacyAddress: "LillyDirect Self Pay Pharmacy Solutions, 4343 Equity Dr, Columbus, OH 43228-3842 \u00b7 (833) 432-4322",
      titration: "Start 0.8 mg once daily. Increase to 2.5 mg after at least 30 days, then 5.5 mg after at least 30 days. Further increases to 9, 14.5 or 17.2 mg at minimum 30-day intervals based on response and tolerability. Maximum 17.2 mg daily.",
      dispensing: [
        { key: "rx30", label: "30-day supply", quantity: 30, refill: 0, days: 30,
          use: "New prescription or any dose change. Use until the dose is stable." },
        { key: "rx60", label: "60-day supply", quantity: 60, refill: 0, days: 60,
          use: "Clinically stable patients only. Quantity 60, no refill." },
        /* Don, 2026-09-06. Same as oral Wegovy: one fill, larger quantity, no refill. */
        { key: "rx90", label: "90-day supply", quantity: 90, refill: 0, days: 90,
          use: "Clinically stable patients on a settled dose. Quantity 90, no refill." }
      ],
      doses: [
        {
      dose: "0.8 mg",
      mg: 0.8,
      use: "Starting dose",
      rx30: { drug: "Foundayo 0.8 mg tablet", label: "Foundayo 0.8 mg tablet 30-day supply",
              ptInstructions: "Take 1 tablet by mouth once daily with or without food. Swallow whole. Do not break, crush, or chew.",
              quantity: 30, refill: 0, days: 30 },
      rx90: { drug: "Foundayo 0.8 mg tablet", label: "Foundayo 0.8 mg tablet 90-day supply",
              ptInstructions: "Take 1 tablet by mouth once daily with or without food. Swallow whole. Do not break, crush, or chew.",
              quantity: 90, refill: 0, days: 90 },
      rx60: { drug: "Foundayo 0.8 mg tablet", label: "Foundayo 0.8 mg tablet 60-day supply",
              ptInstructions: "Take 1 tablet by mouth once daily with or without food. Swallow whole. Do not break, crush, or chew.",
              quantity: 60, refill: 0, days: 60 }
        },
        {
      dose: "2.5 mg",
      mg: 2.5,
      use: "Titration",
      rx30: { drug: "Foundayo 2.5 mg tablet", label: "Foundayo 2.5 mg tablet 30-day supply",
              ptInstructions: "Take 1 tablet by mouth once daily with or without food. Swallow whole. Do not break, crush, or chew.",
              quantity: 30, refill: 0, days: 30 },
      rx90: { drug: "Foundayo 2.5 mg tablet", label: "Foundayo 2.5 mg tablet 90-day supply",
              ptInstructions: "Take 1 tablet by mouth once daily with or without food. Swallow whole. Do not break, crush, or chew.",
              quantity: 90, refill: 0, days: 90 },
      rx60: { drug: "Foundayo 2.5 mg tablet", label: "Foundayo 2.5 mg tablet 60-day supply",
              ptInstructions: "Take 1 tablet by mouth once daily with or without food. Swallow whole. Do not break, crush, or chew.",
              quantity: 60, refill: 0, days: 60 }
        },
        {
      dose: "5.5 mg",
      mg: 5.5,
      use: "Titration",
      rx30: { drug: "Foundayo 5.5 mg tablet", label: "Foundayo 5.5 mg tablet 30-day supply",
              ptInstructions: "Take 1 tablet by mouth once daily with or without food. Swallow whole. Do not break, crush, or chew.",
              quantity: 30, refill: 0, days: 30 },
      rx90: { drug: "Foundayo 5.5 mg tablet", label: "Foundayo 5.5 mg tablet 90-day supply",
              ptInstructions: "Take 1 tablet by mouth once daily with or without food. Swallow whole. Do not break, crush, or chew.",
              quantity: 90, refill: 0, days: 90 },
      rx60: { drug: "Foundayo 5.5 mg tablet", label: "Foundayo 5.5 mg tablet 60-day supply",
              ptInstructions: "Take 1 tablet by mouth once daily with or without food. Swallow whole. Do not break, crush, or chew.",
              quantity: 60, refill: 0, days: 60 }
        },
        {
      dose: "9 mg",
      mg: 9,
      use: "Advanced dose",
      rx30: { drug: "Foundayo 9 mg tablet", label: "Foundayo 9 mg tablet 30-day supply",
              ptInstructions: "Take 1 tablet by mouth once daily with or without food. Swallow whole. Do not break, crush, or chew.",
              quantity: 30, refill: 0, days: 30 },
      rx90: { drug: "Foundayo 9 mg tablet", label: "Foundayo 9 mg tablet 90-day supply",
              ptInstructions: "Take 1 tablet by mouth once daily with or without food. Swallow whole. Do not break, crush, or chew.",
              quantity: 90, refill: 0, days: 90 },
      rx60: { drug: "Foundayo 9 mg tablet", label: "Foundayo 9 mg tablet 60-day supply",
              ptInstructions: "Take 1 tablet by mouth once daily with or without food. Swallow whole. Do not break, crush, or chew.",
              quantity: 60, refill: 0, days: 60 }
        },
        {
      dose: "14.5 mg",
      mg: 14.5,
      use: "Advanced dose",
      rx30: { drug: "Foundayo 14.5 mg tablet", label: "Foundayo 14.5 mg tablet 30-day supply",
              ptInstructions: "Take 1 tablet by mouth once daily with or without food. Swallow whole. Do not break, crush, or chew.",
              quantity: 30, refill: 0, days: 30 },
      rx90: { drug: "Foundayo 14.5 mg tablet", label: "Foundayo 14.5 mg tablet 90-day supply",
              ptInstructions: "Take 1 tablet by mouth once daily with or without food. Swallow whole. Do not break, crush, or chew.",
              quantity: 90, refill: 0, days: 90 },
      rx60: { drug: "Foundayo 14.5 mg tablet", label: "Foundayo 14.5 mg tablet 60-day supply",
              ptInstructions: "Take 1 tablet by mouth once daily with or without food. Swallow whole. Do not break, crush, or chew.",
              quantity: 60, refill: 0, days: 60 }
        },
        {
      dose: "17.2 mg",
      mg: 17.2,
      use: "Maintenance / maximum dose",
      rx30: { drug: "Foundayo 17.2 mg tablet", label: "Foundayo 17.2 mg tablet 30-day supply",
              ptInstructions: "Take 1 tablet by mouth once daily with or without food. Swallow whole. Do not break, crush, or chew.",
              quantity: 30, refill: 0, days: 30 },
      rx90: { drug: "Foundayo 17.2 mg tablet", label: "Foundayo 17.2 mg tablet 90-day supply",
              ptInstructions: "Take 1 tablet by mouth once daily with or without food. Swallow whole. Do not break, crush, or chew.",
              quantity: 90, refill: 0, days: 90 },
      rx60: { drug: "Foundayo 17.2 mg tablet", label: "Foundayo 17.2 mg tablet 60-day supply",
              ptInstructions: "Take 1 tablet by mouth once daily with or without food. Swallow whole. Do not break, crush, or chew.",
              quantity: 60, refill: 0, days: 60 }
        }
      ],
      prescribingNotes: [
        "Once-daily oral GLP-1. No injection, no pen needles.",
        "Dose selection and titration follow FDA-approved labeling."
      ]
    },
    wegovy_pen: {
      key: "wegovy_pen",
      compounded: false,  // brand product, fulfilled by the manufacturer
      brandFamily: "Wegovy",
      presentationLabel: "Pen",
      pharmacy: "novocare",
      altChannels: [
        "local_pharmacy"
      ],
      drug: "semaglutide",
      label: "Wegovy pen (semaglutide) — brand name",
      brandName: true,
      visibility: "provider",
      route: "subcutaneous",
      frequency: "once weekly",
      presentation: "Single-patient-use pen",
      orderVia: "Tebra Standard prescription",
      pharmacyAddress: "Novocare (not NovoCare Legacy), 12639 W Explorer Dr, Ste 125, Boise, ID 83713 \u00b7 (866) 898-9368 \u00b7 NCPDP 1311961",
      quantityNote: "Wegovy pens are SINGLE-DOSE, so 4 pens covers 4 weeks. This is the " +
        "opposite of the Zepbound KwikPen, where ONE pen holds all four weekly doses. " +
        "The Tebra entries confirm it: each Wegovy line is one strength at one volume, " +
        "with no total-content figure in brackets.",
      volumeNote: "Volume varies by dose. 0.25, 0.5 and 1 mg are 0.5 mL; 1.7, 2.4 and " +
        "7.2 mg are 0.75 mL. The 7.2 mg strength is listed as \"Wegovy hd\".",
      dispensing: [
        { key: "rx4", label: "4-week (28-day)", quantity: 4, refill: 0, days: 28,
          use: "New prescription or any dose change. Use until the dose is stable." },
        { key: "rx8", label: "8-week (56-day) \u2014 4 pens + 1 refill", quantity: 4, refill: 1, days: 28,
          use: "Clinically stable patients only." },
        /* Don, 2026-09-06. Same brand shipping ceiling as Zepbound - 4 weeks per
           shipment - so 12 weeks is three fills of four single-dose pens. */
        { key: "rx12", label: "12-week (84-day) \u2014 4 pens + 2 refills", quantity: 4, refill: 2, days: 28,
          use: "Clinically stable patients on a settled dose. Three fills of four pens, four weeks each." }
      ],
      doses: [
        {
      dose: "0.25 mg",
      mg: 0.25,
      use: "Initiation",
      rx4: { drug: "Wegovy 0.25 mg/0.5 ml subcutaneous pen injector", label: "Wegovy 0.25 mg SQ 4-week",
             ptInstructions: "Inject 0.25 mg subcutaneously once weekly for 4 weeks.", quantity: 4, refill: 0, days: 28 },
      rx12: { drug: "Wegovy 0.25 mg/0.5 ml subcutaneous pen injector", label: "Wegovy 0.25 mg SQ 12-week",
             ptInstructions: "Inject 0.25 mg subcutaneously once weekly.", quantity: 4, refill: 2, days: 28 },
      rx8: { drug: "Wegovy 0.25 mg/0.5 ml subcutaneous pen injector", label: "Wegovy 0.25 mg SQ 8-week",
             ptInstructions: "Inject 0.25 mg subcutaneously once weekly.", quantity: 4, refill: 1, days: 28 }
        },
        {
      dose: "0.5 mg",
      mg: 0.5,
      use: "Titration",
      rx4: { drug: "Wegovy 0.5 mg/0.5 ml subcutaneous pen injector", label: "Wegovy 0.5 mg SQ 4-week",
             ptInstructions: "Inject 0.5 mg subcutaneously once weekly for 4 weeks.", quantity: 4, refill: 0, days: 28 },
      rx12: { drug: "Wegovy 0.5 mg/0.5 ml subcutaneous pen injector", label: "Wegovy 0.5 mg SQ 12-week",
             ptInstructions: "Inject 0.5 mg subcutaneously once weekly.", quantity: 4, refill: 2, days: 28 },
      rx8: { drug: "Wegovy 0.5 mg/0.5 ml subcutaneous pen injector", label: "Wegovy 0.5 mg SQ 8-week",
             ptInstructions: "Inject 0.5 mg subcutaneously once weekly.", quantity: 4, refill: 1, days: 28 }
        },
        {
      dose: "1 mg",
      mg: 1,
      use: "Titration",
      rx4: { drug: "Wegovy 1 mg/0.5 ml subcutaneous pen injector", label: "Wegovy 1 mg SQ 4-week",
             ptInstructions: "Inject 1 mg subcutaneously once weekly for 4 weeks.", quantity: 4, refill: 0, days: 28 },
      rx12: { drug: "Wegovy 1 mg/0.5 ml subcutaneous pen injector", label: "Wegovy 1 mg SQ 12-week",
             ptInstructions: "Inject 1 mg subcutaneously once weekly.", quantity: 4, refill: 2, days: 28 },
      rx8: { drug: "Wegovy 1 mg/0.5 ml subcutaneous pen injector", label: "Wegovy 1 mg SQ 8-week",
             ptInstructions: "Inject 1 mg subcutaneously once weekly.", quantity: 4, refill: 1, days: 28 }
        },
        {
      dose: "1.7 mg",
      mg: 1.7,
      use: "Advanced dose",
      rx4: { drug: "Wegovy 1.7 mg/0.75 ml subcutaneous pen injector", label: "Wegovy 1.7 mg SQ 4-week",
             ptInstructions: "Inject 1.7 mg subcutaneously once weekly for 4 weeks.", quantity: 4, refill: 0, days: 28 },
      rx12: { drug: "Wegovy 1.7 mg/0.75 ml subcutaneous pen injector", label: "Wegovy 1.7 mg SQ 12-week",
             ptInstructions: "Inject 1.7 mg subcutaneously once weekly.", quantity: 4, refill: 2, days: 28 },
      rx8: { drug: "Wegovy 1.7 mg/0.75 ml subcutaneous pen injector", label: "Wegovy 1.7 mg SQ 8-week",
             ptInstructions: "Inject 1.7 mg subcutaneously once weekly.", quantity: 4, refill: 1, days: 28 }
        },
        {
      dose: "2.4 mg",
      mg: 2.4,
      use: "Maintenance dose",
      rx4: { drug: "Wegovy 2.4 mg/0.75 ml subcutaneous pen injector", label: "Wegovy 2.4 mg SQ 4-week",
             ptInstructions: "Inject 2.4 mg subcutaneously once weekly for 4 weeks.", quantity: 4, refill: 0, days: 28 },
      rx12: { drug: "Wegovy 2.4 mg/0.75 ml subcutaneous pen injector", label: "Wegovy 2.4 mg SQ 12-week",
             ptInstructions: "Inject 2.4 mg subcutaneously once weekly.", quantity: 4, refill: 2, days: 28 },
      rx8: { drug: "Wegovy 2.4 mg/0.75 ml subcutaneous pen injector", label: "Wegovy 2.4 mg SQ 8-week",
             ptInstructions: "Inject 2.4 mg subcutaneously once weekly.", quantity: 4, refill: 1, days: 28 }
        },
        {
      dose: "7.2 mg",
      mg: 7.2,
      use: "High dose — marketed as Wegovy HD",
      brandVariant: "Wegovy HD",
      rx4: { drug: "Wegovy hd 7.2 mg/0.75 ml subcutaneous pen injector", label: "Wegovy 7.2 mg SQ 4-week",
             ptInstructions: "Inject 7.2 mg subcutaneously once weekly for 4 weeks.", quantity: 4, refill: 0, days: 28 },
      rx12: { drug: "Wegovy hd 7.2 mg/0.75 ml subcutaneous pen injector", label: "Wegovy 7.2 mg SQ 12-week",
             ptInstructions: "Inject 7.2 mg subcutaneously once weekly.", quantity: 4, refill: 2, days: 28 },
      rx8: { drug: "Wegovy hd 7.2 mg/0.75 ml subcutaneous pen injector", label: "Wegovy 7.2 mg SQ 8-week",
             ptInstructions: "Inject 7.2 mg subcutaneously once weekly.", quantity: 4, refill: 1, days: 28 }
        }
      ],
      prescribingNotes: [
        "The 7.2 mg strength is marketed as Wegovy HD. Same molecule, higher strength.",
        "Dose escalation follows FDA-approved labeling and is individualized."
      ]
    },
    wegovy_pill: {
      key: 'wegovy_pill',
      compounded: false,  // brand product, fulfilled by the manufacturer
      brandFamily: 'Wegovy',
      presentationLabel: 'Oral tablet',
      pharmacy: 'novocare',
      altChannels: ['local_pharmacy'],
      drug: 'semaglutide',
      label: 'Wegovy oral tablet (semaglutide) \u2014 brand name',
      brandName: true,
      visibility: 'provider',
      route: 'oral',
      frequency: 'once daily',
      presentation: 'Oral tablet',
      orderVia: 'Tebra Standard prescription',
      pharmacyAddress: 'Novocare (not NovoCare Legacy), 12639 W Explorer Dr, Ste 125, Boise, ID 83713 \u00b7 (866) 898-9368 \u00b7 NCPDP 1311961',
      dispensing: [
        { key: 'rx30', label: '30-day supply', quantity: 30, refill: 0, days: 30,
          use: 'New prescription or any dose change. Use until the dose is stable.' },
        { key: 'rx60', label: '60-day supply', quantity: 60, refill: 0, days: 60,
          use: 'Clinically stable patients only. Quantity 60, no refill \u2014 not 30 with a refill.' },
        /* Don, 2026-09-06. Orals are NOT subject to the 4-week injectable shipping
           ceiling - they dispense as one fill, so the longer oral programs are a larger
           quantity with no refill rather than refills. */
        { key: "rx90", label: "90-day supply", quantity: 90, refill: 0, days: 90,
          use: "Clinically stable patients on a settled dose. Quantity 90, no refill." }
      ],
      doses: [
        { dose: '1.5 mg', mg: 1.5, use: 'Initiation',
          rx30: { drug: 'Wegovy 1.5 mg tablet', label: 'Wegovy 1.5 mg tablet 30-day supply',
                  ptInstructions: 'Take 1 tablet by mouth daily on empty stomach with up to 4 oz water. Swallow whole. No food, drink or other oral meds for 30 min.',
                  quantity: 30, refill: 0, days: 30 },
          rx90: { drug: 'Wegovy 1.5 mg tablet', label: 'Wegovy 1.5 mg tablet 90-day supply',
                  ptInstructions: 'Take 1 tablet by mouth daily on empty stomach with up to 4 oz water. Swallow whole. No food, drink or other oral meds for 30 min.',
                  quantity: 90, refill: 0, days: 90 },
          rx60: { drug: 'Wegovy 1.5 mg tablet', label: 'Wegovy 1.5 mg tablet 60-day supply',
                  ptInstructions: 'Take 1 tablet by mouth daily on empty stomach with up to 4 oz water. Swallow whole. No food, drink or other oral meds for 30 min.',
                  quantity: 60, refill: 0, days: 60 } },
        { dose: '4 mg', mg: 4, use: 'Early titration',
          rx30: { drug: 'Wegovy 4 mg tablet', label: 'Wegovy 4 mg tablet 30-day supply',
                  ptInstructions: 'Take 1 tablet by mouth daily on empty stomach with up to 4 oz water. Swallow whole. No food, drink or other oral meds for 30 min.',
                  quantity: 30, refill: 0, days: 30 },
          rx90: { drug: 'Wegovy 4 mg tablet', label: 'Wegovy 4 mg tablet 90-day supply',
                  ptInstructions: 'Take 1 tablet by mouth daily on empty stomach with up to 4 oz water. Swallow whole. No food, drink or other oral meds for 30 min.',
                  quantity: 90, refill: 0, days: 90 },
          rx60: { drug: 'Wegovy 4 mg tablet', label: 'Wegovy 4 mg tablet 60-day supply',
                  ptInstructions: 'Take 1 tablet by mouth daily on empty stomach with up to 4 oz water. Swallow whole. No food, drink or other oral meds for 30 min.',
                  quantity: 60, refill: 0, days: 60 } },
        { dose: '9 mg', mg: 9, use: 'Intermediate dose',
          rx30: { drug: 'Wegovy 9 mg tablet', label: 'Wegovy 9 mg tablet 30-day supply',
                  ptInstructions: 'Take 1 tablet by mouth daily on empty stomach with up to 4 oz water. Swallow whole. No food, drink or other oral meds for 30 min.',
                  quantity: 30, refill: 0, days: 30 },
          rx90: { drug: 'Wegovy 9 mg tablet', label: 'Wegovy 9 mg tablet 90-day supply',
                  ptInstructions: 'Take 1 tablet by mouth daily on empty stomach with up to 4 oz water. Swallow whole. No food, drink or other oral meds for 30 min.',
                  quantity: 90, refill: 0, days: 90 },
          rx60: { drug: 'Wegovy 9 mg tablet', label: 'Wegovy 9 mg tablet 60-day supply',
                  ptInstructions: 'Take 1 tablet by mouth daily on empty stomach with up to 4 oz water. Swallow whole. No food, drink or other oral meds for 30 min.',
                  quantity: 60, refill: 0, days: 60 } },
        { dose: '25 mg', mg: 25, use: 'Advanced titration',
          rx30: { drug: 'Wegovy 25 mg tablet', label: 'Wegovy 25 mg tablet 30-day supply',
                  ptInstructions: 'Take 1 tablet by mouth daily on empty stomach with up to 4 oz water. Swallow whole. No food, drink or other oral meds for 30 min.',
                  quantity: 30, refill: 0, days: 30 },
          rx90: { drug: 'Wegovy 25 mg tablet', label: 'Wegovy 25 mg tablet 90-day supply',
                  ptInstructions: 'Take 1 tablet by mouth daily on empty stomach with up to 4 oz water. Swallow whole. No food, drink or other oral meds for 30 min.',
                  quantity: 90, refill: 0, days: 90 },
          rx60: { drug: 'Wegovy 25 mg tablet', label: 'Wegovy 25 mg tablet 60-day supply',
                  ptInstructions: 'Take 1 tablet by mouth daily on empty stomach with up to 4 oz water. Swallow whole. No food, drink or other oral meds for 30 min.',
                  quantity: 60, refill: 0, days: 60 } }
      ],
      prescribingNotes: [
        'Sent electronically through Tebra as a STANDARD prescription. No insurance ' +
        'billing and no prior authorization.',
        'Patient completes enrolment, payment and shipping directly with NovoCare.',
        'Oral semaglutide has lower and more variable bioavailability than injectable. ' +
        'Adherence to the empty-stomach and 30-minute rules is critical to efficacy.',
        'Weight loss response may be less pronounced than with injectable GLP-1 therapy.'
      ]
    }
  },

  /* ── PRICING & CHARGE CODES — PROVIDER ONLY ──────────────────────────────
     Never render in a patient-facing tool or document. Tirzepatide PRICING is
     uniform across Premier, Belmar, FarmaKeio and Greenwich and is keyed by dose
     tier, not by pharmacy. The 8-week CHARGE CODE was pharmacy-dependent until
     2026-09-05, because Belmar split the fill and needed its own code per tier to
     tell Ops to place the second 4-week order. Belmar no longer splits the fill.
     Every pharmacy now bills the standard 8-week code for its tier. The retired
     Belmar codes are kept under codes.retired for historical orders only. */
  /* -- WHAT MAY AND MAY NOT BE STORED HERE -------------------------------
     This file is published to GitHub Pages and served without authentication.
     The repository is public. Anything written here is world-readable, so the
     line is drawn by audience, not by sensitivity in the abstract.

     MAY be stored - a provider needs it to do the job, and it is the price the
     patient is quoted anyway:
       program pricing ($269 / $349 / $599 / $649 / $799 / the $79 visit fee)
       charge codes
       dose ladders, Tebra fields, pharmacy routing

     MUST NOT be stored - commercially sensitive and no provider needs it:
       what KORB pays a pharmacy per vial or per fill (acquisition cost)
       pharmacy rate cards, tier pricing, negotiated discounts
       partner-specific funded rates and the legacy 8-week cohort rate

     This is not a new rule. The grandfathered block below already applies it,
     and states the reason. It is written out here because it was broken on
     2026-09-05: Belmar per-vial acquisition figures were pasted into two
     needsConfirmation entries while working out the vial plans. They were
     removed the same day. The vial sizing work needed those numbers; the file
     did not, and the vial plans stand on volume and the puncture limit alone.

     selfCheck asserts no currency figure appears in needsConfirmation or
     acceptedLimitations, which is where working notes tend to land. */
  costPolicy: {
    fileIsPublic: true,
    servedWithoutAuthentication: true,
    mayStore: ['program pricing quoted to the patient', 'charge codes',
               'dose ladders', 'Tebra prescribing fields', 'pharmacy routing'],
    mustNotStore: ['pharmacy acquisition cost per vial or per fill',
                   'pharmacy rate cards and negotiated tiers',
                   'partner-funded rates', 'the legacy 8-week cohort rate'],
    heldBy: 'Operations and Finance',
    breachedOn: '2026-09-05',
    breachNote: 'Belmar per-vial acquisition figures were written into two open ' +
                'items during the vial-plan work and removed the same day.'
  },

  pricing: {
    visibility: 'provider',
    includes: 'Telehealth visit, medication, shipping and supplies',
    billingSheet: 'PROCEDURE CODE CHEAT SHEET & BILLING ISSUES (Google Sheets)',

    tirzepatideTiers: {
      corporateDiscount: false,
      corporateNote: 'Tirzepatide has no corporate discount. The corp partner code ' +
                     'exists for attribution and tracking, not a lower price — it is ' +
                     'the same figure as the standard 4-week at every tier. Do not ' +
                     'present it to a corporate partner as a saving.',
      T1A: {
        tier: 'T1A',
        /* 12-week is Premier only. Belmar and FarmaKeio do not offer it,
           and the charge code descriptions say so. Price and code are
           Nick's, carried in korb-charges.js and repeated here only
           because this is where a tier resolves its programme prices. */
        twelveWeek: { price: null, code: 'FITTirz12WkT1', pharmacies: ['premier'],
                      label: '12-week maintenance, Premier only' },
        appliesTo: 'Low doses — 2 / 2.5 / 4 / 4.5 / 5 mg depending on pharmacy',
        fourWeek:    { price: null, code: 'FITTirz002' },
        eightWeek: {
          price: null,
          /* Price is the same at every pharmacy. Only the code differs, because
             the code is what tells Ops whether a second fill has to be placed. */
          codes: {
            standard: {
              code: 'FITTirzMT1',
              pharmacies: ['premier', 'belmar', 'farmakeio'],
              note: 'Single fill, full 8-week supply shipped at once. Every pharmacy, including Belmar as of 2026-09-05. Greenwich removed 2026-09-11 with the retirement of Greenwich GLP-1 \u2014 the code itself is unchanged and still applies to a Greenwich order placed before that date.'
            },
            retired: [
              {
                code: 'FITTirzMTB1',
                pharmacies: ['belmar'],
                retiredOn: '2026-09-05',
                reason: 'Belmar-specific split-fill code. Existed only to flag the order for Ops to place the second 4-week fill. Belmar now ships 8 weeks in a single fill, so there is nothing to trigger.',
                note: 'HISTORICAL. Do not put this code on a new order. It may still appear on orders placed before 2026-09-05. Finance confirmation of deactivation is open - see needsConfirmation BELMAR-8WK-CODE-RETIRE.'
              }
            ]
          }
        }
      },
      T2A: {
        tier: 'T2A',
        /* 12-week is Premier only. Belmar and FarmaKeio do not offer it,
           and the charge code descriptions say so. Price and code are
           Nick's, carried in korb-charges.js and repeated here only
           because this is where a tier resolves its programme prices. */
        twelveWeek: { price: null, code: 'FITTirz12WkT2', pharmacies: ['premier'],
                      label: '12-week maintenance, Premier only' },
        appliesTo: 'Mid doses — 6.5 / 7.5 / 8.5 / 9 / 10 mg depending on pharmacy',
        fourWeek:    { price: null, code: 'FITTirz003' },
        eightWeek: {
          price: null,
          /* Price is the same at every pharmacy. Only the code differs, because
             the code is what tells Ops whether a second fill has to be placed. */
          codes: {
            standard: {
              code: 'FITTirzMT2',
              pharmacies: ['premier', 'belmar', 'farmakeio'],
              note: 'Single fill, full 8-week supply shipped at once. Every pharmacy, including Belmar as of 2026-09-05. Greenwich removed 2026-09-11 with the retirement of Greenwich GLP-1 \u2014 the code itself is unchanged and still applies to a Greenwich order placed before that date.'
            },
            retired: [
              {
                code: 'FITTirzMTB2',
                pharmacies: ['belmar'],
                retiredOn: '2026-09-05',
                reason: 'Belmar-specific split-fill code. Existed only to flag the order for Ops to place the second 4-week fill. Belmar now ships 8 weeks in a single fill, so there is nothing to trigger.',
                note: 'HISTORICAL. Do not put this code on a new order. It may still appear on orders placed before 2026-09-05. Finance confirmation of deactivation is open - see needsConfirmation BELMAR-8WK-CODE-RETIRE.'
              }
            ]
          }
        }
      },
      T3A: {
        tier: 'T3A',
        /* 12-week is Premier only. Belmar and FarmaKeio do not offer it,
           and the charge code descriptions say so. Price and code are
           Nick's, carried in korb-charges.js and repeated here only
           because this is where a tier resolves its programme prices. */
        twelveWeek: { price: null, code: 'FITTirz12WkT3', pharmacies: ['premier'],
                      label: '12-week maintenance, Premier only' },
        appliesTo: 'High doses — 12.5 / 13.5 / 15 / 16 mg depending on pharmacy',
        fourWeek:    { price: null, code: 'FITTirz004' },
        eightWeek: {
          price: null,
          /* Price is the same at every pharmacy. Only the code differs, because
             the code is what tells Ops whether a second fill has to be placed. */
          codes: {
            standard: {
              code: 'FITTirzMT3',
              pharmacies: ['premier', 'belmar', 'farmakeio'],
              note: 'Single fill, full 8-week supply shipped at once. Every pharmacy, including Belmar as of 2026-09-05. Greenwich removed 2026-09-11 with the retirement of Greenwich GLP-1 \u2014 the code itself is unchanged and still applies to a Greenwich order placed before that date.'
            },
            retired: [
              {
                code: 'FITTirzMTB3',
                pharmacies: ['belmar'],
                retiredOn: '2026-09-05',
                reason: 'Belmar-specific split-fill code. Existed only to flag the order for Ops to place the second 4-week fill. Belmar now ships 8 weeks in a single fill, so there is nothing to trigger.',
                note: 'HISTORICAL. Do not put this code on a new order. It may still appear on orders placed before 2026-09-05. Finance confirmation of deactivation is open - see needsConfirmation BELMAR-8WK-CODE-RETIRE.'
              }
            ]
          }
        }
      },
    },

    semaglutide: {
      note: 'Flat pricing through 2.7 mg: the price does not change as the patient ' +
            'titrates up. Premier 4.5 mg and 6 mg are the one exception and carry ' +
            'their own band, doseBands.max.',

      /* CHARGE CODES ARE DELIBERATELY NOT STORED FOR THE 4-WEEK PROGRAM.
         Semaglutide has many codes. The price is largely the same across them,
         but each organization gets its own code so volume can be tracked, and
         some partners cover part or all of the cost. That set changes often and
         is not something a provider needs to hold. Operations supplies the
         correct code when the patient is scheduled.

         What a provider needs to know is the price band, and there are three.
         Do not add code fields back to this block. If a tool needs a code, it
         should say "Operations will provide" rather than guess. */
      chargeCodePolicy: {
        storeCodes: false,
        reason: 'Many codes per organization for tracking; partner contributions vary ' +
                'and change often.',
        providedBy: 'Operations, at the time the patient is scheduled',
        renderAs: 'Operations will provide the charge code at scheduling'
      },

      fourWeek: {
        discountAppliesTo: '4-week only. There is no discounted rate on the 8-week program.',
        bands: [
          { key: 'standard',   price: null, code: 'FITSema001', label: 'Full price — website rate',
            note: 'KORB Get Fit Now Semaglutide Standard' },
          { key: 'discounted', price: 199, label: 'Discounted rate',
            eligibility: ['Corporate partners', 'Friends and family', 'Military'],
            uniform: true,
            note: 'One rate across all three categories. No per-partner variation.' },
          { key: 'other',      price: null, label: 'All others',
            note: 'Partner-funded, partially covered, and other arrangements. Highly ' +
                  'variable and changes often. Operations confirms the figure and the ' +
                  'code at scheduling. Do not quote a price from this tool.' }
        ]
      },

      /* 12-WEEK IS BANDED BY DOSE, WHICH 8-WEEK IS NOT.
         8-week is one price for every semaglutide dose. 12-week is three:
         low, high, and the max band below. That is Nick's structure, not a
         simplification of it - the charge code descriptions carry the mg
         ranges. Premier only; no other pharmacy offers a 12-week fill. */
      twelveWeek: {
        label: '12-week maintenance, Premier only',
        pharmacies: ['premier'],
        discountedRate: null,
        discountNote: 'No discounted rate on 12-week, the same as 8-week.',
        bands: [
          { key: 'low',  price: null, code: 'FITSema12WKL', mgMax: 0.6,
            label: '0.1 - 0.6 mg', doses: ['0.3 mg', '0.6 mg'] },
          { key: 'high', price: null, code: 'FITSema12WKH', mgMax: 2.7,
            label: '1.0 - 2.7 mg', doses: ['1.2 mg', '1.8 mg', '2.7 mg'] }
        ]
      },

      eightWeek: {
        price: null,                 // FITSemaMNT, from korb-charges.js
        label: 'All 8-week semaglutide, every patient, every pharmacy',
        discountedRate: null,
        discountNote: 'No discounted rate on 8-week. Corporate, friends and family, ' +
                      'and military patients all pay $349 for 8-week. The $199 rate ' +
                      'is 4-week only.',
        /* This code IS retained, unlike the 4-week codes, because it is
           operationally load-bearing rather than a tracking label. Until 2026-09-05
           there was a second, Belmar-specific code whose job was to trigger the
           second half of a split fill. Belmar no longer splits the fill, so that
           code is retired and every pharmacy bills on the standard code. */
        codes: {
          standard: { code: 'FITSemaMNT',
                      pharmacies: ['premier', 'belmar', 'farmakeio'],
                      note: 'Single fill, full 8-week supply shipped at once. Every ' +
                            'pharmacy, including Belmar as of 2026-09-05.' },
          retired: [
            { code: 'FITSemaMBL', pharmacies: ['belmar'], retiredOn: '2026-09-05',
              reason: 'Belmar-specific split-fill code. Existed only to flag the ' +
                      'order for Ops to place the second 4-week fill.',
              note: 'HISTORICAL. Do not put this code on a new order. Finance ' +
                    'confirmation of deactivation is open - see needsConfirmation ' +
                    'BELMAR-8WK-CODE-RETIRE.' }
          ]
        }
      },

      /* Closed cohort. Internal reference only so billing questions can be answered.
         Never quote, publish, or offer this price. It is not available to anyone
         not already in it, and there are no new additions. */
      grandfathered: {
        exists: true,
        closedCohort: true,
        visibility: 'internal',
        detailsRedacted: true,
        note: 'A small closed cohort of original patients holds a legacy 8-week rate. ' +
              'It is closed \u2014 no new patients enter it, and it is never quoted or ' +
              'offered. Every other patient is $349 for 8-week. The rate itself and the ' +
              'organisations it came from are deliberately NOT stored in this file, ' +
              'because this file is published to GitHub Pages and served without ' +
              'authentication. Operations and Finance hold the detail. If you are ' +
              'looking at a legacy charge that does not match $349, ask Operations ' +
              'rather than assuming it is an error.'
      },

      /* THE HIGHER DOSES HAVE THEIR OWN PRICE BAND. Nick, 2026-09-21: one MAX
         band covering Premier 4.5 mg and 6 mg, reached from a dose through
         `priceBand`. Same shape as the 4-week program above so billingFor()
         reads it the same way, but two 4-week bands rather than three.

         The discounted band DOES carry its code here, unlike the $199 band
         above. The chargeCodePolicy reason is many codes per organisation;
         this band has one code, FITSemaCP9MAX, covering every discounted
         category, and Nick supplied it for exactly that purpose. */
      doseBands: {
        max: {
          label: '4.5 mg and 6 mg',
          doses: ['4.5 mg', '6 mg'],
          pharmacies: ['premier'],
          decidedBy: 'Nick',
          decidedOn: '2026-09-21',
          fourWeek: {
            discountAppliesTo: '4-week only. There is no discounted rate on the 8-week program.',
            bands: [
              { key: 'standard',   price: null, code: 'FITSema001MAX', label: 'Full price — website rate' },
              { key: 'discounted', price: null, code: 'FITSemaCP9MAX', label: 'Discounted rate',
                eligibility: ['Corporate partners', 'Friends and family', 'Military'],
                uniform: true,
                note: 'One rate across all three categories. No per-partner variation.' }
              /* NO "All others" band here, deliberately. Don, 2026-09-23: the
                 partner-funded and variable codes exist for the lower doses only.
                 At 4.5 and 6 mg there are exactly three codes and three prices. */
            ]
          },
          twelveWeek: { price: null, code: 'FITSema12wkMAX', pharmacies: ['premier'],
                        label: '12-week, 4.5 mg and 6 mg, Premier only' },
          eightWeek: {
            price: null,
            label: '8-week, 4.5 mg and 6 mg, every patient',
            discountedRate: null,
            discountNote: 'No discounted rate on 8-week at 4.5 mg and 6 mg. Every patient ' +
                          'pays $449. The $249 rate is 4-week only.',
            codes: {
              standard: { code: 'FITSemaMNTMAX', pharmacies: ['premier'],
                          note: 'Single fill, full 8-week supply shipped at once.' },
              retired: []
            }
          }
        }
      }
    },

    /* -- WHY THERE ARE ONLY TWO ORAL SEMAGLUTIDE CODES ---------------------
       Confirmed by Don 2026-09-05, after this looked like a defect on audit.
       It is not. The tablet counts differ per pharmacy and the codes do not
       track them, which is deliberate.

         Premier    0.5 mg -> Oral Dot #90,  qty 90   FITSemOrl90
                    1 mg   -> Oral Dot #90,  qty 90   FITSemOrl180
         FarmaKeio  same shape as Premier
         Belmar     0.5 mg -> FastSL #45,    qty 45   FITSemOrl90
                    1 mg   -> FastSL #90,    qty 90   FITSemOrl180

       Premier and FarmaKeio stock a dot at each strength, so a patient takes one
       dot daily either way and receives 90 for a 90-day supply. Belmar makes ONE
       strength, the 1 mg tablet, which is twice as strong - so a 0.5 mg patient
       takes half a tablet and needs only 45 for the same 90 days, and a 1 mg
       patient takes a whole tablet and needs 90.

       So the 90 and 180 in the code names are PRICE TIERS, not tablet counts.
       They happen to match Belmar's counts and not Premier's. Nick set it up this
       way on purpose rather than issue a code per pharmacy per strength, which
       would be four more codes to reconcile for no billing benefit.

       DO NOT "fix" Premier or FarmaKeio to #180 to make the names line up. The
       quantities are correct as they stand and changing them would under- or
       over-supply the patient.

       UPDATED 2026-11-03 (Nick): the table above is history. 0.5 mg is retired,
       and EVERY 1 mg 90-day supply, Premier Dot, Belmar FastSL and FarmaKeio
       RDT (Arkansas), is FITSemOrl90 at one price. FITSemOrl180 stays only on
       the retired farmakeio_oral_sema record. The rule about not changing
       quantities still stands. */
    oral: {
      semaglutide90:  { price: null, code: 'FITSemOrl90'  },
      semaglutide180: { price: null, code: 'FITSemOrl180' },
      tirzepatide90:  { price: null, code: 'FITTirOrl90'  },
      tirzepatide180: { price: null, code: 'FITTirOrl180' },
      /* The Dots strengths (2026-10-28). Prices come from Nick's sheet like the
         rest; they reached it 2026-11-13. Without these entries priceForCode()
         answered null for all four even with the codes in korb-charges.js. */
      semaglutide5mg30:  { price: null, code: 'FITSemOrlLOW_30'  },
      semaglutide5mg90:  { price: null, code: 'FITSemOrlLOW_90'  },
      semaglutide10mg90: { price: null, code: 'FITSemOrlMID_90'  },
      semaglutide20mg90: { price: null, code: 'FITSemOrlHIGH_90' },
      /* 10 mg and 20 mg as a 30-day supply (Don, 10 Dec). One code covers both. */
      semaglutide10mg30: { price: null, code: 'FITSemOrlFUL_30'  },
      semaglutide20mg30: { price: null, code: 'FITSemOrlFUL_30'  }
    },

    brandName: {
      prescriptionVisitFee: null,   // FITGLP1001, from korb-charges.js
      sameFeeBothPrograms: true,
      programChoiceNote:
        'The visit fee is identical for the short and long program. The choice is ' +
        'clinical, not financial: a new prescription or any dose change goes out as ' +
        'the short program (4-week injectable / 30-day oral) until the dose is stable. ' +
        'Once stable, the long program (8-week injectable / 60-day oral) is appropriate.',
      nonRefundable:
        'The visit fee is non-refundable once the visit has occurred or a prescription ' +
        'has been issued. Medication cost is not included.',
      billingCode: 'FITGLP1001',
      appliesTo: 'Every brand-name pathway \u2014 LillyDirect, NovoCare and the ' +
                 'patient\u2019s local pharmacy. One fee, one code, no variation by ' +
                 'product or channel.',

      /* SETTLED POLICY 2026-08-09 \u2014 DO NOT ADD MANUFACTURER PRICING HERE.
         Brand pricing is set by LillyDirect, NovoCare or the patient's local
         pharmacy, changes without notice, and KORB does not control it. Storing
         it means someone has to chase every change, and a stale figure on a
         provider's screen becomes a wrong price quoted to a patient. Checking
         price and coverage is the patient's responsibility, not KORB's. If a
         provider needs a figure, send the patient to the manufacturer site. */
      /* Don, 2026-09-06. This has to be ON the document. Without it, a provider
         sees a line labelled "12-week" carrying days supply 28 and two refills
         and has no way to tell whether that is correct or a mistake. */
      injectableSupplyRule:
        'Brand pharmacies will not ship more than a 4-week supply of an injectable ' +
        'at a time. The 8-week and 12-week programs are therefore the SAME 4-week ' +
        'fill with refills, not a larger shipment - which is why days supply stays ' +
        '28 on all three. It describes the fill, not the program.',
      oralSupplyRule:
        'Orals are not subject to that ceiling and dispense as a single fill, so ' +
        'the 30, 60 and 90 day supplies are quantity changes with NO refill.',
      controlNote:
        'KORB does not control brand fulfilment. The prescription is sent like any ' +
        'other, and the patient pays the pharmacy directly. Price and coverage are ' +
        'between the patient and the manufacturer programme.',
      doNotStorePricing: true,
      doNotStoreReason:
        'Manufacturer pricing changes without notice and KORB does not control it. ' +
        'Storing it creates a maintenance burden and risks providers quoting ' +
        'incorrect pricing to patients. Price and coverage are the patient\u2019s ' +
        'responsibility.',
      note: 'Cash-pay only. The fee covers the clinical visit, prescription issuance ' +
            'and program administration. Medication cost, pharmacy processing, ' +
            'shipping and supplies are set by the external pharmacy and paid ' +
            'directly by the patient.'
    }
  },

  /* ── HELPERS ─────────────────────────────────────────────────────────── */

  // All products, optionally filtered by visibility, pharmacy or drug.
  listProducts: function (opts) {
    opts = opts || {};
    var out = [];
    for (var k in KORB_GLP1.products) {
      if (!KORB_GLP1.products.hasOwnProperty(k)) continue;
      var p = KORB_GLP1.products[k];
      if (opts.visibility && p.visibility !== opts.visibility) continue;
      if (opts.pharmacy) {
        var chans = [p.pharmacy].concat(p.altChannels || []);
        if (chans.indexOf(opts.pharmacy) === -1) continue;
      }
      if (opts.drug && p.drug !== opts.drug) continue;
      if (opts.excludeBrand && p.brandName) continue;
      out.push(p);
    }
    return out;
  },

  // Intentionally returns an empty array. Patients never see dose ladders, so no
  // product is marked 'patient'. Kept as a guard: if a future edit mislabels a
  // product, this starts returning it and selfCheck will say so.
  patientSafeProducts: function () {
    return KORB_GLP1.listProducts({ visibility: 'patient', excludeBrand: true });
  },

  // The only sanctioned way to render product information patient-side. Strips
  // the dose ladder, mg values, unit counts, pharmacy name, formulation and
  // pricing. Returns route, frequency and safety language only.
  patientView: function (productKey) {
    var p = KORB_GLP1.getProduct(productKey);
    if (!p) return null;
    if (p.brandName) return null; // brand-name products are never surfaced patient-side
    return {
      route: p.route,
      frequency: p.frequency,
      counseling: KORB_GLP1.clinical.counseling,
      sideEffects: KORB_GLP1.clinical.sideEffects,
      contraindications: KORB_GLP1.clinical.contraindications
    };
  },

  // Oral pricing is keyed to the charge code, so look it up rather than storing
  // the figure on every dose. One code, one price, one place to change it.
  priceForCode: function (code) {
    KORB_GLP1.requireCharges();
    if (!code) return null;
    var o = KORB_GLP1.pricing.oral;
    for (var k in o) {
      if (o.hasOwnProperty(k) && o[k].code === code) return o[k].price;
    }
    return null;
  },

  getProduct: function (key) {
    return KORB_GLP1.products[key] || null;
  },

  /* The ONLY supported way to get preparation text for a product. Returns the
     whole block - heading, note, counselingLine, attestationClause - so a caller
     cannot take the heading from one preparation and the body from another,
     which is exactly how Foundayo ended up under a "Compounded preparation"
     heading while its text said it was not compounded.

     Returns null when the product does not declare `compounded`, deliberately:
     a missing flag must fail loudly at the call site rather than default to
     "compounded" and reintroduce the false chart attestation. selfCheck()
     asserts every product declares it, so null should be unreachable. */
  /* -- CLINICAL SIGN-OFF ---------------------------------------------------
     The monographs were newly authored for this file. They were not transcribed
     from an existing KORB document, so nobody has attested to them clinically.
     Until someone does, every generated document says so on page one.

     WHY THIS IS A DATA STRUCTURE AND NOT A LINE IN A CHANGELOG
     A sign-off that is not pinned to content is a rubber stamp. If the record
     said only "reviewed by Don on 2026-09-06", then editing a contraindication
     next month would leave that attestation sitting on top of text the signer
     never saw, and the document would carry a clinician's name over content they
     did not approve. That is the failure mode worth engineering against.

     So each record stores a fingerprint of the monograph AS SIGNED. signoffStatus
     recomputes it at render time and compares:

       unsigned  no record           -> gate renders, document is not cleared
       current   fingerprint matches -> attribution line renders
       stale     fingerprint differs -> gate renders again, saying so

     A stale sign-off is treated exactly like no sign-off. Re-reviewing is cheap;
     a provider acting on unreviewed contraindications is not.

     TO RECORD A SIGN-OFF: add a record below. Do not edit a fingerprint by hand
     to make a warning go away - that is forging the attestation. Regenerate it
     with monographFingerprint(drug) after the reviewer has seen the current text. */
  monographSignoff: {
    /* Empty until a clinician signs. Keyed by molecule, because they are reviewed
       separately - orforglipron is the newest and least certain and should not
       inherit confidence from semaglutide's review. */
    /* Signed by Don on 2026-09-06. He reviewed the three monographs and
       approved all of them with no changes and no exceptions. Each record
       pins the fingerprint the monograph had at that moment; edit any of
       those monographs and signoffStatus turns that record STALE, the gate
       comes back on its documents, and the build refuses. Do not hand-edit a
       fingerprint to silence that - regenerate it after a reviewer has seen
       the current text. */
    records: {
      semaglutide: {
        signedBy: 'Donald Stevenson, PA-C',
        role: 'Director of Clinical Operations and Lead Provider',
        date: '2026-09-06',
        dataVersion: '2.13',
        fingerprint: 'fp-ff64f4c7-5796',
        attests:
          'Reviewed the monograph as rendered on the provider documents - indications and KORB scope, interactions including the peri-procedural hold and the tirzepatide oral contraceptive windows, absolute contraindications, cautions, monitoring, ICD-10 selections, the chart attestation language and the patient counseling script - and approve it for distribution to KORB providers.',
        exceptions: []
      },

      tirzepatide: {
        signedBy: 'Donald Stevenson, PA-C',
        role: 'Director of Clinical Operations and Lead Provider',
        date: '2026-09-06',
        dataVersion: '2.13',
        fingerprint: 'fp-6cc941b7-6106',
        attests:
          'Reviewed the monograph as rendered on the provider documents - indications and KORB scope, interactions including the peri-procedural hold and the tirzepatide oral contraceptive windows, absolute contraindications, cautions, monitoring, ICD-10 selections, the chart attestation language and the patient counseling script - and approve it for distribution to KORB providers.',
        exceptions: []
      },

      orforglipron: {
        signedBy: 'Donald Stevenson, PA-C',
        role: 'Director of Clinical Operations and Lead Provider',
        date: '2026-09-06',
        dataVersion: '2.13',
        fingerprint: 'fp-2c45be91-4791',
        attests:
          'Reviewed the monograph as rendered on the provider documents - indications and KORB scope, interactions including the peri-procedural hold and the tirzepatide oral contraceptive windows, absolute contraindications, cautions, monitoring, ICD-10 selections, the chart attestation language and the patient counseling script - and approve it for distribution to KORB providers.',
        note: 'Signed flat rather than with an exception, at Don\'s direction. The monograph keeps its own standing flag telling providers to verify against current prescribing information, which renders on the Foundayo document independently of this record.',
        exceptions: []
      }
    },

    /* The areas the reviewer should look at hardest. Not the only things being
       signed - the ones where an error is least likely to be caught downstream by
       a provider's own knowledge. */
    focusAreas: [
      'Tirzepatide and oral contraceptives - the interaction and both four-week windows',
      'Peri-procedural holding guidance across all three molecules',
      'ICD-10 primary and secondary selections',
      'Orforglipron generally - newest agent, thinnest evidence base, and it carries ' +
      'its own verify-against-prescribing-information flag'
    ]
  },

  /* Deterministic fingerprint of a monograph's content. FNV-1a over a canonical
     serialisation with sorted keys, so the same content always yields the same
     value in Node and in the browser, and any edit anywhere in the monograph
     changes it. Not a security hash and not trying to be - it defends against
     drift, not against someone determined to forge a record. */
  monographFingerprint: function (drug) {
    var m = KORB_GLP1.monographs[drug];
    if (!m) return null;
    function canon(v) {
      if (v === null || v === undefined) return 'n';
      if (Array.isArray(v)) return '[' + v.map(canon).join('') + ']';
      if (typeof v === 'object') {
        return '{' + Object.keys(v).sort().map(function (k) {
          return k + canon(v[k]);
        }).join('') + '}';
      }
      return String(v);
    }
    /* Everything except the molecule name is in scope. Deliberately over-broad:
       a cosmetic title edit invalidating a sign-off costs one re-read, whereas a
       narrow field list is how a contraindication edit slips past unnoticed. */
    var scoped = {};
    Object.keys(m).forEach(function (k) { if (k !== 'drug') scoped[k] = m[k]; });
    var str = canon(scoped);
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
    }
    return 'fp-' + ('0000000' + h.toString(16)).slice(-8) + '-' + str.length;
  },

  /* Rendered by every provider document. Returns a state plus text the renderer
     can print without deciding clinical questions of its own. */
  signoffStatus: function (drug) {
    var rec = (KORB_GLP1.monographSignoff.records || {})[drug];
    var now = KORB_GLP1.monographFingerprint(drug);
    if (!rec) {
      return {
        state: 'unsigned', drug: drug, fingerprint: now,
        headline: 'Not yet clinically reviewed',
        detail: 'This monograph was newly authored for this file rather than ' +
                'transcribed from an existing KORB document, and has not been ' +
                'signed off by a clinician. Verify any specific claim against the ' +
                'current prescribing information before relying on it.'
      };
    }
    if (rec.fingerprint !== now) {
      return {
        state: 'stale', drug: drug, fingerprint: now, record: rec,
        headline: 'Sign-off is out of date - the monograph changed after it was signed',
        detail: rec.signedBy + ' signed this monograph on ' + rec.date + ' against ' +
                'data v' + rec.dataVersion + '. The content has changed since. That ' +
                'sign-off does not cover the current text, and this document is not ' +
                'cleared until it is re-reviewed.'
      };
    }
    return {
      state: 'current', drug: drug, fingerprint: now, record: rec,
      headline: 'Clinically reviewed',
      detail: 'Reviewed and signed off by ' + rec.signedBy + ' (' + rec.role + ') on ' +
              rec.date + ', against korb-glp1-data.js v' + rec.dataVersion + '.' +
              (rec.exceptions && rec.exceptions.length
                 ? ' Signed with exceptions: ' + rec.exceptions.join('; ') : '')
    };
  },

  preparationFor: function (productKey) {
    var p = KORB_GLP1.getProduct(productKey);
    if (!p || typeof p.compounded !== 'boolean') return null;
    return p.compounded ? KORB_GLP1.preparation.compounded
                        : KORB_GLP1.preparation.brand;
  },

  getDose: function (productKey, doseLabel) {
    var p = KORB_GLP1.getProduct(productKey);
    if (!p || !p.doses) return null;
    for (var i = 0; i < p.doses.length; i++) {
      if (p.doses[i].dose === doseLabel) return p.doses[i];
    }
    return null;
  },

  /* ── BILLING: ONE ACCESSOR FOR EVERY PRODUCT ────────────────────────────
     Added 2026-09-05. Program pricing and charge codes stay in the documents;
     what KORB pays a pharmacy does not - see costPolicy. This is about how a
     consumer FINDS the code, which until now depended on what kind of product
     it was. There were six different shapes:

       tirzepatideTiers.<tier>.fourWeek.code
       tirzepatideTiers.<tier>.eightWeek.codes.standard.code
       semaglutide.fourWeek.bands[].code        (absent on two of three bands)
       semaglutide.eightWeek.codes.standard.code
       oral.<key>.code, reached via the dose's chargeCode
       brandName.billingCode

     So the provider tool, the PDF builder and anything else each re-implemented
     the same branching, and each could get it wrong differently. That is what
     made the retired Belmar code a live defect for as long as it was: the 8-week
     table read one shape for every pharmacy.

     billingFor() returns the same object for every product and program:

       { productKey, program, programLabel, options: [ { label, price, code,
         codeNote, priceNote } ], note }

     `options` is always an array because semaglutide's 4-week price genuinely
     has three bands. One code is one option; it is not a special case. A null
     `code` with a `codeNote` is a real answer - it means Operations supplies it -
     and is not the same as a missing one. */
  billingPrograms: function (productKey) {
    var p = KORB_GLP1.getProduct(productKey);
    if (!p || !p.doses || !p.doses.length) return [];
    var d = p.doses[0];
    return ['supply4', 'supply8', 'supply12', 'rx', 'rx4', 'rx8', 'rx30', 'rx60']
      .filter(function (k) { return !!d[k]; });
  },

  billingFor: function (productKey, program, doseLabel) {
    KORB_GLP1.requireCharges();
    var p = KORB_GLP1.getProduct(productKey);
    if (!p) return null;
    var d = doseLabel ? KORB_GLP1.getDose(productKey, doseLabel) : p.doses[0];
    if (!d) return null;

    var LABEL = { supply4: '4-week', supply8: '8-week', supply12: '12-week',
                  rx: '90-day',
                  rx4: '4-week', rx8: '8-week', rx30: '30-day', rx60: '60-day' };
    var out = { productKey: productKey, program: program,
                programLabel: LABEL[program] || program, options: [], note: null };

    // Brand: one visit fee, one code, both programs, every channel.
    if (p.brandName) {
      var b = KORB_GLP1.pricing.brandName;
      out.options.push({
        label: 'Prescription visit fee',
        price: b.prescriptionVisitFee,
        code: b.billingCode,
        priceNote: b.doNotStorePricing ? b.doNotStoreReason : null
      });
      out.note = b.appliesTo;
      return out;
    }

    // Compounded oral: the code lives on the dose, the price resolves from it.
    // The label is the dose's own supply (30 or 90 days), never the injectable
    // program the page has selected: it said "4-week" under a 90-day Dot (Don,
    // 2026-11-13).
    if (d.rx) {
      if (d.rx.days) out.programLabel = d.rx.days + '-day';
      out.options.push({
        label: d.presentation || d.dose,
        price: d.price != null ? d.price : KORB_GLP1.priceForCode(d.chargeCode),
        code: d.chargeCode || null,
        codeNote: d.chargeCode ? null : 'Operations will provide the charge code'
      });
      return out;
    }

    // Injectable compounded, tirzepatide: tiered by dose.
    if (p.drug === 'tirzepatide') {
      var t = KORB_GLP1.pricing.tirzepatideTiers[d.priceTier];
      if (!t) return out;
      if (program === 'supply12') {
        if (!t.twelveWeek) return out;
        out.options.push({ label: '12-week', price: t.twelveWeek.price,
                           code: t.twelveWeek.code,
                           codeNote: t.twelveWeek.label });
      } else if (program === 'supply8') {
        out.options.push({ label: '8-week', price: t.eightWeek.price,
                           code: t.eightWeek.codes.standard.code,
                           codeNote: t.eightWeek.codes.standard.note });
      } else {
        /* One 4-week price. The corporate-partner option was removed on
           2026-09-15: KORB no longer runs separate standard and corporate
           partner pricing, and the two figures were identical at every tier
           anyway - the data's own note said so and warned not to present it to a
           partner as a saving. Codes FITTirzCP2/CP3/CP4 are gone with it. */
        out.options.push({ label: '4-week', price: t.fourWeek.price,
                           code: t.fourWeek.code });
      }
      out.note = 'Dose tier ' + t.tier + ' — ' + t.appliesTo;
      return out;
    }

    // Injectable compounded, semaglutide: flat 8-week, banded 4-week. A dose
    // with a priceBand reads that band instead - same shape, other numbers.
    var sg = KORB_GLP1.pricing.semaglutide;
    var src = d.priceBand ? (sg.doseBands || {})[d.priceBand] : sg;
    if (!src) return out;
    if (program === 'supply12') {
      /* The max band carries a flat twelveWeek; the ordinary block carries
         bands. One shape handles both - bands are ordered low to high and
         the first whose mgMax the dose does not exceed is the one. */
      var tw = src.twelveWeek;
      if (!tw) return out;
      var band = tw;
      if (tw.bands) {
        band = null;
        for (var bi = 0; bi < tw.bands.length; bi++) {
          if (d.mg <= tw.bands[bi].mgMax) { band = tw.bands[bi]; break; }
        }
      }
      if (!band) {
        out.note = 'No 12-week price band covers ' + d.dose + '. Check pricing.semaglutide.twelveWeek.';
        return out;
      }
      /* The ROW LABEL must carry the mg range, not the dose that happened to
         resolve it. Both bands share tw.label, so sectionPricing saw a
         duplicate label and disambiguated it the only way it could - by
         prefixing the first dose in each band. The page then read
         "0.3 mg - 12-week maintenance" and "1.2 mg - 12-week maintenance",
         which looks like a price for one dose rather than a band covering
         several. Don caught it on the rendered page, 2026-09-28. Only the
         banded case is prefixed; the max band is flat and already names its
         own doses, so prefixing it would print its label twice. */
      var rowLabel = (tw.bands && band.label)
        ? band.label + ' \u2014 ' + tw.label
        : tw.label;
      out.options.push({ label: rowLabel, price: band.price, code: band.code,
                         priceNote: tw.discountNote });
    } else if (program === 'supply8') {
      out.options.push({ label: src.eightWeek.label, price: src.eightWeek.price,
                         code: src.eightWeek.codes.standard.code,
                         priceNote: src.eightWeek.discountNote });
    } else {
      src.fourWeek.bands.forEach(function (band) {
        out.options.push({
          label: '4-week — ' + band.label,
          price: band.price,
          code: band.code || null,
          codeNote: band.code ? null : sg.chargeCodePolicy.renderAs,
          priceNote: band.note
        });
      });
      out.note = src.fourWeek.discountAppliesTo;
    }
    if (d.priceBand) out.note = 'Price band ' + src.label + ' — ' + (out.note || '');
    return out;
  },

  // Price lookup for a tirzepatide dose by product + dose label.
  getTirzepatidePrice: function (productKey, doseLabel) {
    KORB_GLP1.requireCharges();
    var d = KORB_GLP1.getDose(productKey, doseLabel);
    if (!d || !d.priceTier) return null;
    return KORB_GLP1.pricing.tirzepatideTiers[d.priceTier] || null;
  },

  /* ── PHARMACY SELECTION ──────────────────────────────────────────────────
     State routing gives the default. It is a default, not a lock. Providers
     override it routinely and for good reasons: a patient already established
     at another pharmacy, a patient who has moved, a preference for a particular
     added agent, or the provider's own preference.

     The tool should therefore pre-select from state and let the provider change
     it, but warn when the combination will not actually work. Call
     checkPharmacyForState() on every change and render the result. */
  pharmacySelection: {
    defaultFrom: 'patient state',
    /* No override from 2026-10-22 (Don). The state decides the pharmacy. */
    overrideAllowed: false,
    overrideReasons: [],
    overrideRule: 'Every compounded GLP-1 prescription goes to the pharmacy for the ' +
                  'patient' + '\u2019' + 's state: Premier where Premier can fill, FarmaKeio in Arkansas, Belmar everywhere ' +
                  'else. There is no backup and no override.',
    brandProgramsNote: 'LillyDirect and NovoCare are manufacturer programs and are not ' +
                       'state-routed. They never appear as a state default and are ' +
                       'selected deliberately or not at all.'
  },

  /* Returns { status, message }. Status is one of:
       'ok'      valid, and it is the default for this state
       'info'    valid, but an override away from the state default
       'warning' allowed, but outside the pharmacy's known list or otherwise
                 needs checking before the prescription goes out
       'error'   will not work; the pharmacy genuinely cannot serve this state

     Only a hard licensing exclusion produces 'error'. A state simply being
     absent from a pharmacy's list is a warning, not a block: the lists are
     preferences and Operations can verify a one-off. Blocking a valid choice
     is worse than asking the provider to confirm. */

  /* ==========================================================================
     SHARED PHARMACY LAYER — open item 3, wired 2026-09-15

     shipsTo, hardExcludes and preferredStates on the four compounding
     pharmacies above are NOT typed here any more. They are empty in the source
     and filled by hydrate() from korb-pharmacies.js, which is the single place
     a pharmacy footprint is written.

     Consumers are unchanged: ph.shipsTo still reads as an array of states after
     load. What changed is that editing it here would do nothing, which is the
     point — korb-pharmacies.js was drifting from this file for four days
     precisely because both could be edited and neither knew about the other.

     GLP-1 keeps its own routing POLICY: preferredStates ordering,
     discouragedOutsidePreferred, shipsToUnconfirmed, the retirement message.
     Those are program decisions, not pharmacy facts, and they stay.

     LOAD ORDER. korb-pharmacies.js must be loaded before this file. When it is
     missing, routing throws with a message naming the missing script rather
     than answering from empty lists — a pharmacy that "hard-excludes nowhere
     and ships nowhere" would route every patient to the wrong place silently,
     which is the failure this repo keeps re-learning to make loud.
     ========================================================================== */
  hydrated: false,

  /* ---- PRICES COME FROM korb-charges.js --------------------------------
     A price is Finance's number. It is typed in Nick's workbook, pulled by
     build-charges.py into korb-charges.js, and filled in here at load. It is
     NOT typed in this file, for exactly the reason state lists are not: two
     copies of one fact drift, and on 2026-09-28 two copies of three
     tirzepatide prices had been $50 apart long enough that nobody knew which
     one Tebra was billing.

     Every price this file used to carry is now null in source and is filled
     from the charge code beside it. A price read before korb-charges.js has
     loaded THROWS by name - it does not return null. A null price rendered on
     a provider document is a blank where a number should be, and blanks get
     filled in by hand.

     WHAT IS NOT HYDRATED, and why. pricing.semaglutide.fourWeek.bands[1], the
     $199 discounted rate, has no charge code at all - chargeCodePolicy says
     Operations supplies one per arrangement. Nothing in the workbook can
     resolve it, so it stays typed and says so.

     PATIENT PAGES DO NOT NEED korb-charges.js. 25 of them load this file for
     clinical prose and never ask for a price, so they never trip the guard.
     That is deliberate: patient pages must not carry pricing at all, and if
     one ever starts asking, it throws rather than quietly printing a number. */
  chargesHydrated: false,

  chargeCodeFor: function (o) {
    if (!o || typeof o !== 'object') return null;
    if (typeof o.code === 'string') return o.code;
    if (typeof o.chargeCode === 'string') return o.chargeCode;
    if (o.codes && o.codes.standard && typeof o.codes.standard.code === 'string') {
      return o.codes.standard.code;
    }
    return null;
  },

  hydrateCharges: function (CH) {
    if (!CH || !CH.codes) throw new Error(
      'korb-glp1-data.js: korb-charges.js must be loaded first.');
    var self = this, filled = 0, missing = [];
    (function walk(o) {
      if (!o || typeof o !== 'object') return;
      if (Object.prototype.toString.call(o) === '[object Array]') {
        o.forEach(walk);
        return;
      }
      if (o.price === null) {
        var code = self.chargeCodeFor(o);
        if (code && CH.has(code)) { o.price = CH.priceFor(code); filled++; }
        else if (code) { missing.push(code); }
      }
      Object.keys(o).forEach(function (k) { walk(o[k]); });
    }(this.pricing));
    if (this.pricing.brandName && this.pricing.brandName.prescriptionVisitFee === null) {
      var bc = this.pricing.brandName.billingCode;
      if (bc && CH.has(bc)) {
        this.pricing.brandName.prescriptionVisitFee = CH.priceFor(bc);
        filled++;
      } else if (bc) { missing.push(bc); }
    }
    if (missing.length) throw new Error(
      'korb-glp1-data.js: korb-charges.js has no price for ' + missing.join(', ') +
      '. Regenerate it from the workbook: python build-charges.py <workbook.xlsx>');
    this.chargesHydrated = true;
    this.chargesFilled = filled;
    this.chargesSource = (CH.meta && CH.meta.source) || null;
    return this;
  },

  requireCharges: function () {
    if (!this.chargesHydrated) throw new Error(
      'korb-glp1-data.js: a price was asked for before korb-charges.js was ' +
      'loaded. Add <script src="korb-charges.js"></script> BEFORE this file. ' +
      'Prices are not typed here - they come from Nick\u2019s workbook.');
  },

  hydrate: function (PH) {
    if (!PH || !PH.pharmacies) throw new Error(
      'korb-glp1-data.js: korb-pharmacies.js must be loaded first.');
    var self = this;
    Object.keys(this.pharmacies).forEach(function (k) {
      var shared = PH.pharmacies[k];
      var mine = self.pharmacies[k];
      if (!shared) return;                       // brand channels have no footprint
      if (mine.type !== 'compounding') return;
      mine.shipsTo = PH.statesFor(k, 'glp1');
      /* Everything the pharmacy cannot reach for GLP-1, whether that is a
         licensure exclusion or the program being retired. Computed, so a
         retirement automatically empties shipsTo and fills hardExcludes
         without either list being retyped. */
      var allStates = (PH.states && PH.states.korbActive) || self.states.korbActive;
      mine.hardExcludes = allStates.filter(function (st) { return mine.shipsTo.indexOf(st) < 0; });
      if (shared.preferredStates) mine.preferredStates = shared.preferredStates.slice();
    });
    /* A routing rule marked fromFootprint takes every state that pharmacy ships
       GLP-1 to, less any state an EARLIER rule already claims (first match wins,
       so leaving it in would be harmless, but the rule would then describe states
       it never decides). */
    var claimed = [];
    this.states.routing.forEach(function (r) {
      if (r.fromFootprint) {
        r.states = PH.statesFor(r.fromFootprint, 'glp1').filter(function (st) {
          return claimed.indexOf(st) < 0;
        });
        if (!r.states.length) throw new Error('korb-glp1-data.js: routing rule for ' +
          r.fromFootprint + ' resolved to no states. korb-pharmacies.js gives it no GLP-1 footprint.');
      }
      claimed = claimed.concat(r.states);
    });
    this.hydrated = true;
    return this;
  },

  requireHydrated: function () {
    if (!this.hydrated) throw new Error(
      'korb-glp1-data.js: pharmacy routing was asked for before korb-pharmacies.js ' +
      'was loaded. Add <script src="korb-pharmacies.js"></script> BEFORE this file.');
  },

  /* Appends the KORB practice address for a brand state. A state with no
     address gets the message unchanged; callers block brand outside
     availableStates before asking. */
  withPracticeAddress: function (st, r) {
    var a = (KORB_GLP1.brandRules.practiceAddresses || {})[st];
    if (!a) return r;
    r.message += ' KORB practice address for ' + st + ': ' + a.address + '.';
    return r;
  },

  checkPharmacyForState: function (pharmacyKey, stateCode) {
    KORB_GLP1.requireHydrated();
    var ph = KORB_GLP1.pharmacies[pharmacyKey];
    var st = String(stateCode || '').toUpperCase();
    if (!ph) return { status: 'error', message: 'Unknown pharmacy.' };
    if (!st)  return { status: 'error', message: 'Select a state first.' };

    if (ph.brandOnly) {
      return KORB_GLP1.withPracticeAddress(st, { status: 'info', message: ph.name +
               ' is for BRAND-NAME products only and ' +
               'is not state-routed. Compounded products cannot be sent here.' });
    }

    if (ph.type === 'manufacturer-direct') {
      return KORB_GLP1.withPracticeAddress(st, { status: 'info', message: ph.name +
               ' is a manufacturer program and is ' +
               'not state-routed. Written as a Tebra Standard prescription, not Compound.' });
    }

    /* A pharmacy retired from the GLP-1 line is a block in every state, ahead of
       any state question. This is deliberately an 'error' and not a 'warning':
       there is no continuation route to override into. Greenwich, 2026-09-11. */
    if (ph.status === 'glp1-retired' || (ph.glp1Retired && ph.glp1Retired.retired)) {
      var moveTo = ph.glp1Retired && ph.glp1Retired.movesTo;
      var moveName = (moveTo && KORB_GLP1.pharmacies[moveTo]) ? KORB_GLP1.pharmacies[moveTo].name : null;
      return { status: 'error', message: ph.name + ' no longer fills GLP-1 in any state, ' +
               'including for established patients' +
               (ph.glp1Retired && ph.glp1Retired.retiredOn ? ' (retired ' + ph.glp1Retired.retiredOn + ')' : '') +
               '. ' + (moveName ? 'Move the patient to ' + moveName + '.' : '') };
    }

    // Hard licensing exclusions are the only true blocks.
    var hard = (ph.hardExcludes || []).concat(ph.excludes || []);
    if (hard.indexOf(st) !== -1) {
      return { status: 'error', message: ph.name + ' cannot ship to ' + st + '. This is a ' +
               'licensing limit, not a preference \u2014 it cannot be overridden.' };
    }

    /* ONE PHARMACY PER STATE. Don, 2026-10-22. Every compounded GLP-1
       prescription goes to the state's pharmacy: Premier where Premier can fill,
       Belmar everywhere else. Any other compounding pharmacy is a block, not an
       override, so no tool can offer it. Brand channels (LillyDirect, NovoCare,
       the patient's local pharmacy) returned above and are unaffected. */
    var routed = KORB_GLP1.states.routeTo(st);
    /* THE B-6 EXCEPTION, 2026-11-09: in a Belmar state FarmaKeio is allowed for
       a patient who cannot have the Belmar additive. A warning, not ok: the
       provider must have the reason documented before sending. */
    var b6 = KORB_GLP1.states.b6ExceptionFor(st);
    if (b6 && b6.drugs && pharmacyKey === b6.pharmacy) {
      return { status: 'warning', message: ph.name + ' for ' + st + ' only under the B-6 ' +
               'exception. ' + b6.qualifies + ' Document the reason in the chart. Everyone ' +
               'else in ' + st + ' goes to ' + ((KORB_GLP1.pharmacies[routed.pharmacy] || {}).name ||
               routed.pharmacy) + '.' };
    }
    if (ph.type === 'compounding' && routed && routed.pharmacy !== pharmacyKey) {
      var routedName = (KORB_GLP1.pharmacies[routed.pharmacy] || {}).name || routed.pharmacy;
      return { status: 'error', message: 'Do not send to ' + ph.name + ' for ' + st + '. ' +
               'Send to ' + routedName + '. KORB sends every compounded GLP-1 prescription ' +
               'for ' + st + ' to ' + routedName + ', with no backup and no override.' };
    }

    if (ph.status === 'legacy-continuity') {
      return { status: 'warning', message: ph.name + ' is not used for new GLP-1 patients. ' +
               (ph.overrideOnlyFor ? 'Select only for: ' + ph.overrideOnlyFor : '') };
    }

    if ((ph.shipsToUnconfirmed || []).indexOf(st) !== -1) {
      return { status: 'warning', message: ph.name + ' shipping to ' + st + ' is not ' +
               'confirmed. Verify with Operations before sending the prescription.' };
    }

    return { status: 'ok', message: ph.name + ' is the default pharmacy for ' + st + '.' };
  },

  // Every pharmacy with its compatibility verdict for a state. Feeds the picker
  // directly so unusable options can be disabled or greyed rather than hidden.
  pharmacyOptionsForState: function (stateCode) {
    KORB_GLP1.requireHydrated();
    var out = [];
    for (var k in KORB_GLP1.pharmacies) {
      if (!KORB_GLP1.pharmacies.hasOwnProperty(k)) continue;
      /* A pharmacy retired from the GLP-1 line is omitted from the list, not
         returned greyed out. Showing it disabled was the first approach and it
         was wrong: a greyed row still puts the name in front of a provider on a
         GLP-1 screen, and the rule is that Greenwich appears nowhere on GLP-1.
         checkPharmacyForState still answers 'error' for it, so anything that
         asks about it directly gets a reason rather than silence.
         Changed 2026-09-11 at Don's direction. */
      var phr = KORB_GLP1.pharmacies[k];
      if (phr.status === 'glp1-retired' || (phr.glp1Retired && phr.glp1Retired.retired)) continue;
      var check = KORB_GLP1.checkPharmacyForState(k, stateCode);
      out.push({
        key: k,
        name: KORB_GLP1.pharmacies[k].name,
        status: check.status,
        message: check.message,
        selectable: check.status !== 'error'
      });
    }
    return out;
  },

  // Structural integrity check. Run in the console after any edit.
  selfCheck: function () {
    var problems = [];

    /* Brand states and practice addresses are one fact held in two shapes,
       so they must name exactly the same states. */
    var BR = KORB_GLP1.brandRules, addr = BR.practiceAddresses || {};
    BR.availableStates.forEach(function (st) {
      if (!addr[st] || !addr[st].address)
        problems.push('brandRules: ' + st + ' is a brand state with no practice address');
    });
    Object.keys(addr).forEach(function (st) {
      if (BR.availableStates.indexOf(st) === -1)
        problems.push('brandRules: practice address for ' + st + ' but it is not a brand state');
    });
    /* A record's flag may point at an open item OR an accepted limitation.
       Both are declarations; only the disposition differs. */
    var flagIds = KORB_GLP1.needsConfirmation.map(function (f) { return f.id; })
      .concat((KORB_GLP1.acceptedLimitations || []).map(function (f) { return f.id; }));

    for (var k in KORB_GLP1.products) {
      if (!KORB_GLP1.products.hasOwnProperty(k)) continue;
      var p = KORB_GLP1.products[k];

      if (p.key !== k) problems.push(k + ': key field does not match its object key');
      if (!KORB_GLP1.pharmacies[p.pharmacy]) problems.push(k + ': unknown pharmacy "' + p.pharmacy + '"');
      if (['patient', 'provider'].indexOf(p.visibility) === -1) problems.push(k + ': invalid visibility');
      if (!p.doses || !p.doses.length) problems.push(k + ': no doses');

      /* Preparation guards. These exist because the compounded/brand distinction
         was previously inferred from the molecule, which put a false statement in
         the chart attestation for every brand product. Three assertions, because
         each catches a different way of reintroducing it. */
      if (typeof p.compounded !== 'boolean') {
        problems.push(k + ': must declare compounded: true or false - a product with ' +
                          'no preparation flag cannot be rendered safely');
      } else {
        if (p.brandName === true && p.compounded !== false) {
          problems.push(k + ': brandName is true but compounded is not false - a brand ' +
                            'product would be described as compounded');
        }
        if (p.brandName !== true && p.compounded !== true) {
          problems.push(k + ': compounded is false but brandName is not true - a ' +
                            'compounded product would lose its FDA disclosure');
        }
        if (!KORB_GLP1.preparationFor(k)) {
          problems.push(k + ': preparationFor() does not resolve');
        }
      }

      (p.doses || []).forEach(function (d) {
        if (d.flag && flagIds.indexOf(d.flag) === -1) problems.push(k + ' ' + d.dose + ': flag "' + d.flag + '" not in needsConfirmation');
        if (d.priceTier && !KORB_GLP1.pricing.tirzepatideTiers[d.priceTier]) problems.push(k + ' ' + d.dose + ': unknown price tier');
        /* A priceBand must resolve, and the band must name this dose and this
           pharmacy - otherwise a dose bills at the wrong price with no error. */
        if (d.priceBand) {
          var pb = (KORB_GLP1.pricing.semaglutide.doseBands || {})[d.priceBand];
          if (!pb) problems.push(k + ' ' + d.dose + ': unknown price band ' + d.priceBand);
          else if (pb.doses.indexOf(d.dose) === -1 || pb.pharmacies.indexOf(p.pharmacy) === -1)
            problems.push(k + ' ' + d.dose + ': price band ' + d.priceBand + ' does not list this dose and pharmacy');
        }
        ['supply4', 'supply8'].forEach(function (s) {
          if (!d[s]) return;
          if (d[s].flag && flagIds.indexOf(d[s].flag) === -1) problems.push(k + ' ' + d.dose + ' ' + s + ': unknown flag');
          if (typeof d[s].quantity === 'undefined') problems.push(k + ' ' + d.dose + ' ' + s + ': missing quantity');
          if (typeof d[s].refill === 'undefined') problems.push(k + ' ' + d.dose + ' ' + s + ': missing refill');
          if (typeof d[s].days === 'undefined') problems.push(k + ' ' + d.dose + ' ' + s + ': missing days');
        });
      });
    }

    /* Vial plans against the pharmacy's own puncture limit, plus the Tebra
       character caps. Both were previously documented in prose and checked by
       hand, which is how a 20% short supply and a silent truncation each got
       through once. A stored plan that disagrees with its constraint is a
       defect regardless of which side is right. */
    for (var pk in KORB_GLP1.products) {
      if (!KORB_GLP1.products.hasOwnProperty(pk)) continue;
      var prod = KORB_GLP1.products[pk];
      var vc = (KORB_GLP1.pharmacies[prod.pharmacy] || {}).vialConstraints;
      (prod.doses || []).forEach(function (dd) {
        ['supply4', 'supply8'].forEach(function (sup) {
          var rec = dd[sup];
          if (!rec) return;

          if (typeof rec.ptInstructions === 'string' &&
              rec.ptInstructions.length > KORB_GLP1.tebraLimits.patientInstructions) {
            problems.push(pk + ' ' + dd.dose + ' ' + sup + ': Patient Instructions ' +
                          rec.ptInstructions.length + ' chars, cap is ' +
                          KORB_GLP1.tebraLimits.patientInstructions + ' - truncates silently');
          }
          if (typeof rec.pharmacyNotes === 'string' &&
              rec.pharmacyNotes.length > KORB_GLP1.tebraLimits.pharmacyInstructions) {
            problems.push(pk + ' ' + dd.dose + ' ' + sup + ': Pharmacy Instructions ' +
                          rec.pharmacyNotes.length + ' chars, cap is ' +
                          KORB_GLP1.tebraLimits.pharmacyInstructions + ' - truncates silently');
          }

          /* If the record's flag is an accepted limitation whose mitigation lives
             in the sig, the sig must actually carry it. Runs BEFORE the vial-plan
             return below, which exits for any pharmacy without vialConstraints -
             sitting after it, this never ran for a Premier record. */
          if (rec.flag) {
            var acc = (KORB_GLP1.acceptedLimitations || []).filter(function (a) {
              return a.id === rec.flag && a.requiresSigText;
            })[0];
            if (acc && String(rec.ptInstructions || '').indexOf(acc.requiresSigText) === -1) {
              problems.push(pk + ' ' + dd.dose + ' ' + sup + ': flagged ' + acc.id +
                            ' but the sig is missing its required mitigation text "' +
                            acc.requiresSigText + '" - that instruction is the only thing ' +
                            'holding this within the puncture limit');
            }
          }

          var vp = rec.vialPlan;
          if (!vp || !vc) return;
          if (vp.totalMl !== rec.quantity) {
            problems.push(pk + ' ' + dd.dose + ' ' + sup + ': vialPlan.totalMl ' +
                          vp.totalMl + ' does not match dispensed quantity ' + rec.quantity);
          }
          var exceeds = vp.dosesPerVial > vc.maxDosesPerVial;
          if (exceeds !== (vp.withinPunctureLimit === false)) {
            problems.push(pk + ' ' + dd.dose + ' ' + sup + ': withinPunctureLimit ' +
                          'disagrees with dosesPerVial ' + vp.dosesPerVial +
                          ' against a limit of ' + vc.maxDosesPerVial);
          }
          if (exceeds && !rec.flag) {
            problems.push(pk + ' ' + dd.dose + ' ' + sup + ': one vial yields ' +
                          vp.dosesPerVial + ' doses against a limit of ' + vc.maxDosesPerVial +
                          ' and carries no flag - it must point at a needsConfirmation ' +
                          'item or an acceptedLimitations entry so the choice is visible; ' +
                          'a patient who does not discard it takes a dose past the ' +
                          vc.punctureDays + '-day window');
          }
        });
      });
    }

    /* Every product must produce billing for every program it offers, and every
       option must resolve to a code OR say in words who supplies it. Silence is
       the failure mode that matters: a blank where a charge code should be reads
       as "no code needed" rather than "ask Operations". */
    for (var bk in KORB_GLP1.products) {
      if (!KORB_GLP1.products.hasOwnProperty(bk)) continue;
      var progs = KORB_GLP1.billingPrograms(bk);
      if (!progs.length) { problems.push(bk + ': no billable program'); continue; }
      progs.forEach(function (pr) {
        var bill = KORB_GLP1.billingFor(bk, pr);
        if (!bill || !bill.options.length) {
          problems.push(bk + ' ' + pr + ': billingFor() resolves no options');
          return;
        }
        bill.options.forEach(function (o) {
          if (!o.code && !o.codeNote) {
            problems.push(bk + ' ' + pr + ' "' + o.label + '": no charge code and no ' +
                          'note saying who supplies one - it will render blank');
          }
          if (o.price == null && !o.priceNote) {
            problems.push(bk + ' ' + pr + ' "' + o.label + '": no price and no note ' +
                          'explaining why');
          }
        });
      });
    }

    /* This file is public and it is a CLINICAL file. Two things must not appear
       in it: a currency figure outside the patient-facing pricing block, and the
       language of what KORB pays a pharmacy.

       The currency half caught the 2026-09-05 breach, where Belmar per-vial
       figures were pasted into two open items. The language half was added on
       2026-09-06 because the figures had gone but the reasoning had not - text
       still said one option cost materially more and that a Belmar confirmation
       would make several rows cheaper. That is acquisition cost stated in words
       instead of numbers, and it is the same disclosure.

       Scope is the whole file except the pricing block and costPolicy itself,
       rather than just the two open-item lists, because the leak was found in a
       pharmacy record and in an accepted limitation, neither of which the
       original guard looked at. */
    (function () {
      var money = /(\$|USD\s*)\d/;
      var costWords = [
        /acquisition cost/i,
        /rate card/i,
        /what (we|KORB) pay/i,
        /(rows?|doses?|vials?|options?)\s+(get|would be|are)\s+cheaper/i,
        /negotiated (rate|tier|price)/i,
        /(higher|lower) (acquisition |unit |per-vial )?cost/i,
        /cost per (vial|fill|dose)/i
      ];
      var EXEMPT = { pricing: 1, costPolicy: 1 };

      function walk(node, path, depth) {
        if (depth > 8 || node === null || node === undefined) return;
        if (typeof node === 'string') {
          if (money.test(node)) {
            problems.push(path + ': contains a currency figure outside the pricing ' +
                          'block. This file is public - acquisition cost and rate-card ' +
                          'figures belong with Operations. See costPolicy.');
          }
          costWords.forEach(function (re) {
            if (re.test(node)) {
              problems.push(path + ': describes what KORB pays a pharmacy (' +
                            re.source + '). Cost reasoning is the same disclosure as ' +
                            'a cost figure. See costPolicy.');
            }
          });
          return;
        }
        if (typeof node !== 'object') return;
        if (Array.isArray(node)) {
          node.forEach(function (v, i) { walk(v, path + '[' + i + ']', depth + 1); });
          return;
        }
        Object.keys(node).forEach(function (k) {
          if (typeof node[k] === 'function') return;
          walk(node[k], path + '.' + k, depth + 1);
        });
      }

      Object.keys(KORB_GLP1).forEach(function (k) {
        if (EXEMPT[k] || typeof KORB_GLP1[k] === 'function') return;
        /* meta.changelog records history, including the breach itself and how it
           was closed. Deleting that history to satisfy a guard would remove the
           record of the mistake, which is the opposite of the point. */
        if (k === 'meta') return;
        walk(KORB_GLP1[k], k, 0);
      });
    })();

    /* Every pharmacy that dispenses a drug must appear on that drug's 8-week code.
       Since the Belmar-specific codes were retired the code is uniform, so this
       list is no longer a selection mechanism - it is a roster, and a roster is
       exactly the kind of thing that goes stale when a pharmacy is added.

       Retired products are skipped. A retired product's record stays in the file
       so a pre-retirement order can still be read, but it is not a route anyone
       can order on, so it must not hold a pharmacy on the live code roster.
       Added 2026-09-11 with the Greenwich GLP-1 retirement. */
    (function () {
      function carriers(drug) {
        var out = [];
        for (var ck in KORB_GLP1.products) {
          if (!KORB_GLP1.products.hasOwnProperty(ck)) continue;
          var cp = KORB_GLP1.products[ck];
          if (cp.retired || cp.status === 'retired') continue;
          if (cp.drug === drug && cp.route === 'subcutaneous' && !cp.brandName &&
              cp.doses && cp.doses[0] && cp.doses[0].supply8 &&
              out.indexOf(cp.pharmacy) === -1) { out.push(cp.pharmacy); }
        }
        return out;
      }
      var semaStd = KORB_GLP1.pricing.semaglutide.eightWeek.codes.standard;
      carriers('semaglutide').forEach(function (ph) {
        if (semaStd.pharmacies.indexOf(ph) === -1) {
          problems.push('pricing.semaglutide.eightWeek: ' + ph + ' dispenses 8-week ' +
                        'semaglutide but is not listed on code ' + semaStd.code);
        }
      });
      var tirzPh = carriers('tirzepatide');
      ['T1A', 'T2A', 'T3A'].forEach(function (t) {
        var std = KORB_GLP1.pricing.tirzepatideTiers[t].eightWeek.codes.standard;
        tirzPh.forEach(function (ph) {
          if (std.pharmacies.indexOf(ph) === -1) {
            problems.push('pricing.tirzepatideTiers.' + t + '.eightWeek: ' + ph +
                          ' dispenses 8-week tirzepatide but is not listed on code ' + std.code);
          }
        });
      });
    })();

    /* Every injectable compounded dose must offer BOTH program lengths, and every
       tirzepatide dose must carry a price tier - without one, no charge code
       resolves at all. Both are holes a provider only discovers at the point of
       prescribing. */
    for (var ik in KORB_GLP1.products) {
      if (!KORB_GLP1.products.hasOwnProperty(ik)) continue;
      var ip = KORB_GLP1.products[ik];
      if (ip.route !== 'subcutaneous' || ip.brandName) continue;
      (ip.doses || []).forEach(function (dd) {
        if (dd.rx) return;                       // brand-shaped record, different keys
        if (!dd.supply4) problems.push(ik + ' ' + dd.dose + ': has no 4-week option');
        if (!dd.supply8) problems.push(ik + ' ' + dd.dose + ': has no 8-week option');
        if (ip.drug === 'tirzepatide' && !dd.priceTier) {
          problems.push(ik + ' ' + dd.dose + ': tirzepatide dose with no priceTier - ' +
                        'no charge code resolves for either program');
        }
      });
    }

    /* No monograph may carry preparation text again. This is the assertion that
       makes the original defect structurally impossible rather than merely fixed:
       the text lived on the molecule, so every product sharing that molecule
       inherited it regardless of how it is actually dispensed. */
    for (var mk in (KORB_GLP1.monographs || {})) {
      if (!KORB_GLP1.monographs.hasOwnProperty(mk)) continue;
      if (typeof KORB_GLP1.monographs[mk].compoundedNote !== 'undefined') {
        problems.push('monographs.' + mk + ': carries compoundedNote. Preparation is a ' +
                      'property of the product, not the molecule - move it to the ' +
                      'product compounded flag and read it via preparationFor()');
      }
    }

    // Every KORB active state must resolve to a pharmacy that actually ships there.
    var warnings = [];
    KORB_GLP1.states.korbActive.forEach(function (st) {
      var r = KORB_GLP1.states.routeTo(st);
      if (!r) { problems.push('state ' + st + ': no routing rule'); return; }
      var ph = KORB_GLP1.pharmacies[r.pharmacy];
      if (!ph) { problems.push('state ' + st + ': routes to unknown pharmacy'); return; }
      if (ph.status === 'legacy-continuity') {
        problems.push('state ' + st + ': routes to ' + ph.name + ' which is legacy-continuity and takes no new starts');
      }
      var hardEx = (ph.hardExcludes || []).concat(ph.excludes || []);
      if (hardEx.indexOf(st) !== -1) {
        problems.push('state ' + st + ': routes to ' + ph.name + ' which hard-excludes ' + st);
      } else if (ph.shipsTo.length && ph.shipsTo.indexOf(st) === -1) {
        warnings.push('state ' + st + ': default pharmacy ' + ph.name + ' does not list ' + st + ' (preference list, not a block)');
      }
      /* The default must also be the PREFERRED pharmacy for the state, because
         monographs print preferredStates and the routing tool prints routeTo.
         Two lists that must agree, checked rather than trusted. */
      if ((ph.preferredStates || []).indexOf(st) === -1) {
        problems.push('state ' + st + ': routes to ' + ph.name + ' but ' + st +
                      ' is not in its preferredStates in korb-pharmacies.js');
      }
      if (r.backup) {
        var bk = KORB_GLP1.pharmacies[r.backup];
        if (!bk) problems.push('state ' + st + ': backup is unknown pharmacy "' + r.backup + '"');
        else if ((bk.hardExcludes || []).indexOf(st) !== -1)
          problems.push('state ' + st + ': backup ' + bk.name + ' cannot ship to ' + st);
      }
      if ((ph.shipsToUnconfirmed || []).indexOf(st) !== -1) {
        warnings.push('state ' + st + ': routes to ' + ph.name + ' on an UNCONFIRMED ship-to');
      }
      if (r.provisional) {
        warnings.push('state ' + st + ': routing rule is provisional' + (r.flag ? ' (' + r.flag + ')' : ''));
      }
    });

    /* Every FarmaKeio dose converts, at both pharmacies, never upward where the
       rule says nearest lower, and lands on a product with a patient page.
       farmakeioConversion is attached after this object, so it is checked
       only once it exists. 2026-10-22. */
    if (KORB_GLP1.farmakeioConversion) {
      KORB_GLP1.farmakeioConversion.check().forEach(function (p) { problems.push(p); });
    }
    /* Premier, Belmar and FarmaKeio in every direction (2026-12-02). */
    if (KORB_GLP1.pharmacySwitch) {
      KORB_GLP1.pharmacySwitch.check().forEach(function (p) { problems.push(p); });
    }

    /* ARKANSAS IS THE ONLY FARMAKEIO STATE (Don, 2026-10-28). Belmar cannot be
       paid for Arkansas; nowhere else goes back to FarmaKeio. */
    if (KORB_GLP1.hydrated) {
      var fkStates = [];
      Object.keys(KORB_GLP1.pharmacies.premier ? (typeof KORB_PHARMACIES !== 'undefined' ? KORB_PHARMACIES.stateNames : {}) : {}).forEach(function (st) {
        var rt = KORB_GLP1.states.routeTo(st);
        if (rt && rt.pharmacy === 'farmakeio') fkStates.push(st);
      });
      if (fkStates.join(',') !== 'AR') problems.push('FarmaKeio GLP-1 must route Arkansas only; routes: ' + (fkStates.join(',') || 'none'));
    }

    // Legacy products should never be reachable from a routing rule.
    KORB_GLP1.states.routing.forEach(function (r) {
      var ph = KORB_GLP1.pharmacies[r.pharmacy];
      /* Nor a retired pharmacy, as default or as backup. 2026-10-22. */
      [r.pharmacy, r.backup].forEach(function (k) {
        var x = k && KORB_GLP1.pharmacies[k];
        if (x && (x.status === 'glp1-retired' || (x.glp1Retired && x.glp1Retired.retired))) {
          problems.push('routing rule for ' + (r.fromFootprint || r.states.join('/')) +
                        ' names retired pharmacy ' + x.name);
        }
      });
      if (ph && ph.status === 'legacy-continuity') {
        problems.push('routing rule for ' + r.states.join('/') + ' points at legacy pharmacy ' + ph.name);
      }
    });

    /* Every molecule a provider document can be built for must carry its OWN
       indications and its own scope note. Two defects motivate this. Foundayo
       shipped with no Indications section at all after the shared list was
       retired, and before that the Belmar tirzepatide document carried
       semaglutide's list. A missing section and a wrong section are the same
       failure: the provider is not reading this drug's indications. Regression-
       tested by deleting monographs.orforglipron.indications - selfCheck fails. */
    ['semaglutide', 'tirzepatide', 'orforglipron'].forEach(function (d) {
      var m = KORB_GLP1.monographs[d];
      if (!m) { problems.push('monograph missing for ' + d); return; }
      if (!m.indications || !m.indications.length) {
        problems.push('monographs.' + d + ': no indications - the generated document ' +
                      'would render with no Indications section');
      }
      if (!m.korbScope) {
        problems.push('monographs.' + d + ': indications present but no korbScope - an ' +
                      'approval list with no scope note reads as a menu of what KORB treats');
      }
      if (!m.indicationsSource) {
        problems.push('monographs.' + d + ': indications carry no indicationsSource');
      }
    });

    /* Adults-only is a clinical eligibility rule, not a stylistic note. If it is
       dropped, every document silently reverts to an FDA approval list whose
       adolescent thresholds are wider than KORB's practice. */
    if (!KORB_GLP1.clinical.candidateCriteria.age) {
      problems.push('clinical.candidateCriteria.age missing - documents would carry no ' +
                    'age eligibility statement');
    }

    /* Sign-off guards. The point of the fingerprint is that it cannot be
       satisfied by editing a list, so these check the mechanism itself is intact
       rather than checking whether anyone has signed. Regression-tested by
       deleting monographSignoff and by hand-editing a stored fingerprint. */
    if (!KORB_GLP1.monographSignoff || !KORB_GLP1.monographSignoff.records) {
      problems.push('monographSignoff.records missing - documents would lose the ' +
                    'clinical sign-off gate entirely and read as cleared');
    } else {
      ['semaglutide', 'tirzepatide', 'orforglipron'].forEach(function (d) {
        var st = KORB_GLP1.signoffStatus(d);
        if (st.state === 'stale') {
          /* A problem, not a warning: the document is carrying a clinician's name
             over text they did not review. The gate renders, but a build should
             stop and make someone look. */
          problems.push('monographs.' + d + ': sign-off is STALE - ' +
                        st.record.signedBy + ' signed ' + st.record.fingerprint +
                        ' but the monograph now fingerprints ' + st.fingerprint +
                        '. Re-review and re-record, do not edit the fingerprint.');
        }
        if (st.state === 'unsigned') {
          warnings.push('monographs.' + d + ': not clinically signed off. The ' +
                        'generated documents say so on page one.');
        }
        var rec = KORB_GLP1.monographSignoff.records[d];
        if (rec) {
          ['signedBy', 'role', 'date', 'dataVersion', 'fingerprint', 'attests']
            .forEach(function (k) {
              if (!rec[k]) problems.push('monographSignoff.records.' + d +
                                         ': missing ' + k);
            });
        }
      });
    }

    /* Dispensing programs and dose records must agree in both directions. This
       guard exists because adding the 12-week and 90-day brand programs meant
       touching two places per product - the dispensing list and every dose - and
       either half can be added without the other with no error anywhere. A
       program listed but not built renders an empty section; a record built but
       not listed simply does not render, which is worse because the document
       looks complete. Regression-tested by deleting one rx12 record and by
       deleting one dispensing entry; each is caught. */
    Object.keys(KORB_GLP1.products).forEach(function (k) {
      var p = KORB_GLP1.products[k];
      if (!p.dispensing || !p.dispensing.length) return;
      var declared = p.dispensing.map(function (x) { return x.key; });

      declared.forEach(function (sk) {
        var missing = (p.doses || []).filter(function (d) { return !d[sk]; });
        if (missing.length) {
          problems.push(k + ': dispensing declares "' + sk + '" but ' + missing.length +
                        ' dose(s) have no ' + sk + ' record - the program would render ' +
                        'with gaps: ' + missing.map(function (d) { return d.dose; }).join(', '));
        }
      });

      (p.doses || []).forEach(function (d) {
        Object.keys(d).forEach(function (key) {
          if (!/^rx/.test(key)) return;
          if (!d[key] || typeof d[key] !== 'object') return;
          if (declared.indexOf(key) === -1) {
            problems.push(k + ' dose ' + d.dose + ': has a "' + key + '" record that ' +
                          'dispensing does not declare - it would silently not render');
          }
        });
      });

      /* Each dose record must match the program it belongs to on quantity,
         refill and days. Records are cloned from a sibling when a program is
         added, so the failure mode is a copy where one field was not updated -
         a 90-day supply record still carrying days 30, which a provider would
         copy into Tebra verbatim. Verified as a real check: all four brand
         products currently agree on every field, so any deviation is a defect
         rather than an intentional exception. */
      p.dispensing.forEach(function (x) {
        (p.doses || []).forEach(function (d) {
          var r = d[x.key];
          if (!r) return;
          ['quantity', 'refill', 'days'].forEach(function (f) {
            if (x[f] !== undefined && r[f] !== x[f]) {
              problems.push(k + ' dose ' + d.dose + ' ' + x.key + ': ' + f + ' is ' +
                            r[f] + ' but the program declares ' + x[f]);
            }
          });
        });
      });

      /* Refill/days arithmetic. A brand injectable program is the same fill
         repeated, so total weeks = (refill + 1) x days. Catches the specific
         mistake of copying a record and forgetting to change refill. */
      p.dispensing.forEach(function (x) {
        var m = /^(\d+)-week/.exec(x.label || '');
        if (!m || !x.days || x.refill === undefined) return;
        var claimed = parseInt(m[1], 10) * 7;
        var actual = (x.refill + 1) * x.days;
        if (claimed !== actual) {
          problems.push(k + ' ' + x.key + ': label claims ' + m[1] + ' weeks (' +
                        claimed + ' days) but ' + (x.refill + 1) + ' fill(s) x ' +
                        x.days + ' days = ' + actual);
        }
      });
    });

    if (warnings.length) {
      console.warn('KORB_GLP1.selfCheck warnings (' + warnings.length + '):');
      warnings.forEach(function (w) { console.warn('  ! ' + w); });
    }

    /* The B-6 records are derived from the B-12 ones (see deriveB6 below the
       object). Nothing about B-12 may survive into a B-6 record: a Tebra name,
       compound or pharmacy note saying B-12 on a B-6 prescription is a
       dispensing error. Added 2026-10-22. */
    ['premier_sema_b6', 'premier_tirz_b6'].forEach(function (k) {
      var p = KORB_GLP1.products[k];
      if (!p) { problems.push(k + ': missing. The B-6 derivation did not run.'); return; }
      if (!KORB_GLP1.products[p.derivedFrom]) problems.push(k + ': its B-12 source ' + p.derivedFrom + ' is missing');
      (function walk (o, path) {
        if (typeof o === 'string') {
          if (/B-?12|cobalamin/i.test(o)) {
            problems.push(k + path + ': still says B-12: "' + o.slice(0, 80) + '"');
          }
          return;
        }
        if (o && typeof o === 'object') Object.keys(o).forEach(function (x) { walk(o[x], path + '.' + x); });
      }(p, ''));
      p.doses.forEach(function (d) {
        ['supply4', 'supply8', 'supply12'].forEach(function (s) {
          if (d[s] && d[s].name.indexOf('PREMIER - B6 ') !== 0) {
            problems.push(k + ' ' + d.dose + ' ' + s + ': Tebra name does not start "PREMIER - B6": ' + d[s].name);
          }
        });
      });
    });

    if (problems.length) {
      console.warn('KORB_GLP1.selfCheck found ' + problems.length + ' problem(s):');
      problems.forEach(function (p) { console.warn('  - ' + p); });
    } else {
      console.log('KORB_GLP1.selfCheck passed.');
    }
    console.log('Open items in needsConfirmation: ' + KORB_GLP1.needsConfirmation.length);
    return problems;
  }
};

/* PREMIER B-6, DERIVED FROM PREMIER B-12. Don, 2026-10-22.

   Premier compounds semaglutide and tirzepatide with pyridoxine (vitamin B-6)
   as well as B-12. The GLP-1 concentration is identical - semaglutide 3 mg/mL,
   tirzepatide 18 mg/mL - so every dose, unit count, volume, vial, sig and
   charge code is identical too. Only the additive differs: B-6 10 mg/mL in
   place of B-12 0.5 mg/mL.

   So the B-6 records are BUILT from the B-12 ones at load rather than typed as
   a second copy. A typed copy would be 600 lines free to drift from the record
   it duplicates; this cannot, because there is nothing to drift. Exactly seven
   strings change per product: key, additive, label, formulation,
   drugFormulation, the Tebra Name (B6 in front, so it stands out to the
   pharmacy, as Glycine does) and the "added B-12" in pharmacy notes. Patient
   instructions are the B-12 ones word for word, at Don's direction.

   B-12 is listed first. B-6 is an ordinary choice (Don, 2026-10-29): no
   intolerance has to be documented, so the records carry no restrictedUse.

   If Premier ever changes a B-6 vial size, add the override to b6VialOverrides
   below. Doses do not change (Don, 2026-10-22). selfCheck fails if any B-12
   wording survives in a B-6 record, or if a B-6 record exists without its
   source. */
(function deriveB6 (K) {
  var SPEC = [
    { from: 'premier_sema', to: 'premier_sema_b6', drug: 'Semaglutide',
      b12Form: 'Semaglutide/B-12 3mg/0.5mg per mL inj',
      b6Form:  'Semaglutide/Pyridoxine (B-6) 3mg/10mg per mL inj',
      formulation: 'Semaglutide 3 mg / Pyridoxine (B-6) 10 mg per mL' },
    { from: 'premier_tirz', to: 'premier_tirz_b6', drug: 'Tirzepatide',
      b12Form: 'Tirzepatide/B-12 18mg/0.5mg per mL inj',
      b6Form:  'Tirzepatide/Pyridoxine (B-6) 18mg/10mg per mL inj',
      formulation: 'Tirzepatide 18 mg / Pyridoxine (B-6) 10 mg per mL' }
  ];
  /* { 'premier_sema_b6': { '4.5 mg': { vials4: '...', ... } } } - none today. */
  var b6VialOverrides = {};

  SPEC.forEach(function (s) {
    var src = K.products[s.from];
    if (!src) throw new Error('korb-glp1-data.js: cannot build ' + s.to + ', ' + s.from + ' is missing.');
    var p = JSON.parse(JSON.stringify(src));
    p.key = s.to;
    p.derivedFrom = s.from;
    p.additive = 'Pyridoxine (Vitamin B-6)';
    p.label = 'Premier — ' + s.drug + ' / B-6';
    p.formulation = s.formulation;
    p.doses.forEach(function (d) {
      if (d.drugFormulation !== s.b12Form) throw new Error('korb-glp1-data.js: ' + s.from +
        ' ' + d.dose + ' drugFormulation is "' + d.drugFormulation + '", expected "' + s.b12Form +
        '". The B-6 derivation would carry the wrong compound name.');
      d.drugFormulation = s.b6Form;
      ['supply4', 'supply8', 'supply12'].forEach(function (k) {
        var x = d[k];
        if (!x) return;
        x.name = x.name.replace('PREMIER - ' + s.drug, 'PREMIER - B6 ' + s.drug);
        x.pharmacyNotes = x.pharmacyNotes.replace('added B-12', 'added B-6');
      });
      var ov = (b6VialOverrides[s.to] || {})[d.dose];
      if (ov) Object.keys(ov).forEach(function (f) { d[f] = ov[f]; });
    });
    K.products[s.to] = p;
    /* Same vials, so the same accepted limitations apply. */
    (K.acceptedLimitations || []).forEach(function (l) {
      if (Array.isArray(l.appliesTo) && l.appliesTo.indexOf(s.from) !== -1 &&
          l.appliesTo.indexOf(s.to) === -1) l.appliesTo.push(s.to);
    });
  });
}(KORB_GLP1));

/* FARMAKEIO CONVERSION RULES. Don, 2026-10-22.

   Every FarmaKeio GLP-1 patient moves at their next follow-up: to Premier in a
   state Premier can fill, to Belmar otherwise (states.routeTo decides which).
   The dose they move to is decided HERE, once, so the provider conversion tool
   and the patient medication pages cannot give two different answers.

     sameStep      Semaglutide. The ladders are built step for step, so the
                   patient keeps their place: FarmaKeio 0.25 / 0.5 / 1.0 / 1.7 /
                   2.5 is Premier 0.3 / 0.6 / 1.2 / 1.8 / 2.7 and Belmar 0.25 /
                   0.5 / 1.0 / 1.7 / 2.4.
     nearestLower  Tirzepatide. The highest new dose that is not above the
                   current one, so no patient is moved up, or into a higher
                   price tier, by a pharmacy change.
     sameDose      Oral semaglutide. 1 mg exists at every pharmacy. 0.5 mg was
                   retired 2026-10-28, so FarmaKeio 0.5 mg goes to 1 mg, the
                   lowest dose left, and is told its dose changed.

   At Premier the provider chooses B-12 or B-6 (Don, 2026-10-29). FarmaKeio's
   product carried B-6, so the tool asks rather than assuming either way.

   THE UNITS CHANGE EVEN WHEN THE STEP DOES NOT. FarmaKeio semaglutide is
   2.5 mg/mL and Premier's is 3 mg/mL, so 40 units is 1.0 mg at FarmaKeio and
   1.2 mg at Premier. Belmar semaglutide is 1 mg/mL at the low doses, so 1.0 mg
   is 100 units there. Every page that shows a converted dose shows the new
   units, never the old ones. */
KORB_GLP1.farmakeioConversion = {
  decidedBy: 'Don Stevenson',
  decidedOn: '2026-10-22',
  rules: [
    { from: 'farmakeio_sema', rule: 'sameStep',
      to: { premier: 'premier_sema', belmar: 'belmar_sema' }, b6: { premier: 'premier_sema_b6' } },
    { from: 'farmakeio_tirz', rule: 'nearestLower',
      to: { premier: 'premier_tirz', belmar: 'belmar_tirz' }, b6: { premier: 'premier_tirz_b6' } },
    { from: 'farmakeio_oral_sema', rule: 'sameDose',
      to: { premier: 'premier_oral_sema', belmar: 'belmar_oral_sema' } }
  ],

  /* The patient medication page for each product a patient can be converted
     to. A page reads ?dose= from its link, so a provider sends a link that
     opens at the patient's own dose. Nothing else about the patient is in it. */
  patientPages: {
    premier_sema:      'Patient_Education/KORB_My_GLP1_Premier_Semaglutide.html',
    premier_sema_b6:   'Patient_Education/KORB_My_GLP1_Premier_Semaglutide_B6.html',
    premier_tirz:      'Patient_Education/KORB_My_GLP1_Premier_Tirzepatide.html',
    premier_tirz_b6:   'Patient_Education/KORB_My_GLP1_Premier_Tirzepatide_B6.html',
    belmar_sema:       'Patient_Education/KORB_My_GLP1_Belmar_Semaglutide.html',
    belmar_tirz:       'Patient_Education/KORB_My_GLP1_Belmar_Tirzepatide.html',
    premier_oral_sema: 'Patient_Education/KORB_My_GLP1_Premier_Oral_Semaglutide.html',
    belmar_oral_sema:  'Patient_Education/KORB_My_GLP1_Belmar_Oral_Semaglutide.html',
    /* Not conversion targets (FarmaKeio made neither), but every compounded
       product KORB prescribes gets a page, so the message builder and the
       patient chooser can link any of them. Don, 2026-10-25. */
    premier_sema_glycine: 'Patient_Education/KORB_My_GLP1_Premier_Semaglutide_Glycine.html',
    /* Arkansas patients stay on FarmaKeio (2026-10-28). Not conversion targets. */
    farmakeio_sema:    'Patient_Education/KORB_My_GLP1_FarmaKeio_Semaglutide.html',
    farmakeio_tirz:    'Patient_Education/KORB_My_GLP1_FarmaKeio_Tirzepatide.html',
    premier_oral_tirz: 'Patient_Education/KORB_My_GLP1_Premier_Oral_Tirzepatide.html',
    farmakeio_oral_sema_ar: 'Patient_Education/KORB_My_GLP1_FarmaKeio_Oral_Semaglutide.html'
  },
  siteBase: 'https://korb-health.github.io/korb-patient-tools/',

  /* HIGHER SEMAGLUTIDE DOSES AT PREMIER (4.5 and 6 mg). Don, 2026-10-22.
     The step up from 2.7 mg (90 units) to 4.5 mg (150 units) is a 67% jump,
     and providers may have a patient split these doses into two injections a
     week, or work up in smaller increments. So nothing here prescribes how:
     the provider is warned, and the patient is told to follow the provider's
     own escalation instructions. Read by the conversion tool, its plan and
     portal message, and the patient medication pages. */
  highDose: {
    appliesTo: ['premier_sema', 'premier_sema_b6', 'premier_sema_glycine'],
    minMg: 4.5,
    provider: 'Higher-dose semaglutide. 4.5 mg is 150 units, a 67% jump from 2.7 mg (90 units), ' +
              'and at 4.5 mg the patient finishes one vial and draws the rest from the next. ' +
              'Consider smaller increments, or splitting the weekly dose into two injections, ' +
              'and give the patient specific escalation instructions.',
    plan: 'Escalation instructions given for this higher dose: [split twice weekly / smaller increments / as tolerated - document].',
    patient: 'Follow any specific instructions your provider gave you for this dose. At higher ' +
             'doses your provider may have you split your weekly dose into two injections, or ' +
             'increase in smaller steps as you tolerate it. If you are not sure how to take this ' +
             'dose, contact KORB before your next injection.'
  },
  isHighDose: function (productKey, dose) {
    var h = this.highDose;
    return !!(dose && h.appliesTo.indexOf(productKey) !== -1 && dose.mg >= h.minMg);
  },

  /* Glycine semaglutide comes in 1 mL vials only, so 4.5 mg and 6 mg use two vials
     every dose (Don, 2026-11-19; acceptedLimitations PREMIER-GLYCINE-45-SPLIT-VIAL).
     page: the patient medication page. message: one line in the portal message. */
  glycineVials: {
    productKey: 'premier_sema_glycine',
    page: {
      '4.5': 'Your medication comes in small 1 mL vials, so every dose uses two vials and two ' +
             'syringes. Week 1: draw 100 units from a full vial, then 50 units from a new vial. ' +
             'Keep that second vial: it still has 50 units in it. Week 2: draw the 50 units left ' +
             'in that vial, then 100 units from a new full vial. Repeat. Do not throw a vial away ' +
             'while it still has medication in it.',
      '6':   'Your medication comes in small 1 mL vials, so every dose uses two full vials and two ' +
             'syringes, 100 units from each. Nothing is left over.'
    },
    message: {
      '4.5': 'Two 1 mL vials per dose. Keep the half vial.',
      '6':   'Two full 1 mL vials per dose.'
    }
  },
  glycineVialNote: function (productKey, dose, kind) {
    var g = this.glycineVials;
    if (!dose || productKey !== g.productKey) return '';
    return (g[kind] || {})[String(dose.mg)] || '';
  },

  ruleFor: function (fromKey) {
    return this.rules.filter(function (r) { return r.from === fromKey; })[0] || null;
  },

  /* One dose record from another, by rule. Returns null if nothing fits. */
  pickDose: function (rule, fromProd, fromDose, toProd) {
    var t = toProd.doses;
    if (rule === 'sameStep') {
      var i = fromProd.doses.indexOf(fromDose);
      return i >= 0 && i < t.length ? t[i] : null;
    }
    if (rule === 'nearestLower') {
      var best = null;
      t.forEach(function (d) { if (d.mg <= fromDose.mg && (!best || d.mg > best.mg)) best = d; });
      return best;
    }
    if (rule === 'sameDose') {
      /* 0.5 mg oral is retired at Premier and Belmar (Don, 2026-10-28), so a
         FarmaKeio 0.5 mg patient goes to the lowest dose that is left (1 mg).
         Every message and page says the dose changed when mg differs. */
      var same = t.filter(function (d) { return d.mg === fromDose.mg; })[0];
      if (same) return same;
      var up = null;
      t.forEach(function (d) { if (d.mg > fromDose.mg && (!up || d.mg < up.mg)) up = d; });
      return up;
    }
    return null;
  },

  /* fromKey: a FarmaKeio product key. doseStr: its dose, e.g. '1.0 mg'.
     state: two-letter code. opts.b6: true for the B-6 formulation (Premier). */
  convert: function (fromKey, doseStr, state, opts) {
    opts = opts || {};
    var r = this.ruleFor(fromKey);
    if (!r) return { error: 'No conversion rule for ' + fromKey + '.' };
    var fromProd = KORB_GLP1.products[fromKey];
    var fromDose = fromProd.doses.filter(function (d) { return d.dose === doseStr; })[0];
    if (!fromDose) return { error: 'FarmaKeio has no ' + doseStr + ' for this product.' };
    var route = KORB_GLP1.states.routeTo(state);
    if (!route) return { error: 'No GLP-1 route for ' + state + '.' };
    var ph = route.pharmacy;
    /* Arkansas stays on FarmaKeio (2026-10-28): nothing to convert, except
       oral semaglutide, which FarmaKeio no longer makes for anyone. */
    if (ph === fromProd.pharmacy) {
      if (fromProd.retired || fromProd.status === 'retired') {
        /* Arkansas oral (2026-11-02): FarmaKeio makes a 1 mg for Arkansas
           again, as its own product. Same pharmacy, so nothing converts:
           the provider writes a new prescription for it. */
        return { error: fromProd.label + ' is retired. In ' + state + ', write a new prescription ' +
                 'for FarmaKeio Oral Semaglutide (Arkansas) 1 mg under New prescription, or use a brand option.' };
      }
      return { stays: true, error: KORB_GLP1.pharmacies[ph].name + ' is still the GLP-1 pharmacy for ' +
               state + '. Do not convert: continue the FarmaKeio prescription.' };
    }
    var key = (opts.b6 && r.b6 && r.b6[ph]) || r.to[ph];
    if (!key) return { error: 'No ' + ph + ' product to convert ' + fromKey + ' to.' };
    var toProd = KORB_GLP1.products[key];
    var equivDose = this.pickDose(r.rule, fromProd, fromDose, toProd);
    if (!equivDose) return { error: 'No ' + toProd.label + ' dose fits ' + doseStr + '.' };
    /* opts.step: -1, 0 or +1. A provider may move the patient ONE step down
       (side effects) or up (ready to titrate) on the new ladder at the same
       visit (Don, 2026-10-22). The equivalent dose is always reported too, so
       the plan can say what the conversion was and what the provider chose. */
    var step = opts.step === 1 ? 1 : opts.step === -1 ? -1 : 0;
    var ei = toProd.doses.indexOf(equivDose);
    var toDose = toProd.doses[ei + step];
    if (!toDose) return { error: 'There is no dose one step ' + (step > 0 ? 'above ' : 'below ') + equivDose.dose + ' at ' + (KORB_GLP1.pharmacies[ph] || {}).name + '.' };
    var page = this.patientPages[key];
    return {
      rule: r.rule, state: state, pharmacy: ph, route: route,
      b6Requested: !!opts.b6, b6Available: !!(r.b6 && r.b6[ph]),
      fromProduct: fromProd, fromDose: fromDose,
      toProduct: toProd, toDose: toDose, equivDose: equivDose, step: step,
      canStepDown: ei > 0, canStepUp: ei < toProd.doses.length - 1,
      patientLink: page ? this.siteBase + page + '?dose=' + encodeURIComponent(toDose.dose.replace(/\s*mg$/i, '')) +
        '&was=' + encodeURIComponent(fromDose.dose.replace(/\s*mg$/i, '')) : null
    };
  },

  /* Every FarmaKeio dose must convert at both pharmacies, and to B-6 at
     Premier where B-6 exists, and every target product needs a patient page.
     Run by selfCheck. */
  check: function () {
    var self = this, problems = [];
    /* A state routed to each pharmacy: Texas is Premier's home state, and
       California is Belmar's single-source state. */
    var probe = { premier: 'TX', belmar: 'CA' };
    this.rules.forEach(function (r) {
      var fromProd = KORB_GLP1.products[r.from];
      if (!fromProd) { problems.push('conversion: ' + r.from + ' is missing'); return; }
      fromProd.doses.forEach(function (d) {
        ['premier', 'belmar'].forEach(function (ph) {
          [false, true].forEach(function (b6) {
            if (b6 && !(r.b6 && r.b6[ph])) return;
            var c = self.convert(r.from, d.dose, probe[ph], { b6: b6 });
            if (c.error) problems.push('conversion: ' + r.from + ' ' + d.dose + ' to ' + ph + (b6 ? ' B-6' : '') + ': ' + c.error);
            else if (!c.patientLink) problems.push('conversion: no patient page for ' + c.toProduct.key);
            else if (r.rule === 'nearestLower' && c.toDose.mg > d.mg) problems.push('conversion: ' + r.from + ' ' + d.dose + ' moves UP to ' + c.toDose.dose);
          });
        });
      });
    });
    return problems;
  }
};

/* ANY PHARMACY TO ANY PHARMACY (Don, 2026-12-02). FarmaKeio, Premier and
   Belmar in every direction, for the GLP-1 prescription tool. Asked for by
   Ops: Premier lost Virginia and Mississippi, so Premier patients there move
   to Belmar, and a patient who moves state, or a state Premier gets back,
   needs the same conversion the other way.

   The destination is ALWAYS the state's one pharmacy (routeTo). Nothing here
   lets a provider pick a pharmacy the state does not route to: the provider
   says where the patient IS, and the state says where they go.

   FarmaKeio products with a farmakeioConversion rule are handed to it
   unchanged, so every FarmaKeio conversion, its link and the signed patient
   pages render exactly as before. Everything else uses the same rules Don set
   for FarmaKeio on 2026-10-22, by drug:
     semaglutide injection  same step on the new ladder
     tirzepatide injection  nearest lower dose on the new ladder
     oral                   same dose, or no conversion
   Two ends of a ladder have no match, and both are flagged to the provider
   rather than refused, because the patient has to move either way:
     capped  same step does not exist (Premier semaglutide 4.5 or 6 mg has no
             Belmar or FarmaKeio step): the highest dose the new pharmacy makes.
     raised  nothing lower exists (Premier tirzepatide 2 mg): the lowest dose
             the new pharmacy makes, which is above the current dose.
   Oral has no fallback: Belmar makes 1 mg only, so Premier 5 to 20 mg Dots
   cannot move to Belmar by tablet, and oral tirzepatide is Premier only.
   STATUS: built 2026-12-02, rules not yet confirmed by Don. */
KORB_GLP1.pharmacySwitch = {
  requestedBy: 'Don Stevenson',
  requestedOn: '2026-12-02',
  families: [
    { drug: 'semaglutide', oral: false, rule: 'sameStep',
      at: { farmakeio: ['farmakeio_sema'], premier: ['premier_sema', 'premier_sema_b6', 'premier_sema_glycine'], belmar: ['belmar_sema'] },
      to: { farmakeio: 'farmakeio_sema', premier: 'premier_sema', belmar: 'belmar_sema' },
      b6: { premier: 'premier_sema_b6' } },
    { drug: 'tirzepatide', oral: false, rule: 'nearestLower',
      at: { farmakeio: ['farmakeio_tirz'], premier: ['premier_tirz', 'premier_tirz_b6'], belmar: ['belmar_tirz'] },
      to: { farmakeio: 'farmakeio_tirz', premier: 'premier_tirz', belmar: 'belmar_tirz' },
      b6: { premier: 'premier_tirz_b6' } },
    { drug: 'semaglutide', oral: true, rule: 'sameDose',
      at: { farmakeio: ['farmakeio_oral_sema', 'farmakeio_oral_sema_ar'], premier: ['premier_oral_sema'], belmar: ['belmar_oral_sema'] },
      to: { farmakeio: 'farmakeio_oral_sema_ar', premier: 'premier_oral_sema', belmar: 'belmar_oral_sema' } },
    { drug: 'tirzepatide', oral: true, rule: 'sameDose',
      at: { premier: ['premier_oral_tirz'] },
      to: { premier: 'premier_oral_tirz' } }
  ],

  familyOf: function (key) {
    return this.families.filter(function (f) {
      return Object.keys(f.at).some(function (ph) { return f.at[ph].indexOf(key) !== -1; });
    })[0] || null;
  },

  /* What a patient can be on now at one pharmacy, for the tool's list. */
  productsAt: function (pharmacy) {
    var out = [];
    this.families.forEach(function (f) {
      (f.at[pharmacy] || []).forEach(function (k) { if (KORB_GLP1.products[k]) out.push(KORB_GLP1.products[k]); });
    });
    return out;
  },

  shortName: function (pharmacy) {
    return ((KORB_GLP1.pharmacies[pharmacy] || {}).name || pharmacy).replace(/\s+Pharmacy$/, '');
  },

  pick: function (rule, fromProd, fromDose, toProd) {
    var t = toProd.doses;
    if (rule === 'sameStep') {
      var i = fromProd.doses.indexOf(fromDose);
      if (i < 0) return null;
      return i < t.length ? { dose: t[i] } : { dose: t[t.length - 1], fit: 'capped' };
    }
    if (rule === 'nearestLower') {
      var best = null;
      t.forEach(function (d) { if (d.mg <= fromDose.mg && (!best || d.mg > best.mg)) best = d; });
      return best ? { dose: best } : { dose: t[0], fit: 'raised' };
    }
    if (rule === 'sameDose') {
      var same = t.filter(function (d) { return d.mg === fromDose.mg; })[0];
      return same ? { dose: same } : null;
    }
    return null;
  },

  /* fromKey: the product the patient is on now, at any pharmacy. doseStr: its
     dose. state: two-letter code. opts.b6, opts.step as in farmakeioConversion.
     Same result shape as farmakeioConversion.convert, plus fromPharmacy and
     fit ('capped', 'raised' or undefined). notMade: true when the new pharmacy
     does not make this form or dose at all. */
  convert: function (fromKey, doseStr, state, opts) {
    opts = opts || {};
    var FK = KORB_GLP1.farmakeioConversion;
    var fromProd = KORB_GLP1.products[fromKey];
    if (!fromProd) return { error: 'Unknown medication ' + fromKey + '.' };
    if (fromProd.pharmacy === 'farmakeio' && FK && FK.ruleFor(fromKey)) {
      var c0 = FK.convert(fromKey, doseStr, state, opts);
      c0.fromPharmacy = 'farmakeio';
      return c0;
    }
    var fam = this.familyOf(fromKey);
    if (!fam) return { error: 'No conversion rule for ' + fromProd.label + '.' };
    var fromDose = fromProd.doses.filter(function (d) { return d.dose === doseStr; })[0];
    if (!fromDose) return { error: fromProd.label + ' has no ' + doseStr + '.' };
    var route = KORB_GLP1.states.routeTo(state);
    if (!route) return { error: 'No GLP-1 route for ' + state + '.' };
    var ph = route.pharmacy, from = fromProd.pharmacy;
    var phNm = (KORB_GLP1.pharmacies[ph] || {}).name || ph;
    if (ph === from) {
      return { stays: true, fromPharmacy: from, error: phNm + ' is already the GLP-1 pharmacy for ' + state + '. Nothing to convert: use New prescription or dose change.' };
    }
    var key = (opts.b6 && fam.b6 && fam.b6[ph]) || fam.to[ph];
    if (!key) return { notMade: true, fromPharmacy: from, error: phNm + ' does not make ' + (fam.oral ? 'oral ' : '') + fam.drug + '. Choose another medication under New prescription or dose change, or a brand option.' };
    var toProd = KORB_GLP1.products[key];
    var got = this.pick(fam.rule, fromProd, fromDose, toProd);
    if (!got) return { notMade: true, fromPharmacy: from, error: phNm + ' does not make ' + fam.drug + ' tablets at ' + doseStr + ' (it makes ' +
      toProd.doses.map(function (d) { return d.dose; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).join(', ') +
      '). Choose another medication under New prescription or dose change, or a brand option.' };
    var equivDose = got.dose;
    var step = opts.step === 1 ? 1 : opts.step === -1 ? -1 : 0;
    var ei = toProd.doses.indexOf(equivDose);
    var toDose = toProd.doses[ei + step];
    if (!toDose) return { error: 'There is no dose one step ' + (step > 0 ? 'above ' : 'below ') + equivDose.dose + ' at ' + phNm + '.' };
    var page = FK.patientPages[key];
    var n = function (s) { return String(s).replace(/\s*\(.*\)\s*$/, '').replace(/\s*mg$/i, ''); };
    return {
      rule: fam.rule, fit: got.fit, state: state, pharmacy: ph, route: route, fromPharmacy: from,
      b6Requested: !!opts.b6, b6Available: !!(fam.b6 && fam.b6[ph]),
      fromProduct: fromProd, fromDose: fromDose,
      toProduct: toProd, toDose: toDose, equivDose: equivDose, step: step,
      canStepDown: ei > 0, canStepUp: ei < toProd.doses.length - 1,
      /* &from= tells the patient page which product the patient is leaving,
         so it names that pharmacy instead of FarmaKeio. A product key, nothing
         about the patient. */
      patientLink: page ? FK.siteBase + page + '?dose=' + encodeURIComponent(n(toDose.dose)) +
        '&was=' + encodeURIComponent(n(fromDose.dose)) + '&from=' + encodeURIComponent(fromKey) : null
    };
  },

  /* Every dose of every product at every pharmacy, to each of the other two.
     A conversion must land on a product with a patient page; nearest lower
     never moves up unless flagged raised; same step never moves down unless
     flagged capped; the only refusals allowed are notMade (oral). */
  check: function () {
    var self = this, problems = [];
    var probe = { premier: 'TX', belmar: 'CA', farmakeio: 'AR' };
    this.families.forEach(function (f) {
      Object.keys(f.at).forEach(function (from) {
        f.at[from].forEach(function (k) {
          var p = KORB_GLP1.products[k];
          if (!p) { problems.push('switch: ' + k + ' is missing'); return; }
          p.doses.forEach(function (d) {
            Object.keys(probe).forEach(function (ph) {
              [false, true].forEach(function (b6) {
                if (b6 && !(f.b6 && f.b6[ph])) return;
                var c = self.convert(k, d.dose, probe[ph], { b6: b6 });
                if (ph === from) { if (!c.stays && !(c.error && p.retired)) problems.push('switch: ' + k + ' ' + d.dose + ' to its own pharmacy did not stay'); return; }
                if (c.stays) { problems.push('switch: ' + k + ' ' + d.dose + ' to ' + ph + ' stayed'); return; }
                if (c.error) { if (!c.notMade) problems.push('switch: ' + k + ' ' + d.dose + ' to ' + ph + ': ' + c.error); return; }
                if (!c.patientLink) problems.push('switch: no patient page for ' + c.toProduct.key);
                if (c.toProduct.pharmacy !== ph) problems.push('switch: ' + k + ' to ' + ph + ' landed at ' + c.toProduct.pharmacy);
                if (c.rule === 'nearestLower' && c.toDose.mg > d.mg && c.fit !== 'raised') problems.push('switch: ' + k + ' ' + d.dose + ' moves UP to ' + c.toDose.dose);
                if (c.rule === 'sameStep' && c.toDose.mg < d.mg * 0.8 && c.fit !== 'capped') problems.push('switch: ' + k + ' ' + d.dose + ' drops to ' + c.toDose.dose + ' unflagged');
              });
            });
          });
        });
      });
    });
    return problems;
  }
};

/* PATIENT MEDICATION PAGE WORDING: why the pharmacy changed, what to expect,
   what the added vitamin is for, and the 12-week start window. Read by
   korb-med-page.js. Drafted 2026-10-25 and approved as drafted by Don the
   same day; the eight pages were re-signed with it.

   The why is written from the GLP-1 Pharmacy Selection Policy (POL-PHARM-GLP1)
   and is the "approved wording when patients ask why their pharmacy changed"
   that policy names. Ops can use the same three paragraphs. It names no fault
   in FarmaKeio: a public page says what KORB chose, not what it left.

   Side effects are NOT written here. The page reads the `common` list from the
   signed Semaglutide and Tirzepatide handouts in korb-patient-ed-data.js, so a
   patient sees the same words on both pages. */
KORB_GLP1.medPage = {
  status: 'approved',
  approvedBy: 'Don Stevenson, PA-C',
  approvedOn: '2026-10-25',

  /* Shown only with ?was=, i.e. to a patient moving from FarmaKeio. */
  switchWhy: [
    'KORB now uses one pharmacy for each state, so every prescription in your state is filled the same way. Your state’s pharmacy is {pharmacy}.',
    'We chose our pharmacies for quality and reliability: they hold LegitScript certification, an independent check of a pharmacy’s licensing and practices; they ship on time; and our providers can reach their pharmacists directly when a question comes up.',
    'Your treatment plan has not changed. If you would rather use a brand-name medication instead of a compounded one, ask your provider at your next visit.'
  ],

  /* Shown only with ?was=. `injection` for vials, `oral` for tablets. */
  switchExpect: {
    injection: [
      'Your new vial will look different from your {oldPharmacy} vial, and the label will be from {pharmacy}.',
      'Most patients notice no difference in how the medication works. Because it is made differently, some notice mild nausea again for the first week or two. Smaller, lower-fat meals usually help.',
      'If your dose was set a little lower to match the new strength, you may notice your appetite come back slightly. Tell your provider at your next visit rather than changing your dose yourself.'
    ],
    oral: [
      'Your new tablets and label will be from {pharmacy}, and they may look different from your {oldPharmacy} tablets.',
      'Most patients notice no difference in how the medication works. Some notice mild nausea again for the first week or two.'
    ],
    /* Shown when the vitamin changes, which is every FarmaKeio injectable
       patient moving to B-12 or L-carnitine: all FarmaKeio GLP-1 was B-6. */
    vitaminChanged: 'Your {oldPharmacy} medication had {oldAdditive} added. Your new medication has {additive} instead. See What is in your vial below.'
  },

  /* STRENGTH, NOT UNITS (Don, 2026-11-09). Patients moving from FarmaKeio read
     fewer units as less medicine, when the new vial is simply stronger. Shown
     only with ?was=, under the before-and-now table and the two syringes: one
     strength line, one dose line, then the rule in bold. {oldStrength} and
     {newStrength} read "2.5 mg per mL"; {oldDose}, {newDose}, {pharmacy}. */
  strength: {
    stronger: 'Your new medication is stronger: {newStrength}, instead of {oldStrength} before. A stronger medication needs less liquid for the same amount of medicine, so you draw fewer units.',
    weaker: 'Your new medication is not as strong: {newStrength}, instead of {oldStrength} before. A weaker medication needs more liquid for the same amount of medicine, so you draw more units.',
    sameStrength: 'Your new medication is the same strength as before: {newStrength}.',
    doseUp: 'You are not getting less medicine. Your dose is {newDose}, slightly more than your {oldDose} before.',
    doseSame: 'You are not getting less medicine. Your dose is {newDose}, the same as before.',
    doseDown: 'Your dose is {newDose}, a little lower than your {oldDose} before, because that is the closest dose {pharmacy} makes. Your provider chose it on purpose.',
    rule: 'The mg is your dose. The units are only how much liquid holds it.'
  },

  /* B-12 COLOUR. Don, 2026-10-25: every vial is amber glass, and a medication
     with B-12 in it is red or pink. FarmaKeio was B-6 and colourless, so a
     converted patient will see a colour they have never seen, next to a storage
     note that says do not use a discolored solution. Shown on every page whose
     product has B-12; the switch line only on a ?was= link. */
  b12Colour: {
    /* The liquid in the syringe drawing (korb-syringe.js, drawn at 22%
       opacity) on every B-12 product, on the medication pages and the Dose
       Guide. Everything else stays KORB teal. Don, 2026-11-21: a converting
       patient should SEE that the new medication looks different. Colour is
       never the only signal: the vial sentence below sits beside it. */
    syringe: '#D6336C',
    plain: '#00B2C3',
    vial: 'Your vial is amber (brown) glass. The medication inside is red or pink because of the vitamin B-12. That color is normal.',
    switchLine: 'Your new medication will be red or pink. That is the vitamin B-12 and is expected.',
    /* Replaces the shared "cloudy or discolored" storage note on B-12 pages. */
    storage: 'Do not use if the solution is cloudy, contains particles, or is a different color from your last vial of the same medication. Red or pink is the normal color of medication with vitamin B-12.'
  },

  /* Shown on every page, after "What is in your vial". Keyed by the name
     korb-med-page.js derives from product.additive. */
  additives: {
    'vitamin B-12': 'Vitamin B-12 is a vitamin your body needs to make energy, red blood cells and healthy nerves. A small amount is added to your medication. It is the usual choice at KORB.',
    'vitamin B-6': 'Vitamin B-6 is a vitamin your body uses to turn food into energy. A small amount is added to your medication.',
    'L-carnitine': 'L-carnitine is a nutrient your body makes and also gets from food. It helps your cells use fat for energy. A small amount is added to your medication. It is not a weight loss medication on its own.',
    'glycine': 'Glycine is an amino acid, one of the building blocks your body uses to make protein. A small amount is added to your medication alongside the vitamin B-12. Only Premier Pharmacy makes this formulation.'
  },

  /* Where one pharmacy's reason for an additive differs. FarmaKeio adds B-6 to
     everything it makes, so its page says so (Arkansas, 2026-10-28). */
  additivesByPharmacy: {
    farmakeio: {
      'vitamin B-6': 'Vitamin B-6 is a vitamin your body uses to turn food into energy. A small amount is added to your medication. It is the vitamin FarmaKeio Pharmacy adds to its GLP-1 medications.'
    }
  },

  /* Premier injectables only: the products with a 12-week programme. The link
     carries the dose and not the supply length, so every Premier page shows it
     with "If you received a 12-week supply". See acceptedLimitations
     PREMIER-12WK-BUD-WINDOW for the arithmetic behind five days. */
  twelveWeek: {
    appliesTo: ['premier_sema', 'premier_sema_b6', 'premier_tirz', 'premier_tirz_b6'],
    heading: 'If you received a 12-week supply',
    p: [
      'Start your first dose within 5 days of your package arriving.',
      'Your vials have a use-by date set on the day they were made, and a 12-week supply only just fits inside it. Starting late means your last doses would be past that date.',
      'If you cannot start within 5 days, contact KORB before you start.'
    ]
  },

  /* What to expect, for every patient. Side effects come from the handout. */
  expectHeading: 'What to expect',
  expectLead: 'Common side effects, most often in the first weeks and after a dose increase:',
  /* Followed by the handout's monitorAndTell symptoms, names only. */
  urgentLead: 'Go to urgent care or the ER the same day, then let KORB know, if you have:',
  handout: { semaglutide: 'semaglutide', tirzepatide: 'tirzepatide' },
  handoutLink: 'Read the full {drug} guide'
};

if (typeof module !== 'undefined' && module.exports) { module.exports = KORB_GLP1; }

/* Auto-wire when korb-pharmacies.js is already on the page. Kept at the very
   end so the object is complete first. A page that loads them the other way
   round still works: the first routing call throws with instructions. */
if (typeof KORB_PHARMACIES !== 'undefined') { KORB_GLP1.hydrate(KORB_PHARMACIES); }

/* Same for prices. korb-charges.js is OPTIONAL at load and required only
   when a price is actually read, which is what lets the 25 patient pages go
   on loading this file for clinical prose without carrying Finance's charge
   codes. A provider page that forgets the tag does not render a blank price -
   requireCharges() throws and names the tag it is missing. */
if (typeof KORB_CHARGES !== 'undefined') { KORB_GLP1.hydrateCharges(KORB_CHARGES); }

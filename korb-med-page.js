/*
   KORB HEALTH — "MY GLP-1 MEDICATION" PATIENT PAGE

   One renderer for every per-product patient page. Each page is a small shell
   that names its product:

     <script src="../korb-med-page.js" data-product="premier_sema"></script>

   and the page reads ?dose= (and, for a patient switching from FarmaKeio,
   ?was=) from its own link. A provider sends that link through the patient
   portal, the patient pastes it into a browser, and the page opens at their
   dose with nothing to choose. Built 2026-10-22 for the FarmaKeio conversion
   (Don), to stay useful for any Premier or Belmar patient afterwards.

   EVERY FACT IS READ, NONE IS TYPED HERE. The dose, units, concentration,
   additive and pharmacy come from korb-glp1-data.js; the syringe drawing from
   korb-syringe.js; storage and contact details from korb-patient-ed-data.js.
   The link carries a dose and nothing about the patient: the public pages
   carry nothing patient-specific (CLAUDE.md).

   Load order: korb-pharmacies.js, korb-glp1-data.js, korb-syringe.js,
   korb-quest.js, korb-patient-ed-data.js, then this file.
*/
(function () {
  var me = document.currentScript;
  var KEY = me && me.getAttribute('data-product');
  var host = document.getElementById('page');

  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function fail(msg) {
    host.innerHTML = '<div class="kmp-box red"><strong>This page could not load.</strong> ' + esc(msg) +
      ' Please contact KORB at (888) 959-7299 before your next dose.</div>';
  }
  if (!host) return;
  if (typeof KORB_GLP1 === 'undefined' || typeof KORB_SYRINGE === 'undefined' ||
      typeof KORB_PATIENT_ED === 'undefined') {
    return fail('A file it needs did not load.');
  }
  var G = KORB_GLP1, P = G.products[KEY];
  if (!P) return fail('Unknown medication "' + KEY + '".');

  var oral = !(P.doses[0] && P.doses[0].units !== undefined);
  var pharmacy = (G.pharmacies[P.pharmacy] || {}).name || P.pharmacy;
  var drug = P.drug.charAt(0).toUpperCase() + P.drug.slice(1);
  /* Every additive, in label order. Glycine rides with B-12 on the one Premier
     product that has it, so this is a list, not a single name. */
  var adds = [];
  if (/B-?6|pyridox/i.test(P.additive || '')) adds.push('vitamin B-6');
  if (/B-?12|cobalamin/i.test(P.additive || '')) adds.push('vitamin B-12');
  if (/carn/i.test(P.additive || '')) adds.push('L-carnitine');
  if (/glycine/i.test(P.additive || '')) adds.push('glycine');
  var addName = adds.join(' and ');
  var hasB12 = adds.indexOf('vitamin B-12') !== -1;
  /* Syringe liquid: red-pink on a B-12 product, teal otherwise (Don,
     2026-11-21). Read from medPage.b12Colour; the FarmaKeio Before syringe on
     a conversion is always plain, because FarmaKeio GLP-1 was all B-6. */
  var BC = (G.medPage || {}).b12Colour || {};
  var plainHex = BC.plain || '#00B2C3';
  var fillHex = hasB12 && BC.syringe ? BC.syringe : plainHex;
  var num = function (d) { return String(d.dose).replace(/\s*\(.*\)\s*$/, '').replace(/\s*mg\s*$/i, ''); };
  /* Strength per mL from the formulation the pharmacy labels, not dose divided
     by units: units are rounded to whole marks, so the division gave 18.2 mg/mL
     for an 18 mg/mL vial (Premier tirzepatide 2 mg) and 19.2 for FarmaKeio's
     2.5 mg. Fixed 2026-10-28. Falls back to the division only if the
     formulation carries no number. Shared by the dose box and, from
     2026-11-09, the FarmaKeio comparison. */
  var strengthOf = function (d) {
    var fm = String(d.drugFormulation || '').match(/([\d.]+)\s*mg/i);
    return fm ? +fm[1] : Math.round(d.mg * 100 / d.units * 10) / 10;
  };
  /* The 5 mg Dot comes as a 30-day and a 90-day supply (2026-10-28). The
     patient chooses a dose, not a supply, so each strength is listed once. */
  var uniq = function (list) { var seen = {}; return list.filter(function (d) { var k = num(d); if (seen[k]) return false; seen[k] = 1; return true; }); };

  /* window.__KORB_MED_SEARCH is set only by artifact-signoff.js, which renders
     every dose of a page in one browser tab to fingerprint it. A patient's
     link is always read from location.search. */
  var qs = {};
  (window.__KORB_MED_SEARCH || location.search).replace(/^\?/, '').split('&').forEach(function (kv) {
    var i = kv.indexOf('='); if (i > 0) qs[decodeURIComponent(kv.slice(0, i))] = decodeURIComponent(kv.slice(i + 1));
  });
  var dose = P.doses.filter(function (d) { return num(d) === qs.dose; })[0] || null;

  /* The FarmaKeio product this one replaces, for the "what changed" box. */
  var conv = G.farmakeioConversion, fromProd = null, was = null;
  /* &from= names the product the patient is leaving, at any pharmacy (Don,
     2026-12-02: Premier to Belmar and every other direction). Accepted only
     for the same drug and form. Without it the link is a FarmaKeio one, read
     exactly as before. */
  var fq = qs.from && G.products[qs.from];
  if (fq && qs.was && fq.drug === P.drug && fq.pharmacy !== P.pharmacy &&
      !(fq.doses[0] && fq.doses[0].units !== undefined) === oral) {
    fromProd = fq;
    was = fromProd.doses.filter(function (d) { return num(d) === qs.was; })[0] || null;
  } else if (conv && qs.was) {
    conv.rules.forEach(function (r) {
      var hit = Object.keys(r.to).some(function (k) { return r.to[k] === KEY; }) ||
                Object.keys(r.b6 || {}).some(function (k) { return r.b6[k] === KEY; });
      if (hit) fromProd = G.products[r.from];
    });
    if (fromProd) was = fromProd.doses.filter(function (d) { return num(d) === qs.was; })[0] || null;
  }
  /* The pharmacy and additive being left, as the switch wording names them. */
  var oldName = fromProd ? ((G.pharmacies[fromProd.pharmacy] || {}).name || fromProd.pharmacy).replace(/\s+Pharmacy$/, '') : 'FarmaKeio';
  var oldAdds = [];
  if (fromProd) {
    if (/B-?6|pyridox/i.test(fromProd.additive || '')) oldAdds.push('vitamin B-6');
    if (/B-?12|cobalamin/i.test(fromProd.additive || '')) oldAdds.push('vitamin B-12');
    if (/carn/i.test(fromProd.additive || '')) oldAdds.push('L-carnitine');
    if (/glycine/i.test(fromProd.additive || '')) oldAdds.push('glycine');
  }
  var oldAddName = oldAdds.join(' and ') || 'vitamin B-6';
  var oldHadB12 = oldAdds.indexOf('vitamin B-12') !== -1;
  var beforeHex = oldHadB12 && BC.syringe ? BC.syringe : plainHex;

  document.title = 'Your ' + drug + (oral ? ' (oral)' : '') + ' from ' + pharmacy + ' | KORB Health';
  var h = '';
  h += '<div class="kmp-title"><h1>Your ' + esc(drug) + (oral ? ' tablets' : '') + '</h1>' +
       '<p>from ' + esc(pharmacy) + (addName ? ', with ' + esc(addName) : '') + '</p></div>';

  if (!dose) {
    h += '<div class="kmp-box teal"><strong>Choose your dose</strong> from your prescription label.' +
         '<select id="kmpDose" class="kmp-select"><option value="">Select your ' + (oral ? 'daily' : 'weekly') + ' dose...</option>' +
         uniq(P.doses).map(function (d) { return '<option value="' + esc(num(d)) + '">' + esc(d.dose) + (oral ? ' daily' : ' once a week') + '</option>'; }).join('') +
         '</select></div>';
    host.innerHTML = h;
    document.getElementById('kmpDose').addEventListener('change', function (e) {
      if (!e.target.value) return;
      var q = '?dose=' + encodeURIComponent(e.target.value) + (qs.was ? '&was=' + encodeURIComponent(qs.was) : '') +
              (qs.was && qs.from ? '&from=' + encodeURIComponent(qs.from) : '');
      location.search = q;
    });
    return;
  }

  /* 1. THE DOSE. The one thing a patient must get right, so it comes first. */
  if (oral) {
    var sig = String((dose.rx || {}).ptInstructions || '').toLowerCase()
      .replace(/(^|\.\s+)([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); })
      .replace(/\b1\/2\b/g, 'half a').replace(/\bmin\b/g, 'minutes');
    h += '<div class="kmp-dose"><div class="kmp-lbl">Your daily dose</div><div class="kmp-big">' + esc(dose.dose) + '</div>' +
         '<p class="kmp-how">' + esc(sig) + '</p></div>';
  } else {
    /* Strength per mL from the formulation the pharmacy labels, not dose divided
       by units: units are rounded to whole marks, so the division gave 18.2 mg/mL
       for an 18 mg/mL vial (Premier tirzepatide 2 mg) and 19.2 for FarmaKeio's
       2.5 mg. Fixed 2026-10-28. Falls back to the division only if the
       formulation carries no number. */
    var mgPerMl = strengthOf(dose);
    h += '<div class="kmp-dose"><div class="kmp-row">' +
         '<div><div class="kmp-lbl">Your weekly dose</div><div class="kmp-big">' + esc(dose.dose) + '</div></div>' +
         '<div><div class="kmp-lbl">Draw to</div><div class="kmp-big teal">' + esc(dose.units) + ' units</div></div></div>' +
         KORB_SYRINGE.svg(dose.units, fillHex) +
         (dose.units > 100 ? '<p class="kmp-how"><strong>This dose takes two syringes.</strong> Fill the first one completely (100 units), then fill the second to ' + esc(dose.units - 100) + ' units.</p>'
                           : '<p class="kmp-how">Draw to the <strong>' + esc(dose.units) + '</strong> line on a standard 100-unit insulin syringe, once a week.</p>') +
         '</div>';
    if (conv && conv.isHighDose && conv.isHighDose(KEY, dose)) {
      h += '<div class="kmp-box amber"><strong>This is a higher dose.</strong> ' + esc(conv.highDose.patient) + '</div>';
    }
    /* Glycine is 1 mL vials only: 4.5 and 6 mg use two vials every dose (Don, 2026-11-19). */
    var glyNote = conv && conv.glycineVialNote ? conv.glycineVialNote(KEY, dose, 'page') : '';
    if (glyNote) {
      h += '<div class="kmp-box amber"><strong>Two vials every dose.</strong> ' + esc(glyNote) + '</div>';
    }
    h += '<div class="kmp-box teal"><strong>Units are not milligrams.</strong> Units are the marks on your syringe. Always draw to the units number on this page and on your label, never to the mg number.</div>';
  }

  /* 2. WHAT CHANGED, only for a patient switching from FarmaKeio. */
  if (was) {
    if (oral) {
      /* Same mg is not the same tablet: Belmar's 0.5 mg is HALF of a 1 mg
         tablet, where FarmaKeio's was one whole tablet. Say so when the
         directions differ, because that is the mistake a patient would make. */
      var oldSig = String((was.rx || {}).ptInstructions || '').toUpperCase();
      var newSig = String((dose.rx || {}).ptInstructions || '').toUpperCase();
      h += '<div class="kmp-box amber"><strong>Switching from ' + esc(oldName) + '.</strong> Finish your ' + esc(oldName) + ' supply first, then start your new tablets. ' +
           (was.mg === dose.mg ? 'Your dose stays ' + esc(dose.dose) + ' a day. '
                               : 'Your new dose is ' + esc(dose.dose) + ' a day. The ' + esc(was.dose) + ' is no longer made, so this is the lowest dose available. ') +
           (oldSig && newSig && oldSig !== newSig
             ? '<p><strong>How you take it has changed.</strong> Follow the directions above and on your new label, not your old ' + esc(oldName) + ' directions.</p>'
             : 'Your new tablets may look different, so follow the directions on your new label.') + '</div>';
    } else {
      /* STRENGTH, NOT JUST UNITS (Don, 2026-11-09). Patients read fewer units
         as less medicine. The comparison shows the strength of each vial, a
         syringe for each, and one sentence for this patient's case, worded in
         KORB_GLP1.medPage.strength. */
      var same = was.units === dose.units;
      var sOld = strengthOf(was), sNew = strengthOf(dose), SW = (G.medPage || {}).strength || null;
      var perMl = function (s) { return s + ' mg per mL'; };
      var sfill = function (t) {
        return String(t).replace(/\{oldStrength\}/g, perMl(sOld)).replace(/\{newStrength\}/g, perMl(sNew))
          .replace(/\{oldDose\}/g, was.dose).replace(/\{newDose\}/g, dose.dose).replace(/\{pharmacy\}/g, pharmacy);
      };
      var syr = function (who, d, colour) {
        return '<div style="border:1px solid #DCD9C4;border-radius:10px;padding:8px 10px;background:#fff">' +
               '<div class="kmp-lbl">' + esc(who) + '</div>' +
               '<div style="font-weight:800;margin:2px 0 4px">' + esc(d.units) + ' units = ' + esc(d.dose) + '</div>' +
               KORB_SYRINGE.svg(d.units, colour) + '</div>';
      };
      var why = SW ? [
        sfill(sNew > sOld ? SW.stronger : sNew < sOld ? SW.weaker : SW.sameStrength),
        sfill(dose.mg > was.mg ? SW.doseUp : dose.mg < was.mg ? SW.doseDown : SW.doseSame),
        sfill(SW.rule)
      ] : [];
      h += '<div class="kmp-box amber"><strong>Switching from ' + esc(oldName) + '? Read this first.</strong>' +
           '<table class="kmp-cmp"><tr><th></th><th>Strength</th><th>Dose</th><th>Draw to</th></tr>' +
           '<tr><td>Before, ' + esc(oldName) + '</td><td>' + esc(perMl(sOld)) + '</td><td>' + esc(was.dose) + '</td><td>' + esc(was.units) + ' units</td></tr>' +
           '<tr class="now"><td>Now, ' + esc(pharmacy) + '</td><td>' + esc(perMl(sNew)) + '</td><td>' + esc(dose.dose) + '</td><td>' + esc(dose.units) + ' units</td></tr></table>' +
           '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin:10px 0">' +
             /* Never grey (Don, 2026-11-09): grey fill at the drawing's light
                opacity read as an empty syringe. Since 2026-11-21 (Don) the new
                side is red-pink when it carries B-12, so the patient sees the
                change; FarmaKeio was B-6 and stays teal. Labels say which is which. */
             syr('Before, ' + oldName, was, beforeHex) + syr('Now, ' + pharmacy, dose, fillHex) + '</div>' +
           why.map(function (t, i) { return '<p>' + (i === why.length - 1 ? '<strong>' + esc(t) + '</strong>' : esc(t)) + '</p>'; }).join('') +
           (same ? '' : '<p><strong>Your number of units has changed.</strong> Draw to ' + esc(dose.units) + ' units, not your old ' + esc(was.units) + '.</p>') +
           '<p><strong>Finish your ' + esc(oldName) + ' supply first</strong>, using your ' + esc(oldName) + ' instructions. Then start your new ' + esc(pharmacy) + ' medication at the units on this page. Do not use these instructions with a ' + esc(oldName) + ' vial.</p></div>';
    }
  }

  /* 2b. WHY, and what to expect from the switch. Wording in KORB_GLP1.medPage. */
  var M = G.medPage || null;
  var fill = function (s) {
    return String(s).replace(/\{pharmacy\}/g, pharmacy).replace(/\{additive\}/g, addName).replace(/\{drug\}/g, P.drug)
      .replace(/\{oldPharmacy\}/g, oldName).replace(/\{oldAdditive\}/g, oldAddName);
  };
  if (was && M) {
    h += '<h2>Why your pharmacy changed</h2>' + M.switchWhy.map(function (p) { return '<p>' + esc(fill(p)) + '</p>'; }).join('');
    var sx = (oral ? M.switchExpect.oral : M.switchExpect.injection).filter(function (p, i) {
      /* The "dose set a little lower" line only when it was. */
      return oral || i !== M.switchExpect.injection.length - 1 || dose.mg < was.mg;
    });
    if (!oral && fromProd && fromProd.additive !== P.additive && addName) {
      if (hasB12 && !oldHadB12 && M.b12Colour) sx.unshift(M.b12Colour.switchLine);
      sx.unshift(M.switchExpect.vitaminChanged);
    }
    h += '<h2>What to expect from the switch</h2><ul>' + sx.map(function (p) { return '<li>' + esc(fill(p)) + '</li>'; }).join('') + '</ul>';
  }

  /* 2c. CHECK YOUR VIALS (Don, 2026-11-25). Patients miss a vial stacked in a
     corner of the box and think it never came. Shown only when the supply has
     more than one vial. Counts come from the dose record's vials4 / vials8 /
     vials12, the same strings the provider reference shows; the link's &wk=
     says which program, and without it every length is listed. */
  if (!oral) {
    var parseV = function (str) {
      return String(str || '').split('&').map(function (seg) {
        seg = seg.trim();
        var size = (seg.match(/^([\d.]+)\s*m[lL]/) || [])[1];
        var cm = seg.match(/x\s*(\d+)/i);
        return size ? { size: size, count: cm ? parseInt(cm[1], 10) : 1 } : null;
      }).filter(Boolean);
    };
    /* Digits, not words, and every size spelled out (Don, 2026-11-25): a
       patient counting vials against the page needs "4 vials: 2 of 1 mL and
       2 of 2 mL", for every program length and for glycine's 1 mL packs. */
    var vialLine = function (str) {
      var segs = parseV(str), total = 0;
      segs.forEach(function (x) { total += x.count; });
      return { total: total, sizes: segs.map(function (x) {
        return x.count + ' vial' + (x.count === 1 ? '' : 's') + ' of ' + x.size + ' mL';
      }) };
    };
    var lengths = [4, 8, 12].filter(function (w) { return dose['vials' + w]; });
    var wk = parseInt(qs.wk, 10);
    var vrows = (lengths.indexOf(wk) >= 0 ? [wk] : lengths).map(function (w) {
      var v = vialLine(dose['vials' + w]); v.w = w; return v;
    }).filter(function (v) { return v.total > 0; });
    if (vrows.some(function (v) { return v.total > 1; })) {
      var tail = '<p>Vials are small and often sit stacked in a bottom corner of the box, so look carefully before you throw any packing away. ' +
                 '<strong>If you cannot find every vial, contact KORB right away at (888) 959-7299.</strong></p>';
      if (vrows.length === 1) {
        var v1 = vrows[0];
        h += '<div class="kmp-box amber"><strong>Your box should have ' + esc(v1.total) + ' vial' + (v1.total === 1 ? '' : 's') + '.</strong> ' +
             'Your ' + esc(v1.w) + '-week supply of ' + esc(dose.dose) + ' comes as:' +
             '<ul>' + v1.sizes.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' + tail + '</div>';
      } else {
        h += '<div class="kmp-box amber"><strong>Check that you have all your vials.</strong> ' +
             'How many come in your box depends on your program length:' +
             '<table class="kmp-cmp"><tr><th>Program</th><th>Vials in the box</th></tr>' +
             vrows.map(function (v) {
               return '<tr><td>' + esc(v.w) + ' weeks</td><td><strong>' + esc(v.total) + ' vial' + (v.total === 1 ? '' : 's') + '</strong>: ' +
                      esc(v.sizes.join(' and ')) + '</td></tr>';
             }).join('') +
             '</table>' + tail + '</div>';
      }
    }
  }

  /* 3. WHAT IS IN IT, and what the label shows. */
  if (oral) {
    h += '<h2>What is in it</h2><p>' + esc(drug) + ', taken by mouth and dissolved under your tongue. ' +
         'Your label from ' + esc(pharmacy) + ' shows your name, the medication and strength, and how to take it.</p>';
  } else {
    h += '<h2>What is in your vial</h2><p>Each mL holds ' + esc(drug.toLowerCase()) + ' ' + esc(mgPerMl) + ' mg' +
         (addName ? ', with ' + esc(addName) + ' added' : '') + '. ' +
         'It is given once a week as an injection just under the skin.</p>' +
         (M ? adds.map(function (a) { var t = ((M.additivesByPharmacy || {})[P.pharmacy] || {})[a] || M.additives[a]; return t ? '<p>' + esc(t) + '</p>' : ''; }).join('') : '') +
         (M && hasB12 && M.b12Colour ? '<p>' + esc(M.b12Colour.vial) + '</p>' : '') +
         '<h2>Your label</h2><p>Your label from ' + esc(pharmacy) + ' shows your name, the medication and its strength, your dose, and the date it was made. ' +
         '<strong>If your label says something different from this page, follow your label and contact KORB.</strong></p>';
  }

  /* 3b. 12-WEEK START WINDOW, Premier injectables only. */
  if (M && M.twelveWeek.appliesTo.indexOf(KEY) !== -1) {
    h += '<div class="kmp-box amber"><strong>' + esc(M.twelveWeek.heading) + '</strong>' +
         M.twelveWeek.p.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div>';
  }

  /* 3c. WHAT TO EXPECT. Side effects read from the signed handout for this
     drug, so the two pages cannot disagree. Tablets skip the injection row. */
  var HO = M && (KORB_PATIENT_ED.docs || {})[M.handout[P.drug.toLowerCase()]];
  if (HO && HO.common) {
    var rows = HO.common.filter(function (c) { return !(oral && /injection/i.test(c[0])); });
    /* The handout points at its own sections ("see How much to drink"), which
       this page does not have; the link to the full guide follows instead. */
    var own = function (s) { return String(s).replace(/\s*\(see [^)]*\)/g, ''); };
    h += '<h2>' + esc(M.expectHeading) + '</h2><p>' + esc(M.expectLead) + '</p><ul>' +
         rows.map(function (c) { return '<li><strong>' + esc(c[0]) + '.</strong> ' + esc(own(c[1])) + '</li>'; }).join('') + '</ul>' +
         (HO.monitorAndTell ? '<div class="kmp-box red"><strong>' + esc(M.urgentLead) + '</strong><ul>' +
           HO.monitorAndTell.map(function (c) { return '<li>' + esc(c[0]) + '</li>'; }).join('') + '</ul></div>' : '') +
         '<p><a class="kmp-btn" href="' + esc(HO.file) + '.html">' + esc(fill(M.handoutLink)) + '</a></p>';
  }

  /* 4. STORAGE, from the shared patient wording. Injectables only. */
  var S = (KORB_PATIENT_ED.shared || {}).storage;
  if (!oral && S) {
    h += '<h2>Storing your medication</h2><div class="kmp-cards">' + S.cards.map(function (c) {
      return '<div><strong>' + esc(c[0]) + '</strong><span>' + esc(c[1]) + '</span></div>'; }).join('') + '</div>' +
      '<ul>' + S.notes.map(function (n) {
        /* The shared note says do not use a discolored solution. On a B-12
           product red or pink IS the colour, so that note is replaced. */
        return '<li>' + esc(hasB12 && M && M.b12Colour && /discolou?red/i.test(n) ? M.b12Colour.storage : n) + '</li>';
      }).join('') + '</ul>';
  }

  h += '<h2>More help</h2><p>' +
       (oral ? '' : '<a class="kmp-btn" href="KORB_Injection_Storage_Safety_Guide.html">Injection and storage guide</a> ') +
       '<a class="kmp-btn" href="KORB_When_to_Contact_KORB_or_ER.html">When to contact KORB or the ER</a></p>';

  /* 5. CONTACT, from shared.contact. */
  var C = (KORB_PATIENT_ED.shared || {}).contact || {};
  var ways = [].concat((C.operations || {}).ways || [], (C.portal || {}).ways || []);
  if (ways.length) {
    h += '<h2>Questions? Contact KORB</h2><ul class="kmp-ways">' + ways.map(function (w) {
      return '<li><span>' + esc(w.label) + '</span>' + (w.href ? '<a href="' + esc(w.href) + '">' + esc(w.value) + '</a>' : esc(w.value)) + '</li>';
    }).join('') + '</ul>';
    /* The emergency line every patient page carries under its contact rows
       (Don, 2026-11-21), from shared.contact like the rows above. */
    if (C.emergencyNote) { h += '<p class="kmp-fine">' + esc(C.emergencyNote) + '</p>'; }
  }
  h += '<p class="kmp-fine">General information for KORB patients. Your prescription label and your KORB provider are always the final word on your dose.</p>';
  host.innerHTML = h;
}());

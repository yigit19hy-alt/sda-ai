/* Contractor Billing demo (Contractor Desk). All data is fictional sample data.
   Nothing is sent anywhere: statements, approvals and uploaded files stay in the browser, and no credit note is created. */
(function () {
  if (!window.SDA) return;
  SDA.demo('demo-billing', function (root, ctx) {
    var $ = function (s, r) { return (r || root).querySelector(s); };
    var $$ = function (s, r) { return Array.prototype.slice.call((r || root).querySelectorAll(s)); };
    var esc = SDA.esc, IC = SDA.icon;
    var svg = function (p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
    var ICO = {
      bill: svg('<path d="M7 3h10a1 1 0 0 1 1 1v17l-3-2-3 2-3-2-3 2V4a1 1 0 0 1 1-1z"/><path d="M9 8h6M9 12h6M9 16h3"/>'),
      list: svg('<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>'),
      inbox: svg('<path d="M3 13h5l1.5 3h5L16 13h5"/><path d="M5 5h14l2 8v6H3v-6z"/>'),
      pdf: svg('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>'),
      back: svg('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
      next: svg('<path d="M5 12h14M13 6l6 6-6 6"/>')
    };

    /* ---------------- sample data (relative to today, so the demo never goes stale) ---------------- */
    var VAT = 0.05, MAX_MB = 10, MAX_FILES = 5, ME = 'Sam Carter';
    var TERMS = [{ id: 't40', days: 40, disc: 0 }, { id: 't30', days: 30, disc: 1 }, { id: 't14', days: 14, disc: 2 }, { id: 't7', days: 7, disc: 3 }, { id: 't0', days: 0, disc: 4 }];
    var now = new Date(), first = new Date(now.getFullYear(), now.getMonth(), 1);
    var addM = function (d, n) { return new Date(d.getFullYear(), d.getMonth() + n, 1); };
    var endM = function (d) { return new Date(d.getFullYear(), d.getMonth() + 1, 0); };
    var ym = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); };
    var fromYm = function (s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, 1); };
    var monthName = function (s) { return fromYm(s).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }); };
    var monthShort = function (s) { return fromYm(s).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }); };
    var r2 = function (n) { return Math.round((n + Number.EPSILON) * 100) / 100; };
    var aed = function (n) { return (n < 0 ? '− ' : '') + 'AED ' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
    var qty = function (n) { return n.toLocaleString('en-US', { maximumFractionDigits: 2 }); };
    var plusDays = function (d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; };
    var HRS = { unit: 'Hours', per: 'per hour', cap: 744 }, DAYS = { unit: 'Days', per: 'per day', cap: 31 };
    var svc = function (id, name, rate, u) { return { id: id, name: name, rate: rate, unit: u.unit, per: u.per, cap: u.cap }; };
    var PROJECTS = [
      { id: 'A-24817', who: ME, client: 'Falcon Bay Logistics', from: addM(first, -3), to: endM(addM(first, 1)), services: [svc('remote', 'Remote work', 450, HRS), svc('onsite', 'On-site work', 520, HRS)] },
      { id: 'A-25102', who: ME, client: 'Dune Harbor Retail', from: addM(first, -1), to: endM(addM(first, 4)), services: [svc('remote', 'Remote work', 3400, DAYS)] },
      { id: 'A-25140', who: 'Priya Nair', client: 'Harbor Gate Facilities', from: addM(first, -2), to: endM(addM(first, 3)), services: [svc('remote', 'Remote work', 3200, DAYS)] },
      { id: 'A-24990', who: 'Jonas Weber', client: 'Falcon Bay Logistics', from: addM(first, -4), to: endM(addM(first, 2)), services: [svc('onsite', 'On-site work', 480, HRS)] }
    ];
    var proj = function (id) { return PROJECTS.filter(function (p) { return p.id === id; })[0]; };
    var term = function (id) { return TERMS.filter(function (t) { return t.id === id; })[0]; };
    var termLabel = function (t) { return t.disc === 0 ? t.days + ' days, net' : t.days === 0 ? 'Immediately, ' + t.disc + '% discount' : t.days + ' days, ' + t.disc + '% discount'; };
    var num = function (v) {
      var s = String(v == null ? '' : v).trim().replace(/\s/g, ''); if (s === '') return 0;
      if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, ''); else if (/^\d+,\d{1,2}$/.test(s)) s = s.replace(',', '.');
      return /^\d+(\.\d+)?$/.test(s) ? parseFloat(s) : NaN;
    };
    function totals(p, units, travel, termId) {
      var services = 0, t = term(termId);
      p.services.forEach(function (s) { var n = num(units[s.id]); if (n > 0) services += n * s.rate; });
      var tr = num(travel); tr = tr > 0 ? tr : 0;
      var net = r2(services + tr), vat = r2(net * VAT), gross = r2(net + vat), disc = t ? r2(gross * t.disc / 100) : 0;
      return { services: r2(services), travel: r2(tr), net: net, vat: vat, gross: gross, disc: disc, discP: t ? t.disc : 0, credit: r2(gross - disc) };
    }
    var seq = 1187;
    var mkRef = function (month) { seq += 13; return 'ST-' + month.replace('-', '') + '-' + seq; };
    function mk(o) {
      var p = proj(o.projectId);
      o.who = p.who; o.type = o.type || 'statement'; o.ref = o.ref || mkRef(o.month); o.proofs = o.proofs || []; o.travel = o.travel || 0; o.comment = o.comment || '';
      o.t = o.type === 'nil' ? totals(p, {}, 0, o.termId) : totals(p, o.units, o.travel, o.termId);
      return o;
    }
    var fileName = function (kind, who, month, n) { return kind + '_' + who.toLowerCase().replace(/\s+/g, '_') + '_' + month.replace('-', '_') + (n ? '_' + n : '') + '.pdf'; };
    var m1 = ym(addM(first, -1)), m2 = ym(addM(first, -2)), m3 = ym(addM(first, -3));
    var seedAt = function (m, day) { var d = fromYm(m); return new Date(d.getFullYear(), d.getMonth() + 1, day, 9, 30); };
    var ST = [
      mk({ projectId: 'A-24817', month: m3, termId: 't30', units: { remote: '148', onsite: '16' }, proofs: [{ name: fileName('timesheet', ME, m3), size: 190464 }], status: 'paid', at: seedAt(m3, 2) }),
      mk({ projectId: 'A-24817', month: m2, termId: 't40', units: { remote: '160', onsite: '8' }, proofs: [{ name: fileName('timesheet', ME, m2), size: 201728 }], status: 'paid', at: seedAt(m2, 3) }),
      mk({ projectId: 'A-25140', month: m1, termId: 't14', units: { remote: '19' }, proofs: [{ name: fileName('timesheet', 'Priya Nair', m1), size: 164864 }], status: 'submitted', at: plusDays(now, -2) }),
      mk({ projectId: 'A-24990', month: m1, termId: 't40', units: { onsite: '164' }, travel: '2180', receipt: { name: fileName('travel_receipts', 'Jonas Weber', m1), size: 421888 },
        proofs: [{ name: fileName('timesheet', 'Jonas Weber', m1), size: 233472 }], status: 'submitted', at: plusDays(now, -1) })
    ];
    var byRef = function (ref) { return ST.filter(function (s) { return s.ref === ref; })[0]; };
    function openMonths(p, keep) {
      var out = [], billed = ST.filter(function (s) { return s.projectId === p.id && s.status !== 'returned'; }).map(function (s) { return s.month; });
      for (var d = new Date(p.from); d <= first && d <= p.to; d = addM(d, 1)) { var k = ym(d); if (billed.indexOf(k) < 0 || k === keep) out.push(k); }
      return out.reverse();
    }

    /* ---------------- state ---------------- */
    var ROLES = [
      { id: 'contractor', label: 'Contractor', person: ME, icon: 'SC', sub: 'Bill your project months, add timesheets and follow each statement until it is paid.' },
      { id: 'billing', label: 'Billing team', person: 'Layla Haddad', icon: 'LH', sub: 'Check submitted statements, then approve them for payment or return them with a comment.' }
    ];
    var NAV = { contractor: [['bill', 'New statement', ICO.bill], ['mine', 'My statements', ICO.list]], billing: [['inbox', 'To check', ICO.inbox], ['all', 'All statements', ICO.list]] };
    var role = 'contractor', view = { contractor: 'bill', billing: 'inbox' };
    var myProjects = PROJECTS.filter(function (p) { return p.who === ME; });
    var W;
    function blank(keepProject) { W = { step: 0, projectId: keepProject || myProjects[0].id, month: null, term: null, units: {}, proofs: [], travel: '', receipt: null, err: '', done: null, fixing: null }; }
    blank();
    var STEPS = ['Project', 'Month & terms', 'Services', 'Travel', 'Summary'];
    var INTRO = [
      'Choose the project you want to bill.',
      'Choose the month you are billing and your payment terms. Only the current month and past months without a statement are available.',
      'Enter the services you delivered in the selected month, then add your timesheets.',
      'Enter your travel expenses as one total and combine all receipts into one PDF. Skip this step if you had none.',
      'Check your details before you submit. You can edit each section. After you submit, the statement can no longer be changed.'
    ];
    var nav = $('.cb-nav'), main = $('.cb-main');
    function say(msg, kind) { SDA.toast(root, msg, kind); var l = $('.cb-live'); if (l) l.textContent = String(msg).replace(/<[^>]+>/g, ''); }

    /* ---------------- guide + roles ---------------- */
    var guide = SDA.guide($('.cb-guide'), { title: 'Bill a month, then approve it as the billing team', demoId: 'demo-billing',
      cta: { href: (location.pathname.indexOf('/use-cases/') > -1 ? '../' : '') + 'contact.html?topic=project-billing', text: 'Talk to us about your version' },
      steps: [
        { id: 'terms', text: '<span>Choose the <b>month</b> and your <b>payment terms</b></span>' },
        { id: 'hours', text: '<span>Enter your <b>hours</b> and add a <b>timesheet</b></span>' },
        { id: 'submit', text: '<span>Check the summary and <b>submit</b> the statement</span>' },
        { id: 'approve', text: '<span>Switch to <b>Billing team</b> and approve a statement for payment</span>' }] });
    SDA.roles($('.cb-roles'), { title: 'View as', roles: ROLES, value: role, onChange: function (r) { role = r; render(); } });

    /* ---------------- building blocks ---------------- */
    var sizeLabel = function (b) { return b >= 1048576 ? qty(b / 1048576) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'; };
    var projectLabel = function (p) { return SDA.fmtDate(p.from) + ' to ' + SDA.fmtDate(p.to) + ' at ' + p.client + ' (' + p.id + ')'; };
    function totalsHTML(t, withTravel) {
      var row = function (l, n) { return '<div><span>' + l + '</span><span>' + aed(n) + '</span></div>'; };
      return (withTravel ? row('Services (net)', t.services) + row('Travel expenses (net)', t.travel) : '') + row(withTravel ? 'Net total' : 'Services (net)', t.net) +
        row('VAT (' + (VAT * 100) + '%)', t.vat) + row('Gross', t.gross) + (t.disc > 0 ? row('Early-payment discount (' + t.discP + '%)', -t.disc) : '') +
        '<div class="cb-sum"><span>Credit note amount</span><span>' + aed(t.credit) + '</span></div>';
    }
    var wTotals = function () { return totals(proj(W.projectId), W.units, W.travel, W.term); };
    function pill(s) {
      if (s.type === 'nil') return '<span class="pill cb-p-nil">No services</span>';
      return { paid: '<span class="pill p-ok">Paid</span>', approved: '<span class="pill p-ok">Approved</span>', returned: '<span class="pill p-warn">Returned</span>' }[s.status] || '<span class="pill p-info">Submitted</span>';
    }
    function filesHTML(kind, files) {
      return files.length ? '<ul class="cb-files">' + files.map(function (f, i) {
        return '<li>' + ICO.pdf + '<span class="cb-fn">' + esc(f.name) + '</span><small>' + sizeLabel(f.size) + '</small>' +
          (kind ? '<button type="button" class="cb-x" data-unfile="' + kind + '" data-i="' + i + '" aria-label="Remove ' + esc(f.name) + '">' + IC.close + '</button>' : '') + '</li>'; }).join('') + '</ul>' : '';
    }
    function dropHTML(kind, files) {
      var many = kind === 'proofs';
      return '<label class="drop-zone" data-drop="' + kind + '"><input type="file" accept="application/pdf,.pdf"' + (many ? ' multiple' : '') + ' data-file="' + kind + '">' +
        '<b>' + (many ? 'Add your timesheets' : 'Add your receipt') + '</b><span>Drop ' + (many ? 'PDF files' : 'one PDF') + ' here or click to browse</span></label>' +
        '<div class="cb-drop-foot"><span class="note">' + (many ? 'Up to 5 PDF files, 10 MB each.' : 'One PDF, up to 10 MB. Combine several receipts into one file.') + '</span>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-sample="' + kind + '">Use a sample file</button></div>' + filesHTML(kind, files);
    }
    function stepsHTML() {
      return '<ol class="cb-steps">' + STEPS.map(function (s, i) {
        var cls = i < W.step ? 'done' : i === W.step ? 'now' : '';
        return '<li class="' + cls + '"><button type="button" data-goto="' + i + '"' + (i < W.step ? '' : ' disabled') + (i === W.step ? ' aria-current="step"' : '') + '><i>' + (i < W.step ? IC.check : i + 1) + '</i><span>' + s + '</span></button></li>';
      }).join('') + '</ol>';
    }
    var kv = function (rows) { return '<dl class="cb-kv">' + rows.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + r[1] + '</dd>'; }).join('') + '</dl>'; };
    function linesHTML(p, units) {
      var rows = p.services.filter(function (s) { return num(units[s.id]) > 0; }).map(function (s) { var n = num(units[s.id]);
        return '<tr><td>' + s.name + '</td><td class="cb-r">' + qty(n) + ' ' + s.unit.toLowerCase() + '</td><td class="cb-r">' + aed(s.rate) + '</td><td class="cb-r">' + aed(r2(n * s.rate)) + '</td></tr>'; }).join('');
      return '<div class="tbl-wrap"><table class="cb-t cb-static"><thead><tr><th>Service</th><th class="cb-r">Quantity</th><th class="cb-r">Rate</th><th class="cb-r">Total</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
    }

    /* ---------------- contractor: statement wizard ---------------- */
    function stepBody() {
      var p = proj(W.projectId);
      if (W.step === 0) {
        return '<label class="cb-field" for="cb-project">Project<select id="cb-project">' + myProjects.map(function (x) { return '<option value="' + x.id + '"' + (x.id === W.projectId ? ' selected' : '') + '>' + esc(projectLabel(x)) + '</option>'; }).join('') + '</select></label>' +
          '<div class="cb-rates">' + p.services.map(function (s) { return '<span>' + s.name + ': <b>' + aed(s.rate) + '</b> ' + s.per + '</span>'; }).join('') + '</div>';
      }
      if (W.step === 1) {
        var months = openMonths(p, W.fixing ? W.month : null);
        return '<div class="cb-cols"><fieldset class="cb-opts"><legend>Service month</legend>' +
          (months.length ? months.map(function (m) { return '<label class="cb-opt"><input type="radio" name="cb-month" value="' + m + '"' + (W.month === m ? ' checked' : '') + '><span><b>' + monthName(m) + '</b></span></label>'; }).join('')
            : '<div class="cb-empty">Every month of this project up to today already has a statement. Choose another project.</div>') + '</fieldset>' +
          '<fieldset class="cb-opts"><legend>Payment terms</legend>' + TERMS.map(function (t) {
            return '<label class="cb-opt"><input type="radio" name="cb-term" value="' + t.id + '"' + (W.term === t.id ? ' checked' : '') + '><span><b>' + termLabel(t) + '</b><small>Paid by ' + SDA.fmtDate(plusDays(now, t.days)) + '</small></span></label>'; }).join('') +
          '</fieldset></div>';
      }
      if (W.step === 2) {
        return '<div class="tbl-wrap"><table class="cb-t cb-static"><thead><tr><th>Service</th><th>Unit</th><th class="cb-r">Rate</th><th class="cb-r">Quantity</th><th class="cb-r">Total</th></tr></thead><tbody>' +
          p.services.map(function (s) { var n = num(W.units[s.id]);
            return '<tr><td>' + s.name + '</td><td>' + s.unit + '</td><td class="cb-r">' + aed(s.rate) + '</td>' +
              '<td class="cb-r"><input type="text" inputmode="decimal" class="cb-qty" data-unit="' + s.id + '" value="' + esc(W.units[s.id] || '') + '" placeholder="0" aria-label="' + s.name + ', ' + s.unit.toLowerCase() + '"></td>' +
              '<td class="cb-r" data-sum="' + s.id + '">' + aed(n > 0 ? r2(n * s.rate) : 0) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
          '<div class="cb-split"><div><h4>Timesheets</h4>' + dropHTML('proofs', W.proofs) + '</div><div class="cb-totals" data-totals="0">' + totalsHTML(wTotals(), false) + '</div></div>';
      }
      if (W.step === 3) {
        return '<label class="cb-field cb-amount" for="cb-travel">Travel expenses, net<span><input type="text" inputmode="decimal" id="cb-travel" value="' + esc(W.travel) + '" placeholder="0"><i>AED</i></span></label>' +
          '<div class="cb-split"><div><h4>Travel expense receipt</h4>' + dropHTML('receipt', W.receipt ? [W.receipt] : []) + '</div><div class="cb-totals" data-totals="1">' + totalsHTML(wTotals(), true) + '</div></div>';
      }
      var t = term(W.term), c = wTotals(), files = W.proofs.concat(W.receipt ? [W.receipt] : []);
      var edit = function (i) { return '<button type="button" class="btn btn-ghost btn-sm" data-goto="' + i + '">Edit</button>'; };
      return '<div class="cb-sec"><div class="cb-sec-h"><h4>Project</h4>' + edit(0) + '</div><p>' + esc(projectLabel(p)) + '</p></div>' +
        '<div class="cb-sec"><div class="cb-sec-h"><h4>Month & terms</h4>' + edit(1) + '</div>' + kv([['Month', monthName(W.month)], ['Payment terms', termLabel(t) + ' · paid by ' + SDA.fmtDate(plusDays(now, t.days))]]) + '</div>' +
        '<div class="cb-sec"><div class="cb-sec-h"><h4>Services</h4>' + edit(2) + '</div>' + linesHTML(p, W.units) + '</div>' +
        '<div class="cb-sec"><div class="cb-sec-h"><h4>Travel expenses</h4>' + edit(3) + '</div>' + kv([['Travel expenses, net', aed(c.travel)], ['Attachments', files.length ? files.map(function (f) { return esc(f.name); }).join('<br>') : 'None']]) + '</div>' +
        '<div class="cb-sec cb-two"><div><h4>Your billing address</h4>' + kv([['Company', 'Carter Consulting FZ-LLC'], ['Street', 'Sample Tower, Office 1204, Demo Road'], ['City', 'Dubai'], ['Country', 'United Arab Emirates']]) + '</div>' +
        '<div><h4>Your bank details</h4>' + kv([['Account holder', 'Carter Consulting FZ-LLC'], ['Bank', 'Sample Bank PJSC'], ['IBAN', 'AE•• •••• •••• •••• ••• 4821'], ['Tax number', '100 •••• •••• 0003']]) + '</div></div>' +
        '<div class="cb-sec"><h4>Credit note</h4><div class="cb-totals cb-plain">' + totalsHTML(c, true) + '</div></div>';
    }
    function billHTML() {
      if (W.done) {
        var d = W.done, p = proj(d.projectId), nil = d.type === 'nil';
        return '<div class="cb-ok"><span class="cb-tick">' + IC.check + '</span><h3 class="cb-h" tabindex="-1">' + (nil ? 'Month closed without services' : 'Statement submitted') + '</h3>' +
          '<p>' + monthName(d.month) + ' for ' + esc(p.client) + ' is recorded' + (nil ? ' as a month without services.' : '. Credit note amount: <b>' + aed(d.t.credit) + '</b>.') + '</p>' +
          '<p class="cb-refline">Reference <span class="v-id">' + d.ref + '</span></p>' +
          '<p class="note">This is a demo: nothing was sent and no credit note was created. ' + (nil ? '' : 'Switch to <b>Billing team</b> above to approve it.') + '</p>' +
          '<div class="btn-row"><button type="button" class="btn btn-ink btn-sm" data-v="mine">View my statements</button><button type="button" class="btn btn-ghost btn-sm" data-again>Bill another month</button></div></div>';
      }
      var canNil = W.step === 1 && !W.fixing && openMonths(proj(W.projectId)).length > 0;
      return '<div class="v-head"><div><h3 class="cb-h" tabindex="-1">' + (W.fixing ? 'Correct statement ' + W.fixing : 'Monthly statement') + '</h3><p class="note cb-intro">' + INTRO[W.step] + '</p></div></div>' + stepsHTML() +
        '<div class="cb-body">' + stepBody() + '</div>' + (W.err ? '<p class="note err cb-err" role="alert">' + W.err + '</p>' : '') +
        '<div class="cb-acts">' + (W.step > 0 ? '<button type="button" class="btn btn-ghost btn-sm" data-back>' + ICO.back + 'Back</button>' : '<span></span>') +
        '<div>' + (canNil ? '<button type="button" class="btn btn-ghost btn-sm" data-nil>Report no services</button>' : '') +
        (W.step < 4 ? '<button type="button" class="btn btn-ink btn-sm" data-next>Next' + ICO.next + '</button>' : '<button type="button" class="btn btn-ink btn-sm" data-submit>' + IC.check + (W.fixing ? 'Submit again' : 'Submit statement') + '</button>') + '</div></div>';
    }
    function validate() {
      var p = proj(W.projectId), i, n;
      if (W.step === 1) return !W.month ? 'Choose a service month.' : !W.term ? 'Choose your payment terms.' : '';
      if (W.step === 2) {
        var any = false;
        for (i = 0; i < p.services.length; i++) {
          n = num(W.units[p.services[i].id]);
          if (isNaN(n)) return 'Use numbers only, for example 152 or 7.5.';
          if (n > p.services[i].cap) return 'That is more than the month has. Check the quantity.';
          if (n > 0) any = true;
        }
        if (!any) return 'Enter a quantity greater than 0 for at least one service. To report a month without services, go back and choose “Report no services”.';
        return W.proofs.length ? '' : 'Add at least one timesheet PDF, or use a sample file.';
      }
      if (W.step === 3) { n = num(W.travel); if (isNaN(n)) return 'Enter the amount as a number, for example 1250.50.'; return n > 0 && !W.receipt ? 'Add the receipt PDF for your travel expenses, or use a sample file.' : ''; }
      return '';
    }
    function addFiles(kind, list) {
      W.err = '';
      list.forEach(function (f) {
        if (!(f.type === 'application/pdf' || /\.pdf$/i.test(f.name))) { W.err = '“' + esc(f.name) + '” is not a PDF. Only PDF files can be added.'; return; }
        if (f.size > MAX_MB * 1048576) { W.err = '“' + esc(f.name) + '” is larger than 10 MB.'; return; }
        var meta = { name: f.name, size: f.size };
        if (kind === 'receipt') W.receipt = meta; else if (W.proofs.length >= MAX_FILES) W.err = 'You can add up to 5 files.'; else W.proofs.push(meta);
      });
      render(); if (!W.err) say('File added. Nothing leaves your browser.');
    }
    function record(type) {
      var old = W.fixing ? byRef(W.fixing) : null;
      var st = mk({ ref: old ? old.ref : null, projectId: W.projectId, month: W.month, termId: W.term, type: type, units: type === 'nil' ? {} : W.units, travel: type === 'nil' ? 0 : W.travel,
        proofs: type === 'nil' ? [] : W.proofs, receipt: type === 'nil' ? null : W.receipt, status: 'submitted', at: new Date() });
      if (old) ST.splice(ST.indexOf(old), 1);
      ST.push(st); var pid = W.projectId; blank(pid); W.done = st;
      if (type !== 'nil') guide.done('submit');
      render(true); say(type === 'nil' ? 'Month closed without services' : 'Statement ' + st.ref + ' submitted (simulated)');
    }

    /* ---------------- lists + statement details ---------------- */
    function listHTML(rows, title, intro, emptyMsg) {
      rows = rows.slice().sort(function (a, b) { return a.month < b.month ? 1 : a.month > b.month ? -1 : b.at - a.at; });
      var mine = role === 'contractor';
      return '<div class="v-head"><div><h3 class="cb-h" tabindex="-1">' + title + '</h3><p class="note cb-intro">' + intro + '</p></div>' + (mine ? '<button type="button" class="btn btn-ink btn-sm" data-v="bill">' + ICO.bill + 'New statement</button>' : '') + '</div>' +
        (rows.length ? '<div class="tbl-wrap"><table class="cb-t"><thead><tr><th>Reference</th>' + (mine ? '' : '<th>Contractor</th>') + '<th>Project</th><th>Month</th><th class="cb-r">Credit note amount</th><th>Status</th><th>Submitted</th></tr></thead><tbody>' +
          rows.map(function (s) { var p = proj(s.projectId);
            return '<tr data-open="' + s.ref + '"><td><button type="button" class="cb-link" data-open="' + s.ref + '">' + s.ref + '</button></td>' + (mine ? '' : '<td>' + esc(s.who) + '</td>') + '<td class="cb-w">' + esc(p.client) + '</td><td>' + monthShort(s.month) + '</td>' +
              '<td class="cb-r">' + (s.type === 'nil' ? '–' : aed(s.t.credit)) + '</td><td>' + pill(s) + (mine && s.status === 'returned' ? '<span class="sub">Needs your correction</span>' : '') + '</td><td>' + SDA.fmtDate(s.at) + '</td></tr>'; }).join('') +
          '</tbody></table></div>' : '<div class="cb-empty">' + emptyMsg + '</div>');
    }
    function openStatement(ref) {
      var s = byRef(ref); if (!s) return;
      var p = proj(s.projectId), t = term(s.termId), nil = s.type === 'nil', files = s.proofs.concat(s.receipt ? [s.receipt] : []);
      var canCheck = role === 'billing' && s.status === 'submitted' && !nil, canFix = role === 'contractor' && s.status === 'returned';
      var html = '<div class="cb-detail"><div class="cb-dh">' + pill(s) + '<span class="note">Submitted ' + SDA.fmtDate(s.at) + '</span></div>' +
        kv([['Contractor', esc(s.who)], ['Project', esc(p.client) + ' (' + p.id + ')'], ['Month', monthName(s.month)]].concat(nil ? [] : [['Payment terms', termLabel(t)], [s.status === 'paid' ? 'Paid on' : 'Payment due', SDA.fmtDate(plusDays(s.at, t.days))]])) +
        (nil ? '<p class="note">The contractor reported no services for this month.</p>' : linesHTML(p, s.units) + (files.length ? '<h4>Attachments</h4>' + filesHTML('', files) : '') + '<div class="cb-totals">' + totalsHTML(s.t, true) + '</div>') +
        (s.comment ? '<div class="cb-callout"><b>Returned by the billing team</b><span>' + esc(s.comment) + '</span></div>' : '') +
        (canCheck ? '<div class="cb-return" hidden><label class="cb-field" for="cb-comment">What needs to be corrected?<textarea id="cb-comment" rows="3" placeholder="For example: the timesheet shows 150 hours, the statement 152."></textarea></label><p class="note err" role="alert" hidden>Write a short comment so the contractor knows what to correct.</p></div>' +
          '<div class="btn-row"><button type="button" class="btn btn-ink btn-sm" data-approve>' + IC.check + 'Approve for payment</button><button type="button" class="btn btn-ghost btn-sm" data-return>Return to contractor</button></div>' : '') +
        (canFix ? '<div class="btn-row"><button type="button" class="btn btn-ink btn-sm" data-fix>Correct and submit again</button></div>' : '') + '</div>';
      var m = SDA.modal(root, { title: 'Statement ' + s.ref, html: html });
      m.body.addEventListener('click', function (e) {
        if (e.target.closest('[data-approve]')) { s.status = 'approved'; m.close(); guide.done('approve'); render(); say('Approved: ' + s.ref + ' is due ' + SDA.fmtDate(plusDays(s.at, t.days)) + ' (simulated)'); return; }
        if (e.target.closest('[data-return]')) {
          var box = $('.cb-return', m.body), ta = $('textarea', box);
          if (box.hidden) { box.hidden = false; ta.focus(); return; }
          if (!ta.value.trim()) { $('.err', box).hidden = false; ta.setAttribute('aria-invalid', 'true'); ta.focus(); return; }
          s.status = 'returned'; s.comment = ta.value.trim(); m.close(); render(); say('Returned to ' + esc(s.who) + ' with your comment (simulated)'); return;
        }
        if (e.target.closest('[data-fix]')) {
          m.close(); W = { step: 2, projectId: s.projectId, month: s.month, term: s.termId, units: JSON.parse(JSON.stringify(s.units)), proofs: s.proofs.slice(), travel: s.travel ? String(s.travel) : '', receipt: s.receipt, err: '', done: null, fixing: s.ref };
          view.contractor = 'bill'; render(true);
        }
      });
    }

    /* ---------------- render ---------------- */
    function render(focus) {
      var v = view[role], toCheck = ST.filter(function (s) { return s.status === 'submitted' && s.type !== 'nil'; });
      nav.innerHTML = NAV[role].map(function (n) {
        var cnt = n[0] === 'inbox' ? toCheck.length : n[0] === 'mine' ? ST.filter(function (s) { return s.who === ME && s.status === 'returned'; }).length : 0;
        return '<button type="button" role="tab" data-v="' + n[0] + '" aria-selected="' + (n[0] === v) + '">' + n[2] + '<span>' + n[1] + '</span>' + (cnt ? '<i class="cnt">' + cnt + '</i>' : '') + '</button>'; }).join('');
      main.innerHTML = v === 'bill' ? billHTML()
        : v === 'mine' ? listHTML(ST.filter(function (s) { return s.who === ME; }), 'My statements', 'Every month you have billed, newest first. Open one to see its lines and status.', '')
        : v === 'inbox' ? listHTML(toCheck, 'Statements to check', 'Submitted statements waiting for approval. Open one to check its lines and attachments.', '<b>Nothing to check.</b> New statements appear here as soon as a contractor submits them.')
        : listHTML(ST, 'All statements', 'Every statement from every contractor, newest month first.', '');
      if (focus) { main.scrollTop = 0; var h = $('.cb-h', main); if (h) h.focus({ preventScroll: true }); }
    }

    /* ---------------- events ---------------- */
    root.addEventListener('click', function (e) {
      if (e.target.closest('.sda-modal') || e.target.closest('.cb-roles') || e.target.closest('.cb-guide')) return;
      var t;
      if ((t = e.target.closest('[data-v]'))) { view[role] = t.getAttribute('data-v'); if (W.done && view[role] !== 'bill') { var pid = W.projectId; blank(pid); } render(true); return; }
      if ((t = e.target.closest('[data-open]'))) { openStatement(t.getAttribute('data-open')); return; }
      if (e.target.closest('[data-next]')) {
        W.err = validate();
        if (!W.err) { if (W.step === 2) guide.done('hours'); W.step++; }
        render(!W.err); if (W.err) { var er = $('.cb-err', main); if (er && er.scrollIntoView) er.scrollIntoView({ block: 'nearest' }); }
        return;
      }
      if (e.target.closest('[data-back]')) { W.err = ''; W.step = Math.max(0, W.step - 1); render(true); return; }
      if ((t = e.target.closest('[data-goto]'))) { var i = +t.getAttribute('data-goto'); if (i < W.step) { W.err = ''; W.step = i; render(true); } return; }
      if ((t = e.target.closest('[data-sample]'))) {
        var kind = t.getAttribute('data-sample'), m = W.month || ym(first);
        if (kind === 'receipt') W.receipt = { name: fileName('travel_receipts', ME, m), size: 421888 };
        else if (W.proofs.length >= MAX_FILES) { W.err = 'You can add up to 5 files.'; render(); return; }
        else W.proofs.push({ name: fileName('timesheet', ME, m, W.proofs.length ? W.proofs.length + 1 : 0), size: 188416 });
        W.err = ''; render(); say('Sample file added'); return;
      }
      if ((t = e.target.closest('[data-unfile]'))) { if (t.getAttribute('data-unfile') === 'receipt') W.receipt = null; else W.proofs.splice(+t.getAttribute('data-i'), 1); render(); return; }
      if (e.target.closest('[data-nil]')) {
        if (!W.month) { W.err = 'Choose a service month.'; render(); return; }
        var md = SDA.modal(root, { title: 'Report no services for ' + monthName(W.month) + '?', html: '<p>This records that you delivered no services on ' + esc(proj(W.projectId).client) + ' in ' + monthName(W.month) + '. The month is then closed and cannot be billed later.</p>' +
          '<div class="btn-row"><button type="button" class="btn btn-ink btn-sm" data-yes>Report no services</button><button type="button" class="btn btn-ghost btn-sm" data-close>Cancel</button></div>' });
        md.body.addEventListener('click', function (ev) { if (ev.target.closest('[data-yes]')) { md.close(); record('nil'); } });
        return;
      }
      if (e.target.closest('[data-submit]')) { record('statement'); return; }
      if (e.target.closest('[data-again]')) { var keep = W.projectId; blank(keep); render(true); return; }
    });
    root.addEventListener('change', function (e) {
      var el = e.target;
      if (el.id === 'cb-project') { blank(el.value); render(); var sel = $('#cb-project'); if (sel) sel.focus(); return; }
      if (el.name === 'cb-month') W.month = el.value;
      if (el.name === 'cb-term') W.term = el.value;
      if ((el.name === 'cb-month' || el.name === 'cb-term') && W.month && W.term) guide.done('terms');
      if (el.getAttribute('data-file')) addFiles(el.getAttribute('data-file'), Array.prototype.slice.call(el.files || []));
    });
    root.addEventListener('input', function (e) {
      var el = e.target, box = $('[data-totals]', main);
      if (el.getAttribute('data-unit')) {
        var id = el.getAttribute('data-unit'), s = proj(W.projectId).services.filter(function (x) { return x.id === id; })[0], n = num(el.value);
        W.units[id] = el.value; var cell = $('[data-sum="' + id + '"]', main); if (cell) cell.textContent = aed(n > 0 ? r2(n * s.rate) : 0);
        if (box) box.innerHTML = totalsHTML(wTotals(), false);
      } else if (el.id === 'cb-travel') { W.travel = el.value; if (box) box.innerHTML = totalsHTML(wTotals(), true); }
    });
    ['dragenter', 'dragover'].forEach(function (ev) { root.addEventListener(ev, function (e) { var d = e.target.closest('[data-drop]'); if (d) { e.preventDefault(); d.classList.add('over'); } }); });
    root.addEventListener('dragleave', function (e) { var d = e.target.closest('[data-drop]'); if (d && !d.contains(e.relatedTarget)) d.classList.remove('over'); });
    root.addEventListener('drop', function (e) { var d = e.target.closest('[data-drop]'); if (d) { e.preventDefault(); addFiles(d.getAttribute('data-drop'), Array.prototype.slice.call(e.dataTransfer.files || [])); } });

    render();
  });
})();

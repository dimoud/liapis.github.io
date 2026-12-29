/**
 * contact-form.js — φόρμα προς Google Apps Script                       — v3
 * ──────────────────────────────────────────────────────────────────────────
 *   1. Ανάπτυξη του Apps Script ως Web App (Execute as: Me, Access: Anyone).
 *   2. Η διεύθυνση /exec στο GOOGLE_SCRIPT_URL παρακάτω.
 *   3. Η φόρμα: id="clientContactForm", κρυφά _to και _key, κουμπί submit,
 *      <p id="formStatus" role="status"> για τα μηνύματα.
 *
 * Επιτυχία δηλώνεται ΜΟΝΟ όταν το Apps Script απαντήσει {"result":"success"}.
 * v2: έλεγχος πεδίων πριν την αποστολή, όριο χρόνου 15″, μηνύματα στη
 *     γλώσσα της στιγμής (όχι της φόρτωσης), συμβάν GA4 generate_lead.
 * ────────────────────────────────────────────────────────────────────────── */
(function () {
  var GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyE5Yh26qRmIAI2xPVoiH393couEV_Emgmd8qq--6iQAUpeH_DiPzjpr8_RekS_Rld2sA/exec';
  var TIMEOUT_MS = 60000;   // το Apps Script στέλνει δύο email (γραφείο + αντίγραφο)· στην πρώτη κλήση μπορεί να θέλει 15–30″

  var MSG = {
    el: { sending: 'Αποστολή…', success: 'Το μήνυμά σας στάλθηκε. Θα επικοινωνήσουμε σύντομα.',
          error: 'Κάτι πήγε στραβά. Δοκιμάστε ξανά ή καλέστε μας.', network: 'Σφάλμα δικτύου. Ελέγξτε τη σύνδεσή σας.',
          timeout: 'Η αποστολή άργησε πολύ. Δοκιμάστε ξανά ή καλέστε μας.',
          notConfigured: 'Η φόρμα δεν έχει ρυθμιστεί ακόμα.' },
    en: { sending: 'Sending…', success: 'Your message was sent. We will be in touch soon.',
          error: 'Something went wrong. Please try again or call us.', network: 'Network error. Check your connection.',
          timeout: 'Sending took too long. Please try again or call us.',
          notConfigured: 'The form is not configured yet.' }
  };
  function T(k) { var l = (document.documentElement.lang || 'el').slice(0, 2); return (MSG[l] || MSG.el)[k]; }

  function setStatus(el, msg, type) {
    if (!el) return;
    el.textContent = msg;
    el.className = type === 'success' ? 'status-success' : 'status-error';
    el.style.display = 'block';
  }

  /* v3: κάθε πεδίο λέει κάτω του τι λείπει και γιατί· το μήνυμα φεύγει μόλις διορθωθεί */
  var ERR = {
    el: { name: 'Γράψτε το όνομά σας.', email: 'Γράψτε το email σας, για να λάβετε απάντηση.', emailType: 'Το email δεν είναι πλήρες. Παράδειγμα: onoma@example.gr', other: 'Συμπληρώστε αυτό το πεδίο.' },
    en: { name: 'Enter your name.', email: 'Enter your email so we can reply.', emailType: 'This email is incomplete. Example: name@example.com', other: 'Please fill in this field.' }
  };
  function lathos(f) {
    var E = ERR[(document.documentElement.lang || 'el').slice(0, 2)] || ERR.el;
    if (f.validity.typeMismatch) return E.emailType;
    return f.validity.valid ? '' : (E[f.name] || E.other);
  }
  function deixe(f) {
    var id = (f.id || f.name) + '-err', p = document.getElementById(id), m = lathos(f);
    if (!m) { if (p) p.remove(); f.removeAttribute('aria-invalid'); f.removeAttribute('aria-describedby'); return true; }
    if (!p) { p = document.createElement('p'); p.id = id; p.className = 'field-err'; f.insertAdjacentElement('afterend', p); }
    p.textContent = m; f.setAttribute('aria-invalid', 'true'); f.setAttribute('aria-describedby', id);
    return false;
  }
  function elegxosPedion(form) {
    var bad = Array.prototype.filter.call(form.elements, function (f) { return f.willValidate && f.type !== 'submit' && !deixe(f); });
    if (bad[0]) bad[0].focus();
    return !bad.length;
  }

  function init() {
    var form   = document.getElementById('clientContactForm');
    var status = document.getElementById('formStatus');
    if (!form) return;
    form.noValidate = true;
    form.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid')) deixe(e.target); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      if (GOOGLE_SCRIPT_URL.indexOf('YOUR_') === 0) { setStatus(status, T('notConfigured'), 'error'); return; }
      if (!elegxosPedion(form)) return;

      var btn = form.querySelector('[type="submit"]');
      var label = btn ? btn.textContent : '';
      if (btn) { btn.textContent = T('sending'); btn.disabled = true; }
      if (status) { status.textContent = ''; status.style.display = 'none'; }

      var ctrl  = window.AbortController ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, TIMEOUT_MS) : null;
      function done() { if (timer) clearTimeout(timer); if (btn) { btn.textContent = label; btn.disabled = false; } }

      var fd = new FormData(form);
      fd.append('_lang', (document.documentElement.lang || 'el').slice(0, 2));   // γλώσσα του αντιγράφου προς τον πελάτη
      var sel = form.querySelector('select[name="subject"]');   // το κείμενο της επιλογής, όχι ο κωδικός (value="4")
      if (sel && sel.selectedIndex > 0) fd.set('subject', sel.options[sel.selectedIndex].text.trim());
      fetch(GOOGLE_SCRIPT_URL, { method: 'POST', body: fd, signal: ctrl ? ctrl.signal : undefined })
        .then(function (res) { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
        .then(function (json) {
          if (!(json && json.result === 'success')) throw new Error((json && json.error) || 'unexpected response');
          setStatus(status, T('success'), 'success');
          form.reset();
          if (window.ccEvent) ccEvent('form_submit', { form_id: 'clientContactForm' });
          done();
        })
        .catch(function (err) {
          var kind = err && err.name === 'AbortError' ? 'timeout' : (err instanceof TypeError ? 'network' : 'error');
          setStatus(status, T(kind), 'error');
          done();
        });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

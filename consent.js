/* consent.js — GDPR Cookie Consent for vaiosliapis.gr
 * - Fires gtag consent signals: «Αποδοχή» = ΜΟΝΟ analytics_storage· τα διαφημιστικά
 *   (ad_storage, ad_user_data, ad_personalization) μένουν πάντα denied
 * - «Ρυθμίσεις cookies» στο υποσέλιδο ([data-cc-open]) ξανανοίγει τη μπάρα
 * - Stores choice in localStorage (no cookie needed)
 * - Supports Greek / English via html[lang]
 * - GA4 script is loaded only after consent is granted
 * -------------------------------------------------------- */

(function () {
    var STORAGE_KEY = 'liapis_consent';
    var GA_ID       = 'G-NJY2TERWEN';      /* Google Analytics 4 — ροή δεδομένων vaiosliapis.gr */

    /* Χωρίς αναγνωριστικό μέτρησης δεν υπάρχει τίποτα να συναινέσει κανείς: καμία μπάρα. */
    if (!GA_ID) return;

    /* ── helpers ── */
    function lang() {
        return (document.documentElement.lang || 'en').substring(0, 2);
    }

    var copy = {
        el: {
            title:  'Χρησιμοποιούμε cookies',
            body:   'Με τη συγκατάθεσή σας, το Google Analytics μετρά ανώνυμα πώς χρησιμοποιείται ο ιστότοπος. Χωρίς αυτήν δεν γίνεται καμία μέτρηση.',
            short:  'Cookies για ανώνυμη στατιστική (Google Analytics)',
            accept: 'Αποδοχή',
            reject: 'Απόρριψη',
        },
        en: {
            title:  'We use cookies',
            body:   'With your consent, Google Analytics measures anonymously how the site is used. Without it, nothing is measured.',
            short:  'Cookies for anonymous statistics (Google Analytics)',
            accept: 'Accept',
            reject: 'Decline',
        },
    };

    /* ── inject styles ── */
    var css = [
        '#cc-banner{',
        '  position:fixed;bottom:0;left:0;right:0;z-index:99999;',
        '  background:#0e0d0b;color:#f5f0e8;border-top:1px solid rgba(201,168,108,.35);',
        '  font-family:inherit,sans-serif;font-size:14px;line-height:1.5;',
        '  padding:18px 24px;display:flex;gap:16px;align-items:center;flex-wrap:wrap;',
        '  box-shadow:0 -2px 16px rgba(0,0,0,.35);',
        '}',
        '#cc-banner.cc-hidden{display:none}',
        '#cc-text{flex:1;min-width:200px}',
        '#cc-text strong{display:block;font-size:14px;margin-bottom:4px;color:#c9a86c}',
        '#cc-btns{display:flex;gap:10px;flex-shrink:0}',
        '#cc-accept,#cc-reject{',
        '  padding:12px 20px;min-height:44px;border:none;border-radius:4px;',
        '  font-size:14px;font-weight:600;cursor:pointer;transition:opacity .2s;',
        '}',
        '#cc-accept{background:#c9a86c;color:#0e0d0b}',
        '#cc-reject{background:transparent;color:#f5f0e8;border:1px solid rgba(245,240,232,.3)}',
        '#cc-accept:hover,#cc-reject:hover{opacity:.8}',
        '@media(max-width:768px){',
        '  #cc-banner{padding:14px 16px;gap:12px;font-size:14px}',
        '  #cc-text strong{font-size:14px}',
        '}',
        '.cc-short{display:none}',
        '@media(max-width:600px){',
        /* μία χαμηλή σειρά στο κινητό: δεν σκεπάζει τα κουμπιά της πρώτης οθόνης (ΜΗ-23, ΜΗ-145) */
        '  #cc-banner{flex-direction:row;flex-wrap:nowrap;align-items:center;padding:8px 12px;gap:10px;line-height:1.3}',
        '  #cc-text{min-width:0;font-size:12px}#cc-text strong,.cc-full{display:none}.cc-short{display:inline}',
        '  #cc-btns{gap:6px}#cc-accept,#cc-reject{padding:0 10px;min-height:44px;font-size:12.5px}',
        '}',
    ].join('');

    var styleEl = document.createElement('style');
    styleEl.textContent = css;
    document.head.appendChild(styleEl);

    /* ── build banner DOM ── */
    var t = copy[lang()] || copy.en;

    var banner = document.createElement('div');
    banner.id = 'cc-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', t.title);
    banner.innerHTML =
        '<div id="cc-text">' +
            '<strong>' + t.title + '</strong>' +
            '<span class="cc-full">' + t.body + '</span><span class="cc-short">' + t.short + '</span>' +
        '</div>' +
        '<div id="cc-btns">' +
            '<button id="cc-reject">' + t.reject + '</button>' +
            '<button id="cc-accept">' + t.accept + '</button>' +
        '</div>';

    /* ── gtag consent helpers ── */
    function gtagDeny() {
        if (typeof gtag === 'function') {
            gtag('consent', 'update', {
                analytics_storage:  'denied',
                ad_storage:         'denied',
                ad_user_data:       'denied',
                ad_personalization: 'denied',
            });
        }
        /* ανάκληση: σβήνουμε και τα cookies που είχε ήδη γράψει το GA */
        document.cookie.split(';').forEach(function (c) {
            var n = c.split('=')[0].trim();
            if (/^_ga/.test(n)) {
                ['', '; domain=' + location.hostname, '; domain=.' + location.hostname.replace(/^www\./, '')].forEach(function (d) {
                    document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
                });
            }
        });
    }

    function gtagGrant() {
        if (typeof gtag === 'function') {
            gtag('consent', 'update', {
                analytics_storage:  'granted',
                ad_storage:         'denied',
                ad_user_data:       'denied',
                ad_personalization: 'denied',
            });
        }
        /* load GA4 script now if not already present */
        if (GA_ID && !document.getElementById('ga4-script')) {
            var s = document.createElement('script');
            s.id    = 'ga4-script';
            s.async = true;
            s.src   = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
            document.head.appendChild(s);
            s.onload = function () {
                window.dataLayer = window.dataLayer || [];
                function gtag() { dataLayer.push(arguments); }
                window.gtag = gtag;
                gtag('js', new Date());
                gtag('config', GA_ID, { anonymize_ip: true, allow_google_signals: false, allow_ad_personalization_signals: false });
                fireQueuedEvents();
            };
        }
    }

    /* ── queued events ── */
    var _queue = [];

    function fireQueuedEvents() {
        if (typeof gtag !== 'function') return;
        _queue.forEach(function (ev) { gtag('event', ev.name, ev.params); });
        _queue = [];
    }

    /* Public helper — call from anywhere to safely send GA4 events.
     * Events are queued until consent is granted, then fired. */
    window.ccEvent = function (eventName, params) {
        var stored = localStorage.getItem(STORAGE_KEY);
        if (stored === 'granted' && typeof gtag === 'function') {
            gtag('event', eventName, params || {});
        } else if (stored !== 'denied') {
            _queue.push({ name: eventName, params: params || {} });
        }
    };

    /* ── συμβάντα ιστότοπου: κλήση και email ── */
    document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href^="tel:"], a[href^="mailto:"]');
        if (!a) return;
        var tel = a.getAttribute('href').indexOf('tel:') === 0;
        window.ccEvent(tel ? 'click_call' : 'click_email', { link_location: location.pathname });
    });

    /* ── dismiss ── */
    function dismiss(choice) {
        localStorage.setItem(STORAGE_KEY, choice);
        banner.classList.add('cc-hidden');
        document.body.style.paddingBottom = '';
        if (choice === 'granted') {
            gtagGrant();
        } else {
            gtagDeny();
        }
    }

    /* ── check existing choice ── */
    var stored = null;
    try { stored = localStorage.getItem(STORAGE_KEY); } catch (e) {}

    if (stored === 'granted') gtagGrant();
    else if (stored === 'denied') gtagDeny();

    /* ── εμφάνιση μπάρας: πρώτη επίσκεψη, ή «Ρυθμίσεις cookies» για αλλαγή γνώμης ── */
    function openBanner() {
        banner.classList.remove('cc-hidden');
        padForBanner();
        var b0 = document.getElementById('cc-reject');
        if (b0) b0.focus();
    }
    window.ccOpen = openBanner;
    document.addEventListener('click', function (e) {
        var el = e.target.closest && e.target.closest('[data-cc-open]');
        if (!el) return;
        e.preventDefault();
        openBanner();
    });

    document.body.appendChild(banner);
    if (stored === 'granted' || stored === 'denied') banner.classList.add('cc-hidden');

    /* Η μπάρα είναι position:fixed — χωρίς αυτό σκεπάζει το υποσέλιδο στο κινητό. */
    function padForBanner() {
        if (!banner.classList.contains('cc-hidden')) {
            document.body.style.paddingBottom = banner.offsetHeight + 'px';
        }
    }
    padForBanner();
    window.addEventListener('resize', padForBanner);

    /* Αλλαγή γλώσσας όσο η μπάρα είναι ανοιχτή: ξαναγράφεται στη νέα γλώσσα. */
    document.addEventListener('langchange', function () {
        var n = copy[lang()] || copy.en;
        banner.setAttribute('aria-label', n.title);
        var txt = document.getElementById('cc-text');
        if (txt) txt.innerHTML = '<strong>' + n.title + '</strong><span class="cc-full">' + n.body + '</span><span class="cc-short">' + n.short + '</span>';
        var ac = document.getElementById('cc-accept'), rj = document.getElementById('cc-reject');
        if (ac) ac.textContent = n.accept;
        if (rj) rj.textContent = n.reject;
        padForBanner();
    });

    document.getElementById('cc-accept').addEventListener('click', function () {
        dismiss('granted');
    });
    document.getElementById('cc-reject').addEventListener('click', function () {
        dismiss('denied');
    });

})();

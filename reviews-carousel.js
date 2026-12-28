/* reviews-carousel.js: οι αξιολογήσεις στο ίδιο καρουζέλ με τα «Νέα» (karouzel.js), με αντίθετη φορά.
   Σύρεται με δάχτυλο ή ποντίκι, σταματά στο άγγιγμα και εκτός οθόνης. */
(function () {
    'use strict';
    function init() {
        var track = document.getElementById('revTrack');
        if (!track || !window.Karouzel) return;
        track.classList.add('kar');
        window.Karouzel(track, { roi: 24, dir: -1 }, /^en/.test(document.documentElement.lang) ? 'Client reviews' : 'Αξιολογήσεις πελατών');
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

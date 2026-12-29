/* map-click.js — χάρτης Google. Με data-map-auto φορτώνει μόνος του λίγο πριν φανεί· χωρίς αυτό, με πάτημα.
   <div class="map-click" data-map-auto data-map-src="…" data-map-title="…"><a class="map-click-btn" href="…">διεύθυνση</a></div> */
(function () {
    'use strict';
    if (window.__PRERENDER) return;
    function load(box) {
        var f = document.createElement('iframe');
        f.src = box.getAttribute('data-map-src');
        f.title = box.getAttribute('data-map-title') || 'Χάρτης';
        f.referrerPolicy = 'no-referrer-when-downgrade';
        f.setAttribute('allowfullscreen', '');
        f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;display:block';
        box.appendChild(f);
        return f;
    }
    function mount(box) {
        if (!box || box.__mc) return; box.__mc = true;
        if (box.hasAttribute('data-map-auto')) {
            if (!('IntersectionObserver' in window)) { load(box); return; }
            var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); load(box); } }, { rootMargin: '700px 0px' });
            io.observe(box); return;
        }
        (box.querySelector('button') || box).addEventListener('click', function () { box.innerHTML = ''; load(box).focus(); });
    }
    function boot() { Array.prototype.forEach.call(document.querySelectorAll('[data-map-src]'), mount); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
    window.MapClick = { mount: mount };
})();

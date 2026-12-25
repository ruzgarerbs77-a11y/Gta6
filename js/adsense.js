(() => {
    'use strict';
    document.querySelectorAll('.pav-game-ad .adsbygoogle').forEach(unit => {
        if (unit.dataset.adRequested) return;
        unit.dataset.adRequested = '1';
        const request = () => {
            if (!unit.isConnected || unit.getBoundingClientRect().width < 1) return;
            try { (window.adsbygoogle = window.adsbygoogle || []).push({}); }
            catch { unit.closest('.pav-game-ad').hidden = true; }
        };
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver(entries => {
                if (!entries.some(entry => entry.isIntersecting)) return;
                observer.disconnect(); request();
            }, {rootMargin: '100px'});
            observer.observe(unit);
        } else request();
    });
    document.querySelectorAll('[data-ad-preferences]').forEach(button => {
        button.hidden = true;
        window.googlefc = window.googlefc || {};
        window.googlefc.callbackQueue = window.googlefc.callbackQueue || [];
        window.googlefc.callbackQueue.push({'CONSENT_API_READY': () => {
            button.hidden = typeof window.googlefc.showRevocationMessage !== 'function';
        }});
        button.addEventListener('click', () => {
            window.googlefc.callbackQueue.push({'CONSENT_API_READY': () => {
                if (typeof window.googlefc.showRevocationMessage === 'function') window.googlefc.showRevocationMessage();
            }});
        });
    });
})();

(function() {
    function init(slider) {
        if (!slider) return;
        const track = slider.querySelector('.track');
        if (!track) return;
        const prev = slider.querySelector('#prev');
        const next = slider.querySelector('#next');
        const dotsEl = slider.querySelector('.dots');
        const cards = Array.from(track.children);

        let index = 0;
        let isDown = false;
        let startX = 0,
            currentX = 0,
            lastTranslate = 0;
        const mode = slider.dataset.mode || 'full';
        const autoplay = slider.dataset.autoplay === '1';

        function columns() {
            const w = slider.clientWidth;
            // heuristic similar to index.html
            if (w >= 960) return 2;
            if (w >= 640) return 2;
            return 1;
        }

        function stepWidth() {
            if (mode === 'partial') {
                const card = track.querySelector('.card, .slide, *');
                if (card) {
                    return card.clientWidth + gap();
                }
            }
            return slider.clientWidth;
        }

        function gap() {
            // approximate using positions
            if (cards.length >= 2) {
                const r0 = cards[0].getBoundingClientRect();
                const r1 = cards[1].getBoundingClientRect();
                return Math.max(0, (r1.left - r0.left) - cards[0].clientWidth);
            }
            return 14;
        }

        function maxIndex() {
            if (mode === 'partial') {
                const col = columns();
                return Math.max(0, cards.length - col);
            }
            return Math.max(0, cards.length - 1);
        }

        function update() {
            const translate = -index * stepWidth();
            track.style.transition = 'transform .45s cubic-bezier(.22,.61,.36,1)';
            track.style.transform = `translateX(${translate}px)`;
            lastTranslate = translate;
            if (dotsEl) {
                dotsEl.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === index));
            }
        }

        function goTo(i) {
            index = Math.min(Math.max(i, 0), maxIndex());
            update();
        }

        function buildDots() {
            if (!dotsEl) return;
            dotsEl.innerHTML = '';
            const pages = maxIndex() + 1;
            for (let i = 0; i < pages; i++) {
                const d = document.createElement('button');
                d.className = 'dot';
                d.setAttribute('aria-label', `Sayfa ${i+1}`);
                d.addEventListener('click', () => goTo(i));
                dotsEl.appendChild(d);
            }
        }

        if (prev) prev.addEventListener('click', () => goTo(index - 1));
        if (next) next.addEventListener('click', () => goTo(index + 1));

        function onDown(x) {
            isDown = true;
            startX = x;
            currentX = x;
            track.style.transition = 'none';
        }

        function onMove(x) {
            if (!isDown) return;
            currentX = x;
            const delta = currentX - startX;
            track.style.transform = `translateX(${lastTranslate + delta}px)`;
        }

        function onUp() {
            if (!isDown) return;
            isDown = false;
            const delta = currentX - startX;
            const th = stepWidth() * 0.12;
            if (Math.abs(delta) > th) {
                if (delta < 0) goTo(index + 1);
                else goTo(index - 1);
            } else {
                track.style.transition = 'transform .35s ease';
                track.style.transform = `translateX(${lastTranslate}px)`;
            }
        }

        track.addEventListener('pointerdown', e => { track.setPointerCapture(e.pointerId);
            onDown(e.clientX); });
        track.addEventListener('pointermove', e => onMove(e.clientX));
        track.addEventListener('pointerup', onUp);
        track.addEventListener('pointercancel', onUp);
        track.addEventListener('dragstart', e => e.preventDefault());

        let autoTimer = null;

        function startAuto() {
            if (!autoplay) return;
            stopAuto();
            autoTimer = setInterval(() => {
                if (document.hidden) return;
                if (index >= maxIndex()) index = -1;
                goTo(index + 1);
            }, 4000);
        }

        function stopAuto() { if (autoTimer) clearInterval(autoTimer); }

        slider.addEventListener('mouseenter', stopAuto);
        slider.addEventListener('mouseleave', startAuto);
        window.addEventListener('resize', () => { buildDots();
            goTo(index); });

        buildDots();
        goTo(0);
        startAuto();
    }

    // Initialize all sliders marked with data-shared="1"
    document.addEventListener('DOMContentLoaded', () => {
        document.querySelectorAll('.slider[data-shared="1"]').forEach(init);
    });
})();
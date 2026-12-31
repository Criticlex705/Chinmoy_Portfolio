/* ==========================================================================
   Chinmoy Kalita — portfolio interactions
   - #field: cursor-stirred particle "flow field" hero (the AXON signature,
     re-tuned to read as a thermal contour)
   - header scroll state, mobile menu, IST clock, scroll reveals
   ========================================================================== */

(function () {
    'use strict';

    // Marks that JS is live: reveal-hidden styles only apply under html.js,
    // so a JS failure never leaves content invisible.
    document.documentElement.classList.add('js');

    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    /* ------------------------------------------------------------------ */
    /* 1. Particle field                                                  */
    /* ------------------------------------------------------------------ */

    var canvas = document.getElementById('field');
    if (canvas && canvas.getContext) {
        var ctx = canvas.getContext('2d');
        var dpr = 1;
        var W = 0, H = 0;

        // Pointer influence.
        var px = -9999, py = -9999, pointerActive = false;

        var mobile = window.innerWidth < 860;
        var COUNT = mobile ? 1400 : Math.min(2600, Math.round((window.innerWidth * window.innerHeight) / 560));

        var parts = [];
        // Set by the particle-field block; invoked from the single window
        // resize handler so the reseed and the menu-close share one listener.
        var fieldResize = null;

        function seedParts() {
            parts.length = 0;
            // A bent, hollow ring with one large opening and softer lobes —
            // traced parametrically so the cloud reads as a contour/flow form.
            for (var i = 0; i < COUNT; i++) {
                var t = (i / COUNT) * Math.PI * 2;
                var ring = 0.62 + 0.10 * Math.sin(t * 2 + 0.5);
                var spread = (Math.random() - 0.5) * 0.34;
                var gx = Math.cos(t) * ring + (-Math.sin(t)) * spread;
                var gy = Math.sin(t) * ring * 0.82 + Math.cos(t) * spread; // squashed

                // big opening on the lower-left: thin out that sector
                var ang = Math.atan2(gy, gx);
                var open = 1 - 0.82 * Math.exp(-Math.pow((ang - (Math.PI * 0.78)) / 0.38, 2));

                parts.push({
                    hx: gx,
                    hy: gy,
                    x: (Math.random() - 0.5) * 2 + 0.5,
                    y: (Math.random() - 0.5) * 2 + 0.5,
                    vx: 0,
                    vy: 0,
                    size: (mobile ? 1.6 : 2.0) * (0.5 + Math.random() * 1.1),
                    seed: Math.random() * Math.PI * 2,
                    speed: 0.35 + Math.random() * 0.6,
                    ember: Math.random() < 0.11,
                    open: open,
                    alpha: 0.16 + Math.random() * 0.45
                });
            }
        }

        function layout() {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            W = canvas.clientWidth;
            H = canvas.clientHeight;
            canvas.width = Math.round(W * dpr);
            canvas.height = Math.round(H * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        // Desktop: cloud sits right of the copy (centre-right). Mobile: cloud
        // moves into the top of the hero and reads as ambient glow above the text.
        function cloudCenter() {
            if (mobile) {
                // ambient signature in the upper third; copy anchors the bottom
                return { cx: W * 0.5, cy: H * 0.30, R: Math.min(W, H) * 0.34 };
            }
            return { cx: W * 0.62, cy: H * 0.46, R: Math.min(W, H) * 0.30 };
        }

        var time = 0;

        function step(dt) {
            time += dt;
            var c = cloudCenter();
            var spring = 0.045;
            var drag = 0.90;
            var R = c.R;

            for (var i = 0; i < parts.length; i++) {
                var p = parts[i];

                // home position with slow breathing + individual drift
                var breath = 1 + 0.05 * Math.sin(time * 0.5 * p.speed + p.seed);
                var drift = 0.05 * p.speed;
                var hx = p.hx * breath * R * (1 + 0.06 * Math.sin(time * p.speed * 0.4 + p.seed * 2)) + Math.sin(time * 0.7 * p.speed + p.seed) * drift * R;
                var hy = p.hy * breath * R * (1 + 0.06 * Math.cos(time * p.speed * 0.5 + p.seed)) + Math.cos(time * 0.6 * p.speed + p.seed * 1.3) * drift * R;

                var tx = c.cx + hx;
                var ty = c.cy + hy;

                p.vx = (p.vx + (tx - p.x) * spring) * drag;
                p.vy = (p.vy + (ty - p.y) * spring) * drag;

                // pointer repulsion (screen space)
                if (pointerActive) {
                    var dx = p.x - px;
                    var dy = p.y - py;
                    var d2 = dx * dx + dy * dy;
                    var reach = mobile ? 90 : 150;
                    if (d2 < reach * reach && d2 > 0.01) {
                        var d = Math.sqrt(d2);
                        var f = (1 - d / reach) * (mobile ? 2.2 : 3.4);
                        p.vx += (dx / d) * f;
                        p.vy += (dy / d) * f;
                    }
                }

                p.x += p.vx;
                p.y += p.vy;
            }
        }

        function draw() {
            ctx.clearRect(0, 0, W, H);
            ctx.globalCompositeOperation = 'lighter';
            for (var i = 0; i < parts.length; i++) {
                var p = parts[i];
                var speed = Math.min(1, (p.vx * p.vx + p.vy * p.vy) / 60);
                // base: warm white; embers: amber. Stirred particles light up.
                var r, g, b, a;
                if (p.ember) {
                    r = 255; g = Math.round(150 + 70 * speed); b = Math.round(70 + 90 * speed);
                    a = p.alpha * 0.9 + speed * 0.35;
                } else {
                    r = 236; g = Math.round(225 + 30 * speed); b = Math.round(210 + 45 * speed);
                    a = p.alpha + speed * 0.4;
                }
                ctx.fillStyle = 'rgba(' + r + ',' + g + ',' + b + ',' + Math.min(1, a * p.open) + ')';
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, 6.2832);
                ctx.fill();
            }
            ctx.globalCompositeOperation = 'source-over';
        }

        var running = true;
        var last = performance.now();

        function loop(now) {
            if (!running) return;
            var dt = Math.min(0.05, (now - last) / 1000);
            last = now;
            if (reduceMotion.matches) {
                // static frame: everything settled at home, no animation
                var c = cloudCenter();
                for (var i = 0; i < parts.length; i++) {
                    var p = parts[i];
                    p.x = c.cx + p.hx * c.R;
                    p.y = c.cy + p.hy * c.R;
                }
                draw();
                requestAnimationFrame(loop);
                return;
            }
            step(dt);
            draw();
            requestAnimationFrame(loop);
        }

        seedParts();
        layout();
        fieldResize = function () {
            mobile = window.innerWidth < 860;
            COUNT = mobile ? 1400 : Math.min(2600, Math.round((window.innerWidth * window.innerHeight) / 560));
            seedParts();
            layout();
        };

        // Map the cursor into canvas-local space. getBoundingClientRect()
        // already accounts for the desktop #field translateX(14%), so the
        // "stirring" follows the pointer instead of firing 14% to the left.
        window.addEventListener('pointermove', function (e) {
            var r = canvas.getBoundingClientRect();
            px = e.clientX - r.left;
            py = e.clientY - r.top;
            pointerActive = true;
        }, { passive: true });
        window.addEventListener('pointerleave', function () { pointerActive = false; }, { passive: true });
        window.addEventListener('blur', function () { pointerActive = false; });

        document.addEventListener('visibilitychange', function () {
            running = !document.hidden;
            if (running) {
                last = performance.now();
                requestAnimationFrame(loop);
            }
        });

        requestAnimationFrame(loop);
    }

    /* ------------------------------------------------------------------ */
    /* 2. Header scroll state                                              */
    /* ------------------------------------------------------------------ */

    var head = document.getElementById('siteHead');
    function onScroll() {
        if (!head) return;
        head.classList.toggle('is-scrolled', window.scrollY > 24);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ------------------------------------------------------------------ */
    /* 3. Mobile menu                                                     */
    /* ------------------------------------------------------------------ */

    var menuBtn = document.getElementById('menuBtn');
    var mobileMenu = document.getElementById('mobileMenu');

    function setMenu(open) {
        document.body.classList.toggle('menu-open', open);
        if (menuBtn) {
            menuBtn.setAttribute('aria-expanded', String(open));
            menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        }
        document.body.style.overflow = open ? 'hidden' : '';
    }
    if (menuBtn && mobileMenu) {
        menuBtn.addEventListener('click', function () {
            setMenu(!document.body.classList.contains('menu-open'));
        });
        mobileMenu.querySelectorAll('a').forEach(function (a) {
            a.addEventListener('click', function () { setMenu(false); });
        });
        window.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') setMenu(false);
        });
    }

    /* Single window resize handler: reseed the particle field and, if the
       menu is open on desktop, close it. (fieldResize is null if no canvas.) */
    window.addEventListener('resize', function () {
        if (fieldResize) fieldResize();
        if (window.innerWidth > 860) setMenu(false);
    });

    /* ------------------------------------------------------------------ */
    /* 4. IST clock (hero status line)                                     */
    /* ------------------------------------------------------------------ */

    var clock = document.getElementById('clock');
    if (clock) {
        var fmt = new Intl.DateTimeFormat('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
            timeZone: 'Asia/Kolkata'
        });
        var tick = function () {
            clock.textContent = 'IST ' + fmt.format(new Date());
        };
        tick();
        setInterval(tick, 30000);
    }

    /* ------------------------------------------------------------------ */
    /* 5. Scroll reveals                                                   */
    /* ------------------------------------------------------------------ */

    var reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && !reduceMotion.matches) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) {
                    en.target.classList.add('is-in');
                    io.unobserve(en.target);
                }
            });
        }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });
        reveals.forEach(function (el) {
            var d = el.getAttribute('data-d');
            if (d) el.style.setProperty('--d', d);
            io.observe(el);
        });
    } else {
        reveals.forEach(function (el) { el.classList.add('is-in'); });
    }
})();

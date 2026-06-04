/* =====================================================
   ShopNest — Shared application helpers
   Header rendering, formatting, flash messages, validation
   ===================================================== */

const App = (function () {
    'use strict';

    const CURRENCY = 'AUD $';

    // ----- Output escaping (XSS prevention) -----
    function escapeHtml(str) {
        if (str === null || str === undefined) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function price(n) {
        return CURRENCY + Number(n).toFixed(2);
    }

    function validEmail(e) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
    }

    // ----- Query string helpers -----
    function getQueryParam(name) {
        return new URLSearchParams(window.location.search).get(name);
    }

    // ----- Flash messages (sessionStorage so they survive a single redirect) -----
    function setFlash(type, msg) {
        const flashes = JSON.parse(sessionStorage.getItem('shopnest_flash') || '[]');
        flashes.push({ type, msg });
        sessionStorage.setItem('shopnest_flash', JSON.stringify(flashes));
    }
    function renderFlash(containerId) {
        const flashes = JSON.parse(sessionStorage.getItem('shopnest_flash') || '[]');
        sessionStorage.removeItem('shopnest_flash');
        if (flashes.length === 0) return;
        const container = document.getElementById(containerId) || document.querySelector('main.container');
        if (!container) return;
        const html = flashes.map(f => {
            const cls = f.type === 'error' ? 'alert-error'
                      : f.type === 'info'  ? 'alert-info' : 'alert-success';
            return '<div class="alert ' + cls + '">' + escapeHtml(f.msg) + '</div>';
        }).join('');
        container.insertAdjacentHTML('afterbegin', html);
    }
    function showInlineAlert(containerId, type, msg) {
        const c = document.getElementById(containerId);
        if (!c) return;
        const cls = type === 'error' ? 'alert-error' : 'alert-success';
        c.innerHTML = '<div class="alert ' + cls + '">' + escapeHtml(msg) + '</div>';
    }

    // ----- Auth guards -----
    function requireLogin() {
        const session = DB.getSession();
        if (!session) {
            setFlash('error', 'Please log in to continue.');
            window.location.href = 'login.html';
            return null;
        }
        return session;
    }
    function requireAdmin() {
        const session = DB.getSession();
        if (!session || session.role !== 'admin') {
            setFlash('error', 'Admin access required.');
            window.location.href = '../login.html';
            return null;
        }
        return session;
    }

    // ----- Header rendering -----
    function renderHeader(pathPrefix) {
        pathPrefix = pathPrefix || '';
        const session = DB.getSession();
        const cartCount = DB.cartCount();

        const navItems = [
            '<a href="' + pathPrefix + 'index.html">Home</a>',
            '<a href="' + pathPrefix + 'products.html">Shop</a>'
        ];
        if (session) {
            navItems.push('<a href="' + pathPrefix + 'account.html">My Account</a>');
            if (session.role === 'admin') {
                navItems.push('<a href="' + pathPrefix + 'admin/index.html" class="nav-admin">Admin</a>');
            }
            navItems.push('<a href="' + pathPrefix + 'logout.html">Logout</a>');
        } else {
            navItems.push('<a href="' + pathPrefix + 'login.html">Login</a>');
            navItems.push('<a href="' + pathPrefix + 'register.html">Register</a>');
        }
        navItems.push(
            '<a href="' + pathPrefix + 'cart.html" class="cart-link">🛒 Cart' +
            (cartCount > 0 ? '<span class="cart-badge">' + cartCount + '</span>' : '') +
            '</a>'
        );

        return `
        <header class="site-header">
            <div class="container nav-wrapper">
                <a href="${pathPrefix}index.html" class="logo">
                    <span class="logo-mark">SN</span> ShopNest
                </a>
                <button class="nav-toggle" aria-label="Toggle menu"
                        onclick="document.getElementById('mainNav').classList.toggle('open')">☰</button>
                <nav id="mainNav" class="main-nav">
                    ${navItems.join('\n')}
                </nav>
            </div>
        </header>`;
    }

    function renderFooter(pathPrefix) {
        pathPrefix = pathPrefix || '';
        const session = DB.getSession();
        return `
        <footer class="site-footer">
            <div class="container footer-grid">
                <div>
                    <h4>ShopNest</h4>
                    <p>Australia's friendly online retailer for electronics, fashion, books, and more. Delivered fast across all states.</p>
                </div>
                <div>
                    <h4>Shop</h4>
                    <ul>
                        <li><a href="${pathPrefix}products.html">All Products</a></li>
                        <li><a href="${pathPrefix}products.html?cat=electronics">Electronics</a></li>
                        <li><a href="${pathPrefix}products.html?cat=fashion">Fashion</a></li>
                        <li><a href="${pathPrefix}products.html?cat=books">Books</a></li>
                    </ul>
                </div>
                <div>
                    <h4>Account</h4>
                    <ul>
                        ${session
                            ? `<li><a href="${pathPrefix}account.html">My Orders</a></li>
                               <li><a href="${pathPrefix}logout.html">Logout</a></li>`
                            : `<li><a href="${pathPrefix}login.html">Sign In</a></li>
                               <li><a href="${pathPrefix}register.html">Create Account</a></li>`}
                        <li><a href="${pathPrefix}cart.html">View Cart</a></li>
                    </ul>
                </div>
                <div>
                    <h4>Contact</h4>
                    <p>📧 support@shopnest.local<br>
                    📞 +61 2 9000 0000<br>
                    🏬 Sydney, NSW, Australia</p>
                </div>
            </div>
            <div class="footer-bottom">
                <p>&copy; ${new Date().getFullYear()} ShopNest — ICT502 Assessment 3 demonstration project.
                Built with HTML5, CSS3 &amp; JavaScript.</p>
            </div>
        </footer>`;
    }

    function injectChrome(pathPrefix) {
        pathPrefix = pathPrefix || '';
        const headerEl = document.getElementById('site-header');
        const footerEl = document.getElementById('site-footer');
        if (headerEl) headerEl.outerHTML = renderHeader(pathPrefix);
        if (footerEl) footerEl.outerHTML = renderFooter(pathPrefix);
    }

    // ----- Generic form validator -----
    // Each rule: { name, required, type:'email'|'min'|'match', min, match, label }
    function validateForm(form, rules) {
        // Clear old errors
        form.querySelectorAll('.form-error').forEach(e => e.remove());
        form.querySelectorAll('input, select, textarea').forEach(f => f.style.borderColor = '');

        const data = {};
        let ok = true;

        rules.forEach(rule => {
            const field = form.querySelector('[name="' + rule.name + '"]');
            if (!field) return;
            const v = (field.value || '').trim();
            data[rule.name] = v;

            const fail = (msg) => {
                ok = false;
                const span = document.createElement('span');
                span.className = 'form-error';
                span.textContent = msg;
                field.parentNode.appendChild(span);
                field.style.borderColor = '#dc2626';
            };

            if (rule.required && !v) { fail((rule.label || 'This field') + ' is required.'); return; }
            if (rule.type === 'email' && v && !validEmail(v)) { fail('Please enter a valid email address.'); return; }
            if (rule.min && v.length < rule.min) { fail('Minimum ' + rule.min + ' characters.'); return; }
            if (rule.match) {
                const other = form.querySelector('[name="' + rule.match + '"]');
                if (other && other.value !== v) { fail('Values do not match.'); return; }
            }
            if (rule.type === 'number' && v && (isNaN(+v) || +v < (rule.minVal ?? 0))) {
                fail('Please enter a valid number.'); return;
            }
        });

        return ok ? data : null;
    }

    return {
        CURRENCY,
        escapeHtml, e: escapeHtml, // alias
        price,
        validEmail,
        getQueryParam,
        setFlash, renderFlash, showInlineAlert,
        requireLogin, requireAdmin,
        renderHeader, renderFooter, injectChrome,
        validateForm
    };
})();

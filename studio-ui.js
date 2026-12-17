/* Shared Precision Studio UI Controller (Theme Sync, Mobile Menu, Scroll Progress, Code Highlight) */
(function () {
    const KEY = 'as_studio_theme';

    function applyTheme(mode) {
        const html = document.documentElement;
        if (mode === 'dark') {
            html.setAttribute('data-theme', 'dark');
        } else {
            html.removeAttribute('data-theme');
        }
        const metaTheme = document.querySelector('meta[name="theme-color"]');
        if (metaTheme) metaTheme.setAttribute('content', mode === 'dark' ? '#0b1120' : '#f6f8fc');

        document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
            const label = btn.querySelector('.theme-label-txt');
            const icon = btn.querySelector('.theme-icon');
            if (mode === 'dark') {
                if (label) label.textContent = 'Aydınlık Stüdyo';
                if (icon) icon.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>';
            } else {
                if (label) label.textContent = 'Gece Modu';
                if (icon) icon.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
            }
        });
    }

    window.toggleStudioTheme = function () {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const next = isDark ? 'light' : 'dark';
        try { localStorage.setItem(KEY, next); } catch (e) {}
        applyTheme(next);
    };

    window.toggleMobDrawer = function () {
        const d = document.getElementById('mobNavDrawer');
        if (d) d.classList.toggle('open');
    };

    window.studioEscHtml = function (str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    };

    window.studioFormatInline = function (str) {
        return window.studioEscHtml(str)
            .replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>')
            .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    };

    window.highlightCodeLine = function (line) {
        let commentIdx = -1;
        let inStr = false;
        for (let i = 0; i < line.length - 1; i++) {
            if (line[i] === '"' && line[i - 1] !== '\\') inStr = !inStr;
            if (!inStr && ((line[i] === '/' && line[i + 1] === '/') || (line[i] === '-' && line[i + 1] === '-'))) {
                commentIdx = i;
                break;
            }
        }
        let codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
        let commPart = commentIdx >= 0 ? line.slice(commentIdx) : '';

        const strings = [];
        codePart = codePart.replace(/"(?:\\.|[^"\\])*"/g, m => {
            strings.push(m);
            return '___S' + (strings.length - 1) + '___';
        });

        codePart = window.studioEscHtml(codePart);
        if (/^\s*#\w+/.test(codePart)) {
            codePart = codePart.replace(/^(\s*#\w+)/, '<span class="tok-pp">$1</span>');
        }
        codePart = codePart.replace(
            /\b(void|int|long|unsigned|float|double|bool|char|byte|uint8_t|uint16_t|uint32_t|uint64_t|int16_t|int32_t|size_t|const|static|struct|typedef|if|else|for|while|return|true|false|HIGH|LOW|INPUT|OUTPUT|INPUT_PULLUP|String|SELECT|FROM|WHERE|GROUP|BY|ORDER|DESC|WITH|AS|CREATE|INDEX|ON|AND|INTERVAL|DAY|FORCE|COUNT|AVG|MAX|SUM|ROUND|CASE|WHEN|THEN|END|INSERT|INTO|VALUES|import|def|local|function|then|end|macro_command)\b/g,
            '<span class="tok-kw">$1</span>'
        );
        codePart = codePart.replace(/\b(0x[0-9A-Fa-f]+|\d+(?:\.\d+)?f?)\b/g, '<span class="tok-num">$1</span>');
        codePart = codePart.replace(/___S(\d+)___/g, (_, idx) => '<span class="tok-str">' + window.studioEscHtml(strings[Number(idx)]) + '</span>');

        if (commPart) {
            codePart += '<span class="tok-com">' + window.studioEscHtml(commPart) + '</span>';
        }
        return codePart || ' ';
    };

    window.addEventListener('DOMContentLoaded', () => {
        let saved = 'light';
        try { saved = localStorage.getItem(KEY) || 'light'; } catch (e) {}
        applyTheme(saved);

        const bar = document.getElementById('scroll-progress');
        if (bar) {
            window.addEventListener('scroll', () => {
                const h = document.documentElement;
                const pct = (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) * 100;
                bar.style.width = pct + '%';
            }, { passive: true });
        }
    });
})();

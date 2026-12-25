/* ==========================================================================
   Liyuu · 黎狱 — 非官方应援主页交互
   模块：导航 / 滚动进度 / 入场动画 / 经历时间线 / 背景音乐 /
         图片灯箱 / 应援便笺（localStorage） / 轻提示
   ========================================================================== */
(function () {
    'use strict';

    // 提前标记 JS 可用，让 CSS 可以安全地启用入场动画（脚本失效时内容仍可见）。
    document.documentElement.classList.add('js');

    const $ = (selector, scope = document) => scope.querySelector(selector);
    const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /**
     * 仅拦截明显不安全的协议；相对路径与 http(s) 链接都允许。
     */
    function isUnsafeUrl(url) {
        return /^\s*(?:javascript|data|vbscript|file):/i.test(url);
    }

    /**
     * 初始化全站唯一的轻提示。
     */
    function createToast() {
        const toast = $('#toast');
        let timer = null;

        return function showToast(message) {
            if (!toast) return;
            window.clearTimeout(timer);
            toast.textContent = message;
            toast.classList.add('is-visible');
            timer = window.setTimeout(() => {
                toast.classList.remove('is-visible');
            }, 2800);
        };
    }

    /* ----------------------------------------------------------------------
       生日倒计时
       ---------------------------------------------------------------------- */
    function initBirthday() {
        const widget = $('#birthday');
        if (!widget) return;

        const countdown = $('#birthday-countdown');
        const days = $('#birthday-days');
        const today = $('#birthday-today');
        const dayMs = 24 * 60 * 60 * 1000;
        const beijingOffset = 8 * 60 * 60 * 1000;
        let timer;

        function update() {
            // 把北京时间（UTC+8）映射到 UTC 日期，避免受设备时区和夏令时影响。
            const now = Date.now() + beijingOffset;
            const midnight = Math.floor(now / dayMs) * dayMs;
            const year = new Date(now).getUTCFullYear();
            let birthday = Date.UTC(year, 0, 9);
            if (birthday < midnight) birthday = Date.UTC(year + 1, 0, 9);

            const remaining = (birthday - midnight) / dayMs;
            days.textContent = String(remaining);
            countdown.hidden = remaining === 0;
            today.hidden = remaining !== 0;
            widget.hidden = false;

            window.clearTimeout(timer);
            timer = window.setTimeout(update, midnight + dayMs - now);
        }

        function setExpanded(expanded) {
            widget.setAttribute('aria-expanded', String(expanded));
            widget.title = expanded ? '收起生日倒计时' : '展开生日倒计时';
            if (expanded) widget.removeAttribute('aria-label');
            else widget.setAttribute('aria-label', widget.title);
        }

        // 窄屏为播放器留出空间，点击蛋糕仍可展开倒计时。
        setExpanded(!window.matchMedia('(max-width: 600px)').matches);
        widget.addEventListener('click', () => {
            setExpanded(widget.getAttribute('aria-expanded') !== 'true');
        });

        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) update();
        });
        window.addEventListener('pageshow', update);
        update();
    }

    /* ----------------------------------------------------------------------
       移动端导航
       ---------------------------------------------------------------------- */
    function initNavigation() {
        const header = $('#site-header');
        const toggle = $('.nav-toggle');
        const nav = $('#site-nav');
        const backdrop = $('#nav-backdrop');
        if (!header || !toggle || !nav) return;

        const mobileQuery = window.matchMedia('(max-width: 980px)');

        function setOpen(isOpen, restoreFocus = false) {
            nav.classList.toggle('is-open', isOpen);
            toggle.classList.toggle('is-active', isOpen);
            toggle.setAttribute('aria-expanded', String(isOpen));
            toggle.setAttribute('aria-label', isOpen ? '关闭导航菜单' : '打开导航菜单');
            header.classList.toggle('is-menu-open', isOpen);
            document.body.classList.toggle('nav-open', isOpen);
            if (backdrop) backdrop.classList.toggle('is-open', isOpen);
            if (!isOpen && restoreFocus) toggle.focus();
        }

        toggle.addEventListener('click', () => {
            setOpen(!nav.classList.contains('is-open'));
        });

        nav.addEventListener('click', (event) => {
            if (event.target.closest('a')) setOpen(false);
        });

        if (backdrop) {
            backdrop.addEventListener('click', () => setOpen(false));
        }

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && nav.classList.contains('is-open')) {
                setOpen(false, true);
            }
        });

        if (typeof mobileQuery.addEventListener === 'function') {
            mobileQuery.addEventListener('change', (event) => {
                if (!event.matches) setOpen(false);
            });
        } else if (typeof mobileQuery.addListener === 'function') {
            mobileQuery.addListener((event) => {
                if (!event.matches) setOpen(false);
            });
        }
    }

    /* ----------------------------------------------------------------------
       入场动画
       ---------------------------------------------------------------------- */
    function initReveal() {
        const revealElements = $$('.reveal');
        if (!revealElements.length) return;

        if (prefersReducedMotion || !('IntersectionObserver' in window)) {
            revealElements.forEach((element) => element.classList.add('is-visible'));
            return;
        }

        const observer = new IntersectionObserver((entries, instance) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                instance.unobserve(entry.target);
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -5% 0px'
        });

        revealElements.forEach((element) => observer.observe(element));
    }

    /* ----------------------------------------------------------------------
       滚动进度条 / 页头状态 / 导航高亮
       ---------------------------------------------------------------------- */
    function initScrollUI() {
        const header = $('#site-header');
        const progressBar = $('#page-progress-bar');
        const navLinks = $$('.nav__link');
        const sections = $$('main section[id]');
        let ticking = false;

        function update() {
            ticking = false;

            const scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;

            if (header) {
                header.classList.toggle('is-scrolled', scrollTop > 14);
            }

            if (progressBar) {
                const scrollable = document.documentElement.scrollHeight - window.innerHeight;
                const ratio = scrollable > 0 ? Math.min(1, Math.max(0, scrollTop / scrollable)) : 0;
                progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
            }

            if (navLinks.length && sections.length) {
                const headerHeight = header ? header.offsetHeight : 80;
                const probe = scrollTop + headerHeight + 120;
                let currentId = sections[0].id;

                sections.forEach((section) => {
                    const top = section.getBoundingClientRect().top + scrollTop;
                    if (top <= probe) currentId = section.id;
                });

                navLinks.forEach((link) => {
                    const active = link.getAttribute('href') === `#${currentId}`;
                    link.classList.toggle('is-active', active);
                    if (active) {
                        link.setAttribute('aria-current', 'location');
                    } else {
                        link.removeAttribute('aria-current');
                    }
                });
            }
        }

        function requestUpdate() {
            if (ticking) return;
            ticking = true;
            window.requestAnimationFrame(update);
        }

        window.addEventListener('scroll', requestUpdate, { passive: true });
        window.addEventListener('resize', requestUpdate);
        window.addEventListener('load', requestUpdate);
        update();
    }

    /* ----------------------------------------------------------------------
       时间线的滚动进度
       ---------------------------------------------------------------------- */
    function initTimeline() {
        const timeline = $('#timeline');
        if (!timeline) return;

        let ticking = false;

        function update() {
            ticking = false;
            const rect = timeline.getBoundingClientRect();
            const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
            const raw = (viewportHeight * 0.62 - rect.top) / Math.max(rect.height, 1);
            const progress = Math.min(1, Math.max(0, raw));
            timeline.style.setProperty('--timeline-progress', progress.toFixed(3));
        }

        function requestUpdate() {
            if (ticking) return;
            ticking = true;
            window.requestAnimationFrame(update);
        }

        window.addEventListener('scroll', requestUpdate, { passive: true });
        window.addEventListener('resize', requestUpdate);
        update();
    }

    /* ----------------------------------------------------------------------
       音乐播放
       ---------------------------------------------------------------------- */
    function initMusic(showToast) {
        const audio = $('#bg-music');
        if (!audio) return;

        const toggle = $('.music-player__toggle');
        const icon = $('use', toggle);
        const status = $('#music-status');
        const seek = $('#music-seek');
        const time = $('#music-time');

        function formatTime(seconds) {
            return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
        }

        function updateProgress() {
            const ready = Number.isFinite(audio.duration) && audio.duration > 0;
            seek.disabled = !ready;
            if (ready) {
                seek.max = Math.ceil(audio.duration);
                seek.value = Math.floor(audio.currentTime);
                seek.setAttribute('aria-valuetext', formatTime(audio.currentTime) + ' / ' + formatTime(audio.duration));
            }
            time.textContent = formatTime(audio.currentTime);
        }

        function updateState() {
            const playing = !audio.paused && !audio.ended;
            toggle.classList.toggle('is-playing', playing);
            toggle.setAttribute('aria-label', (playing ? '暂停' : '播放') + '《倒映眼底的彩》');
            icon.setAttribute('href', playing ? '#icon-pause' : '#icon-play');
            status.textContent = playing ? '播放中' : audio.ended ? '重新播放' : '已暂停';
        }

        function showError() {
            updateState();
            status.textContent = '无法播放';
            showToast('请检查《倒映眼底的彩》音频文件，或使用支持 FLAC 的浏览器。');
        }

        async function play() {
            try {
                await audio.play();
            } catch (error) {
                if (error.name === 'NotAllowedError') {
                    status.textContent = '点击播放';
                } else if (error.name !== 'AbortError') {
                    showError();
                }
            }
        }

        toggle.addEventListener('click', () => {
            if (audio.paused) play();
            else audio.pause();
        });
        seek.addEventListener('input', () => {
            audio.currentTime = Math.min(seek.valueAsNumber, audio.duration);
            updateProgress();
        });
        ['play', 'pause', 'ended'].forEach(event => audio.addEventListener(event, updateState));
        ['durationchange', 'timeupdate'].forEach(event => audio.addEventListener(event, updateProgress));
        audio.addEventListener('error', showError);

        audio.controls = false;
        toggle.hidden = false;
        $('.music-player__details').hidden = false;
        updateProgress();
        play();
    }

    /* ----------------------------------------------------------------------
       影像卡片：图片灯箱 + 视频 / 图片链接占位提示
       ---------------------------------------------------------------------- */
    function initMedia(showToast) {
        const dialog = $('#lightbox');
        if (!dialog) return;

        const image = $('#lightbox-image');
        const titleElement = $('#lightbox-title');
        const captionElement = $('#lightbox-caption');
        const closeButton = $('.lightbox__close', dialog);
        const mediaCards = $$('.moment[data-media-type]');

        function openDialog() {
            if (typeof dialog.showModal === 'function') {
                if (!dialog.open) dialog.showModal();
            } else {
                dialog.setAttribute('open', '');
            }
        }

        function closeDialog() {
            if (typeof dialog.close === 'function') {
                dialog.close();
            } else {
                dialog.removeAttribute('open');
            }
        }

        mediaCards.forEach((card) => {
            card.addEventListener('click', () => {
                const type = card.dataset.mediaType || 'image';
                const source = (card.dataset.src || '').trim();
                const title = card.dataset.title || '未命名影像';

                if (!source) {
                    showToast(type === 'video'
                        ? `「${title}」的视频链接还没有填上。`
                        : `「${title}」的图片链接还没有填上。`);
                    return;
                }

                if (isUnsafeUrl(source)) {
                    showToast('这个媒体链接似乎无效，请检查后再试。');
                    return;
                }

                if (type === 'video') {
                    window.open(source, '_blank', 'noopener,noreferrer');
                    return;
                }

                if (!image || !titleElement || !captionElement) return;

                image.src = source;
                image.alt = title;
                titleElement.textContent = title;
                captionElement.textContent = card.dataset.caption || '';
                captionElement.hidden = !captionElement.textContent;
                openDialog();
            });
        });

        if (closeButton) {
            closeButton.addEventListener('click', closeDialog);
        }

        dialog.addEventListener('click', (event) => {
            // 点击 dialog 本身（而不是内部内容）视为点击遮罩。
            if (event.target === dialog) closeDialog();
        });

        dialog.addEventListener('close', () => {
            if (image) {
                image.removeAttribute('src');
                image.alt = '';
            }
            if (titleElement) titleElement.textContent = '';
            if (captionElement) captionElement.textContent = '';
        });
    }

    /* ----------------------------------------------------------------------
       应援便笺：localStorage 持久化（失败时退回内存模式）
       ---------------------------------------------------------------------- */
    function initNotes(showToast) {
        const form = $('#note-form');
        if (!form) return;

        const nameInput = $('#note-name');
        const messageInput = $('#note-message');
        const charCount = $('#note-charcount');
        const notesList = $('#notes-list');
        const emptyState = $('#notes-empty');
        const countLabel = $('#notes-count');
        const maxNotes = 40;
        const storageKey = 'liyuu-fan-notes-v1';
        const allowedColors = ['yellow', 'blue', 'pink'];

        if (!nameInput || !messageInput || !charCount || !notesList || !emptyState || !countLabel) return;

        function makeId() {
            return `note-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
        }

        function normalizeNote(note) {
            if (!note || typeof note.message !== 'string') return null;
            const message = note.message.trim().slice(0, 80);
            if (!message) return null;

            return {
                id: note.id ? String(note.id) : makeId(),
                name: typeof note.name === 'string' && note.name.trim() ? note.name.trim().slice(0, 16) : '路过的鲤友',
                message,
                color: allowedColors.includes(note.color) ? note.color : 'yellow',
                createdAt: Number(note.createdAt) || Date.now()
            };
        }

        let notes = [];
        try {
            const raw = window.localStorage.getItem(storageKey);
            const parsed = raw ? JSON.parse(raw) : [];
            if (Array.isArray(parsed)) {
                notes = parsed.map(normalizeNote).filter(Boolean).slice(0, maxNotes);
            }
        } catch (error) {
            notes = [];
        }

        function persist() {
            try {
                window.localStorage.setItem(storageKey, JSON.stringify(notes));
            } catch (error) {
                // 浏览器禁用本地存储时，便笺仍然可以在本次浏览中正常显示。
            }
        }

        function formatDate(timestamp) {
            const date = new Date(timestamp);
            if (Number.isNaN(date.getTime())) return '';
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return `${date.getFullYear()}.${month}.${day}`;
        }

        function renderNotes() {
            notesList.replaceChildren();

            notes.forEach((note) => {
                const item = document.createElement('li');
                item.className = `note note--${allowedColors.includes(note.color) ? note.color : 'yellow'}`;
                item.dataset.id = note.id;

                const text = document.createElement('p');
                text.className = 'note__text';
                text.textContent = note.message;

                const footer = document.createElement('div');
                footer.className = 'note__foot';

                const author = document.createElement('span');
                author.className = 'note__author';
                author.textContent = `${note.name} · ${formatDate(note.createdAt)}`;

                const deleteButton = document.createElement('button');
                deleteButton.type = 'button';
                deleteButton.className = 'note__delete';
                deleteButton.setAttribute('aria-label', `删除 ${note.name} 的便笺`);
                deleteButton.title = '删除这张便笺';
                deleteButton.innerHTML = '<svg aria-hidden="true"><use href="#icon-trash"></use></svg>';

                footer.append(author, deleteButton);
                item.append(text, footer);
                notesList.append(item);
            });

            emptyState.hidden = notes.length > 0;
            countLabel.textContent = `${notes.length} 张`;
        }

        function updateCharCount() {
            charCount.textContent = String(messageInput.value.length);
        }

        form.addEventListener('submit', (event) => {
            event.preventDefault();

            const message = messageInput.value.trim().replace(/\r\n/g, '\n');
            if (!message) {
                messageInput.setAttribute('aria-invalid', 'true');
                showToast('先写下一句话，再贴上便笺吧。');
                messageInput.focus();
                return;
            }

            messageInput.removeAttribute('aria-invalid');

            const checkedColor = $('input[name="note-color"]:checked', form);
            const note = {
                id: makeId(),
                name: (nameInput.value.trim() || '路过的鲤友').slice(0, 16),
                message: message.slice(0, 80),
                color: checkedColor && allowedColors.includes(checkedColor.value) ? checkedColor.value : 'yellow',
                createdAt: Date.now()
            };

            notes.unshift(note);
            if (notes.length > maxNotes) notes.length = maxNotes;

            persist();
            renderNotes();
            form.reset();
            updateCharCount();
            showToast('便笺已贴好，谢谢你的喜欢。');
        });

        messageInput.addEventListener('input', () => {
            updateCharCount();
            if (messageInput.value.trim()) {
                messageInput.removeAttribute('aria-invalid');
            }
        });

        notesList.addEventListener('click', (event) => {
            const deleteButton = event.target.closest('.note__delete');
            if (!deleteButton) return;

            const item = deleteButton.closest('.note');
            if (!item) return;

            notes = notes.filter((note) => note.id !== item.dataset.id);
            persist();
            renderNotes();
            showToast('已删除这张便笺。');
        });

        updateCharCount();
        renderNotes();
    }

    /* ----------------------------------------------------------------------
       启动
       ---------------------------------------------------------------------- */
    function init() {
        const showToast = createToast();

        try { initNavigation(); } catch (error) { console.error('导航初始化失败：', error); }
        try { initBirthday(); } catch (error) { console.error('生日倒计时初始化失败：', error); }
        try { initReveal(); } catch (error) { console.error('入场动画初始化失败：', error); }
        try { initScrollUI(); } catch (error) { console.error('滚动效果初始化失败：', error); }
        try { initTimeline(); } catch (error) { console.error('时间线初始化失败：', error); }
        try { initMusic(showToast); } catch (error) { console.error('音乐模块初始化失败：', error); }
        try { initMedia(showToast); } catch (error) { console.error('影像模块初始化失败：', error); }
        try { initNotes(showToast); } catch (error) { console.error('便笺模块初始化失败：', error); }

        const year = $('#year');
        if (year) year.textContent = String(new Date().getFullYear());
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();

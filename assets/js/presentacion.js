(function () {
    let fallbackSlide = 0;
    let touchStartX = null;

    function getCurrentSlide() {
        return typeof currentSlide === 'number' ? currentSlide : fallbackSlide;
    }

    function setCurrentSlide(value) {
        if (typeof currentSlide === 'number') currentSlide = value;
        fallbackSlide = value;
    }

    function getTotalSlides() {
        return typeof totalSlides === 'number' ? totalSlides : document.querySelectorAll('.slide').length;
    }

    function prefersReducedMotion() {
        return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    function setSidebarOpen(isOpen, options) {
        const settings = options || {};
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('overlay');
        const menuButton = document.querySelector('.menu-btn');
        if (!sidebar) return;

        sidebar.classList.toggle('open', isOpen);
        sidebar.setAttribute('aria-hidden', String(!isOpen));
        if (isOpen) sidebar.removeAttribute('inert');
        else sidebar.setAttribute('inert', '');
        if (overlay) overlay.classList.toggle('active', isOpen);
        if (menuButton) {
            menuButton.setAttribute('aria-expanded', String(isOpen));
            menuButton.setAttribute('aria-label', isOpen ? 'Cerrar menú de diapositivas' : 'Abrir menú de diapositivas');
        }

        if (isOpen && settings.focusMenu) {
            const activeItem = sidebar.querySelector('.nav-item.active');
            if (activeItem && typeof activeItem.focus === 'function') activeItem.focus();
        } else if (!isOpen && settings.restoreFocus && menuButton) {
            menuButton.focus();
        }
    }

    function toggleSidebar() {
        const sidebar = document.getElementById('sidebar');
        if (!sidebar) return;
        const willOpen = !sidebar.classList.contains('open');
        setSidebarOpen(willOpen, { focusMenu: willOpen, restoreFocus: !willOpen });
    }

    function updateNavigation(slideIndex) {
        document.querySelectorAll('.nav-item').forEach((item) => {
            const samePart = typeof CURRENT_PART === 'undefined' || !item.dataset.part || Number(item.dataset.part) === CURRENT_PART;
            const isActive = samePart && Number(item.dataset.slide) === slideIndex;
            item.classList.toggle('active', isActive);
            if (isActive) item.setAttribute('aria-current', 'step');
            else item.removeAttribute('aria-current');
        });
    }

    function updateProgress(slideIndex, total) {
        const progressFill = document.getElementById('progress-fill');
        const progressText = document.getElementById('progress-text');
        const progressBar = progressFill ? progressFill.parentElement : null;
        const current = slideIndex + 1;
        const percentage = total > 0 ? (current / total) * 100 : 0;

        if (progressFill) progressFill.style.width = percentage + '%';
        if (progressText) progressText.textContent = current + ' / ' + total;
        if (progressBar) {
            progressBar.setAttribute('aria-valuenow', String(current));
            progressBar.setAttribute('aria-valuemax', String(total));
            progressBar.setAttribute('aria-valuetext', 'Diapositiva ' + current + ' de ' + total);
        }
    }

    function updateTitle(slideIndex) {
        const topTitle = document.getElementById('top-title');
        if (!topTitle) return;
        const title = typeof slideTitles !== 'undefined' ? slideTitles[slideIndex] : '';
        const fallback = typeof defaultTitle !== 'undefined' ? defaultTitle : document.title;
        topTitle.textContent = title || fallback;
    }

    function updateSequentialControls(slideIndex, total) {
        const previousButton = document.querySelector('[data-slide-previous]');
        const nextButton = document.querySelector('[data-slide-next]');
        const currentPart = typeof CURRENT_PART === 'undefined' ? 1 : CURRENT_PART;
        const partFiles = typeof PART_FILES === 'undefined' ? {} : PART_FILES;
        const hasPrevious = slideIndex > 0 || Boolean(partFiles[currentPart - 1]);
        const hasNext = slideIndex < total - 1 || Boolean(partFiles[currentPart + 1]);
        if (previousButton) previousButton.disabled = !hasPrevious;
        if (nextButton) nextButton.disabled = !hasNext;
    }

    function focusSlide(slide) {
        const heading = slide.querySelector('h1, h2');
        const target = heading || slide;
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
    }

    function goToSlide(value, options) {
        const settings = Object.assign({ moveFocus: true, scroll: true }, options);
        const nextSlide = Number(value);
        const total = getTotalSlides();
        if (!Number.isInteger(nextSlide) || nextSlide < 0 || nextSlide >= total) return;

        const activeSlide = document.getElementById('slide-' + nextSlide);
        if (!activeSlide) return;

        document.querySelectorAll('.slide').forEach((slide, index) => {
            const isActive = index === nextSlide;
            slide.classList.toggle('active', isActive);
            slide.setAttribute('aria-hidden', String(!isActive));
        });

        setCurrentSlide(nextSlide);
        updateNavigation(nextSlide);
        updateProgress(nextSlide, total);
        updateTitle(nextSlide);
        updateSequentialControls(nextSlide, total);

        if (window.innerWidth < 900) setSidebarOpen(false);
        if (settings.scroll) {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
        }
        if (settings.moveFocus) focusSlide(activeSlide);
    }

    function answerQuiz(option) {
        const question = option.closest('.quiz-question');
        if (!question || question.dataset.answered === 'true') return;
        const options = Array.from(question.querySelectorAll('[data-quiz-correct]'));
        const correctOption = options.find((candidate) => candidate.dataset.quizCorrect === 'true');
        const feedback = question.querySelector('.quiz-feedback');
        const isCorrect = option.dataset.quizCorrect === 'true';

        question.dataset.answered = 'true';
        question.dataset.answerCorrect = String(isCorrect);
        options.forEach((candidate) => {
            candidate.disabled = true;
            if (candidate.dataset.quizCorrect === 'true') candidate.classList.add('correct');
        });
        if (!isCorrect) option.classList.add('wrong');

        if (feedback) {
            feedback.textContent = isCorrect
                ? 'Correcto.'
                : 'Incorrecto. La respuesta correcta es: ' + (correctOption ? correctOption.textContent.trim() : 'la opción marcada en verde') + '.';
        }
        updateQuizSummary(question.closest('.quiz-container'));
    }

    function updateQuizSummary(container) {
        if (!container) return;
        const questions = Array.from(container.querySelectorAll('.quiz-question'));
        const answered = questions.filter((question) => question.dataset.answered === 'true');
        const correct = answered.filter((question) => question.dataset.answerCorrect === 'true');
        const summary = container.querySelector('[data-quiz-summary]');
        if (!summary) return;
        const completion = answered.length === questions.length ? ' Cuestionario completado.' : '';
        summary.textContent = 'Respondidas: ' + answered.length + ' de ' + questions.length + '. Aciertos: ' + correct.length + '.' + completion;
    }

    function resetQuiz(resetButton) {
        const container = resetButton.closest('.quiz-container');
        if (!container) return;
        container.querySelectorAll('.quiz-question').forEach((question) => {
            delete question.dataset.answered;
            delete question.dataset.answerCorrect;
            question.querySelectorAll('[data-quiz-correct]').forEach((option) => {
                option.disabled = false;
                option.classList.remove('correct', 'wrong');
            });
            const feedback = question.querySelector('.quiz-feedback');
            if (feedback) feedback.textContent = '';
        });
        updateQuizSummary(container);
        window.requestAnimationFrame(() => container.querySelector('[data-quiz-correct]')?.focus());
    }

    function ans(element, correct) {
        const options = Array.from(element.parentElement.querySelectorAll('.quiz-option'));
        options.forEach((option) => {
            option.style.pointerEvents = 'none';
            if ('disabled' in option) option.disabled = true;
        });
        element.classList.add(correct ? 'correct' : 'wrong');
        if (!correct) options.forEach((option) => { if (option !== element) option.style.opacity = '0.4'; });
    }

    function navItemClick(part, localSlideIndex) {
        if (typeof CURRENT_PART === 'undefined' || part === CURRENT_PART) {
            goToSlide(localSlideIndex);
            return;
        }
        const target = typeof PART_FILES !== 'undefined' ? PART_FILES[part] : null;
        if (target) window.location.href = target + '#slide-' + localSlideIndex;
    }

    function goToPreviousSlide() {
        const current = getCurrentSlide();
        if (current > 0) {
            goToSlide(current - 1);
            return;
        }
        const currentPart = typeof CURRENT_PART === 'undefined' ? 1 : CURRENT_PART;
        const targetPart = currentPart - 1;
        const target = typeof PART_FILES === 'undefined' ? null : PART_FILES[targetPart];
        const lastSlides = typeof PART_LAST_SLIDES === 'undefined' ? {} : PART_LAST_SLIDES;
        if (target) window.location.href = target + '#slide-' + (lastSlides[targetPart] ?? 0);
    }

    function goToNextSlide() {
        const current = getCurrentSlide();
        const total = getTotalSlides();
        if (current < total - 1) {
            goToSlide(current + 1);
            return;
        }
        const currentPart = typeof CURRENT_PART === 'undefined' ? 1 : CURRENT_PART;
        const target = typeof PART_FILES === 'undefined' ? null : PART_FILES[currentPart + 1];
        if (target) window.location.href = target + '#slide-0';
    }

    function isInteractiveTarget(target) {
        return target instanceof Element && Boolean(target.closest('button, a, input, select, textarea, [contenteditable="true"], [role="button"]'));
    }

    function trapSidebarFocus(event) {
        const sidebar = document.getElementById('sidebar');
        if (!sidebar || !sidebar.classList.contains('open') || event.key !== 'Tab') return false;
        const sidebarItems = Array.from(sidebar.querySelectorAll('a[href], button:not([disabled]), [tabindex="0"]'));
        if (sidebarItems.length === 0) return false;
        const first = sidebarItems[0];
        const last = sidebarItems[sidebarItems.length - 1];

        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
        return true;
    }

    document.addEventListener('click', function (event) {
        const target = event.target instanceof Element ? event.target : null;
        if (!target) return;

        const sidebarToggle = target.closest('[data-sidebar-toggle]');
        if (sidebarToggle) {
            toggleSidebar();
            return;
        }
        if (target.closest('[data-sidebar-close]')) {
            setSidebarOpen(false, { restoreFocus: true });
            return;
        }

        if (target.closest('[data-slide-previous]')) {
            goToPreviousSlide();
            return;
        }
        if (target.closest('[data-slide-next]')) {
            goToNextSlide();
            return;
        }

        const partTarget = target.closest('.nav-item[data-part][data-slide]');
        if (partTarget) {
            navItemClick(Number(partTarget.dataset.part), Number(partTarget.dataset.slide));
            return;
        }

        const slideTarget = target.closest('[data-slide-target]');
        if (slideTarget) {
            goToSlide(Number(slideTarget.dataset.slideTarget));
            return;
        }

        const quizOption = target.closest('[data-quiz-correct]');
        if (quizOption) {
            answerQuiz(quizOption);
            return;
        }

        const quizReset = target.closest('[data-quiz-reset]');
        if (quizReset) resetQuiz(quizReset);
    });

    document.addEventListener('keydown', function (event) {
        if (trapSidebarFocus(event)) return;
        if (event.key === 'Escape') {
            const sidebar = document.getElementById('sidebar');
            if (sidebar && sidebar.classList.contains('open')) setSidebarOpen(false, { restoreFocus: true });
            return;
        }
        if (isInteractiveTarget(event.target)) return;

        const current = getCurrentSlide();
        const total = getTotalSlides();
        if ((event.key === 'ArrowRight' || event.key === 'ArrowDown') && current < total - 1) {
            event.preventDefault();
            goToSlide(current + 1);
        } else if ((event.key === 'ArrowLeft' || event.key === 'ArrowUp') && current > 0) {
            event.preventDefault();
            goToSlide(current - 1);
        }
    });

    document.addEventListener('touchstart', function (event) {
        touchStartX = isInteractiveTarget(event.target) ? null : event.touches[0].clientX;
    }, { passive: true });

    document.addEventListener('touchend', function (event) {
        if (touchStartX === null) return;
        const delta = touchStartX - event.changedTouches[0].clientX;
        touchStartX = null;
        const current = getCurrentSlide();
        const total = getTotalSlides();
        if (Math.abs(delta) <= 60) return;
        if (delta > 0 && current < total - 1) goToSlide(current + 1);
        else if (delta < 0 && current > 0) goToSlide(current - 1);
    }, { passive: true });

    window.addEventListener('DOMContentLoaded', function () {
        const total = getTotalSlides();
        document.querySelectorAll('.slide').forEach((slide, index) => {
            slide.setAttribute('role', 'region');
            const title = typeof slideTitles !== 'undefined' ? slideTitles[index] : 'Diapositiva ' + (index + 1);
            slide.setAttribute('aria-label', title);
        });
        setSidebarOpen(false);

        const match = window.location.hash.match(/^#slide-(\d+)$/);
        const requestedSlide = match ? Number.parseInt(match[1], 10) : getCurrentSlide();
        const initialSlide = requestedSlide >= 0 && requestedSlide < total ? requestedSlide : 0;
        goToSlide(initialSlide, { moveFocus: false, scroll: false });
        updateProgress(getCurrentSlide(), total);
    });

    window.addEventListener('hashchange', function () {
        const match = window.location.hash.match(/^#slide-(\d+)$/);
        if (match) goToSlide(Number.parseInt(match[1], 10));
    });

    window.toggleSidebar = toggleSidebar;
    window.goToSlide = goToSlide;
    window.ans = ans;
    window.navItemClick = navItemClick;
}());

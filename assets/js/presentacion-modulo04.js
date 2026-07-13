(function () {
  const slideTitles = [
    'Módulo 04 · Electrónica Digital',
    '1. Sensores y actuadores',
    '2. Unidades de control UCE/ECU',
    '3. Redes CAN-Bus',
    '4. Código binario',
    '5. Conversor binario interactivo',
    '6. Puertas OR y AND',
    '7. Puertas NOT, NOR y NAND',
    '8. Puerta XOR y circuitos integrados',
    '9. Señal PWM',
    '10. Autoevaluación',
  ];
  const totalSlides = slideTitles.length;
  let currentSlide = 0;
  let touchStartX = null;

  function prefersReducedMotion() {
    return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function setSidebarOpen(isOpen, restoreFocus = false) {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('overlay');
    const menuButton = document.querySelector('[data-sidebar-toggle]');
    if (!sidebar) return;
    sidebar.classList.toggle('open', isOpen);
    sidebar.setAttribute('aria-hidden', String(!isOpen));
    if (isOpen) sidebar.removeAttribute('inert');
    else sidebar.setAttribute('inert', '');
    overlay?.classList.toggle('active', isOpen);
    menuButton?.setAttribute('aria-expanded', String(isOpen));
    menuButton?.setAttribute('aria-label', isOpen ? 'Cerrar menú de diapositivas' : 'Abrir menú de diapositivas');
    if (isOpen) sidebar.querySelector('.sb-item.active')?.focus();
    else if (restoreFocus) menuButton?.focus();
  }

  function focusSlide(slide) {
    const target = slide.querySelector('h1, h2, .btitle') || slide;
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    window.requestAnimationFrame(() => target.focus({ preventScroll: true }));
  }

  function goToSlide(value, options = {}) {
    const nextSlide = Number(value);
    if (!Number.isInteger(nextSlide) || nextSlide < 0 || nextSlide >= totalSlides) return;
    const settings = { moveFocus: true, updateHash: true, ...options };
    const targetSlide = document.getElementById(`s${nextSlide}`);
    if (!targetSlide) return;
    currentSlide = nextSlide;

    document.querySelectorAll('.slide').forEach((slide, index) => {
      const isActive = index === nextSlide;
      slide.classList.toggle('active', isActive);
      slide.setAttribute('aria-hidden', String(!isActive));
    });
    document.querySelectorAll('.sb-item').forEach((item) => {
      const isActive = Number(item.dataset.slide) === nextSlide;
      item.classList.toggle('active', isActive);
      if (isActive) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });

    const topTitle = document.getElementById('topTitle');
    const progressText = document.getElementById('progText');
    const progressFill = document.getElementById('progFill');
    const progressBar = progressFill?.parentElement;
    const currentNumber = nextSlide + 1;
    if (topTitle) topTitle.textContent = slideTitles[nextSlide];
    if (progressText) progressText.textContent = `${currentNumber} / ${totalSlides}`;
    if (progressFill) progressFill.style.width = `${(currentNumber / totalSlides) * 100}%`;
    if (progressBar) {
      progressBar.setAttribute('aria-valuenow', String(currentNumber));
      progressBar.setAttribute('aria-valuetext', `Diapositiva ${currentNumber} de ${totalSlides}`);
    }
    targetSlide.scrollTop = 0;
    setSidebarOpen(false);
    if (settings.updateHash) window.history.replaceState(null, '', `#slide-${nextSlide}`);
    if (settings.moveFocus) focusSlide(targetSlide);
  }

  function updateQuizSummary(container) {
    if (!container) return;
    const questions = [...container.querySelectorAll('.quiz-question')];
    const answered = questions.filter((question) => question.dataset.answered === 'true');
    const correct = answered.filter((question) => question.dataset.answerCorrect === 'true');
    const summary = container.querySelector('[data-quiz-summary]');
    if (!summary) return;
    const completion = answered.length === questions.length ? ' Cuestionario completado.' : '';
    summary.textContent = `Respondidas: ${answered.length} de ${questions.length}. Aciertos: ${correct.length}.${completion}`;
  }

  function answerQuiz(option) {
    const question = option.closest('.quiz-question');
    if (!question || question.dataset.answered === 'true') return;
    const options = [...question.querySelectorAll('[data-quiz-correct]')];
    const correctOption = options.find((candidate) => candidate.dataset.quizCorrect === 'true');
    const feedback = question.querySelector('.quiz-feedback');
    const isCorrect = option.dataset.quizCorrect === 'true';
    question.dataset.answered = 'true';
    question.dataset.answerCorrect = String(isCorrect);
    options.forEach((candidate) => {
      candidate.disabled = true;
      candidate.classList.toggle('correct', candidate === correctOption);
    });
    option.classList.toggle('wrong', !isCorrect);
    if (feedback) {
      feedback.textContent = isCorrect
        ? 'Correcto.'
        : `Incorrecto. La respuesta correcta es: ${correctOption?.textContent.trim() || 'la opción marcada'}.`;
    }
    updateQuizSummary(question.parentElement);
  }

  function resetQuiz(resetButton) {
    const container = resetButton.parentElement;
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

  function initializeBinaryConverter() {
    const labels = document.getElementById('binLabels');
    const bitsContainer = document.getElementById('binBits');
    const result = document.getElementById('binResult');
    if (!labels || !bitsContainer || !result) return;
    const weights = [128, 64, 32, 16, 8, 4, 2, 1];
    let state = weights.map(() => 0);

    weights.forEach((_weight, index) => {
      const label = document.createElement('span');
      label.className = 'bin-lbl';
      label.textContent = `2^${7 - index}`;
      labels.appendChild(label);

      const bit = document.createElement('button');
      bit.type = 'button';
      bit.className = 'bin-bit off';
      bit.textContent = '0';
      bit.setAttribute('aria-pressed', 'false');
      bit.setAttribute('aria-label', `Bit ${7 - index}: 0`);
      bit.addEventListener('click', () => {
        state = state.map((value, stateIndex) => stateIndex === index ? Number(!value) : value);
        const value = state[index];
        bit.textContent = String(value);
        bit.className = `bin-bit ${value ? 'on' : 'off'}`;
        bit.setAttribute('aria-pressed', String(Boolean(value)));
        bit.setAttribute('aria-label', `Bit ${7 - index}: ${value}`);
        const decimal = state.reduce((sum, binary, stateIndex) => sum + binary * weights[stateIndex], 0);
        result.textContent = `Decimal: ${decimal} | Binario: ${state.join('')}`;
      });
      bitsContainer.appendChild(bit);
    });
  }

  function isInteractiveTarget(target) {
    return target instanceof Element && Boolean(target.closest('button, a, input, select, textarea, [contenteditable="true"]'));
  }

  function trapSidebarFocus(event) {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar?.classList.contains('open') || event.key !== 'Tab') return false;
    const controls = [...sidebar.querySelectorAll('button:not([disabled]), a[href]')];
    if (controls.length === 0) return false;
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
    return true;
  }

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.closest('[data-sidebar-toggle]')) {
      const sidebar = document.getElementById('sidebar');
      setSidebarOpen(!sidebar?.classList.contains('open'));
      return;
    }
    if (target.closest('[data-sidebar-close]')) {
      setSidebarOpen(false, true);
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

  document.addEventListener('keydown', (event) => {
    if (trapSidebarFocus(event)) return;
    if (event.key === 'Escape') {
      const sidebar = document.getElementById('sidebar');
      if (sidebar?.classList.contains('open')) setSidebarOpen(false, true);
      return;
    }
    if (isInteractiveTarget(event.target)) return;
    if ((event.key === 'ArrowRight' || event.key === 'ArrowDown') && currentSlide < totalSlides - 1) {
      event.preventDefault();
      goToSlide(currentSlide + 1);
    } else if ((event.key === 'ArrowLeft' || event.key === 'ArrowUp') && currentSlide > 0) {
      event.preventDefault();
      goToSlide(currentSlide - 1);
    }
  });

  document.addEventListener('touchstart', (event) => {
    touchStartX = isInteractiveTarget(event.target) ? null : event.touches[0].clientX;
  }, { passive: true });
  document.addEventListener('touchend', (event) => {
    if (touchStartX === null) return;
    const delta = touchStartX - event.changedTouches[0].clientX;
    touchStartX = null;
    if (Math.abs(delta) <= 60) return;
    if (delta > 0 && currentSlide < totalSlides - 1) goToSlide(currentSlide + 1);
    else if (delta < 0 && currentSlide > 0) goToSlide(currentSlide - 1);
  }, { passive: true });

  window.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.slide').forEach((slide, index) => {
      slide.setAttribute('role', 'region');
      slide.setAttribute('aria-label', slideTitles[index] || `Diapositiva ${index + 1}`);
    });
    initializeBinaryConverter();
    setSidebarOpen(false);
    const match = window.location.hash.match(/^#slide-(\d+)$/);
    const requested = match ? Number.parseInt(match[1], 10) : 0;
    goToSlide(requested >= 0 && requested < totalSlides ? requested : 0, { moveFocus: false, updateHash: false });
  });

  window.addEventListener('hashchange', () => {
    const match = window.location.hash.match(/^#slide-(\d+)$/);
    if (match) goToSlide(Number.parseInt(match[1], 10), { updateHash: false });
  });
}());

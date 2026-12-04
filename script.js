(function () {
  var BOT = 'https://t.me/Twangste_bot';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Реестр в первом экране: строки зачёркиваются по очереди, потом ставится штамп
  var ledger = document.querySelector('.ledger');
  if (ledger) {
    var rows = ledger.querySelectorAll('.ledger__rows li');
    var run = function () {
      if (reduce) { ledger.classList.add('is-on', 'is-done'); return; }
      rows.forEach(function (li, i) {
        li.style.setProperty('transition-delay', (0.35 + i * 0.32) + 's');
      });
      var css = '';
      rows.forEach(function (_, i) {
        css += '.ledger.is-on .ledger__rows li:nth-child(' + (i + 1) + ')::after{transition-delay:' + (0.35 + i * 0.32) + 's}';
      });
      var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
      requestAnimationFrame(function () { ledger.classList.add('is-on'); });
      setTimeout(function () { ledger.classList.add('is-done'); }, (0.35 + rows.length * 0.32) * 1000 + 300);
    };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { io.disconnect(); run(); }
      }, { threshold: 0.35 });
      io.observe(ledger);
    } else { run(); }
  }

  // «Форма» без сбора данных: собираем текст, копируем и открываем бот
  var form = document.getElementById('askForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var pick = function (n) {
        return Array.prototype.map.call(form.querySelectorAll('input[name="' + n + '"]:checked'), function (x) { return x.value; });
      };
      var d = pick('d'), s = pick('s'), p = pick('p');
      var parts = ['Здравствуйте! Хочу бесплатную консультацию по банкротству.'];
      if (d.length) parts.push('Долги: ' + d.join(', ') + '.');
      if (s.length) parts.push('Сумма: ' + s[0] + '.');
      if (p.length) parts.push('Сейчас беспокоит: ' + p.join(', ') + '.');
      var text = parts.join('\n');
      var note = document.getElementById('askNote');
      var win = window.open(BOT, '_blank', 'noopener');
      var done = function (ok) {
        if (note) note.textContent = ok
          ? 'Текст скопирован. Вставьте его в чат с ботом @Twangste_bot.'
          : 'Откройте бот @Twangste_bot и опишите ситуацию своими словами.';
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      } else { done(false); }
      if (!win) location.href = BOT;
    });
  }
})();

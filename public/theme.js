(function () {
  var saved = null;
  try { saved = localStorage.getItem('havory-theme'); } catch (e) {}
  var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.setAttribute('data-theme', saved || (prefersDark ? 'dark' : 'light'));

  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'theme-toggle';

    function label() {
      btn.textContent = document.documentElement.getAttribute('data-theme') === 'dark' ? '☀ Light' : '🌙 Dark';
    }
    label();

    btn.addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('havory-theme', next); } catch (e) {}
      label();
    });

    var navLinks = document.querySelector('nav span:last-child');
    if (navLinks) {
      navLinks.appendChild(btn);
      fetch('/api/me')
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          if (d && d.username) {
            var who = document.createElement('span');
            who.className = 'whoami';
            who.textContent = '👤 ' + d.username;
            navLinks.insertBefore(who, navLinks.firstChild);
          }
        });
    } else {
      btn.classList.add('floating');
      document.body.appendChild(btn);
    }
  });
})();
(function () {
  var dialog = document.getElementById('project-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  var titleEl = document.getElementById('popup-title');
  var body = dialog.querySelector('.popup-body');
  var slugs = Array.prototype.map.call(
    document.querySelectorAll('.folder'),
    function (a) { return a.dataset.project; }
  );

  function slugFromHash() {
    return decodeURIComponent(location.hash.slice(1));
  }

  function openProject(slug) {
    var tpl = document.getElementById('tpl-' + slug);
    if (!tpl) return;
    titleEl.textContent = tpl.dataset.title;
    body.innerHTML = '';
    body.appendChild(tpl.content.cloneNode(true));
    body.scrollTop = 0;
    dialog.dataset.slug = slug;
    if (!dialog.open) dialog.showModal();
  }

  // Open or close depending on the address (#project-one or nothing)
  function sync() {
    var slug = slugFromHash();
    if (slug && document.getElementById('tpl-' + slug)) {
      openProject(slug);
    } else if (dialog.open) {
      dialog.close();
    }
  }

  window.addEventListener('hashchange', sync);
  sync(); // handles a page loaded directly with #project-one

  // When the popup closes, clear the #project part of the address
  dialog.addEventListener('close', function () {
    if (location.hash) {
      history.replaceState(null, '', location.pathname + location.search);
    }
  });

  // All clicks inside the popup are handled here
  dialog.addEventListener('click', function (e) {
    if (e.target === dialog) { dialog.close(); return; }          // dark backdrop
    if (e.target.closest('.close')) { dialog.close(); return; }    // × button

    var thumb = e.target.closest('.thumb');                        // thumbnails
    if (thumb) {
      var main = body.querySelector('.gallery-main');
      main.src = thumb.dataset.full;
      main.alt = thumb.dataset.alt;
      body.querySelectorAll('.thumb').forEach(function (t) {
        t.removeAttribute('aria-current');
      });
      thumb.setAttribute('aria-current', 'true');
      return;
    }

    if (e.target.closest('.next-project')) {                       // next project
      var i = slugs.indexOf(dialog.dataset.slug);
      location.hash = slugs[(i + 1) % slugs.length];
    }
  });
})();

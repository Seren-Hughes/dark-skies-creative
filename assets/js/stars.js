/* Starfield */
  (function () {
    var field = document.getElementById('stars');
    var count = 110;
    var frag = document.createDocumentFragment();

    for (var i = 0; i < count; i++) {
      var s = document.createElement('div');
      var size = (Math.random() * 1.6 + 0.8).toFixed(2);
      var bright = Math.random() < 0.12;

      s.className = 'star' + (bright ? ' bright' : '');
      s.style.width = size + 'px';
      s.style.height = size + 'px';
      s.style.left = (Math.random() * 100).toFixed(2) + '%';
      s.style.top = (Math.random() * 58).toFixed(2) + '%';
      s.style.animationDelay = (Math.random() * 4).toFixed(2) + 's';
      s.style.animationDuration = (2.8 + Math.random() * 3).toFixed(2) + 's';

      frag.appendChild(s);
    }

    field.appendChild(frag);
  })();

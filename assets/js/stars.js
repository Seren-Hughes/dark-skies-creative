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

    /* Occasional small shooting star. Like a real meteor shower they all
       fall the same way, from the upper right, at a similar slope with a
       little variation. Deliberately subtle and irregular: a short, faint
       streak for under a second, at random intervals of 8-28 seconds with
       the odd cycle skipped entirely, and never under reduced motion. */
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    function spawnShootingStar() {
      if (reducedMotion.matches || document.hidden) return;

      var meteor = document.createElement('div');
      meteor.className = 'shooting-star';
      meteor.style.width = (70 + Math.random() * 40).toFixed(0) + 'px';
      meteor.style.left = (window.innerWidth * (0.55 + Math.random() * 0.4)).toFixed(0) + 'px';
      meteor.style.top = (window.innerHeight * (0.02 + Math.random() * 0.2)).toFixed(0) + 'px';
      field.appendChild(meteor);

      var angle = 180 - (30 + Math.random() * 6); // down-left, 30-36 degrees
      var distance = 160 + Math.random() * 120;
      var peak = 0.65 + Math.random() * 0.2;
      var animation = meteor.animate([
        { transform: 'rotate(' + angle + 'deg) translateX(0px)', opacity: 0 },
        { opacity: peak, offset: 0.15 },
        { opacity: peak * 0.85, offset: 0.65 },
        { transform: 'rotate(' + angle + 'deg) translateX(' + distance + 'px)', opacity: 0 }
      ], {
        duration: 700 + Math.random() * 350,
        easing: 'cubic-bezier(0.2, 0.6, 0.4, 1)'
      });
      animation.onfinish = function () { meteor.remove(); };
    }

    (function scheduleShootingStar() {
      setTimeout(function () {
        if (Math.random() > 0.2) spawnShootingStar(); // sometimes skip a cycle
        scheduleShootingStar();
      }, 8000 + Math.random() * 20000);
    })();
  })();

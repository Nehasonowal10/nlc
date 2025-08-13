(function ($) {
    "use strict";

    // Spinner
    var spinner = function () {
        setTimeout(function () {
            if ($('#spinner').length > 0) {
                $('#spinner').removeClass('show');
            }
        }, 1);
    };
    spinner(0);
    
    
    // Initiate the wowjs
    new WOW().init();

    // Sticky Navbar
    $(window).scroll(function () {
        if ($(this).scrollTop() > 45) {
            $('.navbar').addClass('sticky-top shadow-sm');
        } else {
            $('.navbar').removeClass('sticky-top shadow-sm');
        }
    });


    // Hero Header carousel
    $(".header-carousel").owlCarousel({
        animateOut: 'slideOutDown',
        items: 1,
        autoplay: true,
        smartSpeed: 1000,
        dots: false,
        loop: true,
        nav : true,
        navText : [
            '<i class="bi bi-arrow-left"></i>',
            '<i class="bi bi-arrow-right"></i>'
        ],
    });


    // International carousel
    $(".testimonial-carousel").owlCarousel({
        autoplay: true,
        items: 1,
        smartSpeed: 1500,
        dots: true,
        dotsData: true,
        loop: true,
        margin: 25,
        nav : true,
        navText : [
            '<i class="bi bi-arrow-left"></i>',
            '<i class="bi bi-arrow-right"></i>'
        ]
    });


    // Modal Video
    $(document).ready(function () {
        var $videoSrc;
        $('.btn-play').click(function () {
            $videoSrc = $(this).data("src");
        });
        console.log($videoSrc);

        $('#videoModal').on('shown.bs.modal', function (e) {
            $("#video").attr('src', $videoSrc + "?autoplay=1&amp;modestbranding=1&amp;showinfo=0");
        })

        $('#videoModal').on('hide.bs.modal', function (e) {
            $("#video").attr('src', $videoSrc);
        })
    });


    // testimonial carousel
    $(".testimonial-carousel").owlCarousel({
        autoplay: true,
        smartSpeed: 1000,
        center: true,
        dots: true,
        loop: true,
        nav : true,
        navText : [
            '<i class="bi bi-arrow-left"></i>',
            '<i class="bi bi-arrow-right"></i>'
        ],
    });

    
    
   // Back to top button
   $(window).scroll(function () {
    if ($(this).scrollTop() > 300) {
        $('.back-to-top').fadeIn('slow');
    } else {
        $('.back-to-top').fadeOut('slow');
    }
    });
    $('.back-to-top').click(function () {
        $('html, body').animate({scrollTop: 0}, 1500, 'easeInOutExpo');
        return false;
    });


    function myMove() {
        let id = null;
        const elem = document.getElementById("animate");   
        let pos = 0;
        clearInterval(id);
        id = setInterval(frame, 5);
        function frame() {
          if (pos == 350) {
            clearInterval(id);
          } else {
            pos++; 
            elem.style.top = pos + "px"; 
            elem.style.left = pos + "px"; 
          }
        }
      }


  //  hero-wave
  window.onload = function () {
  const panels = 10;
  const rows = 20;
  const sphere = document.getElementById('sphere');
  let h = 0;
  const hStep = 360 / (panels * rows);

  for (let r = 0; r < rows; r++) {
    for (let i = 0; i < panels; i++) {
      const x = r * 360 / rows;
      const y = i * 180 / panels;
      const face = document.createElement('div');
      face.className = 'face';
      face.style.background = `hsl(${h}, 50%, 70%)`;
      face.style.transform = `rotateY(${y}deg) rotateX(${x}deg) translateZ(200px)`;
      sphere.appendChild(face);
      h += hStep;
    }
  }

  let mouseX = 0;
  let mouseY = window.innerHeight / 2;

  window.addEventListener('resize', () => {
    width = window.innerWidth;
    height = window.innerHeight;
  });

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function buildAnimator(...fns) {
    let frame = 0;
    function update() {
      fns.forEach((fn) => fn(frame));
      frame++;
      requestAnimationFrame(update);
    }
    update();
  }

  const container = document.querySelector('.circle-generator');

  function buildWaveFront(el) {
    const start = performance.now();
    const x = mouseX + (Math.random() * 100 - 50);
    const y = mouseY + (Math.random() * 100 - 50);
    const freq = 5 * Math.random() + 0.5;

    return function animateWave() {
      const now = performance.now();
      const elapsed = (now - start) / 1000;

      const radius = elapsed * 200;
      const delta = 20 * elapsed ** 2 + 10;
      const intensity = 0.5 / (15 * elapsed ** 2 + 1);

      if (intensity < 0.01) return false;

      el.style.setProperty('--wavefront-radius', (radius / 2 * freq) + '%');
      el.style.setProperty('--wavefront-delta', (delta / (freq + 0.5)) + '%');
      el.style.setProperty('--wavefront-intensity', intensity);
      el.style.setProperty('--wavefront-x-pos', x + 'px');
      el.style.setProperty('--wavefront-y-pos', y + 'px');

      return true;
    };
  }

  function buildWaveEngine() {
    const waves = [];
    const maxWaves = 5;

    return function animate(frame) {
      if (Math.random() < 0.1 && waves.length < maxWaves) {
        const el = document.createElement('div');
        el.classList.add('circle');
        container.appendChild(el);
        waves.push({ el, animate: buildWaveFront(el) });
      }

      for (let i = waves.length - 1; i >= 0; i--) {
        if (!waves[i].animate()) {
          container.removeChild(waves[i].el);
          waves.splice(i, 1);
        }
      }
    };
  }

  function cycleBackground(t) {
    document.querySelector('.wave-background').style = `
      --g1-angle: ${33 * Math.sin(t / 500) - 15}deg;
      --g2-angle: ${-67 * Math.cos(-t / 245) + 30}deg;
    `;
  }

  buildAnimator(buildWaveEngine(), cycleBackground);
};

})(jQuery);


(function() {
  const textPath1 = document.getElementById("spiralText1");
  const textPath2 = document.getElementById("spiralText2");
  const textPath3 = document.getElementById("spiralText3");
  const spiralPath = document.getElementById("spiralPath");
  const spiralSVG = document.querySelector(".spiral-svg");
  const toggleBtn = document.getElementById("toggleBtn");

  if (!spiralPath || !spiralSVG) return;

  let isPlaying = true;
  let lastTime = null;
  let offset = 0;

  function generateSpiralPath(cx, cy, a, b, turns, pointsPerTurn = 400) {
    let d = `M${cx},${cy}`;
    const totalPoints = turns * pointsPerTurn;
    for (let i = 0; i < totalPoints; i++) {
      const theta = i * (2 * Math.PI / pointsPerTurn);
      const r = a + b * theta;
      const x = cx + r * Math.cos(theta);
      const y = cy + r * Math.sin(theta);
      d += ` L${x},${y}`;
    }
    return d;
  }

  function centerSpiral() {
    // Use the container's size instead of window
    const wrapper = spiralSVG.parentElement;
    const rect = wrapper.getBoundingClientRect();
    const width = rect.width || 800;
    const height = rect.height || 800;
    const cx = width / 2;
    const cy = height / 2;

    spiralSVG.setAttribute("viewBox", `0 0 ${width} ${height}`);
    const spiralD = generateSpiralPath(cx, cy, 0, Math.min(width, height) / 120, 20);
    spiralPath.setAttribute("d", spiralD);
  }

  // Initial and on resize spiral centering
  setTimeout(centerSpiral, 100);
  window.addEventListener("resize", centerSpiral);

  function animateText(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const delta = timestamp - lastTime;
    lastTime = timestamp;

    if (isPlaying) {
      offset += delta * 0.0005;
      if (offset > 100) offset -= 100;
    }

    if (textPath1) textPath1.setAttribute("startOffset", `${offset}%`);
    if (textPath2) textPath2.setAttribute("startOffset", `${offset - 2.28}%`);
    if (textPath3) textPath3.setAttribute("startOffset", `${offset - 4.56}%`);

    requestAnimationFrame(animateText);
  }
  requestAnimationFrame(animateText);

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      isPlaying = !isPlaying;
      toggleBtn.textContent = isPlaying ? "⏸️ Stop" : "▶️ Play";
    });
  }
})();





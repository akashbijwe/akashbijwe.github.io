(function () {
  'use strict';

  /* one-page menu: smooth scroll + active item */
  var links = document.querySelectorAll('.top-menu a');
  var items = document.querySelectorAll('.top-menu li');

  function target(href) {
    var id = href.replace('#', '') || 'home';
    return document.getElementById('card-' + id);
  }

  function offset() {
    return window.innerWidth <= 680 ? (document.querySelector('.header') || {}).offsetHeight || 0 : 14;
  }

  Array.prototype.forEach.call(links, function (a) {
    a.addEventListener('click', function (e) {
      var el = target(a.getAttribute('href'));
      if (!el) return;
      e.preventDefault();
      window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - offset(), behavior: 'smooth' });
    });
  });

  function spy() {
    var pos = window.pageYOffset;
    var current = links[0];
    Array.prototype.forEach.call(links, function (a) {
      var el = target(a.getAttribute('href'));
      if (el && el.getBoundingClientRect().top + pos - offset() - 80 <= pos) current = a;
    });
    Array.prototype.forEach.call(items, function (li) { li.classList.remove('current-menu-item'); });
    if (current) current.parentNode.classList.add('current-menu-item');
  }
  window.addEventListener('scroll', spy, { passive: true });
  spy();

  /* in-page links inside cards (e.g. 'See Stack') */
  Array.prototype.forEach.call(document.querySelectorAll('.ar-serv-lnk[href^="#"]'), function (a) {
    a.addEventListener('click', function (e) {
      var el = target(a.getAttribute('href'));
      if (!el) return;
      e.preventDefault();
      window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - offset(), behavior: 'smooth' });
    });
  });

  /* reveal cards as they scroll into view */
  if ('IntersectionObserver' in window) {
    var targets = document.querySelectorAll('.ar-sec-head, .ar-stats, .styled-gradient, .ar-resume-carousel, .skills-list li');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in-view'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    Array.prototype.forEach.call(targets, function (el, i) {
      el.classList.add('reveal');
      el.style.setProperty('--d', ((i % 4) * 0.08) + 's');
      io.observe(el);
    });
  }

  /* mobile: pin the header after the first scroll, as the template does */
  window.addEventListener('scroll', function () {
    var h = document.querySelector('.header');
    if (!h || window.innerWidth > 560) return;
    h.classList.toggle('fixed', window.pageYOffset > 46);
  }, { passive: true });

  /* hero rotating words */
  var words = document.querySelectorAll('.ar-words-wrapper .ar-word');
  if (words.length > 1) {
    var idx = 0;
    setInterval(function () {
      words[idx].classList.remove('is-visible');
      words[idx].classList.add('is-hidden');
      idx = (idx + 1) % words.length;
      words[idx].classList.remove('is-hidden');
      words[idx].classList.add('is-visible');
    }, 2500);
  }

  /* resume carousel (same settings as the template) */
  if (window.Swiper) {
    Array.prototype.forEach.call(document.querySelectorAll('.ar-resume-carousel .swiper-container'), function (el) {
      new Swiper(el, {
        spaceBetween: 60,
        slidesPerView: 2,
        observer: true,
        observeParents: true,
        pagination: { el: '.swiper-pagination', clickable: true },
        breakpoints: { 0: { slidesPerView: 1 }, 1120: { slidesPerView: 2 } }
      });
    });
  }

  /* background: slow, dim code editor lines drifting upward */
  var canvas = document.getElementById('code-bg');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var snippets = [
    'const app = express();', 'app.use(cors());', 'await db.collection("users").find();', 'export default function App() {',
    '  const [state, setState] = useState(null);', '  useEffect(() => { load(); }, []);', 'return <Layout>{children}</Layout>;',
    'import { Component } from "@angular/core";', 'git commit -m "ship it"', 'npm run build && npm test',
    'interface User { id: string; name: string }', 'agent.run({ task, tools, schedule: "daily" });',
    'claude --plan "automate the release"', 'aws s3 sync ./dist s3://bucket', 'type Props = React.PropsWithChildren;',
    'try { await deploy(); } catch (e) { log(e); }', 'workflow.on("push", runPipeline);', '.container { display: grid; gap: 1rem; }'
  ];
  var fontSize = 14, lineH = 24, lines = [], w = 0, h = 0, last = 0;

  function resize() {
    var r = window.devicePixelRatio || 1;
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = w * r; canvas.height = h * r;
    ctx.setTransform(r, 0, 0, r, 0, 0);
    var cols = Math.max(1, Math.floor(w / 360));
    lines = [];
    for (var c = 0; c <= cols; c++) {
      var x = c * 360 + 20;
      for (var y = 0; y < h + lineH * 2; y += lineH) {
        lines.push({ x: x, y: y, t: snippets[Math.floor(Math.random() * snippets.length)], a: 0.03 + Math.random() * 0.05, s: 8 + (c % 3) * 4 });
      }
    }
    draw(0);
  }

  function draw(dt) {
    ctx.clearRect(0, 0, w, h);
    ctx.font = fontSize + 'px Menlo, Consolas, monospace';
    for (var i = 0; i < lines.length; i++) {
      var l = lines[i];
      l.y -= l.s * dt;
      if (l.y < -lineH) {
        l.y += Math.ceil((h + lineH * 2) / lineH) * lineH;
        l.t = snippets[Math.floor(Math.random() * snippets.length)];
        l.a = 0.03 + Math.random() * 0.05;
      }
      ctx.fillStyle = 'rgba(120, 204, 109, ' + l.a + ')';
      ctx.fillText(l.t, l.x, l.y);
    }
  }

  function frame(ts) {
    var dt = Math.min((ts - last) / 1000, 0.1);
    last = ts;
    draw(dt);
    requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener('resize', resize);
  if (!reduce) requestAnimationFrame(function (ts) { last = ts; requestAnimationFrame(frame); });
})();

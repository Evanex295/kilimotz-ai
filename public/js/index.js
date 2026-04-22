// Hero background slideshow
var heroSlides = document.querySelectorAll('.hero-slide');
var heroIdx = 0;
setInterval(function(){
  heroSlides[heroIdx].classList.remove('active');
  heroIdx = (heroIdx + 1) % heroSlides.length;
  heroSlides[heroIdx].classList.add('active');
}, 5000);

// Scroll reveal for sections
var revealEls = document.querySelectorAll('.masonry-item, .feat-card, .mkoa-card, .hstat');
var revealObs = new IntersectionObserver(function(entries){
  entries.forEach(function(e){
    if(e.isIntersecting){ e.target.classList.add('revealed'); }
  });
}, {threshold: 0.1});
revealEls.forEach(function(el){ revealObs.observe(el); });

// Counter animation for stats
var statNums = document.querySelectorAll('.hstat-num');
statNums.forEach(function(el){
  el.style.opacity = '0';
  el.style.transform = 'translateY(20px)';
  setTimeout(function(){
    el.style.transition = 'all 0.8s ease';
    el.style.opacity = '1';
    el.style.transform = 'translateY(0)';
  }, 3500);
});

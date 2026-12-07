const fullOffer = document.querySelector('.financing-announcement');
const compactOffer = document.querySelector('.financing-scroll-link');
const header = document.querySelector('.don-header');

if (fullOffer && compactOffer && header && 'IntersectionObserver' in window) {
  const mobile = window.matchMedia('(max-width: 700px)');
  let observer;
  function measureHeader() {
    const height = Math.ceil(header.getBoundingClientRect().height);
    document.documentElement.style.setProperty('--home-header-height', height + 'px');
    observer?.disconnect();
    observer = new IntersectionObserver(([entry]) => {
      compactOffer.hidden = entry.isIntersecting || entry.boundingClientRect.top >= 0;
    }, {rootMargin: '-' + (height + (mobile.matches ? 0 : 20)) + 'px 0px 0px 0px'});
    observer.observe(fullOffer);
  }
  measureHeader();
  if ('ResizeObserver' in window) new ResizeObserver(measureHeader).observe(header);
  mobile.addEventListener('change', measureHeader);
}

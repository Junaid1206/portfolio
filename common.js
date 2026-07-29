document.addEventListener('DOMContentLoaded', () => {
  const yearEl = document.getElementById('year');
  if(yearEl) yearEl.textContent = new Date().getFullYear();

  const scrollBar = document.getElementById('scrollProgress');
  if(scrollBar){
    const updateScroll = () => {
      const h = document.documentElement;
      const scrolled = (h.scrollTop) / (h.scrollHeight - h.clientHeight) * 100;
      scrollBar.style.width = (scrolled || 0) + '%';
    };
    window.addEventListener('scroll', updateScroll, { passive: true });
    updateScroll();
  }

  const glow = document.getElementById('cursorGlow');
  if(glow){
    let raf = null;
    window.addEventListener('mousemove', (e) => {
      glow.classList.add('active');
      if(raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%,-50%)`;
      });
    }, { passive: true });
    document.addEventListener('mouseleave', () => glow.classList.remove('active'));
  }

  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  if(navToggle && navLinks){
    navToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
    navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));
  }

  const revealEls = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if(e.isIntersecting){ e.target.classList.add('is-visible'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  revealEls.forEach(el => io.observe(el));

  const contactForm = document.getElementById('contactForm');
  if(contactForm){
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = contactForm.querySelector('button[type="submit"]');
      const originalText = btn.textContent;
      let statusEl = contactForm.querySelector('.cf-status');
      if(!statusEl){
        statusEl = document.createElement('p');
        statusEl.className = 'cf-status';
        contactForm.appendChild(statusEl);
      }
      btn.textContent = 'Sending...';
      btn.disabled = true;
      statusEl.textContent = '';
      statusEl.className = 'cf-status';
      if(contactForm.action.includes('YOUR_FORM_ID')){
        statusEl.textContent = 'Form not connected yet — add your Formspree endpoint in the code, or use the email link below.';
        statusEl.classList.add('error');
        btn.textContent = originalText;
        btn.disabled = false;
        return;
      }
      try{
        const res = await fetch(contactForm.action, {
          method: 'POST',
          body: new FormData(contactForm),
          headers: { 'Accept': 'application/json' }
        });
        if(res.ok){
          statusEl.textContent = "Thanks! I'll get back to you soon.";
          statusEl.classList.add('success');
          contactForm.reset();
        } else {
          throw new Error('Form endpoint not configured yet');
        }
      } catch(err){
        statusEl.textContent = "Couldn't send — please email me directly instead.";
        statusEl.classList.add('error');
      } finally {
        btn.textContent = originalText;
        btn.disabled = false;
      }
    });
  }

  if(skillBarWrap){
    const sbIo = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if(e.isIntersecting){
          e.target.querySelectorAll('.skillbar-fill').forEach(f => { f.style.width = f.dataset.pct + '%'; });
          sbIo.unobserve(e.target);
        }
      });
    }, { threshold: 0.3 });
    sbIo.observe(skillBarWrap);
  }

  const skillCircles = document.getElementById('skillCircles');
  if(skillCircles){
    const circumference = 188.4;
    const scIo = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if(e.isIntersecting){
          e.target.querySelectorAll('.skill-circle').forEach((c, idx) => {
            const pct = parseFloat(c.dataset.pct) || 0;
            const fill = c.querySelector('.ring-fill');
            const pctLabel = c.querySelector('.circle-pct');
            const delay = idx * 90;
            setTimeout(() => {
              c.classList.add('in-view');
              if(fill) fill.style.strokeDashoffset = circumference * (1 - pct/100);
              if(pctLabel) countUp(pctLabel, pct, '%');
            }, delay);
          });
          scIo.unobserve(e.target);
        }
      });
    }, { threshold: 0.3 });
    scIo.observe(skillCircles);
  }
});

function countUp(el, target, suffix=''){
  const duration = 1200;
  const start = performance.now();
  function step(t){
    const progress = Math.min((t-start)/duration, 1);
    const eased = 1 - Math.pow(1-progress, 3);
    el.textContent = Math.floor(eased * target) + suffix;
    if(progress < 1) requestAnimationFrame(step);
    else el.textContent = target + suffix;
  }
  requestAnimationFrame(step);
}

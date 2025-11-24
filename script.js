(function(){
  const themeToggle = document.getElementById('theme-toggle');
  const yearEl = document.getElementById('year');

  function applyTheme(t){
    if(!t) return;

    const val = String(t).toLowerCase();
    let theme = null;
    if(val === 'dark' || val === 'true' || val === '1' || val === 'on') theme = 'dark';
    if(val === 'light' || val === 'false' || val === '0' || val === 'off') theme = 'light';
    if(!theme) return;
    document.documentElement.setAttribute('data-theme', theme);

    if(themeToggle){
      themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
      themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
      themeToggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    }
  }

  
  const saved = localStorage.getItem('theme');
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initial = saved || (prefersDark ? 'dark' : 'light');
  applyTheme(initial);

  if(themeToggle){
    themeToggle.addEventListener('click', ()=>{
      const current = document.documentElement.getAttribute('data-theme') || (prefersDark ? 'dark' : 'light');
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try{ localStorage.setItem('theme', next); }catch(e){/* ignore */}
    });
  }

  // smooth scroll for internal links
  document.addEventListener('click', (e)=>{
    const a = e.target.closest('a');
    if(!a) return;
    const href = a.getAttribute('href')||'';
    if(href.startsWith('#')){
      e.preventDefault();
      const target = document.querySelector(href);
      if(target) target.scrollIntoView({behavior:'smooth', block:'start'});
    }
  });

  if(yearEl) yearEl.textContent = new Date().getFullYear();

  const bg = document.querySelector('.bg-shapes');
  if(bg){
    let currentX = 0, currentY = 0, targetX = 0, targetY = 0;
    const damp = 0.08;

    function update(){
      currentX += (targetX - currentX) * damp;
      currentY += (targetY - currentY) * damp;
      bg.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translateZ(0)`;
      requestAnimationFrame(update);
    }
    requestAnimationFrame(update);

    function onMove(clientX, clientY){
      const w = window.innerWidth;
      const h = window.innerHeight;
      const nx = (clientX - w/2) / (w/2); // -1 .. 1
      const ny = (clientY - h/2) / (h/2);
      // small movement scale
      targetX = nx * 18;
      targetY = ny * 12;
    }

    window.addEventListener('mousemove', (e)=> onMove(e.clientX, e.clientY));
    window.addEventListener('touchmove', (e)=>{
      if(e.touches && e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY);
    }, {passive:true});

    window.addEventListener('mouseleave', ()=>{ targetX = 0; targetY = 0; });
    window.addEventListener('blur', ()=>{ targetX = 0; targetY = 0; });
  }

  
  const menuToggle = document.getElementById('menu-toggle');
  const primaryNav = document.getElementById('primary-navigation');
  function closeMenu(){
    if(primaryNav){ primaryNav.classList.remove('open'); }
    if(menuToggle) menuToggle.setAttribute('aria-expanded','false');
  }

  if(menuToggle && primaryNav){
    menuToggle.addEventListener('click', ()=>{
      const isOpen = primaryNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(!!isOpen));
    });

    primaryNav.addEventListener('click', (e)=>{
      const a = e.target.closest('a');
      if(!a) return;
      // after navigation, close the menu (small delay to allow link activation)
      if(window.innerWidth <= 880) setTimeout(closeMenu, 120);
    });

    
    window.addEventListener('resize', ()=>{
      if(window.innerWidth > 880) closeMenu();
    });
  }


  const contactForm = document.getElementById('contact-form');
  if(contactForm){
    contactForm.addEventListener('submit', (e)=>{
      e.preventDefault();
      const form = e.currentTarget;
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const message = form.message.value.trim();
      const subject = encodeURIComponent(`Portfolio message from ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
      // open mail client
      window.location.href = `mailto:you@example.com?subject=${subject}&body=${body}`;
    });
  }

  // project modal previews
  const projectModal = document.getElementById('project-modal');
  const projectModalImg = document.getElementById('project-modal-img');
  const projectModalPdf = document.getElementById('project-modal-pdf');
  const projectModalCaption = document.getElementById('project-modal-caption');
  const projectModalPagination = document.getElementById('project-modal-pagination');
  const navPrev = document.querySelector('[data-modal-prev]');
  const navNext = document.querySelector('[data-modal-next]');
  const projectViewLinks = document.querySelectorAll('.project-actions .link[data-project-image], .project-actions .link[data-project-pdf], .project-actions .link[data-project-pdfs]');
  let currentAssetList = [];
  let currentAssetType = 'image';
  let currentAssetIndex = 0;

  function closeProjectModal(){
    if(!projectModal) return;
    projectModal.classList.remove('is-visible');
    projectModal.setAttribute('aria-hidden', 'true');
    if(projectModalImg){
      projectModalImg.src = '';
      projectModalImg.classList.remove('is-visible');
    }
    if(projectModalPdf){
      projectModalPdf.src = '';
      projectModalPdf.classList.remove('is-visible');
    }
    if(projectModalPagination) projectModalPagination.textContent = '';
    if(navPrev) navPrev.classList.remove('is-visible');
    if(navNext) navNext.classList.remove('is-visible');
    document.body.style.overflow = '';
    currentAssetList = [];
    currentAssetIndex = 0;
    currentAssetType = 'image';
  }

  function openProjectModal(src, title, type){
    if(!projectModal) return;
    if(type === 'pdf' && projectModalPdf){
      projectModalPdf.src = src;
      projectModalPdf.classList.add('is-visible');
      if(projectModalImg) projectModalImg.classList.remove('is-visible');
    }else if(projectModalImg){
      projectModalImg.src = src;
      projectModalImg.alt = title ? `${title} preview` : 'Project preview';
      projectModalImg.classList.add('is-visible');
      if(projectModalPdf) projectModalPdf.classList.remove('is-visible');
    }
    if(projectModalCaption) projectModalCaption.textContent = title || '';
    projectModal.classList.add('is-visible');
    projectModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function showAssetAt(index){
    if(!currentAssetList.length) return;
    currentAssetIndex = (index + currentAssetList.length) % currentAssetList.length;
    const src = currentAssetList[currentAssetIndex];
    const captionText = projectModalCaption ? projectModalCaption.textContent : '';
    openProjectModal(src, captionText, currentAssetType);
    if(projectModalPagination) projectModalPagination.textContent = `${currentAssetIndex + 1} / ${currentAssetList.length}`;
    const navControlsVisible = currentAssetList.length > 1;
    if(navPrev) navPrev.classList.toggle('is-visible', navControlsVisible);
    if(navNext) navNext.classList.toggle('is-visible', navControlsVisible);
  }

  projectViewLinks.forEach((link)=>{
    link.addEventListener('click', (e)=>{
      e.preventDefault();
      const multi = link.dataset.projectPdfs;
      currentAssetList = [];
      let src = link.dataset.projectImage || link.dataset.projectPdf;
      if(multi){
        currentAssetList = multi.split(',').map((item)=>item.trim()).filter(Boolean);
        src = currentAssetList[0];
      }
      if(!src) return;
      let title = link.dataset.projectTitle;
      if(!title){
        const project = link.closest('.project');
        if(project){
          const titleEl = project.querySelector('.project-title');
          if(titleEl) title = titleEl.textContent.trim();
        }
      }
      const type = link.dataset.projectPdf || multi ? 'pdf' : 'image';
      currentAssetType = type;
      currentAssetIndex = 0;
      openProjectModal(src, title, type);
      if(projectModalPagination){
        projectModalPagination.textContent = currentAssetList.length > 1 ? `1 / ${currentAssetList.length}` : '';
      }
      if(navPrev) navPrev.classList.toggle('is-visible', currentAssetList.length > 1);
      if(navNext) navNext.classList.toggle('is-visible', currentAssetList.length > 1);
    });
  });

  if(projectModal){
    projectModal.addEventListener('click', (e)=>{
      const target = e.target;
      if(target === projectModal || target.hasAttribute('data-close-modal')){
        closeProjectModal();
      }
    });
  }

  window.addEventListener('keydown', (e)=>{
    if(e.key === 'Escape' && projectModal && projectModal.classList.contains('is-visible')){
      closeProjectModal();
    }
    if(e.key === 'ArrowRight' && currentAssetList.length > 1){
      showAssetAt(currentAssetIndex + 1);
    }
    if(e.key === 'ArrowLeft' && currentAssetList.length > 1){
      showAssetAt(currentAssetIndex - 1);
    }
  });

  if(navPrev){
    navPrev.addEventListener('click', (e)=>{
      e.stopPropagation();
      if(currentAssetList.length > 1) showAssetAt(currentAssetIndex - 1);
    });
  }

  if(navNext){
    navNext.addEventListener('click', (e)=>{
      e.stopPropagation();
      if(currentAssetList.length > 1) showAssetAt(currentAssetIndex + 1);
    });
  }
})();

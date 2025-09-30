    // Utility
    const qs = s=>document.querySelector(s);
    const qsa = s=>document.querySelectorAll(s);

    const btnFloat = qs('#btnFloat');
    const btnHue = qs('#btnHue');
    const btnGlitch = qs('#btnGlitch');
    const btnBurst = qs('#btnBurst');
    const btnProgress = qs('#btnProgress');
    const btnDomParticles = qs('#btnDomParticles');
    const status = qs('#status');
    const hero = qs('#hero');
    const stage = qs('#stage');
    const heroTitle = qs('#heroTitle .clip');
    const burstEl = qs('#burst');
    const canvas = qs('#particleCanvas');

    // modal elements
    const modal = qs('#modal');
    const modalCard = qs('#modalCard');
    const modalIcon = qs('#modalIcon');
    const modalTitle = qs('#modalTitle');
    const modalText = qs('#modalText');
    const modalExtra = qs('#modalExtra');
    const modalClose = qs('#modalClose');
    const modalOverlay = qs('#modalOverlay');

    // Canvas setup
    const ctx = canvas.getContext('2d');
    function resizeCanvas(){
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.floor(canvas.clientWidth * dpr);
      canvas.height = Math.floor(canvas.clientHeight * dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    /* --------------------
       PARTICLE ENGINE (Canvas)
       -------------------- */
    let particles = [];
    function spawnParticles(x,y,count,options={}){
      const colors = [ 'rgba(111,66,193,0.95)','rgba(0,199,255,0.95)','rgba(255,107,107,0.95)','rgba(255,220,120,0.95)'];
      for(let i=0;i<count;i++){
        const angle = Math.random()*Math.PI*2;
        const speed = (Math.random()*2.6 + (options.speed||1.8));
        particles.push({
          x,y,
          vx:Math.cos(angle)*speed*(Math.random()*1.2+0.2),
          vy:Math.sin(angle)*speed*(Math.random()*1.2+0.2),
          life: Math.random()*60+40,
          size: Math.random()*6+2,
          color: colors[Math.floor(Math.random()*colors.length)]
        });
      }
    }

    function stepParticles(){
      for(let i=particles.length-1;i>=0;i--){
        const p = particles[i];
        p.vy += 0.06; // gravity
        p.x += p.vx; p.y += p.vy; p.life -= 1;
        p.size *= 0.994;
        if(p.life<=0 || p.y>canvas.height+20) particles.splice(i,1);
      }
    }

    function drawParticles(){
      ctx.clearRect(0,0,canvas.width,canvas.height);
      for(const p of particles){
        ctx.beginPath();
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life/80));
        ctx.arc(p.x, p.y, p.size, 0, Math.PI*2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function loop(){
      stepParticles();
      drawParticles();
      requestAnimationFrame(loop);
    }
    loop();

    // helper to update status
    function setStatus(txt){ status.textContent = 'Status: ' + txt }

    /* --------------------
       SHARED MODAL LOGIC
       -------------------- */
    function showPopup(type, title, text){
      modal.classList.add('show');
      modal.setAttribute('aria-hidden','false');
      // set variant class on card
      modalCard.className = 'modal-card ' + type;
      modalIcon.textContent = '★';
      modalTitle.textContent = title;
      modalText.textContent = text;
      modalExtra.innerHTML = '';

      // prepare per-type extras & animations
      switch(type){
        case 'floating':
          modalIcon.textContent = '🌊';
          // add tiny floating element inside modal
          modalExtra.innerHTML = '<div style="height:40px;display:grid;place-items:center"><div style="width:120px;padding:8px;border-radius:10px;background:rgba(255,255,255,0.02);">Hero is now floating</div></div>';
          // spawn a few canvas particles centered on modal
          spawnAroundModal(40);
          break;

        case 'hue':
          modalIcon.textContent = '🎨';
          modalExtra.innerHTML = '<div style="height:36px;display:flex;gap:8px;justify-content:center;align-items:center"><div style="width:80px;height:10px;border-radius:10px;background:linear-gradient(90deg,#6F42C1,#00C7FF)"></div><div style="width:80px;height:10px;border-radius:10px;background:linear-gradient(90deg,#FF6B6B,#FFD8A0)"></div></div>';
          break;

        case 'glitch':
          modalIcon.textContent = '⚡';
          // apply the glitch pattern on the modal title
          modalTitle.classList.add('glitch');
          modalTitle.setAttribute('data-text', title);
          // quick extra particle pop
          spawnAroundModal(24);
          break;

        case 'burst':
          modalIcon.textContent = '💥';
          modalExtra.innerHTML = '<div style="text-align:center;color:var(--muted)">Massive canvas burst triggered.</div>';
          // big canvas burst
          spawnParticles(stage.clientWidth/2, stage.clientHeight/2, 140, {speed:3});
          // DOM burst inside modal for emphasis
          domBurstInModal(28);
          break;

        case 'progress':
          modalIcon.textContent = '📊';
          modalExtra.innerHTML = '<div class="mini-bars"><div class="mini-bar"><i id="mbar1"></i></div><div class="mini-bar"><i id="mbar2"></i></div><div class="mini-bar"><i id="mbar3"></i></div></div>';
          // animate mini bars
          setTimeout(()=>{
            qs('#mbar1').style.width='78%';
            qs('#mbar2').style.width='54%';
            qs('#mbar3').style.width='92%';
          },60);
          // reset after a moment
          setTimeout(()=>{
            if(qs('#mbar1')){ qs('#mbar1').style.width='0%'; qs('#mbar2').style.width='0%'; qs('#mbar3').style.width='0%'; }
          },2700);
          break;

        case 'confetti':
          modalIcon.textContent = '🎉';
          modalExtra.innerHTML = '<div style="text-align:center;color:var(--muted)">Confetti incoming!</div>';
          domBurstInModal(48);
          spawnAroundModal(48, {speed:2.6});
          break;

        default:
          modalIcon.textContent = 'ℹ️';
      }

      // focus management
      modalClose.focus();
    }

    function closeModal(){
      modal.classList.remove('show');
      modal.setAttribute('aria-hidden','true');
      // cleanup
      modalTitle.classList.remove('glitch');
      modalTitle.removeAttribute('data-text');
      modalExtra.innerHTML = '';
      setStatus('Idle');
    }

    modalClose.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', closeModal);
    window.addEventListener('keyup', (e)=>{ if(e.key==='Escape') closeModal(); });

    // helper to spawn canvas particles around the modal center (coordinates relative to stage)
    function spawnAroundModal(count, opts={}){
      const mr = modalCard.getBoundingClientRect();
      const sr = stage.getBoundingClientRect();
      const x = (mr.left + mr.width/2) - sr.left; // relative to stage
      const y = (mr.top + mr.height/2) - sr.top;
      spawnParticles(x, y, count, opts);
    }

    // DOM burst positioned inside modal
    function domBurstInModal(count){
      const colors = ['#6F42C1','#00C7FF','#FF6B6B','#FFD8A0','#A0FFDF'];
      const mr = modalCard.getBoundingClientRect();
      // create ephemeral container
      const container = document.createElement('div');
      container.style.position='absolute'; container.style.left=mr.left+'px'; container.style.top=mr.top+'px'; container.style.width=mr.width+'px'; container.style.height=mr.height+'px'; container.style.pointerEvents='none'; container.style.zIndex=16000;
      document.body.appendChild(container);
      for(let i=0;i<count;i++){
        const el = document.createElement('div');
        el.style.width = el.style.height = (6 + Math.random()*12) + 'px';
        el.style.background = colors[Math.floor(Math.random()*colors.length)];
        el.style.position = 'absolute';
        el.style.left = (mr.width/2) + 'px';
        el.style.top = (mr.height/2) + 'px';
        el.style.borderRadius = Math.random()>0.5? '2px' : '50%';
        container.appendChild(el);
        const angle = Math.random()*Math.PI*2;
        const speed = 20 + Math.random()*80;
        const vx = Math.cos(angle)*speed;
        const vy = Math.sin(angle)*speed - 10;
        let life = 80 + Math.random()*40;
        (function frame(){
          if(life--<=0){ el.remove(); return; }
          const px = parseFloat(el.style.left) + vx*0.016*(80/life);
          const py = parseFloat(el.style.top) + vy*0.016*(80/life) + (1 - life/120)*60;
          el.style.left = px + 'px';
          el.style.top = py + 'px';
          el.style.opacity = Math.max(0, life/120);
          requestAnimationFrame(frame);
        })();
      }
      setTimeout(()=>{ container.remove(); }, 2400);
    }

    /* --------------------
       BUTTON ACTIONS (now show popup for every button)
       -------------------- */

    // 1) Float Hero — toggles float animation + small bloom on card
    btnFloat.addEventListener('click', ()=>{
      setStatus('Floating hero');
      hero.classList.toggle('btn-animate-float');
      spawnParticles(stage.clientWidth/2, stage.clientHeight/2, 26, {speed:1.8});
      btnFloat.classList.add('btn-animate-pop');
      showPopup('floating', 'Floating Hero', 'Hero section is now floating — enjoy the weightless vibe.');
      setTimeout(()=>btnFloat.classList.remove('btn-animate-pop'),900);
    });

    // 2) Shift Colors — toggles hue rotation on stage
    let hueOn=false;
    btnHue.addEventListener('click', ()=>{
      hueOn = !hueOn; setStatus(hueOn? 'Shifting colors':'Colors normal');
      if(hueOn){ stage.classList.add('bg-shift'); } else { stage.classList.remove('bg-shift'); }
      btnHue.classList.add('btn-animate-pop');
      showPopup('hue', 'Color Shift', hueOn? 'Color rotation enabled. Palette will slowly cycle.' : 'Color rotation disabled.');
      setTimeout(()=>btnHue.classList.remove('btn-animate-pop'),900);
    });

    // 3) Glitch text — transient glitch effect on hero title
    btnGlitch.addEventListener('click', ()=>{
      setStatus('Glitching text');
      heroTitle.parentElement.classList.add('glitch');
      heroTitle.parentElement.setAttribute('data-text', heroTitle.textContent.trim());
      spawnParticles(stage.clientWidth/2, stage.clientHeight*0.25, 16, {speed:1.4});
      btnGlitch.classList.add('btn-animate-pop');
      showPopup('glitch', 'Glitch Text', 'A transient glitch has been applied to the hero title.');
      setTimeout(()=>{ heroTitle.parentElement.classList.remove('glitch'); setStatus('Idle'); }, 1400);
      setTimeout(()=>btnGlitch.classList.remove('btn-animate-pop'),900);
    });

    // 4) Particle burst — big canvas burst from center
    btnBurst.addEventListener('click', ()=>{
      setStatus('Burst!');
      const r = stage.getBoundingClientRect();
      const cx = r.width/2; const cy = r.height/2;
      spawnParticles(cx, cy, 120, {speed:3});
      domBurst(cx, cy, 36);
      btnBurst.classList.add('btn-animate-pop');
      showPopup('burst', 'Particle Burst', 'Massive particle burst unleashed across the stage.');
      setTimeout(()=>btnBurst.classList.remove('btn-animate-pop'),900);
    });

    // 5) Fill Progress bars
    btnProgress.addEventListener('click', ()=>{
      setStatus('Filling bars');
      animateBar('#bar1', 78, 1400);
      animateBar('#bar2', 54, 1200);
      animateBar('#bar3', 92, 1700);
      btnProgress.classList.add('btn-animate-pop');
      showPopup('progress', 'Progress Started', 'Progress bars are filling — preview the animated meters.');
      setTimeout(()=>btnProgress.classList.remove('btn-animate-pop'),900);
    });


    // 6) DOM particles (confetti-like) - creates small colored divs that fly out
    btnDomParticles.addEventListener('click', ()=>{
      setStatus('DOM Confetti');
      domBurst(stage.clientWidth*0.7, stage.clientHeight*0.2, 48);
      spawnParticles(stage.clientWidth*0.7, stage.clientHeight*0.2, 48, {speed:2.4});
      btnDomParticles.classList.add('btn-animate-pop');
      showPopup('confetti', 'Confetti!', 'DOM confetti fired — enjoy the celebration.');
      setTimeout(()=>btnDomParticles.classList.remove('btn-animate-pop'),900);
    });


    /* --------------------
       PROGRESS BAR ANIMATION
       -------------------- */
    function animateBar(selector, toPercent, duration){
      const el = qs(selector);
      el.style.transition = `width ${duration}ms cubic-bezier(.2,.8,.2,1)`;
      requestAnimationFrame(()=> el.style.width = toPercent + '%');
      // reset after a bit
      setTimeout(()=>{ el.style.transition='width 800ms ease'; el.style.width='0%'; }, duration + 2200);
    }

    /* --------------------
       DOM PARTICLE BURST
       -------------------- */
    function domBurst(x,y,count){
      const colors = ['#6F42C1','#00C7FF','#FF6B6B','#FFD8A0','#A0FFDF'];
      for(let i=0;i<count;i++){
        const el = document.createElement('div');
        el.className = 'p';
        el.style.width = el.style.height = (6 + Math.random()*10) + 'px';
        el.style.background = colors[Math.floor(Math.random()*colors.length)];
        el.style.left = x + 'px';
        el.style.top = y + 'px';
        el.style.opacity = 1;
        el.style.transform = `translate(-50%,-50%)`;
        el.style.position = 'absolute';
        el.style.zIndex = 9999;
        el.style.borderRadius = Math.random()>0.5? '2px' : '50%';
        burstEl.appendChild(el);

        // calc trajectory
        const angle = Math.random()*Math.PI*2;
        const speed = 20 + Math.random()*70;
        const vx = Math.cos(angle)*speed;
        const vy = Math.sin(angle)*speed - 10;
        // animate via requestAnimationFrame for semantic control
        let life = 80 + Math.random()*40;
        (function frame(){
          if(life--<=0){ el.remove(); return; }
          const px = parseFloat(el.style.left) + vx*0.016*(80/life);
          const py = parseFloat(el.style.top) + vy*0.016*(80/life) + (1 - life/120)*60;
          el.style.left = px + 'px';
          el.style.top = py + 'px';
          el.style.opacity = Math.max(0, life/120);
          requestAnimationFrame(frame);
        })();
      }
      // clean up old nodes
      setTimeout(()=>{ while(burstEl.firstChild) burstEl.removeChild(burstEl.firstChild); }, 2500);
    }

    /* --------------------
       SMALL AUTO-HERO ANIMATIONS ON LOAD
       -------------------- */
    window.addEventListener('load', ()=>{
      heroTitle.style.opacity = 0;
      heroTitle.style.transform = 'translateY(10px)';
      setTimeout(()=>{
        heroTitle.style.transition = 'all .9s cubic-bezier(.2,.9,.3,1)';
        heroTitle.style.opacity = 1;
        heroTitle.style.transform = 'translateY(0)';
      },120);

      // gentle floating of hero
      hero.classList.add('btn-animate-float');
      setTimeout(()=>hero.classList.remove('btn-animate-float'), 1800);
    });

    /* --------------------
       FUN: sequence of small background color grading flash on double click of stage
       -------------------- */
    let dbl = 0;
    stage.addEventListener('click', ()=>{
      dbl++;
      if(dbl>1){
        setStatus('Flash color grade');
        stage.style.transition = 'filter 1s cubic-bezier(.2,.9,.3,1)';
        stage.style.filter = 'contrast(1.15) saturate(1.2) hue-rotate(12deg)';
        spawnParticles(stage.clientWidth/2, stage.clientHeight/2, 40);
        setTimeout(()=>{ stage.style.filter=''; setStatus('Idle'); }, 900);
        dbl=0;
      }
      setTimeout(()=>dbl=0, 350);
    });

    // Accessibility: keyboard triggers
    ['btnFloat','btnHue','btnGlitch','btnBurst','btnProgress','btnDomParticles'].forEach(id=>{
      const e = qs('#'+id);
      e.addEventListener('keyup', (ev)=>{ if(ev.key==='Enter' || ev.key===' ') e.click(); });
    });

    // ensure canvas positions correct for burst spawn
    function canvasClientToLocal(x,y){
      const r = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      return {x:(x - r.left)*dpr, y:(y - r.top)*dpr};
    }

    // adapt spawn calls to local coordinate system
    const oldSpawn = spawnParticles;
    spawnParticles = function(x,y,count,opts){
      // if numeric arguments likely relative to stage client area, convert
      const r = stage.getBoundingClientRect();
      const cx = r.left + x;
      const cy = r.top + y;
      const pos = canvasClientToLocal(cx, cy);
      oldSpawn(pos.x, pos.y, count, opts);
    }

    // minimal touch support: spawn small particles where user touches
    window.addEventListener('pointerdown', (e)=>{
      if(e.target.closest('.action')) return; // ignore clicks on buttons
      const r = stage.getBoundingClientRect();
      const x = e.clientX - r.left; const y = e.clientY - r.top;
      spawnParticles(x, y, 12, {speed:1.6});
    });

// GemPeak's orange tabby. All rig coordinates refer to the 1188 × 792 hero artwork.
(() => {
  'use strict';
  const {sin, cos, PI, min, max} = Math;
  const ink = '#21183f';
  const clamp = x => max(0, min(1, x));
  const ease = x => { const k = clamp(x); return k * k * (3 - 2 * k); };
  const pulse = (t, start, attack, hold, release) =>
    ease((t - start) / attack) * (1 - ease((t - start - attack - hold) / release));
  const taps = (t, beats) => beats.reduce((v, b) => max(v, pulse(t, b, .11, .056, .145)), 0);
  const leftBeats = [.44, .87, 2.65, 3.05, 4.65, 5.27, 6.82, 7.17];
  const rightBeats = [.04, 1.24, 1.57, 1.96, 3.55, 3.9, 5, 5.62, 6.13, 7.55];

  function rig(img, ctx) {
    // Isolate each rigid part once. Occlusion is determined by the drawing order.
    function part(x, y, w, h, mask) {
      const tile = document.createElement('canvas');
      tile.width = w; tile.height = h;
      const pen = tile.getContext('2d');
      pen.translate(-x, -y);
      if (mask) pen.clip(new Path2D(mask));
      pen.drawImage(img, 0, 0, 1188, 792);
      return () => ctx.drawImage(tile, x, y);
    }
    const heart = part(100, 43, 176, 160, "M100 43H276V165L237 201H100Z");
    const gem = part(16, 239, 215, 200,'M16 239H231V339L175 439H140L16 381Z');
    const star = part(900, 25, 280, 307);
    const rays = part(236, 170, 81, 122,'M271 170H316V292H236V211H271Z');
    const glints = [[342,64,36,41],[102,466,37,42],[1073,411,27,32],[1104,371,27,32]]
      .map(([x,y,w,h]) => ({x,y, show:part(x-w,y-h,w*2,h*2,
        'M'+x+' '+(y-h)+' l'+w+' '+h+' -'+w+' '+h+' -'+w+' -'+h+'Z')}));
    const head = part(315,0,580,428,
      'M315 120H384V0H895V335L832 400L780 408Q756 416 727 415Q673 395 632 408Q632 373 599 357Q569 341 549 363L485 348Q474 300 398 328Q383 306 342 307L315 300Z');
    const body = part(76,407,1033,385,
      'M76 514H145L164 493V443L196 426L244 404H275Q273 431 292 448L286 480L264 513L311 533L353 520Q353 497 400 487L513 506L565 566L625 544L649 506Q667 526 702 518L735 422Q819 517 800 612Q851 593 916 626Q987 612 1027 533L1109 538V792H76Z');
    const toes = part(238,472,530,220,
      'M257 551Q260 478 320 488Q400 497 382 613L300 638Z M608 623Q617 516 692 520Q773 525 732 633L681 660Z');
    const pad = part(283,310,370,278,
      'M290 490Q283 450 330 397Q375 393 378 371Q397 365 401 337Q410 309 450 320Q478 326 483 352L553 369Q568 344 599 359Q633 375 625 404L631 408Q607 415 607 444Q602 470 623 479Q623 497 645 502Q634 568 581 575Q542 579 518 521Q500 494 428 486Q391 481 360 506Q330 475 290 490Z');
    const left = part(279,304,128,112,
      'M286 371Q295 329 332 316Q367 300 390 325Q410 351 373 367Q366 399 332 393Q300 428 286 371Z');
    const right = part(604,399,99,110,
      'M611 436C619 391 677 396 695 438Q711 490 656 501Q624 500 623 475Q601 466 611 436Z');

    function pivot(x,y,angle,dx=0,dy=0,s=1) {
      ctx.save();
      ctx.translate(x+dx,y+dy);
      ctx.rotate(angle);
      ctx.scale(s,s);
      ctx.translate(-x,-y);
    }
    function shape(d, color, stroke, width=5) {
      const path = new Path2D(d);
      ctx.fillStyle=color; ctx.fill(path);
      if (stroke) { ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(path); }
      return path;
    }
    function oval(x,y,w,h,fill,angle=0) {
      ctx.beginPath();ctx.ellipse(x,y,w,h,angle,0,2*PI);
      ctx.fillStyle=fill;ctx.fill();
    }
    function gradient(x,y,a,b,colors) {
      const g=ctx.createLinearGradient(x,y,a,b);
      colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
      return g;
    }

    // Keep the base attached to the body. The curl and the tip follow with
    // different phases, so the tail flexes rather than swinging as one piece.
    function wag(t, excitement) {
      const sway = phase => sin(t*3.15-phase)+.19*sin(t*6.3-phase)
        + .44*excitement*sin(t*12-phase);
      const dx=18+47*sway(1.1), dy=7+30*sway(1.86);
      const bend=15*sway(.2), lift=10*sway(.8);
      const tail = new Path2D();
      tail.moveTo(777,546);
      tail.bezierCurveTo(886,580,969+dx*.6,453+dy,893+dx,459+dy);
      tail.bezierCurveTo(814+dx,459+dy,842+dx,341+dy,935+dx,349+dy);
      tail.bezierCurveTo(1092+bend,356+lift,1082+bend,615,850,634);
      tail.lineTo(773,634);tail.closePath();
      ctx.save();
      ctx.fillStyle=gradient(921,364+dy,959,620,['#ffcc72','#ff9034','#ffac4a','#fa8a63']);
      ctx.fill(tail);ctx.clip(tail);
      ctx.save();ctx.translate(dx,dy);
      shape('M866 473Q861 374 928 329L986 345Q893 387 905 471Z','#cc592b');
      ctx.restore();
      ctx.save();ctx.translate(bend,dy*.75);
      shape('M883 484C914 395 1002 409 1069 463L1067 511Q994 429 899 492Z','#c65628');
      ctx.restore();
      ctx.save();ctx.translate(bend*.55,lift*.4);
      shape('M862 529Q965 470 1014 587L968 617Q955 535 862 529Z','#c55328');
      shape('M818 530Q905 538 898 642H850Q866 572 818 530Z','#bc502a');
      ctx.restore();
      ctx.lineWidth=25;ctx.strokeStyle='#a02a4933';ctx.stroke(tail);
      ctx.beginPath();ctx.moveTo(860+dx,404+dy);
      ctx.quadraticCurveTo(880+dx,361+dy,922+dx,362+dy);
      ctx.strokeStyle='#ffecacbd';ctx.lineWidth=7;ctx.lineCap='round';ctx.stroke();
      ctx.restore();ctx.strokeStyle=ink;ctx.lineWidth=6;ctx.stroke(tail);
    }

    function eye(x,y,tilt,open,gazeX,gazeY,shine) {
      if (open<.015) return;
      ctx.save();ctx.translate(x,y);ctx.rotate(tilt);
      // The original smile becomes the upper lid as the eye opens.
      const top=-24-50*open, bottom=-18+68*open;
      const a=34+15*open,b=27+18*open;
      const lid=new Path2D();
      lid.moveTo(-42,4);
      lid.bezierCurveTo(-a,top,b,top,43,5);
      lid.bezierCurveTo(28+10*open,bottom,-26-12*open,bottom,-42,4);
      lid.closePath();
      ctx.save();ctx.clip(lid);
      ctx.fillStyle='#fff9ed';ctx.fillRect(-50,-80,100,140);
      ctx.translate(gazeX-3,gazeY-10);
      oval(0,0,37,48,gradient(0,-32,0,50,['#1c101f','#301228','#4a1725','#ae4821']));
      oval(-1,3,29,35,'#231122');
      oval(0,35,17,4,'#f19039',-.05);
      oval(-14,-16,10,12,'#fffef5',.4);
      oval(-23,-1,4,4,'#fffafa');
      ctx.translate(10,6);ctx.rotate(-tilt);ctx.scale(shine,shine);
      shape('M0 -16 L5 -6 16 -4 8 4 10 15 0 10 -10 15 -8 4 -16 -4 -5 -6Z','#ffe366');
      ctx.restore();
      ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle='#230e24';ctx.lineWidth=6;ctx.stroke(lid);
      ctx.beginPath();ctx.moveTo(-43,4);ctx.bezierCurveTo(-a,top,b,top,42,5);
      ctx.lineWidth=10;ctx.stroke();ctx.restore();
    }

    function gamepad(l,r,time) {
      // The grip and the two paws have independent contact poses.
      pivot(474,445,.022*sin(time*3.1)+.023*(r-l),2*sin(time*2),3*(l+r));
      shape('M289 487Q283 421 343 364Q370 338 398 338Q409 303 457 320Q481 328 483 349L551 367Q566 343 601 358Q631 370 629 403L645 431Q655 500 626 547Q589 600 540 564Q532 559 510 521Q501 501 434 488Q409 481 363 511Q324 481 289 487Z',
        gradient(380,354,330,490,['#fdf6ff','#f9f6ff','#d6b9ff','#bc87ed']),ink,6);
      pad();
      // Compress a button into its socket, flash on contact and release.
      if (r>.45) {
        const f=ease((r-.45)/.45);
        ctx.save();ctx.globalAlpha=f;
        oval(589,449,21,20,'#451c40');
        oval(589,450,17,16,'#ff5762');
        oval(582,444,5,4,'#fff3df');
        ctx.restore();
      }
      if (l>.62) {
        ctx.save();ctx.globalAlpha=(l-.62)*.94;
        shape('M371 398L381 382 402 390 395 412 372 406Z','#988dfb');
        ctx.restore();
      }
      // The orange sleeves extend under the white paws while pressing.
      ctx.save();ctx.translate(31*l,31*l);
      shape('M284 372Q299 319 341 314Q375 304 390 328Q404 354 372 367Q368 395 333 390Q287 431 284 372Z','#ffe1ca','#3d1b32',5);
      left();
      ctx.restore();
      ctx.save();ctx.translate(-41*r,6*r);
      shape('M654 409C686 405 741 419 731 463C722 503 694 512 649 501Z',gradient(701,412,703,498,['#ffaa4c','#ff953d','#ef792e']));
      shape('M611 439C617 393 682 396 695 438Q710 488 657 500Q625 500 624 474Q601 464 611 439Z','#ffe4d3','#421b32',5);
      shape('M654 500Q719 519 733 461Q728 504 695 506Q666 507 654 500Z','#68202a');
      right();
      ctx.restore();
      for(const [level,x,y,dir] of [[l,405,413,-1],[r,596,478,1]]){
        if(level<.51)continue;
        ctx.save();ctx.translate(x,y);ctx.scale(dir,1);
        ctx.globalAlpha=ease((level-.52)*3);
        ctx.lineCap='round';ctx.lineWidth=6;ctx.strokeStyle='#f49e24';
        ctx.beginPath();ctx.moveTo(-24,10);ctx.lineTo(-37,14);
        ctx.moveTo(-17,21);ctx.lineTo(-25,32);ctx.stroke();ctx.restore();
      }
      ctx.restore();
    }

    function celebration(age) {
      if(age<0||age>1.35)return;
      for(let i=0;i<10;i++){
        const u=clamp((age-i*.036)/.98);
        if(u===0||u===1)continue;
        const facing=i%2?1:-1;
        const x=603+facing*(220+u*(135+40*(i%4)));
        const y=370+23*(i%5)-(460+40*(i%4))*u+296*u*u;
        ctx.save();ctx.translate(x,y);
        ctx.globalAlpha=1-ease((u-.6)/.4);
        ctx.rotate(facing*(u-.4)*1.3);const k=sin(PI*u)*(.68+.14*(i%3));ctx.scale(k,k);
        if(i%3===0)shape('M0 20C-9 13-33-2-22-16Q-12-28 0-14Q12-28 22-16C33-2 9 13 0 20Z','#ff788e',ink,3);
        else shape('M0-28Q4-5 23 0Q4 5 0 28Q-4 5-23 0Q-4-5 0-28Z',i%2?'#ffd44b':'#fcfaf0',ink,3);
        ctx.restore();
      }
    }

    return (t,gazeX,gazeY,age) => {
      const beat=t%8, cycle=t%12;
      const bonus=pulse(age,0,.13,.72,.54);
      const l=max(taps(beat,leftBeats),taps(age,[.04,.48,.85]));
      const r=max(taps(beat,rightBeats),taps(age,[.23,.64,1.03]));
      const blink=max(pulse(cycle,1.6,.082,.045,.127),pulse(cycle,4.25,.09,.035,.125),
        pulse(cycle,4.58,.07,.038,.11),pulse(cycle,7.51,.105,.78,.18),pulse(cycle,10.95,.08,.05,.14));
      const wink=pulse(age,.08,.09,.46,.17);
      const nod=sin(t*2.8)*4+2.2*(l+r)-8*bonus+3*sin(t*13)*bonus;
      const tilt=sin(t*1.65)*.025+.013*(r-l)-.049*bonus;
      const look=sin(t*1.7)*2.5+gazeX*6;
      const shine=.85+.10*sin(t*3.2)+bonus*.42;
      ctx.clearRect(-72,-72,1332,936);
      ctx.lineJoin='round';
      pivot(195,130,.065*sin(2.5*t),0,10*sin(t*2.3),1+.045*sin(t*3.3)+bonus*.10);
      heart();ctx.restore();
      pivot(128,340,.105*sin(t*1.74),0,14*cos(t*2.1));gem();ctx.restore();
      pivot(1037,195,.085*cos(t*2.3),0,11*sin(t*2.7),1+.05*bonus);star();ctx.restore();
      glints.forEach(({x,y,show},i)=>{
        pivot(x,y,.12*sin(t*3+i),0,0,.88+.21*sin(t*3+i*2));
        show();ctx.restore();
      });
      pivot(314,232,tilt,0,nod,1+.07*(r+l));rays();ctx.restore();

      // Rear cloud, then moving tail, body, head, controls and foreground.
      shape('M758 469 Q864 404 908 521C953 545 1047 475 1091 580L1010 652 779 657Z','#f9faff',ink,6);
      shape('M775 494Q850 428 902 514Q891 490 875 491Q952 530 961 590L795 593Z','#c3d9ff');
      wag(t,bonus);
      shape('M278 401Q267 327 348 311L704 387C780 417 839 575 794 618L739 665 514 696 309 631 279 519 315 464Q281 448 278 401Z',
        gradient(580,370,607,576,['#ffb154','#fe8d3c','#f59335']),ink,7);
      shape('M325 390Q311 410 293 404Q309 435 322 431L352 411Z','#c25733');
      shape('M451 462C398 491 372 609 456 645L558 662Q637 589 587 493Z','#ffe4d4');
      body();
      shape('M740 421Q792 473 807 548Q816 587 793 618', 'transparent',ink,6);
      shape('M775 467Q768 452 744 436Q771 517 703 516Q742 516 757 480Z','#cf5827');
      shape('M688 495Q748 491 730 440Q746 461 739 484Q724 505 688 495Z','#dc652c');
      shape('M354 379Q385 294 503 343L644 391Q612 434 487 424Z','#fff0df');
      pivot(569,367,tilt,0,nod);
      shape('M357 298Q393 341 484 369L646 406 729 395 438 280Z','#fff1df');
      head();
      eye(473,225,.235,1-blink*(1-bonus),look,gazeY*5,shine);
      eye(652,266,.235,(1-blink*(1-bonus))*(1-wink),look,gazeY*5,shine);
      ctx.restore();
      gamepad(l,r,t);
      toes();
      celebration(age);
    };
  }



  // Runtime: keep the existing picture for no-JS, low-motion and canvas fallback.
  const root = document.documentElement;
  const host = document.querySelector('.mascot');
  if (!host || !window.Path2D || !window.ResizeObserver) return;
  const img = host.querySelector('img');
  const button = host.querySelector('button');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx || !button) return;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.className = 'cat-scene';

  function mount() {
    if (!img.naturalWidth) return;
    const draw = rig(img,ctx);
    const target = {x:0,y:0};
    let inView=true, running=false, frameId=0, last=0;
    let time=0, touchAt=-10, x=0, y=0, ready=false;
    const paused = () => root.classList.contains('paused');

    function paint() {
      draw(time,x,y,time-touchAt);
      if (!ready) {
        host.classList.add('alive');
        ready = true;
      }
    }
    function size() {
      const pixels = Math.min(1332, Math.round(host.clientWidth * 1332 / 1188 * Math.min(window.devicePixelRatio || 1, 2)));
      if (!pixels || (canvas.width === pixels && ready)) return;
      canvas.width = pixels;
      canvas.height = Math.round(pixels * 936 / 1332);
      ctx.setTransform(canvas.width/1332,0,0,canvas.height/936,0,0);
      ctx.translate(72,72);
      if (ready || !paused()) paint();
    }
    function tick(now) {
      if (!running) return;
      frameId=requestAnimationFrame(tick);
      if (last && now-last<32) return;
      const dt=last ? Math.min(.08,(now-last)/1000) : 0;
      last=now;
      time+=dt;
      const follow=1-Math.exp(-12*dt);
      x+=(target.x-x)*follow;
      y+=(target.y-y)*follow;
      paint();
    }
    function sync() {
      button.hidden=paused();
      const play=inView && !document.hidden && !paused();
      if (play===running) return;
      running=play;
      last=0;
      if (play) frameId=requestAnimationFrame(tick);
      else cancelAnimationFrame(frameId);
    }
    host.insertBefore(canvas,button);
    size();
    new ResizeObserver(size).observe(host);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        inView=entry.isIntersecting;
        sync();
      }).observe(host);
    }
    new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['class']});
    document.addEventListener('visibilitychange',sync);
    button.addEventListener('click',()=>{
      if (!running || time-touchAt < .32) return;
      touchAt=time;
    });
    host.addEventListener('pointermove',event=>{
      if (!running || event.pointerType==='touch') return;
      const rect=host.getBoundingClientRect();
      target.x=clamp((event.clientX-rect.left)/rect.width)*2-1;
      target.y=clamp((event.clientY-rect.top)/rect.height)*2-1;
    });
    host.addEventListener('pointerleave',()=>{target.x=target.y=0;});
    sync();
  }
  if (img.complete) mount();
  else img.addEventListener('load',mount,{once:true});
})();

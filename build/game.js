const Lightshift=(()=>{
 const $=id=>document.getElementById(id),clamp=x=>Math.max(0,Math.min(1,x));
 const icon=path=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+path+'</svg>';
 const lamp=icon('<path d="M9 5V3h6v2M6 6h12l-1 2H7zM7 8l-1 9h12l-1-9M7 20h10M12 11v3"/>');
 const astro=[icon('<circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>'),icon('<path d="M19.8 15.1A9 9 0 1 1 9.1 4.4a7.7 7.7 0 0 0 10.7 10.7Z" fill="currentColor"/><path d="M17 3v6m-3-3h6"/>')];
 $('stamp').innerHTML=lamp;$('signals').innerHTML=lamp.repeat(3);const signals=[...$('signals').children];
 $('pause').innerHTML=icon('<path stroke-width="4" d="M8 5v14M16 5v14"/>');
 $('restart').innerHTML=icon('<path d="M4 5v6h6M4 11a8 8 0 1 1 1 5"/>');
 for(const [b,d] of [[1,'M15 5l-7 7 7 7'],[2,'M9 5l7 7-7 7']])document.querySelector('[data-bit="'+b+'"]').innerHTML=icon('<path d="'+d+'"/>');
 const mapped={ArrowLeft:1,KeyA:1,ArrowRight:2,KeyD:2,Space:4,ArrowUp:4,KeyW:4,KeyZ:4,KeyX:8,ShiftLeft:8,ShiftRight:8};
 const keys=new Set(),pointers=new Map(),mark=[...document.querySelectorAll('#track i')];
 const tape=DEMO_ROUTE.flatMap(([m,n])=>Array(n).fill(m));
 let replay=false;
 let pending=0,s=Quay.make(),paused=false,began=false,face=1,clock=0,carry=0,prev=0,phase=-1,count=-1,msg='',expires=0,view,wonAt=null;
 function say(m,d){msg=m;expires=clock+d}
 function release(){keys.clear();pointers.clear();pending=0;for(const e of document.querySelectorAll('[data-bit]'))e.classList.remove('held')}
 function inputs(){let m=0;for(const c of keys)m|=mapped[c];for(const b of pointers.values())m|=b;return m}
 function showSheet(head,note,label){
   $('title').textContent=head;$('note').textContent=note;$('overtitle').textContent=s.win?'LIGHTS DELIVERED':'LIGHTSHIFT QUAY';
   $('go').textContent=label;$('reset').hidden=s.win;$('watch').hidden=replay&&!s.win;$('sheet').hidden=false;
   $('hud').inert=$('controls').inert=true;$('go').focus({preventScroll:true});
 }
 function halt(help=false){
   if(paused||s.win||!view)return;
   paused=true;carry=0;release();
   const guide='向右走，跳过水面。起跳后再切换日月，让有符号的落脚台变实。普通木台始终安全。点亮三盏灯，穿过右侧门楼。走过中途的旗子后，落水会从那里重来。';
   showSheet(help?'怎么过港':'停靠片刻',guide+' 键盘用 ← →、空格和 X，P 暂停。',began?'继续送灯':'出发')
 }
 function resume(){paused=false;prev=0;carry=0;$('sheet').hidden=true;$('hud').inert=$('controls').inert=false;document.activeElement?.blur()}
 function reset(){replay=false;$('demo').hidden=true;s=Quay.make();began=false;face=1;clock=0;count=phase=-1;expires=0;wonAt=null;release();resume();render(-1)}
 function toggle(){if(s.win)return;paused?resume():halt()}
 try{view=createQuayView(THREE,$('world'),s)}
 catch(e){
   console.error(e);$('go').hidden=$('reset').hidden=true;
   showSheet('画面未能启动','请用支持 WebGL 2 的浏览器打开，并检查硬件加速是否可用。','');
   $('reset').hidden=$('watch').hidden=true;return null
 }
 $('pause').onclick=()=>halt();$('help').onclick=()=>halt(true);$('restart').onclick=$('reset').onclick=reset;
 $('go').onclick=()=>s.win?reset():resume();
 $('demo').onclick=reset;
 $('watch').onclick=()=>{reset();replay=true;$('demo').hidden=false};
 addEventListener('keydown',e=>{
   if(e.ctrlKey||e.metaKey||e.altKey)return;
   if(e.code==='KeyR'){if(!e.repeat)reset();e.preventDefault();return}
   if(e.code==='Escape'||e.code==='KeyP'){if(!e.repeat)toggle();e.preventDefault();return}
   if(replay||s.win||paused||!(e.code in mapped)||((e.code==='Space')&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible')))return;
   e.preventDefault();if(!e.repeat&&!keys.has(e.code)){pending|=mapped[e.code];keys.add(e.code)}
 });
 addEventListener('keyup',e=>keys.delete(e.code));
 for(const e of document.querySelectorAll('[data-bit]')){
   const b=+e.dataset.bit;
   e.onpointerdown=ev=>{ev.preventDefault();if(replay||paused||s.win)return;e.setPointerCapture(ev.pointerId);pointers.set(ev.pointerId,b);pending|=b;e.classList.add('held')};
   e.onpointercancel=e.onpointerup=e.onlostpointercapture=ev=>{pointers.delete(ev.pointerId);if(![...pointers.values()].includes(b))e.classList.remove('held')}
 }
 addEventListener('blur',()=>{release();if(began)halt()});
 document.addEventListener('visibilitychange',()=>{prev=0;carry=0;release();if(document.hidden&&began)halt()});
 addEventListener('resize',()=>{view.resize();render(-1)});
 function one(m){
   const died=s.deaths,cp=s.cp,held=s.held;
   if(m)began=true;
   if(!began||s.win)return;
   Quay.step(s,m);
   if(m&1&&!(m&2))face=-1;else if(m&2&&!(m&1))face=1;
   const n=s.lights.filter(l=>l.on).length;
   if(s.deaths!==died){face=1;say(s.cp?'已返回中途码头 · 亮灯 '+n+'/3':'准备好，再试一次',1.3)}
   else if(cp!==s.cp)say('中途码头 · 已记住位置',1.35);
   else if(n>count){say(n===3?'三灯齐了，去门楼！':'点亮港灯  '+n+' / 3',.92);view.burst(clock,s.x,s.y+.8)}
   else if((m&8)&&!(held&8)&&s.ground===-1&&s.vy<0&&s.y<-.3)say('先跳，再切换',.65);
   if(s.win){wonAt=clock;release();say('潮灯港 · 今夜灯火齐明',2);view.burst(clock,s.x,s.y+.8)}
   count=n
 }
 function render(dt){
   if(s.phase!==phase){
     phase=s.phase;$('harbor').classList.toggle('moon',!!phase);$('phaseName').textContent=phase?'月相':'日相';$('phase').innerHTML=astro[phase];$('phase').style.background=phase?'#aedbff':'#ffd461';$('change').innerHTML=astro[1-phase];
     $('change').setAttribute('aria-label',phase?'切换为日相':'切换为月相')
   }
   count=s.lights.filter(v=>v.on).length;
   const write=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v};
   s.lights.forEach((l,i)=>{
     const cls=l.on?'on':'off';
     if(signals[i].getAttribute('class')!==cls){signals[i].setAttribute('class',cls);mark[i].className=cls;mark[i].style.left=l.x/Quay.goal*100+'%'}
   });
   write('fraction',count+'/3');const pos=clamp(s.x/Quay.goal);
   $('spot').style.left=$('line').style.width=(pos*100).toFixed(2)+'%';
   write('distance',Math.round(Math.max(0,s.x))+' m');
   write('district',s.win?'灯火齐明':s.x<11?'起航码头':s.x<20?'双相栈桥':s.x<28?'中途码头':s.x<37?'摆渡湾':'灯塔门楼');
   let lesson='';
   if(clock<expires)lesson=msg;
   else if(!began||s.x<1.05&&s.ground===0)lesson='向右跳，点亮三盏港灯';
   else if(s.ground===s.platforms.length-1&&!s.win&&face>0)lesson=count===3?(s.x>Quay.goal?'← 走回门楼下':'走到门楼下 →'):'← 还有 '+(3-count)+' 盏灯，向左补亮';
   else{
     const to=s.platforms[s.lastDeck+face],base=s.platforms[s.lastDeck];
     if(to&&to.p>=0&&to.p!==s.phase){
       const dir=face>0?'→ ':'← ',name=to.p?'月相':'日相';
       if(s.ground>=0)lesson=dir+(base.p<0?'切到'+name+'再跳':'先跳起，空中切到'+name);
       else if(s.y>=to.y-.05&&face*(s.x-base.x)>.1&&face*(to.x-s.x)>-to.w/2)lesson=dir+'现在切到'+name
     }
   }
   write('lesson',lesson);
   view.paint(s,clock,dt,face)
 }
 function loop(now){
   const dt=prev?Math.min(.1,Math.max(0,(now-prev)/1000)):0;prev=now;
   if(!paused&&!document.hidden){
     clock+=dt;
     if(!s.win){
       carry+=dt*Quay.hz;
       while(carry>=1&&!s.win){const m=replay?tape[s.tick]:(inputs()|pending);pending=0;one(m);carry-=1}
     }
     render(dt);
     if(wonAt!==null&&clock-wonAt>=1.05){
       paused=true;
       showSheet(replay?'回放完成':'三灯齐明',(replay?'这次按键回放点亮了三盏灯。':'穿过了十二座跳台组成的航道。')+'模拟用时 '+(s.tick/Quay.hz).toFixed(2)+' 秒，落水 '+s.deaths+' 次。',replay?'自己来玩':'再走一趟')
     }
   }
   requestAnimationFrame(loop)
 }
 render(-1);requestAnimationFrame(loop);
 return {snapshot:()=>({tick:s.tick,x:s.x,y:s.y,vx:s.vx,vy:s.vy,ground:s.ground,lastDeck:s.lastDeck,count,phase:s.phase,cp:s.cp,deaths:s.deaths,win:s.win,paused,replay,stats:view.stats()})}
})();

(function(){
 function $(id){return document.getElementById(id)}
 function qa(s){return Array.prototype.slice.call(document.querySelectorAll(s))}
 var root=document.documentElement,
  reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,
  hasIO='IntersectionObserver' in window,
  redraw=function(){};

 var yr=$('yr');if(yr)yr.textContent=new Date().getFullYear();

 /* Theme toggle (remembers the choice) */
 var tb=$('theme');
 function effective(){return root.getAttribute('data-theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}
 function paintBtn(){var d=effective()==='dark';tb.textContent=d?'\u2600':'\u263E';tb.setAttribute('aria-label',d?'Switch to light theme':'Switch to dark theme')}
 tb.addEventListener('click',function(){var n=effective()==='dark'?'light':'dark';root.setAttribute('data-theme',n);try{localStorage.setItem('theme',n)}catch(e){}paintBtn();redraw()});
 paintBtn();

 /* Mobile menu */
 var mb=$('menu'),nav=$('nav');
 mb.addEventListener('click',function(){
  var o=nav.classList.toggle('open');
  mb.setAttribute('aria-expanded',o?'true':'false');
  mb.setAttribute('aria-label',o?'Close menu':'Open menu');
  mb.textContent=o?'\u2715':'\u2630';
 });
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open'))mb.click()});

 /* Highlight the current page in the menu */
 var cur=location.pathname.split('/').pop()||'index.html';
 if(cur.indexOf('.')<0)cur+='.html';
 qa('#nav a').forEach(function(a){if(a.getAttribute('href')===cur){a.classList.add('active');a.setAttribute('aria-current','page')}});

 /* Scroll progress, header state, back-to-top */
 var bar=$('bar'),hdr=document.querySelector('header.top'),up=$('up');
 function onScroll(){
  var h=root.scrollHeight-innerHeight,y=window.pageYOffset;
  bar.style.width=(h>0?y/h*100:0)+'%';
  hdr.classList.toggle('scrolled',y>10);
  up.classList.toggle('show',y>600);
 }
 addEventListener('scroll',onScroll,{passive:true});onScroll();
 up.addEventListener('click',function(){window.scrollTo({top:0,behavior:reduce?'auto':'smooth'})});

 /* Reveal on scroll */
 var rv=qa('.reveal');
 if(hasIO&&!reduce){
  var ro=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');ro.unobserve(e.target)}})},{threshold:.08});
  rv.forEach(function(el){ro.observe(el)});
 }else rv.forEach(function(el){el.classList.add('in')});

 /* Typing effect (home) */
 var rot=$('rot');
 if(rot){
  var words=['computer vision','medical image analysis','deep learning','novel optimizers'];
  if(reduce){rot.textContent=words[0]}
  else{
   var wi=0,ci=0,del=false;
   (function tick(){
    var w=words[wi],d=del?35:70;
    rot.textContent=w.slice(0,ci);
    if(!del&&ci===w.length){del=true;d=1400}
    else if(del&&ci===0){del=false;wi=(wi+1)%words.length;d=350}
    else ci+=del?-1:1;
    setTimeout(tick,d);
   })();
  }
 }

 /* Counters */
 function countUp(el,to){
  if(reduce||to<2){el.textContent=to;return}
  var t0=performance.now(),dur=900;
  (function f(t){var p=Math.min((t-t0)/dur,1);el.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)})(t0);
 }
 function runNum(el){var to=parseInt(el.getAttribute('data-count'),10);if(isNaN(to)||el._done)return;el._done=true;countUp(el,to)}
 var nio=hasIO?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target._seen=true;runNum(e.target);nio.unobserve(e.target)}})},{threshold:.4}):null;
 qa('[data-count],[data-live]').forEach(function(el){if(nio)nio.observe(el);else{el._seen=true;runNum(el)}});
 function setLive(k,v){var el=document.querySelector('[data-live="'+k+'"]');if(!el)return;el.setAttribute('data-count',v);if(el._seen)runNum(el)}

 /* Copy email */
 var cp=$('copy');
 if(cp)cp.addEventListener('click',function(){
  function done(t){cp.textContent=t;setTimeout(function(){cp.textContent='Copy email'},1800)}
  var em=cp.getAttribute('data-email');
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(em).then(function(){done('Copied \u2713')},function(){done('Copy failed')});
  else done('Copy failed');
 });

 /* Contact form: opens the visitor's mail app */
 var cf=$('cf');
 if(cf)cf.addEventListener('submit',function(e){
  e.preventDefault();
  var n=$('cn').value.trim(),m=$('cm').value.trim(),to=cf.getAttribute('data-email');if(!n||!m)return;
  location.href='mailto:'+to+'?subject='+encodeURIComponent('Portfolio message from '+n)+'&body='+encodeURIComponent(m+'\n\n\u2014 '+n);
  $('cs').textContent='Opening your email app\u2026 if nothing happens, use the copy button and write to me directly.';
 });

 /* Publication filter */
 var pc=$('pubchips');
 if(pc){
  var items=qa('.pub'),groups=qa('.pubgroup');
  pc.addEventListener('click',function(e){
   var b=e.target.closest('button');if(!b)return;
   qa('#pubchips .chip').forEach(function(c){c.setAttribute('aria-pressed',c===b?'true':'false')});
   var f=b.getAttribute('data-f');
   items.forEach(function(it){it.hidden=!(f==='all'||it.getAttribute('data-s')===f)});
   groups.forEach(function(g){g.hidden=!g.querySelector('.pub:not([hidden])')});
  });
 }

 /* GitHub data */
 function getJSON(u){return fetch(u).then(function(r){if(!r.ok)throw 0;return r.json()})}
 function ago(d){
  var s=(Date.now()-new Date(d))/1000,u=[['year',31536000],['month',2592000],['day',86400],['hour',3600],['minute',60]];
  for(var i=0;i<u.length;i++){var n=Math.floor(s/u[i][1]);if(n>=1)return n+' '+u[i][0]+(n>1?'s':'')+' ago'}
  return 'just now';
 }
 if(document.querySelector('[data-live="repos"]'))
  getJSON('https://api.github.com/users/Arafat-shuvo').then(function(u){setLive('repos',u.public_repos)}).catch(function(){});

 if($('repos')||$('skl')){
  getJSON('https://api.github.com/users/Arafat-shuvo/repos?per_page=100&sort=updated').then(function(list){
   var own=list.filter(function(r){return !r.fork});
   if($('skl'))skills(own);
   if($('repos'))projects(own);
  }).catch(function(){
   var m='I couldn\u2019t load this from GitHub right now. See everything on <a href="https://github.com/Arafat-shuvo?tab=repositories">GitHub</a>.';
   ['status','skst','actst'].forEach(function(id){var e=$(id);if(e)e.innerHTML=m});
   var t=$('tools');if(t)t.hidden=true;
  });
 }

 function skills(own){
  var langs={};
  own.forEach(function(r){if(r.language)langs[r.language]=(langs[r.language]||0)+1});
  var lk=Object.keys(langs).sort(function(a,b){return langs[b]-langs[a]}),sl=$('skl');
  if(!lk.length){$('skst').textContent='Nothing to show yet.';return}
  $('skst').remove();
  var max=langs[lk[0]];
  lk.slice(0,8).forEach(function(k){
   var row=document.createElement('div');row.className='skill';
   var n=document.createElement('span');n.textContent=k;
   var b=document.createElement('div');b.className='bar';b.setAttribute('aria-hidden','true');
   var i=document.createElement('i');i.style.setProperty('--w',Math.max(8,Math.round(langs[k]/max*100))+'%');b.appendChild(i);
   var c=document.createElement('small');c.textContent=langs[k]+(langs[k]===1?' repo':' repos');
   row.appendChild(n);row.appendChild(b);row.appendChild(c);sl.appendChild(row);
  });
 }

 function projects(own){
  var box=$('repos'),st=$('status'),lang='All',q='',limit=8,STEP=8;
  var proj=own.filter(function(r){var n=r.name.toLowerCase();return n!=='arafat-shuvo'&&n!=='arafat-shuvo.github.io'})
   .sort(function(a,b){return (b.stargazers_count-a.stargazers_count)||(new Date(b.pushed_at)-new Date(a.pushed_at))});
  if(!proj.length){st.textContent='No public projects to show yet.';return}
  st.remove();
  var pl={};proj.forEach(function(r){if(r.language)pl[r.language]=(pl[r.language]||0)+1});
  var top=Object.keys(pl).sort(function(a,b){return pl[b]-pl[a]}).slice(0,6),chips=$('chips');
  ['All'].concat(top).forEach(function(k){
   var b=document.createElement('button');b.type='button';b.className='chip';b.textContent=k;b.setAttribute('aria-pressed',k==='All'?'true':'false');
   b.addEventListener('click',function(){
    lang=k;limit=STEP;
    Array.prototype.forEach.call(chips.children,function(c){c.setAttribute('aria-pressed',c===b?'true':'false')});
    render();
   });
   chips.appendChild(b);
  });
  function render(){
   var f=proj.filter(function(r){return (lang==='All'||r.language===lang)&&(!q||(r.name+' '+(r.description||'')).toLowerCase().indexOf(q)>-1)});
   box.textContent='';
   f.slice(0,limit).forEach(function(r){
    var a=document.createElement('a');a.className='repo';a.href=r.html_url;a.rel='noopener';
    var h=document.createElement('h3');h.textContent=r.name.replace(/[-_]/g,' ');
    var p=document.createElement('p');p.textContent=r.description||'Open the repository to see the code and notes.';
    var s=document.createElement('small');
    s.textContent=[r.language,r.stargazers_count?('\u2605 '+r.stargazers_count):''].filter(Boolean).join('  ');
    a.appendChild(h);a.appendChild(p);a.appendChild(s);box.appendChild(a);
   });
   var left=f.length-limit;
   $('more').hidden=left<=0;
   $('more').textContent='Show '+Math.min(left,STEP)+' more';
   $('empty').hidden=f.length>0;
   $('count').textContent=f.length+(f.length===1?' repository':' repositories');
  }
  $('more').addEventListener('click',function(){limit+=STEP;render()});
  $('q').addEventListener('input',function(){q=this.value.trim().toLowerCase();limit=STEP;render()});
  render();

  var al=$('act');
  if(al){
   var recent=proj.slice().sort(function(a,b){return new Date(b.pushed_at)-new Date(a.pushed_at)}).slice(0,5);
   $('actst').remove();
   recent.forEach(function(r){
    var li=document.createElement('li'),a=document.createElement('a');
    a.href=r.html_url;a.rel='noopener';a.textContent=r.name.replace(/[-_]/g,' ');
    var t=document.createElement('time');t.dateTime=r.pushed_at;t.textContent='updated '+ago(r.pushed_at);
    li.appendChild(a);li.appendChild(t);al.appendChild(li);
   });
  }
 }

 /* Hero: a small network that reacts to the pointer */
 var c=$('net');
 if(c){
  var x=c.getContext('2d'),W,H,N=[],m={x:-999,y:-999};
  var size=function(){
   var d=Math.min(devicePixelRatio||1,2),b=c.parentNode.getBoundingClientRect();
   W=b.width;H=b.height;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);
   var n=Math.round(Math.min(70,W*H/14000));N=[];
   for(var i=0;i<n;i++)N.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.35,vy:(Math.random()-.5)*.35});
  };
  var draw=function(){
   var col=getComputedStyle(root).getPropertyValue('--accent').trim()||'#2540F5';
   x.clearRect(0,0,W,H);x.strokeStyle=col;x.fillStyle=col;
   for(var i=0;i<N.length;i++){
    var p=N[i];
    if(!reduce){
     p.x+=p.vx;p.y+=p.vy;
     if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;
     var dx=m.x-p.x,dy=m.y-p.y,dd=Math.sqrt(dx*dx+dy*dy);
     if(dd<180&&dd>1){p.x+=dx/dd*.6;p.y+=dy/dd*.6}
    }
    for(var j=i+1;j<N.length;j++){
     var q2=N[j],ex=p.x-q2.x,ey=p.y-q2.y,e=Math.sqrt(ex*ex+ey*ey);
     if(e<130){x.globalAlpha=(1-e/130)*.5;x.lineWidth=1;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(q2.x,q2.y);x.stroke()}
    }
    x.globalAlpha=.8;x.beginPath();x.arc(p.x,p.y,2.2,0,6.283);x.fill();
   }
   x.globalAlpha=1;
   if(!reduce)requestAnimationFrame(draw);
  };
  if(reduce)redraw=draw;
  size();draw();
  addEventListener('resize',function(){size();if(reduce)draw()});
  c.parentNode.addEventListener('pointermove',function(e){var b=c.getBoundingClientRect();m.x=e.clientX-b.left;m.y=e.clientY-b.top});
  c.parentNode.addEventListener('pointerleave',function(){m.x=m.y=-999});
 }
})();

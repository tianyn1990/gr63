"use strict";
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s))
const v=$('#player'),view=$('.view'),audios=$$('audio')
const html=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const outbound=(u,label,cls='',tip='')=>'<a class="'+cls+'" href="'+html(u)+'" title="'+html(tip||label)+'" target="_blank" rel="noreferrer noopener">'+label+'</a>'
const stamp=(t,exact=false)=>{const x=Math.floor(t),suffix=exact?(t===85.819?'.819':(t%1).toFixed(2).slice(1)):'';
 return String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0')+suffix}
const initial=films.findIndex(f=>'#'+f.id===location.hash)
let index=-1,continuous=false
const resolution=$('#resolution')
function setSource(f){
  const portrait=f.h>f.w
  $('#quality').hidden=portrait
  $('#vertical').hidden=!portrait
  const path=portrait || resolution.value==='1080' ? f.file : f.lite
  $('#direct').href=path
  $('.error').hidden=true
  v.src=path
  // src assignment resets the element. Do not call load() on the preview.
}
function hashFilm(){
  const id=location.hash.slice(1)
  const i=films.findIndex(f=>f.id===id)
  if(i>=0) selectFilm(i,true)
  if(id==='archive') $('#credits').open=true
}
window.addEventListener('hashchange',hashFilm)

$('#total').textContent=stamp(Math.round(films.reduce((s,r)=>s+r.t,0)))
$('#strip').innerHTML=films.map((f,i)=>'<button type="button" class="entry" data-idx="'+i+'" aria-label="选择第 '+(i+1)+' 部 '+html(f.cn)+'"><span class="still"><img src="'+html(f.thumb)+'" style="object-position:'+html(f.thumbpos||f.position||'50% 50%')+'" alt=""><i>'+html(f.id)+'</i><small>'+html(f.duration)+'</small></span><strong>'+html(f.cn)+'</strong></button>').join('')
function queueText(){
 let f=films[index]
 $('#status').textContent=continuous?('连播中　'+f.id+' / '+String(films.length).padStart(2,'0')):f.id+'　/　'+String(films.length).padStart(2,'0')+'　·　'+(f.w>f.h?'横屏':'竖屏')
 $('#all').textContent=continuous?'结束连播　×':'连播五部　↗'
}
function showNotes(f){
 $('#num').textContent=f.id
 $('.picked').textContent=$('#chosen').textContent=f.cn
 $('#tag').textContent=f.tag
 $('#secret').textContent=f.secret
 $('#footnotes').innerHTML=f.notes.map(s=>'<p>'+html(s)+'</p>').join('')
 $('#facts').innerHTML=f.facts.map(([u,s])=>outbound(u,'<span>'+html(s)+'</span><b>↗</b>','fact',s)).join('')
 $('#jumps').innerHTML=f.moments.map(([at,s])=>'<button type="button" data-time="'+at+'"><time>'+stamp(at,true)+'</time><span>'+html(s)+'</span><b>↗</b></button>').join('')
 $('#extras').innerHTML=(f.extras||[]).map(([u,s])=>outbound(u,html(s)+'　↗')).join('')
 $('#count').textContent=f.rows.length+' 条'
 $('#rows').innerHTML=f.rows.map(r=>{
  const href=outbound(r.link,html(r.cite)+' ↗','cite',r.title)
  return '<div class="line"><button type="button" title="从这里播放" class="time" data-time="'+r.a+'">'+html(r.t)+'</button><span class="kind">'+html(r.type)+'</span><span class="desc">'+html(r.desc)+'</span>'+href+(r.file?outbound(r.file,'查看原图 ↗','image'):'<span class="orig">'+html(r.orig)+'</span>')+'</div>'
 }).join('')
}
function selectFilm(i,scroll=false,keep=false){
 if(i<0||i>=films.length)return
 if(!keep)continuous=false
 if(index===i){queueText();if(scroll){history.replaceState(null,'','#'+films[i].id);focusPlayer()}return}
 index=i
 const f=films[i]
 if(scroll || keep)history.replaceState(null,'','#'+f.id)
 v.pause()
 $('.error').hidden=true
 v.preload='none'
 view.classList.remove('started')
 view.classList.toggle('portrait',f.h>f.w)
 document.documentElement.style.setProperty('--tone',f.tone)
 view.style.setProperty('--pos',f.position||'50% 50%')
 $('#location').textContent=f.location
 $('#cn').textContent=f.cn
 $('#cn').className=(f.cn.length>=7?'long ':'')+(/[A-Z]/.test(f.cn)?'english':'')
 $('#en').textContent=f.en
 $('#duration').textContent=f.duration
 $('#shape').textContent=f.h>f.w?'9:16':'16:9'
 $('#copy').textContent=f.copy
 $('#lang').textContent=f.lang||'原声 · 中文字幕'

 v.setAttribute('aria-label','第 '+(i+1)+' 部《'+f.cn+'》')
 v.setAttribute('poster',f.cover)
 v.controls=false
 setSource(f)
 $('#play span:last-child').textContent='播放本片';$('#play').classList.remove('paused')
 $$('.entry').forEach((e,j)=>e.setAttribute('aria-pressed',String(i===j)))
 queueText();showNotes(f)
 if(scroll)focusPlayer()
}
function focusPlayer(){
 if(innerWidth<681||view.getBoundingClientRect().top<0||view.getBoundingClientRect().bottom>innerHeight)$('.stage').scrollIntoView({block:'start'})
}
function start(at=null){
 audios.forEach(x=>x.pause())
 v.controls=true
 $('.error').hidden=true
 view.classList.add('started')
 if(at!==null)v.currentTime=at
 if(v.ended)v.currentTime=0
 const promise=v.play()
 if(promise)promise.catch(e=>{if(e.name==='AbortError')return;if(e.name==='NotAllowedError'){continuous=false;queueText();return}problem()})
}
function problem(){
  $('.error').hidden=false
  view.classList.remove('started')
  continuous=false
  queueText()
}
$('#retry').onclick=()=>{
  const at=v.currentTime
  setSource(films[index])
  start(at)
}
resolution.onchange=()=>{
  const active=!v.paused, at=v.ended ? 0 : v.currentTime
  const started=view.classList.contains('started')
  setSource(films[index])
  if(active) start(at)
  else if(started && at>0){
    v.currentTime=at
    v.preload='metadata'
  }
}
v.addEventListener('error',problem)
v.addEventListener('play',()=>{
 view.classList.add('started');v.controls=true
 audios.forEach(a=>a.pause())
 $('#play span:last-child').textContent='暂停';$('#play').classList.add('paused')
})
v.addEventListener('pause',()=>{
 $('#play span:last-child').textContent=v.ended?'再看一遍':v.currentTime>.08?'继续播放':'播放本片'
 $('#play').classList.remove('paused')
})
v.addEventListener('ended',()=>{
 if(continuous&&index<films.length-1){selectFilm(index+1,false,true);start(0);return}
 continuous=false;queueText();$('#play span:last-child').textContent='再看一遍'
})
$('#coverplay').onclick=()=>start()
$('#play').onclick=()=>{if(v.paused){focusPlayer();start()}else v.pause()}
$('#all').onclick=()=>{
 if(continuous){continuous=false;queueText();return}
 continuous=true
 if(index!==0)selectFilm(0,true,true)
 else history.replaceState(null,'','#01')
 queueText();focusPlayer();start(0)
}
$('#strip').addEventListener('click',e=>{const b=e.target.closest('[data-idx]');if(b){selectFilm(Number(b.dataset.idx),true)}})
document.addEventListener('click',e=>{const p=e.target.closest('[data-time]');if(p){continuous=false;history.replaceState(null,'','#'+films[index].id);queueText();focusPlayer();start(Number(p.dataset.time))}})
audios.forEach(a=>a.addEventListener('play',()=>{continuous=false;queueText();v.pause();audios.filter(b=>b!==a).forEach(b=>b.pause())}))
document.querySelector('a[href="#archive"]').addEventListener('click',()=>{$('#credits').open=true})
if(location.hash==='#archive')$('#credits').open=true
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||['SELECT','INPUT','TEXTAREA','VIDEO','SUMMARY','BUTTON','AUDIO','A'].includes(e.target.tagName))return
 if(e.code==='Space'){e.preventDefault();$('#play').click()}
 if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();let n=v.currentTime+(e.code==='ArrowLeft'?-5:5);if(!v.paused||view.classList.contains('started'))v.currentTime=Math.min(films[index].t-.03,Math.max(0,n))}
})
selectFilm(initial<0?0:initial)


// Keep the film and the listening room from playing over one another.
document.addEventListener('click',e=>{
 const a=e.target.closest('a')
 if(!a)return
 const link=a.getAttribute('href')||''
 if(/(\.mp4|Radio\.html)(?:$|#)/.test(link)){
  v.pause();audios.forEach(x=>x.pause());continuous=false;queueText()
 }
})

const demos={
'C++':'#include <iostream>\n\nint main() {\n    std::cout << "Hello, IIUM!";\n}',
Java:'class Hello {\n    public static void main(String[] args) {\n        System.out.println("Hello, IIUM!");\n    }\n}',
JavaScript:'console.log("Hello, IIUM!");',
HTML:'<h1>Hello, IIUM!</h1>',
Dart:'void main() {\n    print("Hello, IIUM!");\n}',
Python:'print("Hello, IIUM!")'}
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const projects=[
 {name:'Quizlah',kind:'Web app · SPM',text:'Quizlah lets students practise SPM and trial questions in English or Malay. The daily Mixed Sprint combines ten questions across seven subjects. Progress stays in the browser.',url:'https://quizlah.onrender.com/'},
 {name:'IIUM Schedule',kind:'Student project',text:'I’m in my second year of Computer Science at IIUM. IIUM Schedule is my student project about organising a class timetable.'},
 {name:'Hello, IIUM!',kind:'Language demos',text:'I’m learning C++, Java, JavaScript, HTML, Dart and Python. Choose a language to see how it displays the same greeting.'}
]
const stage=$('#stage'),hero=$('.hero'),work=$('.work'),helix=$('.helix'),caption=$('.caption'),finale=$('.finale')
const still=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(pointer:fine)')
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), ease=x=>clamp(x)**2*(3-2*clamp(x))
const mix=(a,b,t)=>a+(b-a)*t,quad=(a,b,c,t)=>mix(mix(a,b,t),mix(b,c,t),t)
const px=x=>x+'px', rad=x=>x*Math.PI/180
let dialog=null, heroOn=true, project=0
for(const nav of all('.nav-link')){
 const label=nav.textContent
 nav.innerHTML='<span>'+label+'</span><span aria-hidden="true">'+label+'</span>'
}
const portrait=$('.portrait-poster')
const running=()=>heroOn&&!document.hidden&&!dialog&&!still.matches
function startHead(){
 portrait.style.translate='0px'
 portrait.style.rotate='0deg'
}
function aim(e){
 if(!running())return
 const x=clamp(e.clientX/innerWidth)*2-1
 portrait.style.translate=x*8+'px'
 portrait.style.rotate=x*.85+'deg'
}
addEventListener('pointermove',aim,{passive:true})
document.addEventListener('pointerleave',startHead)
addEventListener('touchend',startHead)
const places=Array.from({length:10},(_,i)=>{
 const img=new Image();img.alt='';img.src='assets/places/0'+i+'.webp';$('.places').append(img);return img
})
let place=0
places[0].className='on'
setInterval(()=>{
 if(!running())return
 for(let n=1;n<10;n++){
  const next=(place+n)%10
  if(!places[next].naturalWidth)continue
  places[place].className='';places[next].className='on';place=next;break
 }
},170)

// Each poster follows a 50-degree arc. Reverse the crop for its back face.
const cards=Array.from({length:9},(_,n)=>{
 const i=Math.floor(n/3),c=document.createElement('button'),src='assets/work/'+n+'.webp'
 c.className='card';c.dataset.card='';c.dataset.index=n;c.dataset.project=i
 c.setAttribute('aria-label','Open '+projects[i].name)
 c.innerHTML='<img alt="" src="'+src+'"><span class="surface" aria-hidden="true"></span>'
 for(let j=0;j<30;j++){
  const s=document.createElement('span');s.className='strip'
  s.innerHTML='<i></i><i></i>'
  for(const face of s.children)face.style.backgroundImage='url('+src+')'
  c.lastChild.append(s)
 }
 c.onclick=()=>openCase(i,c)
 helix.append(c);return c
})
let range,radius,pitch,dirty=true,smooth=null,raf=0,prev=0,pending=null
function measure(){
 dirty=false;range=Math.max(1,stage.offsetHeight-$('.scene').clientHeight)
 if(still.matches)return
 const w=cards[0].offsetWidth
 radius=w/rad(50);pitch=Math.max(w*.625*2.5,Math.min(innerHeight*.83,850))
 const sw=2*radius*Math.tan(rad(25/30))+1.2,bank=Math.atan(pitch/(2*Math.PI*radius))
 for(const c of cards)Array.from(c.lastChild.children).forEach((s,i)=>{
  const a=rad(-25+(i+.5)*50/30)
  s.style.width=px(sw);s.style.height=px(w/1.6)
  s.style.transform='translate(-50%,-50%) translate3d('+[radius*Math.sin(a),pitch*a/(2*Math.PI),radius*(Math.cos(a)-1)].map(px)+') rotateY('+a+'rad) skewY('+bank+'rad)'
  Array.from(s.children).forEach((f,k)=>{
   f.style.backgroundSize=px(w)+' '+px(w/1.6)
   f.style.backgroundPosition=px(sw/2-((k?29-i:i)+.5)*w/30)+' center'
  })
 })
}
function setProject(i){
 project=i
 $('#cap-kind').textContent=projects[i].kind;$('#cap-name').textContent=projects[i].name
 $('#cap-count').textContent='0'+(i+1)+' / 03'
 $('.prev').disabled=i===0;$('.next').disabled=i===2
}
function access(el,on){
 if(!on&&el.contains(document.activeElement))$('.mark').focus({preventScroll:true})
 el.inert=!on
}
// Reserve a stretch of scroll between the hero and the original helix.
// Map project navigation back through the same timeline.
const showcase=$('.showcase'),film=$('#laptop'),meter=$('.meter')
const scrollAt=p=>p<.08?p*.75:.37+(p-.08)*.63/.92
let requested=0
function seekFilm(){
 if(still.matches||!film.readyState||film.seeking||film.error)return
 const time=requested*(film.duration-1/24)
 if(Math.abs(film.currentTime-time)>.016)film.currentTime=time
}
film.addEventListener('loadeddata',seekFilm)
film.addEventListener('seeked',seekFilm)
film.addEventListener('error',()=>showcase.classList.add('fallback'))
if(film.error)showcase.classList.add('fallback')
function scrub(s){
 const visibility=ease((s-.034)/.033)*(1-ease((s-.335)/.055))
 showcase.style.opacity=visibility
 showcase.style.visibility=visibility?'visible':'hidden'
 access(showcase,visibility>.65)
 requested=clamp((s-.074)/.236)
 seekFilm()
 meter.style.transform='scaleX('+s+')'
 return s<.06?s/.75:.08+Math.max(0,s-.37)*.92/.63
}
function update(p){
 const intro=clamp(p/.22),travelP=clamp((p-.22)/.46),dep=clamp((p-.68)/.22)
 const travel=mix(-25,400,travelP)+580*dep*(.36+.64*dep)
 const cam=ease((intro-.58)/.42),forward=ease((p-.9)/.09)
 const set=(k,v)=>stage.style.setProperty('--'+k,v)
 set('exit',ease(intro/.36));set('copy',1-ease(intro/.24))
 hero.style.opacity=1-ease((intro-.08)/.28)
 work.style.opacity=ease((intro-.36)/.10)
 $('.work-label').style.opacity=ease((intro-.22)/.15)*(1-ease(travelP/.16))
 caption.style.opacity=ease((intro-.92)/.08)*(1-ease(dep/.35))
 finale.style.opacity=ease((p-.25)/.07)*mix(.55,1,forward)
 set('gap',px(innerWidth*(innerWidth<=800?.15:.3)*(1-clamp((p-.22)/.68)**1.6)))
 set('depth',px(mix(-220,110,forward)));set('rise',px(22*(1-forward)))
 $('.finale-cta').style.opacity=ease((p-.95)/.04)
 helix.style.transform='translate3d(0,'+px(-pitch*.48*(1-cam))+','+px(radius*mix(-1.9,-.48,cam))+') rotateX(-8deg)'
 const active=clamp(Math.round(travel/50),0,8)
 cards.forEach((c,n)=>{
  const th=n*50-travel,r=rad(th),ty=pitch*th/360
  const arr=clamp((intro-.3-n*.055)/.26),f=1-(1-arr)**3
  const xyz=[quad(innerWidth*.85,innerWidth*.34,radius*Math.sin(r),f),quad(innerHeight*1.6+pitch*.5,ty-innerHeight*.32,ty,f),quad(-radius*1.8,-radius*.5,radius*Math.cos(r),f)]
  const yaw=mix(-32,((th+180)%360+360)%360-180,ease(arr))
  c.style.transform='translate(-50%,-50%) translate3d('+xyz.map(px)+') rotateY('+yaw+'deg) rotateZ('+mix(-24,0,ease(arr))+'deg) scale('+mix(.28,1,f)+')'
  c.style.setProperty('--arrive',ease(arr/.28))
  c.style.visibility=arr>0&&p<.9?'visible':'hidden'
  c.style.pointerEvents=arr>.995&&Math.abs(th)<83?'auto':'none'
  c.tabIndex=n===active&&Math.abs(th)<30&&arr>.995?0:-1
 })
 if(project!==Math.floor(active/3))setProject(Math.floor(active/3))
 access(hero,intro<.25);access(work,intro>.56);access(caption,intro>.98&&dep<.18);access(finale,p>.97)
 if(pending&&Math.abs(p-pending.at)<.002){cards[pending.i*3+1].focus({preventScroll:true});pending=null}
}
function render(now){
 raf=0
 if(document.hidden||dialog)return
 if(dirty)measure()
 if(smooth===null||still.matches)smooth=scrollY
 const dt=prev?Math.min(50,now-prev):16.67
 prev=now;smooth+= (scrollY-smooth)*(1-Math.exp(-dt/85))
 if(Math.abs(scrollY-smooth)<.25)smooth=scrollY
 const p=still.matches?0:scrub(clamp(smooth/range))
 if(!still.matches)update(p)
 heroOn=still.matches?hero.getBoundingClientRect().bottom>innerHeight*.5:p<.0792
 document.body.classList.toggle('in-work',!heroOn)
 if(smooth!==scrollY)schedule()
 else prev=0
}
function schedule(){if(!raf)raf=requestAnimationFrame(render)}
addEventListener('scroll',schedule,{passive:true})
addEventListener('resize',()=>{dirty=true;schedule()})
new ResizeObserver(()=>{dirty=true;schedule()}).observe($('.scene'))
function motion(){
 document.body.classList.toggle('still',still.matches)
 for(const el of [stage,hero,showcase,work,caption,helix,finale,$('.finale-cta'),$('.work-label'),...cards]){
  el.removeAttribute('style');el.inert=false
 }
 cards.forEach((c,i)=>{c.hidden=still.matches&&i%3!==1;c.tabIndex=still.matches?0:-1})
 dirty=true;smooth=null;schedule();startHead()
}
still.onchange=motion
document.onvisibilitychange=()=>{schedule();startHead()}
function goTo(i,focus=false){
 i=clamp(i,0,2)
 if(still.matches){setProject(i);cards[i*3+1].scrollIntoView({block:'center'});return}
 const at=.22+.46*((3*i+1)*50+25)/425
 pending=focus?{i,at}:null
 scrollTo({top:range*scrollAt(at),behavior:'smooth'})
}
$('.prev').onclick=()=>goTo(project-1)
$('.next').onclick=()=>goTo(project+1)
work.onkeydown=e=>{
 if(e.target.closest('.card')&&['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();goTo(project+(e.key==='ArrowRight'?1:-1),true)
 }
}
function navigate(hash,instant=false){
 if(dirty)measure()
 const top=hash==='#work'?(still.matches?work.offsetTop:range*scrollAt(.22)):0
 scrollTo({top,behavior:instant||still.matches?'instant':'smooth'})
 if(instant)smooth=top
 schedule()
}
history.scrollRestoration='manual'
all('header a').forEach(a=>a.onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey)return
 e.preventDefault();history.pushState(null,'',a.hash);navigate(a.hash)
})
onpopstate=()=>navigate(location.hash)
addEventListener('load',()=>navigate(location.hash,true))
let opener,caseIndex
function show(d,source){
 if(dialog)return
 opener=source;dialog=d;document.documentElement.style.overflow='hidden';d.showModal()
}
all('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close()
 d.onclick=e=>{if(e.target===d)d.close()}
 d.onclose=()=>{
  dialog=null;document.documentElement.style.overflow=''
  opener?.focus({preventScroll:true});schedule();startHead()
 }
})
function openCase(i,source){
 caseIndex=i
 const p=projects[i],d=$('.case')
 $('.case-art img').src='assets/work/'+(3*i+1)+'.webp'
 $('#case-kind').textContent=p.kind;$('#case-name').textContent=p.name;$('#case-text').textContent=p.text
 $('#examples').hidden=i!==2
 $('#visit').href=p.url||'https://github.com/Kripex1'
 $('#visit').textContent=p.url?'Try Quizlah →':'GitHub @Kripex1 →'
 show(d,source);d.scrollTop=0
}
for(const [label,code] of Object.entries(demos)){
 const btn=document.createElement('button')
 btn.textContent=label
 btn.onclick=()=>{
  all('#options button').forEach(b=>b.setAttribute('aria-pressed',b===btn))
  $('pre').textContent=code
 }
 $('#options').append(btn)
}
$('#options button').click()
$('[data-open-current]').onclick=e=>openCase(project,e.currentTarget)
$('.case-next').onclick=()=>openCase((caseIndex+1)%3)
all('[data-brief]').forEach(b=>b.onclick=()=>show($('.brief'),b))
$('#brief-form').onsubmit=e=>{
 e.preventDefault()
 const f=new FormData(e.target)
 const text=['Project brief for Muhammad Aqil','Name: '+(f.get('name')||'—'),'Idea: '+f.get('idea'),'When: '+(f.get('when')||'To discuss')].join('\n\n')
 const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}))
 const a=Object.assign(document.createElement('a'),{href:url,download:'muhammad-aqil-brief.txt'})
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000)
 dialog.close();$('.toast').textContent='Brief download started';setTimeout(()=>$('.toast').textContent='',3000)
}
setProject(0);motion()

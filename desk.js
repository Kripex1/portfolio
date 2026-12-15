;(()=>{
 const desk=$('#desk'),input=$('#command'),output=$('#output'),calendar=$('#calendar')
 const entry=$('#open-desk'),history=[]
 let position=0,lastFetch=0
 function line(text,style=''){
  const p=document.createElement('div')
  p.className=style;p.textContent=text;output.append(p)
  while(output.childElementCount>60)output.firstChild.remove()
  output.scrollTop=output.scrollHeight
 }
 function openDesk(){
  if(dialog)return
  show(desk,entry)
  if(fine.matches)input.focus({preventScroll:true})
  refreshCalendar();nowPlaying()
 }
 entry.onclick=openDesk
 const commands={
  about:'I’m Muhammad Aqil, a second-year Computer Science student at IIUM. I build tools for students.',
  skills:'C++ · Java · JavaScript · HTML · Dart · Python',
  projects:'01  Quizlah — SPM practice\n02  IIUM Schedule — class planning\n03  Hello, IIUM! — language demos\nType 1, 2 or 3 to open a project.',
  help:'about · skills · projects · chess · github · music · clear · exit\nHint: try typing the name of a chess piece that moves in an L.',
  github:'github.com/Kripex1 — select the GitHub link below to see my profile.'
 }
 function jump(fn){
  desk.addEventListener('close',()=>setTimeout(fn,0),{once:true})
  desk.close()
 }
 function secret(){
  const on=document.body.classList.toggle('midnight')
  if(desk.open)line(on?'♞ Midnight mode unlocked. Type knight to switch back.':'Original colours restored.')
  else{
   const t=$('.toast');t.textContent=on?'♞ Midnight mode':'Original colours'
   setTimeout(()=>t.textContent='',2500)
  }
 }
 function run(raw){
  const cmd=raw.trim().toLowerCase()
  if(!cmd)return
  history.push(cmd);position=history.length;input.value=''
  line('$ '+cmd,'prompt')
  if(Object.hasOwn(commands,cmd))line(commands[cmd])
  else if(cmd==='clear')output.replaceChildren()
  else if(cmd==='exit')desk.close()
  else if(cmd==='music')line($('#song').textContent)
  else if(cmd==='chess')jump(()=>$('nav [data-chess]').click())
  else if(/^[123]$/.test(cmd))jump(()=>openCase(Number(cmd)-1,entry))
  else if(cmd==='knight')secret()
  else if(cmd==='sudo' || cmd==='sudo make me a sandwich')line('🥪 One sandwich, compiled successfully.')
  else if(cmd==='hello')line('Hello, IIUM! 👋')
  else line('Unknown command. Type help to see the list.')
 }
 line('Welcome to my desk. Type help to explore.')
 $('#shell').onsubmit=e=>{e.preventDefault();run(input.value)}
 all('#commands button').forEach(b=>b.onclick=()=>run(b.textContent))
 input.onkeydown=e=>{
  if(!['ArrowUp','ArrowDown'].includes(e.key))return
  e.preventDefault();position=clamp(position+(e.key==='ArrowUp'?-1:1),0,history.length)
  input.value=history[position]||''
 }
 let sequence=''
 addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||dialog||e.repeat)return
  if(e.key==='/'||e.key==='\x60'){e.preventDefault();openDesk();return}
  const symbol=({ArrowUp:'U',ArrowDown:'D',ArrowRight:'R',ArrowLeft:'L'})[e.key]||e.key.toLowerCase()
  sequence=(sequence+symbol).slice(-10)
  if(sequence==='UUDDLRLRba')secret()
 })
 // The grid is Sunday-first. Each cell has a date and a real contribution count.
 function draw(days){
  const first=new Date(days[0][0]+'T00:00:00Z').getUTCDay()
  const weeks=Math.ceil((days.length+first)/7)
  calendar.style.setProperty('--weeks',weeks)
  calendar.replaceChildren()
  const sum=days.reduce((n,d)=>n+d[1],0)
  $('#total').textContent=sum+' contributions'
  const note='Through '+days.at(-1)[0]
  $('#day').textContent=note
  days.forEach(([date,count,level],i)=>{
   const el=document.createElement('button')
   el.className='level'+level
   el.title=date+' · '+count+(count===1?' contribution':' contributions')
   el.setAttribute('aria-label',el.title)
   el.tabIndex=i===days.length-1?0:-1
   if(!i)el.style.gridRowStart=first+1
   el.onfocus=el.onpointerenter=el.onclick=()=>$('#day').textContent=el.title
   el.onkeydown=e=>{
    const delta={ArrowLeft:-7,ArrowRight:7,ArrowUp:-1,ArrowDown:1}[e.key]
    if(!delta)return
    e.preventDefault()
    const next=calendar.children[i+delta]
    if(next){el.tabIndex=-1;next.tabIndex=0;next.focus()}
   }
   calendar.append(el)
  })
 }
 draw(window.calendarSnapshot)
 async function refreshCalendar(){
  if(Date.now()-lastFetch<3600000)return
  lastFetch=Date.now()
  try{
   const response=await fetch('https://github-contributions-api.jogruber.de/v4/Kripex1?y=last',{signal:AbortSignal.timeout(6000),referrerPolicy:'no-referrer'})
   if(!response.ok)return
   const {contributions}=await response.json()
   const days=contributions.map(({date,count,level})=>[date,count,level]).sort().slice(-365)
   if(days.length===365&&days.at(-1)[0]>=window.calendarSnapshot.at(-1)[0]&&days.every(([d,c,l])=>/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isInteger(c)&&c>=0&&Number.isInteger(l)&&l>=0&&l<=4))draw(days)
  }catch{/* Keep the dated GitHub snapshot when offline. */}
 }
 async function nowPlaying(){
  if(!desk.open||document.hidden||!window.musicEndpoint)return
  const song=$('#song')
  try{
   const r=await fetch(window.musicEndpoint,{signal:AbortSignal.timeout(7000)})
   if(!r.ok)throw Error()
   const track=await r.json()
   if(!track.playing){song.textContent='Nothing playing';return}
   const a=document.createElement('a')
   a.textContent=track.title+' — '+track.artist
   if(/^[a-zA-Z0-9]{22}$/.test(track.id))a.href='https://open.spotify.com/track/'+track.id
   a.rel='noopener';a.target='_blank';song.replaceChildren(a)
  }catch{song.textContent='Playback unavailable'}
 }
 setInterval(nowPlaying,30000)
})()

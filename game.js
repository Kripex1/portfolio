;(()=>{
 const room=$('#chess'), board=$('#board'), promotion=$('#promote')
 const names={k:'king',q:'queen',r:'rook',b:'bishop',n:'knight',p:'pawn'}
 const sides={w:'White',b:'Black'}
 const pieces={
  p:'<path d="M16 36Q16 28 21 24C12 16 18 8 24 8S36 16 27 24Q32 28 32 36Z"/>',
  n:'<path d="M10 36Q11 29 22 23L18 21L10 25L7 21L16 10L15 5L23 9C38 10 36 27 38 36Z"/><path d="M21 12Q34 14 32 34" fill="none"/><circle cx="18" cy="16" r="1.6" fill="currentColor" stroke="none"/>',
  b:'<path d="M14 36Q24 30 17 25Q9 17 24 7Q39 17 31 25Q24 30 34 36Z"/><path d="M29 12L23 19M18 27H30"/><circle cx="24" cy="6" r="2.5"/>',
  r:'<path d="M13 36L16 31V19L10 15V7H16V12H21V7H27V12H32V7H38V15L32 19V31L35 36Z"/><path d="M16 19H32M16 30H32"/>',
  q:'<path d="M14 36L8 12L18 22L24 7L30 22L40 12L34 36Z"/><path d="M13 29Q24 25 35 29" fill="none"/><circle cx="8" cy="11" r="3"/><circle cx="40" cy="11" r="3"/><circle cx="24" cy="7" r="3"/>',
  k:'<path d="M24 4V16M19 9H29" stroke-width="3"/><path d="M14 36Q15 30 10 23C4 11 19 12 24 18C29 12 44 11 38 23Q33 30 34 36Z"/><path d="M14 29Q24 25 34 29M24 18V26" fill="none"/>'
 }
 function icon(type,color){
  return '<svg aria-hidden="true" class="piece '+color+'" viewBox="0 0 48 48" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">'+pieces[type]+'<path d="M12 36H36L39 42H9Z"/></svg>'
 }
 $('.chess-card span').innerHTML=icon('n','b')
 const game=new ChessRules()
 let mode='bot',selected=null,flipped=false,timer,pending,focus='e2'
 // Only exchange moves. Never accept a remote board, undo or restart.
 const net=$('#network'),status=$('#connection'),invite=$('#invite')
 const connect=$('#connect'),leave=$('#leave'),copy=$('#copy-link')
 const incoming=/^#chess-([a-f0-9]{32})$/.exec(location.hash)?.[1]
 let peer,channel,side,connected=false,timeout,joinId=incoming
 function disconnect(message=''){
  clearTimeout(timeout)
  const old=peer
  peer=channel=null;connected=false
  old?.destroy()
  invite.hidden=copy.hidden=leave.hidden=true
  invite.value=''
  connect.hidden=false
  connect.textContent=joinId?'Join match':'Create invite'
  status.textContent=message||(joinId?'Private invitation · Play Black':'Share a link to play a friend.')
 }
 function finish(message){
  disconnect(message)
  selected=pending=null
  render()
 }
 function attach(link,owner){
  if(channel){link.close();return}
  channel=link
  link.on('open',()=>{
   if(peer!==owner)return
   clearTimeout(timeout)
   connected=true
   status.textContent='Connected · You play '+sides[side]
   copy.hidden=invite.hidden=true
   render()
  })
  link.on('data',message=>{
   if(channel!==link||!connected)return
   if(!message||message.ply!==game.history().length||game.turn()===side||game.isGameOver()||
     typeof message.uci!=='string'||!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(message.uci)){
    finish('Match ended · Invalid move');return
   }
   const legal=game.moves({verbose:true}).find(m=>m.lan===message.uci)
   if(!legal){finish('Match ended · Illegal move');return}
   game.move(legal);selected=pending=null;render()
  })
  const lost=()=>{if(channel===link)finish('Opponent disconnected.')}
  link.on('close',lost);link.on('error',lost)
 }
 connect.onclick=()=>{
  if(peer)return
  game.reset();selected=pending=null
  side=joinId?'b':'w';flipped=side==='b';focus=flipped?'e7':'e2'
  render()
  const key=Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')
  status.textContent='Connecting…'
  connect.hidden=true;leave.hidden=false
  try{
   const owner=peer=new Peer('aqil-'+key,{secure:true})
   timeout=setTimeout(()=>finish('Connection timed out. Try again.'),20000)
   owner.on('open',()=>{
    if(peer!==owner)return
    if(joinId){attach(owner.connect('aqil-'+joinId,{reliable:true,serialization:'json'}),owner);return}
    clearTimeout(timeout)
    const url=new URL(location.protocol==='file:'?'https://kripex1.github.io/portfolio/':location.href)
    url.search='';url.hash='chess-'+key
    invite.value=url.href;invite.hidden=copy.hidden=false
    copy.textContent='Copy invite'
    status.textContent='Waiting for Black. Keep this tab open.'
   })
   owner.on('connection',link=>{
    if(peer!==owner||joinId||channel){link.close();return}
    attach(link,owner)
    timeout=setTimeout(()=>finish('Connection timed out.'),20000)
   })
   owner.on('error',err=>{
    if(peer===owner&&!connected)finish(err.type==='peer-unavailable'?'Invite expired or host offline.':'Cannot connect. Check your network.')
   })
   owner.on('disconnected',()=>{if(peer===owner&&!connected)finish('Network unavailable. Try again.')})
  }catch{finish('WebRTC is unavailable in this browser.')}
 }
 leave.onclick=()=>{
  if(connected&&!game.isGameOver()&&!confirm('Leave this game?'))return
  finish('Match closed.')
 }
 copy.onclick=async()=>{
  try{await navigator.clipboard.writeText(invite.value);copy.textContent='Copied!'}
  catch{invite.select();copy.textContent='Select and copy'}
 }
 function onlineUI(){
  const online=mode==='online'
  net.hidden=!online
  $('#undo').hidden=$('#restart').hidden=online
  if(!online)return
  $('#game-help').textContent=connected?'Moves sync directly between browsers.':'Only share with someone you trust. A direct connection can reveal your IP address.'
  if(!connected&&!game.isGameOver())$('#game-state').textContent='Online chess'
 }
 const squares=Array.from({length:64},(_,i)=>'abcdefgh'[i%8]+(8-Math.floor(i/8)))
 const cells=squares.map((_,i)=>{
  const cell=document.createElement('button')
  cell.onclick=()=>pick(cell.dataset.square)
  cell.onkeydown=e=>{
   const offset={ArrowLeft:-1,ArrowRight:1,ArrowUp:-8,ArrowDown:8}[e.key]
   if(!offset)return
   e.preventDefault()
   const next=cells[i+offset]
   if(next&&!(Math.abs(offset)===1&&Math.floor((i+offset)/8)!==Math.floor(i/8))){
    cell.tabIndex=-1;next.tabIndex=0;focus=next.dataset.square;next.focus()
   }
  }
  board.append(cell);return cell
 })
 const botTurn=()=>mode==='bot'&&game.turn()==='b'&&!game.isGameOver()
 function render(){
  const legal=selected?game.moves({square:selected,verbose:true}):[]
  const history=game.history({verbose:true}),last=history.at(-1),check=game.inCheck()
  const turn=sides[game.turn()]
  cells.forEach((cell,i)=>{
   const sq=squares[flipped?63-i:i],piece=game.get(sq)
   const dest=legal.find(m=>m.to===sq)
   cell.dataset.square=sq
   cell.tabIndex=sq===focus?0:-1
   cell.className=(i+Math.floor(i/8))%2?'dark':'light'
   if(last&&(sq===last.from||sq===last.to))cell.classList.add('recent')
   if(sq===selected)cell.classList.add('selected')
   if(dest)cell.classList.add(piece?'capture':'legal')
   if(check&&piece?.type==='k'&&piece.color===game.turn())cell.classList.add('check')
   cell.setAttribute('aria-label',sq+(piece?' '+sides[piece.color]+' '+names[piece.type]:' empty')+(dest?', legal move':''))
   cell.innerHTML=(piece?icon(piece.type,piece.color):'')+(i%8===0?'<sup>'+sq[1]+'</sup>':'')+(i>=56?'<sub>'+sq[0]+'</sub>':'')
  })
  $('#game-state').textContent=game.isCheckmate()?(turn==='White'?'Black':'White')+' wins · Checkmate':
   game.isStalemate()?'Draw · Stalemate':game.isThreefoldRepetition()?'Draw · Repetition':
   game.isInsufficientMaterial()?'Draw · Insufficient material':game.isDraw()?'Draw · 50 moves':
   pending?'Choose a piece':botTurn()?'Bot is thinking…':turn+' to move'+(check?' · Check':'')
  $('#game-help').textContent=game.isGameOver()?'Start a new game or undo a move.':mode==='bot'?'You play White. Select a piece, then its destination.':'Take turns on this device.'
  $('#undo').disabled=!history.length&&!pending
  const log=$('#moves')
  log.textContent=history.map((m,i)=>(i%2?'':(i/2+1)+'. ')+m.san).join('  ')||'No moves yet'
  log.scrollTop=log.scrollHeight
  promotion.hidden=!pending;board.inert=!!pending
  onlineUI()
  all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode))
 }
 function play(move){
  const played=game.move(move);pending=selected=null
  if(mode==='online'){
   try{channel.send({ply:game.history().length-1,uci:played.lan})}
   catch{game.undo();finish('Move could not be sent.');return}
  }
  render();queueBot()
 }
 function pick(sq){
  if(mode==='online'&&(!connected||side!==game.turn()))return
  if(game.isGameOver()||botTurn()||pending)return
  focus=sq
  const move=selected&&game.moves({square:selected,verbose:true}).find(m=>m.to===sq)
  if(move?.promotion){
   pending={from:selected,to:sq}
   promotion.innerHTML='<p>Promote to</p>'
   for(const type of 'qrbn'){
    const button=document.createElement('button')
    button.innerHTML=icon(type,game.turn())
    button.setAttribute('aria-label',names[type])
    button.onclick=()=>{play({...pending,promotion:type});board.querySelector('[tabindex="0"]').focus()}
    promotion.append(button)
   }
   render();promotion.querySelector('button').focus();return
  }
  if(move)return play(move)
  selected=selected!==sq&&game.get(sq)?.color===game.turn()?sq:null
  render()
 }
 // A lightweight opponent values material, central squares and safe captures.
 const value={p:100,n:315,b:330,r:500,q:900,k:0}
 function score(m){
  const center=3.5-Math.abs(m.to.charCodeAt(0)-100.5)+3.5-Math.abs(Number(m.to[1])-4.5)
  return m.san.endsWith('#')?100000:(value[m.captured]||0)+(m.promotion?value[m.promotion]-100:0)+center*3+(m.san.includes('+')?18:0)+(m.san.startsWith('O')?40:0)
 }
 function queueBot(){
  clearTimeout(timer)
  if(!room.open||!botTurn())return
  timer=setTimeout(()=>{
   if(!room.open||!botTurn())return
   let best=-Infinity,choice
   for(const move of game.moves({verbose:true})){
    game.move(move)
    const reply=Math.max(0,...game.moves({verbose:true}).map(score))
    game.undo()
    const rank=score(move)-reply+Math.random()*12
    if(rank>best){best=rank;choice=move}
   }
   play(choice)
  },350)
 }
 $('#undo').onclick=()=>{
  clearTimeout(timer)
  if(!pending){game.undo();if(mode==='bot'&&game.turn()==='b')game.undo()}
  selected=pending=null;render()
 }
 $('#flip').onclick=()=>{flipped=!flipped;render()}
 function reset(next){
  if((connected||game.history().length)&&!game.isGameOver()&&!confirm('Start a new game and discard this position?'))return
  if(mode==='online'){joinId=null;history.replaceState(null,'',location.pathname+location.search)}
  disconnect()
  clearTimeout(timer);mode=next;selected=pending=null;flipped=false;focus='e2'
  game.reset();render()
 }
 $('#restart').onclick=()=>reset(mode)
 all('[data-mode]').forEach(b=>b.onclick=()=>{if(mode!==b.dataset.mode)reset(b.dataset.mode)})
 all('[data-chess]').forEach(b=>b.onclick=()=>{render();show(room,b);queueBot()})
 if(incoming){
  reset('online')
  $('nav [data-chess]').click()
 }
 room.addEventListener('close',()=>clearTimeout(timer))
})()

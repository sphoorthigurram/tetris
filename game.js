const W=9,H=16,colors=['','#46eaff','#ffda42','#d38aff','#ff715c','#5be997']
const grid=$('#grid'),peek=$('#next'),start=$('#start'),msg=$('#message')
let board,piece,next,x,y,state,timer,score
function select(i){
 current=(i+4)%4
 document.querySelectorAll('nav a').forEach((a,k)=>a.classList.toggle('active',k===current))
 $('.enter').href='#'+stations[current].id
}
document.querySelectorAll('nav a').forEach((a,i)=>a.onmouseenter=a.onfocus=()=>select(i))
function randomPiece(){
 const c=1+Math.floor(Math.random()*5),b=c%5+1
 return Math.random()<.5?[[0,0,c],[1,0,b],[2,0,c]]:[[0,0,b],[0,1,c],[1,1,c]]
}
function fits(xx,yy,p=piece){
 return p.every(([u,v])=>xx+u>=0&&xx+u<W&&yy+v>=0&&yy+v<H&&!board[yy+v][xx+u])
}
function landing(){let z=y;while(fits(x,z+1))z++;return z}
function draw(){
 const cells=board.flat(),z=landing()
 if(state!=='over')for(const [u,v,c] of piece){
 cells[(z+v)*W+x+u]=-c
 cells[(y+v)*W+x+u]=c
 }
 grid.innerHTML=cells.map(c=>'<div class="'+(c<0?'ghost':c?'tile':'')+'" style="--tone:'+colors[Math.abs(c)]+'"></div>').join('')
 peek.innerHTML=next.map(([u,v,c])=>'<div class="tile" style="grid-area:'+(v+1)+'/'+(u+1)+';--tone:'+colors[c]+'"></div>').join('')
 $('output').textContent=String(score).padStart(4,'0')
 start.textContent=({idle:'▶ Start',play:'Ⅱ Pause',paused:'▶ Resume',over:'▶ Retry'})[state]
 msg.hidden=state==='idle'||state==='play'
 msg.textContent=state==='over'?'Stack full · '+score:'Paused'
}
function reset(){
 clearInterval(timer)
 $('.hint').textContent='Fill a row in any colors to reveal a project.'
 $('.hint').removeAttribute('href')
 showFrame(0)
 board=Array.from({length:H},()=>Array(W).fill(0))
 const seed=['400000000','440000002','110000002','120000005','335000514','245311204','152322103','552431105']
 seed.forEach((r,i)=>board[H-seed.length+i]=[...r].map(Number))
 piece=[[0,0,3],[1,0,3],[2,0,1]]
 next=[[0,0,4],[1,0,4],[2,0,2]]
 x=3;y=3;score=0;discoveries=0;state='idle';draw()
}
const reel=[2,0,4,3,1,6,5].map(i=>({...db.gallery[i],project:[2,4].includes(i)?0:2}))
reel.push({src:'media/eden-simulator.png',caption:'Inside the EDEN simulator',project:1},{src:'media/shine-tracker.png',caption:'The SHINE Lab solar tracker',project:3})
let frame=0,discoveries=0
function showFrame(i,discovery=false){
 frame=(i+reel.length)%reel.length
 const item=reel[frame], project=stations[item.project]
 $('#shot').src=item.src
 $('#shot').alt=item.caption
 $('#count').textContent='Gallery '+(frame+1)+' / '+reel.length
 $('#photo').href=$('#caption').href='#'+project.id
 $('#caption').textContent=(discovery?'★ ':'')+item.caption+' ↗'
 if(discovery)select(item.project)
 if(!motion.matches)gsap.fromTo('#shot',{opacity:.4,scale:1.04},{opacity:1,scale:1,duration:.32})
}
$('#back').onclick=()=>showFrame(frame-1)
$('#forward').onclick=()=>showFrame(frame+1)
showFrame(0)
function clearRows(){
 const rows=board.filter(row=>row.includes(0))
 const cleared=H-rows.length
 while(rows.length<H)rows.unshift(Array(W).fill(0))
 board=rows
 return cleared
}
function lock(){
 for(const [u,v,c] of piece)board[y+v][x+u]=c
 const lines=clearRows()
 if(lines){
  const pick=[2,7,1,8,0,7,5,8][discoveries++%8]
  score+=lines
  showFrame(pick,true)
  $('.hint').textContent='★ '+['Swim Shady','Project EDEN','EV Charger','Solar Furnace'][current]+' — view photo ↗'
  $('.hint').href='#'+stations[current].id
  if(!motion.matches)gsap.fromTo('output',{opacity:.2},{opacity:1,duration:.4})
 }
 piece=next;next=randomPiece();x=3;y=0
 if(!fits(x,y)){state='over';clearInterval(timer)}
 draw()
}
function pauseGame(){
 if(state==='play'){clearInterval(timer);state='paused';draw()}
}
function toggle(){
 if(state==='play')return pauseGame()
 if(state==='over')reset()
 state='play'
 timer=setInterval(()=>{if(fits(x,y+1)){y++;draw()}else lock()},850)
 draw()
}
function action(k){
 if(state==='paused'||state==='over')return
 if(state==='idle')toggle()
 if(k===' '){y=landing();return lock()}
 if(k==='ArrowUp'){
 const h=Math.max(...piece.map(t=>t[1]))
 const rotated=piece.map(([u,v,c])=>[h-v,u,c])
 for(const d of [0,-1,1,-2])if(fits(x+d,y,rotated)){x+=d;piece=rotated;break}
 }else if(k==='ArrowDown'){if(!fits(x,y+1))return lock();y++}
 else{const d=k==='ArrowLeft'?-1:1;if(fits(x+d,y))x+=d}
 draw()
}
start.onclick=toggle
$('#reset').onclick=reset
document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>action(b.dataset.k))
window.onkeydown=e=>{
 const k=e.key
 if(home.hidden){if(k==='Escape')location.hash='arcade';return}
 if(k==='Enter'&&e.target===document.body)location.hash=stations[current].id
 if(k==='p'||k==='P'){if(!e.repeat)toggle();return}
 if(k===' '&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible')&&state!=='play')return
 if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp',' '].includes(k)){
 e.preventDefault();if(!e.repeat||k!==' ')action(k)
 }
}
document.onvisibilitychange=()=>{if(document.hidden)pauseGame()}
window.onblur=pauseGame
reset();route()

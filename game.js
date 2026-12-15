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
 board=Array.from({length:H},()=>Array(W).fill(0))
 const seed=['400000000','440000002','110000022','120000055','335001514','245311244','152322153','552431135']
 seed.forEach((r,i)=>board[H-seed.length+i]=[...r].map(Number))
 piece=[[0,0,3],[1,0,3],[1,1,1]]
 next=[[0,0,4],[0,1,4],[1,1,2]]
 x=3;y=3;score=0;state='idle';draw()
}
function settle(){
 for(let col=0;col<W;col++){
 let end=H-1
 for(let r=H-1;r>=0;r--)if(board[r][col])board[end--][col]=board[r][col]
 while(end>=0)board[end--][col]=0
 }
}
function clearGroups(){
 const seen=new Set(),removed=[]
 for(let i=0;i<W*H;i++){
 const color=board[Math.floor(i/W)][i%W]
 if(!color||seen.has(i))continue
 const cluster=[i];seen.add(i)
 for(const j of cluster){
 const a=j%W,b=Math.floor(j/W)
 for(const [u,v] of [[a-1,b],[a+1,b],[a,b-1],[a,b+1]]){
 const k=v*W+u
 if(board[v]?.[u]===color&&!seen.has(k)){cluster.push(k);seen.add(k)}
 }
 }
 if(cluster.length>=4)removed.push(...cluster)
 }
 removed.forEach(i=>board[Math.floor(i/W)][i%W]=0)
 return removed.length
}
function lock(){
 for(const [u,v,c] of piece)board[y+v][x+u]=c
 let cascade=1,count
 settle()
 while((count=clearGroups())){score+=10*count*cascade++;settle()}
 if(cascade>1&&!motion.matches)gsap.fromTo('output',{opacity:.2},{opacity:1,duration:.4})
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

const $=s=>document.querySelector(s)
const stations=[2,1,0,3].map((i,j)=>({...db.projects[i],detail:db.projectsData[i],short:['AUV ROBOTICS','PROJECT EDEN','EV CHARGER','SOLAR FURNACE'][j],fm:['01','02','03','04'][j]}))
const motion=matchMedia('(prefers-reduced-motion: reduce)')
gsap.registerPlugin(ScrollTrigger)
const row=(url,label,sub='↗')=>'<a class="row" href="'+url+'"><span>'+label+'</span><small>'+sub+'</small></a>'
const links=()=>['experience','gallery','skills','certifications','about','contact'].map(id=>row('#'+id,id[0].toUpperCase()+id.slice(1))).join('')
const title=(label,name)=>'<small>'+label+'</small><h2>'+name+'</h2>'
const list=arr=>'<ul>'+arr.map(x=>'<li>'+x+'</li>').join('')+'</ul>'
const photo=(url,caption)=>'<figure><a href="'+url+'"><img loading="lazy" src="'+url+'" alt="'+caption.replaceAll('"','&quot;')+'"></a><figcaption>'+caption+'</figcaption></figure>'
const more=(label,body)=>'<details><summary>'+label+'</summary>'+body+'</details>'
const technical=d=>'<p>'+d.overview+'</p>'+d.technicalHighlights.map(h=>'<p><b>'+h.label+'</b> — '+h.detail+'</p>').join('')+list(d.achievements)
function project(s){
 const extra=[...s.documents||[],...s.externalLinks||[]]
 return title(s.fm+' · '+s.year,s.title)+'<p>'+s.org+' / '+s.role+'</p><div class="split"><div class="lead">'+s.summary+'</div>'+photo(s.image,s.title)+'</div>'+
 s.metrics.map(m=>'<div class="row">'+m.value+'<small>'+m.label+'</small></div>').join('')+
 '<h3>What I worked on</h3>'+list(s.highlights)+'<p>'+s.stack.join(' · ')+'</p>'+
 more('Engineering notes',technical(s.detail))+
 (s.diagrams||[]).map(d=>d.image===s.image?'<p>'+d.description+'</p>':photo(d.image,d.title+' — '+d.description)).join('')+
 extra.map(d=>row(d.url,d.title||d.label)+'<p>'+d.description+'</p>').join('')+
 '<h3>Up next</h3>'+row('#'+stations[(current+1)%4].id,stations[(current+1)%4].title)
}
const c=db.contact
const views={
 index:()=>title('MIDNIGHT ARCADE','Project index')+stations.map(s=>row('#'+s.id,s.title,s.fm+' ↗')).join('')+'<h3>More</h3>'+links(),
 about:()=>title('TEXAS A&M UNIVERSITY · 2025–2029','Sphoorthi Gurram')+'<div class="split"><img src="media/headshot.jpg" alt="Sphoorthi Gurram"><div>'+db.about+'</div></div>'+db.stats.map(m=>'<div class="row">'+m.value+'<small>'+m.label+' · '+m.detail+'</small></div>').join('')+'<h3>Honors</h3>'+list(['2026 · NSF travel grant for the IEEE Vehicular Technology Conference','2026 · SpectrumX travel grant to MIT','2024 · College Board National Recognition Programs','2024 · 25th in Texas for Big Questions Debate','2024 · National Speech & Debate Tournament qualifier','2024 · District Heart of Leadership Award'])+links(),
 experience:()=>title('RESEARCH / LEADERSHIP / TEACHING','Experience')+db.experiencesData.map((d,i)=>{
 const x=db.experiences[i]
 return more((x||d).org,'<p class="lead">'+(x||d).role+'</p><small>'+(x||d).period+' · '+(x||d).location+'</small>'+(x?list(x.points):'')+technical(d)+'<p>'+(x||d).tags.join(' · ')+'</p>'+(d.schematics||[]).map(m=>row(m.src,m.title)).join('')+(d.links||[]).map(m=>row(m.href,m.label)).join(''))
 }).join(''),
 gallery:()=>title('BEHIND THE SCENES','From the lab')+reel.map(g=>photo(g.src,g.caption)).join(''),
 skills:()=>title('TOOLKIT','Skills')+db.skillGroups.map(g=>'<h3>'+g.name+'</h3><p class="lead">'+g.items.join(' · ')+'</p>').join(''),
 certifications:()=>title('CREDENTIALS','Certifications')+db.certifications.map(x=>'<h3>'+x.title+'</h3><small>'+x.issuer+' · '+x.date+'</small><p>'+x.description+'</p>'+row(x.image,'View document')+(x.url&&x.url!==x.image?row(x.url,'Verify credential'):'')).join(''),
 contact:()=>title(c.location,'Get in touch')+row('mailto:'+c.email,c.email)+row(c.linkedin,'LinkedIn')+row(c.github,'GitHub')
}
function route(){
 document.querySelectorAll("header a").forEach(a=>a.classList.toggle("here",a.hash===(location.hash||"#arcade")));pauseGame();ScrollTrigger.getAll().forEach(t=>t.kill())
 const id=location.hash.slice(1),i=stations.findIndex(s=>s.id===id)
 const inside=i>=0||Object.hasOwn(views,id)
 home.hidden=inside;page.hidden=!inside
 window.scrollTo(0,0)
 if(inside){
 if(i>=0)current=i
 article.innerHTML=i>=0?project(stations[i]):views[id]()
 document.title=article.querySelector('h2').textContent+' • Midnight Arcade'
 article.focus({preventScroll:true})
 if(!motion.matches){
 gsap.from('article > small,article > h2,article > .split',{opacity:0,y:22,stagger:.07,duration:.55,ease:'power3.out'})
 article.querySelectorAll('figure').forEach(el=>gsap.from(el,{opacity:0,y:20,duration:.55,scrollTrigger:{trigger:el,start:'top 95%',once:true}}))
 }
 }else{
 document.title='Sphoorthi • Midnight Arcade'
 select(current)
 if(!motion.matches)gsap.fromTo('.intro,.cabinet,.status',{opacity:0,y:12},{opacity:1,y:0,stagger:.055,duration:.42,ease:'power3.out'})
 }
}
const article=$('article'),page=$('#page'),home=$('#home')
let current=0
window.onhashchange=route

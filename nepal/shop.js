const products = [
 ['Chicken momo','20 pieces',699,'Momo & noodles','momo','dumplings frozen'],
 ['Green dalle khursani','100 g',249,'Fresh',20,'chilli pepper'],
 ['Masoor dal','2 kg',300,'Rice & dal',0,'red split lentils'],
 ['Wai Wai Chicken','75 g packet',69,'Momo & noodles','n22','waiwai yy noodles instant chicken'],
 ['Basmati rice','5 kg',1249,'Rice & dal',6,'chamal bhat'],
 ['Momo masala','100 g',189,'Spices & oils',34,'spice mix'],
 ['Nepali black tea','250 g',399,'Tea & snacks',11,'chiya'],
 ['Roasted kaju','250 g',349,'Tea & snacks',4,'cashews nuts'],
 ['Mustard oil','1 litre',499,'Spices & oils',13,'tori tel'],
 ['Whole almonds','500 g',549,'Tea & snacks',5,'badam nuts'],
 ['Fresh cucumber','1 piece',89,'Fresh',9,'kakro'],
 ['Kalo dal','1 kg',329,'Rice & dal',2,'black lentils'],
 ['Chow mein','400 g',299,'Momo & noodles',24,'noodles'],
 ['Chocolate selection','200 g',369,'Tea & snacks',26,'sweets'],
 ['Fresh saag','1 bunch',149,'Fresh',17,'greens'],
 ['Hard churpi','100 g',299,'Tea & snacks',15,'cheese'],
 ['Current Hot & Spicy','Single packet',149,'Momo & noodles','n10','instant noodles chilli'],
 ['Wai Wai Chicken Carton','30 × 75 g',1599,'Momo & noodles','n00','waiwai yy box case noodles'],
 ['Current Family Box','20 packets',2399,'Momo & noodles','n30','hot spicy noodles carton case'],
 ['Wai Wai Vegetable','Single packet',69,'Momo & noodles','n42','veg waiwai yy noodles'],
 ['Current Hot & Spicy','5 pack',599,'Momo & noodles','n12','multipack noodles chilli']
].map(([name,size,price,category,photo,keywords],id)=>({name,size,price,category,src:'nepal/'+photo+'.webp',keywords,id}))
const $=s=>document.querySelector(s), panel=$('#panel'), inside=$('#inside'), input=$('input')
const money=p=>'£'+(p/100).toFixed(2)
const whatsapp=msg=>'https://wa.me/447350143223?text='+encodeURIComponent(msg)
const photoLink=p=>new URL(p.src,location.href).href
const item=(p,n)=>n+' × '+p.name+' ('+p.size+')\n'+photoLink(p)
const ask=(p,n)=>`Hi! Could I order ${n} × ${p.name} (${p.size}) in Coventry? How much would that be?
${photoLink(p)}`
$('[data-wa]').href=whatsapp('Hi! Could I check availability and prices for a few groceries in Coventry?')
let cart={}, category='All groceries', view=null
try{
 const saved=JSON.parse(localStorage.getItem('little-nepal-v1'))
 for(const {id} of products)if(Number.isInteger(saved?.[id])&&saved[id]>0&&saved[id]<=99)cart[id]=saved[id]
}catch{}
const selected=()=>products.filter(p=>cart[p.id])
const total=()=>selected().reduce((s,p)=>s+p.price*cart[p.id],0)
function step(p){
 const n=cart[p.id]
 return n? `<div class="step"><button aria-label="Reduce ${p.name}" onclick="change(${p.id},-1)">−</button>${n}<button aria-label="Increase ${p.name}" onclick="change(${p.id},1)" ${n>=99?'disabled':''}>+</button></div>`:
 `<button class="plus" aria-label="Add ${p.name}" onclick="change(${p.id},1)">+</button>`
}
function change(id,delta){
 cart[id]=Math.max(0,Math.min(99,(cart[id]||0)+delta))
 try{localStorage.setItem('little-nepal-v1',JSON.stringify(cart))}catch{}
 render()
 if(panel.open)view==='bag'?openBag():detail(view)
}
function render(){
 $('#count').textContent=Object.values(cart).reduce((a,b)=>a+b,0)
 const query=input.value.trim().toLowerCase().split(/\s+/)
 const list=[3,16,17,18,19,20,0,1,2,4,5,6,7,8,9,10,11,12,13,14,15].map(id=>products[id]).filter(p=>(category==='All groceries'||p.category===category)&&query.every(word=>(p.name+' '+p.category+' '+p.keywords).toLowerCase().includes(word)))
 $('#grid').innerHTML=list.map(p=>`<article class="${p.src.startsWith('nepal/n')?'packed':''}"><button class="product" onclick="detail(${p.id})"><div><img loading="lazy" src="${p.src}" alt=""></div><h3>${p.name}</h3><small>${p.size}</small></button><div class="row">${money(p.price)}${step(p)}</div><a class="quick" href="${whatsapp(ask(p,cart[p.id]||1))}"><svg><use href="#wa"/></svg> Ask on WhatsApp</a></article>`).join('')||'<button class="share" onclick="resetSearch()">No matches · Show all</button>'
 for(const btn of document.querySelectorAll('nav button'))btn.setAttribute('aria-pressed',btn.textContent===category)
}
function resetSearch(){input.value='';category='All groceries';render()}
for(const c of ['All groceries','Momo & noodles','Rice & dal','Spices & oils','Fresh','Tea & snacks']){
 const btn=document.createElement('button')
 btn.textContent=c
 btn.onclick=()=>{category=c;input.value='';render()}
 $('#categories').append(btn)
}
input.oninput=()=>{category='All groceries';render();$('#shop').scrollIntoView()}
input.onkeydown=e=>{if(e.key==='Enter')input.blur()}
function show(content,key){
 const reset=!panel.open||key!==view
 view=key
 inside.innerHTML=content
 if(!panel.open)panel.showModal()
 if(reset)panel.scrollTop=0
}

function detail(id){
 const p=products[id], n=cart[id]||1
 show(`<img class="big ${p.src.startsWith('nepal/n')?'pack':''}" src="${p.src}" alt="${p.name}"><h2>${p.name}</h2><small>${p.size} · ${money(p.price)} each</small><div class="row">${cart[id]?money(n*p.price):'Add to basket'}${step(p)}</div><a class="order" href="${whatsapp(ask(p,n))}">Order on WhatsApp</a><button class="share" id="share">Share photo</button>`,id)
 const btn=$('#share')
 if(!navigator.canShare){btn.outerHTML=`<a class="share" href="${p.src}" download="${p.name}.webp">Save photo</a>`;return}
 btn.onclick=async()=>{
  try{
   const blob=await (await fetch(p.src)).blob()
   const files=[new File([blob],p.name+'.webp',{type:'image/webp'})]
   if(!navigator.canShare({files}))throw Error()
   await navigator.share({files,text:item(p,n)})
  }catch(e){if(e.name!=='AbortError')btn.outerHTML=`<a class="share" href="${p.src}" download="${p.name}.webp">Save photo instead</a>`}
 }
}
function openBag(){
 const list=selected()
 const msg='Hi! I’d like to order the following in Coventry. Could you confirm availability and the total?\n\n'+list.map(p=>item(p,cart[p.id])).join('\n\n')
 show('<h2>Your basket</h2>'+(list.length?list.map(p=>`<div class="line"><img src="${p.src}" alt=""><div><b>${p.name}</b><br><small>${p.size}</small>${step(p)}</div>${money(p.price*cart[p.id])}</div>`).join('')+`<div class="row">Estimated total <b>${money(total())}</b></div><a class="order" href="${whatsapp(msg)}">Order on WhatsApp</a>`:'<p>Your basket is empty.</p>')+'<button class="share" onclick="panel.close();document.getElementById(&quot;shop&quot;).scrollIntoView()">Continue shopping</button>','bag')
}
panel.onclick=e=>{const r=panel.getBoundingClientRect();if(e.target===panel&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))panel.close()}
const photos=[
 [9,'Wai Wai cartons and groceries'],[2,'Snacks by the entrance'],[4,'Fresh greens'],[7,'Shopfront on Walsgrave Road'],[8,'Tea and pantry shelves'],[10,'Noodles and rice'],[6,'Vegetable crates'],[1,'Street view'],[3,'Butcher counter'],[5,'Fresh meat']
]
function gallery(i){
 const [id,name]=photos[i]
 show(`<img class="gallery" src="nepal/store${id}.webp?v=3" alt="${name}"><div class="row"><button aria-label="Previous photo" onclick="gallery(${(i+9)%10})">←</button><small>${i+1}/10 · ${name}</small><button aria-label="Next photo" onclick="gallery(${(i+1)%10})">→</button></div>`,'gallery')
}
$('#photos').innerHTML=photos.map(([id,name],i)=>`<button onclick="gallery(${i})"><img loading="lazy" src="nepal/store${id}.webp?v=3" alt="${name}"></button>`).join('')
render()

// Warm the same WebP URLs used by both the gallery and the viewer.
window.addEventListener('load',()=>{
 const network=navigator.connection
 if(network?.saveData || /2g/.test(network?.effectiveType))return
 const warm=async()=>{
  const images=Array.from(document.querySelectorAll('#photos img'))
  for(const image of images){
   image.fetchPriority='low'
   image.loading='eager'
   try{await image.decode()}catch{}
  }
 }
 if(window.requestIdleCallback)requestIdleCallback(warm,{timeout:1500})
 else setTimeout(warm,200)
},{once:true})

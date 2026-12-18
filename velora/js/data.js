(()=>{
'use strict'
  const catalogue = [
    ['Aurelia Heels','shoes','heels',8500,0,'black'],['Sienna Leather Tote','handbags','tote',12000,0,'brown'],['Celeste Sneakers','shoes','sneakers',8500,6800,'ivory'],['Noir Sunglasses','accessories','sunglasses',3200,0,'black'],['Serena Sandals','shoes','sandals',7500,0,'gold'],['Luna Evening Clutch','handbags','clutch',9000,0,'gold'],['Florence Scarf','accessories','scarves',2000,1200,'printed'],['Vivienne Boots','shoes','boots',15000,0,'black'],['Bella Ballet Flats','shoes','flats',4500,0,'beige'],['Isabella Bridal Heels','shoes','bridal',18500,0,'silver'],['Amelia Block Heels','shoes','heels',9500,0,'mocha'],['Olivia Loafers','shoes','flats',7500,5500,'black'],['Nova Sneakers','shoes','sneakers',10500,0,'white'],['Aria Sandals','shoes','sandals',5200,0,'tan'],['Valentina Boots','shoes','boots',16500,0,'brown'],['Ophelia Formal Heels','shoes','formal',14500,0,'gold'],['Aurora Shoulder Bag','handbags','shoulder',14500,0,'black'],['Mila Crossbody Bag','handbags','crossbody',11000,8500,'beige'],['Monaco Backpack','handbags','backpack',11500,0,'black'],['Amara Canvas Tote','handbags','tote',7200,0,'beige'],['Crystal Evening Clutch','handbags','clutch',13500,0,'silver'],['Roma Shoulder Bag','handbags','shoulder',14500,10500,'brown'],['Vienna Crossbody Bag','handbags','crossbody',9800,0,'burgundy'],['Florence Backpack','handbags','backpack',8900,0,'navy'],['Sienna Leather Wallet','accessories','wallets',4800,0,'brown'],['Aurelia Classic Belt','accessories','belts',3500,0,'black'],['Celeste Gold Necklace','accessories','jewellery',6500,0,'gold'],['Mila Compact Wallet','accessories','wallets',4000,2800,'beige'],['Monaco Leather Belt','accessories','belts',4200,0,'brown'],['Solara Sunglasses','accessories','sunglasses',5500,0,'gold'],['Vienna Signature Scarf','accessories','scarves',3800,0,'blue'],['Isabella Crystal Earrings','accessories','jewellery',4500,0,'silver'],['VELORA Premium Shoe Care Kit','accessories','shoe-care',2900,0,'neutral'],['Signature Cleaning Brush','accessories','shoe-care',1500,950,'neutral'],['Amber Muse Eau de Parfum','accessories','perfumes',6900,0,'gold'],['Noir Oud Eau de Parfum','accessories','perfumes',7600,0,'black'],['Ocean Veil Eau de Parfum','accessories','perfumes',7100,0,'blue'],['Midnight Saffron Eau de Parfum','accessories','perfumes',7900,6900,'red'],['Rose Étoile Eau de Parfum','accessories','perfumes',7200,0,'pink'],['Vanilla Bloom Eau de Parfum','accessories','perfumes',6800,5900,'beige']
  ];
  function seed() {
    const products = catalogue.map(([name,category,subcategory,price,salePrice,colour], i) => {
      const id = 'VL-' + String(i+1).padStart(3,'0');
      const sizes = category === 'shoes' ? ['3','4','5','6','7','8'] : subcategory === 'belts' ? ['S','M','L'] : [''];
      return {id, code:id, name,category,subcategory,price,salePrice,colour,material: category === 'handbags' ? (i === 19 ? 'Canvas' : 'Leather') : '', description: name + ' — part of the VELORA demonstration collection.', image:'product-'+String(i+1).padStart(2,'0')+'.webp', isNew:[1,5,9,13,17,19,20,25,27,29,30,32,35,36,37,38,39,40].includes(i+1), status:'active', returnExcluded:i===31, variants:sizes.map((size,j)=>({sku:id+'-'+colour.toUpperCase()+(size?'-'+size:''),size,colour,onHand:(i+j)%15+1,reserved:0,status:'active'}))};
    });
    return {products,cart:[],wishlist:[],orders:[],movements:[],receipts:[],pos:[],returns:[],promos:[{code:'VELORA10',type:'percentage',value:10,enabled:true,minimumSpend:0,usageLimit:100,perUserLimit:1}],promo:'',currency:'PKR',theme:'light',customer:false,staff:false};
  }

const round=n=>Math.round((n+Number.EPSILON)*100)/100
const price=p=>p.salePrice||p.price
const check=(ok,message='Invalid entry.')=>{if(!ok)throw Object.assign(Error(message),{public:true})}
function field(s,max=100,min=1){
  check(typeof s==='string'&&s.trim().length>=min&&s.trim().length<=max,'Check the required fields and their lengths.')
  return s.trim()
}
function address(a){
 const phone=field(a.phone,24,7)
 check(/^[+\d ()-]{7,24}$/.test(phone),'Enter a valid contact number.')
 return {fullName:field(a.fullName),phone,city:field(a.city),street:field(a.street,300,5)}
}
function email(s){
 const v=field(s,254).toLowerCase()
 check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),'Check the email address.');return v
}
function run(state,a){
 const {products,customers,orders,events,revision:rev}=state
 const profile=structuredClone(customers.find(c=>c.active)||{id:'guest',active:true,cart:[],wishlist:[]})
 const mine=()=>orders.filter(o=>o.customer===profile.id)
 function response(revision){
  return {revision,products,profile,orders:mine(),allOrders:orders,customers:customers.filter(c=>c.id!=='guest').map(({id,fullName,email})=>({id,fullName,email})),events,reviews:events.filter(e=>e.kind==='review')}
 }
 if(!a)return response(rev)
 check(a.revision===rev,'Another tab changed the store. Refresh this page before continuing.')

 const now=new Date().toISOString()
 const save=(table,item)=>{
  if(table==='customers'){
   const i=customers.findIndex(c=>c.id===item.id)
   if(i>=0)customers[i]=structuredClone(item)
   else customers.push(structuredClone(item))
  }
 }
 const log=(kind,details)=>{events.unshift({kind,at:now,...details})}
 const find=sku=>{for(const p of products){const v=p.variants.find(x=>x.sku===sku);if(v)return {p,v}}check(false,'Unknown product variant.')}
 const valid=(p,v,n)=>check(p.status==='active'&&v.status==='active'&&Number.isInteger(n)&&n>=1&&n<=Math.min(5,v.onHand-v.reserved),'Select up to five units within available stock.')
 const registered=()=>check(profile.id!=='guest','Register your customer profile first.')
 const action=a.action
 if(action==='register'||action==='update'){
  const details={fullName:field(a.fullName),email:email(a.email),phone:field(a.phone||'',24,0)}
  check(!customers.some(c=>c.id!==profile.id&&c.email===details.email),'That email already has a profile. Choose it in My Account.')
  if(action==='register'){
   check(profile.id==='guest')
   save('customers',{id:'guest',active:false,cart:[],wishlist:[]})
   profile.id=crypto.randomUUID()
  }else registered()
  Object.assign(profile,details)
 }else if(action==='switch'){
  const target=customers.find(c=>c.id===a.id)
  check(target&&target.id!==profile.id,'Customer not found.')
  if(profile.id==='guest'){
   for(const i of profile.cart){
    const other=target.cart.find(t=>t.sku===i.sku),{p,v}=find(i.sku),qty=(other?.qty||0)+i.qty
    valid(p,v,qty)
    if(other)other.qty=qty;else target.cart.push(i)
   }
   target.wishlist=[...new Set([...target.wishlist,...profile.wishlist])]
   profile.cart=[];profile.wishlist=[]
  }
  save('customers',{...profile,active:false})
  for(const k of Object.keys(profile))delete profile[k]
  Object.assign(profile,target,{active:true})
 }else if(action==='shopping'){
  check(Array.isArray(a.items)&&a.items.length>0&&a.items.length<=200)
  for(const b of a.items){
   if(['wishlist_add','wishlist_remove'].includes(b.action)){
    check(products.some(p=>p.id===b.productId))
    profile.wishlist=profile.wishlist.filter(id=>id!==b.productId)
    if(b.action==='wishlist_add')profile.wishlist.push(b.productId)
   }else{
    check(['cart_set','cart_add','cart_remove'].includes(b.action))
    const {p,v}=find(b.sku),old=profile.cart.find(i=>i.sku===b.sku)
    profile.cart=profile.cart.filter(i=>i.sku!==b.sku)
    if(b.action!=='cart_remove'){
     const qty=b.quantity+(b.action==='cart_add'?(old?.qty||0):0)
     valid(p,v,qty);profile.cart.push({sku:v.sku,qty,price:price(p)})
    }
   }
  }
 }else if(action==='checkout'){
  registered()
  check(profile.cart.length>0,'Your bag is empty.')
  const shipping=address(a),currency='PKR',rate=375,db={cart:profile.cart,orders:mine(),promos:seed().promos,promo:a.promo==='VELORA10'?'VELORA10':'',currency}
  const converted=n=>round(n),variant=find
  function totals(c=db.currency,method='card'){const items=db.cart.map(i=>({...i,...variant(i.sku)})).filter(i=>i.p&&i.v);let subtotal=0,original=0,full=0;for(const i of items){subtotal=round(subtotal+round(converted(price(i.p),c)*i.qty));original=round(original+round(converted(i.p.price,c)*i.qty));if(!i.p.salePrice)full=round(full+round(converted(i.p.price,c)*i.qty));}const handbags=items.filter(i=>i.p.category==='handbags'&&!i.p.salePrice);const bundle=items.some(i=>i.p.category==='shoes'&&!i.p.salePrice)&&handbags.length?round(Math.min(...handbags.map(i=>converted(i.p.price,c)))*.1):0;
    const spent=db.orders.filter(o=>o.status==='delivered'&&!o.returned&&Date.now()-Date.parse(o.at)<365*86400000).reduce((s,o)=>s+(o.currency==='GBP'?o.total*rate:o.total),0);const tier=spent>=150000?'Gold':spent>=50000?'Silver':'Bronze';const loyalty=round((full-bundle)*(tier==='Gold'?.1:tier==='Silver'?.05:0));const promo=db.promos.find(p=>p.enabled&&p.code===db.promo&&subtotal>=converted(p.minimumSpend||0,c)&&(!p.startDate||Date.parse(p.startDate)<=Date.now())&&(!p.endDate||Date.parse(p.endDate)>=Date.now())&&(!p.region||p.region==='all'||p.region===(c==='GBP'?'GB':'PK'))&&db.orders.filter(o=>o.promo===p.code&&o.status!=='cancelled').length<Math.min(p.usageLimit||Infinity,p.perUserLimit||Infinity));
    const remaining=Math.max(0,full-bundle-loyalty);const promoValue=promo?(promo.type==='fixed'?converted(promo.value,c):round(remaining*promo.value/100)):0;const discount=round(Math.max(0,Math.min(remaining,promoValue,round(full*.3)-bundle-loyalty)));const goods=round(subtotal-bundle-loyalty-discount);const delivery=goods===0?0:c==='GBP'?(goods<50?4.99:goods<100?2.99:0):(goods<5000?250:goods<10000?150:0);const cod=method==='cod'&&c==='PKR'?100:0;const total=round(goods+delivery+cod);const taxRate=c==='GBP'?20:18;return {original,subtotal,sale:round(original-subtotal),bundle,loyalty,promo:discount,goods,delivery,cod,total,tax:round(total*taxRate/(100+taxRate)),taxRate,tier,valid:items.length>0&&goods>=(c==='GBP'?10:1500)&&goods<=(c==='GBP'?2000:500000)&&!(method==='cod'&&(c!=='PKR'||total>50000))&&!(method==='bank-transfer'&&c!=='PKR')};}
  const t=totals('PKR','cod')
  check(t.valid,'Cash on delivery requires at least Rs 1,500 of goods and a total of up to Rs 50,000.')
  check(t.total===a.total,'The total has changed. Refresh your bag before ordering.')
  const id='VL-'+crypto.randomUUID().slice(0,12).toUpperCase()
  const items=profile.cart.map(i=>{
   const {p,v}=find(i.sku);valid(p,v,i.qty)
   v.reserved+=i.qty;save('products',p)
   return {sku:i.sku,name:p.name,price:price(p),qty:i.qty}
  })
  const order={id,customer:profile.id,shipping,email:profile.email,items,status:'pending',at:now,promo:t.promo?db.promo:'',currency,total:t.total,breakdown:t,payment:'COD pending',history:[{status:'pending',at:now}]}
  orders.unshift(order)
  profile.cart=[];profile.shipping=shipping;log('order',{id,total:t.total})
 }else if(action==='status'){
  const o=orders.find(x=>x.id===a.id)
  const steps={pending:['confirmed','cancelled'],confirmed:['shipped','cancelled'],shipped:['delivered'],delivered:['return requested'],'return requested':['returned','delivered']}
  check(o&&steps[o.status]?.includes(a.status),'Invalid order update.')
  if(['shipped','cancelled','returned'].includes(a.status)){
   for(const i of o.items){
    const {p,v}=find(i.sku)
    if(a.status==='returned')v.onHand+=i.qty
    else {check(v.reserved>=i.qty);v.reserved-=i.qty;if(a.status==='shipped')v.onHand-=i.qty}
    save('products',p)
   }
  }
  o.status=a.status;o.history.push({status:a.status,at:now})
  if(o.status==='delivered')o.payment='COD recorded'
  if(o.status==='cancelled')o.payment='Cancelled'
  if(o.status==='returned'){o.payment='Return recorded';o.returned=true}
  log('status',{id:o.id,status:o.status})
 }else if(action==='inventory'){
  const {p,v}=find(a.sku)
  check(Number.isInteger(a.delta)&&a.delta!==0&&v.onHand+a.delta>=v.reserved&&v.onHand+a.delta<=99999,'Check available stock and quantity.')
  v.onHand+=a.delta;save('products',p);log('inventory',{sku:v.sku,change:a.delta,reason:field(a.reason)})
 }else if(action==='product'){
  let p=products.find(x=>x.id===a.id)
  if(!a.id){
   const id='VL-'+String(products.length+1).padStart(3,'0')
   const category=a.category,colour=field(a.colour,25)
   check(['shoes','handbags','accessories'].includes(category))
   const sizes=category==='shoes'?['3','4','5','6','7','8']:['']
   p={id,code:id,category,colour,material:'',subcategory:field(a.subcategory,36),description:'New to VELORA',isNew:true,image:'category-'+category+'.webp',variants:sizes.map(s=>({sku:id+'-'+(s||'OS'),size:s,colour,status:'active',onHand:0,reserved:0}))}
   products.push(p)
  }
  check(p&&Number.isSafeInteger(a.price)&&a.price>0&&a.price<=1000000&&Number.isSafeInteger(a.sale)&&a.sale>=0&&a.sale<a.price,'Check the prices. Sale price must be below regular price.')
  Object.assign(p,{name:field(a.name),price:a.price,salePrice:a.sale,status:a.active?'active':'hidden'})
  save('products',p);log('product',{id:p.id,name:p.name})
 }else if(action==='review'){
  registered();check(products.some(p=>p.id===a.productId)&&Number.isInteger(a.rating)&&a.rating>=1&&a.rating<=5,'Choose a product rating.')
  log('review',{productId:a.productId,rating:a.rating,title:field(a.title||'Review'),comment:field(a.comment,1000)})
 }else if(action==='contact'){
  log('contact',{email:email(a.email),name:field(a.firstName)+' '+field(a.lastName),subject:field(a.subject,120),message:field(a.message,1500),phone:field(a.phone||'',24,0),category:field(a.category||'Other'),region:field(a.region||'PK')})
 }else if(action==='newsletter'){
  log('newsletter',{email:email(a.email)})
 }else check(false)
 save('customers',profile)
 state.revision=rev+1
 return response(rev+1)
}
function offline(a){
 return new Promise((resolve,reject)=>{
 const conn=indexedDB.open('velora.pages.v1',1)
 conn.onupgradeneeded=()=>conn.result.createObjectStore('shop')
 conn.onerror=()=>reject(conn.error)
 conn.onsuccess=()=>{
 const db=conn.result,tx=db.transaction('shop','readwrite'),table=tx.objectStore('shop')
 const get=table.get('state')
 let result
 get.onsuccess=()=>{
  try{
   const state=get.result||{revision:0,products:seed().products,customers:[],orders:[],events:[]}
   result=run(state,a)
   if(!get.result||a)table.put(state,'state')
  }catch(e){reject(e);tx.abort()}
 }
 tx.oncomplete=()=>{db.close();resolve(result)}
 tx.onabort=()=>{db.close();reject(tx.error||Error('Update was not saved.'))}
 }
 })
}
const guestSlot='velora.v1.access',sessionSlot='velora.customer.session'
const endpoint='https://velora-store-api-muneeb.foldedduet64.chatgpt.site/api/store'
let guest=localStorage.getItem(guestSlot)
if(!guest){
 guest=Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('')
 localStorage.setItem(guestSlot,guest)
}
const session=localStorage.getItem(sessionSlot)
window.addEventListener('storage',e=>{
 if(e.key===sessionSlot||e.key===null)location.reload()
})
async function cloud(a,key=session||guest){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),a?16000:8000)
 try{
  const res=await fetch(endpoint,{method:a?'POST':'GET',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:ctrl.signal,headers:{'X-Velora':key,...(a?{'Content-Type':'application/json'}:{})},body:a?JSON.stringify(a):undefined})
  if(!res.headers.get('content-type')?.includes('json'))throw Error('Store temporarily unavailable.')
  const result=await res.json()
  if(res.status===401&&session){
   if(localStorage.getItem(sessionSlot)===session)localStorage.removeItem(sessionSlot)
   location.replace('./login.html?expired=1')
  }
  if(!res.ok)throw Error(result.message||'Please try again.')
  return result
 }finally{clearTimeout(timer)}
}
window.veloraSignIn=async(action,{email,password,fullName,phone})=>{
 email=email.trim().toLowerCase()
 const encode=s=>new TextEncoder().encode(s)
 const k=await crypto.subtle.importKey('raw',encode(password),'PBKDF2',false,['deriveBits'])
 const bytes=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:encode('velora:login:v1:'+email),iterations:600000},k,256)
 const secret=Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')
 const result=await cloud({action,email,secret,fullName,phone},guest)
 if(!/^s[.][a-f0-9]{64}$/.test(result.session))throw Error('Unable to sign in. Please try again.')
 localStorage.setItem(sessionSlot,result.session)
}
window.veloraSignOut=async()=>{
 try{if(session)await cloud({action:'logout'})}
 finally{if(localStorage.getItem(sessionSlot)===session)localStorage.removeItem(sessionSlot)}
}
window.veloraData=async a=>{
 if(window.localStore)return offline(a)
 try{
  const data=await cloud(a)
  if(!data.profile||!data.products)throw Error('Please reload the store.')
  return data
 }catch(e){
  if(a||session)throw e
  window.localStore=true
  const data=await offline(null)
  if(data.profile.id!=='guest')return offline({action:'switch',id:'guest',revision:data.revision})
  return data
 }
}
})();

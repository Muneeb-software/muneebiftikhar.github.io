
(() => {
  'use strict';
  if (window.__veloraStarted) return;
  window.__veloraStarted = true;
  const script = document.currentScript;
  const root = new URL('../', script ? script.src : location.href);
  const $ = (id) => document.getElementById(id);
  const q = (selector, el = document) => el.querySelector(selector);
  const all = (selector, el = document) => [...el.querySelectorAll(selector)];
  const on = (id, event, fn) => $(id)?.addEventListener(event, fn);
  const show = (id, yes = true) => { const el = typeof id === 'string' ? $(id) : id; if (el) el.hidden = !yes; };
  const txt = (id, value) => { const el = typeof id === 'string' ? $(id) : id; if (el) el.textContent = value ?? '—'; };
  const val = (id, value) => { const el = $(id); if (el) el.value = value; };
  const enable = (id, yes = true) => { if ($(id)) $(id).disabled = !yes; };
  const page = (location.pathname.split('/').pop() || 'index').toLowerCase().replace(/\.html$/,'')+'.html';
  const admin = document.body.classList.contains('admin-page');
  const params = new URLSearchParams(location.search);
  const shopping = ['index','shop','shoes','handbags','accessories','new-arrivals','sale','product','wishlist','cart','checkout','about'];
  const accounts = ['login','register','profile','orders'];
  const admins = ['dashboard','manage-orders','manage-products','inventory'];
  const dirs = { shopping: './', accounts: './', admin: './' };
  const key='velora.shop.prefs';
  const rate = 375; 
  const stamp = () => new Date().toISOString();
  const date = (s) => s ? new Date(s).toLocaleString() : '—';
  const round = n => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
  const asset = name => new URL('assets/images/' + (aliasesImage[name] || name).replace(/^(product-2[234])\.webp$/, '$1.svg'), root).href;
  function url(name, suffix = '') {
    name = name.replace(/\.html$/i, '');
    const folder = shopping.includes(name) ? dirs.shopping : accounts.includes(name) ? dirs.accounts : admins.includes(name) ? dirs.admin : '';
    return new URL(folder + name + '.html' + suffix, root).href;
  }
  function go(name, suffix = '') { location.href = url(name, suffix); }
  function element(tag, text, cls) { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; }
  function button(text, fn, cls = 'btn btn-outline') { const b = element('button', text, cls); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function link(text, name, suffix = '', cls = 'btn btn-outline') { const a = element('a', text, cls); a.href = url(name, suffix); return a; }
  function toast(message, title = 'VELORA') { txt('toastTitle', title); txt('toastMessage', message); show('toastNotification'); if (!$('toastNotification')) console.info(title + ': ' + message); clearTimeout(toast.timer); toast.timer = setTimeout(() => show('toastNotification', false), 4500); }
  function dialog(id) { const d = $(id); if (d && !d.open) d.showModal?.(); }
  function close(id) { if ($(id)?.open) $(id).close(); }
  function table(id, rows) { const body = $(id); if (!body) return; body.replaceChildren(); for (const row of rows) { const tr = element('tr'); for (const item of row) { const td = element('td'); if (item instanceof Node) td.append(item); else td.textContent = item ?? '—'; tr.append(td); } body.append(tr); } }
  function clone(id) { return $(id)?.content?.firstElementChild?.cloneNode(true); }
  function fill(el, selector, value) { const target = q(selector, el); if (target) target.textContent = value ?? '—'; }
  function image(el, selector, p) { const img = q(selector, el); if (img) { img.src = asset(p.image); img.alt = p.name; } }
  function option(select, value, label) { if (!select) return; const o = element('option', label); o.value = value; select.append(o); }
  const product = id => db.products.find(p=>p.id===id);
  const variant = sku => { for (const p of db.products) { const v=p.variants.find(v=>v.sku===sku); if(v) return {p,v}; } return null; };
  const available = v => Math.max(0,v.onHand-v.reserved);
  const stock = p => p.variants.filter(v=>v.status==='active').reduce((s,v)=>s+available(v),0);
  const price = p => p.salePrice>0 ? p.salePrice : p.price;
  const converted = (n,c=db.currency) => c==='GBP' ? round(n/rate*1.02) : round(n);
  const money = (n,c=db.currency) => (c==='GBP'?'£':'Rs ') + Number(n).toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2});
  const displayPrice = n => money(converted(n));
  function counts() { txt('cartCount',db.cart.reduce((n,i)=>n+i.qty,0)); txt('wishlistCount',db.wishlist.length); }
  const aliasesImage = {"accessories-belts.webp": "product-26.webp", "accessories-editorial.webp": "hero-accessories.webp", "accessories-hero.webp": "hero-accessories.webp", "accessories-jewellery.webp": "product-27.webp", "accessories-scarves.webp": "product-07.webp", "accessories-shoe-care.webp": "product-33.webp", "accessories-sunglasses.webp": "product-04.webp", "accessories-wallets.webp": "product-25.webp", "accessories-perfumes.webp": "product-35.webp", "perfumes-editorial.webp": "product-35.webp", "bridal-editorial.webp": "product-10.webp", "cart-hero.webp": "packaging.webp", "checkout-hero.webp": "packaging.webp", "contact-studio.webp": "store-interior.webp", "handbags-backpack.webp": "product-19.webp", "handbags-clutch.webp": "product-06.webp", "handbags-crossbody.webp": "product-18.webp", "handbags-editorial.webp": "hero-handbags.webp", "handbags-evening-editorial.webp": "product-21.webp", "handbags-hero.webp": "hero-handbags.webp", "handbags-shoulder.webp": "product-17.webp", "handbags-tote.webp": "product-02.webp", "jewellery-editorial.webp": "product-27.webp", "registration-verification.webp": "packaging.webp", "returns-packaging.webp": "packaging.webp", "shoe-care-editorial.webp": "product-33.webp", "shoes-boots.webp": "product-08.webp", "shoes-bridal.webp": "product-10.webp", "shoes-editorial.webp": "hero-footwear.webp", "shoes-flats.webp": "product-09.webp", "shoes-heels.webp": "product-01.webp", "shoes-hero.webp": "hero-footwear.webp", "shoes-sandals.webp": "product-05.webp", "shoes-sneakers.webp": "product-03.webp", "shop-hero.webp": "editorial-collection.webp", "wishlist-editorial.webp": "hero-accessories.webp", "wishlist-hero.webp": "editorial-collection.webp"};
  
  const bundledImages = new Set(["accessories-wallets-photo.webp","accessories-belts-photo.webp","accessories-sunglasses-photo.webp","accessories-jewellery-photo.webp","about-hero.webp", "about-philosophy.webp", "about-store.webp", "about-story.webp", "account-hero.webp", "belt-size-guide.webp", "bundle-collection.webp", "category-accessories.webp", "category-handbags.webp", "category-shoes.webp", "editorial-collection.webp", "hero-accessories.webp", "hero-footwear.webp", "hero-handbags.webp", "login-hero.webp", "logo-dark.webp", "logo-light.webp", "material-canvas.webp", "material-leather.webp", "material-suede.webp", "new-collection.webp", "orders-hero.webp", "packaging.webp", "pakistan-market.webp", "placeholder.webp", "product-01.webp", "product-02.webp", "product-03.webp", "product-04.webp", "product-05.webp", "product-06.webp", "product-07.webp", "product-08.webp", "product-09.webp", "product-10.webp", "product-11.webp", "product-12.webp", "product-13.webp", "product-14.webp", "product-15.webp", "product-16.webp", "product-17.webp", "product-18.webp", "product-19.webp", "product-20.webp", "product-21.webp", "product-22.webp", "product-23.webp", "product-24.webp", "product-25.webp", "product-26.webp", "product-27.webp", "product-28.webp", "product-29.webp", "product-30.webp", "product-31.webp", "product-32.webp", "product-33.webp", "product-34.webp", "product-35.webp", "product-36.webp", "product-37.webp", "product-38.webp", "product-39.webp", "product-40.webp", "accessories-perfumes-photo.webp", "profile-hero.webp", "register-hero.webp", "sale-collection.webp", "shoe-size-guide.webp", "store-interior.webp", "uk-market.webp"]);
  function resolveVisualImage(filename, alt = '') {
    const name = filename.replace('.svg','.webp').toLowerCase().split(/[?#]/)[0].split('/').pop();
    const known = aliasesImage[name] || name;
    if (bundledImages.has(known)) return known;
    const text = (name + ' ' + alt).toLowerCase().replace(/[-_]/g, ' ');
    const rules = [
      [/bridal|wedding/, 10], [/ballet|flats?|loafer/, 9],
      [/sandals?/, 5], [/sneakers?|trainers?/, 3], [/boots?/, 8],
      [/formal/, 16], [/heels?|pumps?/, 1],
      [/crossbody|cross body/, 18], [/backpacks?/, 19], [/clutch/, 6], [/shoulder/, 17], [/totes?/, 2],
      [/wallet/, 25], [/belts?/, 26], [/earrings?/, 32], [/necklace|jewell?ery/, 27],
      [/sunglasses|eyewear/, 4], [/scar[fv]/, 7], [/brush/, 34], [/shoe care/, 33], [/perfume|fragrance|scent|oud/, 35]
    ];
    for (const [pattern, n] of rules) if (pattern.test(text)) return 'product-' + String(n).padStart(2, '0') + '.webp';
    if (/bundle/.test(text)) return 'bundle-collection.webp';
    if (/sale/.test(text)) return 'sale-collection.webp';
    if (/new arrival|new collection|seasonal/.test(text)) return 'new-collection.webp';
    if (/handbags?|bags?/.test(text)) return 'category-handbags.webp';
    if (/accessor/.test(text)) return 'category-accessories.webp';
    if (/shoes?|footwear/.test(text)) return 'category-shoes.webp';
    if (/store|boutique/.test(text)) return 'about-store.webp';
    return null;
  }

  const modelIds = new Set([1,2,25,26,27,28,29,30,31,32,33,34]);
  const modelNumber = p => /^product-(\d+)\.webp$/.test(p?.image || '') ? Number(p.image.match(/\d+/)[0]) : 0;
  const modelAvailable = p => modelIds.has(modelNumber(p));
  function initVisualAssets(){
    document.addEventListener('error', e => {
      const img = e.target;
      if (!(img instanceof HTMLImageElement) || img.dataset.veloraFallback) return;
      if (!(img.getAttribute('src') || '').includes('assets/images/')) return;
      img.dataset.veloraFallback = '1';
      console.warn('VELORA image unavailable:', img.src, 'Check assets/images in project root.');
      img.src = asset('placeholder.webp');
    }, true);
    const s=document.createElement('style');s.textContent=`#velora3DDialog{width:min(92vw,760px);max-height:92vh;padding:0;border:1px solid #c9aa77;border-radius:20px;background:#f7f2e9;color:#201914;overflow:auto;box-shadow:0 30px 80px #0005}#velora3DDialog::backdrop{background:#15100caa;backdrop-filter:blur(5px)}#velora3DDialog .v3-head{display:flex;justify-content:space-between;align-items:center;padding:18px 24px;border-bottom:1px solid #d8c6ac;gap:10px}#velora3DDialog h2{font-size:clamp(20px,4vw,28px);margin:0;color:#201914}#velora3DDialog .v3-stage{position:relative;aspect-ratio:4/3;background:radial-gradient(ellipse at 50% 40%,#fffaf3,#d8c8b5);overflow:hidden}#velora3DDialog canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}#velora3DDialog canvas:active{cursor:grabbing}#velora3DDialog .v3-poster{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}#velora3DDialog .v3-toolbar{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;padding:14px}#velora3DDialog button{border:1px solid #b69b73;border-radius:9px;padding:8px 13px;cursor:pointer;background:#fffaf4;color:#34271c;font:inherit}#velora3DDialog button:hover{background:#e9dcc8}#velora3DDialog .v3-note{margin:0;padding:0 20px 17px;text-align:center;font-size:12px;color:#665748}#velora3DDialog .v3-poster[hidden]{display:none!important}#velora3DDialog button:disabled{opacity:.45;cursor:not-allowed}.velora-model-label{display:inline-block;background:#28201a;color:#f7e3ba;padding:4px 8px;border-radius:5px;font-size:11px;margin:4px 0}.velora-gallery-note{font-size:12px;opacity:.75}`;document.head.append(s);
  }
  
  async function readVeloraGLB(n){
    const res=await fetch(new URL('assets/models/product-'+String(n).padStart(2,'0')+'.glb',root));if(!res.ok)throw Error('Model file missing');const buf=await res.arrayBuffer(),d=new DataView(buf);if(d.getUint32(0,true)!==0x46546c67||d.getUint32(4,true)!==2)throw Error('Invalid model');const jsonLength=d.getUint32(12,true),doc=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,jsonLength))),bin=20+jsonLength+8;
    function read(i){const a=doc.accessors[i],v=doc.bufferViews[a.bufferView],n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type],Ctor={5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array}[a.componentType];if(!Ctor||!n||v.byteStride)throw Error('Unsupported model attribute');return new Ctor(buf,bin+(v.byteOffset||0)+(a.byteOffset||0),a.count*n);}
    const positions=[],normals=[],colors=[];let min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
    for(const mesh of doc.meshes)for(const p of mesh.primitives){const v=read(p.attributes.POSITION),idx=read(p.indices),cols=p.attributes.COLOR_0===undefined?null:read(p.attributes.COLOR_0),col=doc.materials?.[p.material]?.pbrMetallicRoughness?.baseColorFactor||[.7,.65,.6,1],smooth=new Float32Array(v.length);if(p.mode!==undefined&&p.mode!==4)throw Error('Unsupported geometry');
      for(let j=0;j<v.length;j+=3)for(let k=0;k<3;k++){min[k]=Math.min(min[k],v[j+k]);max[k]=Math.max(max[k],v[j+k]);}
      for(let i=0;i<idx.length;i+=3){let a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;const ux=v[b]-v[a],uy=v[b+1]-v[a+1],uz=v[b+2]-v[a+2],vx=v[c]-v[a],vy=v[c+1]-v[a+1],vz=v[c+2]-v[a+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;for(const k of [a,b,c]){smooth[k]+=nx;smooth[k+1]+=ny;smooth[k+2]+=nz;}}
      for(const j of idx){let k=j*3,m=Math.hypot(smooth[k],smooth[k+1],smooth[k+2])||1;positions.push(v[k],v[k+1],v[k+2]);normals.push(smooth[k]/m,smooth[k+1]/m,smooth[k+2]/m);if(cols){let s=cols instanceof Uint8Array?255:1;colors.push(cols[j*4]/s,cols[j*4+1]/s,cols[j*4+2]/s);}else colors.push(col[0],col[1],col[2]);}
    }
    const center=min.map((x,i)=>(x+max[i])/2),extent=Math.max(...min.map((x,i)=>max[i]-x));if(!(extent>0)||!Number.isFinite(extent))throw Error('Empty model');for(let i=0;i<positions.length;i++)positions[i]=(positions[i]-center[i%3])/extent*1.5;return {positions:new Float32Array(positions),normals:new Float32Array(normals),colors:new Float32Array(colors)};
  }
  let visualRequest=0, stopVisual=()=>{};
  async function open3D(p){
    if(!modelAvailable(p)){toast('This product currently has a photograph only.');return;}
    let d=$('velora3DDialog');if(!d){d=element('dialog');d.id='velora3DDialog';d.innerHTML='<div class="v3-head"><h2 id="v3Title">3D preview</h2><button id="v3Close" type="button" aria-label="Close 3D preview">Close</button></div><div class="v3-stage"><canvas id="v3Canvas" aria-label="Interactive product model" tabindex="0"></canvas><img id="v3Poster" class="v3-poster" alt="Product photograph"></div><div class="v3-toolbar"><button id="v3Left" type="button">Rotate left</button><button id="v3Right" type="button">Rotate right</button><button id="v3In" type="button">Zoom +</button><button id="v3Out" type="button">Zoom −</button><button id="v3Reset" type="button">Reset</button></div><p id="v3Status" class="v3-note" role="status">Loading 3D model...</p>';document.body.append(d);on('v3Close','click',()=>d.close());d.addEventListener('close',()=>{visualRequest++;stopVisual();});}
    const request=++visualRequest;stopVisual();txt('v3Title',p.name+' · 3D concept');$('v3Poster').src=asset(p.image);show('v3Poster');txt('v3Status','Loading local 3D model…');const ids=['v3Left','v3Right','v3In','v3Out','v3Reset'];ids.forEach(id=>enable(id,false));if(!d.open)d.showModal();
    let gl,program,bufs=[],cleanup=()=>{};
    try{const mesh=await readVeloraGLB(modelNumber(p));if(request!==visualRequest||!d.open)return;const old=$('v3Canvas'),canvas=old.cloneNode();old.replaceWith(canvas);gl=canvas.getContext('webgl',{alpha:true,antialias:true});if(!gl)throw Error('WebGL unavailable');
      const compile=(type,source)=>{const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh;};
      const vs=compile(gl.VERTEX_SHADER,`attribute vec3 aPos,aNormal,aColor;uniform float uYaw,uPitch,uZoom,uAspect;varying vec3 vNormal,vColor,vPos;vec3 rot(vec3 p){float c=cos(uYaw),s=sin(uYaw);p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);c=cos(uPitch);s=sin(uPitch);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}void main(){vec3 p=rot(aPos);vPos=p;vNormal=rot(aNormal);vColor=aColor;float perspective=3.5/(3.5-p.z);gl_Position=vec4(p.x*uZoom*perspective/max(uAspect,1.0),p.y*uZoom*perspective*min(uAspect,1.0),-p.z/4.0,1.0);}`),fs=compile(gl.FRAGMENT_SHADER,`precision mediump float;varying vec3 vNormal,vColor,vPos;void main(){vec3 n=normalize(vNormal);if(!gl_FrontFacing)n=-n;vec3 l=normalize(vec3(-.5,.8,1.0));float diffuse=max(dot(n,l),0.0);float fill=max(dot(n,normalize(vec3(.8,.3,.5))),0.0);float spec=pow(max(dot(n,normalize(l+vec3(0.,0.,1.))),0.),30.);vec3 c=vColor*(.56+.48*diffuse+.14*fill)+vec3(.23)*spec;gl_FragColor=vec4(clamp(c,0.,1.),1.0);}`);program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
      for(const [name,data] of [['aPos',mesh.positions],['aNormal',mesh.normals],['aColor',mesh.colors]]){const b=gl.createBuffer();bufs.push(b);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0);}
      const uniforms=Object.fromEntries(['uYaw','uPitch','uZoom','uAspect'].map(k=>[k,gl.getUniformLocation(program,k)]));let yaw=.50,pitch=.23,zoom=.95,drag=null;
      const draw=()=>{if(!d.open)return;const rect=canvas.getBoundingClientRect(),scale=Math.min(devicePixelRatio||1,2),w=Math.max(1,Math.round(rect.width*scale)),h=Math.max(1,Math.round(rect.height*scale));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.enable(gl.DEPTH_TEST);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);gl.uniform1f(uniforms.uYaw,yaw);gl.uniform1f(uniforms.uPitch,pitch);gl.uniform1f(uniforms.uZoom,zoom);gl.uniform1f(uniforms.uAspect,w/h);gl.drawArrays(gl.TRIANGLES,0,mesh.positions.length/3);};
      const rotate=(x,y)=>{yaw+=x;pitch=Math.max(-1.4,Math.min(1.4,pitch+y));draw();};const magnify=x=>{zoom=Math.min(2,Math.max(.48,zoom*x));draw();};const reset=()=>{yaw=.50;pitch=.23;zoom=.95;draw();};
      canvas.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);});canvas.addEventListener('pointermove',e=>{if(!drag)return;rotate((e.clientX-drag[0])*.012,(e.clientY-drag[1])*.012);drag=[e.clientX,e.clientY];});for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,()=>drag=null);canvas.addEventListener('wheel',e=>{e.preventDefault();magnify(e.deltaY>0?.9:1.11);},{passive:false});canvas.addEventListener('keydown',e=>{const map={ArrowLeft:[-.18,0],ArrowRight:[.18,0],ArrowUp:[0,-.18],ArrowDown:[0,.18]};if(map[e.key]){e.preventDefault();rotate(...map[e.key]);}else if(e.key==='+'||e.key==='=')magnify(1.1);else if(e.key==='-')magnify(.9);});
      [$('v3Left').onclick,$('v3Right').onclick,$('v3In').onclick,$('v3Out').onclick,$('v3Reset').onclick]=[()=>rotate(-.3,0),()=>rotate(.3,0),()=>magnify(1.15),()=>magnify(.87),reset];const observer=new ResizeObserver(draw);observer.observe(canvas);cleanup=()=>observer.disconnect();stopVisual=()=>{cleanup();bufs.forEach(b=>gl.deleteBuffer(b));gl.deleteProgram(program);ids.forEach(id=>enable(id,false));};ids.forEach(id=>enable(id));draw();show('v3Poster',false);txt('v3Status','Drag to rotate • Scroll or use +/− to zoom • Original illustrative 3D concept, not a product scan.');
    }catch(err){if(gl&&program){bufs.forEach(b=>gl.deleteBuffer(b));gl.deleteProgram(program);}if(request!==visualRequest)return;console.warn('VELORA 3D:',err);show('v3Poster');txt('v3Status','3D preview could not load. The product photograph remains available. Use Live Server and a WebGL-capable browser.');}
  }
  function visualProduct(p){const b=$('rotateProductButton');if(b){b.onclick=()=>open3D(p);b.hidden=!modelAvailable(p);b.disabled=!modelAvailable(p);b.title='Open interactive 3D concept';b.setAttribute('aria-label','Open interactive 3D concept');}else if(modelAvailable(p)&&$('mainProductImage')&&!$('veloraFallback3D')){const button3=button('View interactive 3D model',()=>open3D(p),'btn btn-outline');button3.id='veloraFallback3D';$('mainProductImage').parentElement.append(button3);}txt('galleryModeDescription',modelAvailable(p)?'Product image and interactive 3D concept':'Product photograph');txt('imageCounter','01 / 01');const thumbs=$('productThumbnailList');if(thumbs){thumbs.replaceChildren();const thumb=button('',()=>{if($('mainProductImage'))$('mainProductImage').src=asset(p.image);},'product-thumbnail active');thumb.setAttribute('aria-label','View product photograph');const im=element('img');im.src=asset(p.image);im.alt=p.name;im.style.cssText='width:64px;height:64px;object-fit:cover;border-radius:6px';thumb.append(im);thumbs.append(thumb);if(modelAvailable(p))thumbs.append(button('3D',()=>open3D(p),'btn btn-outline'));}enable('previousImage',false);enable('nextImage',false);}

const highResolutionAsset=asset
  function normalizeLinks() {
    const aliases={'registration':'register','forgot-password':'login','addresses':'profile','tracking':'orders','track-order':'orders','returns':'orders'};
    const hashes={'forgot-password':'#forgot-password','addresses':'#addresses','tracking':'#tracking','track-order':'#tracking','returns':'#returns'};
    all('a[href]').forEach(a=>{ const raw=a.getAttribute('href'); if(!raw||raw.startsWith('#')||/^(https?:|mailto:|tel:|javascript:|\/\/)/i.test(raw))return;
      const match=raw.match(/(?:^|\/)([^/?#]+)\.html(\?[^#]*)?(#.*)?$/i); if(!match)return;
      const original=match[1].toLowerCase(), name=aliases[original]||original;
      if([...shopping,...accounts,...admins].includes(name)) a.href=url(name,(match[2]||'')+(match[3]||hashes[original]||''));
    });
    all('img[src]').forEach(img => {
      const src = img.getAttribute('src') || '';
      const match = src.match(/(?:^|\/)assets\/images\/(.+)$/i);
      if (!match || (/^https?:/i.test(src) && new URL(src).origin !== location.origin)) return;
      const name = resolveVisualImage(match[1], img.alt);
      if (name) { delete img.dataset.veloraFallback; img.src = asset(name);
        if (screen.width * (window.devicePixelRatio || 1) >= 7680 && /(?:hero|collection|editorial)\.webp$/i.test(name) && bundledImages.has(name)) {
          const standard=asset(name); img.addEventListener('error',()=>{img.src=standard;},{once:true}); img.src=highResolutionAsset(name);
        }
      }
      else { console.warn('VELORA: no bundled image matches', src, img.alt); img.src = asset('placeholder.webp'); }
    });
  }
  function theme() { document.documentElement.dataset.theme=db.theme; if($('themeIcon')) $('themeIcon').className=db.theme==='dark'?'fa-regular fa-sun':'fa-regular fa-moon'; }
  function currency() { val('currencySelect',db.currency); txt('footerCurrency',db.currency==='GBP'?'United Kingdom | GBP':'Pakistan | PKR'); all('.currency-price[data-price]').forEach(e=>{if(e.dataset.price!==''&&Number.isFinite(+e.dataset.price))e.textContent=displayPrice(+e.dataset.price);}); }
  function common() {
    initVisualAssets(); normalizeLinks(); theme(); currency(); counts(); all('.wishlist-button[data-product-id]').forEach(b=>b.onclick=e=>{e.preventDefault();toggleWishlist(b.dataset.productId);}); txt('currentYear',new Date().getFullYear()); show('pageLoader',false);
    on('themeToggle','click',()=>{db.theme=db.theme==='dark'?'light':'dark';theme();save();});
    on('currencySelect','change',e=>{db.currency=e.target.value==='GBP'?'GBP':'PKR';save();currency();renderPage();});
    on('mobileMenuButton','click',()=>{show('mobileMenu');$('mobileMenuButton').setAttribute('aria-expanded','true');});
    on('closeMobileMenu','click',()=>{show('mobileMenu',false);$('mobileMenuButton')?.setAttribute('aria-expanded','false');});
    on('searchButton','click',()=>{dialog('searchOverlay');$('searchInput')?.focus();});on('closeSearch','click',()=>close('searchOverlay'));
    const search=q('#searchOverlay form');search?.addEventListener('submit',e=>{e.preventDefault();go('shop','?q='+encodeURIComponent($('searchInput')?.value||''));});
    if($('accountButton')) $('accountButton').href=url(db.customer?'profile':'login');
    on('closeToast','click',()=>show('toastNotification',false)); on('backToTop','click',()=>window.scrollTo({top:0,behavior:'smooth'}));
    window.addEventListener('scroll',()=>show('backToTop',window.scrollY>500),{passive:true});
    const network=()=>{show('offlineBanner',!navigator.onLine);show('adminOfflineNotice',!navigator.onLine);};window.addEventListener('online',network);window.addEventListener('offline',network);network();
    all('form').forEach(f=>f.addEventListener('submit',e=>{if(f.method.toLowerCase()==='post'||f.action.includes('/api/')){e.preventDefault();}}));
    all('dialog').forEach(d=>{all('button[aria-label^="Close"],button[aria-label^="Dismiss"],button[id^="cancel"]',d).forEach(b=>b.addEventListener('click',()=>d.close()));});
    all('button[data-password-target],.password-toggle').forEach(b=>b.addEventListener('click',()=>{const input=$(b.dataset.passwordTarget)||q('input[type=password],input[type=text]',b.parentElement);if(input){const visible=input.type==='password';input.type=visible?'text':'password';b.setAttribute('aria-pressed',String(visible));b.setAttribute('aria-label',visible?'Hide password':'Show password');}}));
    document.addEventListener('pointermove',e=>{const card=e.target.closest('.tilt-card');if(!card||matchMedia('(prefers-reduced-motion: reduce)').matches||e.pointerType!=='mouse')return;const r=card.getBoundingClientRect();card.style.setProperty('--tilt-x',((e.clientY-r.top)/r.height-.5)*-8+'deg');card.style.setProperty('--tilt-y',((e.clientX-r.left)/r.width-.5)*8+'deg');});
    document.addEventListener('pointerout',e=>{const card=e.target.closest('.tilt-card');if(card&&(!(e.relatedTarget instanceof Node)||!card.contains(e.relatedTarget))){card.style.removeProperty('--tilt-x');card.style.removeProperty('--tilt-y');}});
  }
  let shoppingToken='', shoppingReady=false, shoppingBusy=false, shoppingError='';
  function shoppingStatus(message){let label=$('veloraShoppingStatus');if(!label){label=element('p',undefined,'admin-information-notice');label.id='veloraShoppingStatus';label.setAttribute('role','status');label.style.cssText='padding:12px var(--gutter);background:var(--surface-2);font-size:12px';const main=$('main-content')||document.body;main.prepend(label);}label.textContent=message;}
  async function clearSavedItems(kind,ids){if(authError)return toast('Account service unavailable. Reload.');if(connected){await shoppingActions(ids.map(id=>kind==='cart'?{action:'cart_remove',sku:id}:{action:'wishlist_remove',productId:id}));}else if(kind==='cart'){db.cart=[];save();renderCart();}else go('login','?return=wishlist.html');}
  async function moveSavedItem(sku,id){if(!sessionCustomer){go('login','?return=cart.html');return;}await shoppingActions([{action:'wishlist_add',productId:id},{action:'cart_remove',sku}]);}
  async function addCart(sku, qty=1) { if(authError){toast('Account service unavailable. Reload.');return false;} if(connected)return shoppingActions([{action:'cart_add',sku,quantity:Number(qty)}]); const f=variant(sku); qty=Number(qty); if(!f||f.p.status!=='active'||f.v.status!=='active'||!Number.isInteger(qty)||qty<1){toast('Choose a valid product variant.');return false;} const item=db.cart.find(i=>i.sku===sku);const total=(item?.qty||0)+qty;if(total>Math.min(5,available(f.v))){toast('Maximum five units per variant, subject to available stock.');return false;}if(item)item.qty=total;else db.cart.push({sku,qty,price:price(f.p)});save();toast('Added to your shopping bag.');return true; }
  async function toggleWishlist(id) { if(!product(id))return;if(authError){toast('Account service unavailable. Reload.');return;}return shoppingActions([{action:db.wishlist.includes(id)?'wishlist_remove':'wishlist_add',productId:id}]); }
  function syncHearts() { const detail=$('productWishlistButton');if(detail){const yes=db.wishlist.includes(params.get('id')||'VL-001');detail.setAttribute('aria-pressed',String(yes));detail.classList.toggle('active',yes);const i=q('i',detail);if(i)i.className=(yes?'fa-solid':'fa-regular')+' fa-heart';} all('.wishlist-button[data-product-id]').forEach(b=>{const yes=db.wishlist.includes(b.dataset.productId);b.setAttribute('aria-pressed',String(yes));b.classList.toggle('active',yes);const i=q('i',b);if(i)i.className=(yes?'fa-solid':'fa-regular')+' fa-heart';}); }
  function card(p) {
    let el=clone('productCardTemplate');
    if(!el){el=element('article',undefined,'product-card tilt-card');const wrap=element('div',undefined,'product-image-wrapper');const a=link('', 'product','?id='+p.id,'product-image-link');const img=element('img');img.className='product-image';a.append(img);wrap.append(a);const heart=element('button','♡','wishlist-button');heart.type='button';heart.dataset.productId=p.id;wrap.append(heart);const info=element('div',undefined,'product-information');info.append(element('span',p.category,'product-category'),link(p.name,'product','?id='+p.id,'product-title-link'),element('p',p.description,'product-description'),element('div',displayPrice(price(p)),'product-price'),element('p',stock(p)?'In stock':'Out of stock','stock-status'),link('Select Options','product','?id='+p.id,'btn btn-outline'));el.append(wrap,info);}
    el.dataset.productId=p.id;el.dataset.category=p.category;el.dataset.price=price(p);
    image(el,'.product-image',p);fill(el,'.product-name',p.name);fill(el,'h3',p.name);fill(el,'.product-category',p.category);fill(el,'.product-description',p.description);
    all('a',el).forEach(a=>a.href=url('product','?id='+encodeURIComponent(p.id)));
    const cp=q('.currency-price:not(del):not(.original-price),.sale-price',el);if(cp){cp.dataset.price=price(p);cp.textContent=displayPrice(price(p));}
    const original=q('del,.original-price',el);if(original){original.hidden=!p.salePrice;original.textContent=displayPrice(p.price);original.dataset.price=p.price;}
    const badge=q('.product-badge,.sale-badge',el);if(badge){badge.hidden=!(p.salePrice||p.isNew);badge.textContent=p.salePrice?'SALE':'NEW';}
    fill(el,'.stock-status',stock(p)===0?'Out of stock':stock(p)<=5?'Only '+stock(p)+' left':'In stock');
    all('.wishlist-button',el).forEach(b=>{b.dataset.productId=p.id;b.disabled=false;b.onclick=e=>{e.preventDefault();toggleWishlist(p.id);};});all('.quick-view-button',el).forEach(b=>{b.disabled=false;b.onclick=e=>{e.preventDefault();go('product','?id='+encodeURIComponent(p.id));};});return el;
  }
  let cataloguePage=1, featured='all';
  function renderCatalogue() {
    const grid=$('shopProductGrid');if(!grid)return;const form=$('filterForm');const data=form?new FormData(form):new FormData();const active=name=>data.getAll(name).map(String);const selected= (name,v)=>!active(name).length||active(name).includes(v);
    const cat=['shoes.html','handbags.html','accessories.html'].includes(page)?page.replace('.html',''):'';
    const query=($('catalogueSearch')?.value??params.get('q')??'').toLowerCase();const sub=params.get('category')==='all'?null:params.get('category');
    const min=Number($('minPrice')?.value||0),max=Number($('maxPrice')?.value||Infinity);
    let list=db.products.filter(p=>p.status==='active'&&(!cat||p.category===cat)&&(!sub||p.subcategory===sub||p.category===sub)&& (page!=='sale.html'||p.salePrice>0)&&(page!=='new-arrivals.html'||p.isNew)&&(!query||[p.name,p.id,p.category,p.subcategory,p.colour].join(' ').toLowerCase().includes(query))&&(!active('offer').length||p.salePrice>0)&&(!active('collection').length||p.isNew)&&selected('heelHeight',({heels:'high',bridal:'high',formal:'high',boots:'medium',sandals:'low'})[p.subcategory]||'flat')&&selected('category',p.category)&&selected('subcategory',p.subcategory)&&selected('colour',p.colour)&&selected('material',p.material.toLowerCase())&&(!active('size').length||p.variants.some(v=>active('size').includes(v.size)&&available(v)>0))&&(!active('beltSize').length||p.variants.some(v=>active('beltSize').includes(v.size)&&available(v)>0))&&(!$('inStockOnly')?.checked||stock(p)>0)&&converted(price(p))>=min&&converted(price(p))<=max);
    const minDiscount=Number(data.get('minDiscount')||0);if(minDiscount)list=list.filter(p=>p.salePrice&&(1-p.salePrice/p.price)*100>=minDiscount);
    const sort=$('sortSelect')?.value||'featured';list.sort((a,b)=>(stock(a)===0)-(stock(b)===0)||({'price-low':price(a)-price(b),'price-high':price(b)-price(a),'name-az':a.name.localeCompare(b.name),'name-za':b.name.localeCompare(a.name),'newest':Number(b.isNew)-Number(a.isNew),'discount-high':(b.salePrice?1-b.salePrice/b.price:0)-(a.salePrice?1-a.salePrice/a.price:0)}[sort]||0));
    const size=12,pages=Math.max(1,Math.ceil(list.length/size));cataloguePage=Math.min(cataloguePage,pages);grid.replaceChildren(...list.slice((cataloguePage-1)*size,cataloguePage*size).map(card));txt('productCount',list.length+' products');txt('paginationSummary',`Page ${cataloguePage} of ${pages}`);show('productLoading',false);show('catalogueError',false);show('emptyProducts',list.length===0);show('paginationContainer',pages>1);enable('previousPage',cataloguePage>1);enable('nextPage',cataloguePage<pages);syncHearts();
    const nums=$('pageNumbers');if(nums)nums.replaceChildren(...Array.from({length:pages},(_,i)=>button(String(i+1),()=>{cataloguePage=i+1;renderCatalogue();},i+1===cataloguePage?'btn btn-dark':'btn btn-outline')));
  }
  function initCatalogue() {
    if(!$('shopProductGrid'))return;val('catalogueSearch',params.get('q')||'');
    const refresh=()=>{cataloguePage=1;renderCatalogue();};on('filterForm','submit',e=>{e.preventDefault();refresh();});on('filterForm','change',refresh);on('sortSelect','change',refresh);on('catalogueSearchForm','submit',e=>{e.preventDefault();refresh();});
    const reset=()=>{$('filterForm')?.reset();val('catalogueSearch','');params.delete('category');params.delete('q');history.replaceState(null,'',location.pathname+location.hash);refresh();};['clearFilters','resetSearchFilters','clearSearch'].forEach(id=>on(id,'click',reset));
    on('priceRange','input',e=>{val('maxPrice',e.target.value);txt('priceRangeDisplay',money(e.target.value));refresh();});on('previousPage','click',()=>{cataloguePage--;renderCatalogue();});on('nextPage','click',()=>{cataloguePage++;renderCatalogue();});
    on('filterToggle','click',()=>{show('filterSidebar');$('filterSidebar')?.classList.add('active');show('filterOverlay');});['closeFilters','filterOverlay'].forEach(id=>on(id,'click',()=>{$('filterSidebar')?.classList.remove('active');show('filterOverlay',false);}));
    all('[data-footwear-category],[data-handbag-category],[data-accessory-category]').filter(b=>b.tagName!=='A').forEach(b=>b.addEventListener('click',()=>go(page.replace('.html',''),'?category='+encodeURIComponent(b.dataset.footwearCategory||b.dataset.handbagCategory||b.dataset.accessoryCategory))));
    on('gridView','click',()=>$('shopProductGrid').classList.remove('list-view'));on('listView','click',()=>$('shopProductGrid').classList.add('list-view'));
  }
  function home() {const grid=$('featuredProductGrid');if(grid){grid.replaceChildren(...db.products.filter(p=>p.status==='active'&&(featured==='all'||p.category===featured)).slice(0,8).map(card));syncHearts();}}
  function initHome(){const slides=all('.hero-slide');let i=0;const render=()=>{slides.forEach((s,j)=>{s.classList.toggle('active',j===i);s.hidden=j!==i;});all('.slider-dot').forEach((d,j)=>d.classList.toggle('active',j===i));txt('slideCounter',String(i+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0'));};if(slides.length){render();on('previousSlide','click',()=>{i=(i+slides.length-1)%slides.length;render();});on('nextSlide','click',()=>{i=(i+1)%slides.length;render();});all('.slider-dot').forEach((d,j)=>d.addEventListener('click',()=>{i=j;render();}));}all('.filter-button[data-filter]').forEach(b=>b.addEventListener('click',()=>{featured=b.dataset.filter;home();}));}
  let selectedSku='';
  function renderProduct(){if(page!=='product.html')return;const p=product(params.get('id')||'VL-001');show('productLoading',false);show('productNotFound',!p||p.status!=='active');show('productContent',!!p&&p.status==='active');if(!p||p.status!=='active')return;
    txt('productName',p.name);txt('productSubtitle',p.subcategory);txt('productCode',p.code);txt('productCategoryLabel',p.category);txt('productPrice',displayPrice(price(p)));txt('productOriginalPrice',displayPrice(p.price));show('productOriginalPrice',!!p.salePrice);txt('productShortDescription',p.description);if($('mainProductImage')){$('mainProductImage').src=asset(p.image);$('mainProductImage').alt=p.name;}visualProduct(p); for (const id of ["productDescriptionImage","stickyProductImage","zoomProductImage","cartSuccessProductImage"]) { if ($(id)) { $(id).src=asset(p.image); $(id).alt=p.name; } }
    const form=$('productVariantForm');if(!form)return;let select=$('demoVariantSelect');if(!select){const label=element('label','Select product variant','form-group');select=element('select');select.id='demoVariantSelect';label.append(select);form.prepend(label);select.addEventListener('change',()=>{selectedSku=select.value;updateProductStock();});}select.replaceChildren();option(select,'','Choose a variant');p.variants.filter(v=>v.status==='active').forEach(v=>option(select,v.sku,[v.size,v.colour,v.sku,available(v)+' available'].filter(Boolean).join(' · ')));const active=p.variants.filter(v=>v.status==='active');
    if(!active.some(v=>v.sku===selectedSku))selectedSku=active.length===1?active[0].sku:'';
    select.value=selectedSku; for(const o of select.options){const v=active.find(v=>v.sku===o.value);if(v)o.disabled=available(v)===0;}
    val('selectedProductId',p.id);enable('productWishlistButton');enable('zoomImageButton');
    $('productWishlistButton')?.setAttribute('data-product-id',p.id);
    txt('stickyProductName',p.name);txt('stickyProductPrice',displayPrice(price(p)));show('stickyPurchaseBar');
    show('productNewBadge',p.isNew);show('productSaleBadge',!!p.salePrice);
    updateProductStock();}
  function updateProductStock(){
    const f=variant(selectedSku), qty=$('productQuantity');
    const remaining=f?Math.max(0,Math.min(5,available(f.v))-(db.cart.find(i=>i.sku===selectedSku)?.qty||0)):0;
    const ok=!!f&&f.p.status==='active'&&f.v.status==='active'&&remaining>0;
    val('selectedVariantSku',selectedSku);txt('variantSkuDisplay',selectedSku||'—');show('selectedVariantInformation',!!f);
    show('selectVariantStockMessage',!f);show('inStockMessage',!!f&&available(f.v)>5);show('lowStockMessage',!!f&&available(f.v)>0&&available(f.v)<=5);show('outOfStockMessage',!!f&&available(f.v)===0);show('unknownStockMessage',false);txt('remainingStock',f?available(f.v):0);
    if(qty){qty.max=Math.max(1,remaining);qty.value=Math.max(1,Math.min(Math.floor(+qty.value||1),+qty.max));}
    ['productQuantity','addToCartButton','buyNowButton','stickyAddToCart'].forEach(id=>enable(id,ok));
    enable('decreaseQuantity',ok&&+qty?.value>1);enable('increaseQuantity',ok&&+qty?.value<remaining);
    txt('productLineTotal',f?money(round(converted(price(f.p))*(+qty?.value||1))):'—');
    txt('stickyVariantLabel',f?[f.v.colour,f.v.size].filter(Boolean).join(' · '):'Select your options');
    show('quantityError',!!f&&available(f.v)>0&&!remaining);if(f&&available(f.v)>0&&!remaining)txt('quantityError','Your bag already contains the maximum available quantity of this variant.');
  }
  async function purchaseProduct(now=false){
    const f=variant(selectedSku),qty=Number($('productQuantity')?.value||1);
    if(!f||!await addCart(selectedSku,qty))return;
    updateProductStock();
    if(now){go('cart');return;}
    txt('cartSuccessProductName',f.p.name);txt('cartSuccessVariant',[f.v.colour,f.v.size,f.v.sku].filter(Boolean).join(' · '));txt('cartSuccessQuantity',qty);txt('cartSuccessPrice',money(round(converted(price(f.p))*qty)));
    if($('cartSuccessProductImage'))$('cartSuccessProductImage').src=asset(f.p.image);
    dialog('cartSuccessDialog');
  }
  
  let imageZoom = 1;
  function applyImageZoom() {
    const img = $('zoomProductImage'), stage = $('zoomImageContainer');
    if (!img || !stage || !img.naturalWidth) return;
    const fit = Math.min(Math.max(1, stage.clientWidth - 24), Math.max(1, window.innerHeight * .60) * img.naturalWidth / img.naturalHeight);
    img.style.width = Math.round(fit * imageZoom) + 'px';
    img.style.marginInline = imageZoom === 1 ? 'auto' : '0';
    txt('zoomPercentage', Math.round(imageZoom * 100) + '%');
  }
  function initHighResolutionZoom() {
    const img = $('zoomProductImage');
    if (!img) return;
    img.addEventListener('load', applyImageZoom);
    on('zoomIn','click',()=>{imageZoom=Math.min(5,imageZoom+.5);applyImageZoom();});
    on('zoomOut','click',()=>{imageZoom=Math.max(1,imageZoom-.5);applyImageZoom();});
    on('resetZoom','click',()=>{imageZoom=1;applyImageZoom();$('zoomImageContainer')?.scrollTo(0,0);});
    on('closeZoomDialog','click',()=>close('productZoomDialog'));
    window.addEventListener('resize',()=>{if($('productZoomDialog')?.open)applyImageZoom();});
  }
  function openHighResolutionGallery() {
    const p=product(params.get('id')||'VL-001');
    const img=$('zoomProductImage');
    if(!p||!img)return;
    imageZoom=1; txt('zoomPercentage','100%');
    const normal=asset(p.image), hi=highResolutionAsset(p.image);
    img.alt=p.name+' — enlarged product photograph';
    img.onerror=()=>{img.onerror=null;img.src=normal;txt('veloraResolutionNote','Standard product image (high-resolution file unavailable).');};
    img.src=hi;
    txt('veloraResolutionNote',hi===normal?'Standard product image':'8K-size upscaled image · use + or − to inspect');
    dialog('productZoomDialog');
    applyImageZoom();
  }
  function initProduct(){on('productVariantForm','submit',e=>{e.preventDefault();purchaseProduct();});on('addToCartButton','click',e=>{e.preventDefault();purchaseProduct();});on('stickyAddToCart','click',()=>purchaseProduct());on('buyNowButton','click',e=>{e.preventDefault();purchaseProduct(true);});on('continueShopping','click',()=>close('cartSuccessDialog'));on('openSizeGuide','click',()=>dialog('shoeSizeGuideDialog'));on('openBeltSizeGuide','click',()=>dialog('beltSizeGuideDialog'));on('productWishlistButton','click',()=>toggleWishlist(params.get('id')||'VL-001'));on('productQuantity','change',updateProductStock);for(const [id,delta] of [['increaseQuantity',1],['decreaseQuantity',-1]])on(id,'click',()=>{const e=$('productQuantity');if(e)e.value=Math.max(1,Math.min(+e.max||5,(+e.value||1)+delta));updateProductStock();});on('zoomImageButton','click',openHighResolutionGallery); initHighResolutionZoom();all('[data-tab]').forEach(b=>b.addEventListener('click',()=>{all('[data-tab]').forEach(x=>{const panel=$(x.dataset.tab);if(panel)show(panel,x===b);x.classList.toggle('active',x===b);});}));}
  function legacyRenderWishlist(){if(page!=='wishlist.html')return;const list=db.wishlist.map(product).filter(Boolean);show('wishlistLoading',false);show('guestWishlist',false);show('wishlistContent',list.length>0);show('emptyWishlist',list.length===0);txt('wishlistTotalItems',list.length);txt('wishlistAvailableItems',list.filter(p=>stock(p)>0).length);txt('wishlistSaleItems',list.filter(p=>p.salePrice).length);txt('wishlistTotalValue',displayPrice(list.reduce((s,p)=>s+price(p),0)));txt('wishlistResultCount',list.length+' saved products');const grid=$('wishlistProductGrid')||$('wishlistGrid');if(grid)grid.replaceChildren(...list.map(p=>{const el=card(p);el.append(button('Choose options / Add to bag',()=>go('product','?id='+encodeURIComponent(p.id)),'btn btn-dark'),button('Remove',()=>toggleWishlist(p.id)));return el;}));syncHearts();}
  function initWishlist(){on('clearWishlistButton','click',()=>{if(confirm('Clear your wishlist?'))clearSavedItems('wishlist',[...db.wishlist]);});}
  function reconcileCart(){const notes=[];if(connected||authError){for(const i of db.cart){if(i.serverAvailable<i.qty)notes.push('Stock changed: reduce quantity or remove item.');if(i.price!==i.serverPrice)notes.push('Price changed: current price is displayed.');}return notes;}db.cart=db.cart.filter(i=>{const f=variant(i.sku);if(!f||f.p.status!=='active'||f.v.status!=='active'||!available(f.v)){notes.push('An unavailable item was removed.');return false;}const limit=Math.min(5,available(f.v));if(i.qty>limit){i.qty=limit;notes.push('A quantity was adjusted to available stock.');}if(i.price!==price(f.p)){i.price=price(f.p);notes.push('A product price changed.');}return true;});if(notes.length){save();toast(notes.join(' '));}return notes;}
  function totals(c=db.currency,method='card'){const items=db.cart.map(i=>({...i,...variant(i.sku)})).filter(i=>i.p&&i.v);let subtotal=0,original=0,full=0;for(const i of items){subtotal=round(subtotal+round(converted(price(i.p),c)*i.qty));original=round(original+round(converted(i.p.price,c)*i.qty));if(!i.p.salePrice)full=round(full+round(converted(i.p.price,c)*i.qty));}const handbags=items.filter(i=>i.p.category==='handbags'&&!i.p.salePrice);const bundle=items.some(i=>i.p.category==='shoes'&&!i.p.salePrice)&&handbags.length?round(Math.min(...handbags.map(i=>converted(i.p.price,c)))*.1):0;
    const spent=db.orders.filter(o=>o.status==='delivered'&&!o.returned&&Date.now()-Date.parse(o.at)<365*86400000).reduce((s,o)=>s+(o.currency==='GBP'?o.total*rate:o.total),0);const tier=spent>=150000?'Gold':spent>=50000?'Silver':'Bronze';const loyalty=round((full-bundle)*(tier==='Gold'?.1:tier==='Silver'?.05:0));const promo=db.promos.find(p=>p.enabled&&p.code===db.promo&&subtotal>=converted(p.minimumSpend||0,c)&&(!p.startDate||Date.parse(p.startDate)<=Date.now())&&(!p.endDate||Date.parse(p.endDate)>=Date.now())&&(!p.region||p.region==='all'||p.region===(c==='GBP'?'GB':'PK'))&&db.orders.filter(o=>o.promo===p.code&&o.status!=='cancelled').length<Math.min(p.usageLimit||Infinity,p.perUserLimit||Infinity));
    const remaining=Math.max(0,full-bundle-loyalty);const promoValue=promo?(promo.type==='fixed'?converted(promo.value,c):round(remaining*promo.value/100)):0;const discount=round(Math.max(0,Math.min(remaining,promoValue,round(full*.3)-bundle-loyalty)));const goods=round(subtotal-bundle-loyalty-discount);const delivery=goods===0?0:c==='GBP'?(goods<50?4.99:goods<100?2.99:0):(goods<5000?250:goods<10000?150:0);const cod=method==='cod'&&c==='PKR'?100:0;const total=round(goods+delivery+cod);const taxRate=c==='GBP'?20:18;return {original,subtotal,sale:round(original-subtotal),bundle,loyalty,promo:discount,goods,delivery,cod,total,tax:round(total*taxRate/(100+taxRate)),taxRate,tier,valid:items.length>0&&goods>=(c==='GBP'?10:1500)&&goods<=(c==='GBP'?2000:500000)&&!(method==='cod'&&(c!=='PKR'||total>50000))&&!(method==='bank-transfer'&&c!=='PKR')};}
  function fillTotals(prefix,t,c=db.currency){const map=prefix==='cart'?{OriginalGoodsTotal:'original',SaleSavings:'sale',Subtotal:'subtotal',BundleDiscount:'bundle',LoyaltyDiscount:'loyalty',PromoDiscount:'promo',DiscountedGoodsTotal:'goods',DeliveryCharge:'delivery',IncludedTax:'tax',GrandTotal:'total'}:{SaleSavings:'sale',Subtotal:'subtotal',BundleDiscount:'bundle',LoyaltyDiscount:'loyalty',PromoDiscount:'promo',DeliveryCharge:'delivery',CodFee:'cod',IncludedTax:'tax',GrandTotal:'total'};Object.entries(map).forEach(([suffix,k])=>txt(prefix+suffix,money(t[k],c)));txt(prefix+'TaxRate',t.taxRate+'%');txt(prefix+'CurrencyLabel',c);txt(prefix+'LoyaltyTier',t.tier);txt(prefix+'LoyaltyPercentage',t.tier==='Gold'?'10%':t.tier==='Silver'?'5%':'0%');txt(prefix+'TotalSavings',money(t.sale+t.bundle+t.loyalty+t.promo,c));if(prefix==='checkout'){txt('originalGoodsTotal',money(t.original,c));txt('discountedGoodsTotal',money(t.goods,c));}}
  function renderCart(){if(page!=='cart.html')return;reconcileCart();const has=db.cart.length>0;show('cartLoading',false);show('cartContent',has);show('emptyCart',!has);show('cartEmpty',!has);show('cartGuestNotice',!db.customer);show('cartCustomerNotice',db.customer);txt('cartCustomerName',sessionCustomer?.fullName||'Guest');txt('cartProductCount',db.cart.reduce((s,i)=>s+i.qty,0)+' items');const list=$('cartProductList');if(list){list.replaceChildren();for(const i of db.cart){const {p,v}=variant(i.sku);const el=clone('cartItemTemplate')||element('article',undefined,'cart-item');if(el.children.length){all('button,input',el).forEach(x=>x.disabled=false);image(el,'.cart-item-image',p);fill(el,'.cart-item-name',p.name);fill(el,'.cart-item-sku',v.sku);fill(el,'.cart-item-colour',v.colour);fill(el,'.cart-item-size',v.size||'—');fill(el,'.cart-item-current-price',displayPrice(price(p)));fill(el,'.cart-item-line-total',displayPrice(price(p)*i.qty));const a=q('.cart-item-image-link',el);if(a)a.href=url('product','?id='+p.id);const input=q('.cart-quantity-input',el);if(input){input.value=i.qty;input.max=Math.min(5,available(v));const plus=q('.cart-increase-quantity',el);if(plus)plus.disabled=i.qty>=+input.max;input.addEventListener('change',()=>changeQty(i.sku,+input.value));}q('.cart-decrease-quantity',el)?.addEventListener('click',()=>changeQty(i.sku,i.qty-1));q('.cart-increase-quantity',el)?.addEventListener('click',()=>changeQty(i.sku,i.qty+1));q('.remove-cart-item',el)?.addEventListener('click',()=>changeQty(i.sku,0));q('.cart-move-to-wishlist',el)?.addEventListener('click',()=>moveSavedItem(i.sku,p.id));q('.cart-edit-variant',el)?.addEventListener('click',()=>editBagVariant(i,p));}else{el.append(element('h3',p.name),element('p',v.sku+' × '+i.qty+' · '+displayPrice(price(p)*i.qty)),button('−',()=>changeQty(i.sku,i.qty-1)),button('+',()=>changeQty(i.sku,i.qty+1)),button('Remove',()=>changeQty(i.sku,0)));}list.append(el);}}
    const t=totals();fillTotals('cart',t);if(sessionCustomer){const notes=reconcileCart();if(notes.length)shoppingStatus([...new Set(notes)].join(' ')+'');}enable('updateCartButton',has);enable('calculateDeliveryButton');enable('applyCartPromo',has);enable('proceedCheckoutButton',t.valid);enable('mobileProceedCheckout',t.valid);show('cartMinimumOrderNotice',has&&t.goods<(db.currency==='GBP'?10:1500));show('cartMaximumOrderNotice',t.goods>(db.currency==='GBP'?2000:500000));}
  async function changeQty(sku,qty){if(authError){toast('Account service unavailable. Reload.');return;}if(connected)return shoppingActions([{action:qty===0?'cart_remove':'cart_set',sku,quantity:qty}]);const i=db.cart.find(i=>i.sku===sku),f=variant(sku);if(!i||!f)return;if(qty===0)db.cart=db.cart.filter(x=>x.sku!==sku);else if(Number.isInteger(qty)&&qty>0&&qty<=Math.min(5,available(f.v)))i.qty=qty;else toast('Quantity exceeds available stock or the five-unit limit.');save();renderCart();}
  function promoForm(prefix){const apply=$('apply'+prefix[0].toUpperCase()+prefix.slice(1)+'Promo');if(apply?.type==='button')apply.addEventListener('click',()=>$(`${prefix}PromoForm`)?.requestSubmit());on(prefix+'PromoForm','submit',e=>{e.preventDefault();const code=($(`${prefix}PromoCode`)?.value||'').trim().toUpperCase();const p=db.promos.find(p=>p.code===code&&p.enabled);if(!p){txt(prefix+'PromoMessage','Invalid or disabled promotion.');return;}db.promo=code;const t=totals();if(!t.promo){db.promo='';txt(prefix+'PromoMessage','Code not eligible for this order, or discount cap reached.');}else txt(prefix+'PromoMessage','Promotion applied.');save();renderPage();});on('remove'+prefix[0].toUpperCase()+prefix.slice(1)+'Promo','click',()=>{db.promo='';save();renderPage();});}
  function editBagVariant(item,p){if(connected){toast('To change a saved variant, add the new option on the product page and remove the old one.');go('product','?id='+encodeURIComponent(p.id));return;}
    const d=element('dialog');d.className='admin-dialog';const body=element('div',undefined,'dialog-content');body.append(element('h2','Change variant'),element('p',p.name));const select=element('select');p.variants.filter(v=>v.status==='active').forEach(v=>option(select,v.sku,[v.colour,v.size,v.sku].filter(Boolean).join(' · ')));select.value=item.sku;body.append(select,button('Save variant',()=>{const f=variant(select.value),other=db.cart.find(x=>x!==item&&x.sku===select.value);if(!f||item.qty+(other?.qty||0)>Math.min(5,available(f.v))){toast('Not enough stock for this variant.');return;}if(other){other.qty+=item.qty;db.cart=db.cart.filter(x=>x!==item);}else item.sku=select.value;save();d.close();renderCart();},'btn btn-dark'),button('Cancel',()=>d.close()));d.append(body);document.body.append(d);d.addEventListener('close',()=>d.remove());d.showModal();
  }
  function initCart(){promoForm('cart');on('deliveryEstimateForm','submit',e=>{e.preventDefault();const c=$('cartDeliveryCountry')?.value;db.currency=['GB','UK','GBP'].includes(c)?'GBP':'PKR';save();currency();renderCart();toast('Demo delivery estimate updated.');});on('clearCartButton','click',()=>{if(confirm('Clear your shopping bag?'))clearSavedItems('cart',db.cart.map(i=>i.sku));});['updateCartButton','refreshCart','retryCart'].forEach(id=>on(id,'click',()=>location.reload()));['proceedCheckoutButton','mobileProceedCheckout'].forEach(id=>on(id,'click',e=>{e.preventDefault();if(totals().valid)go('checkout');else toast('Check the order limits first.');}));}
  function returnPage() {
    const target=(params.get('return')||'profile.html').replace(/\.html$/i,'');
    return [...shopping,...accounts,...admins].includes(target)&&!['login','register'].includes(target)?target:'profile';
  }
  function bind(id,fn){const b=$(id);if(!b)return;b.disabled=false;on(id,'click',e=>{e.preventDefault();fn(e);});}
  function submit(id,fn){on(id,'submit',e=>{e.preventDefault();fn(e);});}
  function exportCSV(name, rows){const safe=v=>'"'+String(v??'').replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"';const file=new Blob([rows.map(r=>r.map(safe).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});const u=URL.createObjectURL(file),a=element('a');a.href=u;a.download=name+'.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);}
  function exportTable(id,name){const t=$(id)?.closest('table');if(t)exportCSV(name,all('tr',t).map(r=>all('th,td',r).map(c=>c.textContent.trim())));}
  async function copyText(text){try{await navigator.clipboard.writeText(text);toast('Copied.');}catch{prompt('Copy this text:',text);}}
  let wishCategory='all', wishSelected=new Set(), wishPage=1;
  function wishRender(){if(page!=='wishlist.html')return;if(!connected){show('wishlistLoading',false);show('wishlistContent',false);show('emptyWishlist',false);show('guestWishlist',!authError);show('wishlistError',!!authError);return;}const full=db.wishlist.map(product).filter(Boolean), term=($('wishlistSearchInput')?.value||'').toLowerCase(), sort=$('wishlistSort')?.value||'';let list=full.filter(p=>(wishCategory==='all'||wishCategory==='sale'&&p.salePrice||p.category===wishCategory)&&(!term||p.name.toLowerCase().includes(term))&&(!$('wishlistInStockOnly')?.checked||stock(p)>0)&&(!$('wishlistSaleOnly')?.checked||p.salePrice));if(sort.includes('price-low'))list.sort((a,b)=>price(a)-price(b));else if(sort.includes('price-high'))list.sort((a,b)=>price(b)-price(a));else if(sort.includes('name'))list.sort((a,b)=>a.name.localeCompare(b.name));const pages=Math.max(1,Math.ceil(list.length/12));wishPage=Math.min(wishPage,pages);show('wishlistLoading',false);show('guestWishlist',false);show('wishlistContent',full.length>0);show('emptyWishlist',!full.length);txt('wishlistTotalItems',full.length);txt('wishlistAvailableItems',full.filter(p=>stock(p)>0).length);txt('wishlistSaleItems',full.filter(p=>p.salePrice).length);txt('wishlistTotalValue',displayPrice(full.reduce((s,p)=>s+price(p),0)));txt('wishlistResultCount',list.length+' saved products');const grid=$('wishlistProductGrid');if(grid){grid.replaceChildren(...list.slice((wishPage-1)*12,wishPage*12).map(p=>{const el=card(p);const input=element('input');input.type='checkbox';input.checked=wishSelected.has(p.id);input.setAttribute('aria-label','Select '+p.name);input.onchange=()=>{input.checked?wishSelected.add(p.id):wishSelected.delete(p.id);show('wishlistBulkActions',wishSelected.size>0);};const label=element('label',' Select item');label.prepend(input);el.append(label,button('Select Options / Buy',()=>go('product','?id='+p.id),'btn btn-dark'),button('Remove',()=>{wishSelected.delete(p.id);toggleWishlist(p.id);}));return el;}));if(!list.length)grid.append(element('p','No saved products match these filters.'));}show('wishlistPagination',pages>1);enable('previousWishlistPage',wishPage>1);enable('nextWishlistPage',wishPage<pages);show('wishlistBulkActions',wishSelected.size>0);syncHearts();}
  function extraWishlist(){if(page!=='wishlist.html')return;all('[data-wishlist-category]').forEach(b=>{b.disabled=false;b.onclick=()=>{wishCategory=b.dataset.wishlistCategory;wishPage=1;all('[data-wishlist-category]').forEach(x=>x.classList.toggle('active',x===b));wishRender();};});submit('wishlistSearchForm',()=>{wishPage=1;wishRender();});['wishlistSort','wishlistInStockOnly','wishlistSaleOnly'].forEach(id=>on(id,'change',()=>{wishPage=1;wishRender();}));const reset=()=>{wishCategory='all';wishPage=1;val('wishlistSearchInput','');['wishlistInStockOnly','wishlistSaleOnly'].forEach(id=>{if($(id))$(id).checked=false;});all('[data-wishlist-category]').forEach(x=>x.classList.toggle('active',x.dataset.wishlistCategory==='all'));wishRender();};['clearWishlistSearch','clearWishlistFilters','resetWishlistFilters'].forEach(id=>bind(id,reset));['retryWishlist','refreshWishlist'].forEach(id=>bind(id,()=>location.reload()));bind('gridView',()=>$('wishlistProductGrid')?.classList.remove('list-view'));bind('listView',()=>$('wishlistProductGrid')?.classList.add('list-view'));on('selectAllWishlist','change',e=>{wishSelected=new Set(e.target.checked?db.wishlist:[]);wishRender();});bind('deselectWishlistItems',()=>{wishSelected.clear();wishRender();});bind('removeSelectedWishlist',()=>{if(!wishSelected.size||!confirm('Remove selected saved products?'))return;const ids=[...wishSelected];wishSelected.clear();clearSavedItems('wishlist',ids);});bind('previousWishlistPage',()=>{wishPage=Math.max(1,wishPage-1);wishRender();});bind('nextWishlistPage',()=>{wishPage++;wishRender();});}
  function extraPublic(){
    if(page==='product.html'){const p=product(params.get('id')||'VL-001');if(p){bind('shareProductButton',()=>{val('productShareLink',location.href);dialog('productShareDialog');});bind('copyProductLink',()=>copyText(location.href));for(const id of ['shareWhatsApp','shareFacebook','shareEmail'])bind(id,()=>copyText(location.href)); 
      for(const id of ['shareWhatsApp','shareFacebook','shareEmail'])if($(id))$(id).textContent='Copy product link';
      bind('retryProduct',renderProduct); const spec=$('productSpecifications');if(spec){const body=q('tbody',spec)||spec;body.replaceChildren();for(const [label,value] of [['Product',p.name],['Code',p.code],['Category',p.subcategory],['Colour',p.colour],['Material',p.material||'See product description']]){const r=element('tr');r.append(element('th',label),element('td',value));body.append(r);}}
      const recommendation=$('recommendedProductGrid'), related=$('relatedProductGrid');if(recommendation){recommendation.replaceChildren(...db.products.filter(x=>x.id!==p.id&&x.category!==p.category&&x.status==='active'&&stock(x)>0&&Math.abs(price(x)-price(p))<=price(p)*.3).slice(0,4).map(card));show('recommendedProductsSection',recommendation.children.length>0);}if(related){related.replaceChildren(...db.products.filter(x=>x.id!==p.id&&x.category===p.category&&x.status==='active').slice(0,4).map(card));show('relatedProductsSection',related.children.length>0);}
    }}
    if(page==='about.html'){let category='all';const filter=()=>{let n=0;const search=($('faqSearchInput')?.value||'').toLowerCase();all('#aboutFaqList details,.faq-item[data-category]').forEach(e=>{const yes=(category==='all'||e.dataset.category===category)&&e.textContent.toLowerCase().includes(search);e.hidden=!yes;if(yes)n++;});txt('faqResultCount',n+' results');show('emptyFaqResults',!n);};on('faqSearchInput','input',filter);all('[data-faq-category]').forEach(b=>b.addEventListener('click',()=>{category=b.dataset.faqCategory;all('[data-faq-category]').forEach(x=>x.classList.toggle('active',x===b));filter();}));bind('clearFaqSearch',()=>{val('faqSearchInput','');filter();});bind('resetFaqFilters',()=>{category='all';val('faqSearchInput','');filter();});all('[data-region],[data-region-currency]').filter(b=>b.tagName==='BUTTON').forEach(b=>b.onclick=()=>{db.currency=(b.dataset.region||b.dataset.regionCurrency)==='GBP'?'GBP':'PKR';save();currency();});on('contactMessage','input',e=>txt('contactMessageCount',e.target.value.length));}
    if($('shopProductGrid')){bind('retryCatalogue',renderCatalogue);const selected=params.get('category');all('[data-accessory-category],[data-footwear-category],[data-handbag-category]').forEach(a=>{if(a.tagName==='A'){a.onclick=e=>{e.preventDefault();const sub=a.dataset.accessoryCategory||a.dataset.footwearCategory||a.dataset.handbagCategory;go(page.replace('.html',''),(sub==='all'?'':'?category='+encodeURIComponent(sub))+'#shopCollection');};}a.classList.toggle('active', (a.dataset.accessoryCategory||a.dataset.footwearCategory||a.dataset.handbagCategory)===(selected||'all'));});}
    if(page==='cart.html'){bind('refreshCachedCart',renderCart);bind('dismissCartMergeNotice',()=>show('cartMergeNotice',false));bind('acceptCartPriceChanges',()=>{show('cartPriceChangeNotice',false);renderCart();});bind('acceptCartStockChanges',()=>{show('cartStockNotice',false);renderCart();});bind('retryCartExchangeRate',()=>{toast('Fixed illustrative rate: Rs 375/£.');renderCart();});}

  }
  function showReviews(p){const sec=$('customerReviews');if(!sec)return;show(sec);let area=$('localReviewList');if(!area){area=element('div');area.id='localReviewList';sec.append(area);}area.replaceChildren(...(db.reviews||[]).filter(r=>r.productId===p.id).map(r=>{const c=element('article',undefined,'customer-review');c.append(element('strong',(r.title||'Review')+' · '+(r.rating||0)+'/5'),element('p',r.comment));return c;}));}
let db={cart:[],orders:[],wishlist:[],products:[],promos:[{code:'VELORA10',enabled:true,type:'percentage',value:10,perUserLimit:1}],theme:'light',currency:'PKR',promo:''}
let connected=false,authError='',sessionCustomer=null,busy=false,storeData
try{const prefs=JSON.parse(localStorage.getItem(key)||'{}');db.currency=prefs.currency==='GBP'?'GBP':'PKR';db.theme=prefs.theme==='dark'?'dark':'light';db.promo=prefs.promo==='VELORA10'?prefs.promo:''}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify({currency:db.currency,theme:db.theme,promo:db.promo}))}catch{}counts()}
async function request(data){
 const state=await window.veloraData(data?{...data,revision:storeData.revision}:null)
 storeData=state;connected=true
 sessionCustomer=state.profile.id==='guest'?null:state.profile
 Object.assign(db,{products:state.products,cart:state.profile.cart,wishlist:state.profile.wishlist,customer:!!sessionCustomer,orders:state.orders,reviews:state.reviews})
 db.cart.forEach(i=>{const {p,v}=variant(i.sku);i.serverAvailable=available(v);i.serverPrice=price(p)})
 counts();syncHearts()
}
async function update(data,next){
 if(busy)return false
 busy=true
 try{await request(data);if(next)next();else renderPage();return true}
 catch(err){toast(err.message,'Could not save');txt('v-error',err.message);return false}
 finally{busy=false}
}
async function shoppingActions(items){
 const ok=await update({action:'shopping',items},()=>{renderCart();wishRender();updateProductStock()})
 if(ok)toast('Saved to your bag and wishlist.');return ok
}
const main=$('main-content')
const route=page.replace(/\.html$/,'')
const workspace=admins.includes(route)||accounts.includes(route)||route==='checkout'
const cash=n=>money(n,'PKR')
const box=(...children)=>{const x=element('section',undefined,'vbox');x.append(...children);return x}
const line=(title,value)=>{const x=element('div',undefined,'vline');x.append(element('span',title),element('strong',value));return x}
const field=(label,name,value='',type='text',required=true)=>{
 const l=element('label',label),x=element('input');x.type=type;x.name=name;x.value=value;x.required=required;x.maxLength=type==='email'?254:100
 if(type==='number')x.min='0'
 l.append(x);return l
}
function form(children,label,fn){
 const f=element('form',undefined,'vform'),b=element('button',label,'btn btn-dark')
 b.type='submit';f.append(...children,b)
 f.onsubmit=async e=>{e.preventDefault();b.disabled=true;try{await fn(Object.fromEntries(new FormData(f)))}finally{b.disabled=false}}
 return f
}
async function signOut(event){
 const b=event.currentTarget
 b.disabled=true;b.textContent='Signing out…'
 let suffix='?signedout=1'
 try{await window.veloraSignOut()}catch{suffix='?signedout=offline'}
 location.replace(url('login',suffix))
}
function account(goAfter){
 const u=storeData.profile
 if(sessionCustomer){
  const email=field('Email address','email',u.email,'email')
  email.lastChild.readOnly=true
  const f=form([field('Full name','fullName',u.fullName),email,field('Phone','phone',u.phone,'tel',false)],'Save profile',d=>update({...d,action:'update'},()=>go('profile')))
  main.append(box(element('h2','Customer details'),f,link('My Orders','orders'),button('Sign Out',signOut)))
  return
 }
 const signup=route==='register',dest=goAfter||'profile',suffix='?return='+encodeURIComponent(dest+'.html')
 const email=field('Email address','email','','email'),pw=field('Password','password','','password')
 email.lastChild.autocomplete='username';pw.lastChild.autocomplete=signup?'new-password':'current-password'
 const fields=[email,pw],label=signup?'Create Account':'Sign In'
 if(signup){
  const name=field('Full name','fullName'),phone=field('Phone (optional)','phone','','tel',false)
  name.lastChild.autocomplete='name';phone.lastChild.autocomplete='tel';phone.lastChild.maxLength=24
  const confirm=field('Confirm password','confirmPassword','','password')
  confirm.lastChild.autocomplete='new-password'
  fields.unshift(name);fields.splice(2,0,phone)
  fields.push(element('small','Use at least 8 characters, including an uppercase letter, a lowercase letter and a number.'),confirm)
 }
 const toggle=field('Show password','show','','checkbox',false)
 toggle.style.cssText='display:flex;align-items:center;gap:9px;cursor:pointer'
 toggle.prepend(toggle.lastChild)
 toggle.firstChild.style.cssText='width:17px;height:17px;min-height:0'
 toggle.firstChild.onchange=()=>all('input[name=password],input[name=confirmPassword]',f).forEach(x=>x.type=toggle.firstChild.checked?'text':'password')
 const status=element('p')
 status.setAttribute('role','alert');status.style.cssText='color:var(--danger);margin:0'
 status.hidden=true
 const error=message=>{status.textContent=message;status.hidden=false}
 const f=form([...fields,toggle,status],label,async d=>{
  status.hidden=true
  if(signup){
   if(d.password!==d.confirmPassword)return error('Passwords do not match.')
   if(d.password.length<8||!/[A-Z]/.test(d.password)||!/[a-z]/.test(d.password)||!/[0-9]/.test(d.password))return error('Please follow the password requirements above.')
  }
  const submit=f.querySelector('button[type=submit]')
  submit.textContent=signup?'Creating account…':'Signing in…'
  try{
   await window.veloraSignIn(signup?'signup':'login',d)
   location.replace(url(dest))
  }catch(e){error(e instanceof TypeError||e.name==='AbortError'?'Cannot reach the store. Check your connection and try again.':e.message)}
  finally{submit.textContent=label}
 })
 f.id=signup?'registerForm':'loginForm';f.method='post'
 const note=element('p',signup?'Use sample details and a unique demo password. If you had a passwordless profile, use the same email on the original browser.':'Sign in to see your orders, saved items and shopping bag.')
 const alternate=element('div',signup?'Already have an account? ':'New to VELORA? ')
 const altLink=link(signup?'Sign In':'Create Account',signup?'login':'register',suffix,'')
 altLink.style.cssText='font-weight:700;text-decoration:underline;text-underline-offset:4px'
 alternate.append(altLink)
 const panel=box(element('h2',signup?'Create your account':'Welcome back'),note,f,alternate)
 const banner=element('img');banner.src=asset(signup?'register-hero.webp':'login-hero.webp');banner.alt=''
 const layout=element('div',undefined,'account-layout')
 layout.append(banner,panel)
 if(params.has('signedout'))note.textContent=params.get('signedout')==='offline'?'Signed out on this device. The server could not confirm sign-out.':'You have signed out.'
 if(params.has('expired'))note.textContent='Your session has expired. Please sign in again.'
 if(window.localStore)note.textContent='You are offline. Reconnect and reload before signing in.'
 main.append(layout)
}
function checkout(){
 if(!db.cart.length){main.append(box(element('h2','Your bag is empty'),link('Browse products','shop')));return}
 if(!sessionCustomer){account('checkout');return}
 const t=totals('PKR','cod'),u=sessionCustomer,a=u.shipping||u
 const summary=box(element('h2','Order summary'),...db.cart.map(i=>line(variant(i.sku).p.name+' × '+i.qty,cash(price(variant(i.sku).p)*i.qty))),line('Discounts',cash(t.bundle+t.loyalty+t.promo)),line('Delivery',cash(t.delivery)),line('Cash on delivery fee',cash(t.cod)),line('Total',cash(t.total)),link('Edit bag','cart'))
 const group=element('div',undefined,'vcolumns')
 const shipping=box(element('h2','Delivery details'),element('p','Pakistan · Cash on delivery · Test orders only. Use sample details.'))
 if(t.valid)shipping.append(form([field('Full name','fullName',a.fullName),field('Phone','phone',a.phone,'tel'),field('Street address','street',a.street),field('City','city',a.city)],'Place test order · '+cash(t.total),d=>update({...d,action:'checkout',promo:db.promo,total:t.total},()=>{db.promo='';save();go('orders','?placed='+storeData.orders[0].id)})))
 else shipping.append(element('p','The minimum merchandise value is Rs 1,500. The maximum COD total is Rs 50,000.'))
 group.append(summary,shipping);main.append(group)
}
function orderList(staff){
 const list=staff?storeData.allOrders:db.orders
 if(!list.length)main.append(box(element('h2','No orders yet'),link('Shop the collection','shop')))
 for(const o of list){
  const a=o.shipping
  const c=box(element('h2',o.id),line(date(o.at),o.status.toUpperCase()),element('p',a.fullName+' · '+a.phone+' · '+a.street+', '+a.city),...o.items.map(i=>line(i.name+' · '+i.sku+' × '+i.qty,cash(i.qty*i.price))),line(o.payment,cash(o.total)),element('p',o.history.map(h=>h.status+' ('+date(h.at)+')').join(' · ')))
  const steps=staff?{pending:['confirmed','cancelled'],confirmed:['shipped','cancelled'],shipped:['delivered'],'return requested':['returned','delivered']}:{pending:['cancelled'],delivered:['return requested']}
  for(const status of steps[o.status]||[])c.append(button(({cancelled:'Cancel order',confirmed:'Confirm order',shipped:'Mark shipped',delivered:o.status==='return requested'?'Decline return':'Mark delivered',returned:'Accept return','return requested':'Request return'})[status],()=>{if(confirm('Change order status to '+status+'?'))update({action:'status',id:o.id,status})}))
  main.append(c)
 }
}
function productForm(p){
 const fields=[field('Product name','name',p?.name),field('Regular price (Rs)','price',p?.price,'number'),field('Sale price (0 for none)','sale',p?.salePrice||0,'number')]
 if(!p){
  const cat=element('select');cat.name='category';for(const c of ['shoes','handbags','accessories'])option(cat,c,c)
  fields.push(cat,field('Subcategory','subcategory'),field('Colour','colour'))
 }
 const active=field('Visible in shop','active','','checkbox',false);active.lastChild.checked=p?.status==='active'
 return form([...fields,active],p?'Save product':'Create product',d=>update({...d,action:'product',active:'active' in d,price:+d.price,sale:+d.sale,id:p?.id}))
}
function manage(stockMode){
 if(!stockMode)main.append(box(element('h2','New product'),element('p','Add stock in Inventory, then make your product visible.'),productForm()))
 const search=field('Search catalogue','query',params.get('q')||'','search',false)
 main.append(search)
 const rows=[]
 for(const p of db.products){
  const item=element('details',undefined,'vbox')
  item.append(element('summary',p.id+' · '+p.name+'  /  '+(stockMode?stock(p)+' available':cash(price(p))+' · '+p.status)))
  if(stockMode){
   for(const v of p.variants){
    const delta=field('Units (+ or −)','delta','','number');delta.lastChild.min=String(v.reserved-v.onHand)
    item.append(line(v.sku,v.onHand+' on hand · '+v.reserved+' reserved'),form([delta,field('Reason','reason')],'Adjust stock',d=>update({action:'inventory',sku:v.sku,delta:Number(d.delta),reason:d.reason})))
   }
  }else item.append(productForm(p))
  main.append(item);rows.push([item,(p.name+' '+p.id+' '+p.variants.map(v=>v.sku).join(' ')).toLowerCase()])
 }
 const filter=()=>{for(const [item,key] of rows)item.hidden=!key.includes(search.lastChild.value.toLowerCase())}
 search.lastChild.oninput=filter;filter()
}
function renderWorkspace(){
 const titles={profile:'My account',register:'Create Account',login:'Sign In',orders:'My orders',checkout:'Checkout',dashboard:'Store overview','manage-products':'Products','manage-orders':'Manage orders',inventory:'Inventory'}
 if(!sessionCustomer&&([...accounts,...admins,'checkout'].includes(route))){
  const destination=route==='login'||route==='register'?returnPage():route
  main.replaceChildren(element('h1',route==='register'?'Create Account':route==='checkout'?'Sign in to check out':'Sign In'))
  account(destination);return
 }
 if(sessionCustomer&&['login','register'].includes(route)){location.replace(url(returnPage()));return}
 main.replaceChildren(element('h1',titles[route]))
 const nav=element('nav',undefined,'vnav')
 for(const n of ['profile','orders',...admins])nav.append(link(titles[n],n,'',n===route?'btn btn-dark':'btn btn-outline'))
 const err=element('p');err.id='v-error';err.setAttribute('role','alert')
 main.append(nav,err)
 if(route==='checkout')checkout()
 else if(route==='orders'||route==='manage-orders'){
  if(route==='orders'&&!sessionCustomer){account('orders');return}
  if(db.orders.some(o=>o.id===params.get('placed')))main.append(element('p','Order saved. Your items have been reserved.','vbox'))
  orderList(route==='manage-orders')
 }else if(route==='inventory'||route==='manage-products')manage(route==='inventory')
 else if(route==='dashboard'){
  const orders=storeData.allOrders
  main.append(box(element('h2','Sales and stock'),line('Customers',storeData.customers.length),line('Orders',orders.length),line('Delivered revenue',cash(orders.filter(o=>o.status==='delivered').reduce((s,o)=>s+o.total,0))),line('Products',db.products.length),line('Units available',db.products.reduce((s,p)=>s+stock(p),0))))
  const contacts=box(element('h2','Customers'))
  for(const u of storeData.customers)contacts.append(line(u.fullName,u.email))
  main.append(contacts)
  const history=box(element('h2','Recent activity'))
  for(const e of storeData.events)history.append(line(date(e.at)+' · '+e.kind,Object.entries(e).filter(([k])=>!['at','kind'].includes(k)).map(([,v])=>v).join(' · ')))
  main.append(history)
 }else account(returnPage())
}
function renderPage(){
 if(workspace){renderWorkspace();return}
 home();renderCatalogue();renderProduct();wishRender();renderCart();currency();syncHearts()
}
function submissions(){
 for(const action of ['contact','newsletter']){
  const id=action==='contact'?'contactFormStatus':'newsletterMessage'
  enable('submitContactForm')
  submit(action+'Form',e=>{
   const form=e.target
   update({...Object.fromEntries(new FormData(form)),action},()=>{form.reset();txt(id,action==='contact'?'Message saved in the store inbox.':'Subscription saved.')})
  })
 }
 if(route==='product'){
  const p=product(params.get('id')||'VL-001');if(!p)return
  bind('writeReviewButton',()=>sessionCustomer?dialog('writeReviewDialog'):go('profile'))
  enable('submitReviewButton');showReviews(p)
  submit('reviewForm',e=>{const form=e.target;update({action:'review',productId:p.id,title:$('reviewTitle')?.value||'Review',rating:Number(q('input[name=rating]:checked',form)?.value||0),comment:q('textarea',form).value},()=>{form.reset();close('writeReviewDialog');showReviews(p)})})
 }
}
function accountBar(){
 const style=element('style',`
 .vbar button.vlink{border:0;background:transparent;padding:0;cursor:pointer;font:inherit}
 .vbar .vlink{font-weight:600}
 .vbar .customer-name{max-width:32vw;text-overflow:ellipsis;overflow:hidden;white-space:nowrap}
 .workspace:has(.account-layout){max-width:960px;margin-top:32px}
 .account-layout{display:grid;grid-template-columns:45% 55%;border-radius:16px;overflow:hidden;border:1px solid var(--line);background:var(--surface)}
 .account-layout>img{width:100%;height:100%;object-fit:cover;min-height:0}
 .account-layout .vbox{width:100%;margin:0;border:none;border-radius:0;align-self:center;padding:clamp(20px,4vw,50px)}
 .account-layout .vform{display:flex;flex-direction:column;align-items:stretch;gap:14px}
 .account-layout input{font-size:16px;min-width:0}
 .account-layout .btn{margin:0}
 .account-layout small{line-height:1.5}
 @media(max-width:720px){.account-layout{display:block}.account-layout>img{display:none}.vbar{font-size:14px;gap:12px}.vbar span{font-size:12px}.workspace:has(.account-layout) h1{margin-bottom:16px}}
 `)
 document.head.append(style)
 const bar=element('div',undefined,'vbar')
 bar.append(element('span','Test orders only'+(window.localStore?' · Saved on this device':'')))
 if(sessionCustomer){
  bar.append(link(sessionCustomer.fullName,'profile','','vlink customer-name'),button('Sign Out',signOut,'vlink'))
 }else bar.append(link('Sign In','login','','vlink'),link('Register','register','','vlink'))
 bar.append(link('Dashboard','dashboard','','vlink'))
 document.body.prepend(bar)
 for(const a of all('a[href]')){
  if(a.href.split(/[?#]/)[0]!==url('login'))continue
  if(sessionCustomer)a.href=url('profile')
  if(a.id==='accountButton'){a.setAttribute('aria-label',sessionCustomer?'My account':'Sign In');continue}
  if(a.textContent.trim()==='My Account')a.textContent=sessionCustomer?'My Account':'Sign In'
 }
 if(sessionCustomer){
  const nav=q('#mobileMenu nav')
  if(nav)nav.append(button('Sign Out',signOut))
  for(const a of all('footer a[href]'))if(a.href===url('register'))a.replaceWith(button('Sign Out',signOut))
 }
}
async function start(){
 common()
 await request()
 accountBar()
 if(!workspace){initHome();initCatalogue();initProduct();initWishlist();initCart()}
 renderPage()
 if(!workspace){extraWishlist();extraPublic()}
 submissions()
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
start().catch(e=>{console.error(e);main.replaceChildren(box(element('h2','Unable to load the store'),element('p',e.message),button('Try again',()=>location.reload()),...(localStorage.getItem('velora.customer.session')?[button('Sign Out',signOut)]:[])))})
})();

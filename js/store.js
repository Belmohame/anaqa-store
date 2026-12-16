function parseOptionsList(raw){
  if(Array.isArray(raw))return raw.map(x=>String(x||'').trim()).filter(Boolean);
  return String(raw||'').split(/[,،\n]/).map(x=>x.trim()).filter(Boolean);
}
function formatSelectedVariant(sel){
  if(!sel)return'';
  const parts=[];
  if(Array.isArray(sel.selectedColors)&&sel.selectedColors.length){
    parts.push('الألوان: '+sel.selectedColors.map(c=>`${c.name} (${c.qty})`).join('، '));
  }else if(sel.color){
    parts.push(`اللون: ${sel.color}`);
  }
  if(sel.type)parts.push(`النوع: ${sel.type}`);
  if(sel.size)parts.push(`الحجم: ${sel.size}`);
  return parts.join(' • ');
}
function buildCartItemKey(id,sel){
  const colorsSig=Array.isArray(sel?.selectedColors)&&sel.selectedColors.length
    ?sel.selectedColors.map(c=>`${c.name}:${c.qty}`).sort().join(',')
    :(sel?.color||'');
  return `${id}||${colorsSig}||${sel?.type||''}||${sel?.size||''}`;
}

async function loadProducts(){
  const area=document.getElementById('productsArea');
  try{const data=await fbGet('/products');STATE.products=data?Object.entries(data).map(([id,p])=>({id,...p})):[];renderProducts();}
  catch(err){area.innerHTML=`<div class="empty">تعذر تحميل المنتجات: ${esc(err.message)}</div>`;}
}
function renderProducts(){
  const area=document.getElementById('productsArea'),q=STATE.search.trim().toLowerCase(),qf=STATE.qfilter||'all';
  const filtered=STATE.products.filter(p=>{
    const base=Number(p.price||0),disc=Number(p.discount||0),hasDiscount=disc>0&&disc<base;
    const matchCat=(STATE.cat==='all'||p.cat===STATE.cat);
    const matchQuick=(qf==='all')||(qf==='featured'&&Boolean(p.featured))||(qf==='discount'&&hasDiscount);
    const matchSearch=!q||String(p.name||'').toLowerCase().includes(q)||String(p.desc||'').toLowerCase().includes(q)||String(p.cat||'').toLowerCase().includes(q);
    return matchCat&&matchQuick&&matchSearch;
  });
  if(!filtered.length){area.innerHTML='<div class="empty">لا توجد منتجات مطابقة للبحث أو الفلتر المختار.</div>';return;}
  area.innerHTML=filtered.map(p=>{
    const imgs=Array.isArray(p.imgs)&&p.imgs.length?p.imgs:(p.img?[p.img]:[]);
    const mainImg=imgs[0]||'',base=Number(p.price||0),disc=Number(p.discount||0);
    const hasDiscount=disc>0&&disc<base,pct=hasDiscount?Math.round(((base-disc)/base)*100):0,qty=Number(p.qty??0);
    const hasVariants=parseOptionsList(p.colors).length||parseOptionsList(p.types).length||parseOptionsList(p.sizes).length;
    const btnAction=hasVariants?`openProductDetail('${esc(p.id)}')`:`addToCart('${esc(p.id)}')`;
    const sizesList=parseOptionsList(p.sizes);
    const finalPrice=hasDiscount?disc:base;
    const stockBadge=qty<=0?'<span class="dz-stock-out">نفدت الكمية</span>':'';
    const sizesHtml=sizesList.length?`<div class="dz-sizes-row">${sizesList.slice(0,5).map(sz=>`<span class="dz-size-chip">${esc(sz)}</span>`).join('')}</div>`:'';
    const priceHtml=hasDiscount
      ?`<div class="dz-price-row"><span class="dz-price-main">${finalPrice.toLocaleString('fr-DZ')} دج</span><span class="dz-price-old">${base.toLocaleString('fr-DZ')} دج</span><span class="dz-disc-badge">-${pct}%</span></div>`
      :`<div class="dz-price-row"><span class="dz-price-main">${base.toLocaleString('fr-DZ')} دج</span></div>`;
    const btnLabel=qty<=0?'غير متوفر':(hasVariants?'اختر المواصفات':'أضف للسلة');
    return `<div class="card" onclick="openProductDetail('${esc(p.id)}')">${hasDiscount?`<span class="badge discount-badge">-${pct}%</span>`:''}${p.featured?`<span class="badge featured-badge">🔥 مميز</span>`:''}${mainImg?`<img class="card-img" src="${esc(mainImg)}" alt="${esc(p.name)}" loading="lazy">`:`<div class="card-img" style="display:flex;align-items:center;justify-content:center;font-size:1.8rem">✨</div>`}<div class="card-body"><div class="card-cat">${esc(p.cat||'عام')}</div><div class="card-name">${esc(p.name)}</div><div class="price-box">${hasDiscount?`<span class="new-price">${fmt(disc)}</span><span class="old-price">${fmt(base)}</span>`:`<span class="card-price">${fmt(base)}</span>`}</div><div class="card-qty">${qty>0?`متوفر (${qty})`:'نفدت الكمية'}</div><button class="add-btn" ${qty<=0?'disabled':''} onclick="event.stopPropagation();${btnAction}">${btnLabel}</button></div></div>`;
  }).join('');
}

let CURRENT_VARIANT_SELECTION = {selectedColors:[],type:'',size:''};

function toggleColorSelection(colorName){
  const idx=CURRENT_VARIANT_SELECTION.selectedColors.findIndex(c=>c.name===colorName);
  if(idx>-1)CURRENT_VARIANT_SELECTION.selectedColors.splice(idx,1);
  else CURRENT_VARIANT_SELECTION.selectedColors.push({name:colorName,qty:1});
  const p=STATE.products.find(x=>x.id===STATE.selectedProductId);
  if(p)renderDetailVariants(p);
}
function changeSelectedColorQty(colorName,delta){
  const item=CURRENT_VARIANT_SELECTION.selectedColors.find(c=>c.name===colorName);
  if(!item)return;
  const nextQty=item.qty+delta;
  if(nextQty<=0)CURRENT_VARIANT_SELECTION.selectedColors=CURRENT_VARIANT_SELECTION.selectedColors.filter(c=>c.name!==colorName);
  else item.qty=nextQty;
  const p=STATE.products.find(x=>x.id===STATE.selectedProductId);
  if(p)renderDetailVariants(p);
}
function selectSingleVariantOption(fieldKey,val){
  CURRENT_VARIANT_SELECTION[fieldKey]=val;
  const p=STATE.products.find(x=>x.id===STATE.selectedProductId);
  if(p)renderDetailVariants(p);
}
function renderColorsSection(colors){
  if(!colors.length)return'';
  const chipsHtml=colors.map(opt=>{
    const found=CURRENT_VARIANT_SELECTION.selectedColors.find(c=>c.name===opt);
    const activeClass=found?'active':'';
    const badge=found?` (${found.qty})`:'';
    return `<button type="button" class="variant-chip ${activeClass}" onclick="toggleColorSelection('${esc(opt)}')">${esc(opt)}${badge}</button>`;
  }).join('');

  let qtyControlsHtml='';
  if(CURRENT_VARIANT_SELECTION.selectedColors.length){
    const rows=CURRENT_VARIANT_SELECTION.selectedColors.map(c=>`
      <div class="cart-row" style="margin-bottom:6px;padding:7px 10px">
        <div style="font-size:0.8rem;font-weight:800">🎨 ${esc(c.name)}</div>
        <div class="qty-ctrl">
          <button type="button" class="qty-btn" onclick="changeSelectedColorQty('${esc(c.name)}',-1)">-</button>
          <span style="font-weight:800;min-width:18px;text-align:center">${c.qty}</span>
          <button type="button" class="qty-btn" onclick="changeSelectedColorQty('${esc(c.name)}',1)">+</button>
        </div>
      </div>
    `).join('');
    const totalColorQty=CURRENT_VARIANT_SELECTION.selectedColors.reduce((s,c)=>s+c.qty,0);
    const summaryNames=CURRENT_VARIANT_SELECTION.selectedColors.map(c=>`${c.name} × ${c.qty}`).join(' ، ');
    qtyControlsHtml=`
      <div style="margin-top:8px">${rows}</div>
      <div class="summary-box" style="margin-top:6px;margin-bottom:0;font-size:0.76rem">
        <div><b>الألوان المختارة:</b> ${esc(summaryNames)}</div>
        <div><b>مجموع كمية الألوان:</b> ${totalColorQty}</div>
      </div>
    `;
  }
  return `<div class="variant-group"><span class="variant-label">الألوان (يمكن اختيار لون أو أكثر) *</span><div class="variant-opts">${chipsHtml}</div>${qtyControlsHtml}</div>`;
}
function renderSingleVariantGroup(title,fieldKey,options){
  if(!options.length)return'';
  return `<div class="variant-group"><span class="variant-label">${esc(title)} *</span><div class="variant-opts">${options.map(opt=>{const active=CURRENT_VARIANT_SELECTION[fieldKey]===opt?'active':'';return`<button type="button" class="variant-chip ${active}" onclick="selectSingleVariantOption('${fieldKey}','${esc(opt)}')">${esc(opt)}</button>`;}).join('')}</div></div>`;
}
function renderDetailVariants(p){
  const box=document.getElementById('pdVariants');
  const colors=parseOptionsList(p.colors),types=parseOptionsList(p.types),sizes=parseOptionsList(p.sizes);
  if(!CURRENT_VARIANT_SELECTION.type&&types.length===1)CURRENT_VARIANT_SELECTION.type=types[0];
  if(!CURRENT_VARIANT_SELECTION.size&&sizes.length===1)CURRENT_VARIANT_SELECTION.size=sizes[0];
  box.innerHTML=renderColorsSection(colors)+renderSingleVariantGroup('النوع','type',types)+renderSingleVariantGroup('الحجم','size',sizes);
}
function openProductDetail(id){
  const p=STATE.products.find(x=>x.id===id);if(!p)return;STATE.selectedProductId=id;
  CURRENT_VARIANT_SELECTION={selectedColors:[],type:'',size:''};
  const imgs=Array.isArray(p.imgs)&&p.imgs.length?p.imgs:(p.img?[p.img]:[]);
  const pdImg=document.getElementById('pdImg'),pdThumbs=document.getElementById('pdThumbs');
  if(imgs.length){pdImg.style.display='';pdImg.src=imgs[0];pdThumbs.innerHTML=imgs.length>1?imgs.map((src,idx)=>`<img class="gallery-thumb ${idx===0?'active':''}" src="${esc(src)}" onclick="switchDetailImg(this,'${esc(src)}')">`).join(''):'';}
  else{pdImg.style.display='none';pdThumbs.innerHTML='';}
  document.getElementById('pdCat').textContent=p.cat||'';document.getElementById('pdName').textContent=p.name||'';
  document.getElementById('pdDesc').textContent=p.desc||'منتج أصلي عالي الجودة من متجر أناقة للألبسة.';
  renderDetailVariants(p);
  const base=Number(p.price||0),disc=Number(p.discount||0);
  document.getElementById('pdPrice').innerHTML=(disc>0&&disc<base)?`<span class="new-price">${fmt(disc)}</span> <span class="old-price">${fmt(base)}</span>`:`<span class="card-price">${fmt(base)}</span>`;
  const addBtn=document.getElementById('pdAdd'),qty=Number(p.qty??0);
  addBtn.disabled=qty<=0;addBtn.textContent=qty>0?'أضف إلى السلة':'نفدت الكمية';openModal('prodDetailModal');
}
function switchDetailImg(el,src){document.getElementById('pdImg').src=src;document.querySelectorAll('.gallery-thumb').forEach(t=>t.classList.remove('active'));el.classList.add('active')}
function saveCart(){localStorage.setItem('anaqa_cart',JSON.stringify(STATE.cart));localStorage.removeItem('beauty_cart');updateCartBar()}
function addToCart(id,variantSel=null){
  const p=STATE.products.find(x=>x.id===id);if(!p)return;
  const maxQty=Number(p.qty??0);if(maxQty<=0)return toast('هذا المنتج غير متوفر حالياً','err');
  const colors=parseOptionsList(p.colors),types=parseOptionsList(p.types),sizes=parseOptionsList(p.sizes);
  const selectedColors=Array.isArray(variantSel?.selectedColors)?variantSel.selectedColors.filter(c=>c&&c.name&&Number(c.qty)>0):[];
  if(colors.length&&!selectedColors.length)return toast('يرجى اختيار لون واحد أو أكثر أولاً','err');
  const chosenType=variantSel?.type||'',chosenSize=variantSel?.size||'';
  if(types.length&&!chosenType)return toast('يرجى اختيار النوع أولاً','err');
  if(sizes.length&&!chosenSize)return toast('يرجى اختيار الحجم أولاً','err');
  const requestedQty=selectedColors.length?selectedColors.reduce((s,c)=>s+Number(c.qty||1),0):1;
  if(requestedQty>maxQty)return toast('الكمية المختارة تتجاوز الكمية المتوفرة','err');
  const chosen={selectedColors,type:chosenType,size:chosenSize};
  const key=buildCartItemKey(p.id,chosen);
  const existing=STATE.cart.find(item=>(item.key||buildCartItemKey(item.id,item.variant))===key);
  if(existing){
    if(existing.qty+requestedQty>maxQty)return toast('وصلت للحد الأقصى للكمية المتوفرة','err');
    existing.qty+=requestedQty;
  }else{
    STATE.cart.push({key,id:p.id,name:p.name,qty:requestedQty,variant:chosen});
  }
  saveCart();toast(`تمت إضافة "${p.name}" إلى السلة`,'ok');
}
function changeCartQtyByKey(key,delta){
  const idx=STATE.cart.findIndex(item=>(item.key||buildCartItemKey(item.id,item.variant))===key);if(idx===-1)return;
  const item=STATE.cart[idx],p=STATE.products.find(x=>x.id===item.id),maxQty=p?Number(p.qty??99):99,nextQty=item.qty+delta;
  if(nextQty<=0)STATE.cart.splice(idx,1);else if(nextQty>maxQty)return toast('الكمية المطلوبة تتجاوز المتوفر','err');else item.qty=nextQty;
  saveCart();renderCart();
}
function getCartDetails(){
  let totalCount=0,totalPrice=0;const lines=[];
  for(const item of STATE.cart){const p=STATE.products.find(x=>x.id===item.id);if(!p)continue;const unitPrice=getEffectivePrice(p),subtotal=unitPrice*item.qty,key=item.key||buildCartItemKey(item.id,item.variant),vText=formatSelectedVariant(item.variant);totalCount+=item.qty;totalPrice+=subtotal;lines.push({...item,key,variantText:vText,unitPrice,subtotal,cat:p.cat});}
  return {totalCount,totalPrice,lines};
}
function updateCartBar(){
  const{totalCount,totalPrice}=getCartDetails();
  const cEl=document.getElementById('cartCount');
  const tEl=document.getElementById('cartTotal');
  if(cEl)cEl.textContent=totalCount;
  if(tEl)tEl.textContent=fmt(totalPrice);
  const bar=document.getElementById('openCartBtn')?.closest('[class*="bar"],footer,.bottom-bar')||document.querySelector('.bottom-bar');
  if(bar){bar.style.display=totalCount>0?'':'none';}
}
function renderCart(){
  const{lines,totalPrice}=getCartDetails(),box=document.getElementById('cartItems');
  if(!lines.length){box.innerHTML='<div class="empty" style="padding:24px">السلة فارغة حالياً.</div>';document.getElementById('goCheckout').style.display='none';return;}
  document.getElementById('goCheckout').style.display='';
  box.innerHTML=lines.map(item=>`<div class="cart-row"><div><div style="font-weight:700;font-size:0.86rem">${esc(item.name)}</div>${item.variantText?`<div style="font-size:0.7rem;color:var(--pink);font-weight:700">${esc(item.variantText)}</div>`:''}<div style="font-size:0.75rem;color:var(--muted)">${fmt(item.unitPrice)} × ${item.qty} = <b style="color:var(--pink)">${fmt(item.subtotal)}</b></div></div><div class="qty-ctrl"><button class="qty-btn" onclick="changeCartQtyByKey('${esc(item.key)}',-1)">-</button><span style="font-weight:700;min-width:18px;text-align:center">${item.qty}</span><button class="qty-btn" onclick="changeCartQtyByKey('${esc(item.key)}',1)">+</button></div></div>`).join('')+`<div style="display:flex;justify-content:space-between;padding:12px 4px;font-size:1rem;font-weight:800;border-top:1px solid var(--border);margin-top:8px"><span>المجموع الفرعي:</span><span style="color:var(--pink)">${fmt(totalPrice)}</span></div>`;
}
function updateCheckoutSummary(){
  const {totalPrice:subtotal}=getCartDetails();
  const wilaya=document.getElementById('cWilaya').value;
  const delivery=document.getElementById('cDelivery').value;
  const shippingFee=wilaya?getShippingFee(wilaya,delivery):0;
  document.getElementById('checkoutSummary').innerHTML=`<div class="summary-line"><span>سعر المنتجات:</span><b>${fmt(subtotal)}</b></div><div class="summary-line"><span>سعر التوصيل (${delivery==='office'?'مكتب':'منزل'}):</span><b>${wilaya?fmt(shippingFee):'اختر الولاية'}</b></div><div class="summary-total"><span>المجموع الكلي:</span><span>${fmt(subtotal+shippingFee)}</span></div>`;
}
async function handleCheckoutSubmit(e){
  e.preventDefault();const{lines,totalPrice:subtotal}=getCartDetails();if(!lines.length)return toast('السلة فارغة','err');
  const dairaVal=document.getElementById('cDaira').value,daira=(dairaVal&&dairaVal!=='__manual__')?dairaVal:document.getElementById('cDairaManual').value.trim();
  const baladiyaVal=document.getElementById('cBaladiya').value,baladiya=(baladiyaVal&&baladiyaVal!=='__manual__')?baladiyaVal:document.getElementById('cBaladiyaManual').value.trim();
  const wilaya=document.getElementById('cWilaya').value,delivery=document.getElementById('cDelivery').value,shippingFee=getShippingFee(wilaya,delivery);
  const order={store:'anaqa',name:document.getElementById('cName').value.trim(),phone:document.getElementById('cPhone').value.trim(),wilaya,daira,baladiya,address:document.getElementById('cAddress').value.trim(),delivery,shippingFee,subtotal,items:lines.map(i=>({id:i.id,name:i.name,variantText:i.variantText||'',variant:i.variant||{},qty:i.qty,unitPrice:i.unitPrice,subtotal:i.subtotal})),total:subtotal+shippingFee,status:'قيد التأكيد',trackingNote:'',createdAt:new Date().toISOString()};
  const btn=document.getElementById('submitOrderBtn');btn.disabled=true;btn.textContent='جاري إرسال الطلب...';
  try{
    const savedOrder=await fbPost('/orders',order);
    for(const item of lines){const prod=STATE.products.find(p=>p.id===item.id);if(prod)await fbPatch(`/products/${prod.id}`,{qty:Math.max(0,Number(prod.qty||0)-item.qty)});}
    try{if(typeof notifyOwnerTelegram==='function')await notifyOwnerTelegram(order);}catch(_){}
    STATE.cart=[];saveCart();e.target.reset();updateDairas('');closeModal('checkoutModal');
    const oid=savedOrder&&savedOrder.name?` (#${String(savedOrder.name).slice(-6)})`:'';
    toast(`تم استلام طلبك${oid} بنجاح • المجموع: ${fmt(order.total)}`,'ok');
    await loadProducts();
  }catch(err){toast(err.message||'حدث خطأ أثناء إرسال الطلب','err')}
  finally{btn.disabled=false;btn.textContent='تأكيد الطلب الآن'}
}

async function searchCustomerOrders(){
  const raw=(document.getElementById('trackQueryInput').value||'').trim().toLowerCase();
  const box=document.getElementById('trackResults');
  if(!raw)return toast('أدخل رقم الهاتف أو رمز الطلب للبحث','err');
  box.innerHTML='<div class="empty" style="padding:16px">جاري البحث عن الطلب...</div>';
  try{
    const data=await fbGet('/orders');
    const all=data?Object.entries(data).map(([id,o])=>({id,...o})).reverse():[];
    const matches=all.filter(o=>{
      const phoneMatch=String(o.phone||'').replace(/\s+/g,'').toLowerCase().includes(raw.replace(/\s+/g,''));
      const code=('ORD-'+String(o.id||'').slice(-6)).toLowerCase();
      const codeMatch=code.includes(raw)||String(o.id||'').toLowerCase()===raw;
      return phoneMatch||codeMatch;
    });
    if(!matches.length){box.innerHTML='<div class="empty" style="padding:16px">لم يتم العثور على طلب مطابق.</div>';return;}
    box.innerHTML=matches.map(o=>{
      const isConfirmed=o.status==='مؤكد';
      const code='ORD-'+String(o.id||'').slice(-6).toUpperCase();
      return `<div class="list-item"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px"><b>#${esc(code)} — ${esc(o.name)}</b><span class="status-pill ${isConfirmed?'status-confirmed':'status-pending'}">${esc(o.status||'قيد التأكيد')}</span></div><div style="font-size:0.76rem;color:var(--muted);margin-bottom:6px">${esc(o.wilaya)} / ${esc(o.daira)} / ${esc(o.baladiya)} • الإجمالي: <b style="color:var(--pink)">${fmt(o.total)}</b></div><div style="font-size:0.78rem;margin-bottom:6px">${(o.items||[]).map(i=>`• ${esc(i.name)}${i.variantText?` [${esc(i.variantText)}]`:''} × ${i.qty}`).join('<br>')}</div>${o.trackingNote?`<div style="font-size:0.76rem;background:var(--bg3);padding:6px 8px;border-radius:8px;margin-top:6px"><b>ملاحظة التتبع:</b> ${esc(o.trackingNote)}</div>`:''}</div>`;
    }).join('');
  }catch(err){box.innerHTML=`<div class="empty" style="padding:16px">${esc(err.message)}</div>`;}
}

(function() {
  const origRenderProducts = typeof renderProducts === 'function' ? renderProducts : null;
  if (origRenderProducts) {
    window.renderProducts = function() {
      const area = document.getElementById('productsArea');
      try {
        origRenderProducts();
      } catch (err) {
        if (area) {
          area.innerHTML = `<div class="empty">حدث خطأ أثناء عرض المنتجات: ${esc(err && err.message ? err.message : err)}</div>`;
        }
      }
    };
  }

  window.addEventListener('error', (ev) => {
    const area = document.getElementById('productsArea');
    if (area && /جاري تحميل المنتجات/i.test(area.textContent || '')) {
      area.innerHTML = `<div class="empty">تعذر إكمال التحميل: ${esc(ev.message || 'خطأ في السكربت')}</div>`;
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      if (typeof loadProducts === 'function') loadProducts();
    });
  } else if (typeof loadProducts === 'function') {
    loadProducts();
  }
})();

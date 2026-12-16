function resetProductForm(){
  STATE.editingId=null;STATE.uploadedImages=[];
  document.getElementById('formModeTitle').textContent='➕ إضافة منتج جديد';
  document.getElementById('saveProdBtn').textContent='إضافة المنتج';
  document.getElementById('cancelEditBtn').style.display='none';
  ['pName','pPrice','pDiscount','pColors','pTypes','pSizes','pDesc','pImg'].forEach(id=>document.getElementById(id).value='');
  document.getElementById('pQty').value='10';document.getElementById('pFeatured').checked=false;
}
function startEditProduct(id){
  const p=STATE.products.find(x=>x.id===id);if(!p)return;STATE.editingId=id;
  STATE.uploadedImages=Array.isArray(p.imgs)&&p.imgs.length?[...p.imgs]:(p.img?[p.img]:[]);
  document.getElementById('formModeTitle').textContent='✏️ تعديل المنتج';
  document.getElementById('saveProdBtn').textContent='حفظ التعديلات';
  document.getElementById('cancelEditBtn').style.display='';
  document.getElementById('pName').value=p.name||'';
  document.getElementById('pCat').value=p.cat||'نسائي';
  document.getElementById('pPrice').value=p.price??'';
  document.getElementById('pQty').value=p.qty??0;
  document.getElementById('pDiscount').value=p.discount??'';
  document.getElementById('pColors').value=parseOptionsList(p.colors).join(', ');
  document.getElementById('pTypes').value=parseOptionsList(p.types).join(', ');
  document.getElementById('pSizes').value=parseOptionsList(p.sizes).join(', ');
  document.getElementById('pDesc').value=p.desc||'';
  document.getElementById('pFeatured').checked=Boolean(p.featured);
  document.getElementById('tabProd').scrollIntoView({behavior:'smooth'});
}
async function deleteProduct(id){if(!confirm('هل أنت متأكد من حذف هذا المنتج؟'))return;try{await fbDelete(`/products/${id}`);toast('تم حذف المنتج','ok');await loadProducts();renderAdminProducts();}catch(err){toast(err.message,'err')}}
function renderAdminProducts(){
  const list=document.getElementById('adminProdList');if(!STATE.products.length){list.innerHTML='<div class="empty" style="padding:20px">لا توجد منتجات مضافة.</div>';return;}
  list.innerHTML=STATE.products.map(p=>{
    const qtyNum=Number(p.qty??0),isLow=qtyNum<=3;
    const vInfo=[parseOptionsList(p.colors).join('/'),parseOptionsList(p.types).join('/'),parseOptionsList(p.sizes).join('/')].filter(Boolean).join(' • ');
    return `<div class="list-item" style="display:flex;justify-content:space-between;align-items:center;gap:10px"><div><b>${esc(p.name)}</b> ${p.featured?'🔥':''}<br><small style="color:var(--muted)">${esc(p.cat)} • السعر: ${fmt(p.price)} ${p.discount?`• خصم: ${fmt(p.discount)}`:''} • <span class="${isLow?'low-stock':''}">الكمية: ${qtyNum}${isLow?' (منخفضة ⚠️)':''}</span>${vInfo?`<br>خيارات: ${esc(vInfo)}`:''}</small></div><div style="display:flex;gap:6px"><button class="btn-sm btn-edit" onclick="startEditProduct('${esc(p.id)}')">تعديل</button><button class="btn-sm btn-danger" onclick="deleteProduct('${esc(p.id)}')">حذف</button></div></div>`;
  }).join('');
}
function renderShippingEditor(){
  const box=document.getElementById('shipRatesList');
  box.innerHTML=WILAYAS.map(w=>{
    const r=STATE.shipping[w.code]||{home:600,office:400};
    return `<div class="list-item row3" style="padding:8px 10px;margin-bottom:6px"><div><b>${w.code} - ${esc(w.name)}</b></div><div><label style="font-size:0.65rem;color:var(--muted)">منزل</label><input type="number" min="0" data-ship-code="${w.code}" data-ship-type="home" value="${Number(r.home||0)}" style="padding:6px 8px;border-radius:8px;border:1px solid var(--border);background:var(--bg3);width:100%"></div><div><label style="font-size:0.65rem;color:var(--muted)">مكتب</label><input type="number" min="0" data-ship-code="${w.code}" data-ship-type="office" value="${Number(r.office||0)}" style="padding:6px 8px;border-radius:8px;border:1px solid var(--border);background:var(--bg3);width:100%"></div></div>`;
  }).join('');
}
async function setOrderStatus(orderId,nextStatus){
  if(nextStatus!=='قيد التأكيد'&&nextStatus!=='مؤكد')return;
  try{
    await fbPatch(`/orders/${orderId}`,{status:nextStatus});
    const target=STATE.orders.find(o=>o.id===orderId);
    if(target)target.status=nextStatus;
    renderAdminOrders();renderConfirmedOrders();
    toast(nextStatus==='مؤكد'?'تم تأكيد الطلب ونقله إلى الطلبات المؤكدة':'تم إرجاع الطلب إلى قائمة الطلبات','ok');
  }catch(err){toast(err.message||'تعذر تحديث حالة الطلب','err')}
}
async function restoreOrderStock(order){
  for(const item of (order.items||[])){
    if(!item?.id)continue;
    const prod=STATE.products.find(p=>p.id===item.id);
    if(prod){
      const nextQty=Number(prod.qty||0)+Number(item.qty||0);
      prod.qty=nextQty;
      await fbPatch(`/products/${prod.id}`,{qty:nextQty});
    }
  }
}
async function deleteOrder(orderId){
  if(!confirm('هل أنت متأكد من حذف هذا الطلب نهائياً وإرجاع كميته للمخزون؟'))return;
  try{
    const target=STATE.orders.find(o=>o.id===orderId);
    if(target)await restoreOrderStock(target);
    await fbDelete(`/orders/${orderId}`);
    STATE.orders=STATE.orders.filter(o=>o.id!==orderId);
    renderAdminOrders();renderConfirmedOrders();renderProducts();renderAdminProducts();
    toast('تم حذف الطلب وإرجاع الكمية للمخزون','ok');
  }catch(err){toast(err.message||'تعذر حذف الطلب','err')}
}
async function saveOrderTrackingNote(orderId){
  const inp=document.getElementById(`trackNote_${orderId}`);
  if(!inp)return;
  const note=inp.value.trim();
  try{
    await fbPatch(`/orders/${orderId}`,{trackingNote:note});
    const target=STATE.orders.find(o=>o.id===orderId);
    if(target)target.trackingNote=note;
    toast('تم حفظ ملاحظة التتبع','ok');
  }catch(err){toast(err.message||'تعذر حفظ الملاحظة','err')}
}
function sendCustomerWhatsappConfirmation(orderId){
  const o=STATE.orders.find(x=>x.id===orderId);if(!o)return;
  const phone=toWhatsappPhone(o.phone);
  if(!phone)return toast('رقم هاتف الزبون غير صالح لواتساب','err');
  const code='ORD-'+String(o.id||'').slice(-6).toUpperCase();
  const deliveryLabel=o.delivery==='office'?'للمكتب':'للمنزل';
  const itemsLines=(o.items||[]).map(i=>`• ${i.name}${i.variantText?` [${i.variantText}]`:''} (${i.qty}) - ${fmt(i.subtotal)}`).join('\n');
  const text=`🌸 *أناقة للألبسة*\nمرحباً ${o.name}،\nيسعدنا إخبارك باستلام طلبك رقم *${code}*.\n📦 المنتجات:\n${itemsLines}\n💰 المجموع: *${fmt(o.total)}*\n🚚 التوصيل: ${deliveryLabel}\n📍 العنوان: ${o.wilaya} - ${o.daira} - ${o.baladiya}\nسنتواصل معك لتأكيد التفاصيل وموعد التوصيل.\nشكراً لاختيارك *أناقة للألبسة* 🌸`;
  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`,'_blank');
}
function openInvoice(orderId){
  const o=STATE.orders.find(x=>x.id===orderId);if(!o)return;
  const items=Array.isArray(o.items)?o.items:[];
  const subtotal=o.subtotal!==undefined?Number(o.subtotal):items.reduce((acc,i)=>acc+Number(i.subtotal||(Number(i.unitPrice||0)*Number(i.qty||1))),0);
  const shippingFee=Number(o.shippingFee||0),total=o.total!==undefined?Number(o.total):(subtotal+shippingFee);
  const statusLabel=o.status==='مؤكد'?'مؤكد':'قيد التأكيد',deliveryLabel=o.delivery==='office'?'توصيل للمكتب':'توصيل للمنزل',shortCode=String(o.id||'').slice(-6).toUpperCase()||'INV';
  document.getElementById('invoiceBody').innerHTML=`<div class="invoice-paper"><div class="invoice-head"><div><div style="font-size:1.25rem;font-weight:900;color:var(--pink)">أناقة للألبسة</div><div style="font-size:0.72rem;color:var(--muted)">أزياء وموضة • 58 ولاية • فاتورة طلب</div></div><div style="text-align:left;font-size:0.78rem"><div><b>رقم الفاتورة:</b> #${esc(shortCode)}</div><div><b>التاريخ:</b> ${formatDate(o.createdAt)}</div><div><b>الحالة:</b> ${esc(statusLabel)}</div></div></div><div class="invoice-meta"><div><b>الزبون:</b> ${esc(o.name)}</div><div><b>الهاتف:</b> ${esc(o.phone)}</div><div><b>المنطقة:</b> ${esc(o.wilaya)} / ${esc(o.daira)} / ${esc(o.baladiya)}</div><div><b>التوصيل:</b> ${esc(deliveryLabel)}</div><div style="grid-column:1/-1"><b>العنوان:</b> ${esc(o.address)}</div>${o.trackingNote?`<div style="grid-column:1/-1"><b>ملاحظة التتبع:</b> ${esc(o.trackingNote)}</div>`:''}</div><table class="invoice-table"><thead><tr><th>المنتج</th><th>الكمية</th><th>سعر الوحدة</th><th>المجموع</th></tr></thead><tbody>${items.map(i=>{const qty=Number(i.qty||1),unit=Number(i.unitPrice??(Number(i.subtotal||0)/qty)),lineTotal=Number(i.subtotal??(unit*qty));return`<tr><td>${esc(i.name)}${i.variantText?`<br><small style="color:var(--pink)">${esc(i.variantText)}</small>`:''}</td><td>${qty}</td><td>${fmt(unit)}</td><td><b>${fmt(lineTotal)}</b></td></tr>`;}).join('')}</tbody></table><div class="invoice-totals"><div class="summary-line"><span>مجموع المنتجات:</span><b>${fmt(subtotal)}</b></div><div class="summary-line"><span>مصاريف التوصيل:</span><b>${fmt(shippingFee)}</b></div><div class="summary-total"><span>الإجمالي المستحق:</span><span>${fmt(total)}</span></div></div></div>`;
  openModal('invoiceModal');
}
function buildOrderCardHtml(o,isConfirmedSection){
  const currentStatus=o.status==='مؤكد'?'مؤكد':'قيد التأكيد',isConfirmed=currentStatus==='مؤكد';
  const noteBox=isConfirmedSection?`<div style="display:flex;gap:6px;margin-bottom:10px;align-items:center"><input id="trackNote_${esc(o.id)}" value="${esc(o.trackingNote||'')}" placeholder="ملاحظة التتبع / رقم البوليصة / شركة الشحن..." style="flex:1;padding:7px 10px;border-radius:8px;border:1px solid var(--border);background:var(--bg3);font-size:0.78rem"><button type="button" class="btn-sm btn-edit" onclick="saveOrderTrackingNote('${esc(o.id)}')">💾 حفظ الملاحظة</button></div>`:'';
  return `<div class="list-item"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap"><b>${esc(o.name)} — ${esc(o.phone)}</b><div style="display:flex;align-items:center;gap:8px"><span class="status-pill ${isConfirmed?'status-confirmed':'status-pending'}">${currentStatus}</span><span style="color:var(--pink);font-weight:800">${fmt(o.total)}</span></div></div><div style="color:var(--muted);font-size:0.76rem;margin-bottom:6px">${esc(o.wilaya)} / ${esc(o.daira)} / ${esc(o.baladiya)} — ${esc(o.address)} (${o.delivery==='office'?'مكتب':'منزل'}${o.shippingFee?` • توصيل: ${fmt(o.shippingFee)}`:''})</div><div style="font-size:0.78rem;margin-bottom:8px">${(o.items||[]).map(i=>`• ${esc(i.name)}${i.variantText?` <span style="color:var(--pink);font-weight:700">[${esc(i.variantText)}]</span>`:''} × ${i.qty} (${fmt(i.subtotal)})`).join('<br>')}</div>${noteBox}<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">${isConfirmedSection?`<button class="status-btn active-pending" onclick="setOrderStatus('${esc(o.id)}','قيد التأكيد')">↩️ إرجاع لقيد التأكيد</button>`:`<button class="status-btn active-confirmed" onclick="setOrderStatus('${esc(o.id)}','مؤكد')">✅ تأكيد الطلب</button>`}<button class="btn-sm btn-wa" onclick="sendCustomerWhatsappConfirmation('${esc(o.id)}')">💬 تأكيد للزبون</button><button class="btn-sm btn-print" onclick="openInvoice('${esc(o.id)}')">🧾 فاتورة للطباعة</button><button class="btn-sm btn-danger" onclick="deleteOrder('${esc(o.id)}')">🗑️ حذف</button></div></div>`;
}
function renderAdminOrders(){
  const box=document.getElementById('adminOrdList');
  const pendingOrders=STATE.orders.filter(o=>o.status!=='مؤكد');
  if(!pendingOrders.length){box.innerHTML='<div class="empty" style="padding:20px">لا توجد طلبات قيد التأكيد حالياً.</div>';return;}
  box.innerHTML=pendingOrders.map(o=>buildOrderCardHtml(o,false)).join('');
}
function renderConfirmedOrders(){
  const box=document.getElementById('adminConfirmedOrdList');
  const confirmedOrders=STATE.orders.filter(o=>o.status==='مؤكد');
  if(!confirmedOrders.length){box.innerHTML='<div class="empty" style="padding:20px">لا توجد طلبات مؤكدة حالياً.</div>';return;}
  box.innerHTML=confirmedOrders.map(o=>buildOrderCardHtml(o,true)).join('');
}
async function loadAdminOrders(){
  const box=document.getElementById('adminOrdList'),cBox=document.getElementById('adminConfirmedOrdList');
  box.innerHTML='<div class="empty" style="padding:20px">جاري تحميل الطلبات...</div>';
  cBox.innerHTML='<div class="empty" style="padding:20px">جاري تحميل الطلبات المؤكدة...</div>';
  try{
    const data=await fbGet('/orders');
    STATE.orders=data?Object.entries(data).map(([id,o])=>({id,...o})).reverse():[];
    renderAdminOrders();renderConfirmedOrders();
  }catch(err){
    box.innerHTML=`<div class="empty" style="padding:20px">${esc(err.message)}</div>`;
    cBox.innerHTML=`<div class="empty" style="padding:20px">${esc(err.message)}</div>`;
  }
}
async function testTelegramNotification(){
  const token=(document.getElementById('setTgToken').value||CONFIG.tgToken||'').trim();
  const chatId=(document.getElementById('setTgChat').value||CONFIG.tgChat||'').trim();
  if(!token||!chatId)return toast('أدخل Telegram Bot Token و Chat ID أولاً','err');
  try{
    const res=await fetch(`https://api.telegram.org/bot${encodeURIComponent(token)}/sendMessage`,{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({chat_id:chatId,text:'✅ اختبار اتصال بوت تليغرام لمتجر أناقة للألبسة ناجح!'})
    });
    const out=await res.json().catch(()=>({}));
    if(!res.ok||out.ok===false)return toast('فشل الإرسال: '+(out.description||'تحقق من Token/Chat ID'),'err');
    toast('تم إرسال رسالة الاختبار إلى تليغرام بنجاح!','ok');
  }catch(err){
    toast('تعذر الوصول إلى تليغرام: '+(err.message||'تحقق من الشبكة'),'err');
  }
}

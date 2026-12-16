function bindAppEvents(){
  const sInp=document.getElementById('searchInput');
  const clearBtn=document.getElementById('clearSearchBtn');
  if(sInp){sInp.value='';STATE.search='';}
  if(clearBtn)clearBtn.classList.remove('show');
  STATE.qfilter='all';

  document.getElementById('searchInput').addEventListener('input',e=>{
    STATE.search=e.target.value;
    if(clearBtn)clearBtn.classList.toggle('show',Boolean(STATE.search.trim()));
    renderProducts();
  });
  if(clearBtn){
    clearBtn.addEventListener('click',()=>{
      const inp=document.getElementById('searchInput');
      inp.value='';STATE.search='';clearBtn.classList.remove('show');renderProducts();
    });
  }
  document.getElementById('catsBar').addEventListener('click',e=>{
    const btn=e.target.closest('.cat-btn');if(!btn)return;
    document.querySelectorAll('.cat-btn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');STATE.cat=btn.dataset.cat;renderProducts();
  });
  document.getElementById('quickFiltersBar').addEventListener('click',e=>{
    const btn=e.target.closest('.qfilter-btn');if(!btn)return;
    document.querySelectorAll('.qfilter-btn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');STATE.qfilter=btn.dataset.qfilter;renderProducts();
  });
  document.getElementById('trackOrderOpenBtn').addEventListener('click',()=>{
    document.getElementById('trackQueryInput').value='';
    document.getElementById('trackResults').innerHTML='';
    openModal('trackOrderModal');
  });
  document.getElementById('trackSearchBtn').addEventListener('click',searchCustomerOrders);
  document.getElementById('openCartBtn').addEventListener('click',()=>{renderCart();openModal('cartModal')});
  document.getElementById('goCheckout').addEventListener('click',()=>{updateCheckoutSummary();closeModal('cartModal');openModal('checkoutModal')});
  document.getElementById('checkoutForm').addEventListener('submit',handleCheckoutSubmit);
  document.getElementById('pdAdd').addEventListener('click',()=>{if(STATE.selectedProductId){addToCart(STATE.selectedProductId,CURRENT_VARIANT_SELECTION);closeModal('prodDetailModal')}});
  document.getElementById('printInvoiceBtn').addEventListener('click',()=>window.print());
  document.getElementById('cWilaya').addEventListener('change',e=>updateDairas(e.target.value));
  document.getElementById('cDaira').addEventListener('change',e=>updateBaladiyas(e.target.value));
  document.getElementById('cDelivery').addEventListener('change',updateCheckoutSummary);
  document.getElementById('adminOpenBtn').addEventListener('click',()=>{document.getElementById('adminPass').value='';openModal('adminLoginModal')});
  document.getElementById('adminLoginBtn').addEventListener('click',async()=>{
    const enteredHash=await sha256Hex(document.getElementById('adminPass').value);if(enteredHash!==CONFIG.passHash)return toast('كلمة المرور غير صحيحة','err');
    closeModal('adminLoginModal');
    document.getElementById('setFb').value=CONFIG.fb;document.getElementById('setCldCloud').value=CONFIG.cldCloud;document.getElementById('setCldPreset').value=CONFIG.cldPreset;document.getElementById('setTgToken').value=CONFIG.tgToken;document.getElementById('setTgChat').value=CONFIG.tgChat;
    await loadShipping();renderShippingEditor();renderAdminProducts();openModal('adminPanelModal');
  });
  document.querySelectorAll('.atab').forEach(tab=>tab.addEventListener('click',()=>{
    document.querySelectorAll('.atab').forEach(t=>t.classList.remove('active'));document.querySelectorAll('.admin-panel').forEach(p=>p.classList.remove('active'));
    tab.classList.add('active');document.getElementById(tab.dataset.tab).classList.add('active');
    if(tab.dataset.tab==='tabOrd'||tab.dataset.tab==='tabConfOrd')loadAdminOrders();
    if(tab.dataset.tab==='tabShip')renderShippingEditor();
    if(tab.dataset.tab==='tabProd')renderAdminProducts();
  }));
  document.getElementById('applyBulkShipBtn').addEventListener('click',()=>{
    const homeVal=document.getElementById('bulkHomePrice').value,officeVal=document.getElementById('bulkOfficePrice').value;
    for(const w of WILAYAS){if(!STATE.shipping[w.code])STATE.shipping[w.code]={home:600,office:400};if(homeVal!=='')STATE.shipping[w.code].home=Math.max(0,Number(homeVal));if(officeVal!=='')STATE.shipping[w.code].office=Math.max(0,Number(officeVal));}
    renderShippingEditor();toast('تم تطبيق الأسعار الموحدة على جميع الولايات','ok');
  });
  document.getElementById('saveShipBtn').addEventListener('click',async()=>{
    document.querySelectorAll('[data-ship-code]').forEach(inp=>{const code=inp.dataset.shipCode,type=inp.dataset.shipType;if(!STATE.shipping[code])STATE.shipping[code]={home:0,office:0};STATE.shipping[code][type]=Math.max(0,Number(inp.value||0));});
    try{await fbPut('/shipping',STATE.shipping);localStorage.setItem('anaqa_shipping',JSON.stringify(STATE.shipping));localStorage.removeItem('beauty_shipping');updateCheckoutSummary();toast('تم حفظ أسعار التوصيل بنجاح','ok');}catch(err){toast(err.message,'err')}
  });
  document.getElementById('pImg').addEventListener('change',async e=>{
    const files=Array.from(e.target.files||[]);if(!files.length)return;
    try{const compressed=await Promise.all(files.slice(0,5).map(f=>compressImage(f)));if(CONFIG.cldCloud&&CONFIG.cldPreset){toast('جاري رفع الصور إلى Cloudinary...');STATE.uploadedImages=await Promise.all(compressed.map(uploadToCloudinary));toast(`تم رفع ${STATE.uploadedImages.length} صورة إلى Cloudinary`,'ok');}else{STATE.uploadedImages=compressed;toast(`تم تجهيز ${STATE.uploadedImages.length} صورة`,'ok');}}
    catch(err){toast(err.message||'تعذر رفع الصور','err')}
  });
  document.getElementById('saveProdBtn').addEventListener('click',async()=>{
    const name=document.getElementById('pName').value.trim(),price=Number(document.getElementById('pPrice').value);
    if(!name||isNaN(price)||price<=0)return toast('أدخل اسم المنتج وسعراً صحيحاً','err');
    const existingProd=STATE.editingId?STATE.products.find(x=>x.id===STATE.editingId):null;
    const imgs=STATE.uploadedImages.length?STATE.uploadedImages:(existingProd?(Array.isArray(existingProd.imgs)&&existingProd.imgs.length?existingProd.imgs:(existingProd.img?[existingProd.img]:[])):[]);
    const payload={
      name,
      cat:document.getElementById('pCat').value,
      price,
      qty:Math.max(0,Number(document.getElementById('pQty').value||0)),
      discount:Math.max(0,Number(document.getElementById('pDiscount').value||0)),
      colors:parseOptionsList(document.getElementById('pColors').value),
      types:parseOptionsList(document.getElementById('pTypes').value),
      sizes:parseOptionsList(document.getElementById('pSizes').value),
      desc:document.getElementById('pDesc').value.trim(),
      featured:document.getElementById('pFeatured').checked,
      imgs,
      img:imgs[0]||''
    };
    try{if(STATE.editingId){await fbPatch(`/products/${STATE.editingId}`,payload);toast('تم تحديث المنتج بنجاح','ok');}else{await fbPost('/products',payload);toast('تمت إضافة المنتج بنجاح','ok');}resetProductForm();await loadProducts();renderAdminProducts();}
    catch(err){toast(err.message,'err')}
  });
  document.getElementById('cancelEditBtn').addEventListener('click',resetProductForm);
  document.getElementById('refreshOrders').addEventListener('click',loadAdminOrders);
  document.getElementById('refreshConfirmedOrders').addEventListener('click',loadAdminOrders);
  document.getElementById('testTgBtn')?.addEventListener('click',testTelegramNotification);
  document.getElementById('saveSet').addEventListener('click',async()=>{
    CONFIG.fb=(document.getElementById('setFb').value.trim()||DEFAULT_FB).replace(/\/+$/,'');CONFIG.cldCloud=document.getElementById('setCldCloud').value.trim();CONFIG.cldPreset=document.getElementById('setCldPreset').value.trim();CONFIG.tgToken=document.getElementById('setTgToken').value.trim();CONFIG.tgChat=document.getElementById('setTgChat').value.trim();const newPass=document.getElementById('setPass').value.trim();if(newPass){CONFIG.passHash=await sha256Hex(newPass);localStorage.setItem('passHash',CONFIG.passHash);document.getElementById('setPass').value='';}
    localStorage.setItem('fb',CONFIG.fb);localStorage.setItem('cldCloud',CONFIG.cldCloud);localStorage.setItem('cldPreset',CONFIG.cldPreset);localStorage.setItem('tgToken',CONFIG.tgToken);localStorage.setItem('tgChat',CONFIG.tgChat);
    try{await fbPut('/settings/telegram',{tgToken:CONFIG.tgToken,tgChat:CONFIG.tgChat});}catch(_){}
    toast('تم حفظ الإعدادات','ok');await loadShipping();await loadProducts();
  });
  document.querySelectorAll('[data-close]').forEach(btn=>btn.addEventListener('click',()=>closeModal(btn.dataset.close)));
  document.querySelectorAll('.modal-overlay').forEach(overlay=>overlay.addEventListener('click',e=>{if(e.target===overlay)overlay.classList.remove('show')}));
}

bindAppEvents();
initLocations();
updateCartBar();
loadShipping().then(updateCheckoutSummary);
syncTelegramConfig().then(()=>{const f=document.getElementById('setFb'),t=document.getElementById('setTgToken'),c=document.getElementById('setTgChat');if(f)f.value=CONFIG.fb;if(t)t.value=CONFIG.tgToken;if(c)c.value=CONFIG.tgChat;});
loadProducts();

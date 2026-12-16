const DEFAULT_FB = "https://beauty-799cf-default-rtdb.europe-west1.firebasedatabase.app";
const DEFAULT_PASS_HASH = "83f1fff90156f8304aa78baad91ddc10b7d35faa7bfd6374760914604b4584bf";
let CONFIG = {
  fb:(localStorage.getItem('fb')||DEFAULT_FB).replace(/\/+$/,''),
  cldCloud:localStorage.getItem('cldCloud')||'',
  cldPreset:localStorage.getItem('cldPreset')||'',
  tgToken:localStorage.getItem('tgToken')||'',
  tgChat:localStorage.getItem('tgChat')||'',
  tgWorkerUrl:(localStorage.getItem('tgWorkerUrl')||'').replace(/\/+$/,''),
  passHash:localStorage.getItem('passHash')||DEFAULT_PASS_HASH
};
let STATE = {
  products:[],orders:[],
  shipping:JSON.parse(localStorage.getItem('anaqa_shipping')||localStorage.getItem('beauty_shipping')||'{}'),
  cart:JSON.parse(localStorage.getItem('anaqa_cart')||localStorage.getItem('beauty_cart')||'[]'),
  cat:'all',search:'',qfilter:'all',selectedProductId:null,editingId:null,uploadedImages:[]
};

async function sha256Hex(str){
  const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(String(str||'')));
  return Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,'0')).join('');
}
function toast(msg,type=''){const d=document.createElement('div');d.className='toast '+type;d.textContent=msg;document.getElementById('toastBox').appendChild(d);setTimeout(()=>d.remove(),3200)}
function fmt(n){return Number(n||0).toLocaleString('ar-DZ')+' دج'}
function esc(s){return String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}
function formatDate(iso){if(!iso)return'—';const d=new Date(iso);return isNaN(d.getTime())?esc(iso):d.toLocaleString('ar-DZ',{dateStyle:'medium',timeStyle:'short'})}
function getEffectivePrice(p){const base=Number(p.price||0),disc=Number(p.discount||0);return(disc>0&&disc<base)?disc:base}
function openModal(id){document.getElementById(id).classList.add('show')}
function closeModal(id){document.getElementById(id).classList.remove('show')}
function toWhatsappPhone(raw){let d=String(raw||'').replace(/\D/g,'');if(!d)return'';if(d.startsWith('00'))d=d.slice(2);if(d.startsWith('0')&&d.length===10)d='213'+d.slice(1);return d}

function fbUrl(path){const clean=String(path||'').startsWith('/')?path:'/'+path;return `${CONFIG.fb}${clean}.json`}
function tagAnaqa(path,data){
  if((path==='/products'||path==='/orders')&&data&&typeof data==='object'&&!Array.isArray(data)){
    return {...data,store:'anaqa'};
  }
  return data;
}
function filterAnaqa(path,raw){
  if((path==='/products'||path==='/orders')&&raw&&typeof raw==='object'&&!Array.isArray(raw)){
    const out={};
    for(const [k,v] of Object.entries(raw)){
      if(v&&typeof v==='object'&&v.store==='anaqa')out[k]=v;
    }
    return Object.keys(out).length?out:null;
  }
  return raw;
}
async function fbGet(path){const r=await fetch(fbUrl(path));if(!r.ok)throw new Error('فشل الاتصال بقاعدة البيانات');const raw=await r.json();return filterAnaqa(path,raw)}
async function fbPost(path,data){const r=await fetch(fbUrl(path),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(tagAnaqa(path,data))});if(!r.ok)throw new Error('فشل حفظ البيانات');return r.json()}
async function fbPatch(path,data){const r=await fetch(fbUrl(path),{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});if(!r.ok)throw new Error('فشل تحديث البيانات');return r.json()}
async function fbPut(path,data){const r=await fetch(fbUrl(path),{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});if(!r.ok)throw new Error('فشل حفظ البيانات');return r.json()}
async function fbDelete(path){const r=await fetch(fbUrl(path),{method:'DELETE'});if(!r.ok)throw new Error('فشل الحذف')}

async function syncTelegramConfig(){
  try{
    const remote=await fbGet('/settings/telegram');
    if(remote&&typeof remote==='object'){
      if(remote.tgWorkerUrl){CONFIG.tgWorkerUrl=String(remote.tgWorkerUrl).trim().replace(/\/+$/,'');localStorage.setItem('tgWorkerUrl',CONFIG.tgWorkerUrl);}
      if(remote.tgToken){CONFIG.tgToken=String(remote.tgToken).trim();localStorage.setItem('tgToken',CONFIG.tgToken);}
      if(remote.tgChat){CONFIG.tgChat=String(remote.tgChat).trim();localStorage.setItem('tgChat',CONFIG.tgChat);}
    }
  }catch(_){}
}

function compressImage(file,maxWidth=900,quality=0.78){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=ev=>{
      const img=new Image();
      img.onload=()=>{
        const scale=Math.min(1,maxWidth/img.width);
        const canvas=document.createElement('canvas');
        canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);
        canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
        resolve(canvas.toDataURL('image/jpeg',quality));
      };
      img.onerror=reject;img.src=ev.target.result;
    };
    reader.onerror=reject;reader.readAsDataURL(file);
  });
}
async function uploadToCloudinary(dataUrl){
  if(!CONFIG.cldCloud||!CONFIG.cldPreset)return dataUrl;
  const fd=new FormData();fd.append('file',dataUrl);fd.append('upload_preset',CONFIG.cldPreset);
  const res=await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(CONFIG.cldCloud)}/image/upload`,{method:'POST',body:fd});
  const data=await res.json();
  if(!res.ok||!data.secure_url)throw new Error(data.error?.message||'فشل رفع الصورة إلى Cloudinary');
  return data.secure_url;
}
async function notifyOwnerTelegram(order){
  await syncTelegramConfig();
  const itemsText=(order.items||[]).map(i=>`• ${i.name}${i.variantText?` [${i.variantText}]`:''} (${i.qty}) - ${fmt(i.subtotal)}`).join('\n');
  const deliveryLabel=order.delivery==='office'?'مكتب / نقطة استلام':'للمنزل';
  const msg=`🛍️ طلب جديد — أناقة للألبسة\n📌 الحالة: ${order.status}\n👤 الاسم: ${order.name}\n📞 الهاتف: ${order.phone}\n📍 الموقع: ${order.wilaya} / ${order.daira} / ${order.baladiya}\n🏠 العنوان: ${order.address}\n🚚 التوصيل: ${deliveryLabel} (${fmt(order.shippingFee)})\n📦 المنتجات:\n${itemsText}\n💰 المجموع الكلي: ${fmt(order.total)}`;
  try{
    if(CONFIG.tgWorkerUrl){
      const res=await fetch(CONFIG.tgWorkerUrl,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:msg})});
      const out=await res.json().catch(()=>({}));
      if(!res.ok||out.ok===false)toast('تنبيه: فشل إرسال إشعار تليغرام عبر Worker','err');
      return;
    }
    const token=(CONFIG.tgToken||'').trim(),chatId=(CONFIG.tgChat||'').trim();
    if(!token||!chatId)return;
    const res=await fetch(`https://api.telegram.org/bot${encodeURIComponent(token)}/sendMessage`,{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:chatId,text:msg})
    });
    const out=await res.json().catch(()=>({}));
    if(!res.ok||out.ok===false)toast('تنبيه: لم يُرسل إشعار تليغرام ('+(out.description||'تحقق من Token/Chat ID')+')','err');
  }catch(_){
    toast('تنبيه: تعذر الاتصال بتليغرام لإرسال الإشعار','err');
  }
}

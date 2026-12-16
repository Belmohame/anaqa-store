(function() {
  try {
    document.getElementById('dzFbShareStyle')?.remove();
    document.querySelectorAll('#dzFbShareWrap, #dzFbPopover, #dzFbToggleBtn').forEach(el => el.remove());

    const style = document.createElement('style');
    style.id = 'dzFbShareStyle';
    style.textContent = `
      .dz-fb-toggle-btn{display:inline-flex;align-items:center;gap:5px;padding:6px 10px;border-radius:9px;border:1px solid rgba(24,119,242,0.35);background:#f0f6ff;color:#1877f2;font-size:11.5px;font-weight:800;cursor:pointer;line-height:1.2;box-sizing:border-box}
      .dz-fb-popover{display:none;position:fixed;left:12px;right:12px;bottom:18px;max-width:380px;margin:0 auto;z-index:100000;background:#fff;border:1px solid #dbeafe;border-radius:14px;padding:12px;box-shadow:0 12px 28px rgba(0,0,0,0.22);box-sizing:border-box;text-align:right}
      .dz-fb-popover.open{display:block}
      .dz-fb-pop-head{display:flex;align-items:center;justify-content:space-between;font-size:12.5px;font-weight:800;color:#111827;margin-bottom:8px}
      .dz-fb-pop-close{border:none;background:#f3f4f6;color:#374151;border-radius:7px;padding:3px 8px;font-size:12px;font-weight:800;cursor:pointer}
      .dz-fb-pop-actions{display:grid;grid-template-columns:1fr auto;gap:8px}
      .dz-fb-pop-share{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:9px 12px;border-radius:10px;border:none;background:#1877f2;color:#fff;font-size:12.5px;font-weight:800;cursor:pointer}
      .dz-fb-pop-open{display:inline-flex;align-items:center;justify-content:center;padding:9px 12px;border-radius:10px;border:1px solid #1877f2;background:#eef5ff;color:#1877f2;font-size:12px;font-weight:800;text-decoration:none}
    `;
    document.head.appendChild(style);

    function buildFacebookPost(p) {
      if (!p) return '';
      const base = Number(p.price || 0);
      const disc = Number(p.discount || 0);
      const hasDiscount = disc > 0 && disc < base;
      const priceLine = hasDiscount
        ? `💰 السعر: ${fmt(disc)} (بدلاً من ${fmt(base)})`
        : `💰 السعر: ${fmt(base)}`;

      const variants = [];
      const colors = typeof parseOptionsList === 'function' ? parseOptionsList(p.colors) : [];
      const types = typeof parseOptionsList === 'function' ? parseOptionsList(p.types) : [];
      const sizes = typeof parseOptionsList === 'function' ? parseOptionsList(p.sizes) : [];
      if (colors.length) variants.push(`🎨 الألوان: ${colors.join('، ')}`);
      if (types.length) variants.push(`✨ الأنواع: ${types.join('، ')}`);
      if (sizes.length) variants.push(`📦 الأحجام: ${sizes.join('، ')}`);

      const storeUrl = window.location.origin + window.location.pathname;
      return [
        `✨ ${p.name || 'منتج مميز'} ✨`,
        p.cat ? `🏷️ القسم: ${p.cat}` : '',
        p.desc ? `\n${String(p.desc).trim()}\n` : '',
        priceLine,
        ...variants,
        `🛒 للطلب عبر المتجر: ${storeUrl}`
      ].filter(Boolean).join('\n');
    }

    async function copyText(text) {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try { await navigator.clipboard.writeText(text); return true; } catch (_) {}
      }
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
      ta.remove();
      return ok;
    }

    function getProductImages(p) {
      if (!p) return [];
      const list = Array.isArray(p.imgs) && p.imgs.length ? p.imgs : (p.img ? [p.img] : []);
      return list.filter(Boolean);
    }

    async function srcToFile(src, index, slug) {
      const res = await fetch(src);
      const blob = await res.blob();
      const mime = blob.type || 'image/jpeg';
      const ext = mime.includes('png') ? 'png' : (mime.includes('webp') ? 'webp' : 'jpg');
      return new File([blob], `${slug || 'product'}-${index + 1}.${ext}`, { type: mime });
    }

    function triggerDownload(src, filename) {
      const a = document.createElement('a');
      a.href = src;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
    }

    function ensurePopover() {
      let pop = document.getElementById('dzFbPopover');
      if (pop) return pop;
      pop = document.createElement('div');
      pop.id = 'dzFbPopover';
      pop.className = 'dz-fb-popover';
      pop.innerHTML = `
        <div class="dz-fb-pop-head">
          <span>مشاركة المنتج لفيسبوك</span>
          <button type="button" class="dz-fb-pop-close" id="dzFbPopClose">✕</button>
        </div>
        <div class="dz-fb-pop-actions">
          <button type="button" class="dz-fb-pop-share" id="dzFbPopShare">
            <span>📤</span>
            <span>مشاركة الصور والمعلومات</span>
          </button>
          <a class="dz-fb-pop-open" href="https://m.facebook.com/" target="_blank" rel="noopener noreferrer">فيسبوك</a>
        </div>
      `;
      document.body.appendChild(pop);

      pop.querySelector('#dzFbPopClose').addEventListener('click', () => pop.classList.remove('open'));
      pop.querySelector('#dzFbPopShare').addEventListener('click', async () => {
        const prod = (typeof STATE !== 'undefined' && Array.isArray(STATE.products))
          ? STATE.products.find(x => String(x.id) === String(STATE.selectedProductId))
          : null;
        if (!prod) {
          if (typeof toast === 'function') toast('افتح منتجاً أولاً لمشاركته', 'err');
          return;
        }
        const postText = buildFacebookPost(prod);
        await copyText(postText);

        const imgSources = getProductImages(prod);
        const files = [];
        for (let i = 0; i < imgSources.length; i++) {
          try { files.push(await srcToFile(imgSources[i], i, 'product')); } catch (_) {}
        }

        if (files.length && navigator.share && (!navigator.canShare || navigator.canShare({ files, text: postText, title: prod.name || 'منتج' }))) {
          try {
            await navigator.share({ title: prod.name || 'منتج', text: postText, files });
            if (typeof toast === 'function') toast('تمت مشاركة الصور والمعلومات بنجاح', 'ok');
            pop.classList.remove('open');
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }

        imgSources.forEach((src, i) => {
          try { triggerDownload(src, `product-${i + 1}.jpg`); } catch (_) {}
        });
        if (typeof toast === 'function') toast('تم نسخ المعلومات وتجهيز صور المنتج لفيسبوك', 'ok');
      });
      return pop;
    }

    document.addEventListener('click', (ev) => {
      const pop = ensurePopover();
      const closeTrigger = ev.target.closest('.close-btn, [data-close], .modal-overlay');
      if (closeTrigger && (!closeTrigger.classList.contains('modal-overlay') || ev.target === closeTrigger)) {
        pop.classList.remove('open');
      }
      const modal = document.getElementById('productModal') || document.querySelector('[id*="detail" i].modal-overlay, [id*="product" i].modal-overlay');
      if (modal && !modal.querySelector('#dzFbToggleBtn')) {
        const closeBtn = modal.querySelector('.close-btn, [data-close], button[aria-label*="close" i]');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'dzFbToggleBtn';
        btn.className = 'dz-fb-toggle-btn';
        btn.innerHTML = '<span>📘</span><span>مشاركة</span>';
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          pop.classList.toggle('open');
        });
        if (closeBtn && closeBtn.parentElement) closeBtn.insertAdjacentElement('afterend', btn);
        else modal.prepend(btn);
      }
    });
  } catch (_) {}
})();

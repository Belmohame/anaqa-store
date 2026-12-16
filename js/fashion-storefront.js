(function() {
  try {
    document.getElementById('dzFashionStyle')?.remove();
    document.getElementById('dzFashionPopover')?.remove();
    document.getElementById('dzFashionInvoiceSheet')?.remove();

    const style = document.createElement('style');
    style.id = 'dzFashionStyle';
    style.textContent = `
      :root {
        --dz-bg: #faf9f7;
        --dz-surface: #ffffff;
        --dz-ink: #18181b;
        --dz-muted: #52525b;
        --dz-accent: #1e293b;
        --dz-accent-soft: #f1f5f9;
        --dz-warm: #b45309;
        --dz-warm-soft: #fef3c7;
        --dz-border: #e4e4e7;
      }

      body {
        background: var(--dz-bg) !important;
        color: var(--dz-ink) !important;
        font-family: system-ui, -apple-system, "Segoe UI", Tahoma, Arial, sans-serif;
      }

      .dz-fashion-hero {
        max-width: 1120px;
        margin: 12px auto 14px;
        padding: 16px 18px;
        border-radius: 16px;
        background: linear-gradient(135deg, #18181b 0%, #27272a 65%, #3f3f46 100%);
        color: #ffffff;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        box-shadow: 0 8px 24px rgba(24, 24, 27, 0.08);
        box-sizing: border-box;
      }

      .dz-fashion-hero-title {
        font-size: 19px;
        font-weight: 800;
        margin: 0 0 4px;
        letter-spacing: 0.2px;
      }

      .dz-fashion-hero-sub {
        font-size: 12.5px;
        color: #e4e4e7;
        margin: 0;
        line-height: 1.5;
      }

      .dz-fashion-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }

      .dz-fashion-pill {
        padding: 5px 10px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.12);
        border: 1px solid rgba(255, 255, 255, 0.18);
        font-size: 11px;
        font-weight: 700;
        color: #ffffff;
      }

      .dz-size-chip-row {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
        margin: 6px 0 8px;
      }

      .dz-size-chip {
        padding: 2px 7px;
        border-radius: 6px;
        border: 1px solid var(--dz-border);
        background: #ffffff;
        color: var(--dz-ink);
        font-size: 10.5px;
        font-weight: 700;
      }

      .dz-fb-toggle-btn {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 6px 10px;
        border-radius: 9px;
        border: 1px solid rgba(24, 119, 242, 0.35);
        background: #f0f6ff;
        color: #1877f2;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
        line-height: 1.2;
        box-sizing: border-box;
      }

      .dz-fb-popover {
        display: none;
        position: fixed;
        left: 12px;
        right: 12px;
        bottom: 18px;
        max-width: 380px;
        margin: 0 auto;
        z-index: 100000;
        background: #ffffff;
        border: 1px solid #dbeafe;
        border-radius: 14px;
        padding: 12px;
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.22);
        box-sizing: border-box;
        text-align: right;
      }

      .dz-fb-popover.open {
        display: block;
      }

      .dz-fb-pop-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 12.5px;
        font-weight: 800;
        color: #111827;
        margin-bottom: 8px;
      }

      .dz-fb-pop-close {
        border: none;
        background: #f3f4f6;
        color: #374151;
        border-radius: 7px;
        padding: 3px 8px;
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
      }

      .dz-fb-pop-actions {
        display: grid;
        grid-template-columns: 1fr auto;
        gap: 8px;
      }

      .dz-fb-pop-share {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 9px 12px;
        border-radius: 10px;
        border: none;
        background: #1877f2;
        color: #ffffff;
        font-size: 12.5px;
        font-weight: 800;
        cursor: pointer;
      }

      .dz-fb-pop-open {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 9px 12px;
        border-radius: 10px;
        border: 1px solid #1877f2;
        background: #eef5ff;
        color: #1877f2;
        font-size: 12px;
        font-weight: 800;
        text-decoration: none;
      }

      #dzFashionInvoiceSheet { display: none; }

      @media print {
        @page {
          size: A4 portrait;
          margin: 10mm;
        }
        body.dz-printing-invoice > *:not(#dzFashionInvoiceSheet) {
          display: none !important;
        }
        #dzFashionInvoiceSheet {
          display: block !important;
          width: 100% !important;
          margin: 0 !important;
          padding: 0 !important;
          background: #ffffff !important;
          color: #111827 !important;
          direction: rtl;
          text-align: right;
          box-sizing: border-box !important;
        }
        .dz-finv-box {
          border: 1px solid #d4d4d8;
          border-radius: 10px;
          padding: 18px 20px;
          background: #ffffff;
        }
        .dz-finv-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding-bottom: 12px;
          margin-bottom: 16px;
          border-bottom: 2px solid #18181b;
          gap: 14px;
        }
        .dz-finv-brand {
          font-size: 21px;
          font-weight: 800;
          color: #18181b;
        }
        .dz-finv-sub {
          font-size: 12px;
          color: #52525b;
          margin-top: 3px;
        }
        .dz-finv-meta {
          text-align: left;
          font-size: 12px;
          color: #3f3f46;
          line-height: 1.65;
        }
        .dz-finv-tag {
          display: inline-block;
          background: #f4f4f5;
          border: 1px solid #d4d4d8;
          color: #18181b;
          font-size: 12px;
          font-weight: 800;
          padding: 2px 10px;
          border-radius: 6px;
          margin-bottom: 4px;
        }
        .dz-finv-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px 18px;
          background: #fafafa;
          border: 1px solid #e4e4e7;
          border-radius: 8px;
          padding: 12px 14px;
          margin-bottom: 16px;
          font-size: 12.5px;
        }
        .dz-finv-full {
          grid-column: 1 / -1;
        }
        .dz-finv-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 16px;
          font-size: 12.5px;
        }
        .dz-finv-table th {
          background: #18181b;
          color: #ffffff;
          padding: 9px 10px;
          text-align: right;
          border: 1px solid #18181b;
          font-weight: 700;
        }
        .dz-finv-table th.center,
        .dz-finv-table td.center {
          text-align: center;
          white-space: nowrap;
        }
        .dz-finv-table td {
          padding: 8px 10px;
          border: 1px solid #e4e4e7;
          vertical-align: middle;
          line-height: 1.5;
        }
        .dz-finv-table tbody tr:nth-child(even) td {
          background: #fafafa;
        }
        .dz-finv-sum-wrap {
          display: flex;
          justify-content: flex-end;
        }
        .dz-finv-sum {
          width: 100%;
          max-width: 340px;
          border: 1px solid #e4e4e7;
          border-radius: 8px;
          overflow: hidden;
        }
        .dz-finv-sum-row {
          display: flex;
          justify-content: space-between;
          padding: 8px 12px;
          font-size: 12.5px;
          border-bottom: 1px solid #e4e4e7;
          background: #ffffff;
        }
        .dz-finv-sum-row:last-child {
          border-bottom: none;
        }
        .dz-finv-sum-total {
          background: #18181b;
          color: #ffffff;
          font-size: 14px;
          font-weight: 800;
          padding: 10px 12px;
        }
        .dz-finv-foot {
          margin-top: 16px;
          padding-top: 10px;
          border-top: 1px solid #e4e4e7;
          text-align: center;
          font-size: 11.5px;
          color: #71717a;
        }
      }
    `;
    document.head.appendChild(style);

    function esc(s) {
      return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function fmtPrice(val) {
      if (typeof fmt === 'function') return fmt(val);
      const num = Math.round(Number(val || 0));
      return `${num.toLocaleString('fr-DZ')} دج`;
    }

    function parseList(raw) {
      if (typeof parseOptionsList === 'function') return parseOptionsList(raw);
      if (Array.isArray(raw)) return raw.filter(Boolean).map(String);
      if (!raw) return [];
      return String(raw).split(/[,،|]/).map(s => s.trim()).filter(Boolean);
    }

    function applyFashionBranding() {
      const brandNodes = document.querySelectorAll('h1, .brand-title, .store-name, .logo');
      brandNodes.forEach((el) => {
        const txt = (el.textContent || '').trim();
        if (/beauty\s*make\s*up|jewelry\s*&\s*cosmetics|تجميل|مكياج/i.test(txt)) {
          el.textContent = 'أناقة للألبسة';
        }
      });

      document.querySelectorAll('input[type="search"], input[placeholder*="ابحث" i], input[placeholder*="بحث" i]').forEach((inp) => {
        inp.placeholder = 'ابحث عن فستان، معطف، قميص، بنطال أو طقم...';
      });

      const fashionCategories = [
        'الكل',
        'رجالي',
        'نسائي',
        'أطفال',
        'فساتين وعبايات',
        'أطقم وقمصان',
        'بناطيل ومعاطف',
        'إكسسوارات أزياء'
      ];

      document.querySelectorAll('button, a, .cat-btn, .category-btn, .chip').forEach((el) => {
        const t = (el.textContent || '').trim();
        if (/مكياج/i.test(t)) el.textContent = 'نسائي';
        else if (/عناية\s*بالبشرة/i.test(t)) el.textContent = 'رجالي';
        else if (/عطور/i.test(t)) el.textContent = 'أطفال';
        else if (/إكسسوارات/i.test(t)) el.textContent = 'فساتين وعبايات';
      });

      if (!document.getElementById('dzFashionHero') && document.body) {
        const hero = document.createElement('section');
        hero.id = 'dzFashionHero';
        hero.className = 'dz-fashion-hero';
        hero.innerHTML = `
          <div>
            <h2 class="dz-fashion-hero-title">تشكيلة ألبسة مختارة بعناية</h2>
            <p class="dz-fashion-hero-sub">تصاميم عصرية وخامات مريحة للمواسم والمناسبات اليومية مع توصيل إلى 58 ولاية</p>
          </div>
          <div class="dz-fashion-pills">
            ${fashionCategories.slice(1, 5).map(c => `<span class="dz-fashion-pill">${esc(c)}</span>`).join('')}
          </div>
        `;
        const mainAnchor = document.querySelector('main, #app, .container, .products-grid') || document.body.firstElementChild;
        if (mainAnchor && mainAnchor.parentElement) {
          mainAnchor.parentElement.insertBefore(hero, mainAnchor);
        } else {
          document.body.prepend(hero);
        }
      }
    }

    function buildFashionPost(p) {
      if (!p) return '';
      const base = Number(p.price || 0);
      const disc = Number(p.discount || 0);
      const hasDisc = disc > 0 && disc < base;
      const priceLine = hasDisc
        ? `💰 السعر: ${fmtPrice(disc)} (بدلاً من ${fmtPrice(base)})`
        : `💰 السعر: ${fmtPrice(base)}`;

      const sizes = parseList(p.sizes);
      const colors = parseList(p.colors);
      const types = parseList(p.types);

      const details = [];
      if (sizes.length) details.push(`📏 المقاسات المتوفرة: ${sizes.join(' • ')}`);
      if (colors.length) details.push(`🎨 الألوان: ${colors.join('، ')}`);
      if (types.length) details.push(`🧵 الخامة / الموديل: ${types.join('، ')}`);

      const storeUrl = window.location.origin + window.location.pathname;
      return [
        `👗 ${p.name || 'قطعة أزياء مميزة'}`,
        p.cat ? `🏷️ القسم: ${p.cat}` : '',
        p.desc ? `\n${String(p.desc).trim()}\n` : '',
        priceLine,
        ...details,
        `🛍️ للطلب مباشرة من المتجر: ${storeUrl}`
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
      const arr = Array.isArray(p.imgs) && p.imgs.length ? p.imgs : (p.img ? [p.img] : []);
      return arr.filter(Boolean);
    }

    async function srcToFile(src, idx) {
      const res = await fetch(src);
      const blob = await res.blob();
      const mime = blob.type || 'image/jpeg';
      const ext = mime.includes('png') ? 'png' : (mime.includes('webp') ? 'webp' : 'jpg');
      return new File([blob], `fashion-item-${idx + 1}.${ext}`, { type: mime });
    }

    function ensureSharePopover() {
      let pop = document.getElementById('dzFashionPopover');
      if (pop) return pop;

      pop = document.createElement('div');
      pop.id = 'dzFashionPopover';
      pop.className = 'dz-fb-popover';
      pop.innerHTML = `
        <div class="dz-fb-pop-head">
          <span>مشاركة القطعة لفيسبوك</span>
          <button type="button" class="dz-fb-pop-close" id="dzPopClose">✕</button>
        </div>
        <div class="dz-fb-pop-actions">
          <button type="button" class="dz-fb-pop-share" id="dzPopShareAll">
            <span>📤</span>
            <span>مشاركة الصور والمعلومات</span>
          </button>
          <a class="dz-fb-pop-open" href="https://m.facebook.com/" target="_blank" rel="noopener noreferrer">فيسبوك</a>
        </div>
      `;
      document.body.appendChild(pop);

      pop.querySelector('#dzPopClose').addEventListener('click', () => pop.classList.remove('open'));
      pop.querySelector('#dzPopShareAll').addEventListener('click', async () => {
        const prod = (typeof STATE !== 'undefined' && Array.isArray(STATE.products))
          ? STATE.products.find(x => String(x.id) === String(STATE.selectedProductId))
          : null;
        if (!prod) {
          if (typeof toast === 'function') toast('افتح قطعة أولاً لمشاركتها', 'err');
          return;
        }
        const postText = buildFashionPost(prod);
        await copyText(postText);

        const sources = getProductImages(prod);
        const files = [];
        for (let i = 0; i < sources.length; i++) {
          try { files.push(await srcToFile(sources[i], i)); } catch (_) {}
        }

        if (files.length && navigator.share && (!navigator.canShare || navigator.canShare({ files, text: postText, title: prod.name || 'قطعة أزياء' }))) {
          try {
            await navigator.share({ title: prod.name || 'قطعة أزياء', text: postText, files });
            if (typeof toast === 'function') toast('تمت مشاركة الصور والمعلومات بنجاح', 'ok');
            pop.classList.remove('open');
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }

        sources.forEach((src, i) => {
          try {
            const a = document.createElement('a');
            a.href = src;
            a.download = `fashion-item-${i + 1}.jpg`;
            document.body.appendChild(a);
            a.click();
            a.remove();
          } catch (_) {}
        });
        if (typeof toast === 'function') toast('تم نسخ المعلومات وتجهيز الصور للمشاركة', 'ok');
      });

      return pop;
    }

    function stripIcons(str) {
      return String(str || '')
        .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}✓✔✖✕❌🗑🖨💬🔄📝📦📋]/gu, '')
        .replace(/^[\s•\-*–—:：]+/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    }

    function isNoiseLine(line) {
      if (!line || line.length < 2) return true;
      return [
        /تأكيد\s*الطلب/i,
        /تأكيد\s*للزبون/i,
        /إرجاع\s*لقيد\s*التأكيد/i,
        /فاتورة\s*للطباعة/i,
        /طباعة\s*الفاتورة/i,
        /حفظ\s*PDF/i,
        /تحديث\s*قائمة/i,
        /حذف/i,
        /حفظ\s*الملاحظة/i,
        /ملاحظة\s*التتبع/i,
        /لوحة\s*الإدارة/i,
        /المنتجات\s*الطلبات/i,
        /الطلبات\s*المؤكدة/i,
        /^الطلبات$/i,
        /^المنتجات$/i,
        /^قيد\s*التأكيد$/i,
        /^مؤكد$/i
      ].some(rx => rx.test(line));
    }

    function parseNum(str) {
      const m = String(str || '').replace(/\s+/g, '').match(/(\d[\d.,]*)/);
      if (!m) return 0;
      const cleaned = m[1].replace(/\.(?=\d{3}(\D|$))/g, '').replace(/,/g, '.');
      const v = parseFloat(cleaned);
      return Number.isFinite(v) ? v : 0;
    }

    function parseItem(line) {
      let specs = '';
      let rest = line;
      const br = rest.match(/\[([^\]]+)\]/);
      if (br) {
        specs = br[1].trim();
        rest = rest.replace(br[0], '').trim();
      }
      let qty = '1';
      let lineTotal = '';
      let name = rest;
      const qm = rest.match(/^(.*?)\s*[×x]\s*(\d+)\s*(?:\(([^)]+)\))?$/i);
      if (qm) {
        name = qm[1].trim();
        qty = qm[2].trim();
        if (qm[3]) lineTotal = qm[3].trim();
      } else {
        const pm = rest.match(/^(.*?)\s*\(([^)]*دج[^)]*)\)$/i);
        if (pm) {
          name = pm[1].trim();
          lineTotal = pm[2].trim();
        }
      }
      return {
        name: name || line,
        specs: specs || 'قياسي',
        qty,
        totalStr: lineTotal || '—',
        totalNum: parseNum(lineTotal)
      };
    }

    function cleanupInvoiceSheet() {
      document.body.classList.remove('dz-printing-invoice');
      document.getElementById('dzFashionInvoiceSheet')?.remove();
    }

    function printFashionInvoice(btn) {
      cleanupInvoiceSheet();
      const card =
        btn?.closest('.order-card, .admin-order-card, .order-item, [class*="order-card" i], [class*="order" i]') ||
        btn?.closest('.modal-card, .modal-content') ||
        Array.from(document.querySelectorAll('div')).find(el => {
          const t = el.textContent || '';
          return /فاتورة\s*للطباعة|طباعة\s*الفاتورة/i.test(t) && t.length > 30 && t.length < 2500;
        }) ||
        null;

      const lines = (card?.innerText || '')
        .split('\n')
        .map(stripIcons)
        .filter(l => !isNoiseLine(l));

      let customerName = '';
      let customerPhone = '';
      let addressText = '';
      let deliveryType = '';
      let deliveryFeeStr = '';
      let totalStr = '';
      const items = [];
      const notes = [];

      lines.forEach((line) => {
        if (!customerName && !customerPhone && (/0[567]\d{8}/.test(line) || /\s*[—-]\s*0\d{8,9}/.test(line))) {
          const pm = line.match(/(0[567]\d{8}|\b0\d{8,9}\b)/);
          if (pm) customerPhone = pm[1];
          customerName = line.replace(pm ? pm[0] : '', '').replace(/[—\-|]+$/g, '').trim() || 'زبون';
          return;
        }
        if (/توصيل\s*:|مكتب|منزل/i.test(line) && /دج/i.test(line)) {
          const fm = line.match(/توصيل\s*:\s*([\d.,\s]+دج)/i);
          if (fm) deliveryFeeStr = fm[1].trim();
          const tm = line.match(/(توصيل\s*للمكتب|توصيل\s*للمنزل|مكتب|منزل)/i);
          if (tm) deliveryType = tm[1].trim();
          addressText = line.split('(')[0].trim() || addressText;
          return;
        }
        if (/^[\d.,]+\s*دج$/i.test(line)) {
          if (!totalStr) totalStr = line;
          return;
        }
        if (/×|\bx\b/i.test(line) || /\(\s*\d[\d.,]*\s*دج\s*\)/i.test(line)) {
          items.push(parseItem(line));
          return;
        }
        if (/\/|شارع|حي|بلدية|دائرة|ولاية|عنوان/i.test(line) && !addressText) {
          addressText = line;
        } else {
          notes.push(line);
        }
      });

      const itemsSum = items.reduce((s, x) => s + x.totalNum, 0);
      const feeNum = parseNum(deliveryFeeStr);
      const grandNum = totalStr ? parseNum(totalStr) : (itemsSum + feeNum);

      const now = new Date();
      const invCode = `FSH-${String(now.getFullYear()).slice(-2)}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${Math.floor(100 + Math.random() * 900)}`;

      const rowsHtml = items.length
        ? items.map((it, i) => `
            <tr>
              <td class="center">${i + 1}</td>
              <td><strong>${esc(it.name)}</strong></td>
              <td>${esc(it.specs)}</td>
              <td class="center">${esc(it.qty)}</td>
              <td class="center"><strong>${esc(it.totalStr)}</strong></td>
            </tr>
          `).join('')
        : `<tr><td colspan="5" class="center">لا توجد قطع مسجلة</td></tr>`;

      const sheet = document.createElement('div');
      sheet.id = 'dzFashionInvoiceSheet';
      sheet.innerHTML = `
        <div class="dz-finv-box">
          <div class="dz-finv-top">
            <div>
              <div class="dz-finv-brand">أناقة للألبسة</div>
              <div class="dz-finv-sub">متجر ألبسة وموضة</div>
            </div>
            <div class="dz-finv-meta">
              <div class="dz-finv-tag">فاتورة طلب ألبسة</div>
              <div><strong>رقم الفاتورة:</strong> ${esc(invCode)}</div>
              <div><strong>التاريخ:</strong> ${esc(now.toLocaleDateString('ar-DZ'))} — ${esc(now.toLocaleTimeString('ar-DZ', { hour: '2-digit', minute: '2-digit' }))}</div>
            </div>
          </div>

          <div class="dz-finv-grid">
            <div><strong>الزبون:</strong> ${esc(customerName || '—')}</div>
            <div><strong>الهاتف:</strong> ${esc(customerPhone || '—')}</div>
            <div><strong>طريقة التوصيل:</strong> ${esc(deliveryType || '—')}</div>
            <div><strong>مصاريف التوصيل:</strong> ${esc(deliveryFeeStr || fmtPrice(feeNum))}</div>
            <div class="dz-finv-full"><strong>الولاية / البلدية / العنوان:</strong> ${esc(addressText || '—')}</div>
            ${notes.length ? `<div class="dz-finv-full"><strong>ملاحظات:</strong> ${esc(notes.join(' | '))}</div>` : ''}
          </div>

          <table class="dz-finv-table">
            <thead>
              <tr>
                <th class="center">#</th>
                <th>القطعة</th>
                <th>المقاس / اللون / التفاصيل</th>
                <th class="center">الكمية</th>
                <th class="center">المجموع</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>

          <div class="dz-finv-sum-wrap">
            <div class="dz-finv-sum">
              <div class="dz-finv-sum-row">
                <span>مجموع الألبسة</span>
                <strong>${esc(itemsSum > 0 ? fmtPrice(itemsSum) : '—')}</strong>
              </div>
              <div class="dz-finv-sum-row">
                <span>مصاريف التوصيل</span>
                <strong>${esc(deliveryFeeStr || fmtPrice(feeNum))}</strong>
              </div>
              <div class="dz-finv-sum-row dz-finv-sum-total">
                <span>الإجمالي المستحق</span>
                <span>${esc(grandNum > 0 ? fmtPrice(grandNum) : (totalStr || '—'))}</span>
              </div>
            </div>
          </div>

          <div class="dz-finv-foot">
            شكراً لاختياركم أناقة للألبسة • يرجى التأكد من المقاس والقطعة عند الاستلام
          </div>
        </div>
      `;

      document.body.appendChild(sheet);
      document.body.classList.add('dz-printing-invoice');

      setTimeout(() => {
        window.print();
        setTimeout(cleanupInvoiceSheet, 1500);
      }, 120);
    }

    window.addEventListener('afterprint', cleanupInvoiceSheet);

    document.addEventListener('click', (ev) => {
      const pop = ensureSharePopover();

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

      const printBtn = ev.target.closest('button, a');
      if (printBtn) {
        const label = (printBtn.textContent || '').trim();
        if (/فاتورة\s*للطباعة|طباعة\s*الفاتورة|حفظ\s*PDF/i.test(label)) {
          ev.preventDefault();
          ev.stopPropagation();
          if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation();
          printFashionInvoice(printBtn);
        }
      }
    }, true);

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', applyFashionBranding);
    } else {
      applyFashionBranding();
    }
  } catch (_) {}
})();

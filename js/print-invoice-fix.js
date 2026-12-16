(function() {
  try {
    document.getElementById('dzInvoicePrintStyle')?.remove();
    document.getElementById('dzPrintableInvoiceSheet')?.remove();

    const style = document.createElement('style');
    style.id = 'dzInvoicePrintStyle';
    style.textContent = `
      #dzPrintableInvoiceSheet { display: none; }
      @media print {
        @page {
          size: A4 portrait;
          margin: 10mm;
        }
        body.dz-printing-sheet > *:not(#dzPrintableInvoiceSheet) {
          display: none !important;
        }
        #dzPrintableInvoiceSheet {
          display: block !important;
          width: 100% !important;
          margin: 0 !important;
          padding: 0 !important;
          background: #ffffff !important;
          color: #111827 !important;
          direction: rtl;
          text-align: right;
          box-sizing: border-box !important;
          font-family: system-ui, -apple-system, "Segoe UI", Tahoma, Arial, sans-serif;
        }
        .dz-inv-sheet {
          border: 1px solid #d1d5db;
          border-radius: 10px;
          padding: 18px 20px;
          background: #ffffff;
        }
        .dz-inv-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding-bottom: 14px;
          margin-bottom: 16px;
          border-bottom: 2px solid #831843;
          gap: 16px;
        }
        .dz-inv-brand {
          font-size: 21px;
          font-weight: 800;
          color: #831843;
          line-height: 1.25;
        }
        .dz-inv-tagline {
          font-size: 12px;
          color: #6b7280;
          margin-top: 3px;
        }
        .dz-inv-doc-meta {
          text-align: left;
          font-size: 12px;
          color: #374151;
          line-height: 1.65;
        }
        .dz-inv-doc-title {
          display: inline-block;
          font-size: 13px;
          font-weight: 800;
          color: #831843;
          background: #fdf2f8;
          border: 1px solid #fbcfe8;
          padding: 2px 10px;
          border-radius: 6px;
          margin-bottom: 4px;
        }
        .dz-inv-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px 18px;
          background: #f9fafb;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 12px 14px;
          margin-bottom: 18px;
        }
        .dz-inv-field {
          font-size: 12.5px;
          line-height: 1.55;
        }
        .dz-inv-field-full {
          grid-column: 1 / -1;
        }
        .dz-inv-label {
          color: #6b7280;
          font-weight: 700;
          margin-left: 4px;
        }
        .dz-inv-val {
          color: #111827;
          font-weight: 700;
        }
        .dz-inv-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 16px;
          font-size: 12.5px;
        }
        .dz-inv-table thead th {
          background: #831843;
          color: #ffffff;
          font-weight: 700;
          padding: 9px 10px;
          text-align: right;
          border: 1px solid #831843;
        }
        .dz-inv-table thead th.num-col,
        .dz-inv-table tbody td.num-col {
          text-align: center;
          white-space: nowrap;
        }
        .dz-inv-table tbody td {
          padding: 9px 10px;
          border: 1px solid #e5e7eb;
          color: #111827;
          vertical-align: middle;
          line-height: 1.5;
        }
        .dz-inv-table tbody tr:nth-child(even) td {
          background: #fafafa;
        }
        .dz-inv-totals-wrap {
          display: flex;
          justify-content: flex-end;
        }
        .dz-inv-totals {
          width: 100%;
          max-width: 340px;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          overflow: hidden;
        }
        .dz-inv-tot-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 8px 12px;
          font-size: 12.5px;
          border-bottom: 1px solid #e5e7eb;
          background: #ffffff;
        }
        .dz-inv-tot-row:last-child {
          border-bottom: none;
        }
        .dz-inv-tot-grand {
          background: #fdf2f8;
          color: #831843;
          font-size: 14.5px;
          font-weight: 800;
          padding: 10px 12px;
        }
        .dz-inv-foot {
          margin-top: 18px;
          padding-top: 10px;
          border-top: 1px solid #e5e7eb;
          text-align: center;
          font-size: 11.5px;
          color: #6b7280;
        }
      }
    `;
    document.head.appendChild(style);

    function cleanupSheet() {
      document.body.classList.remove('dz-printing-sheet');
      document.getElementById('dzPrintableInvoiceSheet')?.remove();
    }

    function esc(s) {
      return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function stripIcons(str) {
      return String(str || '')
        .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}✓✔✖✕❌🗑🖨💬🔄📝📦📋]/gu, '')
        .replace(/^[\s•\-*–—:：]+/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    }

    function isUiNoise(line) {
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

    function extractCard(btn) {
      return (
        btn?.closest('.order-card, .admin-order-card, .order-item, [class*="order-card" i], [class*="order" i]') ||
        btn?.closest('.modal-card, .modal-content') ||
        Array.from(document.querySelectorAll('div')).find(el => {
          const t = el.textContent || '';
          return /فاتورة\s*للطباعة|طباعة\s*الفاتورة/i.test(t) && t.length > 30 && t.length < 2500;
        }) ||
        null
      );
    }

    function parseNum(str) {
      const m = String(str || '').replace(/\s+/g, '').match(/(\d[\d.,]*)/);
      if (!m) return 0;
      const cleaned = m[1].replace(/\.(?=\d{3}(\D|$))/g, '').replace(/,/g, '.');
      const val = parseFloat(cleaned);
      return Number.isFinite(val) ? val : 0;
    }

    function formatDzd(n) {
      const rounded = Math.round(Number(n || 0));
      return `${rounded.toLocaleString('fr-DZ')} دج`;
    }

    function parseItemLine(line) {
      let specs = '';
      let mainPart = line;

      const bracketMatch = mainPart.match(/\[([^\]]+)\]/);
      if (bracketMatch) {
        specs = bracketMatch[1].trim();
        mainPart = mainPart.replace(bracketMatch[0], '').trim();
      }

      let qty = '1';
      let lineTotalStr = '';
      let name = mainPart;

      const qtyMatch = mainPart.match(/^(.*?)\s*[×x]\s*(\d+)\s*(?:\(([^)]+)\))?$/i);
      if (qtyMatch) {
        name = qtyMatch[1].trim();
        qty = qtyMatch[2].trim();
        if (qtyMatch[3]) lineTotalStr = qtyMatch[3].trim();
      } else {
        const priceMatch = mainPart.match(/^(.*?)\s*\(([^)]*دج[^)]*)\)$/i);
        if (priceMatch) {
          name = priceMatch[1].trim();
          lineTotalStr = priceMatch[2].trim();
        }
      }

      return {
        name: name || line,
        specs: specs || '—',
        qty,
        totalStr: lineTotalStr || '—',
        totalNum: parseNum(lineTotalStr)
      };
    }

    function parseOrder(card) {
      const lines = (card?.innerText || '')
        .split('\n')
        .map(stripIcons)
        .filter(l => !isUiNoise(l));

      let customerName = '';
      let customerPhone = '';
      let locationText = '';
      let deliveryType = '';
      let deliveryFeeStr = '';
      let totalStr = '';
      const items = [];
      const notes = [];

      lines.forEach((line) => {
        if (!customerName && !customerPhone && (/0[567]\d{8}/.test(line) || /\s*[—-]\s*0\d{8,9}/.test(line))) {
          const phoneMatch = line.match(/(0[567]\d{8}|\b0\d{8,9}\b)/);
          if (phoneMatch) customerPhone = phoneMatch[1];
          const namePart = line.replace(phoneMatch ? phoneMatch[0] : '', '').replace(/[—\-|]+$/g, '').trim();
          customerName = namePart || 'زبون';
          return;
        }

        if (/توصيل\s*:|مكتب|منزل/i.test(line) && /دج/i.test(line)) {
          const feeMatch = line.match(/توصيل\s*:\s*([\d.,\s]+دج)/i);
          if (feeMatch) deliveryFeeStr = feeMatch[1].trim();
          const typeMatch = line.match(/(توصيل\s*للمكتب|توصيل\s*للمنزل|مكتب|منزل)/i);
          if (typeMatch) deliveryType = typeMatch[1].trim();
          const beforeParen = line.split('(')[0].trim();
          if (beforeParen) locationText = beforeParen;
          return;
        }

        if (/^[\d.,]+\s*دج$/i.test(line)) {
          if (!totalStr) totalStr = line;
          return;
        }

        if (/×|\bx\b/i.test(line) || /\(\s*\d[\d.,]*\s*دج\s*\)/i.test(line)) {
          items.push(parseItemLine(line));
          return;
        }

        if (/\/|شارع|حي|بلدية|دائرة|ولاية|عنوان/i.test(line) && !locationText) {
          locationText = line;
        } else {
          notes.push(line);
        }
      });

      const itemsSum = items.reduce((acc, it) => acc + it.totalNum, 0);
      const feeNum = parseNum(deliveryFeeStr);
      const grandNum = totalStr ? parseNum(totalStr) : (itemsSum + feeNum);

      return {
        customerName,
        customerPhone,
        locationText,
        deliveryType,
        deliveryFeeStr: deliveryFeeStr || (feeNum ? formatDzd(feeNum) : '0 دج'),
        itemsSumStr: itemsSum > 0 ? formatDzd(itemsSum) : '—',
        grandTotalStr: grandNum > 0 ? formatDzd(grandNum) : (totalStr || '—'),
        items,
        notes
      };
    }

    function printInvoice(btn) {
      cleanupSheet();
      const card = extractCard(btn);
      const data = parseOrder(card);

      const storeTitle =
        document.querySelector('h1, .brand-title, .store-name')?.textContent?.trim() || 'أناقة للألبسة';
      const now = new Date();
      const dateStr = now.toLocaleDateString('ar-DZ');
      const timeStr = now.toLocaleTimeString('ar-DZ', { hour: '2-digit', minute: '2-digit' });
      const invoiceCode = `INV-${String(now.getFullYear()).slice(-2)}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${Math.floor(100 + Math.random() * 900)}`;

      const tableRows = data.items.length
        ? data.items.map((it, idx) => `
            <tr>
              <td class="num-col">${idx + 1}</td>
              <td><strong>${esc(it.name)}</strong></td>
              <td>${esc(it.specs)}</td>
              <td class="num-col">${esc(it.qty)}</td>
              <td class="num-col"><strong>${esc(it.totalStr)}</strong></td>
            </tr>
          `).join('')
        : `<tr><td colspan="5" style="text-align:center;color:#6b7280;">لا توجد منتجات في هذا الطلب</td></tr>`;

      const sheet = document.createElement('div');
      sheet.id = 'dzPrintableInvoiceSheet';
      sheet.innerHTML = `
        <div class="dz-inv-sheet">
          <div class="dz-inv-header">
            <div>
              <div class="dz-inv-brand">${esc(storeTitle)}</div>
              <div class="dz-inv-tagline">مستلزمات التجميل والعناية الشخصية</div>
            </div>
            <div class="dz-inv-doc-meta">
              <div class="dz-inv-doc-title">فاتورة طلب</div>
              <div><strong>المرجع:</strong> ${esc(invoiceCode)}</div>
              <div><strong>التاريخ:</strong> ${esc(dateStr)} — ${esc(timeStr)}</div>
            </div>
          </div>

          <div class="dz-inv-grid">
            <div class="dz-inv-field">
              <span class="dz-inv-label">الزبون:</span>
              <span class="dz-inv-val">${esc(data.customerName || '—')}</span>
            </div>
            <div class="dz-inv-field">
              <span class="dz-inv-label">الهاتف:</span>
              <span class="dz-inv-val">${esc(data.customerPhone || '—')}</span>
            </div>
            <div class="dz-inv-field">
              <span class="dz-inv-label">نوع التوصيل:</span>
              <span class="dz-inv-val">${esc(data.deliveryType || '—')}</span>
            </div>
            <div class="dz-inv-field">
              <span class="dz-inv-label">مصاريف التوصيل:</span>
              <span class="dz-inv-val">${esc(data.deliveryFeeStr)}</span>
            </div>
            <div class="dz-inv-field dz-inv-field-full">
              <span class="dz-inv-label">العنوان والمنطقة:</span>
              <span class="dz-inv-val">${esc(data.locationText || '—')}</span>
            </div>
            ${data.notes.length ? `
              <div class="dz-inv-field dz-inv-field-full">
                <span class="dz-inv-label">ملاحظات:</span>
                <span class="dz-inv-val">${esc(data.notes.join(' | '))}</span>
              </div>
            ` : ''}
          </div>

          <table class="dz-inv-table">
            <thead>
              <tr>
                <th class="num-col">#</th>
                <th>المنتج</th>
                <th>المواصفات</th>
                <th class="num-col">الكمية</th>
                <th class="num-col">المجموع</th>
              </tr>
            </thead>
            <tbody>${tableRows}</tbody>
          </table>

          <div class="dz-inv-totals-wrap">
            <div class="dz-inv-totals">
              <div class="dz-inv-tot-row">
                <span>مجموع المنتجات</span>
                <strong>${esc(data.itemsSumStr)}</strong>
              </div>
              <div class="dz-inv-tot-row">
                <span>مصاريف التوصيل</span>
                <strong>${esc(data.deliveryFeeStr)}</strong>
              </div>
              <div class="dz-inv-tot-row dz-inv-tot-grand">
                <span>الإجمالي المستحق</span>
                <span>${esc(data.grandTotalStr)}</span>
              </div>
            </div>
          </div>

          <div class="dz-inv-foot">
            شكراً لتسوقكم من ${esc(storeTitle)} — هذه الفاتورة صادرة إلكترونياً عن نظام الطلبات
          </div>
        </div>
      `;

      document.body.appendChild(sheet);
      document.body.classList.add('dz-printing-sheet');

      setTimeout(() => {
        window.print();
        setTimeout(cleanupSheet, 1500);
      }, 120);
    }

    window.addEventListener('afterprint', cleanupSheet);

    document.addEventListener('click', (ev) => {
      const btn = ev.target.closest('button, a');
      if (!btn) return;
      const label = (btn.textContent || '').trim();
      if (/فاتورة\s*للطباعة|طباعة\s*الفاتورة|حفظ\s*PDF/i.test(label)) {
        ev.preventDefault();
        ev.stopPropagation();
        if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation();
        printInvoice(btn);
      }
    }, true);
  } catch (_) {}
})();

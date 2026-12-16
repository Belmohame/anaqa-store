document.addEventListener('DOMContentLoaded', () => {
  try {
    const style = document.createElement('style');
    style.textContent = `
      .dz-checkout-card{background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:16px;margin:12px 0;box-shadow:0 4px 16px rgba(0,0,0,.04);width:100%;max-width:100%;box-sizing:border-box}
      .dz-field{margin-bottom:14px;width:100%;box-sizing:border-box}
      .dz-field label{display:block;font-size:13px;font-weight:700;color:#1f2937;margin-bottom:6px;text-align:right}
      .dz-field input,.dz-field select{width:100%;max-width:100%;padding:11px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:14px;background:#fff;color:#111827;box-sizing:border-box}
      .dz-field input:focus,.dz-field select:focus{outline:none;border-color:#7f1d3b;box-shadow:0 0 0 3px rgba(127,29,59,.1)}
      .dz-phone-error-input{border-color:#dc2626 !important;background:#fef2f2 !important;box-shadow:0 0 0 3px rgba(220,38,38,.12) !important}
      .dz-phone-alert{margin-top:6px;padding:7px 10px;border-radius:8px;background:#fef2f2;border:1px solid #fecaca;color:#b91c1c;font-size:12px;font-weight:800;text-align:right;display:none}
      .dz-phone-alert.show{display:block}
      .dz-qty-box{display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box}
      .dz-qty-btn{width:42px;height:42px;border:1px solid #d1d5db;border-radius:10px;background:#f9fafb;color:#111827;font-size:18px;font-weight:800;cursor:pointer;flex-shrink:0}
      .dz-qty-box input{text-align:center;font-weight:700;flex:1;min-width:0}
      #dzDeliveryMode.dz-delivery-row{grid-column:1 / -1 !important;display:grid !important;grid-template-columns:1fr 1fr !important;gap:10px !important;margin:6px 0 14px 0 !important;width:100% !important;max-width:100% !important;box-sizing:border-box !important;float:none !important;position:static !important;clear:both !important}
      .dz-delivery-btn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:60px;padding:8px 8px;border:1.5px solid #e5e7eb;border-radius:12px;background:#f9fafb;color:#374151;font-weight:700;font-size:12px;cursor:pointer;width:100%;box-sizing:border-box;text-align:center;transition:all .15s ease}
      .dz-delivery-btn .dz-ico{font-size:15px;line-height:1}
      .dz-delivery-btn small{font-size:11px;font-weight:800;opacity:.92;direction:ltr;unicode-bidi:isolate}
      .dz-delivery-btn.active{border-color:#7f1d3b;background:#fdf2f5;color:#7f1d3b;box-shadow:0 2px 8px rgba(127,29,59,.07)}
      #dzOrderSummary{display:none !important}
      .dz-submit-btn{width:100%;padding:14px 16px;border:none;border-radius:12px;background:#7f1d3b;color:#fff;font-size:16px;font-weight:800;cursor:pointer;margin-top:10px;box-sizing:border-box}
      .dz-submit-btn:hover{background:#66152e}
    `;
    document.head.appendChild(style);

    document.getElementById('dzOrderSummary')?.remove();
    document.getElementById('dzColorField')?.remove();
    document.querySelectorAll('label').forEach(lbl => {
      if (/اللون\s*\/\s*الدرجة/i.test(lbl.textContent || '')) {
        lbl.closest('.dz-field, .form-group, .field, div')?.remove();
      }
    });

    const form = document.querySelector('#checkoutForm, form[id*="order" i], form[class*="checkout" i]');
    if (!form) return;

    form.classList.add('dz-checkout-card');

    // قصر حقل رقم الهاتف على 10 أرقام كحد أقصى أثناء الإدخال واللصق
    const phoneInput = form.querySelector('input[type="tel"], input[name*="phone" i], input[id*="phone" i], input[placeholder*="هاتف" i]');
    let phoneAlert = document.getElementById('dzPhoneLimitAlert');
    let alertTimer = null;

    const showCapNotice = (hadExtra) => {
      if (!phoneAlert) {
        phoneAlert = document.createElement('div');
        phoneAlert.id = 'dzPhoneLimitAlert';
        phoneAlert.className = 'dz-phone-alert';
        phoneInput.insertAdjacentElement('afterend', phoneAlert);
      }
      if (hadExtra) {
        phoneInput.classList.add('dz-phone-error-input');
        phoneAlert.textContent = 'الحد الأقصى لرقم الهاتف هو 10 أرقام فقط.';
        phoneAlert.classList.add('show');
        clearTimeout(alertTimer);
        alertTimer = setTimeout(() => {
          phoneInput.classList.remove('dz-phone-error-input');
          phoneAlert.classList.remove('show');
        }, 2500);
      } else {
        phoneInput.classList.remove('dz-phone-error-input');
        phoneAlert.textContent = '';
        phoneAlert.classList.remove('show');
      }
    };

    const enforceTenDigits = () => {
      if (!phoneInput) return true;
      phoneInput.setAttribute('maxlength', '10');
      phoneInput.setAttribute('inputmode', 'numeric');
      const rawDigits = String(phoneInput.value || '').replace(/\D/g, '');
      const hadExtra = rawDigits.length > 10;
      const capped = rawDigits.slice(0, 10);
      if (phoneInput.value !== capped) {
        phoneInput.value = capped;
      }
      showCapNotice(hadExtra);
      return capped.length <= 10;
    };

    if (phoneInput) {
      enforceTenDigits();
      phoneInput.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const allowedKeys = ['Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'];
        if (allowedKeys.includes(e.key)) return;
        if (!/^\d$/.test(e.key)) {
          e.preventDefault();
          return;
        }
        const digitsNow = String(phoneInput.value || '').replace(/\D/g, '').length;
        const selLen = Math.abs((phoneInput.selectionEnd || 0) - (phoneInput.selectionStart || 0));
        if (digitsNow - selLen >= 10) {
          e.preventDefault();
          showCapNotice(true);
        }
      });
      ['input', 'change', 'paste'].forEach(ev => {
        phoneInput.addEventListener(ev, () => {
          enforceTenDigits();
          setTimeout(enforceTenDigits, 0);
        });
      });
    }

    form.addEventListener('submit', (ev) => {
      if (!enforceTenDigits()) {
        ev.preventDefault();
        ev.stopPropagation();
        if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation();
        phoneInput?.focus();
      }
    }, true);

    let nativeDeliverySelect = null;
    form.querySelectorAll('select').forEach(sel => {
      if (sel.closest('#dzDeliveryMode')) return;
      const box = sel.closest('.dz-field, .form-group, .field, div');
      const txt = (box?.textContent || sel.name || sel.id || '');
      if (/نوع\s*التوصيل|delivery/i.test(txt)) {
        nativeDeliverySelect = sel;
        if (box && box !== form) box.style.setProperty('display', 'none', 'important');
        else sel.style.setProperty('display', 'none', 'important');
      }
    });

    const wilayaSelect = form.querySelector('select[name*="wilaya" i], select[id*="wilaya" i], select[name*="state" i], select[id*="state" i]');
    const dairaField = Array.from(form.querySelectorAll('label, div, span')).find(el => /^\s*الدائرة\s*\*?\s*$/i.test((el.textContent || '').trim()))?.closest('.dz-field, .form-group, .field') || null;
    const wilayaWrap = wilayaSelect ? (wilayaSelect.closest('.dz-field, .form-group, .field') || wilayaSelect) : null;

    if (wilayaWrap && dairaField && wilayaWrap.parentElement === dairaField.parentElement) {
      if (wilayaWrap.compareDocumentPosition(dairaField) & Node.DOCUMENT_POSITION_FOLLOWING === 0) {
        dairaField.parentElement.insertBefore(wilayaWrap, dairaField);
      }
    }

    const addressInput = form.querySelector('input[name*="address" i], input[id*="address" i], textarea[name*="address" i], textarea[id*="address" i], input[placeholder*="العنوان" i], textarea[placeholder*="العنوان" i]');
    const addressLabel = Array.from(form.querySelectorAll('label, div, span')).find(el => /العنوان\s*التفصيلي/i.test((el.textContent || '').trim()));
    const addressWrap = (addressInput && addressInput.closest('.dz-field, .form-group, .field, div')) || (addressLabel && addressLabel.closest('.dz-field, .form-group, .field, div')) || addressInput || null;

    const existingQtyBoxes = Array.from(form.querySelectorAll('.dz-qty-box'));
    existingQtyBoxes.slice(1).forEach(box => {
      box.closest('.dz-field, .form-group, .field')?.remove() || box.remove();
    });

    const allQtyInputs = Array.from(form.querySelectorAll('input[type="number"], input[name*="qty" i], input[id*="qty" i], input[name*="quantity" i], input[id*="quantity" i]'));
    allQtyInputs.slice(1).forEach(inp => {
      inp.closest('.dz-field, .form-group, .field')?.remove() || inp.remove();
    });
    const qtyInput = allQtyInputs[0] || null;

    if (qtyInput && !qtyInput.parentElement.classList.contains('dz-qty-box')) {
      qtyInput.type = 'number';
      if (!qtyInput.min) qtyInput.min = '1';
      if (!qtyInput.value || Number(qtyInput.value) < 1) qtyInput.value = '1';

      const box = document.createElement('div');
      box.className = 'dz-qty-box';

      const minusBtn = document.createElement('button');
      minusBtn.type = 'button';
      minusBtn.className = 'dz-qty-btn';
      minusBtn.textContent = '−';

      const plusBtn = document.createElement('button');
      plusBtn.type = 'button';
      plusBtn.className = 'dz-qty-btn';
      plusBtn.textContent = '+';

      qtyInput.parentNode.insertBefore(box, qtyInput);
      box.append(minusBtn, qtyInput, plusBtn);

      const triggerQtyChange = (nextVal) => {
        const cleanVal = Math.max(1, Number(nextVal) || 1);
        qtyInput.value = cleanVal;
        qtyInput.dispatchEvent(new Event('input', { bubbles: true }));
        qtyInput.dispatchEvent(new Event('change', { bubbles: true }));
      };

      minusBtn.addEventListener('click', () => triggerQtyChange((Number(qtyInput.value) || 1) - 1));
      plusBtn.addEventListener('click', () => triggerQtyChange((Number(qtyInput.value) || 1) + 1));
    }

    const wilayaRates = {
      '01': { name: 'أدرار', home: 1200, desk: 800 }, '02': { name: 'الشلف', home: 650, desk: 400 },
      '03': { name: 'الأغواط', home: 850, desk: 500 }, '04': { name: 'أم البواقي', home: 700, desk: 450 },
      '05': { name: 'باتنة', home: 700, desk: 450 }, '06': { name: 'بجاية', home: 650, desk: 400 },
      '07': { name: 'بسكرة', home: 850, desk: 500 }, '08': { name: 'بشار', home: 1100, desk: 700 },
      '09': { name: 'البليدة', home: 500, desk: 300 }, '10': { name: 'البويرة', home: 600, desk: 350 },
      '11': { name: 'تمنراست', home: 1300, desk: 850 }, '12': { name: 'تبسة', home: 800, desk: 500 },
      '13': { name: 'تلمسان', home: 750, desk: 450 }, '14': { name: 'تيارت', home: 700, desk: 450 },
      '15': { name: 'تيزي وزو', home: 650, desk: 400 }, '16': { name: 'الجزائر', home: 450, desk: 250 },
      '17': { name: 'الجلفة', home: 850, desk: 500 }, '18': { name: 'جيجل', home: 700, desk: 450 },
      '19': { name: 'سطيف', home: 650, desk: 400 }, '20': { name: 'سعيدة', home: 750, desk: 450 },
      '21': { name: 'سكيكدة', home: 700, desk: 450 }, '22': { name: 'سيدي بلعباس', home: 700, desk: 450 },
      '23': { name: 'عنابة', home: 750, desk: 450 }, '24': { name: 'قالمة', home: 750, desk: 450 },
      '25': { name: 'قسنطينة', home: 700, desk: 450 }, '26': { name: 'المدية', home: 600, desk: 350 },
      '27': { name: 'مستغانم', home: 700, desk: 450 }, '28': { name: 'المسيلة', home: 750, desk: 450 },
      '29': { name: 'معسكر', home: 700, desk: 450 }, '30': { name: 'ورقلة', home: 950, desk: 550 },
      '31': { name: 'وهران', home: 700, desk: 450 }, '32': { name: 'البيض', home: 950, desk: 550 },
      '33': { name: 'إليزي', home: 1300, desk: 850 }, '34': { name: 'برج بوعريريج', home: 650, desk: 400 },
      '35': { name: 'بومرداس', home: 550, desk: 300 }, '36': { name: 'الطارف', home: 800, desk: 500 },
      '37': { name: 'تندوف', home: 1250, desk: 800 }, '38': { name: 'تيسمسيلت', home: 700, desk: 450 },
      '39': { name: 'الوادي', home: 950, desk: 550 }, '40': { name: 'خنشلة', home: 750, desk: 450 },
      '41': { name: 'سوق أهراس', home: 800, desk: 500 }, '42': { name: 'تيبازة', home: 550, desk: 300 },
      '43': { name: 'ميلة', home: 700, desk: 450 }, '44': { name: 'عين الدفلى', home: 600, desk: 350 },
      '45': { name: 'النعامة', home: 1000, desk: 600 }, '46': { name: 'عين تموشنت', home: 750, desk: 450 },
      '47': { name: 'غرداية', home: 950, desk: 550 }, '48': { name: 'غليزان', home: 650, desk: 400 },
      '49': { name: 'تيميمون', home: 1200, desk: 750 }, '50': { name: 'برج باجي مختار', home: 1350, desk: 900 },
      '51': { name: 'أولاد جلال', home: 900, desk: 550 }, '52': { name: 'بني عباس', home: 1150, desk: 750 },
      '53': { name: 'عين صالح', home: 1250, desk: 800 }, '54': { name: 'عين قزام', home: 1350, desk: 900 },
      '55': { name: 'تقرت', home: 950, desk: 550 }, '56': { name: 'جانت', home: 1300, desk: 850 },
      '57': { name: 'المغير', home: 950, desk: 550 }, '58': { name: 'المنيعة', home: 1050, desk: 650 }
    };

    const syncNativeDelivery = (mode) => {
      if (!nativeDeliverySelect) return;
      const targetVal = mode === 'desk' ? 'office' : 'home';
      const opt = Array.from(nativeDeliverySelect.options).find(o =>
        (o.value || '').toLowerCase().includes(targetVal) ||
        (o.value || '').toLowerCase().includes(mode) ||
        (mode === 'desk' && /مكتب|office|stop/i.test(o.textContent || '')) ||
        (mode === 'home' && /منزل|home|domicile/i.test(o.textContent || ''))
      );
      if (opt) {
        nativeDeliverySelect.value = opt.value;
        nativeDeliverySelect.dispatchEvent(new Event('change', { bubbles: true }));
      }
    };

    if (wilayaSelect) {
      let modeBox = document.getElementById('dzDeliveryMode');
      let hiddenMode = document.getElementById('dzDeliveryTypeInput');
      let hiddenFee = document.getElementById('dzDeliveryFeeInput');

      if (!modeBox) {
        modeBox = document.createElement('div');
        modeBox.id = 'dzDeliveryMode';
        modeBox.className = 'dz-delivery-row';
        modeBox.innerHTML = `
          <button type="button" class="dz-delivery-btn active" data-mode="home">
            <span class="dz-ico">🏠</span>
            <span>توصيل للمنزل</span>
            <small id="dzHomePriceLabel">700 دج</small>
          </button>
          <button type="button" class="dz-delivery-btn" data-mode="desk">
            <span class="dz-ico">🏢</span>
            <span>توصيل للمكتب</span>
            <small id="dzDeskPriceLabel">450 دج</small>
          </button>
        `;
      }

      if (!hiddenMode) {
        hiddenMode = document.createElement('input');
        hiddenMode.type = 'hidden';
        hiddenMode.name = 'delivery_type';
        hiddenMode.id = 'dzDeliveryTypeInput';
        hiddenMode.value = 'home';
      }

      if (!hiddenFee) {
        hiddenFee = document.createElement('input');
        hiddenFee.type = 'hidden';
        hiddenFee.name = 'delivery_fee';
        hiddenFee.id = 'dzDeliveryFeeInput';
        hiddenFee.value = '700';
      }

      if (addressWrap && addressWrap.parentElement) {
        addressWrap.parentElement.insertBefore(modeBox, addressWrap.nextSibling);
        addressWrap.parentElement.insertBefore(hiddenMode, modeBox);
        addressWrap.parentElement.insertBefore(hiddenFee, modeBox);
      } else {
        form.append(hiddenMode, hiddenFee, modeBox);
      }

      const getRate = (val) => {
        const raw = String(val || '').trim();
        const m = raw.match(/^(\d{1,2})\b/) || raw.match(/\b(\d{1,2})\b/);
        if (m) {
          const code = m[1].padStart(2, '0');
          if (wilayaRates[code]) return wilayaRates[code];
        }
        for (const info of Object.values(wilayaRates)) {
          if (raw && raw.includes(info.name)) return info;
        }
        return { home: 700, desk: 450 };
      };

      const updateLabels = () => {
        const val = wilayaSelect.value || wilayaSelect.selectedOptions?.[0]?.textContent || '';
        const r = getRate(val);
        const hEl = document.getElementById('dzHomePriceLabel');
        const dEl = document.getElementById('dzDeskPriceLabel');
        if (hEl) hEl.textContent = `${r.home} دج`;
        if (dEl) dEl.textContent = `${r.desk} دج`;
        hiddenFee.value = String(hiddenMode.value === 'desk' ? r.desk : r.home);
      };

      modeBox.querySelectorAll('.dz-delivery-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          modeBox.querySelectorAll('.dz-delivery-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          hiddenMode.value = btn.dataset.mode;
          hiddenMode.dispatchEvent(new Event('change', { bubbles: true }));
          syncNativeDelivery(btn.dataset.mode);
          updateLabels();
        });
      });

      wilayaSelect.addEventListener('change', updateLabels);
      updateLabels();
    }

    const submitBtn = form.querySelector('button[type="submit"], input[type="submit"], button[id*="order" i], button[id*="submit" i]');
    if (submitBtn) {
      submitBtn.classList.add('dz-submit-btn');
      if (!/اطلب/i.test(submitBtn.textContent || '')) {
        submitBtn.textContent = 'اطلب الآن';
      }
    }
  } catch (_) {}
});

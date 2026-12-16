
setTimeout(() => {
  const bodyText = document.body.innerText || '';
  if (/جاري تحميل المنتجات/i.test(bodyText)) {
    const loader = Array.from(document.querySelectorAll('div, p, span')).find(
      el => /^\s*جاري تحميل المنتجات\.{0,3}\s*$/i.test((el.textContent || '').trim())
    );
    if (loader && typeof fbGet === 'function' && typeof CONFIG !== 'undefined' && CONFIG.fb) {
      fbGet('/products').then(items => {
        if (!items) {
          loader.textContent = 'لا توجد منتجات متاحة حالياً أو تعذر الوصول لقاعدة البيانات.';
        }
      }).catch(() => {
        loader.textContent = 'تعذر تحميل المنتجات حالياً، يرجى التحقق من الاتصال وإعادة المحاولة.';
      });
    }
  }
}, 4000);

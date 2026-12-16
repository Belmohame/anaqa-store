const DEFAULT_BANNER = {
  enabled: true,
  text: "✨ أهلاً بكم في متجر أناقة للألبسة • أحدث تشكيلات الأزياء والموضة والتوصيل السريع إلى جميع الولايات ✨"
};

function getBannerState() {
  try {
    const saved = JSON.parse(localStorage.getItem('anaqa_banner') || localStorage.getItem('beauty_banner') || 'null');
    if (saved && typeof saved === 'object') {
      return {
        enabled: Boolean(saved.enabled),
        text: String(saved.text || '')
      };
    }
  } catch (_) {}
  return { ...DEFAULT_BANNER };
}

function saveBannerState(state) {
  const clean = {
    enabled: Boolean(state.enabled),
    text: String(state.text || '').trim()
  };
  localStorage.setItem('anaqa_banner', JSON.stringify(clean)); localStorage.removeItem('anaqa_banner'); localStorage.removeItem('beauty_banner');
  renderPromoBanner();
  if (typeof fbPut === 'function' && typeof CONFIG !== 'undefined' && CONFIG.fb) {
    fbPut('/shipping/promoBanner', clean).catch(() => {});
  }
}

function deletePromoBanner() {
  localStorage.removeItem('anaqa_banner'); localStorage.removeItem('beauty_banner');
  const empty = { enabled: false, text: '' };
  if (typeof fbPut === 'function' && typeof CONFIG !== 'undefined' && CONFIG.fb) {
    fbPut('/shipping/promoBanner', empty).catch(() => {});
  }
  renderPromoBanner();
  const txtEl = document.getElementById('bannerTextInput');
  const chkEl = document.getElementById('bannerEnabledInput');
  if (txtEl) txtEl.value = '';
  if (chkEl) chkEl.checked = false;
  if (typeof toast === 'function') toast('تم حذف اللوحة المتحركة', 'ok');
}

function renderPromoBanner() {
  const bar = document.getElementById('promoBannerBar');
  const track = document.getElementById('promoBannerTrack');
  if (!bar || !track) return;
  const st = getBannerState();
  if (!st.enabled || !st.text) {
    bar.style.display = 'none';
    return;
  }
  const safeText = typeof esc === 'function' ? esc(st.text) : st.text;
  track.innerHTML = `<span>${safeText}</span><span>${safeText}</span><span>${safeText}</span>`;
  bar.style.display = 'flex';
}

function syncBannerControls() {
  const st = getBannerState();
  const txtEl = document.getElementById('bannerTextInput');
  const chkEl = document.getElementById('bannerEnabledInput');
  if (txtEl && document.activeElement !== txtEl) txtEl.value = st.text;
  if (chkEl) chkEl.checked = st.enabled;
}

function findSettingsTarget() {
  const known =
    document.getElementById('saveSettingsBtn') ||
    document.getElementById('setPass') ||
    document.getElementById('cldCloud') ||
    document.getElementById('tgToken');
  if (known) {
    return known.closest('.card, .box, .panel, .tab-pane, form') || known.parentElement;
  }
  const modal = document.getElementById('adminModal') || document.querySelector('[class*="admin"]');
  if (modal) {
    const inputs = Array.from(modal.querySelectorAll('input'));
    const passOrToken = inputs.find(el =>
      /pass|token|chat|cloud|preset|fb/i.test((el.id || '') + (el.name || '') + (el.placeholder || ''))
    );
    if (passOrToken) {
      return passOrToken.closest('.card, .box, .panel, .tab-pane, form') || passOrToken.parentElement;
    }
  }
  return null;
}

function mountBannerControls() {
  const target = findSettingsTarget();
  if (!target || document.getElementById('bannerAdminBox')) return;

  const box = document.createElement('div');
  box.id = 'bannerAdminBox';
  box.className = 'banner-admin-box';
  box.innerHTML = `
    <div style="font-weight:700;margin-bottom:8px;">📢 اللوحة المتحركة الترحيبية / الإعلانية</div>
    <label style="display:flex;align-items:center;gap:8px;margin-bottom:8px;cursor:pointer;">
      <input type="checkbox" id="bannerEnabledInput">
      <span>تشغيل اللوحة المتحركة أعلى المتجر</span>
    </label>
    <input type="text" id="bannerTextInput" placeholder="اكتب رسالة الترحيب أو الإعلان الجديد هنا..." style="width:100%;padding:8px 10px;border:1px solid #d1d5db;border-radius:8px;box-sizing:border-box;">
    <div class="banner-admin-actions">
      <button type="button" id="saveBannerBtn" class="btn primary">حفظ اللوحة</button>
      <button type="button" id="toggleBannerBtn" class="btn">تشغيل / إيقاف</button>
      <button type="button" id="deleteBannerBtn" class="btn danger">حذف اللوحة</button>
    </div>
  `;
  target.prepend(box);
  syncBannerControls();

  document.getElementById('saveBannerBtn').addEventListener('click', () => {
    const text = document.getElementById('bannerTextInput').value;
    const enabled = document.getElementById('bannerEnabledInput').checked;
    saveBannerState({ text, enabled });
    if (typeof toast === 'function') toast('تم حفظ إعدادات اللوحة المتحركة', 'ok');
  });

  document.getElementById('toggleBannerBtn').addEventListener('click', () => {
    const cur = getBannerState();
    const nextEnabled = !cur.enabled;
    const text = document.getElementById('bannerTextInput')?.value ?? cur.text;
    saveBannerState({ text, enabled: nextEnabled });
    syncBannerControls();
    if (typeof toast === 'function') toast(nextEnabled ? 'تم تشغيل اللوحة المتحركة' : 'تم إيقاف اللوحة المتحركة', 'ok');
  });

  document.getElementById('deleteBannerBtn').addEventListener('click', deletePromoBanner);
}

document.addEventListener('DOMContentLoaded', () => {
  const style = document.createElement('style');
  style.textContent = `
    #promoBannerBar{display:none;align-items:center;background:linear-gradient(90deg,#111827,#1f2937,#111827);color:#fff;overflow:hidden;border-bottom:1px solid rgba(255,255,255,.12);padding:8px 0;font-size:13px;font-weight:600;position:relative;z-index:50}
    #promoBannerTrack{display:flex;gap:48px;white-space:nowrap;animation:promoMarquee 18s linear infinite}
    #promoBannerBar:hover #promoBannerTrack{animation-play-state:paused}
    @keyframes promoMarquee{0%{transform:translateX(0)}100%{transform:translateX(50%)}}
    .banner-admin-box{border:1px solid #e5e7eb;border-radius:10px;padding:12px;margin:12px 0;background:#fafafa}
    .banner-admin-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
  `;
  document.head.appendChild(style);

  if (!document.getElementById('promoBannerBar')) {
    const bar = document.createElement('div');
    bar.id = 'promoBannerBar';
    bar.innerHTML = '<div id="promoBannerTrack"></div>';
    document.body.insertBefore(bar, document.body.firstChild);
  }

  mountBannerControls();
  const observer = new MutationObserver(() => {
    mountBannerControls();
    syncBannerControls();
  });
  observer.observe(document.body, { childList: true, subtree: true });

  if (typeof fbGet === 'function' && typeof CONFIG !== 'undefined' && CONFIG.fb) {
    fbGet('/shipping/promoBanner').then(remote => {
      if (remote && typeof remote === 'object' && !(localStorage.getItem('anaqa_banner') || localStorage.getItem('beauty_banner'))) {
        localStorage.setItem('anaqa_banner', JSON.stringify({
          enabled: Boolean(remote.enabled),
          text: String(remote.text || '')
        }));
      }
      renderPromoBanner();
      syncBannerControls();
    }).catch(() => renderPromoBanner());
  } else {
    renderPromoBanner();
  }
});

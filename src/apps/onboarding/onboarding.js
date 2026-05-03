import {
  getSession,
  getSettings,
  hasSupabaseConfig,
  updateSettings,
  updateTenantSlug,
  BASE_SITE_SETTINGS,
  isEmailConfirmed,
  normalizeContact,
  normalizePhoneNumber,
  normalizeSiteSettings,
  loadAdminTenantContext,
  normalizeTenantSlug,
  validateOnboardingFields,
} from '../../features/onboarding/onboarding.service.js';
import { createIcon } from '../../shared/ui/visual/icons.js';
import { runtimeGuard, state, setState } from './onboarding.state.js';

const form = document.getElementById('onboardingForm');
const slugField = document.getElementById('onboardingStoreSlug');
const contactField = document.getElementById('onboardingContact');
const submitBtn = document.getElementById('onboardingSubmitBtn');
const feedback = document.getElementById('onboardingFeedback');
const pointsSlot = document.getElementById('onboardingPoints');

runtimeGuard.assertUiConsistency('onboarding', ['.auth-shell', '.auth-layout']);

function setFeedback(message = '', type = 'error') {
  feedback.textContent = message;
  feedback.className = 'auth-feedback';

  if (!message) {
    return;
  }

  feedback.classList.add('is-visible');
  feedback.classList.add(type === 'success' ? 'is-success' : 'is-error');
}

function revealOnboarding() {
  document.body.classList.remove('auth-is-resolving');
  document.querySelectorAll('.reveal').forEach((element) => {
    element.classList.add('is-visible');
  });
}

function setFormDisabled(isDisabled) {
  [slugField, contactField, submitBtn].forEach((field) => {
    if (field) {
      field.disabled = isDisabled;
    }
  });
}

function renderVisuals() {
  const visualSlot = document.querySelector('.auth-state-visual');

  if (visualSlot) {
    visualSlot.innerHTML = createIcon('box', 'lg');
  }

  if (pointsSlot) {
    pointsSlot.innerHTML = [
      ['رابط واضح', 'يظهر للعميل كرابط مباشر لمتجرك.'],
      ['قناة تواصل', 'تُستخدم لاستقبال الطلبات والرد على العملاء.'],
      ['لوحة جاهزة', 'بعد الحفظ تنتقل مباشرة لإدارة المنتجات.'],
    ]
      .map(([title, description], index) => `
        <article class="auth-point${index === 2 ? ' layout-density-optional' : ''}">
          ${createIcon('check', 'sm')}
          <div>
            <strong>${title}</strong>
            <span>${description}</span>
          </div>
        </article>
      `)
      .join('');
  }
}

function getOnboardingFormMessage() {
  const slug = normalizeTenantSlug(slugField.value);
  const contact = normalizeContact(contactField.value);

  slugField.value = slug;
  contactField.value = contact;

  return validateOnboardingFields({ slug, contact });
}

function isEmailConfirmedLocal(user) {
  return Boolean(user?.email_confirmed_at || user?.confirmed_at);
}

async function loadExistingSettings(tenantId) {
  const { data, error } = await getSettings(tenantId);

  if (error) {
    throw error;
  }

  return {
    ...normalizeSiteSettings(data || BASE_SITE_SETTINGS),
    id: data?.id || '',
  };
}

async function completeOnboarding() {
  runtimeGuard.trace('ONBOARDING_SUBMIT_STARTED', {});
  const validationMessage = getOnboardingFormMessage();

  if (validationMessage) {
    runtimeGuard.trace('ONBOARDING_VALIDATION_FAILED', {});
    setFeedback(validationMessage);
    return;
  }

  setFormDisabled(true);
  submitBtn.textContent = 'جاري إعداد المتجر';

  try {
    const slug = normalizeTenantSlug(slugField.value);
    const contact = normalizeContact(contactField.value);
    const tenant = await loadAdminTenantContext({
      session: state.session.user,
      slugHint: slug,
      force: true,
    });
    runtimeGuard.trace('ONBOARDING_TENANT_LOADED', { tenantId: tenant.id });
    const { data: tenantRecord, error: tenantError } = await updateTenantSlug({
      tenantId: tenant.id,
      ownerUserId: state.session.user.user.id,
      slug,
    });

    if (tenantError) {
      throw tenantError;
    }

    const nextTenant = tenantRecord || { ...tenant, slug };
    runtimeGuard.trace('ONBOARDING_TENANT_SLUG_UPDATED', { tenantId: nextTenant.id, slug });
    const existingSettings = await loadExistingSettings(tenant.id);
    const normalizedContact = normalizePhoneNumber(contact);
    const nextSettings = normalizeSiteSettings({
      ...existingSettings,
      phone_number: normalizedContact,
      whatsapp_url: normalizedContact,
      orders_enabled: false,
    });

    const { error } = await updateSettings({
      id: existingSettings.id || crypto.randomUUID(),
      tenant_id: nextTenant.id,
      ...nextSettings,
    });

    if (error) {
      throw error;
    }

    runtimeGuard.trace('ONBOARDING_SETTINGS_UPDATED', { tenantId: nextTenant.id });
    if (isEmailConfirmed(state.session.user.user)) {
      window.sessionStorage.removeItem('ordely-unverified');
    } else {
      window.sessionStorage.setItem('ordely-unverified', '1');
    }

    runtimeGuard.trace('ONBOARDING_COMPLETED', { tenantId: nextTenant.id });
    window.location.replace('/admin');
  } catch (error) {
    console.error('Onboarding setup failed:', error);
    setFeedback('تعذر إعداد المتجر الآن. حاول مرة أخرى.');
    setFormDisabled(false);
    submitBtn.textContent = 'فتح لوحة التحكم';
  }
}

async function bootOnboarding() {
  renderVisuals();

  if (!hasSupabaseConfig) {
    setFeedback('الخدمة غير متاحة الآن');
    setFormDisabled(true);
    revealOnboarding();
    return;
  }

  const { data, error } = await getSession();

  if (error) {
    throw error;
  }

  if (!data?.session?.user) {
    runtimeGuard.trace('ONBOARDING_SESSION_MISSING', {});
    window.location.replace('/auth?mode=login&next=%2Fonboarding');
    return;
  }

  setState({ session: { user: data.session } });
  runtimeGuard.trace('ONBOARDING_SESSION_LOADED', { userId: data.session.user.id });
  slugField.value = normalizeTenantSlug(state.session.user.user.email?.split('@')[0] || 'my-store');
  revealOnboarding();
}

form.addEventListener('submit', (event) => {
  runtimeGuard.trackEvent('onboarding.submit');
  event.preventDefault();
  setFeedback('');
  completeOnboarding();
});

slugField.addEventListener('change', () => {
  runtimeGuard.trackEvent('onboarding.slug.change');
  slugField.value = normalizeTenantSlug(slugField.value);
});

bootOnboarding().catch((error) => {
  console.error('Onboarding boot failed:', error);
  setFeedback('تعذر تشغيل صفحة الإعداد');
  revealOnboarding();
});

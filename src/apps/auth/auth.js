import {
  getCurrentUser,
  getSession,
  getTenantByOwner,
  hasSupabaseConfig,
  safeNextPath,
  sanitizeEmail,
  signInWithPassword,
  signUpUser,
  validateAuthFields,
} from '../../features/auth/auth.service.js';
import { AUTH_UI_TEXT } from '../../shared/constants/ui-text.ar.js';
import { createIcon } from '../../shared/ui/visual/icons.js';
import { createAuthAmbientSVG } from '../../shared/ui/visual/svg-hero-scarf.js';
import { hydrateAuthPageCopy } from './auth.copy.js';
import { runtimeGuard, state, setState } from './auth.state.js';

const AUTH_MODES = new Set(['signup', 'login']);
const urlParams = new URLSearchParams(window.location.search);
const requestedNextPath = safeNextPath(urlParams.get('next'), '/admin');

setState({ ui: { mode: getInitialAuthMode() } });

hydrateAuthPageCopy();
runtimeGuard.assertUiConsistency('auth', ['.auth-shell', '.auth-layout']);
renderAuthBackground();

function getInitialAuthMode() {
  const mode = urlParams.get('mode');
  return AUTH_MODES.has(mode) ? mode : 'signup';
}

function getRoot() {
  return document.getElementById('authRoot');
}

function renderAuthBackground() {
  const slot = document.querySelector('.auth-bg-visual');

  if (!slot || slot.querySelector('.auth-ambient-visual')) return;

  slot.innerHTML = createAuthAmbientSVG();
}

function revealAuthFlow() {
  document.body.classList.remove('auth-is-resolving');
  document.querySelectorAll('.reveal').forEach((element) => {
    element.classList.add('is-visible');
  });
}

function getCachedEmail() {
  return state.ui.cachedEmail;
}

function getCachedPassword() {
  return state.ui.cachedPassword;
}

function getEmailField() {
  return document.getElementById('email');
}

function getPasswordField() {
  return document.getElementById('password');
}

function getSubmitButton() {
  return document.querySelector('#authForm .auth-submit');
}

function setLoading(isLoading) {
  [getEmailField(), getPasswordField(), getSubmitButton()].forEach((field) => {
    if (field) {
      field.disabled = isLoading;
    }
  });

  const submitButton = getSubmitButton();
  if (!submitButton) return;

  if (isLoading) {
    submitButton.textContent = state.ui.mode === 'login'
      ? 'جار تسجيل الدخول...'
      : AUTH_UI_TEXT.copy.signingUp;
    return;
  }

  submitButton.textContent = state.ui.mode === 'login'
    ? 'تسجيل الدخول'
    : AUTH_UI_TEXT.copy.accountSignupSubmit;
}

function showError(message) {
  const feedback = document.getElementById('authFeedback');

  if (!feedback) return;

  feedback.textContent = message;
  feedback.className = 'auth-feedback is-visible is-error';
}

function normalizeAuthError(error) {
  const message = String(error?.message || '').toLowerCase();

  if (message.includes('already') || message.includes('registered')) {
    return AUTH_UI_TEXT.feedback.accountAlreadyExists;
  }

  if (message.includes('invalid') || message.includes('credentials')) {
    return 'تحقق من البريد وكلمة المرور ثم أعد المحاولة';
  }

  return error?.message || AUTH_UI_TEXT.feedback.genericError;
}

async function getUserTenant(userId) {
  if (!userId) {
    return null;
  }

  const { data, error } = await getTenantByOwner(userId);

  if (error) {
    throw error;
  }

  return data || null;
}

function buildAuthRoute(mode) {
  const safeMode = AUTH_MODES.has(mode) ? mode : 'signup';
  const searchParams = new URLSearchParams();
  searchParams.set('mode', safeMode);
  searchParams.set('next', requestedNextPath);
  return `/auth?${searchParams.toString()}`;
}

function redirectTo(path) {
  window.location.replace(safeNextPath(path, '/admin'));
}

function resolvePostAuthPath(hasTenant) {
  if (!hasTenant) {
    return '/onboarding';
  }

  if (requestedNextPath === '/onboarding') {
    return '/admin';
  }

  return requestedNextPath;
}

function redirectToLoginMode() {
  runtimeGuard.trace('AUTH_MODE_CHANGED', { mode: 'login' });
  setState({ ui: { mode: 'login', view: 'form' } });
  window.history.replaceState(null, '', buildAuthRoute('login'));
  renderForm();
}

function redirectToSignupMode() {
  runtimeGuard.trace('AUTH_MODE_CHANGED', { mode: 'signup' });
  setState({ ui: { mode: 'signup', view: 'form' } });
  window.history.replaceState(null, '', buildAuthRoute('signup'));
  renderForm();
}

async function routeUser(user) {
  if (!user?.id) {
    runtimeGuard.trace('AUTH_USER_ID_MISSING', {});
    showError('تعذر قراءة الحساب الحالي. أعد تسجيل الدخول.');
    redirectToLoginMode();
    return;
  }

  try {
    const tenant = await getUserTenant(user.id);

    if (tenant?.id) {
      runtimeGuard.trace('AUTH_TENANT_FOUND', { userId: user.id, tenantId: tenant.id });
      redirectTo(resolvePostAuthPath(true));
      return;
    }

    runtimeGuard.trace('AUTH_TENANT_MISSING', { userId: user.id });
    redirectTo(resolvePostAuthPath(false));
  } catch (e) {
    console.error('Auth route fallback failed:', e);
    redirectTo('/admin');
  }
}

async function signInUser(email, password) {
  const { data, error } = await signInWithPassword({
    email,
    password,
  });

  return {
    user: data?.user || data?.session?.user || null,
    error,
  };
}

async function handleLogin(email, password) {
  setLoading(true);

  const { user, error } = await signInUser(email, password);

  if (error) {
    runtimeGuard.trace('AUTH_LOGIN_FAILED', { email });
    showError(normalizeAuthError(error));
    setLoading(false);
    return;
  }

  runtimeGuard.trace('AUTH_LOGIN_SUCCESS', { userId: user?.id || null });
  routeUser(user);
}

async function tryLoginAfterSignup() {
  runtimeGuard.trace('AUTH_LOGIN_AFTER_SIGNUP_STARTED', {});
  const email = getCachedEmail();
  const password = getCachedPassword();

  const { user, error } = await signInUser(email, password);

  if (error) {
    runtimeGuard.trace('AUTH_LOGIN_AFTER_SIGNUP_FAILED', { email });
    showError('قم بتأكيد بريدك ثم أعد المحاولة');
    return;
  }

  runtimeGuard.trace('AUTH_LOGIN_AFTER_SIGNUP_SUCCESS', { userId: user?.id || null });
  routeUser(user);
}

async function checkUserStatus() {
  runtimeGuard.trace('AUTH_CONFIRMATION_CHECK_STARTED', {});
  const { data, error } = await getCurrentUser();
  const user = data?.user || null;

  if (error || !user) {
    runtimeGuard.trace('AUTH_CONFIRMATION_PENDING', {});
    showError('لم يتم التأكيد بعد');
    return;
  }

  runtimeGuard.trace('AUTH_CONFIRMATION_READY', { userId: user.id });
  routeUser(user);
}

function renderConfirmScreen(email) {
  getRoot().innerHTML = `
    <div class="auth-confirm reveal">
      <a href="/" class="auth-back">العودة</a>

      <div class="auth-step-visual">
        ${createIcon('mail', 'xl')}
      </div>

      <h2>تحقق من بريدك</h2>
      <p>أرسلنا رابط التأكيد إلى ${email}</p>
      <p>يمكنك إكمال إعداد المتجر لاحقًا من لوحة التحكم</p>

      <div id="authFeedback" class="auth-feedback" role="alert" aria-live="polite"></div>

      <div class="auth-actions">
        <button id="checkStatus" class="auth-secondary">
          هل أكدت البريد؟
        </button>

        <button id="goAdmin" class="auth-submit">
          الدخول إلى النظام
        </button>
      </div>
    </div>
  `;

  document
    .getElementById('checkStatus')
    .addEventListener('click', checkUserStatus);

  document
    .getElementById('goAdmin')
    .addEventListener('click', tryLoginAfterSignup);

  revealAuthFlow();
}

async function handleSignup(email, password) {
  setLoading(true);

  const { user, session, error } = await signUpUser(email, password);

  if (error) {
    runtimeGuard.trace('AUTH_SIGNUP_FAILED', { email });
    showError(normalizeAuthError(error));
    setLoading(false);
    return;
  }

  if (session?.access_token) {
    runtimeGuard.trace('AUTH_SIGNUP_SESSION_CREATED', { userId: user?.id || null });
    routeUser(user);
    return;
  }

  runtimeGuard.trace('AUTH_SIGNUP_CONFIRMATION_SENT', { email, userId: user?.id || null });
  setState({ ui: { view: 'confirm' } });
  renderConfirmScreen(email);
  setLoading(false);
}

function handleSubmit(event) {
  runtimeGuard.trackEvent('auth.submit');
  event.preventDefault();

  const email = sanitizeEmail(getEmailField().value);
  const password = getPasswordField().value;
  const validationMessage = validateAuthFields(email, password, {
    mode: state.ui.mode,
    text: AUTH_UI_TEXT.validation,
  });

  if (validationMessage) {
    showError(validationMessage);
    return;
  }

  setState({ ui: { cachedEmail: email, cachedPassword: password } });

  if (state.ui.mode === 'login') {
    handleLogin(email, password);
    return;
  }

  handleSignup(email, password);
}

function renderForm() {
  const root = getRoot();
  const isLogin = state.ui.mode === 'login';

  root.innerHTML = `
    <div class="auth-form-block">
      <a href="/" class="auth-back">العودة</a>

      <div class="auth-step-visual">
        ${createIcon(isLogin ? 'login' : 'plus', 'lg')}
      </div>

      <h2>${isLogin ? 'ادخل إلى حسابك' : 'أنشئ حسابك'}</h2>
      <p>${isLogin ? 'تابع إدارة متجرك من نفس المكان' : 'ابدأ إعداد متجرك خلال دقائق'}</p>

      <div id="authFeedback" class="auth-feedback" role="alert" aria-live="polite"></div>

      <form id="authForm" class="auth-form">
        <label class="auth-form-field" for="email">
          <span>البريد الإلكتروني</span>
          <span class="auth-input-row">
            ${createIcon('mail', 'sm')}
            <input type="email" id="email" required dir="ltr" autocomplete="username" />
          </span>
        </label>

        <label class="auth-form-field" for="password">
          <span>كلمة المرور</span>
          <span class="auth-input-row">
            ${createIcon('lock', 'sm')}
            <input type="password" id="password" required dir="ltr" autocomplete="${isLogin ? 'current-password' : 'new-password'}" />
          </span>
        </label>

        <button type="submit" class="auth-submit">
          ${isLogin ? 'تسجيل الدخول' : 'متابعة'}
        </button>
      </form>

      <p class="auth-alt">
        ${isLogin ? 'ليس لديك حساب؟' : 'لديك حساب؟'}
        <button id="${isLogin ? 'goSignup' : 'goLogin'}" type="button">
          ${isLogin ? 'إنشاء حساب' : 'تسجيل الدخول'}
        </button>
      </p>
    </div>
  `;

  document
    .getElementById('authForm')
    .addEventListener('submit', handleSubmit);

  const goLogin = document.getElementById('goLogin');
  const goSignup = document.getElementById('goSignup');

  if (goLogin) {
    goLogin.addEventListener('click', redirectToLoginMode);
  }

  if (goSignup) {
    goSignup.addEventListener('click', redirectToSignupMode);
  }
}

function renderAuthPoints() {
  const authPoints = document.querySelector('.auth-points');

  if (!authPoints) return;

  authPoints.innerHTML = AUTH_UI_TEXT.guidance.signup.points
    .map(([titleText, description], index) => `
      <article class="auth-point${index === 2 ? ' layout-density-optional' : ''}">
        ${createIcon('check', 'sm')}
        <div>
          <strong>${titleText}</strong>
          <span>${description}</span>
        </div>
      </article>
    `)
    .join('');
}

async function initAuth() {
  if (state.ui.view === 'success' || state.ui.view === 'confirm') return;

  if (state.ui.view === 'form') {
    renderForm();
  }

  renderAuthPoints();

  if (!hasSupabaseConfig) {
    showError(AUTH_UI_TEXT.feedback.authUnavailable);
    setLoading(true);
    revealAuthFlow();
    return;
  }

  const { data, error } = await getSession();

  if (error) {
    throw error;
  }

  if (data?.session?.user) {
    routeUser(data.session.user);
    return;
  }

  revealAuthFlow();
}

initAuth().catch((error) => {
  console.error('Auth init failed:', error);
  showError(AUTH_UI_TEXT.feedback.sessionCheckFailed);
  revealAuthFlow();
});

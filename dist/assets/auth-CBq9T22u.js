import{c as d}from"./icons-B1G_MhgF.js";/* empty css             */import{c as P,h as H,g as k,a as C,s as F,b as G,d as M}from"./create-state-store-QwxE2h5M.js";import{a as R,H as O,A as s}from"./apply-page-copy-1oG47pyb.js";import{a as D}from"./svg-hero-scarf-WWxnzTzq.js";function _(t,e="/admin"){return String(t||"").startsWith("/")?t:e}const $=/^[^\s@]+@[^\s@]+\.[^\s@]+$/,B=8,q=72;function x(t){return String(t||"").trim().toLowerCase()}function W(t,e){return t.length<B?e.passwordTooShort:t.length>q?e.passwordTooLong:!/[A-Za-z]/.test(t)||!/\d/.test(t)?e.passwordNeedsLettersAndNumbers:""}function X(t,e,{mode:n,text:i}){return!t||!e?i.accountFieldsRequired:$.test(t)?n==="signup"?W(e,i):"":i.emailInvalid}function z(){R(O.authPage)}const p=P({ui:{view:"form",loading:!1,error:null,mode:"signup",cachedEmail:"",cachedPassword:""},entities:{products:[],categories:[],orders:[]},session:{user:null,tenant:null}},{label:"auth"}),r=p.state,l=p.setState,a=p.runtimeGuard,I=new Set(["signup","login"]),b=new URLSearchParams(window.location.search),g=_(b.get("next"),"/admin");l({ui:{mode:V()}});z();a.assertUiConsistency("auth",[".auth-shell",".auth-layout"]);j();function V(){const t=b.get("mode");return I.has(t)?t:"signup"}function T(){return document.getElementById("authRoot")}function j(){const t=document.querySelector(".auth-bg-visual");!t||t.querySelector(".auth-ambient-visual")||(t.innerHTML=D())}function f(){document.body.classList.remove("auth-is-resolving"),document.querySelectorAll(".reveal").forEach(t=>{t.classList.add("is-visible")})}function K(){return r.ui.cachedEmail}function Y(){return r.ui.cachedPassword}function v(){return document.getElementById("email")}function w(){return document.getElementById("password")}function S(){return document.querySelector("#authForm .auth-submit")}function u(t){[v(),w(),S()].forEach(n=>{n&&(n.disabled=t)});const e=S();if(e){if(t){e.textContent=r.ui.mode==="login"?"جار تسجيل الدخول...":s.copy.signingUp;return}e.textContent=r.ui.mode==="login"?"تسجيل الدخول":s.copy.accountSignupSubmit}}function o(t){const e=document.getElementById("authFeedback");e&&(e.textContent=t,e.className="auth-feedback is-visible is-error")}function y(t){const e=String((t==null?void 0:t.message)||"").toLowerCase();return e.includes("already")||e.includes("registered")?s.feedback.accountAlreadyExists:e.includes("invalid")||e.includes("credentials")?"تحقق من البريد وكلمة المرور ثم أعد المحاولة":(t==null?void 0:t.message)||s.feedback.genericError}async function Z(t){if(!t)return null;const{data:e,error:n}=await C(t);if(n)throw n;return e||null}function U(t){const e=I.has(t)?t:"signup",n=new URLSearchParams;return n.set("mode",e),n.set("next",g),`/auth?${n.toString()}`}function h(t){window.location.replace(_(t,"/admin"))}function E(t){return t?g==="/onboarding"?"/admin":g:"/onboarding"}function N(){a.trace("AUTH_MODE_CHANGED",{mode:"login"}),l({ui:{mode:"login",view:"form"}}),window.history.replaceState(null,"",U("login")),A()}function J(){a.trace("AUTH_MODE_CHANGED",{mode:"signup"}),l({ui:{mode:"signup",view:"form"}}),window.history.replaceState(null,"",U("signup")),A()}async function m(t){if(!(t!=null&&t.id)){a.trace("AUTH_USER_ID_MISSING",{}),o("تعذر قراءة الحساب الحالي. أعد تسجيل الدخول."),N();return}try{const e=await Z(t.id);if(e!=null&&e.id){a.trace("AUTH_TENANT_FOUND",{userId:t.id,tenantId:e.id}),h(E(!0));return}a.trace("AUTH_TENANT_MISSING",{userId:t.id}),h(E(!1))}catch(e){console.error("Auth route fallback failed:",e),h("/admin")}}async function L(t,e){var c;const{data:n,error:i}=await G({email:t,password:e});return{user:(n==null?void 0:n.user)||((c=n==null?void 0:n.session)==null?void 0:c.user)||null,error:i}}async function Q(t,e){u(!0);const{user:n,error:i}=await L(t,e);if(i){a.trace("AUTH_LOGIN_FAILED",{email:t}),o(y(i)),u(!1);return}a.trace("AUTH_LOGIN_SUCCESS",{userId:(n==null?void 0:n.id)||null}),m(n)}async function tt(){a.trace("AUTH_LOGIN_AFTER_SIGNUP_STARTED",{});const t=K(),e=Y(),{user:n,error:i}=await L(t,e);if(i){a.trace("AUTH_LOGIN_AFTER_SIGNUP_FAILED",{email:t}),o("قم بتأكيد بريدك ثم أعد المحاولة");return}a.trace("AUTH_LOGIN_AFTER_SIGNUP_SUCCESS",{userId:(n==null?void 0:n.id)||null}),m(n)}async function et(){a.trace("AUTH_CONFIRMATION_CHECK_STARTED",{});const{data:t,error:e}=await M(),n=(t==null?void 0:t.user)||null;if(e||!n){a.trace("AUTH_CONFIRMATION_PENDING",{}),o("لم يتم التأكيد بعد");return}a.trace("AUTH_CONFIRMATION_READY",{userId:n.id}),m(n)}function nt(t){T().innerHTML=`
    <div class="auth-confirm reveal">
      <a href="/" class="auth-back">العودة</a>

      <div class="auth-step-visual">
        ${d("mail","xl")}
      </div>

      <h2>تحقق من بريدك</h2>
      <p>أرسلنا رابط التأكيد إلى ${t}</p>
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
  `,document.getElementById("checkStatus").addEventListener("click",et),document.getElementById("goAdmin").addEventListener("click",tt),f()}async function it(t,e){u(!0);const{user:n,session:i,error:c}=await F(t,e);if(c){a.trace("AUTH_SIGNUP_FAILED",{email:t}),o(y(c)),u(!1);return}if(i!=null&&i.access_token){a.trace("AUTH_SIGNUP_SESSION_CREATED",{userId:(n==null?void 0:n.id)||null}),m(n);return}a.trace("AUTH_SIGNUP_CONFIRMATION_SENT",{email:t,userId:(n==null?void 0:n.id)||null}),l({ui:{view:"confirm"}}),nt(t),u(!1)}function at(t){a.trackEvent("auth.submit"),t.preventDefault();const e=x(v().value),n=w().value,i=X(e,n,{mode:r.ui.mode,text:s.validation});if(i){o(i);return}if(l({ui:{cachedEmail:e,cachedPassword:n}}),r.ui.mode==="login"){Q(e,n);return}it(e,n)}function A(){const t=T(),e=r.ui.mode==="login";t.innerHTML=`
    <div class="auth-form-block">
      <a href="/" class="auth-back">العودة</a>

      <div class="auth-step-visual">
        ${d(e?"login":"plus","lg")}
      </div>

      <h2>${e?"ادخل إلى حسابك":"أنشئ حسابك"}</h2>
      <p>${e?"تابع إدارة متجرك من نفس المكان":"ابدأ إعداد متجرك خلال دقائق"}</p>

      <div id="authFeedback" class="auth-feedback" role="alert" aria-live="polite"></div>

      <form id="authForm" class="auth-form">
        <label class="auth-form-field" for="email">
          <span>البريد الإلكتروني</span>
          <span class="auth-input-row">
            ${d("mail","sm")}
            <input type="email" id="email" required dir="ltr" autocomplete="username" />
          </span>
        </label>

        <label class="auth-form-field" for="password">
          <span>كلمة المرور</span>
          <span class="auth-input-row">
            ${d("lock","sm")}
            <input type="password" id="password" required dir="ltr" autocomplete="${e?"current-password":"new-password"}" />
          </span>
        </label>

        <button type="submit" class="auth-submit">
          ${e?"تسجيل الدخول":"متابعة"}
        </button>
      </form>

      <p class="auth-alt">
        ${e?"ليس لديك حساب؟":"لديك حساب؟"}
        <button id="${e?"goSignup":"goLogin"}" type="button">
          ${e?"إنشاء حساب":"تسجيل الدخول"}
        </button>
      </p>
    </div>
  `,document.getElementById("authForm").addEventListener("submit",at);const n=document.getElementById("goLogin"),i=document.getElementById("goSignup");n&&n.addEventListener("click",N),i&&i.addEventListener("click",J)}function rt(){const t=document.querySelector(".auth-points");t&&(t.innerHTML=s.guidance.signup.points.map(([e,n],i)=>`
      <article class="auth-point${i===2?" layout-density-optional":""}">
        ${d("check","sm")}
        <div>
          <strong>${e}</strong>
          <span>${n}</span>
        </div>
      </article>
    `).join(""))}async function st(){var n;if(r.ui.view==="success"||r.ui.view==="confirm")return;if(r.ui.view==="form"&&A(),rt(),!H){o(s.feedback.authUnavailable),u(!0),f();return}const{data:t,error:e}=await k();if(e)throw e;if((n=t==null?void 0:t.session)!=null&&n.user){m(t.session.user);return}f()}st().catch(t=>{console.error("Auth init failed:",t),o(s.feedback.sessionCheckFailed),f()});

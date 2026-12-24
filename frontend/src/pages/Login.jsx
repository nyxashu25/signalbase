import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  useLoginMutation,
  useRegisterMutation,
  useGoogleLoginMutation,
  useResendVerificationMutation,
} from '../api/authApi.js';
import { setSession } from '../store/authSlice.js';
import { AuthError, AuthField, AuthScreen, authLinkClass } from '../components/AuthScreen.jsx';
import { GoogleSignInButton } from '../components/GoogleSignInButton.jsx';
import { Button } from '../components/ui/Button.jsx';

export function Login() {
  // Marketing "Start free" CTAs link here with ?mode=register so they land
  // straight on the create-workspace form instead of Sign in — a query
  // param (not router state) so it also works from a full page load/refresh.
  const location = useLocation();
  const initialMode =
    new URLSearchParams(location.search).get('mode') === 'register' ? 'register' : 'login';
  const [mode, setMode] = useState(initialMode);
  const [form, setForm] = useState({ email: '', password: '', name: '' });
  const [googleScriptError, setGoogleScriptError] = useState(null);
  // Set once register() responds with pendingVerification — swaps the form
  // for a "check your email" panel instead of navigating anywhere, since
  // there's no session to log into yet (see authService.register).
  const [pendingEmail, setPendingEmail] = useState(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [login, loginState] = useLoginMutation();
  const [register, registerState] = useRegisterMutation();
  const [googleLogin, googleLoginState] = useGoogleLoginMutation();
  const [resendVerification, resendState] = useResendVerificationMutation();
  const { isLoading } = mode === 'login' ? loginState : registerState;
  const error =
    (loginState.error ?? registerState.error ?? googleLoginState.error)?.data?.error?.message ??
    googleScriptError;
  // authService.login throws this exact message for an unconfirmed account —
  // matched here (not a status-code check alone) so a resend option only
  // shows up for the specific case it's useful for, not every 403.
  const needsVerification = /verify your email/i.test(error ?? '');

  async function handleSubmit(e) {
    e.preventDefault();
    const action = mode === 'login' ? login : register;
    const body =
      mode === 'login'
        ? { email: form.email, password: form.password }
        : { email: form.email, password: form.password, name: form.name };

    const result = await action(body);
    if (result.data?.pendingVerification) {
      setPendingEmail(result.data.email);
      return;
    }
    if (result.data) {
      dispatch(setSession(result.data));
      navigate('/app', { replace: true });
    }
  }

  async function handleGoogleCredential(credential) {
    const result = await googleLogin({ credential });
    if (result.data) {
      dispatch(setSession(result.data));
      navigate('/app', { replace: true });
    }
  }

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  if (pendingEmail) {
    return (
      <AuthScreen title="Check your email to confirm your account">
        <p className="mt-3 text-[15px] leading-relaxed text-text-muted">
          We sent a confirm link to{' '}
          <strong className="break-words font-semibold text-text">{pendingEmail}</strong>. Click it
          to activate your workspace and sign in.
        </p>
        <button
          type="button"
          disabled={resendState.isLoading}
          className={`${authLinkClass} mt-3`}
          onClick={() => resendVerification({ email: pendingEmail })}
        >
          {resendState.isSuccess
            ? 'Sent — check your inbox'
            : resendState.isLoading
              ? 'Sending…'
              : "Didn't get it? Resend the email"}
        </button>
      </AuthScreen>
    );
  }

  return (
    <AuthScreen title={mode === 'login' ? 'Sign in to your workspace' : 'Create a new workspace'}>
      <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit}>
        {mode === 'register' && (
          <AuthField label="Your name" value={form.name} onChange={update('name')} required />
        )}
        <AuthField
          label="Email"
          type="email"
          value={form.email}
          onChange={update('email')}
          required
        />
        <AuthField
          label="Password"
          type="password"
          value={form.password}
          onChange={update('password')}
          required
        />
        {mode === 'login' && (
          <Link to="/forgot-password" className={`${authLinkClass} -my-3 self-end`}>
            Forgot password?
          </Link>
        )}

        {error && <AuthError>{error}</AuthError>}
        {needsVerification && (
          <button
            type="button"
            disabled={resendState.isLoading}
            className={`${authLinkClass} -my-2 self-start`}
            onClick={() => resendVerification({ email: form.email })}
          >
            {resendState.isSuccess
              ? 'Sent — check your inbox'
              : resendState.isLoading
                ? 'Sending…'
                : 'Resend verification email'}
          </button>
        )}

        <Button type="submit" variant="hero" size="xl" disabled={isLoading} className="mt-1 w-full">
          {isLoading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create workspace'}
        </Button>
      </form>

      <div className="mt-6 flex items-center gap-3 text-sm text-text-muted">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>

      <div className="mt-5">
        <GoogleSignInButton
          mode={mode}
          onCredential={handleGoogleCredential}
          onError={setGoogleScriptError}
        />
      </div>

      <button
        type="button"
        className={`${authLinkClass} mt-3`}
        onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
      >
        {mode === 'login'
          ? "Don't have a workspace? Create one"
          : 'Already have an account? Sign in'}
      </button>
    </AuthScreen>
  );
}

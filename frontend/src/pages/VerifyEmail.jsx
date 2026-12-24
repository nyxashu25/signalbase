import { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useVerifyEmailMutation, useResendVerificationMutation } from '../api/authApi.js';
import { setSession } from '../store/authSlice.js';
import { AuthField, AuthScreen, authLinkClass } from '../components/AuthScreen.jsx';
import { Button } from '../components/ui/Button.jsx';

export function VerifyEmail() {
  const location = useLocation();
  const token = new URLSearchParams(location.search).get('token');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [verifyEmail, verifyState] = useVerifyEmailMutation();
  const [resendVerification, resendState] = useResendVerificationMutation();
  const [resendEmail, setResendEmail] = useState('');
  // StrictMode/dev double-invokes effects — this guards against firing the
  // (rate-limited, one-shot) verify call twice for the same mount.
  const attempted = useRef(false);

  useEffect(() => {
    if (!token || attempted.current) return;
    attempted.current = true;
    (async () => {
      const result = await verifyEmail({ token });
      if (result.data) {
        dispatch(setSession(result.data));
        navigate('/app', { replace: true });
      }
    })();
  }, [token, verifyEmail, dispatch, navigate]);

  const error = token
    ? (verifyState.error?.data?.error?.message ?? 'Invalid or expired verification link')
    : 'Missing verification link';
  // Covers the brief window between a successful verify and the navigate()
  // that follows it, not just the uninitialized/loading states — a success
  // should never flash the error panel before redirecting.
  const stillConfirming = token && !verifyState.isError;

  if (stillConfirming) return <AuthScreen title="Confirming your email…" />;

  return (
    <AuthScreen title={error} failed>
      <p className="mt-3 text-[15px] leading-relaxed text-text-muted">
        Enter your email and we&rsquo;ll send a fresh confirm link.
      </p>
      <AuthField
        aria-label="Email"
        type="email"
        value={resendEmail}
        onChange={(e) => setResendEmail(e.target.value)}
        placeholder="you@company.com"
        className="mt-5"
      />
      <Button
        variant="hero"
        size="xl"
        disabled={!resendEmail || resendState.isLoading}
        className="mt-4 w-full"
        onClick={() => resendVerification({ email: resendEmail })}
      >
        {resendState.isSuccess
          ? 'Sent — check your inbox'
          : resendState.isLoading
            ? 'Sending…'
            : 'Resend verification email'}
      </Button>
      <Link to="/login" className={`${authLinkClass} mt-3`}>
        Back to sign in
      </Link>
    </AuthScreen>
  );
}

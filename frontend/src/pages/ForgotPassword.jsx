import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForgotPasswordMutation } from '../api/authApi.js';
import { AuthError, AuthField, AuthScreen, authLinkClass } from '../components/AuthScreen.jsx';
import { Button } from '../components/ui/Button.jsx';

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [forgotPassword, { isLoading, isSuccess, error }] = useForgotPasswordMutation();

  async function handleSubmit(e) {
    e.preventDefault();
    await forgotPassword({ email });
  }

  if (isSuccess) {
    return (
      <AuthScreen title="Check your email">
        <p className="mt-3 text-[15px] leading-relaxed text-text-muted">
          If an account exists for{' '}
          <strong className="break-words font-semibold text-text">{email}</strong>, we&rsquo;ve sent
          it a link to choose a new password. The link works once and expires in an hour.
        </p>
        <Link to="/login" className={`${authLinkClass} mt-3`}>
          Back to sign in
        </Link>
      </AuthScreen>
    );
  }

  return (
    <AuthScreen title="Reset your password">
      <p className="mt-2 text-[15px] leading-relaxed text-text-muted">
        Enter your account email and we&rsquo;ll send you a link to choose a new one.
      </p>
      <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit}>
        <AuthField
          label="Email"
          type="email"
          required
          autoFocus
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {error && (
          <AuthError>
            {error.data?.error?.message || 'Something went wrong. Please try again.'}
          </AuthError>
        )}
        <Button
          type="submit"
          variant="hero"
          size="xl"
          disabled={isLoading || !email}
          className="mt-1 w-full"
        >
          {isLoading ? 'Sending…' : 'Send reset link'}
        </Button>
      </form>
      <Link to="/login" className={`${authLinkClass} mt-3`}>
        Back to sign in
      </Link>
    </AuthScreen>
  );
}

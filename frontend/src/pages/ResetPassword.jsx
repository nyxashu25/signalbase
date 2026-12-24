import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useResetPasswordMutation } from '../api/authApi.js';
import { AuthError, AuthField, AuthScreen, authLinkClass } from '../components/AuthScreen.jsx';
import { Button } from '../components/ui/Button.jsx';

const MIN_LENGTH = 8;

export function ResetPassword() {
  const location = useLocation();
  const token = new URLSearchParams(location.search).get('token');
  const [form, setForm] = useState({ next: '', confirm: '' });
  const [resetPassword, { isLoading, isSuccess, error }] = useResetPasswordMutation();

  const mismatch = form.confirm.length > 0 && form.next !== form.confirm;
  const canSubmit = token && form.next.length >= MIN_LENGTH && form.next === form.confirm;

  async function handleSubmit(e) {
    e.preventDefault();
    await resetPassword({ token, newPassword: form.next });
  }

  if (isSuccess) {
    return (
      <AuthScreen title="Password changed">
        <p className="mt-3 text-[15px] leading-relaxed text-text-muted">
          Your new password is set. Sign in with it to get back to your workspace.
        </p>
        <Button to="/login" variant="hero" size="xl" className="mt-6 w-full">
          Sign in
        </Button>
      </AuthScreen>
    );
  }

  if (!token) {
    return (
      <AuthScreen title="Missing reset link" failed>
        <Link to="/forgot-password" className={`${authLinkClass} mt-3`}>
          Request a new reset link
        </Link>
      </AuthScreen>
    );
  }

  return (
    <AuthScreen title="Choose a new password">
      <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit}>
        <AuthField
          label="New password"
          type="password"
          required
          autoFocus
          minLength={MIN_LENGTH}
          autoComplete="new-password"
          value={form.next}
          onChange={(e) => setForm((f) => ({ ...f, next: e.target.value }))}
        />
        <AuthField
          label="Confirm new password"
          type="password"
          required
          autoComplete="new-password"
          value={form.confirm}
          onChange={(e) => setForm((f) => ({ ...f, confirm: e.target.value }))}
        />
        {mismatch && <AuthError>Passwords don&rsquo;t match.</AuthError>}
        {error && (
          <AuthError>
            {error.data?.error?.message || 'Could not reset the password. Please try again.'}
          </AuthError>
        )}
        <Button
          type="submit"
          variant="hero"
          size="xl"
          disabled={isLoading || !canSubmit}
          className="mt-1 w-full"
        >
          {isLoading ? 'Saving…' : 'Set new password'}
        </Button>
      </form>
      <p className="mt-5 text-sm leading-relaxed text-text-muted">
        At least {MIN_LENGTH} characters. Link expired?{' '}
        <Link
          to="/forgot-password"
          className="font-medium text-primary underline underline-offset-4"
        >
          Request a new one
        </Link>
        .
      </p>
    </AuthScreen>
  );
}

import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useGetInviteInfoQuery, useAcceptInviteMutation } from '../api/authApi.js';
import { setSession } from '../store/authSlice.js';
import { AuthError, AuthField, AuthScreen, authLinkClass } from '../components/AuthScreen.jsx';
import { Button } from '../components/ui/Button.jsx';

const MIN_LENGTH = 8;

// Landing page for the emailed (or copied) workspace-invite link. The token
// proves control of the invited inbox, so an existing account joins with one
// click and a new one only needs a name + password — no separate signup.
export function AcceptInvite() {
  const location = useLocation();
  const token = new URLSearchParams(location.search).get('token');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    data: info,
    isLoading,
    error: infoError,
  } = useGetInviteInfoQuery(token, { skip: !token });
  const [acceptInvite, acceptState] = useAcceptInviteMutation();
  const [form, setForm] = useState({ name: '', password: '' });

  async function handleAccept(e) {
    e?.preventDefault();
    const body = info.accountExists ? { token } : { token, ...form };
    const result = await acceptInvite(body);
    if (result.data) {
      dispatch(setSession(result.data));
      navigate('/app', { replace: true });
    }
  }

  const error =
    (!token && 'Missing invite link') ||
    (infoError && (infoError.data?.error?.message || 'Invalid or expired invite link')) ||
    (acceptState.error &&
      (acceptState.error.data?.error?.message || 'Could not accept the invite. Please try again.'));

  if (!token || infoError) {
    return (
      <AuthScreen title={error} failed>
        <p className="mt-3 text-[15px] leading-relaxed text-text-muted">
          Invites expire after 7 days and can be revoked — ask the person who invited you to send a
          fresh one.
        </p>
        <Link to="/login" className={`${authLinkClass} mt-3`}>
          Back to sign in
        </Link>
      </AuthScreen>
    );
  }

  if (isLoading || !info) return <AuthScreen title="Checking your invite…" />;

  return (
    <AuthScreen title={`Join ${info.workspaceName} on DataPit`}>
      <p className="mt-3 text-[15px] leading-relaxed text-text-muted">
        <strong className="font-semibold text-text">{info.inviterName}</strong> invited{' '}
        <strong className="break-words font-semibold text-text">{info.email}</strong> to join as{' '}
        {info.role === 'ADMIN' ? 'an admin' : 'a member'}.
      </p>

      {info.accountExists ? (
        <>
          <p className="mt-3 text-[15px] leading-relaxed text-text-muted">
            You already have a DataPit account with this email — accepting adds {info.workspaceName}{' '}
            to it. You can switch workspaces any time from the account menu.
          </p>
          {acceptState.error && (
            <div className="mt-4">
              <AuthError>{error}</AuthError>
            </div>
          )}
          <Button
            variant="hero"
            size="xl"
            disabled={acceptState.isLoading}
            onClick={handleAccept}
            className="mt-6 w-full !whitespace-normal"
          >
            {acceptState.isLoading ? 'Joining…' : `Accept & open ${info.workspaceName}`}
          </Button>
        </>
      ) : (
        <form className="mt-6 flex flex-col gap-4" onSubmit={handleAccept}>
          <AuthField
            label="Your name"
            type="text"
            required
            autoFocus
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
          <AuthField
            label="Choose a password"
            type="password"
            required
            minLength={MIN_LENGTH}
            autoComplete="new-password"
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
          />
          {acceptState.error && <AuthError>{error}</AuthError>}
          <Button
            type="submit"
            variant="hero"
            size="xl"
            disabled={acceptState.isLoading || !form.name || form.password.length < MIN_LENGTH}
            className="mt-1 w-full"
          >
            {acceptState.isLoading ? 'Creating your account…' : 'Create account & join'}
          </Button>
        </form>
      )}
    </AuthScreen>
  );
}

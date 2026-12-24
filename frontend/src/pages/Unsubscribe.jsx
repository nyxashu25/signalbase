import { useEffect, useRef } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useUnsubscribeMutation } from '../api/notificationsApi.js';
import { AuthScreen, authLinkClass } from '../components/AuthScreen.jsx';

export function Unsubscribe() {
  const location = useLocation();
  const token = new URLSearchParams(location.search).get('token');
  const [unsubscribe, state] = useUnsubscribeMutation();
  const attempted = useRef(false);

  useEffect(() => {
    if (!token || attempted.current) return;
    attempted.current = true;
    unsubscribe({ token });
  }, [token, unsubscribe]);

  const failed = !token || state.isError;
  const title = !token
    ? 'Missing unsubscribe link.'
    : state.isSuccess
      ? 'You’re unsubscribed from DataPit promotional emails.'
      : state.isError
        ? (state.error?.data?.error?.message ?? 'This unsubscribe link is invalid.')
        : 'Unsubscribing…';

  return (
    <AuthScreen title={title} failed={failed}>
      {state.isSuccess && (
        <p className="mt-3 text-[15px] leading-relaxed text-text-muted">
          You&rsquo;ll still receive account and billing notifications.
        </p>
      )}
      <Link to="/" className={`${authLinkClass} mt-3`}>
        Back to DataPit
      </Link>
    </AuthScreen>
  );
}

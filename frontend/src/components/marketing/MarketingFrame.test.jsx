import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MarketingFrame } from './MarketingFrame.jsx';
import { authenticatedState, renderWithProviders } from '../../test/testUtils.jsx';

const renderFrame = (options) =>
  renderWithProviders(
    <MarketingFrame>
      <h1>Page</h1>
    </MarketingFrame>,
    options,
  );

describe('MarketingFrame', () => {
  it('wraps the page in nav, main and footer, with a skip link to the content', () => {
    renderFrame();
    const main = screen.getByRole('main');
    expect(within(main).getByRole('heading', { name: 'Page' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
      'href',
      `#${main.id}`,
    );
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('marks the current page in the nav', () => {
    renderFrame({ route: '/pricing' });
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(within(nav).getByRole('link', { name: 'Pricing' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(nav).getByRole('link', { name: 'Product' })).not.toHaveAttribute('aria-current');
  });

  it('sends a signed-out reader to sign-up and a signed-in one to the app', () => {
    const { unmount } = renderFrame();
    const header = () => within(screen.getByRole('banner'));
    expect(header().getByRole('link', { name: 'Start free' })).toHaveAttribute(
      'href',
      '/login?mode=register',
    );
    expect(header().getByRole('link', { name: 'Log in' })).toHaveAttribute('href', '/login');
    unmount();

    renderFrame({ preloadedState: authenticatedState });
    expect(header().getByRole('link', { name: 'Go to dashboard' })).toHaveAttribute('href', '/app');
    expect(header().queryByRole('link', { name: 'Start free' })).not.toBeInTheDocument();
    expect(header().queryByRole('link', { name: 'Log in' })).not.toBeInTheDocument();
  });

  it('opens the phone menu, and closes it with Escape or by following a link', async () => {
    const user = userEvent.setup();
    renderFrame();
    const button = screen.getByRole('button', { name: 'Open menu' });
    expect(button).toHaveAttribute('aria-expanded', 'false');

    await user.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    const menu = document.getElementById(button.getAttribute('aria-controls'));
    expect(within(menu).getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '/contact');

    await user.keyboard('{Escape}');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveFocus();

    await user.click(button);
    await user.click(
      within(document.getElementById(button.getAttribute('aria-controls'))).getByRole('link', {
        name: 'Pricing',
      }),
    );
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });
});

import { PageHero } from '../../components/marketing/PageHero.jsx';
import { Button } from '../../components/ui/Button.jsx';

/**
 * Any URL no route claims. The server answers these with a real 404 status
 * (the prerendered 404.html); this is what that page, and a client-side
 * navigation to a dead link, shows.
 */
export function NotFound() {
  return (
    <PageHero
      eyebrow="Error 404"
      title="Page not found."
      sub="The link may be old or mistyped. Everything DataPit does is one click away from here."
    >
      <Button to="/" variant="hero" size="xl">
        Back to home
      </Button>
      <Button to="/product" size="xl">
        See the product
      </Button>
      <Button to="/pricing" size="xl">
        See pricing
      </Button>
    </PageHero>
  );
}

import { Link } from 'react-router-dom';
import { FilmPlayer } from '../../components/marketing/FilmPlayer.jsx';
import { PageHero } from '../../components/marketing/PageHero.jsx';
import { Section } from '../../components/marketing/Section.jsx';
import { formatDay } from '../../components/marketing/ContentArticle.jsx';
import { filmById } from '../../data/films.js';
import { CONTENT_PAGES } from '../../content/registry.generated.js';

const FILM = filmById('guides');

/** Every published guide, newest first — built from the content registry. */
export function BlogIndex() {
  const posts = CONTENT_PAGES.filter((p) => p.section === 'blog' && p.published).sort((a, b) =>
    b.updated.localeCompare(a.updated),
  );
  return (
    <>
      <PageHero
        eyebrow="Guides"
        title="Prospecting guides."
        sub="Practical guides to B2B prospecting: finding and checking work email addresses, building contact lists and running outreach that gets replies."
        width={FILM ? 'page' : 'content'}
        aside={FILM && <FilmPlayer film={FILM} priority />}
      />
      <Section id="guides" width="content" spacing="sm">
        {posts.length === 0 ? (
          <p className="text-base text-text-muted">The first guides are on their way.</p>
        ) : (
          <ul className="divide-y divide-border border-y border-border">
            {posts.map((post) => (
              <li key={post.path}>
                <Link
                  to={post.path}
                  className="group grid gap-x-12 gap-y-2 rounded-sm py-7 md:grid-cols-[minmax(0,1fr)_auto]"
                >
                  <h2 className="max-w-[40rem] text-card text-text group-hover:text-primary group-hover:underline group-hover:decoration-primary/40 group-hover:underline-offset-4">
                    {post.title.replace(/ \| DataPit$/, '')}
                  </h2>
                  <p className="max-w-[40rem] text-base leading-relaxed text-text-muted">
                    {post.description}
                  </p>
                  <p className="text-sm text-text-muted md:col-start-2 md:row-start-1 md:pt-1">
                    Updated <time dateTime={post.updated}>{formatDay(post.updated)}</time>
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </>
  );
}

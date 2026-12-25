import { FilmPlayer } from './FilmPlayer.jsx';
import { Section, SectionHeading } from './Section.jsx';

/**
 * A page's video in a band of its own, for pages whose hero already has
 * something beside the text. Renders nothing while there is no film.
 */
export function FilmBand({ film, title, sub, tone = 'mist' }) {
  if (!film) return null;
  return (
    <Section tone={tone} spacing="sm">
      <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
        <SectionHeading title={title} sub={sub} />
        <FilmPlayer film={film} />
      </div>
    </Section>
  );
}

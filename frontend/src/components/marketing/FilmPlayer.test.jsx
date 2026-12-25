import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { FilmPlayer } from './FilmPlayer.jsx';
import { Home } from '../../pages/marketing/Home.jsx';
import { filmForPath } from '../../data/films.js';
import { CONTENT_PAGES } from '../../content/registry.generated.js';

const FILM = {
  id: 'pricing',
  title: 'How DataPit pricing works',
  to: '#plans',
  action: 'Compare plans',
  seconds: 40,
  cardAt: 37.5,
  files: '/assets/films/pricing-1a2b3c4d',
};

// jsdom has media elements but no player behind them, so these keep the two
// things the player reads: whether a film is paused, and where it is.
const paused = new WeakMap();
let play;
const realMatchMedia = window.matchMedia;
const media = (matching) => {
  window.matchMedia = (query) => ({ ...realMatchMedia(query), matches: matching.includes(query) });
};

beforeEach(() => {
  play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function start() {
    paused.set(this, false);
    fireEvent.play(this);
    fireEvent.playing(this);
    return Promise.resolve();
  });
  vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {});
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function stop() {
    paused.set(this, true);
    fireEvent.pause(this);
  });
  vi.spyOn(HTMLMediaElement.prototype, 'paused', 'get').mockImplementation(function isPaused() {
    return paused.get(this) ?? true;
  });
  media(['(min-width: 640px)']);
});

afterEach(() => {
  cleanup(); // while jsdom's missing player is still stood in for
  vi.restoreAllMocks();
  window.matchMedia = realMatchMedia;
});

const show = (props) =>
  render(
    <MemoryRouter>
      <FilmPlayer film={FILM} {...props} />
    </MemoryRouter>,
  ).container.querySelector('video');

const press = (name) => fireEvent.click(screen.getByRole('button', { name }));
const start = () => press(/^Play video/);
const at = (video, seconds) => {
  video.currentTime = seconds;
  fireEvent.timeUpdate(video);
};

describe('FilmPlayer', () => {
  it('loads no video until someone presses play', () => {
    const video = show();
    expect(video.getAttribute('src')).toBeNull();
    expect(play).not.toHaveBeenCalled();
    expect(
      screen.getByRole('button', { name: 'Play video: How DataPit pricing works, 40 seconds' }),
    ).toBeInTheDocument();
  });

  it('plays the wide cut with sound when asked', () => {
    const video = show();
    start();
    expect(video.getAttribute('src')).toBe('/assets/films/pricing-1a2b3c4d-wide.mp4');
    expect(video.muted).toBe(false);
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument();
  });

  it('plays the tall cut on phones', () => {
    media([]);
    const video = show();
    start();
    expect(video.getAttribute('src')).toBe('/assets/films/pricing-1a2b3c4d-phone.mp4');
  });

  it('silences the other film when one is started from the system’s media controls', () => {
    const { container } = render(
      <MemoryRouter>
        <FilmPlayer film={{ ...FILM, title: 'The intro' }} />
        <FilmPlayer film={{ ...FILM, title: 'The demo' }} />
      </MemoryRouter>,
    );
    const [intro, demo] = container.querySelectorAll('video');
    press(/^Play video: The intro/);
    press(/^Play video: The demo/);
    expect(intro.paused).toBe(true);
    fireEvent.play(intro);
    expect(demo.paused).toBe(true);
  });

  it('turns the sound off and on without moving the film', () => {
    const video = show();
    start();
    at(video, 20);
    press('Mute');
    expect(video.muted).toBe(true);
    press('Unmute');
    expect(video.muted).toBe(false);
    expect(video.currentTime).toBe(20);
  });

  it('turns the closing prompt into a link', () => {
    const video = show();
    start();
    expect(screen.queryByRole('link', { name: 'Compare plans' })).not.toBeInTheDocument();
    at(video, 38);
    expect(screen.getByRole('link', { name: 'Compare plans' })).toHaveAttribute('href', '#plans');
  });

  it('continues from a place chosen after the end', () => {
    const video = show();
    start();
    fireEvent.ended(video);
    expect(screen.getByRole('button', { name: 'Watch again' })).toBeInTheDocument();
    fireEvent.change(screen.getByRole('slider'), { target: { value: '10' } });
    press('Play');
    expect(video.currentTime).toBe(10);
  });

  it('starts over when the bar was left at the very end', () => {
    const video = show();
    start();
    press('Pause');
    fireEvent.change(screen.getByRole('slider'), { target: { value: '40' } });
    press('Play');
    expect(video.currentTime).toBe(0);
  });

  it('moves five seconds with the arrow keys', () => {
    const video = show();
    start();
    at(video, 20);
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowRight' });
    expect(video.currentTime).toBe(25);
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowLeft' });
    expect(video.currentTime).toBe(20);
  });

  it('plays and pauses with Space on the position bar, and leaves Alt and an arrow alone', () => {
    const video = show();
    start();
    at(video, 20);
    const bar = screen.getByRole('slider');
    // fireEvent answers false when the browser's own reaction was prevented.
    expect(fireEvent.keyDown(bar, { key: ' ' })).toBe(false);
    expect(video.paused).toBe(true);
    expect(fireEvent.keyDown(bar, { key: 'ArrowLeft', altKey: true })).toBe(true);
    expect(video.currentTime).toBe(20);
  });

  it('counts a double click on the picture as one', () => {
    const video = show();
    start();
    screen.getByRole('button', { name: 'Pause' }).blur(); // the browser moves the focus to the picture
    fireEvent.click(video, { detail: 2 });
    expect(video.paused).toBe(false);
    expect(screen.getByRole('button', { name: 'Pause' })).toHaveFocus();
    fireEvent.click(video, { detail: 1 });
    expect(video.paused).toBe(true);
  });

  it('keeps the keyboard focus on a control', () => {
    show();
    screen.getByRole('button', { name: /^Play video/ }).focus();
    start();
    expect(screen.getByRole('button', { name: 'Pause' })).toHaveFocus();

    const sound = screen.getByRole('button', { name: 'Mute' });
    sound.focus();
    fireEvent.click(sound);
    expect(screen.getByRole('button', { name: 'Unmute' })).toHaveFocus();
  });

  it('says so when the film could not be loaded, and goes on from there on the next try', () => {
    const video = show();
    start();
    at(video, 20);
    screen.getByRole('button', { name: 'Mute' }).focus();
    fireEvent.error(video);
    expect(screen.getByRole('status')).toHaveTextContent('The video didn’t load.');
    expect(screen.getByRole('button', { name: 'Play' })).toHaveFocus();

    video.currentTime = 0;
    start();
    fireEvent.loadedMetadata(video);
    expect(video.currentTime).toBe(20);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('says that it is loading when the film stands still for a while', () => {
    vi.useFakeTimers();
    try {
      const video = show();
      start();
      fireEvent.waiting(video);
      expect(screen.getByRole('status')).toBeEmptyDOMElement();
      act(() => vi.advanceTimersByTime(1000));
      expect(screen.getByRole('status')).toHaveTextContent('Loading the video');
      fireEvent.playing(video);
      expect(screen.getByRole('status')).toBeEmptyDOMElement();
    } finally {
      vi.useRealTimers();
    }
  });

  it('loads the captions with the film', () => {
    const track = show().querySelector('track');
    expect(track).not.toHaveAttribute('src');
    start();
    expect(track).toHaveAttribute('src', '/assets/films/pricing-1a2b3c4d.vtt');

    // They fail together, and Chrome only asks for the same captions again
    // when they were taken away in between.
    fireEvent.error(track.parentElement);
    expect(track).not.toHaveAttribute('src');
  });

  it('asks for the film again after a failure', () => {
    const video = show();
    start();
    fireEvent.error(video);
    Object.defineProperty(video, 'error', { value: { code: 2 } });
    const track = video.querySelector('track');
    start();
    expect(play).toHaveBeenCalledTimes(2);
    expect(track).toHaveAttribute('src', '/assets/films/pricing-1a2b3c4d.vtt');
  });

  it('stops the download when the visitor leaves the page', () => {
    const { container, unmount } = render(
      <MemoryRouter>
        <FilmPlayer film={FILM} />
      </MemoryRouter>,
    );
    const video = container.querySelector('video');
    start();
    unmount();
    expect(video.getAttribute('src')).toBeNull();
    expect(video.load).toHaveBeenCalled();
  });

  it('can turn the captions off', () => {
    show();
    const button = screen.getByRole('button', { name: 'Captions' });
    expect(button).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'false');
  });
});

describe('page films', () => {
  it('starts and loads neither of the homepage films by itself', () => {
    const { container } = render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    );
    const videos = [...container.querySelectorAll('video')];
    expect(videos).toHaveLength(2);
    for (const video of videos) {
      expect(video).not.toHaveAttribute('autoplay');
      expect(video).not.toHaveAttribute('src');
      expect(video).toHaveAttribute('preload', 'none');
    }
    expect(play).not.toHaveBeenCalled();
    expect(screen.getAllByRole('button', { name: /^Play video/ })).toHaveLength(2);
  });

  it('gives every published page a film, apart from the privacy page', () => {
    const missing = CONTENT_PAGES.filter((page) => page.published && !filmForPath(page.path));
    expect(missing.map((page) => page.path)).toEqual(['/chrome-extension/privacy']);
  });
});

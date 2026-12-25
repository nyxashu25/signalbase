import { forwardRef, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Captions,
  CaptionsOff,
  Loader2,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { cn } from '../ui/cn.js';

// The width at which the page switches from the tall cut to the wide one
// (Tailwind's `sm`, which the frame's shape follows until a film starts).
const WIDE_CUT = '(min-width: 640px)';
// How far an arrow key moves the film.
const SKIP_SECONDS = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 };

// How long a film may stand still before the player says it's loading.
const PATIENCE_MS = 600;

// The films are light in either theme, so what's drawn over them has fixed
// colors: the light theme's text, tint and violet.
const FOCUS_ON_FILM = 'focus-visible:outline-[#7c00ba]';
const BADGE_ON_FILM =
  'absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#7c00ba] text-white sm:h-[72px] sm:w-[72px]';

// Where each cut leaves room for captions and draws its closing button.
const CUTS = {
  wide: {
    ratio: 16 / 9,
    shape: 'aspect-video',
    caption: 'top-[92%] text-[length:max(15px,2.3cqw)]',
    card: 'inset-x-[26%] top-[50%] h-[14%]',
  },
  phone: {
    ratio: 4 / 5,
    shape: 'aspect-[4/5]',
    caption: 'top-[89.5%] text-[length:max(15px,4.63cqw)]',
    card: 'inset-x-[8%] top-[48%] h-[13%]',
  },
};

const clock = (seconds) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

const spokenLength = (seconds) => {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return [
    minutes > 0 && `${minutes} minute${minutes === 1 ? '' : 's'}`,
    rest > 0 && `${rest} seconds`,
  ]
    .filter(Boolean)
    .join(' ');
};

// Only one film on the page plays at a time.
let playing = null;

/**
 * A page's video (data/films.js): the wide cut, or the tall one on phones.
 * It never starts by itself: until the visitor presses play, nothing but the
 * still picture loads. `priority` is for a film beside the headline, whose
 * picture is the largest thing on the first screen. Captions are on until
 * they're turned off, in the strip the films leave free.
 */
export function FilmPlayer({ film, priority = false }) {
  const playerRef = useRef(null);
  const videoRef = useRef(null);
  const trackRef = useRef(null);
  const playRef = useRef(null);
  // idle → playing ⇄ paused → ended
  const [state, setState] = useState('idle');
  // Which cut is loaded; null until the film first plays.
  const [cut, setCut] = useState(null);
  const [muted, setMuted] = useState(false);
  // The film stands still because its data hasn't arrived.
  const [waiting, setWaiting] = useState(false);
  const [slow, setSlow] = useState(false);
  // The film didn't load.
  const [failed, setFailed] = useState(false);
  const [time, setTime] = useState(0);
  const [caption, setCaption] = useState('');
  const [showCaptions, setShowCaptions] = useState(true);
  const [fullScreen, setFullScreen] = useState(false);
  // Where to go once the file is there: a seek before that, or a retry.
  const startAt = useRef(0);

  // Captions come from the .vtt; we draw them, so they sit in their strip.
  useEffect(() => {
    const track = trackRef.current.track;
    if (!track) return undefined;
    const update = () => {
      setCaption([...(track.activeCues ?? [])].map((cue) => cue.text).join(' '));
    };
    track.addEventListener('cuechange', update);
    return () => track.removeEventListener('cuechange', update);
  }, []);

  useEffect(() => {
    const update = () => setFullScreen(document.fullscreenElement === playerRef.current);
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);

  useEffect(() => {
    if (!waiting) return undefined;
    const timer = setTimeout(() => setSlow(true), PATIENCE_MS);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [waiting]);

  useEffect(() => {
    const video = videoRef.current;
    return () => {
      if (playing === video) playing = null;
      // Don't go on downloading a film on a page the visitor has left.
      if (video.src) {
        video.removeAttribute('src');
        video.load();
      }
    };
  }, []);

  function play() {
    const video = videoRef.current;
    if (!video.src || video.error) {
      const chosen = window.matchMedia(WIDE_CUT).matches ? 'wide' : 'phone';
      setCut(chosen);
      // The picture stays until the first frame has arrived.
      video.poster = `${film.files}-${chosen}.webp`;
      // The captions come with it. Before the film is asked for, nothing does.
      trackRef.current.src = `${film.files}.vtt`;
      if (trackRef.current.track) trackRef.current.track.mode = 'hidden';
      video.src = `${film.files}-${chosen}.mp4`;
    }
    setFailed(false);
    setState('playing');
    // A browser may refuse to start it; the play button is still there.
    video.play()?.catch(() => video.paused && setState((s) => (s === 'playing' ? 'paused' : s)));
  }

  function toggle() {
    if (state === 'playing') {
      videoRef.current.pause();
      return;
    }
    // Also when the bar was moved to the very end.
    if (videoRef.current.currentTime >= film.seconds) videoRef.current.currentTime = 0;
    play();
  }

  function handlePictureClick(e) {
    if (e.detail <= 1) toggle(); // The second half of a double click would undo the first.
    playRef.current?.focus({ preventScroll: true });
  }

  // Back to the picture and the big button, which asks for the file again and
  // goes on from the same place.
  function handleError() {
    setFailed(true);
    setWaiting(false);
    startAt.current = time;
    // Browsers don't ask twice for captions that failed, unless they were taken away.
    trackRef.current.removeAttribute('src');
    // Most of the controls are about to go.
    if (playerRef.current.contains(document.activeElement))
      playRef.current?.focus({ preventScroll: true });
    setState('idle');
  }

  function seek(to) {
    const seconds = Math.min(Math.max(to, 0), film.seconds);
    const video = videoRef.current;
    if (!video.readyState) startAt.current = seconds;
    video.currentTime = seconds;
    setTime(seconds);
    setState((s) => (s === 'ended' ? 'paused' : s));
  }

  function toggleFullScreen() {
    const video = videoRef.current;
    if (document.fullscreenElement) document.exitFullscreen()?.catch(() => {});
    else if (playerRef.current.requestFullscreen)
      playerRef.current.requestFullscreen()?.catch(() => {});
    else if (video.webkitEnterFullscreen) {
      // iPhones show the video alone, so the browser's own captions take over.
      try {
        video.webkitEnterFullscreen();
      } catch {
        return; // Not loaded yet; the button is still there.
      }
      const track = video.textTracks?.[0];
      if (!track || !showCaptions) return;
      track.mode = 'showing';
      video.addEventListener('webkitendfullscreen', () => (track.mode = 'hidden'), { once: true });
    }
  }

  const started = state !== 'idle';
  const { ratio, shape, caption: captionPlace, card } = CUTS[cut ?? 'wide'];
  const playLabel = { playing: 'Pause', ended: 'Watch again' }[state] ?? 'Play';
  const PlayIcon = { playing: Pause, ended: RotateCcw }[state] ?? Play;

  return (
    <div
      ref={playerRef}
      role="group"
      aria-label={`Video: ${film.title}`}
      className={cn(
        'overflow-hidden bg-surface-elevated text-text',
        fullScreen ? 'flex flex-col justify-center' : 'rounded-lg border border-border',
      )}
    >
      <div
        className={cn(
          'relative mx-auto flex items-center justify-center overflow-hidden bg-[#f5edfc] [container-type:inline-size]',
          started ? shape : 'aspect-[4/5] sm:aspect-video',
          !fullScreen && 'w-full',
        )}
        // Full screen: as large as fits above the controls, in the film's own shape.
        style={fullScreen ? { width: `min(100%, calc((100dvh - 86px) * ${ratio}))` } : undefined}
      >
        {/* The visitor's own click on the picture; the buttons below do the same for the keyboard. */}
        <video
          ref={videoRef}
          className="h-full w-full cursor-pointer object-contain"
          playsInline
          preload="none"
          tabIndex={-1}
          aria-label={film.title}
          onClick={handlePictureClick}
          onLoadedMetadata={(e) => {
            if (startAt.current) e.currentTarget.currentTime = startAt.current;
            startAt.current = 0;
          }}
          // Also when it's started from a headset or the system's media controls.
          onPlay={(e) => {
            if (playing && playing !== e.currentTarget) playing.pause();
            playing = e.currentTarget;
            setState('playing');
          }}
          onPlaying={() => setWaiting(false)}
          onWaiting={() => setWaiting(true)}
          onPause={(e) => {
            setWaiting(false);
            if (!e.currentTarget.ended) setState((s) => (s === 'idle' ? s : 'paused'));
          }}
          onEnded={() => {
            setWaiting(false);
            setState('ended');
          }}
          onError={handleError}
          onTimeUpdate={(e) => setTime(startAt.current || e.currentTarget.currentTime)}
          // An iPhone's own full-screen player has a sound button too.
          onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
        >
          <track ref={trackRef} kind="captions" srcLang="en" label="English" />
        </video>

        {!started && (
          <button
            type="button"
            onClick={() => {
              toggle();
              // This button is about to go: hand its focus to the one that stays.
              playRef.current?.focus({ preventScroll: true });
            }}
            aria-label={`Play video: ${film.title}, ${spokenLength(film.seconds)}`}
            className={cn('group absolute inset-0 focus-visible:-outline-offset-4', FOCUS_ON_FILM)}
          >
            <picture>
              <source media={WIDE_CUT} srcSet={`${film.files}-wide.webp`} />
              <img
                src={`${film.files}-phone.webp`}
                alt=""
                loading={priority ? 'eager' : 'lazy'}
                // Spread, because React 18 only knows this attribute in lower case.
                {...(priority && { fetchpriority: 'high' })}
                className="h-full w-full object-cover"
              />
            </picture>
            <span
              className={cn(
                BADGE_ON_FILM,
                'transition-colors duration-150 group-hover:bg-[#610091]',
              )}
            >
              <Play className="ml-1 h-7 w-7 fill-current" aria-hidden="true" />
            </span>
          </button>
        )}

        {started && slow && (
          <span className={cn('pointer-events-none', BADGE_ON_FILM)}>
            <Loader2
              className="h-7 w-7 animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
          </span>
        )}

        {started && showCaptions && caption && (
          <p
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute inset-x-[4%] -translate-y-1/2 text-balance text-center font-semibold leading-[1.25] text-[#180022]',
              captionPlace,
            )}
          >
            {/* Never split "follow-up" over two lines. */}
            {caption.replaceAll('-', '\u2011')}
          </p>
        )}

        {/* The film closes on its next step, drawn like a button; this makes it one. */}
        {started && time >= film.cardAt && (
          <CardLink to={film.to} className={cn('absolute rounded-lg', FOCUS_ON_FILM, card)}>
            <span className="sr-only">{film.action}</span>
          </CardLink>
        )}
      </div>

      <div className="border-t border-border">
        <input
          type="range"
          min={0}
          max={film.seconds}
          step={0.1}
          value={Math.min(time, film.seconds)}
          disabled={!started}
          onChange={(e) => seek(Number(e.target.value))}
          onKeyDown={(e) => {
            // Leave the browser its shortcuts: Alt and the left arrow go back.
            if (e.altKey || e.ctrlKey || e.metaKey) return;
            if (e.key === ' ') {
              e.preventDefault(); // It would scroll the page.
              if (!e.repeat) toggle();
              return;
            }
            const skip = SKIP_SECONDS[e.key];
            if (!skip) return;
            e.preventDefault();
            seek(videoRef.current.currentTime + skip);
          }}
          aria-label="Position in the video"
          aria-valuetext={`${clock(time)} of ${clock(film.seconds)}`}
          className="film-position block w-full"
          style={{ '--played': `${(Math.min(time, film.seconds) / film.seconds) * 100}%` }}
        />
        {/* From the left, away from the site's chat button. */}
        <div className="flex items-center px-2 py-2 sm:gap-1">
          <ControlButton ref={playRef} icon={PlayIcon} label={playLabel} onClick={toggle} />
          {/* Always here, because screen readers only announce changes. */}
          <span role="status" className={failed ? 'px-1 text-sm leading-tight' : 'sr-only'}>
            {failed && 'The video didn’t load. Please try again.'}
            {started && slow && 'Loading the video'}
          </span>
          {!failed && (
            <span className="whitespace-nowrap px-1 text-sm tabular-nums text-text-muted sm:pr-3">
              {started && `${clock(time)} / `}
              {clock(film.seconds)}
            </span>
          )}
          {started && (
            <ControlButton
              icon={muted ? VolumeX : Volume2}
              label={muted ? 'Unmute' : 'Mute'}
              onClick={() => {
                videoRef.current.muted = !muted;
                setMuted(!muted);
              }}
            />
          )}
          <ControlButton
            icon={showCaptions ? Captions : CaptionsOff}
            label="Captions"
            pressed={showCaptions}
            onClick={() => setShowCaptions((on) => !on)}
          />
          {(started || fullScreen) && (
            <ControlButton
              icon={fullScreen ? Minimize : Maximize}
              label={fullScreen ? 'Exit full screen' : 'Full screen'}
              onClick={toggleFullScreen}
            />
          )}
        </div>
      </div>
    </div>
  );
}

const ControlButton = forwardRef(function ControlButton(
  { icon: Icon, label, pressed, onClick },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      className={cn(
        'flex h-11 w-11 shrink-0 items-center justify-center rounded-md transition-colors duration-150 hover:bg-surface-hover hover:text-text',
        pressed ? 'text-primary' : 'text-text-muted',
      )}
    >
      <Icon className="h-5 w-5" aria-hidden="true" />
    </button>
  );
});

/** Another page, a place on this one, or another site. */
function CardLink({ to, children, ...rest }) {
  if (to.startsWith('/'))
    return (
      <Link to={to} {...rest}>
        {children}
      </Link>
    );
  if (to.startsWith('#'))
    return (
      <a
        href={to}
        // The place is on the page behind the film.
        onClick={() => document.fullscreenElement && document.exitFullscreen()}
        {...rest}
      >
        {children}
      </a>
    );
  return (
    <a href={to} target="_blank" rel="noopener noreferrer" {...rest}>
      {children}
    </a>
  );
}

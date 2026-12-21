import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BackgroundFilm } from '../components/layout/BackgroundFilm';

function layout(menuOpen = false) {
  return (
    <MemoryRouter>
      <BackgroundFilm menuOpen={menuOpen} />
      <main id="main-content"><div className="home-story" /></main>
    </MemoryRouter>
  );
}

describe('Background film', () => {
  let inView: (visible: boolean) => void;
  const video = () => document.querySelector('.background-film video');

  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        inView = isIntersecting => act(() => callback([{ isIntersecting }]));
      }
      observe(section: Element) { expect(section).toHaveClass('home-story'); }
      disconnect() {}
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('plays without controls and pauses when offscreen or covered by the menu', () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play');
    const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause');
    const { rerender } = render(layout());
    expect(video()).toBeNull();
    inView(true);
    expect(play).toHaveBeenCalledOnce();
    fireEvent.playing(video()!);
    expect(video()).not.toHaveAttribute('controls');
    expect(video()).toHaveAttribute('tabindex', '-1');
    expect(screen.queryByRole('button')).toBeNull();
    inView(false);
    expect(pause).toHaveBeenCalledOnce();
    inView(true);
    expect(play).toHaveBeenCalledTimes(2);
    rerender(layout(true));
    expect(pause).toHaveBeenCalledTimes(2);
    rerender(layout());
    expect(play).toHaveBeenCalledTimes(3);
  });

  it('does not request the video with reduced motion or data saving enabled', () => {
    const motion = Object.assign(new EventTarget(), { matches: true });
    const connection = Object.assign(new EventTarget(), { saveData: false });
    vi.stubGlobal('matchMedia', () => motion);
    vi.stubGlobal('navigator', { connection });
    render(layout());
    inView(true);
    expect(video()).toBeNull();
    motion.matches = false;
    connection.saveData = true;
    act(() => { motion.dispatchEvent(new Event('change')); });
    expect(video()).toBeNull();
    connection.saveData = false;
    act(() => { connection.dispatchEvent(new Event('change')); });
    expect(video()).toBeInTheDocument();
  });

  it('silently falls back to the page background when autoplay is blocked', async () => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockRejectedValueOnce(new Error('Autoplay blocked'));
    render(layout());
    inView(true);
    await waitFor(() => expect(video()).toBeNull());
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('removes a failed video without showing a control', () => {
    render(layout());
    inView(true);
    fireEvent.error(video()!);
    expect(video()).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
  });
});

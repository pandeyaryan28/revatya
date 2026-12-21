import { useEffect, useState, type RefObject } from 'react';

// Follow the section crossing the reading line, leaving scrolling and history to the browser.
export function useScrollSection(container: RefObject<HTMLElement | null>, initialIndex: number) {
  const [position, setPosition] = useState({ current: initialIndex, previous: initialIndex });

  useEffect(() => {
    function select(index: number) {
      setPosition(last => last.current === index ? last : { current: index, previous: last.current });
    }
    const list = container.current;
    if (!list?.offsetHeight) select(initialIndex);
    if (!list) return;
    const sections = Array.from(list.children);
    let frame = 0;
    function measure() {
      frame = 0;
      if (!list?.offsetHeight || !sections.length) return;
      // Keep the line below sticky navigation in landscape and inside short sections on tall screens.
      const line = Math.max(180, Math.min(window.innerHeight * 0.46, 460));
      const index = sections.findIndex(section => section.getBoundingClientRect().bottom > line);
      select(index === -1 ? sections.length - 1 : index);
    }
    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(measure);
    }
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null;
    sections.forEach(section => observer?.observe(section));
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      observer?.disconnect();
    };
  }, [container, initialIndex]);

  return position;
}

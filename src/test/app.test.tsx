import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { App } from '../App';
import { COMPANY_CONTACT_INFO, COMPANY_SOCIAL_LINKS, PARTNERS_CONTENT, VISION_CONTENT } from '../data/siteContent';
import { submitContactInquiry, submitJoinInterest, type SubmissionResult } from '../lib/submissions';
import { ContactPage } from '../pages/ContactPage';
import { JoinPage } from '../pages/JoinPage';

vi.mock('../lib/submissions', () => ({
  submitContactInquiry: vi.fn(),
  submitJoinInterest: vi.fn(),
}));

const delivered: SubmissionResult = {
  ok: true,
  storageMode: 'guild-orbit',
  submittedAtIso: '2026-01-01T00:00:00Z',
  guildOrbitSuccess: true,
};

function open(path = '/') {
  return render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
}

function fill(name: string | RegExp, value: string) {
  fireEvent.change(screen.getByLabelText(name), { target: { value } });
}

beforeEach(() => { vi.resetAllMocks(); });

describe('Revatya visitor journeys', () => {
  it('keeps each hero slide free of film controls when swiping between scenes', () => {
    open();
    const hero = screen.getByRole('region', { name: 'Revatya’s vision' });
    for (const name of ['Explore the vision', 'Explore the city', 'See the roadmap']) {
      expect(within(hero).getByRole('link', { name })).toBeVisible();
      expect(within(hero).queryByText(/watch film/i)).toBeNull();
      expect(hero.querySelector('video, dialog, [aria-haspopup="dialog"]')).toBeNull();
      fireEvent.touchStart(hero, { touches: [{ clientX: 220, clientY: 80 }] });
      fireEvent.touchEnd(hero, { changedTouches: [{ clientX: 40, clientY: 80 }] });
    }
  });

  it('changes all three hero scenes with the controls and arrow keys, and wraps around', () => {
    open();
    const hero = within(screen.getByRole('region', { name: 'Revatya’s vision' }));
    expect(hero.getByRole('heading', { name: 'A city beyond Earth.' })).toBeVisible();
    const next = hero.getByRole('button', { name: 'Next view' });
    fireEvent.click(next);
    expect(hero.getByRole('link', { name: 'Explore the city' })).toHaveAttribute('href', '/city');
    fireEvent.keyDown(next, { key: 'ArrowRight' });
    expect(hero.getByRole('link', { name: 'See the roadmap' })).toHaveAttribute('href', '/roadmap#stage-02');
    expect(hero.getAllByRole('img')).toHaveLength(1);
    fireEvent.click(next);
    expect(hero.getByRole('link', { name: 'Explore the vision' })).toHaveAttribute('href', '/vision');
    fireEvent.click(hero.getByRole('button', { name: 'Previous view' }));
    expect(hero.getByRole('heading', { name: 'Beneath the surface.' })).toBeVisible();
  });

  it('shows a distinct image for each day-in-orbit activity and updates both city links', () => {
    open();
    const preview = within(screen.getByRole('region', { name: 'Life in the city' }));
    const scenes = new Set<string>();
    for (const activity of [/Daily life/, /Research/, /Industry/, /Transport/]) {
      fireEvent.click(preview.getByRole('button', { name: activity }));
      const image = preview.getByRole('img');
      expect(image).toHaveAccessibleName();
      scenes.add(image.getAttribute('src')!);
    }
    expect(scenes.size).toBe(4);
    expect(preview.getByRole('link', { name: 'Explore this district' })).toHaveAttribute('href', '/city#orbital-port');
    expect(preview.getByRole('link', { name: 'View on city atlas' })).toHaveAttribute('href', '/city-atlas#orbital-port');
    expect(preview.getAllByRole('button', { expanded: true })).toHaveLength(1);
  });

  it('links the vision to a gallery and seven design principles', async () => {
    open();
    fireEvent.click(screen.getByRole('link', { name: 'Explore the vision' }));
    expect(await screen.findByRole('heading', { name: 'A place to call home.' })).toBeVisible();
    for (const principle of VISION_CONTENT.principles) {
      fireEvent.click(screen.getByText(principle.title));
      expect(screen.getByText(principle.description)).toBeVisible();
    }
    expect(screen.getByRole('link', { name: 'Explore the city' })).toHaveAttribute('href', '/city');
  });

  it('closes the navigation on Escape or routing, and returns keyboard focus', async () => {
    open();
    const toggle = screen.getByRole('button', { name: 'Open menu' });
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(toggle).toHaveFocus();
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(toggle);
    const main = within(screen.getByRole('navigation', { name: 'Main navigation' }));
    fireEvent.click(main.getByText('Research'));
    await screen.findByRole('heading', { name: /The science of living in orbit/ });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(document.documentElement).not.toHaveClass('nav-open');
  });

  it('routes each partnership to a preselected enquiry or the contributor form', async () => {
    open('/partners');
    const paths = PARTNERS_CONTENT.pathways;
    for (const path of paths) {
      const href = screen.getByRole('link', { name: new RegExp(path.title) }).getAttribute('href')!;
      const url = new URL(href, 'https://revatya.com');
      if (path.id === 'individual-contributors') expect(url.pathname).toBe('/join');
      else {
        expect(url.pathname).toBe('/contact');
        expect(url.searchParams.get('category')).toBe(path.enquiryCategoryValue);
        expect(url.searchParams.get('pathway')).toBe(path.id);
      }
    }
    fireEvent.click(screen.getByRole('link', { name: /Research and academia/ }));
    expect(await screen.findByLabelText('Enquiry type')).toHaveValue(paths[1].enquiryCategoryValue);
  });

  it('exposes the official contact channels and page-specific metadata', async () => {
    open();
    const footer = within(screen.getByRole('contentinfo'));
    expect(footer.getByText(COMPANY_CONTACT_INFO.email)).toHaveAttribute('href', COMPANY_CONTACT_INFO.mailto);
    expect(footer.getByText('X')).toHaveAttribute('href', COMPANY_SOCIAL_LINKS.x.url);
    expect(footer.getByText('LinkedIn')).toHaveAttribute('href', COMPANY_SOCIAL_LINKS.linkedin.url);
    expect(document.title).toMatch(/Space Technology/);
    expect(document.querySelector('meta[property="og:image"]')?.getAttribute('content')).toContain('daybreak.webp');
    fireEvent.click(footer.getByText('Publications'));
    expect(await screen.findByRole('heading', { name: 'Research notes.' })).toBeVisible();
    expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute('href', 'https://revatya.com/insights');
    const schema = JSON.parse(document.getElementById('revatya-route-schema')!.textContent!);
    expect(schema['@graph'][0].itemListElement[1].item).toBe('https://revatya.com/insights');
  });

  it.each([
    ['/space-economy', 'Life and work in orbit.'], ['/terms', 'Terms of use.'],
    ['/privacy', 'Privacy notice.'], ['/updates', 'Where we are.'], ['/missing', 'Page not found.'],
  ])('keeps the %s route usable', async (url, title) => {
    open(url);
    expect(await screen.findByRole('heading', { name: title })).toBeVisible();
  });
});

describe('Company forms', () => {
  it('checks fields before delivery and keeps the enquiry available to retry', async () => {
    vi.mocked(submitContactInquiry)
      .mockResolvedValueOnce({ ...delivered, ok: false, guildOrbitSuccess: false, storageMode: 'none' })
      .mockResolvedValueOnce(delivered);
    render(<MemoryRouter initialEntries={['/contact?pathway=technology-manufacturing']}><ContactPage /></MemoryRouter>);
    const send = screen.getByRole('button', { name: 'Send enquiry' });
    fireEvent.click(send);
    expect(screen.getAllByRole('alert')).toHaveLength(3);
    expect(screen.getByLabelText('Full name')).toHaveFocus();
    expect(submitContactInquiry).not.toHaveBeenCalled();
    fill('Full name', 'Sam Lee');
    fill('Email address', 'sam@example.com');
    fill('Message', 'A proposal for a materials test.');
    fireEvent.click(send);
    expect(await screen.findByRole('alert')).toHaveTextContent('couldn’t confirm');
    expect(screen.getByLabelText('Message')).toHaveValue('A proposal for a materials test.');
    fireEvent.click(send);
    expect(await screen.findByText('Enquiry received.')).toBeVisible();
    expect(submitContactInquiry).toHaveBeenCalledWith(expect.objectContaining({
      originatingPage: 'Partners Page', pathwayId: 'technology-manufacturing', consent: true,
    }));
  });

  it('validates both contributor statements and accepts a confirmed receipt', async () => {
    vi.mocked(submitJoinInterest).mockResolvedValueOnce(delivered);
    render(<MemoryRouter><JoinPage /></MemoryRouter>);
    const send = screen.getByRole('button', { name: 'Introduce yourself' });
    fill('Full name', 'Sam Lee');
    fill('Email address', 'sam@example.com');
    fireEvent.click(send);
    expect(screen.getAllByRole('alert')).toHaveLength(2);
    fill('Relevant experience', 'I research air filtration.');
    fill('Specific problem or focus', 'Reduce filter maintenance time.');
    fireEvent.click(send);
    expect(await screen.findByText('Thank you for introducing your work.')).toBeVisible();
    expect(submitJoinInterest).toHaveBeenCalledTimes(1);
  });
});

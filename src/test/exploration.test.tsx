import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ROADMAP_STAGES } from '../data/siteContent';
import { ApplicationsPage } from '../pages/ApplicationsPage';
import { CityAtlasPage } from '../pages/CityAtlasPage';
import { CityPage } from '../pages/CityPage';
import { ResearchPage } from '../pages/ResearchPage';
import { RoadmapPage } from '../pages/RoadmapPage';

function visit(url: string) {
  render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/city" element={<CityPage />} />
        <Route path="/city-atlas" element={<CityAtlasPage />} />
        <Route path="/applications" element={<ApplicationsPage />} />
        <Route path="/research" element={<ResearchPage />} />
        <Route path="/roadmap" element={<RoadmapPage />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('Exploring the orbital city', () => {
  it('wraps the gallery with arrow keys and exposes only the current image to assistive technology', () => {
    visit('/city');
    const gallery = within(screen.getByRole('region', { name: 'City concept views' }));
    const commons = gallery.getByRole('button', { name: /Commons/, pressed: true });
    const cutaway = gallery.getByRole('button', { name: /Cutaway/ });
    commons.focus();
    fireEvent.keyDown(commons, { key: 'ArrowLeft' });

    expect(cutaway).toHaveFocus();
    expect(cutaway).toHaveAttribute('aria-pressed', 'true');
    expect(gallery.getByRole('img')).toHaveAccessibleName(/sectional perspective/i);
    fireEvent.keyDown(cutaway, { key: 'ArrowRight' });
    expect(commons).toHaveFocus();
    expect(gallery.getByRole('img')).toHaveAccessibleName(/residential commons/i);
  });

  it('keeps the chosen district in sync across the atlas, mobile picker and district list', async () => {
    visit('/city-atlas#orbital-port');
    expect(screen.getByRole('button', { name: 'Orbital Port', pressed: true })).toHaveAttribute('aria-controls', 'district-info');
    const picker = screen.getByRole('combobox', { name: 'Choose a district' });
    expect(picker).toHaveValue('orbital-port');

    fireEvent.click(screen.getByRole('button', { name: 'Manufacturing' }));
    expect(await screen.findByRole('heading', { name: 'Manufacturing' })).toBeVisible();
    expect(picker).toHaveValue('manufacturing');

    fireEvent.change(picker, { target: { value: 'life-support' } });
    expect(await screen.findByRole('button', { name: 'Life Support', pressed: true })).toBeVisible();
    fireEvent.click(screen.getByRole('link', { name: 'District list' }));
    const districts = within(await screen.findByRole('group', { name: 'Select a district' }));
    expect(districts.getAllByRole('button')).toHaveLength(8);
    expect(districts.getByRole('button', { name: /Life Support/, pressed: true })).toBeVisible();
    fireEvent.click(districts.getByRole('button', { name: /Shared Environments/ }));
    expect(await screen.findByRole('heading', { name: 'Shared Environments' })).toBeVisible();
    const commons = screen.getByRole('article', { name: 'Shared Environments' });
    expect(screen.getAllByRole('article')).toHaveLength(8);
    expect(districts.getByRole('button', { name: /Shared Environments/, pressed: true })).toHaveAttribute('aria-controls', commons.id);
    expect(within(commons).getByRole('link', { name: 'Human factors and habitation' })).toHaveAttribute('href', '/research#human-factors');
  });

  it('follows the reader down and back up through the city without selecting districts', async () => {
    visit('/city');
    const articles = screen.getAllByRole('article');
    const picker = screen.getByRole('combobox', { name: 'Choose a district' });
    const index = within(screen.getByRole('group', { name: 'Select a district' }));
    // Give the jsdom articles the geometry of stacked viewport-height panels.
    Object.defineProperty(articles[0].parentElement, 'offsetHeight', { value: 800 * articles.length });
    let offset = 0;
    articles.forEach((article, i) => {
      article.getBoundingClientRect = () => new DOMRect(0, 800 * (i - offset), 600, 800);
    });
    for (const next of [1, 3, 7, 2, 0]) {
      offset = next;
      fireEvent.scroll(window);
      const id = articles[next].id;
      await waitFor(() => expect(picker).toHaveValue(id));
      expect(index.getByRole('button', { pressed: true })).toHaveAttribute('aria-controls', id);
      expect(within(document.getElementById('districts')!).getByRole('link', { name: 'City atlas' })).toHaveAttribute('href', '/city-atlas#' + id);
    }
  });

  it('opens a linked application and goes directly to the matching research brief', async () => {
    visit('/applications#assembly-servicing');
    expect(screen.getByRole('combobox', { name: 'Jump to an application' })).toHaveValue('assembly-servicing');
    expect(screen.getByRole('link', { name: 'Next application' })).toHaveAttribute('href', '/applications#microgravity-manufacturing');
    const application = screen.getByRole('heading', { name: 'Assembly and servicing' }).closest('article')!;
    expect(within(application).queryByText('Open questions')).toBeNull();
    fireEvent.click(within(application).getByRole('link', { name: 'Orbital architecture and construction' }));

    const brief = await screen.findByRole('button', { name: /Orbital architecture and construction/, expanded: true });
    expect(brief).toHaveAttribute('aria-controls', 'orbital-architecture-brief');
    expect(screen.getByRole('heading', { name: 'How to test it' })).toBeVisible();
    fireEvent.click(brief);
    expect(screen.queryByRole('heading', { name: 'How to test it' })).not.toBeInTheDocument();
  });

  it('filters programmes by status and lets readers compare two briefs without closing the first', () => {
    visit('/research');
    const filter = screen.getByRole('combobox', { name: 'Filter programmes by status' });
    fireEvent.change(filter, { target: { value: 'Concept design' } });
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.queryByRole('button', { name: /Radiation and human health/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Human factors and habitation/ }));
    fireEvent.click(screen.getByRole('button', { name: /Orbital architecture and construction/ }));
    expect(screen.getAllByRole('button', { expanded: true })).toHaveLength(2);

    fireEvent.change(filter, { target: { value: '' } });
    expect(screen.getAllByRole('button', { expanded: false })).toHaveLength(8);
    expect(screen.queryByRole('heading', { name: 'What we know' })).not.toBeInTheDocument();
  });

  it('shows each illustrated roadmap phase in order and distinguishes current work from proposals', () => {
    visit('/roadmap#stage-02');
    const nav = within(screen.getByRole('navigation', { name: 'Roadmap phases' }));
    expect(nav.getByRole('link', { current: 'location' })).toHaveAccessibleName(/underwater city.*proposed/i);
    expect(nav.getAllByRole('link')).toHaveLength(5);
    expect(screen.getAllByRole('region').map(section => section.id)).toEqual(ROADMAP_STAGES.map(stage => stage.id));
    for (const stage of ROADMAP_STAGES) {
      expect(screen.getByAltText(stage.image.alt)).toHaveAttribute('src', stage.image.src);
    }
    expect(screen.queryByText('What would count as success?')).toBeNull();
    fireEvent.click(nav.getByRole('link', { name: /Foundational research/ }));
    expect(screen.getByText('Phase 01 · Researching')).toBeVisible();
    expect(nav.getByRole('link', { current: 'location' })).toHaveAttribute('href', '/roadmap#stage-01');
  });
});

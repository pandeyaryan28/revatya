import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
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
    fireEvent.click(screen.getByText('Research priorities'));
    expect(screen.getByRole('link', { name: 'Human factors and habitation' })).toHaveAttribute('href', '/research#human-factors');
  });

  it('opens a linked application and follows its questions into the matching research brief', async () => {
    visit('/applications#assembly-servicing');
    expect(screen.getByRole('combobox', { name: 'Jump to an application' })).toHaveValue('assembly-servicing');
    expect(screen.getByRole('link', { name: 'Next application' })).toHaveAttribute('href', '/applications#microgravity-manufacturing');
    const application = screen.getByRole('heading', { name: 'Assembly and servicing' }).closest('article')!;
    fireEvent.click(within(application).getByText('Open questions'));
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

  it('distinguishes proposed roadmap phases from the current research and shows the selected criteria', async () => {
    visit('/roadmap#stage-02');
    expect(screen.getByRole('link', { current: 'location' })).toHaveAccessibleName(/underwater city.*proposed/i);
    const criteria = screen.getByText(/Operational underwater city modules/);
    expect(criteria).not.toBeVisible();
    fireEvent.click(screen.getByText('What would count as success?'));
    expect(criteria).toBeVisible();

    fireEvent.click(screen.getByRole('link', { name: /Foundational research/ }));
    expect(await screen.findByRole('heading', { name: /Phase 01.*Researching/ })).toBeVisible();
    expect(screen.getByRole('link', { current: 'location' })).toHaveAttribute('href', '/roadmap#stage-01');
    expect(screen.getByText('Technology readiness assessment')).toBeVisible();
    expect(criteria).not.toBeInTheDocument();
  });
});

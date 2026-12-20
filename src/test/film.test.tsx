import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { OrbitHero } from '../components/OrbitHero';

describe('Orbital concept film', () => {
  beforeAll(() => {
    // jsdom does not implement native modal dialogs.
    HTMLDialogElement.prototype.showModal = function () { this.open = true; };
    HTMLDialogElement.prototype.close = function () { this.open = false; };
  });
  afterAll(() => {
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal');
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'close');
  });

  it('loads video only on request, provides controls and unmounts it on close', () => {
    const {container} = render(<MemoryRouter><OrbitHero /></MemoryRouter>);
    expect(container.querySelector('video')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Watch film' }));
    expect(screen.getByRole('dialog')).toHaveAccessibleName(/A city beyond Earth/);
    expect(container.querySelector('video')).toHaveAttribute('controls');
    fireEvent.click(screen.getByRole('button', { name: 'Close film' }));
    expect(container.querySelector('video')).toBeNull();
  });

  it('offers the gallery if video playback fails', () => {
    const { container } = render(<MemoryRouter><OrbitHero /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: 'Watch film' }));
    fireEvent.error(container.querySelector('video')!);
    expect(screen.getByRole('link', { name: /View the city gallery/ })).toHaveAttribute('href', '/city');
  });
});

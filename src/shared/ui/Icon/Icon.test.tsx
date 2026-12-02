import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BrandLogo } from '../BrandLogo/BrandLogo';
import { Icon, ICON_NAMES } from './Icon';

describe('Icon and BrandLogo', () => {
  it('renders every named UI icon with valid non-empty SVG geometry', () => {
    for (const name of ICON_NAMES) {
      const { container, unmount } = render(<Icon name={name} size={20} />);
      const svg = container.querySelector('svg');
      expect(svg, `SVG missing for icon ${name}`).not.toBeNull();
      expect(svg).toHaveAttribute('aria-hidden', 'true');
      const shapes = svg?.querySelectorAll('path, rect, circle');
      expect(shapes?.length ?? 0, `No geometry for icon ${name}`).toBeGreaterThan(0);
      unmount();
    }
  });

  it('renders BrandLogo with unique gradient IDs per instance', () => {
    const { container } = render(
      <div>
        <BrandLogo size={32} />
        <BrandLogo size={32} />
      </div>,
    );
    const gradients = container.querySelectorAll('linearGradient');
    expect(gradients).toHaveLength(2);
    expect(gradients[0]?.id).not.toBe(gradients[1]?.id);
  });
});

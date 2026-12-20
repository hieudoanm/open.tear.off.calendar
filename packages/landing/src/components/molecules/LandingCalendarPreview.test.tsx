// @vitest-environment jsdom
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import LandingCalendarPreview from './LandingCalendarPreview';

describe('LandingCalendarPreview', () => {
  it('renders the tear-off sheet once mounted', () => {
    const { container } = render(<LandingCalendarPreview />);
    expect(container.querySelector('.aspect-\\[9\\/16\\]')).toBeTruthy();
    expect(container.textContent?.length).toBeGreaterThan(0);
  });
});

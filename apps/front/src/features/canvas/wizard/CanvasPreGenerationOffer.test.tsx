import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CanvasPreGenerationOffer } from './CanvasPreGenerationOffer';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: { defaultValue?: string }) => {
      if (options && typeof options === 'object' && options.defaultValue) {
        return options.defaultValue;
      }
      return key;
    }
  }),
}));

// Mock config module to avoid importing large production configs in component tests
vi.mock('@/components/landing/config', () => ({
  testimonials: [
    { id: 'test-1', name: 'User 1', role: 'Dev', context: 'Test 1', initials: 'U1', text: 'Great tool!' }
  ]
}));

describe('CanvasPreGenerationOffer', () => {
  it('allows selecting COMPLETE, PDF_ONLY or FREE and submitting', () => {
    const onSelect = vi.fn();
    render(
      <CanvasPreGenerationOffer
        billingRegion="BR"
        language="pt"
        disabled={false}
        onSelect={onSelect}
      />,
    );

    const submitBtn = screen.getByTestId('offer-submit-btn');

    // 1. By default COMPLETE is selected. Click the submit button.
    fireEvent.click(submitBtn);
    expect(onSelect).toHaveBeenNthCalledWith(1, 'COMPLETE');

    // 2. Select PDF_ONLY card
    const pdfCard = screen.getByTestId('offer-card-pdf');
    fireEvent.click(pdfCard);

    // Click submit button (should now submit PDF_ONLY)
    fireEvent.click(submitBtn);
    expect(onSelect).toHaveBeenNthCalledWith(2, 'PDF_ONLY');

    // 3. Select FREE card
    const freeCard = screen.getByTestId('offer-card-free');
    fireEvent.click(freeCard);

    // Click submit button (should now submit FREE)
    fireEvent.click(submitBtn);
    expect(onSelect).toHaveBeenNthCalledWith(3, 'FREE');
  });
});

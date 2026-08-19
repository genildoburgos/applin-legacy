import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CanvasPreGenerationOffer } from './CanvasPreGenerationOffer';

// Mock config module to avoid importing large production configs in component tests
vi.mock('@/components/landing/config', () => ({
  testimonials: [
    { id: 'test-1', name: 'User 1', role: 'Dev', context: 'Test 1', initials: 'U1', text: 'Great tool!' }
  ]
}));

describe('CanvasPreGenerationOffer', () => {
  it('allows selecting each catalog plan and submitting', () => {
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

    // 1. The application plan is selected by default.
    fireEvent.click(submitBtn);
    expect(onSelect).toHaveBeenNthCalledWith(1, 'APPLICATION_KIT');

    // 2. Select the curriculum plan.
    fireEvent.click(screen.getByTestId('offer-card-CURRICULUM_PRO'));

    // Click submit button (should now submit PDF_ONLY)
    fireEvent.click(submitBtn);
    expect(onSelect).toHaveBeenNthCalledWith(2, 'CURRICULUM_PRO');

    // 3. Select the interview plan.
    fireEvent.click(screen.getByTestId('offer-card-INTERVIEW_KIT'));

    // Click submit button (should now submit FREE)
    fireEvent.click(submitBtn);
    expect(onSelect).toHaveBeenNthCalledWith(3, 'INTERVIEW_KIT');
  });
});

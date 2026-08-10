import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CanvasPreGenerationOffer } from './CanvasPreGenerationOffer';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('CanvasPreGenerationOffer', () => {
  it('shows COMPLETE, PDF_ONLY and an explicit FREE escape', () => {
    const onSelect = vi.fn();
    render(
      <CanvasPreGenerationOffer
        billingRegion="BR"
        language="pt"
        disabled={false}
        onSelect={onSelect}
        onBack={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /canvas.preOfferComplete/ }));
    fireEvent.click(screen.getByRole('button', { name: /canvas.preOfferPdf/ }));
    fireEvent.click(screen.getByRole('button', { name: /canvas.preOfferFree/ }));

    expect(onSelect).toHaveBeenNthCalledWith(1, 'COMPLETE');
    expect(onSelect).toHaveBeenNthCalledWith(2, 'PDF_ONLY');
    expect(onSelect).toHaveBeenNthCalledWith(3, 'FREE');
  });
});

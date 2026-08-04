import type { ComponentProps } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import CheckoutCartStep from './CheckoutCartStep';

function renderCart(overrides: Partial<ComponentProps<typeof CheckoutCartStep>> = {}) {
  const props: ComponentProps<typeof CheckoutCartStep> = {
    billingRegion: 'BR',
    language: 'pt',
    selectedOfferCode: 'COMPLETE',
    isCheckoutProcessing: false,
    showCouponInput: false,
    couponCode: '',
    couponError: null,
    onOfferChange: vi.fn(),
    onCouponCodeChange: vi.fn(),
    onShowCouponInputChange: vi.fn(),
    onCouponErrorClear: vi.fn(),
    onBackToPreview: vi.fn(),
    onStartCheckout: vi.fn(),
    ...overrides,
  };

  render(<CheckoutCartStep {...props} />);

  return props;
}

describe('CheckoutCartStep', () => {
  it('keeps COMPLETE selected by default as the recommended package', () => {
    const onOfferChange = vi.fn();
    renderCart({ onOfferChange });

    expect(screen.getByRole('button', { name: 'Selecionar pacote Completo' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/recomendado/i)).toBeInTheDocument();
    expect(onOfferChange).not.toHaveBeenCalled();
  });

  it('allows switching to PDF_ONLY', () => {
    const onOfferChange = vi.fn();
    renderCart({ onOfferChange });

    fireEvent.click(screen.getByRole('button', { name: 'Selecionar pacote PDF' }));

    expect(onOfferChange).toHaveBeenCalledWith('PDF_ONLY');
  });

  it('keeps the future Pro plan disabled', () => {
    const onOfferChange = vi.fn();
    renderCart({ onOfferChange });

    expect(screen.getByRole('button', { name: 'Pacote Pro em breve' })).toBeDisabled();
    expect(screen.getByText('em breve')).toBeInTheDocument();
    expect(onOfferChange).not.toHaveBeenCalled();
  });
});

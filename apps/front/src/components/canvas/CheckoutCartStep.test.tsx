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
    expect(screen.getByText('Melhor valor')).toBeInTheDocument();
    expect(screen.getByText(/R\$\s*38,00/i)).toBeInTheDocument();
    expect(screen.getByText('Tudo do PDF + DOCX editável + relatório completo de compatibilidade.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Desbloquear pacote completo por R\$\s*19/i })).toBeInTheDocument();
    expect(onOfferChange).not.toHaveBeenCalled();
  });

  it('allows switching to PDF_ONLY', () => {
    const onOfferChange = vi.fn();
    renderCart({ onOfferChange });

    fireEvent.click(screen.getByRole('button', { name: 'Selecionar pacote PDF' }));

    expect(onOfferChange).toHaveBeenCalledWith('PDF_ONLY');
  });

  it('shows the PDF-only CTA and upgrade nudge when PDF_ONLY is selected', () => {
    renderCart({ selectedOfferCode: 'PDF_ONLY' });

    expect(screen.getByRole('button', { name: /Baixar meu PDF otimizado por R\$\s*9,90/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Complete seu pacote por apenas \+R\$\s*9,10/i })).toBeInTheDocument();
  });

  it('does not render the future Pro plan while it is temporarily hidden', () => {
    const onOfferChange = vi.fn();
    renderCart({ onOfferChange });

    expect(screen.queryByRole('button', { name: 'Pacote Pro em breve' })).not.toBeInTheDocument();
    expect(screen.queryByText('em breve')).not.toBeInTheDocument();
    expect(onOfferChange).not.toHaveBeenCalled();
  });
});

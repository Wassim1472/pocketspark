import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { initialWallet } from '@/lib/pocketvault/model';
import { PurchasePreview } from './purchase-preview';

it('offers actions only for a valid price and passes the chosen amount and action', () => {
  const openPurchase = vi.fn(), openPayday = vi.fn();
  const props = { wallet: initialWallet(), money: String, setPrice: vi.fn(), openPurchase, openPayday };
  const view = render(<PurchasePreview {...props} price="-2" />);
  fireEvent.click(screen.getByText('Can I afford this?'));
  expect(screen.queryByRole('button', { name: 'Log this purchase' })).toBeNull();
  view.rerender(<PurchasePreview {...props} price="12.50" />);
  fireEvent.click(screen.getByRole('button', { name: 'Set up payday plan' }));
  expect(openPayday).toHaveBeenCalledOnce();
  expect(openPurchase).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Pause for 48 hours' }));
  fireEvent.click(screen.getByRole('button', { name: 'Log this purchase' }));
  expect(openPurchase.mock.calls).toEqual([[12.5, true], [12.5, false]]);
});

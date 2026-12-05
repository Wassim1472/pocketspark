import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { ExpenseLogger } from './expense-logger';
import { PurchasePauses } from './purchase-pauses';
import { claimTemptation, initialWallet, parkTemptation, readWallet } from '@/lib/pocketvault/model';

const item = { id: 'one', category: 'Shopping', amount: 80, createdAt: '2026-12-05T14:00:00Z', claimedAt: null };
const money = (n: number) => '$' + n;

it('captures a named pause from the logger without booking an expense', () => {
  const park = vi.fn(), save = vi.fn();
  render(<ExpenseLogger wallet={initialWallet()} initialCategory="Shopping" pauseOnly close={vi.fn()} custom={vi.fn()} money={money} save={save} park={park} />);
  fireEvent.change(screen.getByLabelText(/Purchase name/), { target: { value: ' Headphones ' } });
  fireEvent.click(screen.getByRole('button', { name: '8' }));
  fireEvent.click(screen.getByRole('button', { name: '0' }));
  fireEvent.click(screen.getByRole('button', { name: '48h Cool-Off' }));
  expect(park).toHaveBeenCalledWith('Shopping', 80, 'Headphones');
  expect(save).not.toHaveBeenCalled();
});

it('rehydrates names, shows the 48-hour deadline, and removes claimed items from Today', () => {
  const wallet = readWallet(JSON.stringify(parkTemptation(initialWallet(), { ...item, itemName: 'Headphones' })));
  const props = { start: vi.fn(), openVault: vi.fn(), money };
  const view = render(<PurchasePauses {...props} items={wallet.temptations} />);
  expect(screen.getByText('Headphones')).toBeInTheDocument();
  expect(view.container.querySelector('time')).toHaveAttribute('datetime', '2026-12-07T14:00:00.000Z');
  fireEvent.click(screen.getByRole('button', { name: 'Review in Vault' }));
  expect(props.openVault).toHaveBeenCalledOnce();
  view.rerender(<PurchasePauses {...props} items={claimTemptation(wallet, item.id, '2026-12-07T14:00:00Z').temptations} />);
  expect(screen.queryByText('Headphones')).toBeNull();
});

it('shows the category for earlier pauses without a name', () => {
  render(<PurchasePauses items={[item]} start={vi.fn()} openVault={vi.fn()} money={money} />);
  expect(screen.getByText('Shopping')).toBeInTheDocument();
});

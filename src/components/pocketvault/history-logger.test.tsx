import { render, screen, fireEvent } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { ExpenseLogger } from './expense-logger';
import { initialWallet, nextDay, type Expense } from '@/lib/pocketvault/model';

const wallet = initialWallet();
const source: Expense = { id: 'a', category: 'Public Transit', amount: 3, intent: 'need',
  day: '2020-11-12', time: '2020-11-12T08:00:00Z', note: 'Bus to work' };

it.each([true, false])('prefills the correct date for edit or repeat (editing=%s)', editing => {
  const save = vi.fn();
  render(<ExpenseLogger source={source} editing={editing} initialCategory={source.category} wallet={wallet}
    close={vi.fn()} save={save} money={String} custom={vi.fn()} park={vi.fn()} />);
  const day = screen.getByLabelText('Purchase date');
  expect(day).toHaveValue(editing ? source.day : wallet.day);
  const submit = screen.getByRole('button', { name: editing ? 'Save $3.00' : 'Log $3.00' });
  fireEvent.change(day, { target: { value: nextDay(wallet.day) } });
  expect(submit).toBeDisabled();
  fireEvent.change(day, { target: { value: wallet.day } });
  fireEvent.click(submit);
  expect(save).toHaveBeenCalledWith('Public Transit', 3, 'need', wallet.day, 'Bus to work');
});

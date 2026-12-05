import { render, screen, fireEvent } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { initialWallet, readWallet } from '@/lib/pocketvault/model';
import { TodayFocus } from './today-focus';

it('opens older wallets in overview and offers logging in the compact view', () => {
  const wallet = readWallet(JSON.stringify({ ...initialWallet(), todayView: undefined }));
  const selectView = vi.fn(), open = vi.fn(), change = vi.fn();
  const { rerender } = render(<TodayFocus {...{wallet, selectView, open, change}} />);
  expect(screen.getByRole('button', { name: 'Full overview', pressed: true })).toBeDefined();
  fireEvent.click(screen.getByRole('button', { name: 'One small step' }));
  expect(selectView).toHaveBeenCalledWith('small');
  const restored = readWallet(JSON.stringify({ ...wallet, todayView: 'small', focus: 'expense' }));
  rerender(<TodayFocus wallet={restored} {...{selectView, open, change}} />);
  expect(screen.getByRole('button', { name: 'One small step', pressed: true })).toBeDefined();
  fireEvent.click(screen.getByRole('button', { name: 'Log expense' }));
  expect(open).toHaveBeenCalledWith('expense');
});

import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { PaydayCard, PaydayDialog } from './payday';

it('previews a plan, saves it and shows the countdown on a later visit', () => {
  const save = vi.fn();
  const view = render(<PaydayDialog plan={null} today="2026-12-05" currency="$" close={vi.fn()} save={save} />);
  fireEvent.change(screen.getByLabelText(/next payday/), { target: { value: '2026-12-12' } });
  fireEvent.change(screen.getByLabelText(/available now/), { target: { value: '400' } });
  fireEvent.change(screen.getByLabelText(/still due/), { target: { value: '120' } });
  expect(screen.getByText('$ 40')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Save payday plan' }));
  const plan = save.mock.calls[0]?.[0];
  expect(plan).toMatchObject({ cash: 400, bills: 120, payday: '2026-12-12' });
  view.rerender(<PaydayCard plan={plan} today="2026-12-06" edit={vi.fn()} />);
  expect(screen.getByRole('heading', { name: '6 days until payday' })).toBeInTheDocument();
  expect(screen.getByText(/40 per day/)).toBeInTheDocument();
  view.rerender(<PaydayCard plan={plan} today="2026-12-12" edit={vi.fn()} />);
  expect(screen.getByText('Time for your next payday plan')).toBeInTheDocument();
});

it('can skip without saving financial details', () => {
  const save = vi.fn(), close = vi.fn();
  render(<PaydayDialog plan={null} today="2026-12-05" currency="LBP" close={close} save={save} />);
  expect(screen.getByRole('button', { name: 'Save payday plan' })).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: 'Skip for now' }));
  expect(close).toHaveBeenCalledOnce();
  expect(save).not.toHaveBeenCalled();
});

it('keeps reserved spending consistent when a bill is paid and the balance is updated', () => {
  const save = vi.fn();
  const plan = { asOf: '2026-12-05', payday: '2026-12-12', currency: '$', cash: 400, bills: 20,
    items: [{ id: '1', name: 'Phone', amount: 100, due: '2026-12-06', paid: false }] };
  render(<PaydayDialog plan={plan} today={plan.asOf} currency="$" close={vi.fn()} save={save} />);
  expect(screen.getByText('$ 40')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('checkbox', { name: 'Paid' }));
  expect(screen.getByRole('button', { name: 'Save payday plan' })).toBeDisabled();
  fireEvent.change(screen.getByLabelText(/available now/), { target: { value: '300' } });
  expect(screen.getByText('$ 40')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Save payday plan' }));
  expect(save.mock.calls[0]?.[0]).toMatchObject({ cash: 300, bills: 20, items: [{ paid: true, amount: 100 }] });
});

it('replans an overdue payday with current cash and bills up to the revised date', () => {
  const save = vi.fn();
  const plan = { asOf: '2026-12-05', payday: '2026-12-12', cash: 400, bills: 20, currency: '$',
    items: [{ id: 'phone', name: 'Phone', due: '2026-12-14', amount: 60, paid: false },
      { id: 'water', name: 'Water', due: '2026-12-11', amount: 30, paid: true }] };
  render(<PaydayDialog plan={plan} today="2026-12-13" currency="$" save={save} close={vi.fn()} />);
  fireEvent.click(screen.getByRole('button', { name: 'My payday is delayed' }));
  fireEvent.change(screen.getByLabelText('New expected payday'), { target: { value: '2026-12-17' } });
  expect(screen.getByRole('button', { name: 'Save payday plan' })).toBeDisabled();
  fireEvent.change(screen.getByLabelText(/available now/), { target: { value: '200' } });
  expect(screen.getByText('$ 30')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Save payday plan' }));
  expect(save).toHaveBeenCalledWith({ ...plan, cash: 200, asOf: '2026-12-13', payday: '2026-12-17' });
});

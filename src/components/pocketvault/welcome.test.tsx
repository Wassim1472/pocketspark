import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Welcome } from './welcome';

describe('First visit', () => {
  it.each([
    ['Make my money last until payday', 'budget'],
    ['Think twice about a purchase', 'pause'],
    ['Save for something specific', 'goals'],
    ['See where my money goes', 'expense'],
    ['Explore on my own', 'explore'],
  ])('starts the selected action for "%s"', (label, action) => {
    const choose = vi.fn();
    render(<Welcome choose={choose} />);
    fireEvent.click(screen.getByRole('button', { name: label }));
    expect(choose).toHaveBeenCalledWith(action);
  });
});

it('keeps the current focus when the change dialog is dismissed', () => {
  const choose = vi.fn();
  const cancel = vi.fn();
  render(<Welcome choose={choose} cancel={cancel} />);
  fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
  expect(cancel).toHaveBeenCalledOnce();
  expect(choose).not.toHaveBeenCalled();
});

import { describe, it, expect } from 'vitest';
import { initialWallet, allowance, remaining, rollover, logExpense, deleteExpense, equipTheme, catchUp, readWallet } from './model';
const wallet = () => ({ ...initialWallet(), onboarded: true, budget: 1500, day: '2026-11-29', streak: 5, dayStartStreak: 5 });
const expense = { id: '1', category: 'Coffee & Cafe', amount: 10, day: '2026-11-29', time: '2026-11-29T10:00:00Z' };
describe('PocketVault rules', () => {
 it('divides the monthly budget by 30', () => expect(allowance(wallet())).toBe(50));
 it('deducts expenses from today', () => expect(remaining(logExpense(wallet(), expense))).toBe(40));
 it('rolls unspent money into the vault', () => expect(rollover(logExpense(wallet(), expense)).deposits[0]?.amount).toBe(40));
 it('awards 50 XP at rollover', () => expect(rollover(wallet()).xp).toBe(50));
 it('increments the streak by one', () => expect(rollover(wallet()).streak).toBe(6));
 it('breaks the streak only above the daily limit', () => expect(logExpense(wallet(), { ...expense, amount: 51 }).streak).toBe(0));
 it('does not reward an overspent day', () => expect(rollover(logExpense(wallet(), { ...expense, amount: 51 })).xp).toBe(0));
 it('refunds an undone expense and restores the current streak', () => { const s = deleteExpense(logExpense(wallet(), { ...expense, amount: 51 }), '1'); expect(remaining(s)).toBe(50); expect(s.streak).toBe(5); });
 it('does not carry previous spending into a new day', () => expect(remaining(rollover(logExpense(wallet(), expense)))).toBe(50));
 it('spends earned coins but keeps lifetime XP', () => { const s = equipTheme({ ...wallet(), coins: 150, xp: 150 }, 'cyber'); expect(s.coins).toBe(0); expect(s.xp).toBe(150); expect(s.theme).toBe('cyber'); });
 it('prevents buying a theme without enough coins', () => expect(equipTheme(wallet(), 'cyber').theme).toBe('emerald'));
 it('automatically catches up at midnight without duplicating a deposit', () => { const s = catchUp(wallet(), '2026-11-30'); expect(catchUp(s, '2026-11-30').deposits).toHaveLength(1); });
 it('recovers from corrupt storage', () => expect(readWallet('{broken').onboarded).toBe(false));
});

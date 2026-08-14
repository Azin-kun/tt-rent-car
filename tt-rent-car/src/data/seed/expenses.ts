import type { Expense, ExpenseCategory } from '@/types';
import { createRandom, isoDay, pick, pickWeighted, randomInt } from './random';

const EXPENSE_COUNT = 30;
const random = createRandom(90210);

/**
 * Judul disimpan sebagai kunci i18n, bukan teks (blueprint aturan §8.1).
 * Di-export supaya form pengeluaran memakai daftar yang sama — tidak ada
 * salinan kedua yang bisa melenceng.
 */
export const EXPENSE_TITLES: Record<ExpenseCategory, readonly string[]> = {
  maintenance: ['oilChange', 'tireReplacement', 'periodicService', 'brakeRepair'],
  salary: ['driverSalary', 'staffSalary'],
  fuel: ['fuelPurchase', 'tollAndParking'],
  insurance: ['insurancePremium', 'roadTax'],
  supplies: ['officeSupplies', 'cleaningSupplies', 'softwareSubscription'],
  marketing: ['onlineAds', 'printedBrochure'],
};

const AMOUNT_RANGE: Record<ExpenseCategory, readonly [number, number]> = {
  maintenance: [350_000, 4_500_000],
  salary: [3_500_000, 9_000_000],
  fuel: [400_000, 2_800_000],
  insurance: [1_200_000, 7_500_000],
  supplies: [150_000, 1_800_000],
  marketing: [500_000, 5_000_000],
};

const CATEGORY_WEIGHTS: readonly (readonly [ExpenseCategory, number])[] = [
  ['maintenance', 6],
  ['fuel', 5],
  ['salary', 3],
  ['insurance', 2],
  ['supplies', 3],
  ['marketing', 2],
];

/** Bulatkan ke ribuan terdekat — nominal rupiah tidak pernah berujung recehan. */
function roundThousand(value: number): number {
  return Math.round(value / 1000) * 1000;
}

export const EXPENSES: Expense[] = Array.from({ length: EXPENSE_COUNT }, (_, index) => {
  const category = pickWeighted(random, CATEGORY_WEIGHTS);
  const [min, max] = AMOUNT_RANGE[category];
  const quantity = category === 'salary' ? randomInt(random, 1, 6) : randomInt(random, 1, 4);

  return {
    id: `e-${String(index + 1).padStart(2, '0')}`,
    titleKey: `expense.title.${pick(random, EXPENSE_TITLES[category])}`,
    category,
    quantity,
    amount: roundThousand(randomInt(random, min, max)),
    date: isoDay(-randomInt(random, 0, 60)),
    status: pickWeighted<Expense['status']>(random, [
      ['completed', 4],
      ['pending', 1],
    ]),
  };
}).sort((a, b) => b.date.localeCompare(a.date));

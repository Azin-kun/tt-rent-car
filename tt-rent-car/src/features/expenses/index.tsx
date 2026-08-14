import { useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { parseISO } from 'date-fns';
import { Donut, MultiAreaTrend } from '@/components/charts';
import { Badge, Card, CardBody, CardHeader, Chip, EmptyState, Input } from '@/components/ui';
import { Fab } from '@/components/layout/Fab';
import { repo } from '@/data/repo';
import { useFormat } from '@/lib/format';
import type { ExpenseCategory } from '@/types';
import { ExpenseFormSheet } from './ExpenseFormSheet';

const MONTH_COUNT = 8;

export function ExpensesPage() {
  const { t } = useTranslation(['expenses', 'common']);
  const f = useFormat();

  const expenses = repo.expenses.useAll();
  const invoices = repo.invoices.useAll();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | ExpenseCategory>('all');
  const [formOpen, setFormOpen] = useState(false);

  const categories = useMemo(
    () => [...new Set(expenses.map((expense) => expense.category))].sort(),
    [expenses],
  );

  const totals = useMemo(() => {
    const income = invoices
      .filter((invoice) => invoice.status === 'completed')
      .reduce((sum, invoice) => sum + invoice.amount, 0);
    const outgoing = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    return { income, expense: outgoing, balance: income - outgoing };
  }, [invoices, expenses]);

  /** Arus kas per bulan: pemasukan dari invoice lunas, pengeluaran dari transaksi. */
  const cashflow = useMemo(() => {
    const now = new Date();
    return Array.from({ length: MONTH_COUNT }, (_, offset) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (MONTH_COUNT - 1) + offset, 1);
      const sameMonth = (iso: string) => {
        const value = parseISO(iso);
        return value.getFullYear() === date.getFullYear() && value.getMonth() === date.getMonth();
      };

      return {
        label: f.month(date.getMonth()),
        income: invoices
          .filter((invoice) => invoice.status === 'completed' && sameMonth(invoice.dueDate))
          .reduce((sum, invoice) => sum + invoice.amount, 0),
        expense: expenses
          .filter((expense) => sameMonth(expense.date))
          .reduce((sum, expense) => sum + expense.amount, 0),
      };
    });
  }, [invoices, expenses, f]);

  const breakdown = useMemo(() => {
    const byCategory = new Map<ExpenseCategory, number>();
    for (const expense of expenses) {
      byCategory.set(expense.category, (byCategory.get(expense.category) ?? 0) + expense.amount);
    }
    return [...byCategory.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([key, value]) => ({ label: t(`common:expense.category.${key}`), value }));
  }, [expenses, t]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = expenses.filter((expense) => {
      if (category !== 'all' && expense.category !== category) return false;
      if (!needle) return true;
      return t(`common:${expense.titleKey}`).toLowerCase().includes(needle);
    });
    return [...filtered].sort((a, b) => b.date.localeCompare(a.date));
  }, [expenses, query, category, t]);

  return (
    <>
      <Card className="border-maroon-800 bg-maroon-700">
        <CardBody>
          <p className="text-caption uppercase text-gold-300">{t('expenses:summary.balance')}</p>
          <p className="num mt-1 text-display text-white">{f.currency(totals.balance)}</p>
          <p className="mt-1 text-body-sm text-gold-200">{t('expenses:summary.hint')}</p>
        </CardBody>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardBody className="p-3">
            <span className="inline-flex size-8 items-center justify-center rounded-md bg-graphite-900 text-white">
              <ArrowUpRight size={16} aria-hidden="true" />
            </span>
            <p className="mt-2.5 truncate text-body-sm text-muted">
              {t('expenses:summary.income')}
            </p>
            <p className="num mt-0.5 truncate text-h1 text-ink">
              {f.currencyCompact(totals.income)}
            </p>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="p-3">
            <span className="inline-flex size-8 items-center justify-center rounded-md bg-maroon-50 text-maroon-700">
              <ArrowDownRight size={16} aria-hidden="true" />
            </span>
            <p className="mt-2.5 truncate text-body-sm text-muted">
              {t('expenses:summary.expense')}
            </p>
            <p className="num mt-0.5 truncate text-h1 text-ink">
              {f.currencyCompact(totals.expense)}
            </p>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title={t('expenses:cashflow.title')} />
        <CardBody className="pt-3">
          <MultiAreaTrend
            data={cashflow}
            series={[
              { key: 'income', name: t('expenses:cashflow.income'), seriesIndex: 2 },
              { key: 'expense', name: t('expenses:cashflow.expense'), seriesIndex: 0 },
            ]}
            formatValue={f.currency}
            formatAxis={f.currencyCompact}
            ariaLabel={t('expenses:cashflow.title')}
          />
        </CardBody>
      </Card>

      <Card>
        <CardHeader title={t('expenses:breakdown.title')} />
        <CardBody className="pt-3">
          <Donut
            data={breakdown}
            formatValue={f.currency}
            formatPercent={f.percent}
            centerLabel={t('expenses:breakdown.total')}
            centerValue={f.currencyCompact(totals.expense)}
            ariaLabel={t('expenses:breakdown.title')}
          />
        </CardBody>
      </Card>

      <Input
        icon={Search}
        placeholder={t('expenses:searchPlaceholder')}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />

      <div className="scroll-x -mx-4 flex gap-2 px-4">
        <Chip
          selected={category === 'all'}
          onClick={() => setCategory('all')}
          count={expenses.length}
        >
          {t('expenses:all')}
        </Chip>
        {categories.map((key) => (
          <Chip
            key={key}
            selected={category === key}
            onClick={() => setCategory(key)}
            count={expenses.filter((expense) => expense.category === key).length}
          >
            {t(`common:expense.category.${key}`)}
          </Chip>
        ))}
      </div>

      <p className="num -mb-1 text-body-sm text-muted">
        {t('expenses:count', { count: visible.length })}
      </p>

      {visible.length === 0 ? (
        <EmptyState title={t('expenses:empty')} description={t('expenses:emptyHint')} />
      ) : (
        <ul className="flex flex-col gap-2">
          {visible.slice(0, 30).map((expense) => (
            <li
              key={expense.id}
              className="flex items-start gap-3 rounded-md border border-border bg-surface p-3"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="truncate text-body text-ink">
                    {t(`common:${expense.titleKey}`)}
                  </span>
                  <Badge status={expense.status} />
                </div>
                <p className="truncate text-body-sm text-muted">
                  {t(`common:expense.category.${expense.category}`)}
                </p>
                <p className="num mt-0.5 truncate text-caption text-muted">
                  {f.date(expense.date, 'short')} ·{' '}
                  {t('expenses:transactions.quantity', { count: expense.quantity })}
                </p>
              </div>

              <span className="num shrink-0 text-h3 text-maroon-700">
                {f.currency(expense.amount)}
              </span>
            </li>
          ))}
        </ul>
      )}

      <Fab label={t('expenses:addExpense')} onClick={() => setFormOpen(true)} />

      <ExpenseFormSheet open={formOpen} onClose={() => setFormOpen(false)} />
    </>
  );
}

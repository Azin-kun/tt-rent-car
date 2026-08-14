import { useState } from 'react';
import { CalendarPlus, CarFront, KeyRound, Wallet } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { AreaTrend, BarSeries, Donut } from '@/components/charts';
import { BookingRow } from '@/components/data/BookingRow';
import { StatCard } from '@/components/data/StatCard';
import { Card, CardBody, CardHeader, Chip } from '@/components/ui';
import { useAuthStore } from '@/data/store/auth';
import { useFormat } from '@/lib/format';
import { ActivityCard } from './ActivityCard';
import { AvailabilityCard } from './AvailabilityCard';
import { CarTypesCard } from './CarTypesCard';
import { RemindersCard } from './RemindersCard';
import { useDashboardData } from './useDashboardData';

const PERIODS = [3, 6, 8, 12] as const;

function greetingKey(hour: number): string {
  if (hour < 11) return 'greeting.morning';
  if (hour < 18) return 'greeting.afternoon';
  return 'greeting.evening';
}

export function DashboardPage() {
  const { t } = useTranslation(['dashboard', 'common', 'nav']);
  const f = useFormat();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);

  const [monthCount, setMonthCount] = useState<number>(8);
  const data = useDashboardData(monthCount);

  const now = new Date();

  return (
    <>
      <div>
        <p className="text-body-sm text-muted">{f.date(now.toISOString(), 'weekday')}</p>
        <h2 className="mt-0.5 text-h1 text-ink">
          {t(`dashboard:${greetingKey(now.getHours())}`)}
          {user ? `, ${user.name}` : ''}
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <StatCard
          icon={Wallet}
          label={t('dashboard:kpi.revenue')}
          value={f.currencyCompact(data.kpi.revenue)}
          delta={data.kpi.revenueDelta}
          sparkline={data.monthly.map((month) => month.revenue)}
        />
        <StatCard
          icon={CalendarPlus}
          label={t('dashboard:kpi.newBookings')}
          value={f.number(data.kpi.newBookings)}
          delta={data.kpi.newBookingsDelta}
          sparkline={data.monthly.map((month) => month.count)}
          seriesIndex={2}
        />
        <StatCard
          icon={KeyRound}
          label={t('dashboard:kpi.rentedUnits')}
          value={`${f.number(data.kpi.rented)} ${t('dashboard:kpi.unitSuffix')}`}
        />
        <StatCard
          icon={CarFront}
          label={t('dashboard:kpi.availableUnits')}
          value={`${f.number(data.kpi.available)} ${t('dashboard:kpi.unitSuffix')}`}
        />
      </div>

      <Card>
        <CardHeader title={t('dashboard:section.earnings')} />
        <CardBody className="pt-3">
          <div className="scroll-x -mx-4 mb-3 flex gap-2 px-4">
            {PERIODS.map((period) => (
              <Chip
                key={period}
                selected={monthCount === period}
                onClick={() => setMonthCount(period)}
              >
                {t(`dashboard:period.months${period}`)}
              </Chip>
            ))}
          </div>

          <AreaTrend
            data={data.monthly.map((month) => ({ label: month.label, value: month.revenue }))}
            formatValue={f.currency}
            formatAxis={f.currencyCompact}
            ariaLabel={t('dashboard:section.earnings')}
          />
        </CardBody>
      </Card>

      <Card>
        <CardHeader title={t('dashboard:section.rentStatus')} />
        <CardBody className="pt-3">
          <Donut
            data={data.statusSlices.map((slice) => ({
              label: t(`common:status.${slice.status}`),
              value: slice.value,
            }))}
            formatValue={f.number}
            formatPercent={f.percent}
            centerLabel={t('nav:bookings')}
            centerValue={f.number(data.statusSlices.reduce((sum, s) => sum + s.value, 0))}
            ariaLabel={t('dashboard:section.rentStatus')}
          />
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title={t('dashboard:section.bookingsOverview')}
          subtitle={`${t('dashboard:bookingsOverview.busiest')}: ${data.monthly[data.busiestMonthIndex]?.label ?? '—'}`}
        />
        <CardBody className="pt-3">
          <BarSeries
            data={data.monthly.map((month) => ({ label: month.label, value: month.count }))}
            formatValue={f.number}
            formatAxis={f.number}
            highlightIndex={data.busiestMonthIndex}
            ariaLabel={t('dashboard:section.bookingsOverview')}
          />
        </CardBody>
      </Card>

      <AvailabilityCard />

      <CarTypesCard items={data.carTypes} />

      <Card>
        <CardHeader
          title={t('dashboard:section.recentBookings')}
          action={
            <button
              type="button"
              onClick={() => void navigate('/bookings')}
              className="tap px-2 text-body-sm font-medium text-maroon-700 hover:underline"
            >
              {t('common:action.viewAll')}
            </button>
          }
        />
        <CardBody className="flex flex-col gap-2 pt-3">
          {data.recentBookings.map((booking) => (
            <BookingRow key={booking.id} booking={booking} />
          ))}
        </CardBody>
      </Card>

      <RemindersCard items={data.upcomingReminders} />

      <ActivityCard groups={data.activityGroups} />
    </>
  );
}

import { useTranslation } from 'react-i18next';
import { Card, CardBody, CardHeader, ProgressBar } from '@/components/ui';
import { CHART_SERIES } from '@/components/charts';
import type { UnitType } from '@/types';

export interface CarTypeShare {
  type: UnitType;
  stock: number;
  share: number;
}

export function CarTypesCard({ items }: { items: CarTypeShare[] }) {
  const { t } = useTranslation(['dashboard', 'common']);

  return (
    <Card>
      <CardHeader
        title={t('dashboard:section.carTypes')}
        subtitle={t('dashboard:carTypes.share')}
      />
      <CardBody className="flex flex-col gap-3.5 pt-3">
        {items.map((item, index) => (
          <ProgressBar
            key={item.type}
            value={item.share}
            showValue
            barClassName=""
            barStyle={{ backgroundColor: CHART_SERIES[index % CHART_SERIES.length] }}
            label={
              <span className="flex items-baseline gap-2">
                {t(`common:unit.type.${item.type}`)}
                <span className="num text-body-sm text-muted">
                  {t('common:unit.stock', { count: item.stock })}
                </span>
              </span>
            }
          />
        ))}
      </CardBody>
    </Card>
  );
}

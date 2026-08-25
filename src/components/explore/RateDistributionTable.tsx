import { useState } from 'react';
import type { OwnershipMetrics, RateBucketRow } from '../../data/shutoffs-types';
import { formatPercent } from '../../lib/format';
import { ownershipSwatchColor } from '../../lib/ownership';
import SegmentedControl from './SegmentedControl';

interface Props {
  metrics: OwnershipMetrics;
}

type FuelKey = 'electric' | 'gas';

function cellStyle(share: number): { background: string; color: string } {
  const a = Math.min(1, (share * 100) / 55);
  return {
    background: `rgba(138, 51, 40, ${(0.08 + a * 0.82).toFixed(2)})`,
    color: a > 0.45 ? 'var(--color-paper)' : 'var(--color-ink)',
  };
}

function cellLabel(share: number): string {
  return share * 100 < 1 ? '·' : `${Math.round(share * 100)}%`;
}

export default function RateDistributionTable({ metrics }: Props) {
  const [fuel, setFuel] = useState<FuelKey>('electric');
  const fuelData = metrics[fuel];

  const rowsByOwnership = new Map(
    fuelData.rate_bucket_rows.map((r) => [r.ownership, r] as const),
  );
  const summaryByOwnership = new Map(fuelData.rows.map((r) => [r.ownership, r] as const));

  const rows: RateBucketRow[] = metrics.ownership_groups
    .map((ownership) => rowsByOwnership.get(ownership))
    .filter((r): r is RateBucketRow => r !== undefined);

  const unratedCount = rows.reduce((sum, r) => sum + r.unrated_utility_count, 0);

  return (
    <section className="mt-10">
      <p className="text-[11px] uppercase tracking-[0.12em] text-[--color-text-secondary] mb-3">
        DISTRIBUTION OF SHUTOFF RATES
      </p>
      <div className="bg-white border border-[--color-border-light] px-6 py-5">
        <h2 className="text-base font-medium mb-1">
          The spread inside a class is wider than the gap between classes
        </h2>
        <p className="text-[13px] text-[--color-text-secondary] mb-3 max-w-xl">
          Utilities under the same regulator, in the same weather, disconnect at rates that differ
          by an order of magnitude.
        </p>
        <div className="mb-4">
          <SegmentedControl
            options={[
              { value: 'electric', label: 'Electric' },
              { value: 'gas', label: 'Gas' },
            ]}
            value={fuel}
            onChange={setFuel}
          />
        </div>

        {/* Desktop */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[640px] text-[14px]">
            <thead>
              <tr className="text-[10px] uppercase tracking-[0.12em] text-[--color-text-secondary] border-b border-[--color-ink]">
                <th className="text-left py-2 font-normal">Ownership</th>
                {metrics.rate_buckets.map((b) => (
                  <th key={b.key} className="text-center py-2 font-normal">
                    {b.label}
                  </th>
                ))}
                <th className="text-right py-2 font-normal">Weighted</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const summary = summaryByOwnership.get(row.ownership);
                const cellsByKey = new Map(row.buckets.map((c) => [c.key, c] as const));
                return (
                  <tr key={row.ownership} className="border-b border-[--color-border-light]">
                    <td className="py-2 text-[--color-ink]">
                      <div className="flex items-center gap-2">
                        <span
                          style={{
                            width: '10px',
                            height: '10px',
                            flexShrink: 0,
                            background: ownershipSwatchColor(row.ownership),
                          }}
                        />
                        {row.ownership}
                        <em className="not-italic text-[11px] text-[--color-text-tertiary]">
                          {row.rated_utility_count.toLocaleString()}
                        </em>
                      </div>
                    </td>
                    {metrics.rate_buckets.map((b) => {
                      const cell = cellsByKey.get(b.key);
                      const share = cell?.share_of_rated_utilities ?? 0;
                      return (
                        <td key={b.key} className="py-1 text-center">
                          <div
                            className="tabular-nums"
                            style={{ ...cellStyle(share), fontFamily: 'var(--font-sans)' }}
                            title={`${cell?.utility_count ?? 0} utilities`}
                          >
                            {cellLabel(share)}
                          </div>
                        </td>
                      );
                    })}
                    <td
                      className="py-2 text-right tabular-nums"
                      style={{ fontFamily: 'var(--font-sans)' }}
                    >
                      {summary?.weighted_shutoff_rate !== null &&
                      summary?.weighted_shutoff_rate !== undefined
                        ? formatPercent(summary.weighted_shutoff_rate)
                        : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile: axes flipped — rows are rate bands, columns are ownership classes */}
        <div className="md:hidden">
          <p className="text-[11px] text-[--color-text-tertiary] mb-2">
            Axes flipped for width · share of utilities in each band
          </p>
          <table className="w-full text-[12px]">
            <thead>
              <tr className="text-[10px] uppercase tracking-[0.12em] text-[--color-text-secondary] border-b border-[--color-ink]">
                <th className="text-left py-2 font-normal">Rate</th>
                {rows.map((row) => (
                  <th key={row.ownership} className="text-center py-2 font-normal">
                    {mobileAbbrev(row.ownership)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {metrics.rate_buckets.map((b) => (
                <tr key={b.key} className="border-b border-[--color-border-light]">
                  <td className="py-1 text-[--color-ink]">{b.label}</td>
                  {rows.map((row) => {
                    const cell = row.buckets.find((c) => c.key === b.key);
                    const share = cell?.share_of_rated_utilities ?? 0;
                    return (
                      <td key={row.ownership} className="py-1 text-center">
                        <div
                          className="tabular-nums"
                          style={{ ...cellStyle(share), fontFamily: 'var(--font-sans)' }}
                        >
                          {share * 100 < 1 ? '·' : Math.round(share * 100)}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex justify-between mt-2 text-[11px] text-[--color-text-tertiary]">
            <span>Cells are % of utilities</span>
            <span>Columns sum to 100</span>
          </div>
        </div>

        <p className="mt-3 text-[12px] text-[--color-text-tertiary] leading-relaxed">
          Each row is 100% of the utilities in that ownership class with a computable shutoff
          rate. Bands are percent of residential customers disconnected.
          {unratedCount > 0 &&
            ` Excludes ${unratedCount.toLocaleString()} ${fuel} ${
              unratedCount === 1 ? 'utility' : 'utilities'
            } without a computable rate.`}
        </p>
      </div>
    </section>
  );
}

function mobileAbbrev(ownership: string): string {
  if (ownership === 'Investor Owned') return 'IOU';
  if (ownership === 'Cooperative') return 'Co-op';
  if (ownership === 'Municipal') return 'Muni';
  return ownership;
}

import { useState } from 'react';
import type { OwnershipMetrics } from '../../data/shutoffs-types';
import { formatCount, formatCondensed, formatPercent } from '../../lib/format';
import SegmentedControl from './SegmentedControl';

interface Props {
  metrics: OwnershipMetrics;
}

type FuelKey = 'electric' | 'gas';

const OWNERSHIP_COLORS: Record<string, string> = {
  'Investor Owned': 'var(--color-accent)',
  Municipal: 'var(--color-pipeline-fill)',
  Cooperative: 'var(--color-pipeline-reconnect)',
  Other: 'var(--color-neutral-bar)',
};

function ownershipSwatchColor(ownership: string): string {
  return OWNERSHIP_COLORS[ownership] ?? 'var(--color-neutral-bar)';
}

export default function OwnershipTable({ metrics }: Props) {
  const [fuel, setFuel] = useState<FuelKey>('electric');
  const fuelData = metrics[fuel];

  const totalUtilities = fuelData.rows.reduce((sum, r) => sum + r.utility_count, 0);
  const totalRate =
    fuelData.national_customers_total && fuelData.national_shutoffs_total !== null
      ? fuelData.national_shutoffs_total / fuelData.national_customers_total
      : null;

  return (
    <section className="mt-10">
      <p className="text-[11px] uppercase tracking-[0.12em] text-[--color-text-secondary] mb-3">
        SHUTOFFS BY UTILITY OWNERSHIP
      </p>
      <div className="bg-white border border-[--color-border-light] px-6 py-5">
        <h2 className="text-base font-medium mb-1">Who's cutting service off</h2>
        <p className="text-[13px] text-[--color-text-secondary] mb-3 max-w-xl">
          Investor-owned utilities serve the most customers, but weighted shutoff rates vary
          sharply by ownership type.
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
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[640px] text-[14px]">
            <thead>
              <tr className="text-[10px] uppercase tracking-[0.12em] text-[--color-text-secondary] border-b border-[--color-ink]">
                <th className="text-left py-2 font-normal">Ownership</th>
                <th className="text-right py-2 font-normal">Utilities</th>
                <th className="text-right py-2 font-normal">Customers</th>
                <th className="text-right py-2 font-normal">Shutoffs</th>
                <th className="text-right py-2 font-normal">Share</th>
                <th className="text-right py-2 font-normal">Weighted rate</th>
              </tr>
            </thead>
            <tbody>
              {fuelData.rows.map((row) => (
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
                    </div>
                  </td>
                  <td
                    className="py-2 text-right tabular-nums"
                    style={{ fontFamily: 'var(--font-sans)' }}
                  >
                    {formatCount(row.utility_count)}
                  </td>
                  <td
                    className="py-2 text-right tabular-nums"
                    style={{ fontFamily: 'var(--font-sans)' }}
                  >
                    {row.customers !== null ? formatCondensed(row.customers) : '—'}
                  </td>
                  <td
                    className="py-2 text-right tabular-nums"
                    style={{ fontFamily: 'var(--font-sans)' }}
                  >
                    {row.shutoffs !== null ? formatCount(row.shutoffs) : '—'}
                  </td>
                  <td
                    className="py-2 text-right tabular-nums"
                    style={{ fontFamily: 'var(--font-sans)' }}
                  >
                    {row.share_of_national_shutoffs !== null
                      ? formatPercent(row.share_of_national_shutoffs)
                      : '—'}
                  </td>
                  <td
                    className="py-2 text-right tabular-nums"
                    style={{ fontFamily: 'var(--font-sans)' }}
                  >
                    {row.weighted_shutoff_rate !== null
                      ? formatPercent(row.weighted_shutoff_rate)
                      : '—'}
                  </td>
                </tr>
              ))}
              <tr className="font-medium border-t border-[--color-ink]">
                <td className="py-2 text-[--color-ink]">
                  All {fuel} utilities
                </td>
                <td
                  className="py-2 text-right tabular-nums"
                  style={{ fontFamily: 'var(--font-sans)' }}
                >
                  {formatCount(totalUtilities)}
                </td>
                <td
                  className="py-2 text-right tabular-nums"
                  style={{ fontFamily: 'var(--font-sans)' }}
                >
                  {fuelData.national_customers_total !== null
                    ? formatCondensed(fuelData.national_customers_total)
                    : '—'}
                </td>
                <td
                  className="py-2 text-right tabular-nums"
                  style={{ fontFamily: 'var(--font-sans)' }}
                >
                  {fuelData.national_shutoffs_total !== null
                    ? formatCount(fuelData.national_shutoffs_total)
                    : '—'}
                </td>
                <td
                  className="py-2 text-right tabular-nums"
                  style={{ fontFamily: 'var(--font-sans)' }}
                >
                  100%
                </td>
                <td
                  className="py-2 text-right tabular-nums"
                  style={{ fontFamily: 'var(--font-sans)' }}
                >
                  {totalRate !== null ? formatPercent(totalRate) : '—'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="md:hidden space-y-3">
          {(() => {
            const maxShare = Math.max(
              ...fuelData.rows.map((r) => r.share_of_national_shutoffs ?? 0),
              0,
            );
            return fuelData.rows.map((row) => {
              const share = row.share_of_national_shutoffs ?? 0;
              const barWidth = maxShare > 0 ? (share / maxShare) * 100 : 0;
              return (
                <div key={row.ownership}>
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      style={{
                        width: '10px',
                        height: '10px',
                        flexShrink: 0,
                        background: ownershipSwatchColor(row.ownership),
                      }}
                    />
                    <span className="text-[13px] text-[--color-ink]">{row.ownership}</span>
                  </div>
                  <div className="h-[6px] bg-[--color-muted] rounded-sm overflow-hidden mb-1">
                    <div
                      className="h-full rounded-sm"
                      aria-hidden="true"
                      style={{
                        width: `${barWidth.toFixed(1)}%`,
                        backgroundColor: ownershipSwatchColor(row.ownership),
                      }}
                    />
                  </div>
                  <div
                    className="grid grid-cols-3 text-[11px] tabular-nums"
                    style={{ fontFamily: 'var(--font-sans)' }}
                  >
                    <span className="text-left text-[--color-text-tertiary]">
                      <b className="text-[--color-ink]">
                        {row.weighted_shutoff_rate !== null
                          ? formatPercent(row.weighted_shutoff_rate)
                          : '—'}
                      </b>{' '}
                      rate
                    </span>
                    <span className="text-center text-[--color-text-tertiary]">
                      <b className="text-[--color-ink]">
                        {row.shutoffs !== null ? formatCount(row.shutoffs) : '—'}
                      </b>{' '}
                      shutoffs
                    </span>
                    <span className="text-right text-[--color-text-tertiary]">
                      <b className="text-[--color-ink]">
                        {row.share_of_national_shutoffs !== null
                          ? formatPercent(row.share_of_national_shutoffs)
                          : '—'}
                      </b>{' '}
                      of national
                    </span>
                  </div>
                </div>
              );
            });
          })()}
          <div className="border-t border-[--color-ink] pt-3 font-medium">
            <div className="mb-1 text-[13px] text-[--color-ink]">All {fuel} utilities</div>
            <div
              className="grid grid-cols-3 text-[11px] tabular-nums"
              style={{ fontFamily: 'var(--font-sans)' }}
            >
              <span className="text-left text-[--color-text-tertiary]">
                <b className="text-[--color-ink]">
                  {totalRate !== null ? formatPercent(totalRate) : '—'}
                </b>{' '}
                rate
              </span>
              <span className="text-center text-[--color-text-tertiary]">
                <b className="text-[--color-ink]">
                  {fuelData.national_shutoffs_total !== null
                    ? formatCount(fuelData.national_shutoffs_total)
                    : '—'}
                </b>{' '}
                shutoffs
              </span>
              <span className="text-right text-[--color-text-tertiary]">
                <b className="text-[--color-ink]">100%</b> of national
              </span>
            </div>
          </div>
        </div>
        <p className="mt-3 text-[12px] text-[--color-text-tertiary] leading-relaxed">
          Weighted rate = all shutoffs in the class ÷ all residential customers in the class.
          "Other" combines {metrics.other_includes.join(', ')} utilities. Covers the{' '}
          {totalUtilities.toLocaleString()} named utilities that reported usable {metrics.year}{' '}
          data — it excludes EIA state-level reconciliation rows and the{' '}
          {metrics.excluded_utility_count.toLocaleString()} utilities EEP flagged for incomplete
          reporting, so this total runs below the state-level figure in the cards above. Customer
          counts are 12-month averages; electric and gas customers must not be summed, as
          combined-service utilities appear in both.
        </p>
      </div>
    </section>
  );
}

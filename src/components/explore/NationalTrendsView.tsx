import { useMemo } from 'react';
import { useMetricControls } from '../../lib/useMetricControls';
import {
  computeStatesForNational,
  FUEL_DISPLAY,
  METRIC_DISPLAY,
  FUEL_LABELS,
  METRIC_VERBS,
  METRIC_NOUNS_PLURAL,
} from '../../lib/national-constants';
import type { Fuel, Metric, NationalSummary } from '../../lib/national-constants';
import type { StateAnnual, OwnershipMetrics } from '../../data/shutoffs-types';
import MetricBar from './MetricBar';
import HexMap from './HexMap';
import NationalKpiRow from './NationalKpiRow';
import ScrollableRankList from './ScrollableRankList';
import OwnershipTable from './OwnershipTable';
import RateDistributionTable from './RateDistributionTable';

interface Props {
  year: number;
  totals: NationalSummary;
  stateAnnual: StateAnnual[];
  shutoffRates: { electric: number; gas: number; combined: number };
  ownership: OwnershipMetrics | null;
}

function getNationalCount(totals: NationalSummary, fuel: Fuel, metric: Metric): number {
  if (metric === 'shutoffs') {
    if (fuel === 'electric') return totals.electricShutoffs;
    if (fuel === 'gas') return totals.gasShutoffs;
    return totals.combinedShutoffs;
  }
  if (metric === 'finalNotices') {
    if (fuel === 'electric') return totals.electricFinalNotices;
    if (fuel === 'gas') return totals.gasFinalNotices;
    return totals.electricFinalNotices + totals.gasFinalNotices;
  }
  if (fuel === 'electric') return totals.electricNeverReconnected;
  if (fuel === 'gas') return totals.gasNeverReconnected;
  return totals.electricNeverReconnected + totals.gasNeverReconnected;
}

function getOtherFuelLabel(fuel: string): string {
  if (fuel === 'electric') return 'gas';
  if (fuel === 'gas') return 'electric';
  return 'individual fuels';
}

export default function NationalTrendsView({ year, totals, stateAnnual, shutoffRates, ownership }: Props) {
  const { controls, onChange } = useMetricControls();
  const { fuel, metric, unit } = controls;

  const statesData = useMemo(
    () => computeStatesForNational(stateAnnual, controls),
    [stateAnnual, controls],
  );

  const hexData = statesData.map((r) => ({ st: r.st, value: r.value }));

  // Headline lede stats
  const highState = statesData[0];
  const lowState = statesData.length > 0 ? statesData[statesData.length - 1] : null;
  const highPct = highState ? highState.rateValue.toFixed(0) : '?';
  const lowPct = lowState ? lowState.rateValue.toFixed(0) : '?';

  const fuelLabel = FUEL_LABELS[fuel];
  const totalCount = getNationalCount(totals, fuel, metric);

  const unitLabel = unit === 'rate' ? '%' : 'Count';
  const hexMapTitle = `${FUEL_DISPLAY[fuel]} ${METRIC_DISPLAY[metric]} (${unitLabel})`;

  const sectionTag =
    unit === 'count' ? 'ALL STATES · RANKED BY COUNT' : 'ALL STATES · RANKED BY RATE';

  function navigateToState(st: string) {
    const params = new URLSearchParams();
    params.set('fuel', fuel);
    params.set('metric', metric);
    params.set('unit', unit);
    window.location.href = `/explore/${st}?${params.toString()}`;
  }

  return (
    <div>
      {/* Headline block */}
      <div className="mb-8">
        <h1 className="text-[26px] md:text-[34px] font-semibold leading-tight mb-3 max-w-3xl"
            style={{ fontFamily: 'var(--font-serif)', letterSpacing: '-0.01em' }}>
          Across the country,{' '}
          <span className="highlight">
            utilities {METRIC_VERBS[metric]} {totalCount.toLocaleString()} {fuelLabel} {METRIC_NOUNS_PLURAL[metric]}
          </span>{' '}
          in {year}.
        </h1>
        {highState && lowState && (
          <p className="text-[14px] text-[--color-text-secondary] leading-relaxed max-w-2xl">
            Rates vary widely — from under {lowPct}% in {lowState.name} to over {highPct}% in{' '}
            {highState.name}. Switch fuel to see how {getOtherFuelLabel(fuel)} compares, or
            combine both for the fuller picture.
          </p>
        )}
      </div>

      {/* KPI summary row */}
      <NationalKpiRow fuel={fuel} totals={totals} rate={shutoffRates[fuel]} />

      <p className="mb-6 text-[14px]">
        <a
          href="https://docs.google.com/spreadsheets/d/1V70ARdg6Zo6Pkuchllf6iIHEEUDEPpmh/edit?usp=sharing&ouid=110297811609737852717&rtpof=true&sd=true"
          className="highlight-link"
        >
          Download a cleaned version of the utility level shutoff data here.
        </a>
      </p>

      {/* Metric control bar */}
      <MetricBar value={controls} onChange={onChange} />

      {/* Map + ranked list */}
      <div className="grid grid-cols-1 md:grid-cols-[1.3fr_1fr] gap-8 items-start">
        {/* Left: hex map */}
        <div>
          <p className="text-[11px] uppercase tracking-[0.12em] text-[--color-text-secondary] mb-3">
            {hexMapTitle}
          </p>
          <HexMap
            data={hexData}
            fuel={fuel}
            metric={metric}
            size={28}
            unit={unit}
            onHexClick={navigateToState}
          />
          <p className="md:hidden text-[12px] text-[--color-text-tertiary] mt-2">
            Click a hex to open a state page.
          </p>
        </div>

        {/* Right: ranked list */}
        <div>
          <p className="text-[11px] uppercase tracking-[0.12em] text-[--color-text-secondary] mb-3">
            {sectionTag}
          </p>
          <ScrollableRankList rows={statesData} unit={unit} />
        </div>
      </div>

      {ownership && <OwnershipTable metrics={ownership} />}
      {ownership?.rate_buckets && <RateDistributionTable metrics={ownership} />}
    </div>
  );
}

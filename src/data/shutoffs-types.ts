export type DataQualityFlag = 'Q' | 'R' | null;

export interface ShutoffRecord {
  state: string;
  year: number;
  month: number;
  electric_shutoff_notices: number | null;
  electric_shutoff_notices_flag: DataQualityFlag;
  electric_shutoffs: number | null;
  electric_shutoffs_flag: DataQualityFlag;
  electric_customers: number | null;
  electric_monthly_shutoff_rate: number;
  electric_reconnections: number | null;
  electric_reconnections_flag: DataQualityFlag;
  electric_net_shutoffs: number | null;
  gas_shutoff_notices: number | null;
  gas_shutoff_notices_flag: DataQualityFlag;
  gas_shutoffs: number | null;
  gas_shutoffs_flag: DataQualityFlag;
  gas_customers: number | null;
  gas_monthly_shutoff_rate: number;
  gas_reconnections: number | null;
  gas_reconnections_flag: DataQualityFlag;
  gas_net_shutoffs: number | null;
}

export interface StateAnnual {
  state: string;
  electric_shutoff_notices_total: number;
  electric_shutoffs_total: number;
  electric_avg_customers: number;
  electric_annual_shutoff_rate: number;
  electric_reconnections_total: number | null;
  electric_net_shutoffs_total: number | null;
  gas_shutoff_notices_total: number;
  gas_shutoffs_total: number;
  gas_avg_customers: number;
  gas_annual_shutoff_rate: number;
  gas_reconnections_total: number | null;
  gas_net_shutoffs_total: number | null;
}

export interface NationalMonthly {
  month: number;
  electric_shutoffs_total: number;
  electric_customers_total: number;
  electric_national_shutoff_rate: number;
  electric_reconnections_total: number | null;
  electric_net_shutoffs_total: number | null;
  gas_shutoffs_total: number;
  gas_customers_total: number;
  gas_national_shutoff_rate: number;
  gas_reconnections_total: number | null;
  gas_net_shutoffs_total: number | null;
}

export interface StateRankings {
  electric_annual_shutoff_rate_desc: string[];
  gas_annual_shutoff_rate_desc: string[];
}

export interface NationalTotals {
  electric_shutoffs_total: number;
  electric_shutoff_notices_total: number;
  electric_reconnections_total: number | null;
  electric_net_shutoffs_total: number | null;
  gas_shutoffs_total: number;
  gas_shutoff_notices_total: number;
  gas_reconnections_total: number | null;
  gas_net_shutoffs_total: number | null;
  avg_electric_customers: number;
  avg_gas_customers: number;
}

export interface StateHouseholds {
  state: string;
  households: number;
  moe: number;
}

export interface HouseholdMetrics {
  source_file: string;
  year: number;
  survey: string;
  variable: string;
  state_households: StateHouseholds[];
}

export interface CostAnnual {
  state: string;
  year: number;
  avg_monthly_electric_cost: number | null;
  avg_monthly_gas_cost: number | null;
  avg_monthly_total_utility_cost: number | null;
  gas_data_available: boolean;
}

export interface CostChange {
  state: string;
  electric_pct_change: number | null;
  electric_dollar_change: number | null;
  gas_pct_change: number | null;
  gas_dollar_change: number | null;
  total_pct_change: number | null;
  total_dollar_change: number | null;
  gas_data_available: boolean;
}

export interface CostMetrics {
  source_files: { electric: string; gas: string };
  year_range: [number, number];
  state_annual_costs: CostAnnual[];
  cost_changes_2020_to_2024: CostChange[];
}

export interface OwnershipRow {
  ownership: string;
  utility_count: number;
  customers: number | null;
  shutoffs: number | null;
  share_of_national_shutoffs: number | null;
  weighted_shutoff_rate: number | null;
}

export interface RateBucketDef {
  key: string;
  label: string;
  min: number;
  max: number | null;
}

export interface RateBucketCell {
  key: string;
  utility_count: number;
  share_of_rated_utilities: number;
}

export interface RateBucketRow {
  ownership: string;
  rated_utility_count: number;
  unrated_utility_count: number;
  buckets: RateBucketCell[];
}

export interface OwnershipFuelMetrics {
  national_shutoffs_total: number | null;
  national_customers_total: number | null;
  rows: OwnershipRow[];
  rate_bucket_rows: RateBucketRow[];
}

export interface OwnershipMetrics {
  source_file: string;
  year: number;
  ownership_groups: string[];
  other_includes: string[];
  excludes_bad_data_rows: boolean;
  excluded_utility_count: number;
  rate_buckets: RateBucketDef[];
  electric: OwnershipFuelMetrics;
  gas: OwnershipFuelMetrics;
}

export interface ShutoffsData {
  generated_at: string;
  source_file: string;
  year: number;
  records: ShutoffRecord[];
  aggregates: {
    state_annual: StateAnnual[];
    national_monthly: NationalMonthly[];
    state_rankings: StateRankings;
    national_totals: NationalTotals;
  };
  cost_metrics: CostMetrics;
  household_metrics: HouseholdMetrics;
  ownership_metrics: OwnershipMetrics;
}

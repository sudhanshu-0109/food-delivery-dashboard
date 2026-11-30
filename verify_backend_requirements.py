import io
import json
import os
import sys
import pandas as pd
from backend.data_pipeline import (
    load_and_clean_dataset,
    compute_dashboard_metrics,
    filter_dataset,
    get_filter_options,
    paginate_and_sort
)
from backend.main import (
    get_filters,
    get_dashboard_data,
    DashboardRequest,
    export_dataset,
    ExportRequest,
    health_check
)

print('================================================================')
print('🚀 FASTAPI + PANDAS BACKEND REQUIREMENTS VERIFICATION')
print('================================================================\n')

# 1. Dataset & Pipeline Integrity
dataset_path = 'public/food_delivery_dataset.xlsx'
df = load_and_clean_dataset(dataset_path)
print(f'[PASS] Dataset loaded: {len(df):,} rows found.')

if len(df) != 11094:
    raise AssertionError(f'Expected 11,094 rows, got {len(df)}')

# Check unique IDs
if df['id'].nunique() != len(df):
    raise AssertionError('Row IDs are not 100% unique!')
print(f'[PASS] All {df["id"].nunique():,} row IDs are unique composite keys.')

# Edge-case row 6297 ("for")
row_6297 = df.iloc[6297]
if pd.notna(row_6297['averageCost']) or pd.notna(row_6297['costDifference']) or row_6297['minimumOrder'] != 50:
    raise AssertionError('Edge-case row 6297 not cleanly parsed!')
print('[PASS] Edge-case row 6297 ("for") safely parsed: averageCost=NaN/None, costDifference=None, minimumOrder=50.0.')

# 2. Requirement 1: Average Delivery Time per Location (Sorted Descending)
print('\n--- Requirement 1: Average Delivery Time per Location ---')
metrics = compute_dashboard_metrics(df)
locations = metrics['locationMetrics']
print(f'Total locations: {len(locations)}')
if len(locations) != 35:
    raise AssertionError(f'Expected 35 locations, got {len(locations)}')

for i in range(len(locations) - 1):
    if locations[i]['avgDeliveryTime'] < locations[i + 1]['avgDeliveryTime']:
        raise AssertionError(f'Locations not sorted descending at index {i}')
print('[PASS] All 35 locations are strictly sorted descending by average delivery time.')
print('Top 5 Slowest Locations:')
for idx, loc in enumerate(locations[:5], 1):
    print(f'  {idx}. {loc["location"]}: {loc["avgDeliveryTime"]} mins ({loc["restaurantCount"]} restos)')

# 3. Requirement 2: Restaurant Count by Rating
print('\n--- Requirement 2: Restaurant Count by Rating ---')
ratings = metrics['ratingMetrics']
print(f'Total rating tiers: {len(ratings)}')
total_rating_sum = sum(r['count'] for r in ratings)
if total_rating_sum != 11094:
    raise AssertionError(f'Total rating sum ({total_rating_sum}) != 11,094')
print(f'[PASS] Total rating count sum equals dataset size: {total_rating_sum:,}')

unrated = next((r['count'] for r in ratings if r['rating'] == '-'), 0)
new_count = next((r['count'] for r in ratings if r['rating'] == 'NEW'), 0)
print(f'[PASS] Categorical ratings: "-" = {unrated:,}, "NEW" = {new_count:,}')

# 4. Requirement 3: Order Cost Difference Column
print('\n--- Requirement 3: Order Cost Difference Column ---')
avg_cost_diff = metrics['overallAvgCostDiff']
print(f'Overall Average Cost Difference: ₹{avg_cost_diff}')
if avg_cost_diff != 149.36:
    raise AssertionError(f'Expected overallAvgCostDiff = 149.36, got {avg_cost_diff}')
print('[PASS] Overall Average Cost Difference matches expected ₹149.36.')

valid_rows = df[df['averageCost'].notna() & df['minimumOrder'].notna()]
if not (valid_rows['costDifference'] == valid_rows['averageCost'] - valid_rows['minimumOrder']).all():
    raise AssertionError('Cost Difference does not match Average Cost - Minimum Order!')
print(f'[PASS] Cost Difference formula verified across all {len(valid_rows):,} valid rows.')

# 5. Requirement 4: Highest Delivery Time Location Highlight
print('\n--- Requirement 4: Highest Delivery Time Location Highlight ---')
slowest = metrics['slowestLocation']
print(f'Slowest Location KPI Card: "{slowest["name"]}" @ {slowest["avgDeliveryTime"]} mins ({slowest["restaurantCount"]} restos)')
if slowest['name'] != 'Sector 63A,Gurgaon' or slowest['avgDeliveryTime'] != 41.69 or slowest['restaurantCount'] != 260:
    raise AssertionError('Mismatch in slowest location calculation!')
if slowest['name'] != locations[0]['location']:
    raise AssertionError('Slowest location does not match #1 in locationMetrics!')
print('[PASS] #1 Slowest Region matches top location bar perfectly (Sector 63A,Gurgaon @ 41.69m).')

# 6. FastAPI Endpoints Direct Verification
print('\n--- FastAPI Endpoints Integration ---')
# Health
h = health_check()
if h['status'] != 'healthy' or h['totalRows'] != 11094:
    raise AssertionError('Health check failed')
print('[PASS] Health check verified:', h)

# Filter options
f = get_filters()
if len(f['locations']) != 35 or len(f['ratings']) != 33:
    raise AssertionError('Filters endpoint failed')
print(f'[PASS] /api/filters verified: {len(f["locations"])} locations, {len(f["cuisines"])} cuisines, {len(f["ratings"])} ratings.')

# Dashboard endpoint (unfiltered)
dash = get_dashboard_data(DashboardRequest())
if dash['totalFilteredRows'] != 11094 or dash['kpis']['avgDeliveryTime'] != 37.06:
    raise AssertionError('Dashboard unfiltered endpoint failed')
print('[PASS] /api/dashboard (unfiltered) verified: 11,094 rows, 37.06m avg delivery time.')

# Dashboard endpoint (filtered)
dash_loc = get_dashboard_data(DashboardRequest(locations=['Sector 63A,Gurgaon']))
if dash_loc['totalFilteredRows'] != 260 or dash_loc['kpis']['avgDeliveryTime'] != 41.69:
    raise AssertionError('Dashboard filtered endpoint failed')
print(f'[PASS] /api/dashboard (filtered to Sector 63A,Gurgaon) verified: {dash_loc["totalFilteredRows"]} rows, {dash_loc["kpis"]["avgDeliveryTime"]}m avg delivery time.')

# Dashboard endpoint (empty combination)
dash_empty = get_dashboard_data(DashboardRequest(locations=['Babarpur, New Delhi, Delhi'], ratings=['4.9']))
if dash_empty['totalFilteredRows'] != 0 or dash_empty['kpis']['slowestLocation']['name'] != 'N/A':
    raise AssertionError('Dashboard empty filter endpoint failed')
print('[PASS] /api/dashboard (empty filter combination) verified: 0 rows, safe defaults returned.')

# Zero NaN in JSON serialization check
json_str = json.dumps(dash)
if 'NaN' in json_str or 'Infinity' in json_str:
    raise AssertionError('Found NaN or Infinity in JSON payload!')
print('[PASS] Zero NaN in JSON serialization verified.')

# Export endpoint (CSV)
exp_csv = export_dataset(ExportRequest(format='csv'))
csv_bytes = exp_csv.body
csv_lines = csv_bytes.decode('utf-8').strip().split('\n')
if len(csv_lines) != 11095:  # header + 11094 rows
    raise AssertionError(f'Expected 11,095 CSV lines, got {len(csv_lines)}')
print(f'[PASS] /api/export (CSV) verified: {len(csv_lines) - 1:,} rows exported with header: {csv_lines[0]}')

# Export endpoint (XLSX)
exp_xlsx = export_dataset(ExportRequest(locations=['Sector 63A,Gurgaon'], format='xlsx'))
xlsx_bytes = exp_xlsx.body
df_test = pd.read_excel(io.BytesIO(xlsx_bytes))
if len(df_test) != 260 or 'Cost Difference (₹)' not in df_test.columns:
    raise AssertionError('XLSX export failed')
print(f'[PASS] /api/export (XLSX) verified: {len(df_test)} rows exported with Cost Difference column.')

print('\n================================================================')
print('✅ ALL FASTAPI + PANDAS BACKEND REQUIREMENTS 100% VERIFIED!')
print('================================================================\n')

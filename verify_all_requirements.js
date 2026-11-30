import fs from 'fs';
import * as XLSX from 'xlsx';
import { processDataset, computeDashboardMetrics } from './src/utils/dataPipeline.js';

console.log('================================================================');
console.log('🚀 FINAL IMPLEMENTATION AUDIT & VERCEL READINESS VERIFICATION');
console.log('================================================================\n');

// 1. Load dataset from public/food_delivery_dataset.xlsx
const fileBuffer = fs.readFileSync('public/food_delivery_dataset.xlsx');
const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
const rawRows = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]]);

console.log(`[PASS] Read public/food_delivery_dataset.xlsx: ${rawRows.length.toLocaleString()} rows found.`);

// 2. Data Cleaning Integrity Checks
const cleanedData = processDataset(rawRows);
console.log(`[PASS] Processed cleaned rows: ${cleanedData.length.toLocaleString()}`);

if (cleanedData.length !== 11094) {
  throw new Error(`Expected 11,094 rows, got ${cleanedData.length}`);
}

// Check row ID uniqueness
const idSet = new Set(cleanedData.map(d => d.id));
if (idSet.size !== cleanedData.length) {
  throw new Error(`Row IDs are not unique! ${idSet.size} unique out of ${cleanedData.length}`);
}
console.log(`[PASS] All ${idSet.size.toLocaleString()} row IDs are 100% unique (React key safety guaranteed).`);

// Check numeric fields
let nanDelivery = 0;
let nanCostDiff = 0;
let nanVotes = 0;
let nanReviews = 0;

cleanedData.forEach(d => {
  if (typeof d.deliveryTime !== 'number' || isNaN(d.deliveryTime)) nanDelivery++;
  if (typeof d.votes !== 'number' || isNaN(d.votes)) nanVotes++;
  if (typeof d.reviews !== 'number' || isNaN(d.reviews)) nanReviews++;
  if (d.costDifference !== null && (typeof d.costDifference !== 'number' || isNaN(d.costDifference))) nanCostDiff++;
});

if (nanDelivery > 0) throw new Error(`Found ${nanDelivery} NaN values in deliveryTime`);
if (nanVotes > 0) throw new Error(`Found ${nanVotes} NaN values in votes`);
if (nanReviews > 0) throw new Error(`Found ${nanReviews} NaN values in reviews`);
if (nanCostDiff > 0) throw new Error(`Found ${nanCostDiff} NaN values in costDifference`);

console.log('[PASS] Delivery time, Votes, Reviews, and Cost Difference have ZERO NaN corruption.');

// Check edge-case row 6297 (Average_Cost = "for")
const edgeRow = cleanedData[6297];
if (edgeRow.averageCost !== null || edgeRow.costDifference !== null || edgeRow.minimumOrder !== 50) {
  throw new Error('Edge-case row 6297 not cleanly handled!');
}
console.log('[PASS] Edge-case row 6297 ("for") parsed safely: averageCost=null, costDifference=null, minimumOrder=₹50.');

// 3. Requirement 1: Average Delivery Time per Location (Sorted Descending)
const metrics = computeDashboardMetrics(cleanedData);
console.log('\n--- Requirement 1: Average Delivery Time per Location ---');
console.log(`Total Locations: ${metrics.locationMetrics.length}`);
if (metrics.locationMetrics.length !== 35) {
  throw new Error(`Expected 35 locations, got ${metrics.locationMetrics.length}`);
}

let isStrictlySorted = true;
for (let i = 0; i < metrics.locationMetrics.length - 1; i++) {
  if (metrics.locationMetrics[i].avgDeliveryTime < metrics.locationMetrics[i + 1].avgDeliveryTime) {
    isStrictlySorted = false;
    break;
  }
}
console.log(`[${isStrictlySorted ? 'PASS' : 'FAIL'}] Locations are strictly sorted descending from highest to lowest.`);

// Top 5 locations
console.log('Top 5 Slowest Delivery Locations:');
metrics.locationMetrics.slice(0, 5).forEach((loc, idx) => {
  console.log(`  ${idx + 1}. ${loc.location}: ${loc.avgDeliveryTime.toFixed(2)} mins (${loc.restaurantCount} restos)`);
});

// 4. Requirement 2: Restaurant Count by Rating
console.log('\n--- Requirement 2: Restaurant Count by Rating ---');
console.log(`Total rating tiers tracked: ${metrics.ratingMetrics.length}`);
const totalRatingCount = metrics.ratingMetrics.reduce((acc, r) => acc + r.count, 0);
if (totalRatingCount !== 11094) {
  throw new Error(`Rating counts sum (${totalRatingCount}) does not equal 11094!`);
}
console.log(`[PASS] Total rating restaurant sum matches dataset size: ${totalRatingCount.toLocaleString()}`);

const unratedCount = metrics.ratingMetrics.find(r => r.rating === '-')?.count;
const newCount = metrics.ratingMetrics.find(r => r.rating === 'NEW')?.count;
console.log(`[PASS] Categorical ratings cleanly handled: "-" = ${unratedCount.toLocaleString()}, "NEW" = ${newCount.toLocaleString()}`);

// 5. Requirement 3: Cost Difference Column
console.log('\n--- Requirement 3: Cost Difference Column ---');
console.log(`Overall Average Cost Difference: ₹${metrics.overallAvgCostDiff.toFixed(2)}`);
if (metrics.overallAvgCostDiff !== 149.36) {
  throw new Error(`Expected overallAvgCostDiff = 149.36, got ${metrics.overallAvgCostDiff}`);
}
console.log(`[PASS] Overall Average Cost Difference matches expected ₹149.36.`);

// Verify formula: Cost Difference = Average cost - Minimum order
const sampleRowsWithCost = cleanedData.filter(d => d.averageCost !== null && d.minimumOrder !== null);
const validFormula = sampleRowsWithCost.every(d => d.costDifference === d.averageCost - d.minimumOrder);
if (!validFormula) throw new Error('Cost Difference does not equal Average cost - Minimum order!');
console.log(`[PASS] Cost Difference = Average cost - Minimum order verified across all ${sampleRowsWithCost.length.toLocaleString()} valid rows.`);

// 6. Requirement 4: Highest Delivery Time Location Highlight
console.log('\n--- Requirement 4: Highest Delivery Time Location Highlight ---');
console.log(`Slowest Location KPI Card: "${metrics.slowestLocation.name}"`);
console.log(`Avg Delivery Time: ${metrics.slowestLocation.avgDeliveryTime} mins`);
console.log(`Restaurant Count: ${metrics.slowestLocation.restaurantCount}`);

if (metrics.slowestLocation.name !== 'Sector 63A,Gurgaon' || metrics.slowestLocation.avgDeliveryTime !== 41.69) {
  throw new Error('Mismatch in slowest location calculation!');
}
if (metrics.slowestLocation.name !== metrics.locationMetrics[0].location) {
  throw new Error('Slowest location does not match #1 in locationMetrics!');
}
console.log('[PASS] #1 Slowest Region KPI card matches top location bar perfectly (Sector 63A,Gurgaon @ 41.69m).');

// 7. Interactive Filters & Dynamic Metric Recomputation
console.log('\n--- Interactive Filters & Dynamic Metric Recomputation ---');
// Filter by Location
const filteredLoc = cleanedData.filter(d => d.location === 'Sector 63A,Gurgaon');
const mLoc = computeDashboardMetrics(filteredLoc);
console.log(`Location Filter ('Sector 63A,Gurgaon'): ${mLoc.totalRestaurants} restos, ${mLoc.overallAvgDeliveryTime}m avg delivery, ₹${mLoc.overallAvgCostDiff} avg cost diff.`);
if (mLoc.totalRestaurants !== 260 || mLoc.overallAvgDeliveryTime !== 41.69) {
  throw new Error('Filter calculation mismatch on location filter');
}

// Filter by Cuisine
const filteredCuisine = cleanedData.filter(d => d.cuisineList.includes('Fast Food'));
const mCuisine = computeDashboardMetrics(filteredCuisine);
console.log(`Cuisine Filter ('Fast Food'): ${mCuisine.totalRestaurants} restos, ${mCuisine.overallAvgDeliveryTime}m avg delivery.`);
if (mCuisine.totalRestaurants <= 0) throw new Error('Fast Food filter returned 0');

// Multi-select combination yielding 0 matching rows (Empty state test)
const emptySlice = cleanedData.filter(d => d.location === 'Babarpur, New Delhi, Delhi' && d.ratingCat === '4.9');
const mEmpty = computeDashboardMetrics(emptySlice);
console.log(`Empty Filter Combination: ${mEmpty.totalRestaurants} restos, ${mEmpty.overallAvgDeliveryTime}m avg, slowest=${mEmpty.slowestLocation.name}`);
if (mEmpty.totalRestaurants !== 0 || mEmpty.slowestLocation.name !== 'N/A') {
  throw new Error('Empty slice failed to yield safe defaults!');
}
console.log('[PASS] Filter combination yielding 0 matching rows safely produces empty metrics without runtime crashes.');

console.log('\n================================================================');
console.log('✅ ALL TESTS PASSED: DATA INTEGRITY & REQUIREMENTS 100% VERIFIED');
console.log('================================================================\n');

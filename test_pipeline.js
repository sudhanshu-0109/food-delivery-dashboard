import * as XLSX from 'xlsx';
import fs from 'fs';
import { processDataset, computeDashboardMetrics } from './src/utils/dataPipeline.js';

const buf = fs.readFileSync('public/food_delivery_dataset.xlsx');
const workbook = XLSX.read(buf, { type: 'buffer' });
const sheetName = workbook.SheetNames[0];
const rawData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

console.log('Raw rows loaded:', rawData.length);
const cleaned = processDataset(rawData);
console.log('Cleaned rows:', cleaned.length);

const metrics = computeDashboardMetrics(cleaned);
console.log('Total Restaurants:', metrics.totalRestaurants);
console.log('Overall Avg Delivery Time:', metrics.overallAvgDeliveryTime);
console.log('Overall Avg Cost Diff:', metrics.overallAvgCostDiff);
console.log('Slowest Location:', metrics.slowestLocation);
console.log('Top 3 Slowest Locations:');
metrics.locationMetrics.slice(0, 3).forEach((loc, idx) => {
  console.log(`  ${idx + 1}. ${loc.location}: ${loc.avgDeliveryTime} mins (${loc.restaurantCount} restos)`);
});
console.log('Scatter points:', metrics.scatterData.length);
console.log('First 5 rating metrics:', metrics.ratingMetrics.slice(0, 5));

/**
 * Data Cleaning & Preprocessing Pipeline for Food Delivery Dataset
 * 
 * Implements Step 1 requirements:
 * 1. Delivery time: Strip text like "minutes" and whitespace; convert to numeric (integer/float).
 * 2. Average cost & Minimum order: Remove currency symbols (₹), commas, and non-numeric text ("for"); convert to numeric.
 * 3. Rating: Clean categorical version for grouping and numeric version (non-numeric like NEW, -, Opening Soon -> null).
 * 4. Votes & Reviews: Replace "-" or blanks with 0 or null; convert to integers.
 * 5. Location: Trim leading/trailing whitespace and standardize casing.
 * 6. Feature Engineering: Cost Difference = Average cost - Minimum order for every row.
 */

export function cleanCurrency(val) {
  if (val === null || val === undefined) return null;
  const str = String(val).replace(/[₹,]/g, '').trim();
  const num = parseFloat(str);
  return isNaN(num) ? null : num;
}

export function cleanDeliveryTime(val) {
  if (val === null || val === undefined) return null;
  const str = String(val).replace(/minutes/gi, '').trim();
  const num = parseFloat(str);
  return isNaN(num) ? null : num;
}

export function cleanRating(val) {
  if (val === null || val === undefined) {
    return { categorical: '-', numeric: null };
  }
  const str = String(val).trim();
  const num = parseFloat(str);
  if (!isNaN(num) && isFinite(num)) {
    return { categorical: str, numeric: num };
  }
  return { categorical: str || '-', numeric: null };
}

export function cleanInteger(val) {
  if (val === null || val === undefined) return 0;
  const str = String(val).trim();
  if (str === '-' || str === '' || isNaN(Number(str))) return 0;
  const num = parseInt(str, 10);
  return isNaN(num) ? 0 : num;
}

export function cleanLocation(val) {
  if (!val) return 'Unknown';
  return String(val).trim();
}

export function cleanRow(raw, index) {
  // Support both possible header keys (Excel has 'Restaurant', prompt mentions 'Restaurants', etc.)
  const restaurant = raw['Restaurant'] || raw['Restaurants'] || `ID_${index + 1}`;
  const location = cleanLocation(raw['Location'] || raw['location']);
  const cuisines = (raw['Cuisines'] || raw['cuisines'] || '').trim();
  const avgCost = cleanCurrency(raw['Average_Cost'] !== undefined ? raw['Average_Cost'] : raw['Average cost']);
  const minOrder = cleanCurrency(raw['Minimum_Order'] !== undefined ? raw['Minimum_Order'] : raw['Minimum order']);
  
  const ratingData = cleanRating(raw['Rating'] !== undefined ? raw['Rating'] : raw['rating']);
  const votes = cleanInteger(raw['Votes'] !== undefined ? raw['Votes'] : raw['votes']);
  const reviews = cleanInteger(raw['Reviews'] !== undefined ? raw['Reviews'] : raw['reviews']);
  const deliveryTime = cleanDeliveryTime(raw['Delivery_Time'] !== undefined ? raw['Delivery_Time'] : (raw['Delivery time'] !== undefined ? raw['Delivery time'] : raw['delivery_time']));

  // Feature Engineering (Requirement 3): Cost Difference = Average cost - Minimum order
  const costDifference = (avgCost !== null && minOrder !== null) ? (avgCost - minOrder) : null;

  // Split cuisines for filtering
  const cuisineList = cuisines
    ? cuisines.split(',').map(c => c.trim()).filter(Boolean)
    : [];

  return {
    id: `${restaurant}_${index}`,
    restaurant,
    location,
    cuisines,
    cuisineList,
    averageCost: avgCost,
    minimumOrder: minOrder,
    costDifference,
    ratingCat: ratingData.categorical,
    ratingNum: ratingData.numeric,
    votes,
    reviews,
    deliveryTime,
    raw
  };
}

export function processDataset(rawRows) {
  const cleanedData = rawRows.map((row, idx) => cleanRow(row, idx));
  return cleanedData;
}

/**
 * Computes all Core Project Requirements and Extended EDA KPIs from a dataset slice
 */
export function computeDashboardMetrics(data) {
  const totalRestaurants = data.length;
  
  if (totalRestaurants === 0) {
    return {
      totalRestaurants: 0,
      overallAvgDeliveryTime: 0,
      overallAvgCostDiff: 0,
      slowestLocation: { name: 'N/A', avgDeliveryTime: 0, restaurantCount: 0 },
      locationMetrics: [],
      ratingMetrics: [],
      scatterData: []
    };
  }

  // 1. Overall Avg Delivery Time
  const validDelivery = data.filter(d => d.deliveryTime !== null);
  const sumDelivery = validDelivery.reduce((acc, d) => acc + d.deliveryTime, 0);
  const overallAvgDeliveryTime = validDelivery.length ? (sumDelivery / validDelivery.length) : 0;

  // 2. Overall Avg Cost Difference
  const validCostDiff = data.filter(d => d.costDifference !== null);
  const sumCostDiff = validCostDiff.reduce((acc, d) => acc + d.costDifference, 0);
  const overallAvgCostDiff = validCostDiff.length ? (sumCostDiff / validCostDiff.length) : 0;

  // 3. Location Metrics (Requirement 1 & 4)
  const locMap = {};
  data.forEach(d => {
    if (!locMap[d.location]) {
      locMap[d.location] = {
        location: d.location,
        deliverySum: 0,
        deliveryCount: 0,
        costDiffSum: 0,
        costDiffCount: 0,
        totalRestaurants: 0,
        restaurants: []
      };
    }
    const loc = locMap[d.location];
    loc.totalRestaurants += 1;
    if (d.deliveryTime !== null) {
      loc.deliverySum += d.deliveryTime;
      loc.deliveryCount += 1;
    }
    if (d.costDifference !== null) {
      loc.costDiffSum += d.costDifference;
      loc.costDiffCount += 1;
    }
    loc.restaurants.push(d);
  });

  const locationMetrics = Object.values(locMap).map(loc => {
    const avgDeliveryTime = loc.deliveryCount ? (loc.deliverySum / loc.deliveryCount) : 0;
    const avgCostDiff = loc.costDiffCount ? (loc.costDiffSum / loc.costDiffCount) : 0;
    return {
      location: loc.location,
      avgDeliveryTime: parseFloat(avgDeliveryTime.toFixed(2)),
      restaurantCount: loc.totalRestaurants,
      avgCostDiff: parseFloat(avgCostDiff.toFixed(2))
    };
  });

  // Sort locations by avg delivery time descending (Requirement 1)
  locationMetrics.sort((a, b) => b.avgDeliveryTime - a.avgDeliveryTime || a.location.localeCompare(b.location));

  // #1 Slowest Location (Requirement 4)
  const slowestLocation = locationMetrics.length > 0 ? locationMetrics[0] : { name: 'N/A', avgDeliveryTime: 0, restaurantCount: 0 };

  // 4. Restaurant Count by Rating (Requirement 2)
  const ratingMap = {};
  data.forEach(d => {
    const r = d.ratingCat || '-';
    ratingMap[r] = (ratingMap[r] || 0) + 1;
  });

  // Sort ratings in logical order: numeric ratings descending (4.9 -> 2.1), then categories ('NEW', '-', 'Opening Soon', 'Temporarily Closed')
  const ratingMetrics = Object.entries(ratingMap).map(([rating, count]) => {
    const isNum = !isNaN(parseFloat(rating)) && isFinite(rating);
    return {
      rating,
      count,
      isNumeric: isNum,
      numericVal: isNum ? parseFloat(rating) : -1
    };
  });

  const categoryPriority = { 'NEW': 1, '-': 2, 'Opening Soon': 3, 'Temporarily Closed': 4 };
  ratingMetrics.sort((a, b) => {
    if (a.isNumeric && b.isNumeric) {
      return b.numericVal - a.numericVal; // 4.9 down to 2.1
    }
    if (a.isNumeric && !b.isNumeric) return -1;
    if (!a.isNumeric && b.isNumeric) return 1;
    const pA = categoryPriority[a.rating] || 99;
    const pB = categoryPriority[b.rating] || 99;
    if (pA !== pB) return pA - pB;
    return a.rating.localeCompare(b.rating);
  });

  // 5. Scatter Plot (EDA): Average Cost vs. Delivery Time (sized by Votes)
  // For scatter plots, filter items that have both averageCost and deliveryTime
  const scatterData = data
    .filter(d => d.averageCost !== null && d.deliveryTime !== null)
    .map(d => ({
      x: d.deliveryTime,
      y: d.averageCost,
      votes: d.votes,
      restaurant: d.restaurant,
      location: d.location,
      rating: d.ratingCat,
      costDifference: d.costDifference,
      // radius calculation between 4px and 22px based on votes
      r: Math.min(22, Math.max(4, Math.sqrt(d.votes || 1) * 0.4 + 4))
    }));

  return {
    totalRestaurants,
    overallAvgDeliveryTime: parseFloat(overallAvgDeliveryTime.toFixed(2)),
    overallAvgCostDiff: parseFloat(overallAvgCostDiff.toFixed(2)),
    slowestLocation: {
      name: slowestLocation.location,
      avgDeliveryTime: slowestLocation.avgDeliveryTime,
      restaurantCount: slowestLocation.restaurantCount
    },
    locationMetrics,
    ratingMetrics,
    scatterData
  };
}

import math
import os
import re
from typing import Any, Dict, List, Optional, Tuple, Union
import numpy as np
import pandas as pd


def clean_currency(val: Any) -> Optional[float]:
    """Clean currency strings like '₹200', '200,00', or non-numeric like 'for'."""
    if val is None or pd.isna(val):
        return None
    s = str(val).replace("₹", "").replace(",", "").strip()
    try:
        num = float(s)
        return num if not math.isnan(num) else None
    except (ValueError, TypeError):
        return None


def clean_delivery_time(val: Any) -> Optional[float]:
    """Clean delivery time string like '30 minutes' to numeric float."""
    if val is None or pd.isna(val):
        return None
    s = re.sub(r"minutes", "", str(val), flags=re.IGNORECASE).strip()
    try:
        num = float(s)
        return num if not math.isnan(num) else None
    except (ValueError, TypeError):
        return None


def clean_rating(val: Any) -> Tuple[str, Optional[float]]:
    """Return (categorical_str, numeric_val). Handles 'NEW', '-', 'Opening Soon', etc."""
    if val is None or pd.isna(val):
        return ("-", None)
    s = str(val).strip()
    if s == "-" or s == "":
        return ("-", None)
    try:
        num = float(s)
        if not math.isnan(num):
            return (s, num)
        return ("-", None)
    except (ValueError, TypeError):
        return (s, None)


def clean_integer(val: Any) -> int:
    """Clean votes/reviews string like '-' or '' to integer 0."""
    if val is None or pd.isna(val):
        return 0
    s = str(val).strip()
    if s == "-" or s == "":
        return 0
    try:
        num = int(float(s))
        return num
    except (ValueError, TypeError):
        return 0


def clean_location(val: Any) -> str:
    """Trim and standardize location string."""
    if val is None or pd.isna(val):
        return "Unknown"
    return str(val).strip()


def load_and_clean_dataset(source: Union[str, bytes]) -> pd.DataFrame:
    """
    Load raw Excel file and run complete data cleaning and feature engineering.
    Returns cleaned pandas DataFrame with guaranteed unique composite row IDs.
    """
    df = pd.read_excel(source)

    # Standardize column names (strip whitespace)
    df.columns = [str(c).strip() for c in df.columns]

    # Handle Restaurant identifier column
    resto_col = next((c for c in ["Restaurant", "Restaurants", "restaurant"] if c in df.columns), None)
    if resto_col:
        raw_restos = df[resto_col].fillna("").astype(str).str.strip().tolist()
        restaurants = [r if r else f"ID_{i + 1}" for i, r in enumerate(raw_restos)]
    else:
        restaurants = [f"ID_{i + 1}" for i in range(len(df))]

    df["restaurant"] = restaurants
    df["id"] = [f"{r}_{i}" for i, r in enumerate(restaurants)]

    # Location
    loc_col = next((c for c in ["Location", "location"] if c in df.columns), None)
    df["location"] = df[loc_col].apply(clean_location) if loc_col else "Unknown"

    # Cuisines
    cuis_col = next((c for c in ["Cuisines", "cuisines"] if c in df.columns), None)
    df["cuisines"] = df[cuis_col].fillna("").astype(str).str.strip() if cuis_col else ""
    df["cuisineList"] = df["cuisines"].apply(
        lambda x: [c.strip() for c in x.split(",") if c.strip()] if x else []
    )

    # Average Cost & Minimum Order
    avg_col = next((c for c in ["Average_Cost", "Average cost", "average_cost"] if c in df.columns), None)
    min_col = next((c for c in ["Minimum_Order", "Minimum order", "minimum_order"] if c in df.columns), None)

    df["averageCost"] = df[avg_col].apply(clean_currency) if avg_col else None
    df["minimumOrder"] = df[min_col].apply(clean_currency) if min_col else None

    # Feature Engineering (Requirement 3): Cost Difference = Average cost - Minimum order (Vectorized)
    diff = df["averageCost"] - df["minimumOrder"]
    valid_mask = df["averageCost"].notna() & df["minimumOrder"].notna()
    df["costDifference"] = np.where(valid_mask, diff, None)

    # Ratings
    rate_col = next((c for c in ["Rating", "rating"] if c in df.columns), None)
    if rate_col:
        ratings_parsed = df[rate_col].apply(clean_rating).tolist()
        df["ratingCat"] = [r[0] for r in ratings_parsed]
        df["ratingNum"] = [r[1] for r in ratings_parsed]
    else:
        df["ratingCat"] = "-"
        df["ratingNum"] = None

    # Votes & Reviews
    votes_col = next((c for c in ["Votes", "votes"] if c in df.columns), None)
    reviews_col = next((c for c in ["Reviews", "reviews"] if c in df.columns), None)

    df["votes"] = df[votes_col].apply(clean_integer) if votes_col else 0
    df["reviews"] = df[reviews_col].apply(clean_integer) if reviews_col else 0

    # Delivery Time
    deliv_col = next((c for c in ["Delivery_Time", "Delivery time", "delivery_time"] if c in df.columns), None)
    df["deliveryTime"] = df[deliv_col].apply(clean_delivery_time) if deliv_col else None

    return df


def get_filter_options(df: pd.DataFrame) -> Dict[str, List[Dict[str, Any]]]:
    """Extract unique sorted lists with restaurant counts for locations, cuisines, and ratings."""
    # Locations
    loc_counts = df["location"].value_counts().reset_index()
    loc_counts.columns = ["name", "count"]
    locations = loc_counts.to_dict(orient="records")

    # Cuisines (exploded)
    all_cuisines: Dict[str, int] = {}
    for c_list in df["cuisineList"]:
        for c in c_list:
            all_cuisines[c] = all_cuisines.get(c, 0) + 1
    cuisines = sorted(
        [{"name": k, "count": v} for k, v in all_cuisines.items()],
        key=lambda x: x["count"],
        reverse=True
    )

    # Ratings
    rating_counts = df["ratingCat"].value_counts().reset_index()
    rating_counts.columns = ["name", "count"]
    ratings = rating_counts.to_dict(orient="records")

    return {
        "locations": locations,
        "cuisines": cuisines,
        "ratings": ratings
    }


def filter_dataset(
    df: pd.DataFrame,
    locations: Optional[List[str]] = None,
    cuisines: Optional[List[str]] = None,
    ratings: Optional[List[str]] = None,
    search: Optional[str] = None
) -> pd.DataFrame:
    """Filter DataFrame based on multi-select selections and search text."""
    filtered = df

    if locations and len(locations) > 0:
        filtered = filtered[filtered["location"].isin(locations)]

    if ratings and len(ratings) > 0:
        filtered = filtered[filtered["ratingCat"].isin(ratings)]

    if cuisines and len(cuisines) > 0:
        cuisine_set = set(cuisines)
        filtered = filtered[filtered["cuisineList"].apply(lambda clist: any(c in cuisine_set for c in clist))]

    if search and search.strip():
        term = search.strip().lower()
        mask = (
            filtered["restaurant"].astype(str).str.lower().str.contains(term, na=False) |
            filtered["location"].astype(str).str.lower().str.contains(term, na=False) |
            filtered["cuisines"].astype(str).str.lower().str.contains(term, na=False) |
            filtered["ratingCat"].astype(str).str.lower().str.contains(term, na=False)
        )
        filtered = filtered[mask]

    return filtered


def compute_dashboard_metrics(df: pd.DataFrame) -> Dict[str, Any]:
    """Compute KPIs, Requirement 1 (Location Delivery), Requirement 2 (Ratings), and Scatter plot."""
    total_restaurants = len(df)

    if total_restaurants == 0:
        return {
            "totalRestaurants": 0,
            "overallAvgDeliveryTime": 0.0,
            "overallAvgCostDiff": 0.0,
            "slowestLocation": {"name": "N/A", "avgDeliveryTime": 0.0, "restaurantCount": 0},
            "locationMetrics": [],
            "ratingMetrics": [],
            "scatterData": []
        }

    # 1. Overall Avg Delivery Time
    valid_deliv = df["deliveryTime"].dropna()
    overall_avg_deliv = round(float(valid_deliv.mean()), 2) if len(valid_deliv) > 0 else 0.0

    # 2. Overall Avg Cost Difference
    valid_cost_diff = pd.to_numeric(df["costDifference"], errors="coerce").dropna()
    overall_avg_cost_diff = round(float(valid_cost_diff.mean()), 2) if len(valid_cost_diff) > 0 else 0.0

    # 3. Location Metrics (Requirement 1 & 4)
    # Temporary numeric column for groupby mean
    temp_cost_diff = pd.to_numeric(df["costDifference"], errors="coerce")
    loc_grouped = df.assign(_cd=temp_cost_diff).groupby("location").agg(
        avgDeliveryTime=("deliveryTime", "mean"),
        restaurantCount=("id", "count"),
        avgCostDiff=("_cd", "mean")
    ).reset_index()

    loc_grouped["avgDeliveryTime"] = loc_grouped["avgDeliveryTime"].fillna(0.0).round(2)
    loc_grouped["avgCostDiff"] = loc_grouped["avgCostDiff"].fillna(0.0).round(2)
    loc_grouped = loc_grouped.sort_values(by=["avgDeliveryTime", "location"], ascending=[False, True])

    location_metrics = loc_grouped.to_dict(orient="records")

    slowest_location = (
        {
            "name": location_metrics[0]["location"],
            "avgDeliveryTime": float(location_metrics[0]["avgDeliveryTime"]),
            "restaurantCount": int(location_metrics[0]["restaurantCount"])
        }
        if len(location_metrics) > 0
        else {"name": "N/A", "avgDeliveryTime": 0.0, "restaurantCount": 0}
    )

    # 4. Rating Distribution (Requirement 2)
    rating_counts = df["ratingCat"].value_counts().to_dict()
    category_priority = {"NEW": 1, "-": 2, "Opening Soon": 3, "Temporarily Closed": 4}

    rating_metrics = []
    for r_cat, count in rating_counts.items():
        try:
            num = float(r_cat)
            is_num = not math.isnan(num)
        except (ValueError, TypeError):
            is_num = False
            num = -1.0

        rating_metrics.append({
            "rating": r_cat,
            "count": count,
            "isNumeric": is_num,
            "numericVal": float(num) if is_num else -1.0
        })

    def rating_sort_key(item: Dict[str, Any]):
        if item["isNumeric"]:
            return (0, -item["numericVal"])
        p = category_priority.get(item["rating"], 99)
        return (1, p, item["rating"])

    rating_metrics.sort(key=rating_sort_key)

    # 5. Scatter Plot (Extended EDA) - Fast array zipping
    scatter_mask = df["averageCost"].notna() & df["deliveryTime"].notna()
    scatter_df = df[scatter_mask]

    scatter_data = []
    delivs = scatter_df["deliveryTime"].tolist()
    costs = scatter_df["averageCost"].tolist()
    v_list = scatter_df["votes"].tolist()
    restos = scatter_df["restaurant"].tolist()
    locs = scatter_df["location"].tolist()
    ratings = scatter_df["ratingCat"].tolist()
    cost_diffs = scatter_df["costDifference"].tolist()

    for d, c, v, r_name, loc, rat, cd in zip(delivs, costs, v_list, restos, locs, ratings, cost_diffs):
        r_size = min(22.0, max(4.0, math.sqrt(v or 1) * 0.4 + 4))
        scatter_data.append({
            "x": float(d),
            "y": float(c),
            "votes": int(v),
            "restaurant": str(r_name),
            "location": str(loc),
            "rating": str(rat),
            "costDifference": float(cd) if (cd is not None and not pd.isna(cd)) else None,
            "r": round(r_size, 2)
        })

    return {
        "totalRestaurants": total_restaurants,
        "overallAvgDeliveryTime": overall_avg_deliv,
        "overallAvgCostDiff": overall_avg_cost_diff,
        "slowestLocation": slowest_location,
        "locationMetrics": location_metrics,
        "ratingMetrics": rating_metrics,
        "scatterData": scatter_data
    }


def paginate_and_sort(
    df: pd.DataFrame,
    sort_by: Optional[str] = "costDifference",
    sort_dir: Optional[str] = "desc",
    page: int = 1,
    page_size: int = 25
) -> Tuple[List[Dict[str, Any]], int, int]:
    """Sort and paginate table rows, safely converting NaNs to None."""
    total_count = len(df)
    page = max(1, page)
    page_size = max(1, min(100, page_size))
    total_pages = max(1, math.ceil(total_count / page_size))

    sorted_df = df
    if sort_by and sort_by in df.columns:
        ascending = (sort_dir.lower() == "asc") if sort_dir else False
        sorted_df = df.sort_values(by=sort_by, ascending=ascending, na_position="last")

    start_idx = (page - 1) * page_size
    end_idx = start_idx + page_size
    sliced = sorted_df.iloc[start_idx:end_idx]

    records = []
    # Fast row dict creation
    for row in sliced.to_dict(orient="records"):
        record = {
            "id": str(row["id"]),
            "restaurant": str(row["restaurant"]),
            "location": str(row["location"]),
            "cuisines": str(row["cuisines"]),
            "averageCost": float(row["averageCost"]) if (row["averageCost"] is not None and not pd.isna(row["averageCost"])) else None,
            "minimumOrder": float(row["minimumOrder"]) if (row["minimumOrder"] is not None and not pd.isna(row["minimumOrder"])) else None,
            "costDifference": float(row["costDifference"]) if (row["costDifference"] is not None and not pd.isna(row["costDifference"])) else None,
            "ratingCat": str(row["ratingCat"]),
            "ratingNum": float(row["ratingNum"]) if (row["ratingNum"] is not None and not pd.isna(row["ratingNum"])) else None,
            "votes": int(row["votes"]) if (row["votes"] is not None and not pd.isna(row["votes"])) else 0,
            "reviews": int(row["reviews"]) if (row["reviews"] is not None and not pd.isna(row["reviews"])) else 0,
            "deliveryTime": float(row["deliveryTime"]) if (row["deliveryTime"] is not None and not pd.isna(row["deliveryTime"])) else None,
        }
        records.append(record)

    return (records, total_count, total_pages)

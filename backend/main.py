import io
import os
from typing import Any, Dict, List, Optional
import pandas as pd
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response
from pydantic import BaseModel, Field

from backend.data_pipeline import (
    compute_dashboard_metrics,
    filter_dataset,
    get_filter_options,
    load_and_clean_dataset,
    paginate_and_sort,
)

app = FastAPI(
    title="DeliverIQ - Food Delivery Time Analysis API",
    description="FastAPI + Pandas analytical engine for regional delivery EDA, margin analysis, and filtering.",
    version="2.0.0"
)

# Enable CORS for React frontend (Vite dev server, Vercel, localhost)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory dataset store
DATASET_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public", "food_delivery_dataset.xlsx")

# Fallback path if run from within backend/
if not os.path.exists(DATASET_PATH):
    DATASET_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "food_delivery_dataset.xlsx")

current_df = None


def get_current_df():
    global current_df
    if current_df is None:
        if not os.path.exists(DATASET_PATH):
            raise RuntimeError(f"Default dataset not found at {DATASET_PATH}")
        current_df = load_and_clean_dataset(DATASET_PATH)
    return current_df


@app.on_event("startup")
def startup_event():
    """Load default dataset on server startup."""
    global current_df
    try:
        current_df = load_and_clean_dataset(DATASET_PATH)
        print(f"🚀 Initialized DeliverIQ dataset: {len(current_df):,} rows from {DATASET_PATH}")
    except Exception as e:
        print(f"⚠️ Warning: Failed to load initial dataset at {DATASET_PATH}: {e}")


@app.get("/")
@app.get("/health")
def health_check():
    """Service health and dataset status check."""
    df = get_current_df()
    return {
        "status": "healthy",
        "service": "DeliverIQ FastAPI Engine",
        "datasetLoaded": df is not None,
        "totalRows": len(df) if df is not None else 0
    }


@app.get("/api/filters")
def get_filters():
    """
    Returns unique sorted lists of locations, cuisines, and ratings with counts.
    """
    df = get_current_df()
    options = get_filter_options(df)
    return {
        "success": True,
        "totalDatasetRows": len(df),
        "locations": options["locations"],
        "cuisines": options["cuisines"],
        "ratings": options["ratings"]
    }


class DashboardRequest(BaseModel):
    locations: Optional[List[str]] = Field(default_factory=list)
    cuisines: Optional[List[str]] = Field(default_factory=list)
    ratings: Optional[List[str]] = Field(default_factory=list)
    search: Optional[str] = ""
    sortBy: Optional[str] = "costDifference"
    sortDir: Optional[str] = "desc"
    page: Optional[int] = 1
    pageSize: Optional[int] = 25


@app.post("/api/dashboard")
def get_dashboard_data(req: DashboardRequest):
    """
    Computes all analytical KPIs, Location Delivery (Req 1 & 4), Rating Counts (Req 2),
    Scatter EDA, and Paginated Table Rows (Req 3) dynamically based on active filters.
    """
    df = get_current_df()

    # Apply interactive filters (locations, cuisines, ratings, and optional table search)
    filtered_for_metrics = filter_dataset(
        df,
        locations=req.locations,
        cuisines=req.cuisines,
        ratings=req.ratings,
        search=None  # Metrics apply to filtered data across filters
    )

    # Compute high-level dashboard metrics
    metrics = compute_dashboard_metrics(filtered_for_metrics)

    # Table data search & pagination
    filtered_for_table = filter_dataset(
        filtered_for_metrics,
        locations=None,
        cuisines=None,
        ratings=None,
        search=req.search
    )

    table_rows, total_table_count, total_pages = paginate_and_sort(
        filtered_for_table,
        sort_by=req.sortBy or "costDifference",
        sort_dir=req.sortDir or "desc",
        page=req.page or 1,
        page_size=req.pageSize or 25
    )

    all_table_records = paginate_and_sort(filtered_for_metrics, page=1, page_size=100000)[0]

    return {
        "success": True,
        "totalDatasetRows": len(df),
        "totalFilteredRows": len(filtered_for_metrics),
        # Prompt requested structured fields
        "kpis": {
            "totalRestaurants": metrics["totalRestaurants"],
            "avgDeliveryTime": metrics["overallAvgDeliveryTime"],
            "avgCostDifference": metrics["overallAvgCostDiff"],
            "slowestLocation": metrics["slowestLocation"]
        },
        "locationDelivery": metrics["locationMetrics"],
        "ratingDistribution": metrics["ratingMetrics"],
        "scatterData": metrics["scatterData"],
        "tableData": {
            "rows": table_rows,
            "allRows": all_table_records,
            "totalCount": total_table_count,
            "page": req.page or 1,
            "pageSize": req.pageSize or 25,
            "totalPages": total_pages
        },
        # Direct component-compatible payload mapping
        "allRows": all_table_records,
        "metrics": metrics
    }


class ExportRequest(BaseModel):
    locations: Optional[List[str]] = Field(default_factory=list)
    cuisines: Optional[List[str]] = Field(default_factory=list)
    ratings: Optional[List[str]] = Field(default_factory=list)
    search: Optional[str] = ""
    format: str = "csv"  # "csv" or "xlsx"


@app.post("/api/export")
def export_dataset(req: ExportRequest):
    """
    Exports filtered dataset with engineered Cost Difference column as CSV or Excel (.xlsx).
    """
    df = get_current_df()

    filtered = filter_dataset(
        df,
        locations=req.locations,
        cuisines=req.cuisines,
        ratings=req.ratings,
        search=req.search
    )

    # Build clean export DataFrame with business titles
    export_cols = [
        "restaurant", "location", "cuisines", "averageCost", "minimumOrder",
        "costDifference", "ratingCat", "deliveryTime", "votes", "reviews"
    ]
    available_cols = [c for c in export_cols if c in filtered.columns]

    export_df = filtered[available_cols].copy()
    rename_map = {
        "restaurant": "Restaurant ID",
        "location": "Location",
        "cuisines": "Cuisines",
        "averageCost": "Average Cost (₹)",
        "minimumOrder": "Minimum Order (₹)",
        "costDifference": "Cost Difference (₹)",
        "ratingCat": "Rating",
        "deliveryTime": "Delivery Time (mins)",
        "votes": "Votes",
        "reviews": "Reviews"
    }
    export_df = export_df.rename(columns=rename_map)

    count = len(export_df)
    fmt = req.format.lower().strip()

    if fmt == "xlsx":
        output = io.BytesIO()
        with pd.ExcelWriter(output, engine="openpyxl") as writer:
            export_df.to_excel(writer, sheet_name="Cleaned Food Delivery Data", index=False)
        filename = f"food_delivery_cleaned_data_{count}_rows.xlsx"
        return Response(
            content=output.getvalue(),
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={"Content-Disposition": f'attachment; filename="{filename}"'}
        )
    else:
        # Default CSV
        output = io.StringIO()
        export_df.to_csv(output, index=False)
        csv_bytes = output.getvalue().encode("utf-8")
        filename = f"food_delivery_cleaned_data_{count}_rows.csv"
        return Response(
            content=csv_bytes,
            media_type="text/csv; charset=utf-8",
            headers={"Content-Disposition": f'attachment; filename="{filename}"'}
        )


@app.post("/api/upload")
async def upload_dataset(file: UploadFile = File(...)):
    """
    Accepts an alternative .xlsx food delivery dataset, parses and cleans it via Pandas,
    and updates the active in-memory DataFrame.
    """
    global current_df

    if not file.filename.endswith((".xlsx", ".xls")):
        raise HTTPException(
            status_code=400,
            detail="Invalid file format. Only Excel files (.xlsx, .xls) are supported."
        )

    try:
        contents = await file.read()
        bytes_io = io.BytesIO(contents)
        new_df = load_and_clean_dataset(bytes_io)

        if len(new_df) == 0:
            raise HTTPException(status_code=400, detail="Uploaded Excel file is empty.")

        current_df = new_df
        print(f"✅ Successfully swapped active dataset to uploaded file ({len(current_df):,} rows)")

        return {
            "success": True,
            "filename": file.filename,
            "totalRows": len(current_df),
            "message": f"Successfully parsed and loaded {len(current_df):,} restaurant records."
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to process uploaded file: {str(e)}")

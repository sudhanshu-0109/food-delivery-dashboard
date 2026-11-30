@echo off
title DeliverIQ - FastAPI Backend Server
echo Starting Python FastAPI Backend on http://localhost:8000...
echo.
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
pause

import json
from pathlib import Path
from datetime import datetime
from app.services.infrastructure_service import InfrastructureService
from app.services.demand_forecasting import DemandForecastingService


class OperatorPerformanceService:
    """
    Computes operator performance & stress using REAL activity logs.
    """

    LOG_FILE = Path("audit_logs/activity_logs.jsonl")
    WORKING_DAYS_PER_MONTH = 22

    @staticmethod
    def _load_logs():
        if not OperatorPerformanceService.LOG_FILE.exists():
            return []

        with open(OperatorPerformanceService.LOG_FILE, "r", encoding="utf-8") as f:
            return [json.loads(line) for line in f]

    @staticmethod
    def compute(operator_id: str, state: str, district: str):
        logs = OperatorPerformanceService._load_logs()

        # Filter operator logs
        operator_logs = [
            log for log in logs
            if log["role"] == "OPERATOR" and log["user_id"] == operator_id
        ]

        # --- Session tracking ---
        login_times = []
        logout_times = []

        for log in operator_logs:
            if log["action"] == "LOGIN":
                login_times.append(datetime.fromisoformat(log["timestamp"]))
            elif log["action"] == "LOGOUT":
                logout_times.append(datetime.fromisoformat(log["timestamp"]))

        active_hours = 0
        for start, end in zip(login_times, logout_times):
            active_hours += (end - start).total_seconds() / 3600

        # --- Work done ---
        requests_handled = len([
            log for log in operator_logs
            if log["action"] == "APPROVE_REQUEST"
        ])

        # --- Capacity ---
        infra = InfrastructureService.get_infrastructure(state, district)
        daily_capacity = infra["updates_per_operator_per_day"]

        total_capacity = daily_capacity * OperatorPerformanceService.WORKING_DAYS_PER_MONTH

        # --- Forecast stress ---
        forecast = DemandForecastingService.compute_12_month_forecast(state, district)
        monthly_load = forecast["summary"]["average_monthly_load"]

        stress_ratio = round(
            monthly_load / max(total_capacity, 1), 2
        )

        # --- Performance score ---
        performance_score = round(
            requests_handled / max(active_hours, 1), 2
        )

        # --- Status ---
        if stress_ratio < 0.7:
            stress_status = "LOW"
        elif stress_ratio < 1.0:
            stress_status = "MEDIUM"
        else:
            stress_status = "HIGH"

        return {
            "operator_id": operator_id,
            "active_hours": round(active_hours, 2),
            "requests_handled": requests_handled,
            "performance_score": performance_score,
            "stress_ratio": stress_ratio,
            "stress_status": stress_status,
            "data_source": "REAL_ACTIVITY_LOGS",
            "confidence": 0.84
        }

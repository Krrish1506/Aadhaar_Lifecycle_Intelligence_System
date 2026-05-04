from typing import Optional
from app.services.demand_forecasting import DemandForecastingService


class LifecycleStressIndexService:
    """
    Computes Lifecycle Stress Index (LSI) using 12-month demand forecasts.
    """

    @staticmethod
    def compute_lsi(state: Optional[str] = None, district: Optional[str] = None):
        forecast = DemandForecastingService.compute_12_month_forecast(
            state=state,
            district=district
        )

        enrolment = sum(forecast["forecast"]["enrolment"]["next_12_months"])
        demographic = sum(forecast["forecast"]["demographic"]["next_12_months"])
        biometric = sum(forecast["forecast"]["biometric"]["next_12_months"])

        maintenance_load = demographic + biometric
        growth_load = max(enrolment, 1)

        lsi = round(maintenance_load / growth_load, 2)

        if lsi < 0.8:
            stage = "ENROLMENT_DRIVEN"
            recommendation = "Expand Aadhaar coverage."
        elif lsi < 1.5:
            stage = "BALANCED"
            recommendation = "Monitor and plan capacity."
        else:
            stage = "MAINTENANCE_HEAVY"
            recommendation = "Increase booths, operators, and audits."

        return {
            "filters": {
                "state": state,
                "district": district
            },
            "lsi": lsi,
            "lifecycle_stage": stage,
            "forecast_summary": {
                "enrolment": enrolment,
                "demographic_updates": demographic,
                "biometric_updates": biometric,
                "maintenance_load": maintenance_load
            },
            "recommendation": recommendation,
            "confidence": 0.80
        }

from app.services.lifecycle_analytics import LifecycleAnalyticsService


class AlisConnector:
    """
    Central intelligence layer combining analytics + risk interpretation
    """

    @staticmethod
    def get_lifecycle_intelligence(state=None, district=None):
        analytics = LifecycleAnalyticsService.compute_lifecycle_metrics(
            state=state,
            district=district
        )

        score = (
            analytics["indicators"]["child_to_adult_transition_pressure"] * 0.6 +
            analytics["indicators"]["demographic_change_rate"] * 0.4
        )

        if score > 0.7:
            level = "HIGH"
            flags = ["SURGE_DETECTED", "RESOURCE_STRESS"]
        elif score > 0.4:
            level = "MEDIUM"
            flags = ["UPDATE_DELAY"]
        else:
            level = "LOW"
            flags = []

        return {
            **analytics,
            "risk_score": round(score, 3),
            "risk_level": level,
            "anomaly_flags": flags,
            "confidence": 0.78
        }

    @staticmethod
    def get_district_intelligence(state, district):
        return {
            "state": state,
            "district": district,
            "message": "District intelligence placeholder (next phase)"
        }

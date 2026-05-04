import pandas as pd
from pathlib import Path


class LifecycleAnalyticsService:
    """
    FINAL lifecycle analytics using PROCESSED Aadhaar datasets
    """

    BASE_PATH = Path(__file__).resolve().parents[3] / "data" / "processed"

    @staticmethod
    def _safe_read(path: Path):
        if not path.exists():
            return pd.DataFrame()
        df = pd.read_csv(path)
        return df if not df.empty else pd.DataFrame()

    @classmethod
    def load_processed_data(cls):
        enrol = cls._safe_read(cls.BASE_PATH / "enrolment_master_CLEAN.csv")
        demo = cls._safe_read(cls.BASE_PATH / "demographic_master_CLEAN.csv")
        bio = cls._safe_read(cls.BASE_PATH / "biometric_master_CLEAN.csv")

        for df in [enrol, demo, bio]:
            if not df.empty:
                df["state"] = df["state"].astype(str).str.lower().str.strip()
                df["district"] = df["district"].astype(str).str.lower().str.strip()

        return enrol, demo, bio

    @classmethod
    def compute_lifecycle_metrics(cls, state=None, district=None):
        enrol, demo, bio = cls.load_processed_data()

        def filter_df(df):
            if df.empty:
                return df
            if state:
                df = df[df["state"] == state.lower()]
            if district:
                df = df[df["district"] == district.lower()]
            return df

        enrol = filter_df(enrol)
        demo = filter_df(demo)
        bio = filter_df(bio)

        return {
            "filters": {"state": state, "district": district},
            "counts": {
                "enrolment_records": len(enrol),
                "demographic_updates": len(demo),
                "biometric_updates": len(bio),
            },
            "indicators": {
                "child_to_adult_transition_pressure": round(len(bio) / max(len(enrol), 1), 3),
                "demographic_change_rate": round(len(demo) / max(len(enrol), 1), 3),
            }
        }

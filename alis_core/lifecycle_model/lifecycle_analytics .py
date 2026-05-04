import pandas as pd
from pathlib import Path


DATA_ROOT = Path("data/raw")


class AadhaarLifecycleAnalytics:
    def __init__(self):
        self.enrol_df = None
        self.demo_df = None
        self.bio_df = None

    def load_data(self):
        # Load enrolment
        enrol_files = list((DATA_ROOT / "enrollment").glob("*.csv"))
        self.enrol_df = pd.concat(
            [pd.read_csv(f) for f in enrol_files],
            ignore_index=True
        )

        # Load demographic updates
        demo_files = list((DATA_ROOT / "demographic").glob("*.csv"))
        self.demo_df = pd.concat(
            [pd.read_csv(f) for f in demo_files],
            ignore_index=True
        )

        # Load biometric updates
        bio_files = list((DATA_ROOT / "biometric").glob("*.csv"))
        self.bio_df = pd.concat(
            [pd.read_csv(f) for f in bio_files],
            ignore_index=True
        )

        # Normalize dates
        for df in [self.enrol_df, self.demo_df, self.bio_df]:
            df["date"] = pd.to_datetime(df["date"])

    def district_lifecycle_summary(self, state: str, district: str):
        enrol = self.enrol_df
        demo = self.demo_df
        bio = self.bio_df

        # Filter district
        enrol_d = enrol[(enrol["state"] == state) & (enrol["district"] == district)]
        demo_d = demo[(demo["state"] == state) & (demo["district"] == district)]
        bio_d = bio[(bio["state"] == state) & (bio["district"] == district)]

        summary = {
            "new_enrolments": int(
                enrol_d[["age_0_5", "age_5_17", "age_18_greater"]].sum().sum()
            ),
            "demographic_updates": int(
                demo_d[["demo_age_5_17", "demo_age_17_"]].sum().sum()
            ),
            "biometric_updates": int(
                bio_d[["bio_age_5_17", "bio_age_17_"]].sum().sum()
            )
        }

        # Lifecycle ratios
        summary["update_to_enrol_ratio"] = round(
            (summary["demographic_updates"] + summary["biometric_updates"])
            / max(summary["new_enrolments"], 1),
            2
        )

        return summary

    def lifecycle_interpretation(self, summary: dict):
        ratio = summary["update_to_enrol_ratio"]

        if ratio > 2.5:
            return {
                "system_stage": "MATURE",
                "insight": "Update-heavy region; maintenance dominates new enrolments",
                "recommendation": "Allocate more update-capable booths"
            }
        elif ratio > 1.2:
            return {
                "system_stage": "TRANSITIONING",
                "insight": "Balanced enrolment and update load",
                "recommendation": "Maintain current capacity"
            }
        else:
            return {
                "system_stage": "GROWING",
                "insight": "High new enrolments; identity expansion phase",
                "recommendation": "Increase enrolment capacity"
            }

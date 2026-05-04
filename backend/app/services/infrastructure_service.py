import json
import pandas as pd
from pathlib import Path
from typing import Optional, Dict

DATA_PATH = Path(__file__).resolve().parents[3] / "data" / "infrastructure"
UPLOADED_PATH = DATA_PATH / "uploaded"
MANUAL_FILE = DATA_PATH / "manual.json"

# Defaults (fallback only)
DEFAULTS = {
    "current_booths": 10,
    "current_operators": 20,
    "updates_per_booth_per_year": 25000,
    "updates_per_operator_per_day": 35
}


class InfrastructureService:
    """
    Resolves current infrastructure capacity using:
    1️⃣ Uploaded dataset
    2️⃣ Manual admin entry
    3️⃣ System defaults
    """

    @staticmethod
    def _normalize(value: Optional[str]) -> Optional[str]:
        return value.lower().strip() if value else None

    @staticmethod
    def _load_uploaded(state: str, district: str) -> Optional[Dict]:
        if not UPLOADED_PATH.exists():
            return None

        for file in UPLOADED_PATH.glob("*"):
            if file.suffix.lower() not in [".csv", ".xlsx"]:
                continue

            df = pd.read_csv(file) if file.suffix == ".csv" else pd.read_excel(file)

            df["state"] = df["state"].astype(str).str.lower().str.strip()
            df["district"] = df["district"].astype(str).str.lower().str.strip()

            match = df[
                (df["state"] == state) &
                (df["district"] == district)
            ]

            if not match.empty:
                return match.iloc[0].to_dict()

        return None

    @staticmethod
    def _load_manual(state: str, district: str) -> Optional[Dict]:
        if not MANUAL_FILE.exists():
            return None

        with open(MANUAL_FILE, "r") as f:
            data = json.load(f)

        key = f"{state}:{district}"
        return data.get(key)

    @staticmethod
    def get_infrastructure(
        state: Optional[str],
        district: Optional[str]
    ) -> Dict:
        state = InfrastructureService._normalize(state)
        district = InfrastructureService._normalize(district)

        record = (
            InfrastructureService._load_uploaded(state, district)
            or InfrastructureService._load_manual(state, district)
            or {}
        )

        resolved = {
            "current_booths": int(record.get("current_booths", DEFAULTS["current_booths"])),
            "current_operators": int(
                record.get(
                    "current_operators",
                    record.get("current_booths", DEFAULTS["current_booths"]) * 2
                )
            ),
            "updates_per_booth_per_year": int(
                record.get("updates_per_booth_per_year", DEFAULTS["updates_per_booth_per_year"])
            ),
            "updates_per_operator_per_day": int(
                record.get("updates_per_operator_per_day", DEFAULTS["updates_per_operator_per_day"])
            ),
            "data_source": (
                "uploaded_dataset" if InfrastructureService._load_uploaded(state, district)
                else "manual_entry" if InfrastructureService._load_manual(state, district)
                else "system_default"
            )
        }

        return resolved

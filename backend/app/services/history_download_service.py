import json
import csv
from pathlib import Path
from typing import List, Dict
from fastapi.responses import FileResponse
from tempfile import NamedTemporaryFile


class HistoryDownloadService:
    """
    Handles history download for Citizen, Operator, and Admin.
    """

    LOG_FILE = Path("audit_logs/activity_logs.jsonl")

    @staticmethod
    def _load_logs() -> List[Dict]:
        if not HistoryDownloadService.LOG_FILE.exists():
            return []

        with open(HistoryDownloadService.LOG_FILE, "r", encoding="utf-8") as f:
            return [json.loads(line) for line in f]

    @staticmethod
    def _filter_logs(role: str, user_id: str | None = None) -> List[Dict]:
        logs = HistoryDownloadService._load_logs()

        if role == "ADMIN":
            return logs

        return [
            log for log in logs
            if log["role"] == role and log["user_id"] == user_id
        ]

    @staticmethod
    def _write_csv(logs: List[Dict]) -> str:
        if not logs:
            headers = ["timestamp", "role", "user_id", "action", "entity", "entity_id", "details"]
        else:
            headers = logs[0].keys()

        tmp = NamedTemporaryFile(delete=False, suffix=".csv")
        with open(tmp.name, "w", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=headers)
            writer.writeheader()
            for row in logs:
                writer.writerow(row)

        return tmp.name

    @staticmethod
    def _write_json(logs: List[Dict]) -> str:
        tmp = NamedTemporaryFile(delete=False, suffix=".json")
        with open(tmp.name, "w", encoding="utf-8") as f:
            json.dump(logs, f, indent=2)

        return tmp.name

    @staticmethod
    def download(role: str, user_id: str | None, format: str):
        logs = HistoryDownloadService._filter_logs(role, user_id)

        if format == "csv":
            file_path = HistoryDownloadService._write_csv(logs)
            filename = f"{role.lower()}_history.csv"
        else:
            file_path = HistoryDownloadService._write_json(logs)
            filename = f"{role.lower()}_history.json"

        return FileResponse(
            path=file_path,
            filename=filename,
            media_type="application/octet-stream"
        )

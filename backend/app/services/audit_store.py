import json
from pathlib import Path


class AuditStore:
    """
    Lightweight persistent audit storage (JSONL).
    """

    BASE_PATH = Path("audit_logs")
    FILE_PATH = BASE_PATH / "activity_logs.jsonl"

    @staticmethod
    def write(record: dict):
        AuditStore.BASE_PATH.mkdir(exist_ok=True)

        with open(AuditStore.FILE_PATH, "a", encoding="utf-8") as f:
            f.write(json.dumps(record) + "\n")

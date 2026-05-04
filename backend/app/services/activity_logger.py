from datetime import datetime
from app.services.audit_store import AuditStore


class ActivityLoggerService:
    """
    Central activity + audit logger for all roles.
    """

    @staticmethod
    def log(
        role: str,
        user_id: str,
        action: str,
        entity: str,
        entity_id: str = None,
        details: dict | None = None
    ):
        record = {
            "timestamp": datetime.utcnow().isoformat(),
            "role": role,
            "user_id": user_id,
            "action": action,
            "entity": entity,
            "entity_id": entity_id,
            "details": details or {}
        }

        AuditStore.write(record)

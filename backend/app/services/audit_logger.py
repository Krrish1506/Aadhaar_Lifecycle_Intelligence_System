from datetime import datetime


class AuditLogger:

    @staticmethod
    def log(request_id: str, status: str, actor: str):
        print({
            "request_id": request_id,
            "status": status,
            "actor": actor,
            "timestamp": datetime.utcnow().isoformat()
        })

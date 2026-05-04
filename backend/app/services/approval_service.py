import json
import os
from datetime import datetime
from typing import List, Dict, Optional
from pathlib import Path

class ApprovalService:
    BASE_DIR = Path(__file__).resolve().parents[2]
    DB_PATH = BASE_DIR / "database" / "approvals.json"

    @classmethod
    def _load_db(cls) -> List[Dict]:
        if not os.path.exists(cls.DB_PATH):
            os.makedirs(os.path.dirname(cls.DB_PATH), exist_ok=True)
            with open(cls.DB_PATH, 'w') as f:
                json.dump([], f)
            return []
        
        try:
            with open(cls.DB_PATH, 'r') as f:
                return json.load(f)
        except (json.JSONDecodeError, IOError):
            return []

    @classmethod
    def _save_db(cls, data: List[Dict]):
        with open(cls.DB_PATH, 'w') as f:
            json.dump(data, f, indent=4)

    @classmethod
    def create_request(cls, citizen_id: str, request_id: str, requirements: str) -> Dict:
        db = cls._load_db()
        
        new_request = {
            "request_id": request_id,
            "citizen_id": citizen_id,
            "requirements": requirements,
            "operator_id": None,
            "changes": None,
            "notes": None,
            "admin_id": None,
            "admin_notes": None,
            "status": "PENDING",
            "timestamp": datetime.now().isoformat(),
            "updated_at": datetime.now().isoformat()
        }
        
        db.append(new_request)
        cls._save_db(db)
        return new_request

    @classmethod
    def get_citizen_approvals(cls, citizen_id: str) -> Dict:
        db = cls._load_db()
        pending = [r for r in db if r["citizen_id"] == citizen_id and r["status"] in ["PENDING", "SUBMITTED_BY_OPERATOR"]]
        approved = [r for r in db if r["citizen_id"] == citizen_id and r["status"] == "APPROVED"]
        rejected = [r for r in db if r["citizen_id"] == citizen_id and r["status"] == "REJECTED"]
        
        return {
            "pending": pending,
            "approved": approved,
            "rejected": rejected
        }

    @classmethod
    def get_operator_pending(cls) -> List[Dict]:
        db = cls._load_db()
        return [r for r in db if r["status"] == "PENDING"]

    @classmethod
    def submit_operator_changes(cls, operator_id: str, request_id: str, citizen_id: str, changes: str, notes: str = "") -> Optional[Dict]:
        db = cls._load_db()
        for req in db:
            if req["request_id"] == request_id and req["citizen_id"] == citizen_id:
                req["operator_id"] = operator_id
                req["changes"] = changes
                req["notes"] = notes
                req["status"] = "SUBMITTED_BY_OPERATOR"
                req["updated_at"] = datetime.now().isoformat()
                cls._save_db(db)
                return req
        return None

    @classmethod
    def get_admin_pending(cls) -> List[Dict]:
        db = cls._load_db()
        return [r for r in db if r["status"] == "SUBMITTED_BY_OPERATOR"]

    @classmethod
    def get_admin_approved(cls) -> List[Dict]:
        db = cls._load_db()
        return [r for r in db if r["status"] == "APPROVED"]

    @classmethod
    def process_admin_approval(cls, admin_id: str, request_id: str, citizen_id: str, action: str, notes: str = "") -> Optional[Dict]:
        db = cls._load_db()
        status = "APPROVED" if action == "approve" else "REJECTED"
        
        for req in db:
            if req["request_id"] == request_id and req["citizen_id"] == citizen_id:
                req["admin_id"] = admin_id
                req["admin_notes"] = notes
                req["status"] = status
                req["updated_at"] = datetime.now().isoformat()
                cls._save_db(db)
                return req
        return None

    @classmethod
    def get_audit_trail(cls, citizen_id: str) -> Dict:
        db = cls._load_db()
        history = [r for r in db if r["citizen_id"] == citizen_id]
        
        summary = {
            "total_requests": len(history),
            "approved": len([r for r in history if r["status"] == "APPROVED"]),
            "pending": len([r for r in history if r["status"] in ["PENDING", "SUBMITTED_BY_OPERATOR"]]),
            "rejected": len([r for r in history if r["status"] == "REJECTED"])
        }
        
        return {
            "citizen_id": citizen_id,
            "audit_trail": history,
            "summary": summary
        }

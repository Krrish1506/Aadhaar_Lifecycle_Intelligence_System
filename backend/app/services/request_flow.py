import uuid
from datetime import datetime
from app.models.request import AadhaarUpdateRequest, RequestStatus


class RequestFlowService:

    @staticmethod
    def initiate_request(citizen_id: str, request_type: str):
        now = datetime.utcnow()
        return AadhaarUpdateRequest(
            request_id=str(uuid.uuid4()),
            citizen_id=citizen_id,
            request_type=request_type,
            status=RequestStatus.INITIATED,
            created_at=now,
            updated_at=now
        )

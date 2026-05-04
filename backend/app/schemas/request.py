from pydantic import BaseModel
from datetime import datetime
from typing import Optional
from app.models.request import RequestStatus


class RequestCreate(BaseModel):
    citizen_id: str
    request_type: str


class RequestResponse(BaseModel):
    request_id: str
    citizen_id: str
    request_type: str
    status: RequestStatus
    created_at: datetime
    updated_at: datetime
    operator_id: Optional[str] = None
    admin_id: Optional[str] = None

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from app.services.auth_service import auth_service
from typing import Optional

router = APIRouter()

class LoginRequest(BaseModel):
    userId: str
    password: str
    role: Optional[str] = None  # Optional, can be used for double verification

class LoginResponse(BaseModel):
    success: bool
    token: str
    user: dict

@router.post("/login", response_model=LoginResponse)
async def login(credentials: LoginRequest):
    """
    Authenticate a user and return a token (simple mock token for now).
    """
    user = auth_service.authenticate_user(credentials.userId, credentials.password)
    
    if not user:
        raise HTTPException(status_code=401, detail="Invalid User ID or Password")
    
    # Verify role if provided (optional security check)
    if credentials.role and user.get("role").lower() != credentials.role.lower():
        raise HTTPException(status_code=403, detail=f"User is not authorized for {credentials.role} role")

    # In a real app, generate a JWT here. For this hackathon demo, we'll return a mock token.
    # The userId is embedded to help with frontend "mock" validation if needed.
    mock_token = f"mock-token-{user['userId']}-xy789"
    
    return {
        "success": True,
        "token": mock_token,
        "user": user
    }

import json
import os
from typing import Optional

# Path to the users database
DB_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "database", "users.json")

class AuthService:
    def __init__(self):
        self.users = self._load_users()

    def _load_users(self):
        """Load users from the JSON database"""
        if not os.path.exists(DB_PATH):
            return []
        
        try:
            with open(DB_PATH, "r") as f:
                return json.load(f)
        except Exception as e:
            print(f"Error loading users: {e}")
            return []

    def authenticate_user(self, user_id: str, password: str) -> Optional[dict]:
        """
        Authenticate a user by userId/username and password.
        Returns the user dict if successful, None otherwise.
        """
        # Reload users to ensure we have fresh data
        self.users = self._load_users()
        
        for user in self.users:
            # Check against both userId and username for flexibility
            if (user.get("userId") == user_id or user.get("username") == user_id):
                if user.get("password") == password:
                    # Return user data without the password
                    user_data = user.copy()
                    user_data.pop("password", None)
                    return user_data
        
        return None

auth_service = AuthService()

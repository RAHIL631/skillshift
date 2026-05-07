"""
End-to-end tests for the reskilling-os Auth Service via FastAPI endpoints.
"""
import os
import pytest
import pytest_asyncio
from httpx import AsyncClient
from unittest.mock import AsyncMock, patch
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models import User

# ─── 1. User Registration ────────────────────────────────────────────────────

class TestUserRegistration:
    @pytest.mark.asyncio
    async def test_register_success(self, client: AsyncClient):
        with patch("app.services.email_service.send_verification_email", new_callable=AsyncMock) as mock_email:
            response = await client.post("/api/v1/auth/register", json={
                "email": "newuser@example.com",
                "password": "ValidPassword123!",
                "full_name": "New User",
                "role": "worker"
            })
            
        assert response.status_code == 201
        data = response.json()
        assert data["email"] == "newuser@example.com"
        assert data["full_name"] == "New User"
        assert data["role"] == "worker"
        assert "hashed_password" not in data
        mock_email.assert_called_once()
        
    @pytest.mark.asyncio
    async def test_register_duplicate_email(self, client: AsyncClient, worker_user: User):
        response = await client.post("/api/v1/auth/register", json={
            "email": worker_user.email,
            "password": "ValidPassword123!",
            "full_name": "Duplicate User",
            "role": "employer"
        })
        assert response.status_code == 409
        assert response.json()["detail"]["title"] == "Conflict"

    @pytest.mark.asyncio
    async def test_register_invalid_role(self, client: AsyncClient):
        response = await client.post("/api/v1/auth/register", json={
            "email": "badrole@example.com",
            "password": "ValidPassword123!",
            "full_name": "Bad Role",
            "role": "godzilla"
        })
        assert response.status_code == 422

    @pytest.mark.asyncio
    async def test_register_weak_password(self, client: AsyncClient):
        response = await client.post("/api/v1/auth/register", json={
            "email": "weak@example.com",
            "password": "weak",
            "full_name": "Weak User"
        })
        assert response.status_code == 422
        assert any(e["field"] == "body.password" for e in response.json()["errors"])

    @pytest.mark.asyncio
    async def test_register_invalid_email(self, client: AsyncClient):
        response = await client.post("/api/v1/auth/register", json={
            "email": "not-an-email",
            "password": "ValidPassword123!",
            "full_name": "Invalid Email User"
        })
        assert response.status_code == 422
        assert any(e["field"] == "body.email" for e in response.json()["errors"])

# ─── 2. User Login ───────────────────────────────────────────────────────────

class TestUserLogin:
    @pytest.mark.asyncio
    async def test_login_success(self, client: AsyncClient, worker_user: User):
        response = await client.post("/api/v1/auth/login", json={
            "email": "worker@example.com",
            "password": "Password123!"
        })
        assert response.status_code == 200
        data = response.json()
        assert "access_token" in data
        assert "refresh_token" in data
        assert data["token_type"] == "bearer"

    @pytest.mark.asyncio
    async def test_login_wrong_password(self, client: AsyncClient, worker_user: User):
        response = await client.post("/api/v1/auth/login", json={
            "email": "worker@example.com",
            "password": "WrongPassword!"
        })
        assert response.status_code == 401

    @pytest.mark.asyncio
    async def test_login_nonexistent_user(self, client: AsyncClient):
        response = await client.post("/api/v1/auth/login", json={
            "email": "ghost@example.com",
            "password": "Password123!"
        })
        assert response.status_code == 401
        
    @pytest.mark.asyncio
    async def test_login_rate_limit(self, client: AsyncClient, worker_user: User):
        # 5 attempts allowed per minute.
        for _ in range(5):
            r = await client.post("/api/v1/auth/login", json={
                "email": "worker@example.com",
                "password": "WrongPassword!"
            })
            assert r.status_code == 401
            
        # 6th attempt should hit rate limit
        response = await client.post("/api/v1/auth/login", json={
            "email": "worker@example.com",
            "password": "WrongPassword!"
        })
        assert response.status_code == 429
        assert response.json()["detail"]["title"] == "Rate Limit Exceeded"

    @pytest.mark.asyncio
    async def test_login_deactivated_account(self, client: AsyncClient, worker_user: User, db_session: AsyncSession):
        worker_user.is_active = False
        await db_session.commit()
        response = await client.post("/api/v1/auth/login", json={
            "email": worker_user.email,
            "password": "Password123!"
        })
        assert response.status_code == 403
        assert "deactivated" in response.json()["detail"]["detail"].lower()

# ─── 3. Token Management (Refresh & Logout) ──────────────────────────────────

class TestTokenManagement:
    @pytest_asyncio.fixture
    async def tokens(self, client: AsyncClient, worker_user: User):
        """Helper to get tokens for a user."""
        response = await client.post("/api/v1/auth/login", json={
            "email": "worker@example.com",
            "password": "Password123!"
        })
        return response.json()

    @pytest.mark.asyncio
    async def test_refresh_token_works(self, client: AsyncClient, tokens: dict):
        response = await client.post("/api/v1/auth/refresh", json={
            "refresh_token": tokens["refresh_token"]
        })
        assert response.status_code == 200
        new_tokens = response.json()
        assert new_tokens["access_token"] != tokens["access_token"]
        assert new_tokens["refresh_token"] != tokens["refresh_token"]
        
        # Original refresh token should now be blacklisted
        blacklist_check = await client.post("/api/v1/auth/refresh", json={
            "refresh_token": tokens["refresh_token"]
        })
        assert blacklist_check.status_code == 401
        
    @pytest.mark.asyncio
    async def test_refresh_token_inactive_user(self, client: AsyncClient, tokens: dict, worker_user: User, db_session: AsyncSession):
        worker_user.is_active = False
        await db_session.commit()
        response = await client.post("/api/v1/auth/refresh", json={
            "refresh_token": tokens["refresh_token"]
        })
        assert response.status_code == 401

    @pytest.mark.asyncio
    async def test_logout_blacklists_token(self, client: AsyncClient, tokens: dict):
        # 1. Logout
        logout_res = await client.post(
            "/api/v1/auth/logout",
            json={"refresh_token": tokens["refresh_token"]},
            headers={"Authorization": f"Bearer {tokens['access_token']}"}
        )
        assert logout_res.status_code == 204
        
        # 2. Try using access token
        me_res = await client.get(
            "/api/v1/auth/me",
            headers={"Authorization": f"Bearer {tokens['access_token']}"}
        )
        assert me_res.status_code == 401
        
        # 3. Try using refresh token
        refresh_res = await client.post("/api/v1/auth/refresh", json={
            "refresh_token": tokens["refresh_token"]
        })
        assert refresh_res.status_code == 401

    @pytest.mark.asyncio
    async def test_expired_token(self, client: AsyncClient, worker_user: User):
        # We need to manually craft an expired token via the jwt_service
        from app.services.jwt_service import create_access_token
        # Create a token that expired 10 minutes ago
        expired_token = create_access_token(str(worker_user.id), worker_user.role, expires_minutes=-10)
        
        response = await client.get(
            "/api/v1/auth/me",
            headers={"Authorization": f"Bearer {expired_token}"}
        )
        assert response.status_code == 401
        assert "expired" in response.json()["detail"]["detail"].lower()

    @pytest.mark.asyncio
    async def test_tampered_token(self, client: AsyncClient, tokens: dict):
        # Manipulate part of the JWT
        header, payload, signature = tokens["access_token"].split(".")
        tampered_token = f"{header}.{payload}1.{signature}"
        
        response = await client.get(
            "/api/v1/auth/me",
            headers={"Authorization": f"Bearer {tampered_token}"}
        )
        assert response.status_code == 401

# ─── 4. Password Reset & Verification ────────────────────────────────────────

class TestPasswordReset:
    @pytest.mark.asyncio
    async def test_forgot_password_sends_email(self, client: AsyncClient, worker_user: User):
        with patch("app.services.email_service.send_password_reset_email", new_callable=AsyncMock) as mock_email:
            response = await client.post("/api/v1/auth/forgot-password", json={
                "email": worker_user.email
            })
            assert response.status_code == 202
            mock_email.assert_called_once_with(worker_user.email, mock_email.call_args[0][1])

    @pytest.mark.asyncio
    async def test_reset_with_valid_token(self, client: AsyncClient, worker_user: User):
        from app.services.jwt_service import create_password_reset_token
        reset_token = create_password_reset_token(str(worker_user.id))
        
        # Perform reset
        response = await client.post("/api/v1/auth/reset-password", json={
            "token": reset_token,
            "new_password": "CompletelyNewPassword123!"
        })
        assert response.status_code == 200
        
        # Verify login with new password works
        login_res = await client.post("/api/v1/auth/login", json={
            "email": worker_user.email,
            "password": "CompletelyNewPassword123!"
        })
        assert login_res.status_code == 200
        
        # Verify old password fails
        old_login = await client.post("/api/v1/auth/login", json={
            "email": worker_user.email,
            "password": "Password123!"
        })
        assert old_login.status_code == 401

    @pytest.mark.asyncio
    async def test_reset_with_used_token(self, client: AsyncClient, worker_user: User):
        from app.services.jwt_service import create_password_reset_token
        reset_token = create_password_reset_token(str(worker_user.id))
        
        # Use token once
        res1 = await client.post("/api/v1/auth/reset-password", json={
            "token": reset_token,
            "new_password": "NewPassword1!"
        })
        assert res1.status_code == 200
        
        # Attempt to use again (should be blacklisted)
        res2 = await client.post("/api/v1/auth/reset-password", json={
            "token": reset_token,
            "new_password": "NewPassword2!"
        })
        assert res2.status_code == 401

    @pytest.mark.asyncio
    @pytest.mark.asyncio
    async def test_verify_email_success(self, client: AsyncClient, unverified_worker_user: User):
        from app.services.jwt_service import create_email_verify_token
        verify_token = create_email_verify_token(str(unverified_worker_user.id))
        
        response = await client.post("/api/v1/auth/verify-email", json={
            "token": verify_token
        })
        assert response.status_code == 200
        assert response.json()["is_verified"] is True
        
        # Verify second attempt fails
        res2 = await client.post("/api/v1/auth/verify-email", json={
            "token": verify_token
        })
        assert res2.status_code == 401
        
    @pytest.mark.asyncio
    async def test_verify_email_jti_missing(self, client: AsyncClient, unverified_worker_user: User):
        from app.services.jwt_service import create_email_verify_token
        # Token without JTI (unlikely but for coverage line 298 in auth.py)
        with patch("uuid.uuid4", return_value=None):
            token = create_email_verify_token(str(unverified_worker_user.id))
        
        response = await client.post("/api/v1/auth/verify-email", json={"token": token})
        assert response.status_code == 200

    @pytest.mark.asyncio
    async def test_verify_email_already_verified(self, client: AsyncClient, worker_user: User):
        from app.services.jwt_service import create_email_verify_token
        verify_token = create_email_verify_token(str(worker_user.id))
        
        response = await client.post("/api/v1/auth/verify-email", json={
            "token": verify_token
        })
        assert response.status_code == 409
        
    @pytest.mark.asyncio
    async def test_change_password_wrong_current(self, client: AsyncClient, worker_user: User):
        from app.services.jwt_service import create_access_token
        token = create_access_token(str(worker_user.id), worker_user.role)
        
        response = await client.post("/api/v1/auth/change-password", json={
            "current_password": "WrongPassword!",
            "new_password": "NewPassword1!"
        }, headers={"Authorization": f"Bearer {token}"})
        assert response.status_code == 400
        assert "incorrect" in response.json()["detail"]["detail"].lower()
  
    @pytest.mark.asyncio
    async def test_change_password_success(self, client: AsyncClient, worker_user: User):
        from app.services.jwt_service import create_access_token
        token = create_access_token(str(worker_user.id), worker_user.role)
        
        response = await client.post("/api/v1/auth/change-password", json={
            "current_password": "Password123!",
            "new_password": "NewValidPassword123!"
        }, headers={"Authorization": f"Bearer {token}"})
        assert response.status_code == 200

# ─── 5. User Profile ─────────────────────────────────────────────────────────

class TestUserProfile:
    @pytest.mark.asyncio
    async def test_get_me(self, client: AsyncClient, worker_user: User):
        from app.services.jwt_service import create_access_token
        token = create_access_token(str(worker_user.id), worker_user.role)
        
        response = await client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
        assert response.status_code == 200
        assert response.json()["full_name"] == worker_user.full_name

    @pytest.mark.asyncio
    async def test_update_me(self, client: AsyncClient, worker_user: User):
        from app.services.jwt_service import create_access_token
        token = create_access_token(str(worker_user.id), worker_user.role)
        
        response = await client.put("/api/v1/auth/me", json={
            "full_name": "Updated Name"
        }, headers={"Authorization": f"Bearer {token}"})
        
        assert response.status_code == 200
        assert response.json()["full_name"] == "Updated Name"

# ─── 6. LinkedIn OAuth ───────────────────────────────────────────────────────

class TestLinkedInOAuth:
    @pytest.mark.asyncio
    async def test_linkedin_oauth_success_new_user(self, client: AsyncClient):
        import respx
        from httpx import Response

        # Temporarily enable client id/secret
        os.environ["LINKEDIN_CLIENT_ID"] = "test_id"
        os.environ["LINKEDIN_CLIENT_SECRET"] = "test_secret"

        with respx.mock:
            respx.post("https://www.linkedin.com/oauth/v2/accessToken").mock(
                return_value=Response(200, json={"access_token": "mocked_li_token"})
            )
            respx.get("https://api.linkedin.com/v2/userinfo").mock(
                return_value=Response(200, json={
                    "sub": "li_user_123",
                    "email": "linkedin@example.com",
                    "name": "LinkedIn User"
                })
            )
            response = await client.post("/api/v1/auth/linkedin", json={
                "code": "auth_code_123",
                "state": "random_state_123",
                "redirect_uri": "http://localhost:3000/callback"
            })
            
        data = response.json()
        assert response.status_code == 200
        assert "access_token" in data
        assert "refresh_token" in data
        assert data["token_type"] == "bearer"
        assert data["expires_in"] > 0

    @pytest.mark.asyncio
    async def test_linkedin_oauth_existing_user_link(self, client: AsyncClient, worker_user: User):
        import respx
        from httpx import Response
        os.environ["LINKEDIN_CLIENT_ID"] = "test_id"
        os.environ["LINKEDIN_CLIENT_SECRET"] = "test_secret"

        with respx.mock:
            respx.post("https://www.linkedin.com/oauth/v2/accessToken").mock(
                return_value=Response(200, json={"access_token": "mocked_li_token"})
            )
            respx.get("https://api.linkedin.com/v2/userinfo").mock(
                return_value=Response(200, json={
                    "sub": "li_user_existing",
                    "email": worker_user.email,
                    "name": "LinkedIn User"
                })
            )

            response = await client.post("/api/v1/auth/linkedin", json={
                "code": "auth_code_123",
                "state": "random_state_123",
                "redirect_uri": "http://localhost:3000/callback"
            })
            
        assert response.status_code == 200
        data = response.json()
        assert "access_token" in data
        assert "refresh_token" in data

    @pytest.mark.asyncio
    async def test_linkedin_oauth_existing_user_link(self, client: AsyncClient, worker_user: User):
        import respx
        from httpx import Response
        os.environ["LINKEDIN_CLIENT_ID"] = "test_id"
        os.environ["LINKEDIN_CLIENT_SECRET"] = "test_secret"

        with respx.mock:
            respx.post("https://www.linkedin.com/oauth/v2/accessToken").mock(
                return_value=Response(200, json={"access_token": "mocked_li_token"})
            )
            respx.get("https://api.linkedin.com/v2/userinfo").mock(
                return_value=Response(200, json={
                    "sub": "li_user_existing",
                    "email": worker_user.email,
                    "name": "LinkedIn User"
                })
            )

            response = await client.post("/api/v1/auth/linkedin", json={
                "code": "auth_code_123",
                "state": "random_state_123",
                "redirect_uri": "http://localhost:3000/callback"
            })
            
        assert response.status_code == 200
        # Check that it returns tokens for the existing user
        assert "access_token" in response.json()

    @pytest.mark.asyncio
    async def test_linkedin_oauth_exchange_fail(self, client: AsyncClient):
        import respx
        from httpx import Response
        os.environ["LINKEDIN_CLIENT_ID"] = "test_id"
        os.environ["LINKEDIN_CLIENT_SECRET"] = "test_secret"

        with respx.mock:
            respx.post("https://www.linkedin.com/oauth/v2/accessToken").mock(
                return_value=Response(400)
            )
            response = await client.post("/api/v1/auth/linkedin", json={
                "code": "bad_code",
                "state": "state",
                "redirect_uri": "uri"
            })
        assert response.status_code == 400
        assert "exchange" in response.json()["detail"]["detail"].lower()

# ─── 7. Internal Helper Tests ───────────────────────────────────────────────

class TestInternalAuth:
    @pytest.mark.asyncio
    async def test_get_current_user_not_found(self, client: AsyncClient):
        import uuid
        from app.services.jwt_service import create_access_token
        # Create token for non-existent user
        token = create_access_token(str(uuid.uuid4()), "worker")
        response = await client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
        assert response.status_code == 401
        assert "not found" in response.json()["detail"]["detail"].lower()

    @pytest.mark.asyncio
    async def test_get_current_user_deactivated(self, client: AsyncClient, worker_user: User, db_session: AsyncSession):
        from app.services.jwt_service import create_access_token
        worker_user.is_active = False
        await db_session.commit()
        
        token = create_access_token(str(worker_user.id), worker_user.role)
        response = await client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
        assert response.status_code == 403
        assert "deactivated" in response.json()["detail"]["detail"].lower()

class TestAuthEdgeCases:
    @pytest.mark.asyncio
    async def test_refresh_token_user_not_found(self, client: AsyncClient):
        import uuid
        from app.services.jwt_service import create_refresh_token
        token = create_refresh_token(str(uuid.uuid4()))
        response = await client.post("/api/v1/auth/refresh", json={"refresh_token": token})
        assert response.status_code == 401
        
    @pytest.mark.asyncio
    async def test_verify_email_user_not_found(self, client: AsyncClient):
        import uuid
        from app.services.jwt_service import create_email_verify_token
        token = create_email_verify_token(str(uuid.uuid4()))
        response = await client.post("/api/v1/auth/verify-email", json={"token": token})
        assert response.status_code == 404

    @pytest.mark.asyncio
    async def test_reset_password_user_not_found(self, client: AsyncClient):
        import uuid
        from app.services.jwt_service import create_password_reset_token
        token = create_password_reset_token(str(uuid.uuid4()))
        response = await client.post("/api/v1/auth/reset-password", json={
            "token": token,
            "new_password": "NewValidPassword123!"
        })
        assert response.status_code == 404
        
    @pytest.mark.asyncio
    async def test_change_password_no_hashed_password(self, client: AsyncClient, worker_user: User, db_session: AsyncSession):
        # Simulator user created via OAuth who hasn't set a password yet
        from app.services.jwt_service import create_access_token
        worker_user.hashed_password = None
        await db_session.commit()
        
        token = create_access_token(str(worker_user.id), worker_user.role)
        response = await client.post("/api/v1/auth/change-password", json={
            "current_password": "SomePassword",
            "new_password": "NewValidPassword123!"
        }, headers={"Authorization": f"Bearer {token}"})
        assert response.status_code == 400

class TestAuthMisc:
    @pytest.mark.asyncio
    async def test_health_check_healthy(self, client: AsyncClient):
        response = await client.get("/health")
        assert response.status_code == 200
        assert response.json()["status"] == "healthy"

    @pytest.mark.asyncio
    async def test_health_check_degraded(self, client: AsyncClient):
        with patch("sqlalchemy.ext.asyncio.AsyncEngine.connect", side_effect=Exception("DB Down")):
            response = await client.get("/health")
            assert response.status_code == 503
            assert response.json()["status"] == "degraded"

    @pytest.mark.asyncio
    async def test_root_endpoint(self, client: AsyncClient):
        response = await client.get("/")
        assert response.status_code == 200
        assert response.json()["service"] == "reskilling-os auth-service"

    @pytest.mark.asyncio
    async def test_forgot_password_nonexistent_email(self, client: AsyncClient):
        response = await client.post("/api/v1/auth/forgot-password", json={
            "email": "notexists@example.com"
        })
        assert response.status_code == 202

    @pytest.mark.asyncio
    async def test_verify_email_already_verified_jti_blacklist(self, client: AsyncClient, worker_user: User):
        from app.services.jwt_service import create_email_verify_token
        token = create_email_verify_token(str(worker_user.id))
        response = await client.post("/api/v1/auth/verify-email", json={"token": token})
        assert response.status_code == 409

    @pytest.mark.asyncio
    async def test_linkedin_incomplete_profile(self, client: AsyncClient):
        import respx
        from httpx import Response
        os.environ["LINKEDIN_CLIENT_ID"] = "test_id"
        os.environ["LINKEDIN_CLIENT_SECRET"] = "test_secret"

        with respx.mock:
            respx.post("https://www.linkedin.com/oauth/v2/accessToken").mock(
                return_value=Response(200, json={"access_token": "mocked_li_token"})
            )
            respx.get("https://api.linkedin.com/v2/userinfo").mock(
                return_value=Response(200, json={"sub": "li_user_123"})
            )
            response = await client.post("/api/v1/auth/linkedin", json={
                "code": "code",
                "state": "state",
                "redirect_uri": "uri"
            })
        assert response.status_code == 400
        assert "incomplete" in response.json()["detail"]["detail"].lower()


import base64
import json
import logging
import os
import re
import secrets
from datetime import timedelta
from functools import wraps
from urllib.parse import urlencode

import jwt
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from django.db import connection, transaction
from django.http import HttpResponse, HttpResponseRedirect, JsonResponse
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from google.auth.transport.requests import Request
from google.oauth2 import id_token
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import Flow
from googleapiclient.discovery import build

logger = logging.getLogger(__name__)

GMAIL_SCOPE = "https://www.googleapis.com/auth/gmail.readonly"
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173").rstrip("/")
REDIRECT_URI = os.getenv(
    "GOOGLE_GMAIL_REDIRECT_URI",
    "http://localhost:5000/api/gmail/callback",
)

# Development-only state storage. For production/multiple workers, use Django cache
# or a database-backed OAuth state store instead of a process-local dictionary.
PENDING = {}


def reply(message, status=400, **extra):
    return JsonResponse({"message": message, **extra}, status=status)


def get_request_body(request):
    try:
        data = json.loads(request.body or b"{}")
        return data if isinstance(data, dict) else {}
    except (json.JSONDecodeError, UnicodeDecodeError, TypeError):
        return {}


def query(sql, params=(), one=False):
    with connection.cursor() as cursor:
        cursor.execute(sql, params)
        if cursor.description is None:
            return None

        columns = [column[0] for column in cursor.description]
        rows = [
            dict(zip(columns, row))
            for row in cursor.fetchall()
        ]
        return (rows[0] if rows else None) if one else rows


def public_user(user):
    return {
        "id": user["id"],
        "name": user["name"],
        "email": user["email"],
    }


def create_jwt(user):
    secret = os.getenv("JWT_SECRET")
    if not secret:
        raise RuntimeError("JWT_SECRET is not configured.")

    payload = {
        "id": user["id"],
        "email": user["email"],
        "exp": timezone.now() + timedelta(hours=1),
    }
    return jwt.encode(payload, secret, algorithm="HS256")


def protected(view_func):
    @wraps(view_func)
    def wrapped(request, *args, **kwargs):
        user_id = request.session.get("gmail_user_id")

        if not user_id:
            return reply("Connect your Gmail account first.", 401)

        try:
            user = query(
                """
                SELECT id, name, email
                FROM public.users
                WHERE id = %s
                """,
                [user_id],
                one=True,
            )

            if not user:
                request.session.flush()
                return reply("Gmail session expired. Connect again.", 401)

            request.app_user = user

        except Exception:
            logger.exception("Gmail session authentication failed.")
            return reply("Unable to verify Gmail session.", 500)

        return view_func(request, *args, **kwargs)

    return wrapped



@csrf_exempt
def home(request):
    return HttpResponse("CyberProtect AI Django Backend is Running")


@csrf_exempt
def google_login(request):
    if request.method != "POST":
        return reply("Method not allowed.", 405)

    authorization_code = get_request_body(request).get("code")
    if not authorization_code:
        return reply("Google authorization code is required.", 400)

    client_id = os.getenv("GOOGLE_CLIENT_ID", "").strip()
    client_secret = os.getenv("GOOGLE_CLIENT_SECRET", "").strip()
    if not client_id or not client_secret:
        logger.error("Google OAuth credentials are missing.")
        return reply("Google OAuth is not configured.", 500)

    try:
        import requests

        token_response = requests.post(
            "https://oauth2.googleapis.com/token",
            data={
                "code": authorization_code,
                "client_id": client_id,
                "client_secret": client_secret,
                # Required for the Google Identity Services popup code flow.
                "redirect_uri": "postmessage",
                "grant_type": "authorization_code",
            },
            timeout=15,
        )

        try:
            token_data = token_response.json()
        except ValueError:
            token_data = {}

        if not token_response.ok:
            logger.error(
                "Google token exchange failed: %s - %s",
                token_data.get("error"),
                token_data.get("error_description"),
            )
            return reply(
                "Google authorization failed. Check the OAuth client configuration.",
                401,
            )

        encoded_id_token = token_data.get("id_token")
        if not encoded_id_token:
            logger.error("Google token response did not contain an ID token.")
            return reply("Google did not return an identity token.", 401)

        identity = id_token.verify_oauth2_token(
            encoded_id_token,
            Request(),
            client_id,
            clock_skew_in_seconds=60,
        )

        if (
            not identity.get("email_verified")
            or not identity.get("sub")
            or not identity.get("email")
        ):
            return reply(
                "Google account identity could not be verified.",
                401,
            )

        email = identity["email"].strip().lower()
        google_id = identity["sub"]
        name = identity.get("name") or email.split("@", 1)[0]

        with transaction.atomic():
            user = query(
                """
                SELECT *
                FROM public.users
                WHERE LOWER(email) = %s
                LIMIT 1
                FOR UPDATE
                """,
                [email],
                one=True,
            )

            if user:
                existing_google_id = user.get("google_id")
                if existing_google_id and existing_google_id != google_id:
                    return reply(
                        "A different Google identity is already linked to this account.",
                        409,
                    )

                if (
                    user.get("auth_provider") == "local"
                    and user.get("password") != "GOOGLE_LOGIN"
                ):
                    return reply(
                        "An account with this email already exists. "
                        "Sign in with your password first.",
                        409,
                        accountLinkRequired=True,
                    )

                query(
                    """
                    UPDATE public.users
                    SET auth_provider = 'google',
                        google_id = %s
                    WHERE id = %s
                    """,
                    [google_id, user["id"]],
                )

            else:
                user = query(
                    """
                    INSERT INTO public.users
                        (name, email, password, auth_provider, google_id)
                    VALUES
                        (%s, %s, 'GOOGLE_LOGIN', 'google', %s)
                    RETURNING id, name, email
                    """,
                    [name, email, google_id],
                    one=True,
                )

        return JsonResponse(
            {
                "message": "Google login successful.",
                "token": create_jwt(user),
                "user": public_user(user),
            }
        )

    except Exception:
        logger.exception("Google login failed.")
        return reply("Google login failed. Check the backend logs.", 500)


def google_flow():
    return Flow.from_client_config(
        {
            "web": {
                "client_id": os.environ["GOOGLE_CLIENT_ID"],
                "client_secret": os.environ["GOOGLE_CLIENT_SECRET"],
                "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                "token_uri": "https://oauth2.googleapis.com/token",
                "redirect_uris": [REDIRECT_URI],
            }
        },
        scopes=[
            "openid",
            "https://www.googleapis.com/auth/userinfo.email",
            "https://www.googleapis.com/auth/userinfo.profile",
            GMAIL_SCOPE,
        ],
        redirect_uri=REDIRECT_URI,
    )

def encryption_key():
    key = os.getenv("GMAIL_TOKEN_ENCRYPTION_KEY", "").strip()
    if not re.fullmatch(r"[a-fA-F0-9]{64}", key):
        raise ValueError(
            "GMAIL_TOKEN_ENCRYPTION_KEY must contain exactly 64 hexadecimal characters."
        )
    return bytes.fromhex(key)


def encrypt_token(value):
    if not value:
        raise ValueError("Cannot encrypt an empty Gmail refresh token.")

    nonce = secrets.token_bytes(12)
    encrypted = AESGCM(encryption_key()).encrypt(
        nonce,
        value.encode("utf-8"),
        None,
    )

    # Stored format: nonce:authentication-tag:ciphertext
    return ":".join(
        [
            nonce.hex(),
            encrypted[-16:].hex(),
            encrypted[:-16].hex(),
        ]
    )


def decrypt_token(value):
    try:
        nonce_hex, tag_hex, ciphertext_hex = value.split(":")
        encrypted = bytes.fromhex(ciphertext_hex) + bytes.fromhex(tag_hex)
        return AESGCM(encryption_key()).decrypt(
            bytes.fromhex(nonce_hex),
            encrypted,
            None,
        ).decode("utf-8")
    except Exception as exc:
        raise ValueError("Could not decrypt the stored Gmail refresh token.") from exc


def gmail_client(user):
    connection_row = query(
        """
        SELECT gmail_email, encrypted_refresh_token
        FROM public.gmail_connections
        WHERE user_id = %s
        """,
        [user["id"]],
        one=True,
    )

    if not connection_row:
        return None, None

    credentials = Credentials(
        token=None,
        refresh_token=decrypt_token(
            connection_row["encrypted_refresh_token"]
        ),
        token_uri="https://oauth2.googleapis.com/token",
        client_id=os.environ["GOOGLE_CLIENT_ID"],
        client_secret=os.environ["GOOGLE_CLIENT_SECRET"],
        scopes=[GMAIL_SCOPE],
    )

    service = build(
        "gmail",
        "v1",
        credentials=credentials,
        cache_discovery=False,
    )
    return service, connection_row


@csrf_exempt
def gmail_connect(request):
    if request.method != "GET":
        return reply("Method not allowed.", 405)

    try:
        flow = google_flow()
        authorization_url, state = flow.authorization_url(
            access_type="offline",
            prompt="consent",
            include_granted_scopes="false",
            login_hint=request.GET.get("email", "").strip(),
        )

        request.session["gmail_oauth_state"] = state
        request.session["gmail_code_verifier"] = flow.code_verifier
        request.session["gmail_oauth_created"] = timezone.now().timestamp()
        request.session.set_expiry(600)

        return JsonResponse({"url": authorization_url})

    except Exception:
        logger.exception("Could not start Gmail authorization.")
        return reply("Unable to start Gmail authorization.", 500)



@csrf_exempt
def gmail_callback(request):
    if request.method != "GET":
        return HttpResponse("Method not allowed.", status=405)

    def redirect(status):
        return HttpResponseRedirect(
            f"{FRONTEND_URL}/inbox?{urlencode({'gmail': status})}"
        )

    expected_state = request.session.get("gmail_oauth_state")
    received_state = request.GET.get("state", "")
    code_verifier = request.session.get("gmail_code_verifier")
    created = request.session.get("gmail_oauth_created")

    request.session.pop("gmail_oauth_state", None)
    request.session.pop("gmail_code_verifier", None)
    request.session.pop("gmail_oauth_created", None)

    if (
        not expected_state
        or not secrets.compare_digest(expected_state, received_state)
        or not code_verifier
        or not created
        or timezone.now().timestamp() - created > 600
    ):
        return redirect("expired")

    if request.GET.get("error"):
        return redirect("denied")

    authorization_code = request.GET.get("code")
    if not authorization_code:
        return redirect("error")

    try:
        flow = google_flow()
        flow.state = expected_state
        flow.code_verifier = code_verifier
        flow.fetch_token(code=authorization_code)

        credentials = flow.credentials

        if not credentials.refresh_token or not credentials.id_token:
            return redirect("no-refresh-token")

        identity = id_token.verify_oauth2_token(
            credentials.id_token,
            Request(),
            os.environ["GOOGLE_CLIENT_ID"],
            clock_skew_in_seconds=60,
        )

        email = identity.get("email", "").strip().lower()
        google_id = identity.get("sub", "")
        name = identity.get("name", "").strip()

        if not identity.get("email_verified") or not email or not google_id:
            return redirect("account-mismatch")

        gmail = build(
            "gmail",
            "v1",
            credentials=credentials,
            cache_discovery=False,
        )

        gmail_email = (
            gmail.users()
            .getProfile(userId="me")
            .execute()["emailAddress"]
            .strip()
            .lower()
        )

        if gmail_email != email:
            return redirect("account-mismatch")

        user = query(
            """
            INSERT INTO public.users
                (name, email, password, auth_provider, google_id)
            VALUES (%s, %s, 'GOOGLE_LOGIN', 'google', %s)
            ON CONFLICT (email)
            DO UPDATE SET
                name = EXCLUDED.name,
                auth_provider = 'google',
                google_id = EXCLUDED.google_id
            RETURNING id, name, email
            """,
            [name, email, google_id],
            one=True,
        )

        if not user:
            raise ValueError("Could not create or retrieve Gmail user.")

        encrypted_refresh_token = encrypt_token(credentials.refresh_token)

        saved_connection = query(
            """
            INSERT INTO public.gmail_connections
                (user_id, gmail_email, encrypted_refresh_token)
            VALUES (%s, %s, %s)
            ON CONFLICT (user_id)
            DO UPDATE SET
                gmail_email = EXCLUDED.gmail_email,
                encrypted_refresh_token = EXCLUDED.encrypted_refresh_token,
                updated_at = NOW()
            RETURNING user_id
            """,
            [user["id"], gmail_email, encrypted_refresh_token],
            one=True,
        )

        if not saved_connection:
            raise ValueError("Could not save Gmail connection.")

        request.session["gmail_user_id"] = user["id"]
        request.session["gmail_email"] = gmail_email
        request.session.set_expiry(60 * 60 * 24 * 7)

        return redirect("connected")

    except Exception:
        logger.exception("Gmail OAuth callback failed.")
        return redirect("error")



def gmail_error(exc):
    logger.exception("Gmail API request failed.")

    status = getattr(getattr(exc, "resp", None), "status", None)
    if status in (401, 403):
        return reply(
            "Gmail authorization is invalid, expired, or lacks permission. "
            "Please reconnect Gmail.",
            403,
        )
    if status == 404:
        return reply("Gmail message not found.", 404)

    return reply("Unable to fetch Gmail messages.", 500)


def get_header(payload, name):
    wanted = name.lower()
    return next(
        (
            header.get("value", "")
            for header in payload.get("headers", [])
            if header.get("name", "").lower() == wanted
        ),
        "",
    )


def decode64(value):
    padded_value = value + "=" * (-len(value) % 4)
    return base64.urlsafe_b64decode(padded_value).decode(
        "utf-8",
        errors="replace",
    )


def extract_parts(payload):
    plain_text_parts = []
    html_parts = []

    def walk(part):
        mime_type = part.get("mimeType", "")
        data = part.get("body", {}).get("data")

        if data and mime_type == "text/plain":
            plain_text_parts.append(decode64(data))
        elif data and mime_type == "text/html":
            html_parts.append(decode64(data))

        for child in part.get("parts", []):
            walk(child)

    walk(payload)
    return "\n".join(plain_text_parts), "\n".join(html_parts)


@csrf_exempt
@protected
def gmail_status(request):
    if request.method != "GET":
        return reply("Method not allowed.", 405)

    try:
        connection_row = query(
            """
            SELECT gmail_email
            FROM public.gmail_connections
            WHERE user_id = %s
            """,
            [request.app_user["id"]],
            one=True,
        )

        return JsonResponse(
            {
                "connected": bool(connection_row),
                **(
                    {"email": connection_row["gmail_email"]}
                    if connection_row
                    else {}
                ),
            }
        )

    except Exception:
        logger.exception("Could not check Gmail connection.")
        return reply("Unable to check Gmail connection.", 500)


@csrf_exempt
@protected
def gmail_messages(request):
    if request.method != "GET":
        return reply("Method not allowed.", 405)

    try:
        gmail, connection_row = gmail_client(request.app_user)

        if not connection_row:
            return JsonResponse(
                {
                    "connected": False,
                    "message": "Connect Gmail to load your inbox.",
                    "messages": [],
                },
                status=409,
            )

        params = {
            "userId": "me",
            "maxResults": 25,
        }

        page_token = request.GET.get("pageToken")
        if page_token:
            params["pageToken"] = page_token

        result = (
            gmail.users()
            .messages()
            .list(**params)
            .execute()
        )

        messages = []
        for item in result.get("messages", []):
            detail = (
                gmail.users()
                .messages()
                .get(
                    userId="me",
                    id=item["id"],
                    format="metadata",
                    metadataHeaders=["From", "Subject", "Date"],
                )
                .execute()
            )

            payload = detail.get("payload", {})
            messages.append(
                {
                    "id": item["id"],
                    "from": get_header(payload, "From"),
                    "subject": get_header(payload, "Subject"),
                    "date": get_header(payload, "Date"),
                    "snippet": detail.get("snippet", ""),
                }
            )

        return JsonResponse(
            {
                "connected": True,
                "email": connection_row["gmail_email"],
                "messages": messages,
                "nextPageToken": result.get("nextPageToken"),
            }
        )

    except Exception as exc:
        return gmail_error(exc)


@csrf_exempt
@protected
def gmail_message(request, message_id):
    if request.method != "GET":
        return reply("Method not allowed.", 405)

    if not re.fullmatch(r"[a-fA-F0-9]+", message_id):
        return reply("Invalid Gmail message ID.", 400)

    try:
        gmail, connection_row = gmail_client(request.app_user)

        if not connection_row:
            return reply("Connect Gmail first.", 409)

        detail = (
            gmail.users()
            .messages()
            .get(
                userId="me",
                id=message_id,
                format="full",
            )
            .execute()
        )

        payload = detail.get("payload", {})
        plain_text, html_body = extract_parts(payload)

        return JsonResponse(
            {
                "id": detail["id"],
                "from": get_header(payload, "From"),
                "to": get_header(payload, "To"),
                "subject": get_header(payload, "Subject"),
                "date": get_header(payload, "Date"),
                "snippet": detail.get("snippet", ""),
                "body": plain_text or detail.get("snippet", ""),
                "html": html_body,
            }
        )

    except Exception as exc:
        return gmail_error(exc)

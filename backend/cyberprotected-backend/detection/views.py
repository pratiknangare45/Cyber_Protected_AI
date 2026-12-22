from detection.email_model import predict_email
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from rest_framework import status

from urllib.parse import urlparse
from detection.ml.service import predict_url


class URLCheckView(APIView):

    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):

        url = request.data.get("url", "")

        if not isinstance(url, str) or not url.strip():
            return Response(
                {
                    "success": False,
                    "error": "Please provide a URL."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        url = url.strip()

        # Add https:// when the user enters a bare domain
        if "://" not in url:
            url = "https://" + url

        parsed = urlparse(url)

        if (
            parsed.scheme not in ("http", "https")
            or not parsed.hostname
            or " " in url
        ):
            return Response(
                {
                    "success": False,
                    "error": "Please enter a valid HTTP or HTTPS URL."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            result = predict_url(url)
            return Response(result)

        except Exception as error:
            print("URL detection error:", repr(error))

            return Response(
                {
                    "success": False,
                    "error": "URL analysis failed. Please try again."
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class EmailCheckView(APIView):

    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):

        email_text = request.data.get("email_text", "")

        if not isinstance(email_text, str) or not email_text.strip():
            return Response(
                {
                    "success": False,
                    "error": "Please provide email text."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            result = predict_email(email_text.strip())

            return Response({
                "success": True,
                "verdict": (
                    "Spam" if result["label"] == "SPAM"
                    else "Not Spam"
                ),
                "confidence": result["confidence"],
                "spam": result["spam"],
                "legitimate": result["legitimate"],
            })

        except Exception as error:
            print("Email detection error:", repr(error))

            return Response(
                {
                    "success": False,
                    "error": "Email analysis failed. Please try again."
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


from django.urls import path
from .views import URLCheckView, EmailCheckView

urlpatterns = [
    path("url-check/", URLCheckView.as_view(), name="url-check"),
    path("email-check/", EmailCheckView.as_view(), name="email-check"),
]
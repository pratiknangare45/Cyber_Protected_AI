from django.urls import path
from . import views

urlpatterns = [
    path("connect/", views.gmail_connect, name="gmail-connect"),
    path("callback/", views.gmail_callback, name="gmail-callback"),
    path("status/", views.gmail_status, name="gmail-status"),
    path("messages/", views.gmail_messages, name="gmail-messages"),
    path("messages/<str:message_id>/", views.gmail_message, name="gmail-message"),
]

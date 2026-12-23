from django.urls import path

from . import views

urlpatterns = [
    path("/register", views.RegisterView.as_view()),
    path("/login", views.LoginView.as_view()),
    path("/logout", views.LogoutView.as_view()),
    path("/logout-all", views.LogoutAllView.as_view()),
    path("/email/send-code", views.SendVerificationCodeView.as_view()),
    path("/email/verify", views.VerifyEmailView.as_view()),
    path("/email", views.ChangeEmailView.as_view()),
    path("/password", views.ChangePasswordView.as_view()),
    path("/password-reset/request", views.PasswordResetRequestView.as_view()),
    path("/password-reset/confirm", views.PasswordResetConfirmView.as_view()),
    path("/delete-account", views.DeleteAccountView.as_view()),
]

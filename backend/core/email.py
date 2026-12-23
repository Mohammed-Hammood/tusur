"""
[r]
It sends Django's emails through the API of Resend (https://resend.com), over HTTPS: works where outgoing SMTP
is blocked (many VPS and PaaS hosts). 
But it needs RESEND_API_KEY to be set (config/settings.py); `send_mail` as usual.
"""

import requests
from django.conf import settings
from django.core.mail.backends.base import BaseEmailBackend
from django.core.mail.message import EmailMessage

API_URL = "https://api.resend.com/emails"
TIMEOUT_SECONDS = 10


class ResendError(Exception):
    """Resend refused the email (wrong key, domain not verified, daily limit reached...)."""


class ResendBackend(BaseEmailBackend):
    def send_messages(self, email_messages: list[EmailMessage]) -> int:
        sent = 0
        for message in email_messages:
            if not message.recipients():
                continue
            try:
                self._send(message)
            except (requests.RequestException, ResendError):
                if not self.fail_silently:
                    raise
            else:
                sent += 1
        return sent

    def _send(self, message: EmailMessage) -> None:
        if message.attachments:
            raise NotImplementedError("Attachments are not supported.")
        payload = {"from": message.from_email, "to": message.to, "subject": message.subject}
        payload["html" if message.content_subtype == "html" else "text"] = message.body
        for content, mimetype in getattr(message, "alternatives", []):
            if mimetype == "text/html":
                payload["html"] = content
        for name in ("cc", "bcc", "reply_to"):
            if addresses := getattr(message, name):
                payload[name] = addresses
        response = requests.post(
            API_URL,
            json=payload,
            headers={"Authorization": f"Bearer {settings.RESEND_API_KEY}"},
            timeout=TIMEOUT_SECONDS,
        )
        if not response.ok:
            raise ResendError(f"{response.status_code}: {response.text[:300]}")

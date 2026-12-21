from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.views import APIView

from .auth import IsStaff, IsSuperuser

PUBLIC = [AllowAny]
USER = [IsAuthenticated]
STAFF = [IsStaff]
SUPERUSER = [IsSuperuser]


class ApiView(APIView):
    """
    An APIView whose permissions (and rate limits) can differ per HTTP method:

        permissions = {"GET": PUBLIC, "POST": STAFF}   # the other methods: logged in users
        throttles = {"POST": limit("auth", "10/min")}  # the other methods: the API default
    """

    permissions: dict[str, list] = {}
    throttles: dict[str, list] = {}

    def get_permissions(self):
        return [permission() for permission in self.permissions.get(self.request.method, USER)]

    def get_throttles(self):
        classes = self.throttles.get(self.request.method)
        return [throttle() for throttle in classes] if classes is not None else super().get_throttles()

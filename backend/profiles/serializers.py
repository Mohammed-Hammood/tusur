from rest_framework import serializers

from images.serializers import ImageBriefSerializer

# [r] The following serializers for profiles.

class AuthorSerializer(serializers.Serializer):
    # [r] The author of something (post, comment, article). it's built from a User.

    id = serializers.IntegerField()
    handle = serializers.CharField(source="profile.handle")
    full_name = serializers.CharField(source="profile.full_name")
    avatar = ImageBriefSerializer(source="profile.avatar", allow_null=True)


class ProfileCardSerializer(serializers.Serializer):
    # [r] A profile in a list (the users list).

    id = serializers.IntegerField(source="user_id")
    handle = serializers.CharField()
    full_name = serializers.CharField()
    first_name = serializers.CharField()
    last_name = serializers.CharField()
    bio = serializers.CharField()
    avatar = ImageBriefSerializer(allow_null=True)


class ProfileSerializer(ProfileCardSerializer):
    # [r] A profile as anyone sees it

    patronymic = serializers.CharField()
    cover = ImageBriefSerializer(allow_null=True)
    settings = serializers.JSONField()
    created_at = serializers.DateTimeField()


class MyProfileSerializer(ProfileSerializer):
    # [r]the logged in user's own profile, with the private fields

    email = serializers.EmailField(source="user.email")
    is_email_verified = serializers.BooleanField(source="user.is_email_verified")
    is_staff = serializers.BooleanField(source="user.is_staff")
    is_superuser = serializers.BooleanField(source="user.is_superuser")
    gender = serializers.CharField()
    birthday = serializers.DateField(allow_null=True)
    edit_mode = serializers.BooleanField()
    next_handle_change = serializers.SerializerMethodField()

    def get_next_handle_change(self, obj) -> str | None:
        when = obj.next_handle_change()
        return serializers.DateTimeField().to_representation(when) if when else None


class ProfileUpdateSerializer(serializers.Serializer):
    first_name = serializers.CharField(max_length=150, allow_blank=True)
    last_name = serializers.CharField(max_length=150, allow_blank=True)
    patronymic = serializers.CharField(max_length=150, allow_blank=True)
    gender = serializers.ChoiceField(choices=("male", "female", ""))
    birthday = serializers.DateField(allow_null=True)
    bio = serializers.CharField(max_length=1000, allow_blank=True)
    avatar_id = serializers.IntegerField(allow_null=True)
    cover_id = serializers.IntegerField(allow_null=True)
    settings = serializers.DictField()
    edit_mode = serializers.BooleanField()


class HandleSerializer(serializers.Serializer):
    handle = serializers.CharField(min_length=3, max_length=30)


class ProfileFilterSerializer(serializers.Serializer):
    query = serializers.CharField(default="", allow_blank=True)
    order = serializers.ChoiceField(choices=("newest", "oldest"), default="newest")

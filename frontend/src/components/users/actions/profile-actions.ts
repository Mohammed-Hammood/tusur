import { request } from "@/shared/api/request";
import { Endpoints } from "@/shared/constants";
import type { ProfileTypes } from "@/shared/types";
import { toProfile, type BackendMyProfileT } from "@/shared/api/backend";

/** What the profile changes answer (it goes to `login`): the profile in the frontend's shape. */
export type ProfileUpdateResponse = {
  profile: ProfileTypes;
  token?: string;
  email_verified?: boolean;
};

const asUpdate = (me: BackendMyProfileT): ProfileUpdateResponse => ({
  profile: toProfile(me),
  email_verified: me.is_email_verified,
});

/** PATCH /profiles/me: changes some fields of the profile of the logged in user. */
const patchProfile = async (changes: object, token: string | null) =>
  asUpdate(await request<BackendMyProfileT>(Endpoints.myProfile, { method: "PATCH", body: changes, token }));

/** Changes the password (the other logins of the user end). */
export const changePassword = (
  data: { old_password: string; new_password: string },
  token: string | null,
) =>
  request<void>(Endpoints.accountsPassword, {
    method: "PUT",
    body: { current_password: data.old_password, new_password: data.new_password },
    token,
  });

export const updateProfileGeneral = (
  data: {
    first_name: string;
    last_name: string;
    patronymic: string;
    description: string;
    birthday: string | null;
    gender: string;
    is_quote_visible: boolean;
  },
  token: string | null,
) =>
  patchProfile(
    {
      first_name: data.first_name,
      last_name: data.last_name,
      patronymic: data.patronymic,
      bio: data.description,
      birthday: data.birthday || null,
      // the form has "not selected"; the API keeps "" for it
      gender: data.gender === "male" || data.gender === "female" ? data.gender : "",
      show_quote: data.is_quote_visible,
    },
    token,
  );

/** Changes the email (the current password confirms it). The new email must be verified again. */
export const updateUserEmail = async (data: { email: string; password: string }, token: string | null) =>
  asUpdate(await request<BackendMyProfileT>(Endpoints.accountsEmail, { method: "PUT", body: data, token }));

/** Changes the handle (the address of the profile page). */
export const updateProfileDomain = async (data: { domain: string }, token: string | null) =>
  asUpdate(await request<BackendMyProfileT>(Endpoints.myHandle, { method: "PUT", body: { handle: data.domain }, token }));

/** Saves which part of the cover stays visible: 0 top, 1 center, 2 bottom. */
export const updateCoverPosition = (position: number, token: string | null) =>
  patchProfile({ cover_position_y: position }, token);

/** Shows or hides the edit buttons of the profile page. */
export const updateProfileEditMode = (editMode: boolean, token: string | null) =>
  patchProfile({ edit_mode: editMode }, token);

/** The photo of the profile, or its cover. */
export type ProfileImageKind = "image" | "background_image";

/**
 * Sets the photo (`avatar_id`) or the cover (`cover_id`) of the profile.
 * The image must be one of the gallery or one the user uploaded. Answers what `login` takes.
 */
export const updateProfileImage = (kind: ProfileImageKind, imageId: number, token: string | null) =>
  patchProfile(kind === "image" ? { avatar_id: imageId } : { cover_id: imageId }, token);

import { request } from "@/shared/api/request"
import { Endpoints } from "@/shared/constants"

/** What the API needs to delete the account: the password of the user. */
export type DeleteAccountInput = { password: string }

/** Deletes the account of the logged in user (POST /accounts/delete-account, 204). A wrong password throws. */
export const deleteAccount = (input: DeleteAccountInput, token: string | null) =>
    request<void>(Endpoints.accountsDelete, { method: "POST", body: input, token })

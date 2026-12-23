import { request } from "@/shared/api/request"
import { Endpoints } from "@/shared/constants"

/** Checks the code the visitor typed (POST /accounts/email/verify, 204). A wrong code throws an `ApiError`. */
export const verifyEmail = (code: string, token: string | null) =>
    request<void>(Endpoints.emailVerify, { method: "POST", body: { code }, token })

/** Asks the API to send a new code to the email of the visitor. */
export const resendVerificationCode = (token: string | null) =>
    request<void>(Endpoints.emailSendCode, { method: "POST", token })

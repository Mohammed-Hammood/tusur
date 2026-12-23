"use client"
import { useEffect, useRef, useState, type FormEvent } from "react"
import { useTranslation } from "react-i18next"
import { useMutation } from "@tanstack/react-query"
import { toast } from "react-toastify"
import { RiLoader4Line, RiMailCheckLine } from "react-icons/ri"
import { useApiErrorHandler, useAuth } from "@/components/shared/hooks"
import { Button, Input, Label } from "@/components/shared/shadcn-ui"
import { useAuthStore } from "@/shared/store"
import { resendVerificationCode, verifyEmail } from "../actions"
import { USERS_NAMESPACE } from "./users-namespace"

/** The code the server sends is 5 to 10 characters long. */
const CODE_MIN = 5
const CODE_MAX = 10
/** Seconds before a new code can be requested. */
const RESEND_SECONDS = 60

/**
 * Email verification, inside the "Email" section of the account settings (it used to be the /verification page).
 * "Verify your email" opens the code field; "Resend" asks for a new code and then waits a minute.
 * On success the auth store is updated, so the section's badge turns to "Verified" and this form goes away.
 */
export function EmailVerificationForm({ email }: { email: string }) {
    const { t, i18n } = useTranslation(USERS_NAMESPACE)
    const { token } = useAuth()
    const handleError = useApiErrorHandler()
    const setEmailVerification = useAuthStore(state => state.setEmailVerification)

    const [open, setOpen] = useState(false)
    const [code, setCode] = useState("")
    const [touched, setTouched] = useState(false)
    const [codeSent, setCodeSent] = useState(false)
    const [resendSeconds, setResendSeconds] = useState(0)
    const input = useRef<HTMLInputElement>(null)

    // POST = check the code. A failed request shows a toast (handleError).
    const verify = useMutation({
        mutationKey: ["users", "email-verification", "verify"],
        mutationFn: (value: string) => verifyEmail(value, token),
        retry: 0,
        onSuccess: (): void => {
            toast.success(t("verification_done"), { position: "top-center", rtl: i18n.dir() === "rtl" })
            setEmailVerification(true)
        },
        onError: handleError,
    })

    // a new code to the email
    const resendCode = useMutation({
        mutationKey: ["users", "email-verification", "resend"],
        mutationFn: () => resendVerificationCode(token),
        retry: 0,
        onSuccess: (): void => {
            setCodeSent(true)
            setResendSeconds(RESEND_SECONDS)
        },
        onError: handleError,
    })

    const verifying = verify.isPending
    const resending = resendCode.isPending
    const loading = verifying || resending

    useEffect(() => {
        if (resendSeconds <= 0) return
        const id = setTimeout(() => setResendSeconds(seconds => seconds - 1), 1000)
        return () => clearTimeout(id)
    }, [resendSeconds])

    // the field gets the focus when the form opens
    useEffect(() => {
        if (open) input.current?.focus()
    }, [open])

    const trimmed = code.trim()
    const codeIsValid = trimmed.length >= CODE_MIN && trimmed.length <= CODE_MAX
    const showError = touched && !codeIsValid

    const submit = (e: FormEvent) => {
        e.preventDefault()
        if (loading) return
        setTouched(true)
        if (!codeIsValid) {
            input.current?.focus()
            return
        }
        setCodeSent(false)
        verify.mutate(trimmed)
    }

    const resend = () => {
        if (loading || resendSeconds > 0) return
        resendCode.mutate()
    }

    if (!open) {
        return (
            <Button type="button" variant="outline" className="w-fit gap-2" onClick={() => setOpen(true)}>
                <RiMailCheckLine aria-hidden /> {t("verify_email")}
            </Button>
        )
    }

    return (
        <form onSubmit={submit} noValidate aria-busy={loading} className="flex flex-col gap-3 rounded-md border p-3">
            <p className="text-sm">{t("verification_sent_to", { email })}</p>

            <div className="flex flex-col gap-1.5">
                <Label htmlFor="verification-code">{t("verification_code_label")}</Label>
                <Input
                    id="verification-code"
                    ref={input}
                    value={code}
                    // a pasted code often has spaces around it
                    onChange={e => setCode(e.target.value.replace(/\s/g, ""))}
                    maxLength={CODE_MAX}
                    placeholder={t("verification_code_placeholder")}
                    autoComplete="one-time-code"
                    disabled={loading}
                    aria-invalid={showError || undefined}
                    aria-describedby={showError ? "verification-code-error" : undefined}
                    dir="ltr"
                    className="max-w-xs text-center text-lg tracking-widest aria-[invalid]:outline-destructive"
                />
                {showError && (
                    <p id="verification-code-error" role="alert" className="text-xs text-destructive">
                        {t("verification_code_length", { min: CODE_MIN, max: CODE_MAX })}
                    </p>
                )}
                {codeSent && !showError && (
                    <p role="status" className="text-xs text-muted-foreground">{t("verification_code_sent")}</p>
                )}
            </div>

            {/* buttons at the start of the row (README §1.5) */}
            <div className="flex flex-wrap gap-2">
                <Button type="submit" className="gap-2" disabled={loading}>
                    {verifying && <RiLoader4Line aria-hidden className="animate-spin" />}
                    {t("verification_verify")}
                </Button>
                <Button type="button" variant="secondary" className="gap-2" onClick={resend} disabled={loading || resendSeconds > 0}>
                    {resending && <RiLoader4Line aria-hidden className="animate-spin" />}
                    {resendSeconds > 0 ? t("verification_resend_in", { seconds: resendSeconds }) : t("verification_resend")}
                </Button>
            </div>
        </form>
    )
}

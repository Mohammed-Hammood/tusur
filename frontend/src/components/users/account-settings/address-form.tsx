"use client";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, Input, Label } from "@/components/shared/shadcn-ui";
import { updateProfileDomain } from "../actions";
import { getDate } from "@/shared/lib";
import type { ProfileTypes } from "@/shared/types";
import { AuthField } from "@/components/shared/auth-field";
import { USERS_NAMESPACE } from "./users-namespace";
import { FormAlert, SubmitButton } from "./form-parts";
import { ProfileDomainSchema, type ProfileDomainT } from "./model";
import { useProfileMutation } from "./use-profile-mutation";
import { useAuth } from "@/components/shared/hooks";

/** The profile URL can be changed once every 3 months. */
const DOMAIN_COOLDOWN_MS = 90 * 24 * 60 * 60 * 1000;

const RULES = [
    "profile_url_rule_unique",
    "profile_url_rule_length",
    "profile_url_rule_characters",
    "profile_url_rule_cooldown",
] as const;

type Props = {
    profile: ProfileTypes;
    onClose: () => void;
};

export function AddressForm({ profile, onClose }: Props) {
    const { token } = useAuth();
    const { t } = useTranslation(USERS_NAMESPACE);

    const lastUpdated = new Date(profile.domain_last_updated).getTime();
    // the time the form was opened (render must not read the clock)
    const [openedAt] = useState(Date.now);
    const canBeChanged = Number.isNaN(lastUpdated) || openedAt - lastUpdated >= DOMAIN_COOLDOWN_MS;

    const form = useForm<ProfileDomainT>({
        resolver: zodResolver(ProfileDomainSchema),
        defaultValues: { domain: profile.domain || "" },
    });

    const { mutate, isPending, errorKey } = useProfileMutation({
        name: "domain",
        request: (values: ProfileDomainT) => updateProfileDomain(values, token),
        onClose,
    });

    const origin = typeof window === "undefined" ? "" : window.location.origin;
    const domain = useWatch({ control: form.control, name: "domain" }).trim();

    return (
        <Form {...form}>
            <form
                onSubmit={form.handleSubmit((values) => mutate(values))}
                noValidate
                aria-busy={isPending}
                className="space-y-4"
            >
                <FormAlert errorKey={errorKey} />

                <div className="space-y-1.5">
                    <Label htmlFor="profile-url-preview">{t("profile_url_preview")}</Label>
                    <Input
                        id="profile-url-preview"
                        readOnly
                        dir="ltr"
                        value={`${origin}/profile/${domain}`}
                    />
                </div>

                {canBeChanged ? (
                    <>
                        <div className="space-y-2 text-sm text-muted-foreground">
                            <p className="font-medium text-foreground">{t("profile_url_rules_title")}</p>
                            <ul className="list-disc space-y-1 ps-5">
                                {RULES.map((rule) => (
                                    <li key={rule}>{t(rule)}</li>
                                ))}
                            </ul>
                        </div>
                        <AuthField
                            control={form.control}
                            name="domain"
                            label="profile_url"
                            placeholder="profile_url_placeholder"
                            maxLength={30}
                            disabled={isPending}
                            ns={USERS_NAMESPACE}
                        />
                        <SubmitButton isLoading={isPending} />
                    </>
                ) : (
                    <div className="space-y-1 rounded-md border bg-muted/40 p-3 text-sm">
                        <p>{t("profile_url_locked")}</p>
                        <p className="text-muted-foreground">
                            {t("profile_url_last_changed")}: {getDate(profile.domain_last_updated).fullDate}
                        </p>
                    </div>
                )}
            </form>
        </Form>
    );
}

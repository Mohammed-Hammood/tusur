"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form } from "@/components/shared/shadcn-ui";
import { updateUserEmail } from "../actions";
import type { ProfileTypes } from "@/shared/types";
import { AuthField } from "@/components/shared/auth-field";
import { USERS_NAMESPACE } from "./users-namespace";
import { FormAlert, SubmitButton } from "./form-parts";
import { ProfileEmailSchema, type ProfileEmailT } from "./model";
import { useProfileMutation } from "../hooks/use-profile-mutation";
import { useAuth } from "@/components/shared/hooks";

type Props = {
    profile: ProfileTypes;
    onClose: () => void;
};

export function EmailForm({ profile, onClose }: Props) {
    const { token } = useAuth();
    const form = useForm<ProfileEmailT>({
        resolver: zodResolver(ProfileEmailSchema),
        defaultValues: { email: profile.user.email || "", password: "" },
    });

    const { mutate, isPending, errorKey } = useProfileMutation({
        name: "email",
        request: (values: ProfileEmailT) => updateUserEmail(values, token),
        onClose,
    });

    return (
        <Form {...form}>
            <form
                onSubmit={form.handleSubmit((values) => mutate(values))}
                noValidate
                aria-busy={isPending}
                className="space-y-4"
            >
                <FormAlert errorKey={errorKey} />
                <AuthField
                    control={form.control}
                    name="email"
                    label="email"
                    placeholder="email_placeholder"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    maxLength={250}
                    disabled={isPending}
                    ns={USERS_NAMESPACE}
                />
                {/* the API asks for the password to change the email */}
                <AuthField
                    control={form.control}
                    name="password"
                    label="current_password"
                    type="password"
                    autoComplete="current-password"
                    maxLength={128}
                    disabled={isPending}
                    ns={USERS_NAMESPACE}
                />
                <SubmitButton isLoading={isPending} />
            </form>
        </Form>
    );
}

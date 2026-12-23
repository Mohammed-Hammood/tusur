"use client";
import Link from "next/link";
import { useTranslation, Trans } from "react-i18next";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
    Switch,
    Textarea,
} from "@/components/shared/shadcn-ui";
import { updateProfileGeneral } from "../actions";
import { AppRoutes } from "@/shared/routes";
import type { ProfileTypes } from "@/shared/types";
import { AuthField, AuthFieldMessage } from "@/components/shared/auth-field";
import { USERS_NAMESPACE } from "./users-namespace";
import { FormAlert, SubmitButton } from "./form-parts";
import { GENDERS, ProfileGeneralSchema, type ProfileGeneralT } from "./model";
import { useProfileMutation } from "../hooks/use-profile-mutation";
import { useAuth } from "@/components/shared/hooks";

type Props = {
    profile: ProfileTypes;
    onClose: () => void;
};

export function GeneralForm({ profile, onClose }: Props) {
    const { token } = useAuth();
    const { t } = useTranslation(USERS_NAMESPACE);

    const form = useForm<ProfileGeneralT>({
        resolver: zodResolver(ProfileGeneralSchema),
        defaultValues: {
            first_name: profile.first_name || "",
            patronymic: profile.patronymic || "",
            last_name: profile.last_name || "",
            birthday: profile.birthday?.slice(0, 10) || "",
            description: profile.description || "",
            gender: GENDERS.find((gender) => gender === profile.gender) ?? "not selected",
            is_quote_visible: Boolean(profile.is_quote_visible),
        },
    });

    const { mutate, isPending, errorKey } = useProfileMutation({
        name: "general",
        request: (values: ProfileGeneralT) =>
            updateProfileGeneral({
                ...values,
                birthday: values.birthday || null,
            }, token),
        onClose,
    });

    const isQuoteVisible = form.watch("is_quote_visible");

    return (
        <Form {...form}>
            <form
                onSubmit={form.handleSubmit((values) => mutate(values))}
                noValidate
                aria-busy={isPending}
                className="space-y-4"
            >
                <FormAlert errorKey={errorKey} />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <AuthField
                        control={form.control}
                        name="first_name"
                        label="first_name"
                        autoComplete="given-name"
                        maxLength={25}
                        disabled={isPending}
                        ns={USERS_NAMESPACE}
                    />
                    <AuthField
                        control={form.control}
                        name="last_name"
                        label="last_name"
                        autoComplete="family-name"
                        maxLength={25}
                        disabled={isPending}
                        ns={USERS_NAMESPACE}
                    />
                </div>
                <AuthField
                    control={form.control}
                    name="patronymic"
                    label="patronymic"
                    maxLength={25}
                    disabled={isPending}
                    ns={USERS_NAMESPACE}
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <AuthField
                        control={form.control}
                        name="birthday"
                        label="birthday"
                        type="date"
                        autoComplete="bday"
                        disabled={isPending}
                        ns={USERS_NAMESPACE}
                    />
                    <FormField
                        control={form.control}
                        name="gender"
                        render={({ field }) => (
                            <FormItem className="space-y-1.5">
                                <FormLabel>{t("gender")}</FormLabel>
                                <Select value={field.value} onValueChange={field.onChange} disabled={isPending}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {GENDERS.map((gender) => (
                                            <SelectItem key={gender} value={gender}>
                                                {t(`gender_${gender.replace(" ", "_")}`)}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <AuthFieldMessage ns={USERS_NAMESPACE} />
                            </FormItem>
                        )}
                    />
                </div>

                <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                        <FormItem className="space-y-1.5">
                            <FormLabel>{t("bio")}</FormLabel>
                            <FormControl>
                                <Textarea
                                    {...field}
                                    rows={4}
                                    maxLength={1000}
                                    placeholder={t("bio_placeholder")}
                                    disabled={isPending}
                                />
                            </FormControl>
                            <AuthFieldMessage ns={USERS_NAMESPACE} />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="is_quote_visible"
                    render={({ field }) => (
                        <FormItem className="space-y-2 rounded-md border p-3">
                            <div className="flex items-center justify-between gap-3">
                                <FormLabel className="cursor-pointer">{t("show_quote_on_profile")}</FormLabel>
                                <FormControl>
                                    <Switch
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                        disabled={isPending}
                                    />
                                </FormControl>
                            </div>
                            {isQuoteVisible && (
                                <p className="text-sm text-muted-foreground">
                                    <Trans
                                        i18nKey="quote_pin_hint"
                                        ns={USERS_NAMESPACE}
                                        components={{
                                            quotes: <Link href={AppRoutes.quotes} className="underline underline-offset-4" />,
                                        }}
                                    />
                                </p>
                            )}
                        </FormItem>
                    )}
                />

                <SubmitButton isLoading={isPending} />
            </form>
        </Form>
    );
}

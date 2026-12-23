"use client";
import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, Input, Label } from "@/components/shared/shadcn-ui";

export type Game3XAddGroupFormPropsT = {
    onClose: () => void;
};

/** Create a group or join one. Texts live in 3x.json. */
export function Game3XAddGroupForm({ onClose }: Game3XAddGroupFormPropsT): JSX.Element {
    const { t } = useTranslation("3x");
    const [groupName, setGroupName] = useState<string>("");
    const [yourName, setYourName] = useState<string>("");
    const groupId = useId();
    const nameId = useId();

    return (
        <div className="flex flex-col gap-3 p-2">
            <div className="flex flex-col gap-2">
                <Label htmlFor={groupId}>{t("group_name")}</Label>
                <Input id={groupId} value={groupName} onChange={(e) => setGroupName(e.target.value)} />
            </div>
            <div className="flex flex-col gap-2">
                <Label htmlFor={nameId}>{t("your_name")}</Label>
                <Input id={nameId} value={yourName} onChange={(e) => setYourName(e.target.value)} />
            </div>
            <div className="flex">
                <Button onClick={onClose} type="button">
                    {t("close")}
                </Button>
            </div>
        </div>
    );
}

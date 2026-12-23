import type { ReactNode } from "react"

type NewsMessageProps = {
    title: string
    description: string
    action?: ReactNode
}

/** Empty and error states: what happened and what to do next. */
export function NewsMessage({ title, description, action }: NewsMessageProps) {
    return (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-card p-6 text-center text-card-foreground">
            <p className="font-medium">{title}</p>
            <p className="text-sm text-muted-foreground">{description}</p>
            {action}
        </div>
    )
}

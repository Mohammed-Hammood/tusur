'use client';
import { useMemo } from 'react';
import { I18nextProvider } from 'react-i18next';
import { initTranslations } from '@/shared/i18n';
import { createInstance } from 'i18next';

type Props = {
    locale: LocaleT,
    children: React.ReactNode,
    namespaces?: string[],
    resources?: any,
}

export function TranslationsProvider({ children, locale, namespaces = ['common'], resources }: Props) {
    // One instance per locale (not per render), initialised synchronously
    // from the resources the server already loaded. Without this the new
    // instance loads its JSON asynchronously and the UI keeps the old
    // language until a hard refresh.
    const i18n = useMemo(() => {
        const instance = createInstance();
        initTranslations(locale, namespaces, instance, resources);
        return instance;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [locale, namespaces.join(',')]);

    return <I18nextProvider i18n={i18n}>
        {children}
        </I18nextProvider>;
}
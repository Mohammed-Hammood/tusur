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
    // A string, so a new array with the same namespaces doesn't create a new instance.
    const namespacesKey = namespaces.join(',');
    const i18n = useMemo(() => {
        const instance = createInstance();
        initTranslations(locale, namespacesKey.split(','), instance, resources);
        return instance;
        // `resources` is left out on purpose: it is the server's copy for this locale, a new object on every render.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [locale, namespacesKey]);

    return <I18nextProvider i18n={i18n}>
        {children}
        </I18nextProvider>;
}
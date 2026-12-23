import { createPersistedStore } from "@/shared/lib/persisted-store";
import { EMPTY_FIELDS, QR_HISTORY_LIMIT, QR_STUDIO_DEFAULT_STYLE } from "../constants";
import { fieldsFromParsed, parsePayload } from "../lib/payload";
import { repairQrStudioData, repairQrStyle, type QrStudioStorageT } from "../lib/saved-data";
import type { QrFields, QrHistoryItem, QrKind, QrStudioStyleT, QrTab } from "../types";

interface QrStudioState {
    /** False until the saved look is read on the client. */
    ready: boolean;
    tab: QrTab;
    kind: QrKind;
    fields: QrFields;
    /** The look of the codes: the only thing saved on the device. */
    style: QrStudioStyleT;
    /** "Recent": not saved on purpose (scanned codes can hold Wi-Fi passwords), it is gone when the page closes. */
    history: QrHistoryItem[];
    load: () => void;
    setTab: (tab: QrTab) => void;
    setKind: (kind: QrKind) => void;
    setFields: (patch: Partial<QrFields>) => void;
    clearFields: () => void;
    setStyle: (patch: Partial<QrStudioStyleT>) => void;
    resetStyle: () => void;
    addHistory: (item: Omit<QrHistoryItem, "id" | "at">) => void;
    /** Opens a code of "Recent" in the "Create" tab. */
    openInCreate: (text: string) => void;
    clearHistory: () => void;
}

/** QR Studio: only `style` is saved on this device (under `wot:qr-studio`), see `createPersistedStore`. */
export const useQrStudioStore = createPersistedStore<QrStudioState, QrStudioStorageT>((set, _get, api) => ({
    ready: false,
    tab: "create",
    kind: "url",
    fields: EMPTY_FIELDS,
    style: QR_STUDIO_DEFAULT_STYLE,
    history: [],
    load: () => {
        if (api.persist.hasHydrated()) set({ ready: true });
        else void Promise.resolve(api.persist.rehydrate()).then(() => set({ ready: true }));
    },
    setTab: (tab) => set({ tab }),
    setKind: (kind) => set({ kind }),
    setFields: (patch) => set((state) => ({ fields: { ...state.fields, ...patch } })),
    clearFields: () => set({ fields: EMPTY_FIELDS }),
    setStyle: (patch) => set((state) => ({ style: repairQrStyle({ ...state.style, ...patch }) })),
    resetStyle: () => set({ style: QR_STUDIO_DEFAULT_STYLE }),
    addHistory: (item) =>
        set((state) => {
            // the same code twice in a row (e.g. the camera reads it again) is one line
            const last = state.history[0];
            if (last && last.text === item.text && last.source === item.source) return state;
            return { history: [{ ...item, id: crypto.randomUUID(), at: Date.now() }, ...state.history].slice(0, QR_HISTORY_LIMIT) };
        }),
    openInCreate: (text) => {
        const { kind, fields } = fieldsFromParsed(parsePayload(text));
        set({ tab: "create", kind, fields: { ...EMPTY_FIELDS, ...fields } });
    },
    clearHistory: () => set({ history: [] }),
}), {
    name: "qr-studio",
    version: 1,
    save: ({ style }) => ({ style }),
    repair: repairQrStudioData,
});

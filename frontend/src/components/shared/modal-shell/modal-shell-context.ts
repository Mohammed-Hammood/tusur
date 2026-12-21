"use client";
import { createContext } from "react";
import type { ModalShellContextT } from "./modal-shell-types";

export const ModalShellContext = createContext<ModalShellContextT | null>(null);

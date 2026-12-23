"use client";

import { useMemo } from "react";
import { analyzePassword } from "../lib/analyze-password";

export const usePasswordAnalysis = (password: string, minLength: number) =>
    useMemo(() => analyzePassword(password, minLength), [password, minLength]);

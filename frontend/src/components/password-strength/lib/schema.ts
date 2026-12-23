import { z } from "zod";
import { MIN_LENGTH_LIMITS } from "../constants";

export const settingsSchema = z.object({
    minLength: z.number().int().min(MIN_LENGTH_LIMITS.min).max(MIN_LENGTH_LIMITS.max),
    checkBreaches: z.boolean(),
});

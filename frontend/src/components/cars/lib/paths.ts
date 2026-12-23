import { AppRoutes } from "@/shared/routes"
import type { CarCompanyId } from "../types"

/** Path of a company's page, without the language: the one place that knows it. */
export const companyPath = (id: CarCompanyId) => AppRoutes.car_company(id)

/** Path of a car's page, without the language. */
export const carPath = (id: string) => AppRoutes.car(id)

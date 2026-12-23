import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { cities } from "./cities-data";

// url_countries = "https://countriesnow.space/api/v0.1/countries";

export async function GET(req: NextRequest) {


    return NextResponse.json({
        ok: true,
        status: 200,
        data: cities,
    })
}
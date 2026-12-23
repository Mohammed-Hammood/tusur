import { type NextRequest, NextResponse } from "next/server";


export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);

    const city = searchParams.get("city");
    const country = searchParams.get("country");
    const method = searchParams.get("method");
    const date = searchParams.get("date");
    let data: any = null


    try {
        const url = `https://api.aladhan.com/v1/timingsByCity?city=${city}&date=${date}&country=${country}&method=${method}`;
        const req = await fetch(url, {
            method: 'GET',
            headers: {
                'origin': 'https://api.aladhan.com',
                'Host': 'api.aladhan.com',
            }
        })
        const res = await req.json()
        data = res.data

    }
    catch (e) {
        return NextResponse.json({
            ok: false,
            data,
            e,
            error: "City not found",
            status: 500,
        })
    }
    return NextResponse.json({
        ok: true,
        data,
        status: 200,
    })
}
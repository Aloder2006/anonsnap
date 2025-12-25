import { NextResponse } from 'next/server'
import { generateSignature } from '@/lib/cloudinary'

export async function POST(request: Request) {
    try {
        const body = await request.json()
        const { paramsToSign } = body

        const signature = generateSignature(paramsToSign)

        return NextResponse.json({ signature })
    } catch (error) {
        console.error('Error generating signature:', error)
        return NextResponse.json(
            { error: 'Failed to generate signature' },
            { status: 500 }
        )
    }
}

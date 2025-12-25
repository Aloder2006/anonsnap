import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
    try {
        const { recipientId } = await request.json()

        // Get IP address from request
        const forwarded = request.headers.get('x-forwarded-for')
        const ip = forwarded ? forwarded.split(',')[0] :
            request.headers.get('x-real-ip') ||
            'unknown'

        const supabase = await createClient()

        // Record the upload attempt
        const { error } = await supabase
            .rpc('record_upload', {
                p_ip_address: ip,
                p_recipient_id: recipientId
            })

        if (error) {
            console.error('Error recording upload:', error)
            return NextResponse.json(
                { success: false, error: error.message },
                { status: 500 }
            )
        }

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Record upload error:', error)
        return NextResponse.json(
            { error: 'Failed to record upload' },
            { status: 500 }
        )
    }
}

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

        // Check if this IP can upload to this recipient today
        const { data, error } = await supabase
            .rpc('can_upload_today', {
                p_ip_address: ip,
                p_recipient_id: recipientId
            })

        if (error) {
            console.error('Error checking rate limit:', error)
            return NextResponse.json(
                { canUpload: true }, // Allow upload on error (fail open)
                { status: 200 }
            )
        }

        return NextResponse.json({
            canUpload: data,
            message: data
                ? 'You can upload an image'
                : 'You have already sent an image to this user today. Try again tomorrow!'
        })
    } catch (error) {
        console.error('Rate limit check error:', error)
        return NextResponse.json(
            { error: 'Failed to check rate limit' },
            { status: 500 }
        )
    }
}

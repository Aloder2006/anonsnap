import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
    try {
        const { newUsername, isOnboarding = false } = await request.json()

        // Validate username format
        const usernameRegex = /^[a-z0-9]{3,20}$/
        if (!usernameRegex.test(newUsername)) {
            return NextResponse.json(
                {
                    success: false,
                    error: 'Username must be 3-20 characters long and contain only lowercase letters and numbers'
                },
                { status: 400 }
            )
        }

        const supabase = await createClient()

        // Get current user
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
            return NextResponse.json(
                { success: false, error: 'Not authenticated' },
                { status: 401 }
            )
        }

        // Get user's profile
        const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('user_id', user.id)
            .single()

        if (!profile) {
            return NextResponse.json(
                { success: false, error: 'Profile not found' },
                { status: 404 }
            )
        }

        // Check if username is already taken (and it's not the user's current username)
        const { data: existingUser } = await supabase
            .from('profiles')
            .select('id')
            .eq('username', newUsername)
            .single()

        if (existingUser && existingUser.id !== profile.id) {
            return NextResponse.json(
                { success: false, error: 'Username is already taken' },
                { status: 400 }
            )
        }

        // Check cooldown period (skip if onboarding)
        if (!isOnboarding) {
            const { data: canChange } = await supabase
                .rpc('can_change_username', { p_user_id: user.id })

            if (!canChange) {
                return NextResponse.json(
                    {
                        success: false,
                        error: 'You can only change your username once every 30 days'
                    },
                    { status: 400 }
                )
            }
        }

        // Update username and set has_set_username flag
        const { error } = await supabase
            .from('profiles')
            .update({
                username: newUsername,
                username_updated_at: new Date().toISOString(),
                has_set_username: true
            })
            .eq('user_id', user.id)

        if (error) {
            return NextResponse.json(
                { success: false, error: error.message },
                { status: 500 }
            )
        }

        return NextResponse.json({
            success: true,
            username: newUsername
        })
    } catch (error) {
        console.error('Update username error:', error)
        return NextResponse.json(
            { error: 'Failed to update username' },
            { status: 500 }
        )
    }
}

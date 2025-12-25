import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import UsernameForm from '@/components/UsernameForm'

export default async function OnboardingPage() {
    const supabase = await createClient()

    // Get current user
    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        redirect('/auth/login')
    }

    // Get user profile
    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single()

    if (!profile) {
        redirect('/auth/login')
    }

    // If user has already set username, redirect to dashboard
    if (profile.has_set_username) {
        redirect('/dashboard')
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-secondary/10 flex items-center justify-center p-4">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <CardTitle className="text-3xl font-bold">Welcome to AnonSnap! 🎉</CardTitle>
                    <CardDescription>
                        Choose your unique username to get started
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="mb-6 p-4 bg-primary/10 rounded-lg">
                        <p className="text-sm text-center">
                            Your current username: <span className="font-bold">@{profile.username}</span>
                        </p>
                        <p className="text-xs text-muted-foreground text-center mt-2">
                            This was auto-generated. You can change it now or keep it.
                        </p>
                    </div>

                    <UsernameForm
                        currentUsername={profile.username}
                        canChange={true}
                        daysUntilChange={0}
                        isOnboarding={true}
                    />
                </CardContent>
            </Card>
        </div>
    )
}

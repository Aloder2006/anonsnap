import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import UsernameForm from '@/components/UsernameForm'

export default async function SettingsPage() {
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

    // Check if user can change username
    const { data: canChange } = await supabase
        .rpc('can_change_username', { p_user_id: user.id })

    // Calculate days until next change
    let daysUntilChange = 0
    if (profile.username_updated_at && !canChange) {
        const lastUpdate = new Date(profile.username_updated_at)
        const nextChange = new Date(lastUpdate.getTime() + 30 * 24 * 60 * 60 * 1000)
        const now = new Date()
        daysUntilChange = Math.ceil((nextChange.getTime() - now.getTime()) / (24 * 60 * 60 * 1000))
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
            <div className="container mx-auto px-4 py-8 max-w-2xl">
                {/* Back Button */}
                <Link href="/dashboard">
                    <Button variant="ghost" className="mb-6">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Dashboard
                    </Button>
                </Link>

                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold mb-2">Settings</h1>
                    <p className="text-muted-foreground">
                        Manage your account settings
                    </p>
                </div>

                {/* Username Settings Card */}
                <Card>
                    <CardHeader>
                        <CardTitle>Change Username</CardTitle>
                        <CardDescription>
                            Update your username. You can change it once every 30 days.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <UsernameForm
                            currentUsername={profile.username}
                            canChange={canChange || false}
                            daysUntilChange={daysUntilChange}
                        />
                    </CardContent>
                </Card>

                {/* Account Info Card */}
                <Card className="mt-6">
                    <CardHeader>
                        <CardTitle>Account Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <p className="text-sm text-muted-foreground">Email</p>
                            <p className="font-medium">{user.email}</p>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Current Username</p>
                            <p className="font-medium">@{profile.username}</p>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Profile Link</p>
                            <p className="font-medium text-primary">
                                {process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/{profile.username}
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}

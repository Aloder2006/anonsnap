import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ImageGrid from '@/components/ImageGrid'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Share2, LogOut, Settings } from 'lucide-react'
import CopyButton from '@/components/CopyButton'
import Link from 'next/link'

export default async function DashboardPage() {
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

    // Redirect to onboarding if user hasn't set their username yet
    if (!profile.has_set_username) {
        redirect('/onboarding')
    }

    // Get received messages
    const { data: messages } = await supabase
        .from('messages')
        .select('*')
        .eq('recipient_id', profile.id)
        .order('created_at', { ascending: false })

    const profileUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/${profile.username}`

    const handleSignOut = async () => {
        'use server'
        const supabase = await createClient()
        await supabase.auth.signOut()
        redirect('/auth/login')
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
            <div className="container mx-auto px-4 py-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold mb-2">Your Dashboard</h1>
                        <p className="text-muted-foreground">
                            Welcome back, <span className="font-medium">@{profile.username}</span>
                        </p>
                    </div>

                    <div className="flex gap-2">
                        <Link href="/dashboard/settings">
                            <Button variant="outline">
                                <Settings className="w-4 h-4 mr-2" />
                                Settings
                            </Button>
                        </Link>
                        <form action={handleSignOut}>
                            <Button variant="outline" type="submit">
                                <LogOut className="w-4 h-4 mr-2" />
                                Sign Out
                            </Button>
                        </form>
                    </div>
                </div>

                {/* Share Card */}
                <Card className="mb-8 border-2 border-primary/20 bg-gradient-to-r from-primary/5 to-primary/10">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Share2 className="w-5 h-5" />
                            Your Profile Link
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex gap-3">
                            <input
                                type="text"
                                value={profileUrl}
                                readOnly
                                className="flex-1 px-4 py-2 bg-background border rounded-md text-sm"
                            />
                            <CopyButton text={profileUrl} />
                        </div>
                        <p className="text-sm text-muted-foreground mt-3">
                            Share this link to receive anonymous images from anyone
                        </p>
                    </CardContent>
                </Card>

                {/* Stats */}
                <div className="mb-6">
                    <h2 className="text-xl font-semibold mb-4">
                        Received Images ({messages?.length || 0})
                    </h2>
                </div>

                {/* Image Grid */}
                <ImageGrid initialMessages={messages || []} />
            </div>
        </div>
    )
}

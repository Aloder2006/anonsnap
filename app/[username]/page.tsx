import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ImageUpload from '@/components/ImageUpload'

interface PageProps {
    params: Promise<{
        username: string
    }>
}

export default async function UserProfilePage({ params }: PageProps) {
    const { username } = await params
    const supabase = await createClient()

    // Find user by username
    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', username)
        .single()

    if (!profile) {
        notFound()
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 flex items-center justify-center p-4">
            <div className="w-full max-w-4xl">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="inline-block mb-4">
                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-3xl font-bold text-primary-foreground shadow-lg">
                            {username.charAt(0).toUpperCase()}
                        </div>
                    </div>
                    <h1 className="text-4xl font-bold mb-2">
                        @{username}
                    </h1>
                    <p className="text-lg text-muted-foreground">
                        Send me an anonymous image
                    </p>
                </div>

                {/* Upload Component */}
                <ImageUpload recipientUsername={username} recipientId={profile.id} />

                {/* Footer */}
                <div className="text-center mt-8">
                    <p className="text-sm text-muted-foreground">
                        Powered by{' '}
                        <span className="font-semibold text-primary">AnonSnap</span>
                    </p>
                </div>
            </div>
        </div>
    )
}

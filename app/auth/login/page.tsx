import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import GoogleSignInButton from '@/components/GoogleSignInButton'

export default function LoginPage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-secondary/10 flex items-center justify-center p-4">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <CardTitle className="text-3xl font-bold">Welcome Back</CardTitle>
                    <CardDescription>Sign in to access your anonymous image inbox</CardDescription>
                </CardHeader>
                <CardContent>
                    <GoogleSignInButton />

                    <p className="text-center text-sm text-muted-foreground mt-6">
                        By signing in, you agree to our Terms of Service and Privacy Policy
                    </p>
                </CardContent>
            </Card>
        </div>
    )
}

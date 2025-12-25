import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowRight, Shield, Zap, Users } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center">
          {/* Logo/Brand */}
          <div className="mb-8">
            <h1 className="text-6xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent mb-4">
              AnonSnap
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Receive anonymous images from your followers. Share your unique link and let the creativity flow.
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/login">
              <Button size="lg" className="text-lg px-8 py-6">
                Sign in with Google
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="text-lg px-8 py-6">
              Learn More
            </Button>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-8 mt-20">
            <div className="p-6 rounded-xl bg-card border shadow-sm hover:shadow-lg transition-all">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4 mx-auto">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">100% Anonymous</h3>
              <p className="text-sm text-muted-foreground">
                Senders remain completely anonymous. No tracking, no data collection.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-card border shadow-sm hover:shadow-lg transition-all">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4 mx-auto">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Lightning Fast</h3>
              <p className="text-sm text-muted-foreground">
                Upload and receive images instantly with our optimized infrastructure.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-card border shadow-sm hover:shadow-lg transition-all">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4 mx-auto">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Easy Sharing</h3>
              <p className="text-sm text-muted-foreground">
                Get your unique link and share it anywhere - social media, bio, or website.
              </p>
            </div>
          </div>

          {/* How it Works */}
          <div className="mt-24">
            <h2 className="text-3xl font-bold mb-12">How It Works</h2>
            <div className="grid md:grid-cols-3 gap-8 text-left">
              <div className="relative">
                <div className="absolute -top-4 -left-4 w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-xl">
                  1
                </div>
                <div className="p-6 pt-8 rounded-xl bg-card border">
                  <h3 className="text-lg font-semibold mb-2">Create Your Account</h3>
                  <p className="text-sm text-muted-foreground">
                    Sign up in seconds and get your unique profile link
                  </p>
                </div>
              </div>

              <div className="relative">
                <div className="absolute -top-4 -left-4 w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-xl">
                  2
                </div>
                <div className="p-6 pt-8 rounded-xl bg-card border">
                  <h3 className="text-lg font-semibold mb-2">Share Your Link</h3>
                  <p className="text-sm text-muted-foreground">
                    Post your link on social media, in your bio, or anywhere you want
                  </p>
                </div>
              </div>

              <div className="relative">
                <div className="absolute -top-4 -left-4 w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-xl">
                  3
                </div>
                <div className="p-6 pt-8 rounded-xl bg-card border">
                  <h3 className="text-lg font-semibold mb-2">Receive Images</h3>
                  <p className="text-sm text-muted-foreground">
                    View all anonymous images in your dashboard
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Final CTA */}
          <div className="mt-24 p-12 rounded-2xl bg-gradient-to-r from-primary/10 to-primary/5 border-2 border-primary/20">
            <h2 className="text-3xl font-bold mb-4">Ready to get started?</h2>
            <p className="text-lg text-muted-foreground mb-8">
              Join thousands of users receiving anonymous images
            </p>
            <Link href="/auth/signup">
              <Button size="lg" className="text-lg px-8 py-6 shadow-lg">
                Create Your Free Account
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t mt-20">
        <div className="container mx-auto px-4 py-8 text-center text-sm text-muted-foreground">
          <p>© 2025 AnonSnap. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

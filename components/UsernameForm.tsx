'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { AlertCircle, CheckCircle2, Clock } from 'lucide-react'

interface UsernameFormProps {
    currentUsername: string
    canChange: boolean
    daysUntilChange: number
    isOnboarding?: boolean
}

export default function UsernameForm({ currentUsername, canChange, daysUntilChange, isOnboarding = false }: UsernameFormProps) {
    const [newUsername, setNewUsername] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState(false)
    const router = useRouter()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')
        setSuccess(false)

        try {
            const response = await fetch('/api/update-username', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    newUsername: newUsername.toLowerCase(),
                    isOnboarding
                }),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Failed to update username')
            }

            setSuccess(true)
            setNewUsername('')

            // Redirect based on context
            setTimeout(() => {
                if (isOnboarding) {
                    router.push('/dashboard')
                } else {
                    router.refresh()
                }
            }, 1500)
        } catch (err: any) {
            setError(err.message || 'Failed to update username')
        } finally {
            setLoading(false)
        }
    }

    const handleKeepUsername = () => {
        if (isOnboarding) {
            // Keep the auto-generated username and mark as set
            setLoading(true)
            fetch('/api/update-username', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    newUsername: currentUsername,
                    isOnboarding: true
                }),
            }).then(() => {
                router.push('/dashboard')
            })
        }
    }

    if (!canChange) {
        return (
            <div className="p-4 bg-muted rounded-lg flex items-start gap-3">
                <Clock className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                <div>
                    <p className="font-medium">Username change on cooldown</p>
                    <p className="text-sm text-muted-foreground mt-1">
                        You can change your username again in {daysUntilChange} day{daysUntilChange !== 1 ? 's' : ''}
                    </p>
                </div>
            </div>
        )
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="username" className="block text-sm font-medium mb-2">
                    {isOnboarding ? 'Choose Your Username' : 'New Username'}
                </label>
                <Input
                    id="username"
                    type="text"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value.toLowerCase())}
                    placeholder={currentUsername}
                    required
                    disabled={loading}
                    pattern="[a-z0-9]{3,20}"
                    title="3-20 characters, lowercase letters and numbers only"
                />
                <p className="text-xs text-muted-foreground mt-2">
                    3-20 characters, lowercase letters and numbers only
                </p>
            </div>

            {error && (
                <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-destructive">{error}</p>
                </div>
            )}

            {success && (
                <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-md flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-green-600 dark:text-green-400">
                        Username updated successfully!
                    </p>
                </div>
            )}

            <div className="flex gap-2">
                <Button type="submit" disabled={loading || !newUsername || newUsername === currentUsername} className="flex-1">
                    {loading ? 'Updating...' : isOnboarding ? 'Continue' : 'Update Username'}
                </Button>

                {isOnboarding && (
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleKeepUsername}
                        disabled={loading}
                        className="flex-1"
                    >
                        Keep Current
                    </Button>
                )}
            </div>
        </form>
    )
}

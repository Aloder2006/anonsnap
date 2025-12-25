'use client'

import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'

interface Message {
    id: string
    image_url: string
    created_at: string
}

interface ImageGridProps {
    initialMessages: Message[]
}

export default function ImageGrid({ initialMessages }: ImageGridProps) {
    const [messages, setMessages] = useState(initialMessages)
    const [deletingId, setDeletingId] = useState<string | null>(null)

    const handleDelete = async (messageId: string) => {
        if (!confirm('Are you sure you want to delete this image?')) {
            return
        }

        setDeletingId(messageId)
        const supabase = createClient()

        try {
            const { error } = await supabase
                .from('messages')
                .delete()
                .eq('id', messageId)

            if (error) throw error

            // Remove from local state
            setMessages(messages.filter((msg) => msg.id !== messageId))
        } catch (error) {
            console.error('Error deleting message:', error)
            alert('Failed to delete image. Please try again.')
        } finally {
            setDeletingId(null)
        }
    }

    const formatDate = (dateString: string) => {
        const date = new Date(dateString)
        const now = new Date()
        const diffInMs = now.getTime() - date.getTime()
        const diffInHours = diffInMs / (1000 * 60 * 60)

        if (diffInHours < 24) {
            return date.toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
                hour12: true,
            })
        } else if (diffInHours < 24 * 7) {
            return date.toLocaleDateString('en-US', {
                weekday: 'short',
                hour: 'numeric',
                minute: '2-digit',
            })
        } else {
            return date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
            })
        }
    }

    if (messages.length === 0) {
        return (
            <div className="text-center py-16">
                <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-muted flex items-center justify-center">
                    <svg
                        className="w-12 h-12 text-muted-foreground"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                    </svg>
                </div>
                <h3 className="text-xl font-semibold mb-2">No images yet</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                    Share your profile link with others to start receiving anonymous images
                </p>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {messages.map((message) => (
                <div
                    key={message.id}
                    className="group relative bg-card rounded-lg overflow-hidden border shadow-sm hover:shadow-lg transition-all duration-300"
                >
                    <div className="aspect-square relative overflow-hidden bg-muted">
                        <img
                            src={message.image_url}
                            alt="Anonymous message"
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                            loading="lazy"
                        />
                    </div>

                    <div className="p-3 flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">
                            {formatDate(message.created_at)}
                        </span>

                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(message.id)}
                            disabled={deletingId === message.id}
                            className="opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive hover:text-destructive-foreground"
                        >
                            <Trash2 className="w-4 h-4" />
                        </Button>
                    </div>

                    {deletingId === message.id && (
                        <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                        </div>
                    )}
                </div>
            ))}
        </div>
    )
}

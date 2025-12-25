'use client'

import { useState, useCallback } from 'react'
import { Upload, X, CheckCircle2, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { createClient } from '@/lib/supabase/client'

interface ImageUploadProps {
    recipientUsername: string
    recipientId: string
}

export default function ImageUpload({ recipientUsername, recipientId }: ImageUploadProps) {
    const [isDragging, setIsDragging] = useState(false)
    const [isUploading, setIsUploading] = useState(false)
    const [uploadProgress, setUploadProgress] = useState(0)
    const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle')
    const [errorMessage, setErrorMessage] = useState('')
    const [previewUrl, setPreviewUrl] = useState<string | null>(null)

    const validateFile = (file: File): string | null => {
        // Check if file is an image
        if (!file.type.startsWith('image/')) {
            return 'Please upload an image file (JPG, PNG, GIF, etc.)'
        }

        // Check file size (5MB max)
        const maxSize = 5 * 1024 * 1024 // 5MB in bytes
        if (file.size > maxSize) {
            return 'Image size must be less than 5MB'
        }

        return null
    }

    const uploadToCloudinary = async (file: File): Promise<string> => {
        const timestamp = Math.round(new Date().getTime() / 1000)
        const uploadPreset = 'anonsnap_uploads' // You'll need to create this in Cloudinary

        // Get signature from our API
        const paramsToSign = {
            timestamp,
            upload_preset: uploadPreset,
        }

        const signatureResponse = await fetch('/api/cloudinary-signature', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ paramsToSign }),
        })

        if (!signatureResponse.ok) {
            throw new Error('Failed to get upload signature')
        }

        const { signature } = await signatureResponse.json()

        // Upload to Cloudinary
        const formData = new FormData()
        formData.append('file', file)
        formData.append('upload_preset', uploadPreset)
        formData.append('timestamp', timestamp.toString())
        formData.append('signature', signature)
        formData.append('api_key', process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY!)

        const cloudinaryResponse = await fetch(
            `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
            {
                method: 'POST',
                body: formData,
            }
        )

        if (!cloudinaryResponse.ok) {
            throw new Error('Failed to upload to Cloudinary')
        }

        const data = await cloudinaryResponse.json()
        return data.secure_url
    }

    const saveToSupabase = async (imageUrl: string) => {
        const supabase = createClient()

        const { error } = await supabase.from('messages').insert({
            image_url: imageUrl,
            recipient_id: recipientId,
        })

        if (error) {
            throw new Error('Failed to save message')
        }
    }

    const handleUpload = async (file: File) => {
        // Validate file
        const validationError = validateFile(file)
        if (validationError) {
            setErrorMessage(validationError)
            setUploadStatus('error')
            return
        }

        // Check rate limit BEFORE uploading
        try {
            const rateLimitResponse = await fetch('/api/check-rate-limit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ recipientId }),
            })

            const rateLimitData = await rateLimitResponse.json()

            if (!rateLimitData.canUpload) {
                setErrorMessage(rateLimitData.message || 'You have already sent an image to this user today. Try again tomorrow!')
                setUploadStatus('error')
                return
            }
        } catch (error) {
            console.error('Rate limit check error:', error)
            // Continue with upload if rate limit check fails
        }

        setIsUploading(true)
        setUploadStatus('idle')
        setErrorMessage('')
        setUploadProgress(0)

        // Create preview
        const reader = new FileReader()
        reader.onload = (e) => {
            setPreviewUrl(e.target?.result as string)
        }
        reader.readAsDataURL(file)

        try {
            // Simulate progress
            setUploadProgress(20)

            // Upload to Cloudinary
            const imageUrl = await uploadToCloudinary(file)
            setUploadProgress(70)

            // Save to Supabase
            await saveToSupabase(imageUrl)
            setUploadProgress(90)

            // Record the upload for rate limiting
            await fetch('/api/record-upload', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ recipientId }),
            })

            setUploadProgress(100)
            setUploadStatus('success')

            // Reset after 3 seconds
            setTimeout(() => {
                setUploadStatus('idle')
                setPreviewUrl(null)
                setUploadProgress(0)
            }, 3000)
        } catch (error) {
            console.error('Upload error:', error)
            setErrorMessage('Failed to upload image. Please try again.')
            setUploadStatus('error')
        } finally {
            setIsUploading(false)
        }
    }

    const handleDragEnter = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setIsDragging(true)
    }, [])

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setIsDragging(false)
    }, [])

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
    }, [])

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setIsDragging(false)

        const files = Array.from(e.dataTransfer.files)
        if (files.length > 0) {
            handleUpload(files[0])
        }
    }, [])

    const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files
        if (files && files.length > 0) {
            handleUpload(files[0])
        }
    }

    const resetUpload = () => {
        setUploadStatus('idle')
        setPreviewUrl(null)
        setErrorMessage('')
        setUploadProgress(0)
    }

    return (
        <div className="w-full max-w-2xl mx-auto">
            <Card className="overflow-hidden border-2 transition-all duration-300 hover:shadow-lg">
                <CardContent className="p-8">
                    <div className="text-center mb-6">
                        <h2 className="text-2xl font-bold mb-2">
                            Send an anonymous image to{' '}
                            <span className="text-primary">@{recipientUsername}</span>
                        </h2>
                        <p className="text-muted-foreground">
                            Upload an image (max 5MB) - it will be sent anonymously
                        </p>
                    </div>

                    {uploadStatus === 'success' ? (
                        <div className="text-center py-12">
                            <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
                            <h3 className="text-xl font-semibold mb-2">Image sent successfully!</h3>
                            <p className="text-muted-foreground mb-6">
                                Your anonymous image has been delivered to @{recipientUsername}
                            </p>
                            <Button onClick={resetUpload}>Send another</Button>
                        </div>
                    ) : (
                        <>
                            <div
                                onDragEnter={handleDragEnter}
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                className={`
                  relative border-2 border-dashed rounded-lg p-12 text-center transition-all duration-300
                  ${isDragging ? 'border-primary bg-primary/5 scale-105' : 'border-border'}
                  ${isUploading ? 'opacity-50 pointer-events-none' : 'cursor-pointer hover:border-primary hover:bg-accent/50'}
                `}
                            >
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileInput}
                                    disabled={isUploading}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                    id="file-upload"
                                />

                                {previewUrl && isUploading ? (
                                    <div className="space-y-4">
                                        <img
                                            src={previewUrl}
                                            alt="Preview"
                                            className="max-h-48 mx-auto rounded-lg shadow-md"
                                        />
                                        <div className="w-full bg-secondary rounded-full h-2 overflow-hidden">
                                            <div
                                                className="bg-primary h-full transition-all duration-300"
                                                style={{ width: `${uploadProgress}%` }}
                                            />
                                        </div>
                                        <p className="text-sm text-muted-foreground">
                                            Uploading... {uploadProgress}%
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        <Upload className="w-12 h-12 mx-auto text-muted-foreground" />
                                        <div>
                                            <p className="text-lg font-medium mb-1">
                                                {isDragging ? 'Drop your image here' : 'Drag & drop an image'}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                or click to browse
                                            </p>
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                            Supported formats: JPG, PNG, GIF • Max size: 5MB
                                        </p>
                                    </div>
                                )}
                            </div>

                            {uploadStatus === 'error' && (
                                <div className="mt-4 p-4 bg-destructive/10 border border-destructive/20 rounded-lg flex items-start gap-3">
                                    <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                                    <div className="flex-1">
                                        <p className="font-medium text-destructive">Upload failed</p>
                                        <p className="text-sm text-destructive/80">{errorMessage}</p>
                                    </div>
                                    <button
                                        onClick={resetUpload}
                                        className="text-destructive hover:text-destructive/80"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}

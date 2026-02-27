'use client'

import React from 'react'
import { AlertCircle, CheckCircle, X } from 'lucide-react'

interface StatusMessagesProps {
    error: string | null
    success: string | null
    onClearError: () => void
    onClearSuccess: () => void
}

export function StatusMessages({ error, success, onClearError, onClearSuccess }: StatusMessagesProps) {
    return (
        <>
            {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                    <AlertCircle className="text-red-600 shrink-0 mt-0.5" size={20} />
                    <div>
                        <p className="text-red-800 font-medium">Error</p>
                        <p className="text-red-600 text-sm">{error}</p>
                    </div>
                    <button onClick={onClearError} className="ml-auto text-red-400 hover:text-red-600">
                        <X size={18} />
                    </button>
                </div>
            )}

            {success && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
                    <CheckCircle className="text-green-600 shrink-0 mt-0.5" size={20} />
                    <div>
                        <p className="text-green-800 font-medium">Success</p>
                        <p className="text-green-600 text-sm">{success}</p>
                    </div>
                    <button onClick={onClearSuccess} className="ml-auto text-green-400 hover:text-green-600">
                        <X size={18} />
                    </button>
                </div>
            )}
        </>
    )
}

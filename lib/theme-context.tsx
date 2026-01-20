'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'

type Theme = 'light' | 'dark' | 'system'

interface ThemeContextType {
    theme: Theme
    resolvedTheme: 'light' | 'dark'
    setTheme: (theme: Theme) => void
}

// Default context value to prevent undefined errors
const defaultContext: ThemeContextType = {
    theme: 'system',
    resolvedTheme: 'light',
    setTheme: () => { }
}

const ThemeContext = createContext<ThemeContextType>(defaultContext)

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [theme, setThemeState] = useState<Theme>('system')
    const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('light')
    const [mounted, setMounted] = useState(false)

    // Get system preference
    const getSystemTheme = (): 'light' | 'dark' => {
        if (typeof window === 'undefined') return 'light'
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    }

    // Apply theme to document
    const applyTheme = (newResolvedTheme: 'light' | 'dark') => {
        if (typeof document === 'undefined') return
        const root = document.documentElement
        root.classList.remove('light', 'dark')
        root.classList.add(newResolvedTheme)
        setResolvedTheme(newResolvedTheme)
    }

    // Initialize theme from localStorage
    useEffect(() => {
        setMounted(true)
        const stored = localStorage.getItem('theme') as Theme | null
        const initialTheme = stored || 'system'
        setThemeState(initialTheme)

        const resolved = initialTheme === 'system' ? getSystemTheme() : initialTheme
        applyTheme(resolved)
    }, [])

    // Listen for system theme changes
    useEffect(() => {
        if (!mounted) return

        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')

        const handleChange = () => {
            if (theme === 'system') {
                applyTheme(getSystemTheme())
            }
        }

        mediaQuery.addEventListener('change', handleChange)
        return () => mediaQuery.removeEventListener('change', handleChange)
    }, [theme, mounted])

    // Handle theme change
    const setTheme = (newTheme: Theme) => {
        setThemeState(newTheme)
        localStorage.setItem('theme', newTheme)

        const resolved = newTheme === 'system' ? getSystemTheme() : newTheme
        applyTheme(resolved)
    }

    // Always provide the context, even before mounting
    // This prevents the "must be used within provider" error
    const value: ThemeContextType = {
        theme,
        resolvedTheme,
        setTheme: mounted ? setTheme : () => { } // No-op before mounted
    }

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    )
}

export function useTheme() {
    const context = useContext(ThemeContext)
    return context
}

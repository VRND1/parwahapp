import { LucideIcon } from 'lucide-react'

interface StatCardProps {
    title: string
    value: string
    icon: LucideIcon
    trend?: string
    trendUp?: boolean
    description?: string
    color?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger'
}

export function StatCard({
    title,
    value,
    icon: Icon,
    trend,
    trendUp,
    description,
    color = 'primary'
}: StatCardProps) {
    const colorStyles = {
        primary: 'bg-primary-50 text-primary-600',
        secondary: 'bg-secondary-50 text-secondary-600',
        success: 'bg-green-50 text-green-600',
        warning: 'bg-yellow-50 text-yellow-600',
        danger: 'bg-red-50 text-red-600',
    }

    return (
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
                    <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
                </div>
                <div className={`p-3 rounded-lg ${colorStyles[color]}`}>
                    <Icon size={24} />
                </div>
            </div>

            {(trend || description) && (
                <div className="mt-4 flex items-center gap-2">
                    {trend && (
                        <span className={`text-sm font-medium ${trendUp ? 'text-green-600' : 'text-red-600'} flex items-center gap-1`}>
                            {trendUp ? '↑' : '↓'} {trend}
                        </span>
                    )}
                    {description && (
                        <span className="text-sm text-gray-500">{description}</span>
                    )}
                </div>
            )}
        </div>
    )
}

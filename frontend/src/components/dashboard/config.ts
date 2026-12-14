import {
    BuildingsIcon,
    CalendarDotsIcon,
    ChartLineUpIcon,
    ChatCircleTextIcon,
    FileTextIcon,
    HandCoinsIcon,
    SquaresFourIcon,
    UsersThreeIcon,
    WrenchIcon
} from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'

export const ACCENT = '#c6f432'

export type View =
    | 'overview'
    | 'properties'
    | 'tenants'
    | 'payments'
    | 'reports'
    | 'leases'
    | 'calendar'
    | 'maintenance'
    | 'reminders'
    | 'profile'

    

export const GROUPS: {
    title: string
    items: { key: View; label: string; icon: Icon }[]
}[] = [
        {
            title: 'Main',
            items: [
                { key: 'overview', label: 'Overview', icon: SquaresFourIcon },
                { key: 'properties', label: 'Properties', icon: BuildingsIcon },
                { key: 'tenants', label: 'Tenants', icon: UsersThreeIcon }
            ]
        },
        {
            title: 'Finance',
            items: [
                { key: 'payments', label: 'Payments', icon: HandCoinsIcon },
                { key: 'reports', label: 'Reports', icon: ChartLineUpIcon }
            ]
        },
        {
            title: 'Operations',
            items: [
                { key: 'leases', label: 'Leases', icon: FileTextIcon },
                { key: 'calendar', label: 'Calendar', icon: CalendarDotsIcon },
                { key: 'maintenance', label: 'Maintenance', icon: WrenchIcon },
                { key: 'reminders', label: 'Reminders', icon: ChatCircleTextIcon }
            ]
        }
    ]

export const ALL = GROUPS.flatMap(g => g.items)

export const DEFAULT_TEMPLATE =
    "Hello {name}, a friendly reminder that this month's rent is still pending. Thank you."

export const tip = {
    contentStyle: {
        background: '#0b1b19',
        border: '1px solid rgba(255,255,255,.12)',
        borderRadius: 10,
        fontSize: 11,
        color: '#fff'
    }
}

export const axis = { fill: 'rgba(255,255,255,.4)', fontSize: 10 }
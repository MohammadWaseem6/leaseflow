import type { Tenant } from "@/types";



export const daysUntil = (iso: string) =>
    Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000)

export const money = (n: number) =>
    `INR ${Math.round(n).toLocaleString('en-us')}`


const toWaNumber = (phone: string) => {
    let d = phone.replace(/\D/g, '')
    if (d.startsWith('00')) d = d.slice(2)
    if (d.startsWith('05') && d.length === 10) d = '966' + d.slice(1)
    return d
}

export const waLink = (t: Tenant, template: string) =>
    t.phone
        ? `https://wa.me/${toWaNumber(t.phone)}?text=${encodeURIComponent(
            template.replaceAll('{name}', t.name)
        )}`
        : null

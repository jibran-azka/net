import { router, usePage } from '@inertiajs/react';
import { Languages } from 'lucide-react';

type Locale = 'en' | 'id';

const labels: Record<Locale, string> = {
    en: 'English',
    id: 'Bahasa Indonesia',
};

export default function LanguageSelector({ compact = false }: { compact?: boolean }) {
    const { locale } = usePage().props;

    return (
        <label className={compact ? 'na-language' : 'flex items-center gap-3'}>
            {!compact && <Languages className="size-5 text-blue-600" />}
            <span className="sr-only">Language</span>
            <select
                value={locale}
                onChange={(event) => router.patch('/locale', { locale: event.target.value }, {
                    preserveScroll: true,
                    preserveState: false,
                })}
                className={compact
                    ? 'na-language-select'
                    : 'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700'}
                style={compact ? {
                    appearance: 'none',
                    border: '1px solid #cbd7e6',
                    borderRadius: '8px',
                    background: '#fff',
                    color: '#28415f',
                    fontSize: '13px',
                    fontWeight: 700,
                    padding: '9px 10px',
                } : undefined}
            >
                {(Object.keys(labels) as Locale[]).map((value) => (
                    <option key={value} value={value}>{labels[value]}</option>
                ))}
            </select>
        </label>
    );
}

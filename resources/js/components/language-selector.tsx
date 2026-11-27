import { router, usePage } from '@inertiajs/react';
import { Languages } from 'lucide-react';

type Locale = 'en' | 'id';

const labels: Record<Locale, string> = {
    en: 'English',
    id: 'Bahasa Indonesia',
};

export default function LanguageSelector({
    compact = false,
}: {
    compact?: boolean;
}) {
    const { locale } = usePage().props;
    const updateLocale = (value: Locale) =>
        router.patch(
            '/locale',
            { locale: value },
            {
                preserveScroll: true,
                preserveState: false,
            },
        );

    if (compact) {
        return (
            <div
                className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-sm"
                role="group"
                aria-label="Language"
            >
                {(Object.keys(labels) as Locale[]).map((value) => (
                    <button
                        key={value}
                        type="button"
                        onClick={() => updateLocale(value)}
                        className={`rounded-lg px-3 py-2 text-xs font-bold tracking-wide transition-all ${
                            locale === value
                                ? 'bg-slate-950 text-white shadow-sm'
                                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                        }`}
                        aria-pressed={locale === value}
                    >
                        {value.toUpperCase()}
                    </button>
                ))}
            </div>
        );
    }

    return (
        <label className="flex items-center gap-3">
            <Languages className="size-5 text-blue-600" />
            <span className="sr-only">Language</span>
            <select
                value={locale}
                onChange={(event) => updateLocale(event.target.value as Locale)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700"
            >
                {(Object.keys(labels) as Locale[]).map((value) => (
                    <option key={value} value={value}>
                        {labels[value]}
                    </option>
                ))}
            </select>
        </label>
    );
}

import { Head, usePage } from '@inertiajs/react';
import LanguageSelector from '@/components/language-selector';
import Heading from '@/components/heading';

export default function LanguageSettings() {
    const { locale } = usePage().props;
    const indonesian = locale === 'id';

    return (
        <>
            <Head title={indonesian ? 'Bahasa' : 'Language'} />
            <h1 className="sr-only">{indonesian ? 'Bahasa' : 'Language'}</h1>
            <div className="space-y-6">
                <Heading
                    variant="small"
                    title={indonesian ? 'Bahasa' : 'Language'}
                    description={
                        indonesian
                            ? 'Pilih bahasa yang digunakan di seluruh Topoly.'
                            : 'Choose the language used throughout Topoly.'
                    }
                />
                <div className="max-w-md rounded-xl border border-slate-200 bg-slate-50 p-5">
                    <p className="mb-3 text-sm font-semibold text-slate-800">
                        {indonesian ? 'Bahasa tampilan' : 'Display language'}
                    </p>
                    <LanguageSelector />
                    <p className="mt-3 text-xs leading-relaxed text-slate-500">
                        {indonesian
                            ? 'Pilihan ini tersimpan pada akun Anda dan akan digunakan saat Anda kembali masuk.'
                            : 'This preference is saved to your account and will be used when you sign in again.'}
                    </p>
                </div>
            </div>
        </>
    );
}

LanguageSettings.layout = {
    breadcrumbs: [{ title: 'Language', href: '/settings/language' }],
};

import { Head, Link } from '@inertiajs/react';
import { Server } from 'lucide-react';
import DeviceForm from './DeviceForm';

export default function Create({
    deviceTypes,
    statuses,
    templates,
}: {
    deviceTypes: string[];
    statuses: string[];
    templates: Array<{
        id: number;
        name: string;
    }>;
}) {
    return (
        <>
            <Head title="Add Device" />
            <main className="min-h-0 flex-1 bg-slate-50 p-4 pb-[calc(8rem+env(safe-area-inset-bottom))] text-slate-900 md:p-8">
                <div className="mx-auto max-w-4xl">
                    <Link href="/devices" className="text-blue-600">
                        ← Back to Inventory
                    </Link>
                    <header className="mt-6 mb-6 flex items-end justify-between gap-4">
                        <div>
                            <p className="text-xs font-semibold tracking-[0.25em] text-slate-700 uppercase">
                                Topoly NOC
                            </p>
                            <h1
                                className="mt-3 text-4xl leading-tight text-slate-900 md:text-5xl"
                                style={{
                                    fontFamily:
                                        "'Playfair Display', Georgia, serif",
                                    fontWeight: 700,
                                }}
                            >
                                Add Network{' '}
                                <span className="text-blue-700 italic">
                                    Device
                                </span>
                            </h1>
                            <p
                                className="mt-3 text-base text-slate-500 italic"
                                style={{
                                    fontFamily:
                                        "'Playfair Display', Georgia, serif",
                                }}
                            >
                                Register a managed asset in your network
                                inventory.
                            </p>
                        </div>
                        <span className="flex size-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                            <Server size={23} />
                        </span>
                    </header>
                    <DeviceForm
                        device={{
                            name: '',
                            hostname: '',
                            device_type: 'switch',
                            vendor: '',
                            model: '',
                            serial_number: '',
                            mac_address: '',
                            device_template_id: null,
                            lifecycle_status: 'active',
                            description: '',
                        }}
                        deviceTypes={deviceTypes}
                        statuses={statuses}
                        templates={templates}
                    />
                </div>
            </main>
        </>
    );
}

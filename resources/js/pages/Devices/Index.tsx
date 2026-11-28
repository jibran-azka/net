import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    Boxes,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Layers,
    Plus,
    Search,
    Wrench,
} from 'lucide-react';
import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

type Device = {
    id: number;
    name: string;
    hostname: string | null;
    device_type: string;
    vendor: string | null;
    model: string | null;
    template: { id: number; name: string } | null;
    lifecycle_status: string;
};
type Pagination = {
    data: Device[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    links: Array<{ url: string | null; label: string; active: boolean }>;
};
type Summary = {
    active: number;
    maintenance: number;
    deviceTypes: number;
};
const SERIF = "'Playfair Display', Georgia, serif";
const CARD = 'rounded-2xl border border-slate-200 bg-white shadow-sm';
const label = (value: string) =>
    value
        .replaceAll('_', ' ')
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
const lifecycle = (status: string): [string, string] => {
    if (status === 'active')
        return ['Active', 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'];
    if (status === 'maintenance')
        return ['Maintenance', 'bg-amber-50 text-amber-700 ring-amber-600/20'];
    return [
        status === 'inactive' ? 'Inactive' : label(status),
        'bg-slate-100 text-slate-600 ring-slate-500/20',
    ];
};

function Metric({
    title,
    value,
    note,
    icon,
    tone,
}: {
    title: string;
    value: number;
    note: string;
    icon: React.ReactNode;
    tone: string;
}) {
    return (
        <section className={`${CARD} flex items-start gap-4 p-5`}>
            <span
                className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${tone}`}
            >
                {icon}
            </span>
            <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-800">{title}</p>
                <p className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
                    {value}
                </p>
                <p className="mt-1 text-xs text-slate-500">{note}</p>
            </div>
        </section>
    );
}

export default function Index({
    devices,
    filters,
    deviceTypes,
    statuses,
    templates,
    total,
    summary,
}: {
    devices: Pagination;
    filters: Record<string, string | undefined>;
    deviceTypes: string[];
    statuses: string[];
    templates: Array<{ id: number; name: string }>;
    total: number;
    summary: Summary;
}) {
    const [templateDialogOpen, setTemplateDialogOpen] = useState(false);
    const templateForm = useForm({ name: '' });
    const update = (key: string, value: string) =>
        router.get(
            '/devices',
            { ...filters, [key]: value || undefined },
            { preserveState: true, replace: true },
        );
    const destroy = (device: Device) =>
        confirm(
            `Delete ${device.name}? This also deletes its IP addresses and interfaces.`,
        ) && router.delete(`/devices/${device.id}`);
    return (
        <>
            <Head title="Network Inventory" />
            <main className="min-h-0 flex-1 bg-slate-50 p-4 pb-[calc(7rem+env(safe-area-inset-bottom))] text-slate-900 md:p-8">
                <div className="space-y-6">
                    <header className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <p className="text-xs font-semibold tracking-[0.25em] text-slate-700 uppercase">
                                Topoly NOC
                            </p>
                            <h1
                                className="mt-3 text-4xl leading-tight tracking-normal text-slate-900 md:text-5xl"
                                style={{ fontFamily: SERIF, fontWeight: 700 }}
                            >
                                Network{' '}
                                <span className="text-blue-700 italic">
                                    Inventory
                                </span>
                            </h1>
                            <p
                                className="mt-3 text-base text-slate-500 italic"
                                style={{ fontFamily: SERIF }}
                            >
                                A structured source of truth for every network
                                device.
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            <select
                                value={filters.device_template_id ?? ''}
                                onChange={(event) =>
                                    update(
                                        'device_template_id',
                                        event.target.value,
                                    )
                                }
                                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 shadow-sm"
                                aria-label="Filter inventory by template"
                            >
                                <option value="">All templates</option>
                                {templates.map((template) => (
                                    <option key={template.id} value={template.id}>
                                        {template.name}
                                    </option>
                                ))}
                            </select>
                            <button
                                type="button"
                                onClick={() => setTemplateDialogOpen(true)}
                                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100"
                            >
                                <Plus size={17} /> Create template
                            </button>
                            <Link
                                href="/devices/create"
                                className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-700/20 transition hover:bg-blue-800"
                            >
                                <Plus size={17} /> Add device
                            </Link>
                        </div>
                    </header>
                    <section className="grid grid-cols-1 gap-5 md:grid-cols-4">
                        <Metric
                            title="Total devices"
                            value={total}
                            note="Devices in your inventory"
                            icon={<Boxes size={20} />}
                            tone="bg-blue-50 text-blue-600"
                        />
                        <Metric
                            title="Active devices"
                            value={summary.active}
                            note="Ready for operation"
                            icon={<CheckCircle2 size={20} />}
                            tone="bg-emerald-50 text-emerald-600"
                        />
                        <Metric
                            title="Maintenance"
                            value={summary.maintenance}
                            note="Require operational attention"
                            icon={<Wrench size={20} />}
                            tone="bg-amber-50 text-amber-600"
                        />
                        <Metric
                            title="Device Types"
                            value={summary.deviceTypes}
                            note="Device categories registered"
                            icon={<Layers size={20} />}
                            tone="bg-violet-50 text-violet-600"
                        />
                    </section>
                    <section className={`${CARD} overflow-hidden`}>
                        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 p-5 md:p-6">
                            <div className="flex items-start gap-3">
                                <span className="flex size-10 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                                    <Boxes size={19} />
                                </span>
                                <div>
                                    <h2
                                        className="text-2xl leading-tight text-slate-900"
                                        style={{
                                            fontFamily: SERIF,
                                            fontWeight: 700,
                                        }}
                                    >
                                        Device register
                                    </h2>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Search, filter, and maintain your
                                        network asset records.
                                    </p>
                                </div>
                            </div>
                            <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                                {total} total
                            </span>
                        </div>
                        <div className="grid gap-3 border-b border-slate-200 bg-slate-50/70 p-4 md:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))] md:p-5">
                            <label className="relative">
                                <Search
                                    size={16}
                                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
                                />
                                <input
                                    value={filters.search ?? ''}
                                    onChange={(e) =>
                                        update('search', e.target.value)
                                    }
                                    placeholder="Search name, hostname, vendor..."
                                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3 pl-9 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                                />
                            </label>
                            <select
                                value={filters.device_type ?? ''}
                                onChange={(e) =>
                                    update('device_type', e.target.value)
                                }
                                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700"
                            >
                                <option value="">All device types</option>
                                {deviceTypes.map((value) => (
                                    <option key={value} value={value}>
                                        {label(value)}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={filters.lifecycle_status ?? ''}
                                onChange={(e) =>
                                    update('lifecycle_status', e.target.value)
                                }
                                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700"
                            >
                                <option value="">All lifecycle statuses</option>
                                {statuses.map((value) => (
                                    <option key={value} value={value}>
                                        {label(value)}
                                    </option>
                                ))}
                            </select>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() =>
                                        router.get(
                                            '/devices',
                                            {},
                                            { replace: true },
                                        )
                                    }
                                    className="rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                                >
                                    Clear
                                </button>
                            </div>
                        </div>
                        <div className="divide-y divide-slate-100 md:hidden">
                            {devices.data.length ? (
                                devices.data.map((device) => {
                                    const [status, badge] = lifecycle(
                                        device.lifecycle_status,
                                    );
                                    return (
                                        <article
                                            key={device.id}
                                            className="space-y-3 p-4"
                                        >
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <Link
                                                        href={`/devices/${device.id}`}
                                                        className="block truncate text-sm font-semibold text-blue-700"
                                                    >
                                                        {device.name}
                                                    </Link>
                                                    <p className="mt-0.5 text-xs text-slate-400">
                                                        {device.hostname ?? `ID #${device.id}`}
                                                    </p>
                                                </div>
                                                <span
                                                    className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset ${badge}`}
                                                >
                                                    {status}
                                                </span>
                                            </div>
                                            <div className="flex flex-wrap gap-2 text-xs text-slate-600">
                                                <span className="rounded-md bg-slate-100 px-2 py-1 font-medium text-slate-700">
                                                    {label(device.device_type)}
                                                </span>
                                                {(device.vendor || device.model) && (
                                                    <span className="rounded-md bg-slate-50 px-2 py-1">
                                                        {[device.vendor, device.model]
                                                            .filter(Boolean)
                                                            .join(' · ')}
                                                    </span>
                                                )}
                                                {device.template && (
                                                    <span className="rounded-md bg-slate-50 px-2 py-1">
                                                        {device.template.name}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Link
                                                    href={`/devices/${device.id}/edit`}
                                                    className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700"
                                                >
                                                    Edit device
                                                </Link>
                                                <button
                                                    type="button"
                                                    className="rounded-lg px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                                                    onClick={() => destroy(device)}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </article>
                                    );
                                })
                            ) : (
                                <div className="px-5 py-12 text-center">
                                    <Boxes
                                        size={28}
                                        className="mx-auto mb-3 text-slate-300"
                                    />
                                    <p className="font-semibold text-slate-700">
                                        No devices found
                                    </p>
                                </div>
                            )}
                        </div>
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full min-w-230 text-left text-sm">
                                <thead className="border-b border-slate-200 bg-white text-xs tracking-wide text-slate-500 uppercase">
                                    <tr>
                                        {[
                                            'Device',
                                            'Hostname',
                                            'Type',
                                            'Vendor / model',
                                            'Template',
                                            'Lifecycle',
                                            '',
                                        ].map((heading) => (
                                            <th
                                                key={heading}
                                                className="px-5 py-3.5 font-semibold"
                                            >
                                                {heading}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {devices.data.length ? (
                                        devices.data.map((device) => {
                                            const [status, badge] = lifecycle(
                                                device.lifecycle_status,
                                            );
                                            return (
                                                <tr
                                                    key={device.id}
                                                    className="transition-colors hover:bg-blue-50/40"
                                                >
                                                    <td className="px-5 py-4">
                                                        <Link
                                                            href={`/devices/${device.id}`}
                                                            className="font-semibold text-blue-700 hover:underline"
                                                        >
                                                            {device.name}
                                                        </Link>
                                                        <p className="mt-0.5 text-xs text-slate-400">
                                                            ID #{device.id}
                                                        </p>
                                                    </td>
                                                    <td className="px-5 py-4 text-slate-600">
                                                        {device.hostname ?? '—'}
                                                    </td>
                                                    <td className="px-5 py-4">
                                                        <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                                                            {label(
                                                                device.device_type,
                                                            )}
                                                        </span>
                                                    </td>
                                                    <td className="px-5 py-4 text-slate-600">
                                                        <p>
                                                            {device.vendor ??
                                                                '—'}
                                                        </p>
                                                        {device.model && (
                                                            <p className="mt-0.5 text-xs text-slate-400">
                                                                {device.model}
                                                            </p>
                                                        )}
                                                    </td>
                                                    <td className="px-5 py-4 text-slate-600">
                                                        {device.template?.name ?? '—'}
                                                    </td>
                                                    <td className="px-5 py-4">
                                                        <span
                                                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${badge}`}
                                                        >
                                                            {status}
                                                        </span>
                                                    </td>
                                                    <td className="px-5 py-4 text-right">
                                                        <div className="flex items-center justify-end gap-2">
                                                            <Link
                                                                href={`/devices/${device.id}/edit`}
                                                                className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                                                            >
                                                                Edit
                                                            </Link>
                                                            <button
                                                                type="button"
                                                                className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                                                                onClick={() =>
                                                                    destroy(
                                                                        device,
                                                                    )
                                                                }
                                                            >
                                                                Delete
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    ) : (
                                        <tr>
                                            <td
                                                colSpan={7}
                                                className="px-5 py-16 text-center"
                                            >
                                                <Boxes
                                                    size={28}
                                                    className="mx-auto mb-3 text-slate-300"
                                                />
                                                <p className="font-semibold text-slate-700">
                                                    No devices found
                                                </p>
                                                <p className="mt-1 text-sm text-slate-500">
                                                    Adjust the filters or add
                                                    your first network device.
                                                </p>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                        {devices.last_page > 1 && (
                            <nav className="flex items-center justify-between border-t border-slate-200 px-5 py-4">
                                <p className="text-xs text-slate-500">
                                    Showing {devices.from ?? 0}–
                                    {devices.to ?? 0}
                                </p>
                                <div className="flex gap-2">
                                    {devices.links.map((link, index) => (
                                        <button
                                            key={index}
                                            disabled={!link.url || link.active}
                                            onClick={() =>
                                                link.url &&
                                                router.visit(link.url)
                                            }
                                            className={`inline-flex size-8 items-center justify-center rounded-lg border text-xs font-medium ${link.active ? 'border-blue-700 bg-blue-700 text-white' : 'border-slate-200 text-slate-600 hover:bg-slate-50'} disabled:cursor-not-allowed disabled:opacity-50`}
                                            aria-label={link.label.replace(
                                                /&[^;]+;/g,
                                                '',
                                            )}
                                        >
                                            {link.label.includes('Previous') ? (
                                                <ChevronLeft size={16} />
                                            ) : link.label.includes('Next') ? (
                                                <ChevronRight size={16} />
                                            ) : (
                                                <span
                                                    dangerouslySetInnerHTML={{
                                                        __html: link.label,
                                                    }}
                                                />
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </nav>
                        )}
                    </section>
                </div>
            </main>
            <Dialog open={templateDialogOpen} onOpenChange={setTemplateDialogOpen}>
                <DialogContent className="max-w-sm border-slate-200 bg-white">
                    <DialogHeader>
                        <DialogTitle>Create template</DialogTitle>
                        <DialogDescription>Name the building or site for this template.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={(event) => {
                        event.preventDefault();
                        templateForm.post('/device-templates', { onSuccess: () => { templateForm.reset(); setTemplateDialogOpen(false); } });
                    }} className="space-y-4">
                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-800">Template name</label>
                            <input autoFocus value={templateForm.data.name} onChange={(event) => templateForm.setData('name', event.target.value)} placeholder="e.g. Jakarta HQ" className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
                            {templateForm.errors.name && <p className="mt-1 text-sm text-rose-600">{templateForm.errors.name}</p>}
                        </div>
                        <DialogFooter>
                            <button type="button" onClick={() => setTemplateDialogOpen(false)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600">Cancel</button>
                            <button disabled={templateForm.processing} className="rounded-xl bg-blue-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">Create</button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

import { Head, router } from '@inertiajs/react';
import {
    AlertTriangle,
    Check,
    CheckCircle2,
    Clock3,
    Search,
    ShieldAlert,
    X,
} from 'lucide-react';
import { useState } from 'react';

type Device = {
    id: number;
    name: string;
    device_type: string;
    ip_addresses: { address: string }[];
};
type AlertItem = {
    id: number;
    alert_type: string;
    severity: string;
    title: string;
    message: string;
    status: 'active' | 'acknowledged' | 'resolved';
    triggered_at: string;
    acknowledged_at: string | null;
    resolved_at: string | null;
    device: Device;
};
type Paginator = {
    data: AlertItem[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    links: { url: string | null; label: string; active: boolean }[];
};
const formatDate = (v: string | null) =>
    v ? new Date(v).toLocaleString() : '-';
const statusClass = (s: string) =>
    s === 'active'
        ? 'bg-red-50 text-red-700 ring-red-200'
        : s === 'acknowledged'
          ? 'bg-amber-50 text-amber-700 ring-amber-200'
          : 'bg-emerald-50 text-emerald-700 ring-emerald-200';
const nice = (v: string) => v.replace(/_/g, ' ');

export default function Alerts({
    alerts,
    summary,
    devices,
    filters,
    focusAlert,
}: {
    alerts: Paginator;
    summary: { active: number; acknowledged: number; resolved: number };
    devices: { id: number; name: string }[];
    filters: { search?: string; status?: string; device_id?: number | string };
    focusAlert?: AlertItem | null;
}) {
    const [selected, setSelected] = useState<AlertItem | null>(
        focusAlert || null,
    );
    const [search, setSearch] = useState(filters.search || '');
    const apply = (next: Record<string, string>) =>
        router.get(
            '/alerts',
            { ...filters, ...next },
            { preserveState: true, replace: true },
        );
    const action = (item: AlertItem, endpoint: string) =>
        router.patch(
            '/alerts/' + item.id + '/' + endpoint,
            {},
            { preserveScroll: true, onSuccess: () => setSelected(null) },
        );
    return (
        <>
            <Head title="Alert Management" />
            <main className="min-h-0 flex-1 bg-slate-50 p-4 pb-[calc(7rem+env(safe-area-inset-bottom))] text-slate-900 md:p-6">
                <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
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
                            Alert{' '}
                            <span className="text-blue-700 italic">
                                Management
                            </span>
                        </h1>
                        <p
                            className="mt-3 text-base text-slate-500 italic"
                            style={{
                                fontFamily:
                                    "'Playfair Display', Georgia, serif",
                            }}
                        >
                            Monitor, acknowledge, and resolve network device
                            incidents.
                        </p>
                    </div>
                    <span className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 shadow-sm">
                        <ShieldAlert size={16} className="text-red-600" />
                        Device offline alerts
                    </span>
                </header>
                <div className="mb-4 grid gap-4 md:grid-cols-3">
                    {[
                        {
                            label: 'Active Alerts',
                            value: summary.active,
                            color: 'text-red-600',
                            bg: 'bg-red-50',
                            Icon: AlertTriangle,
                        },
                        {
                            label: 'Acknowledged Alerts',
                            value: summary.acknowledged,
                            color: 'text-amber-600',
                            bg: 'bg-amber-50',
                            Icon: Clock3,
                        },
                        {
                            label: 'Resolved Alerts',
                            value: summary.resolved,
                            color: 'text-emerald-600',
                            bg: 'bg-emerald-50',
                            Icon: CheckCircle2,
                        },
                    ].map((card) => (
                        <section
                            key={card.label}
                            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                        >
                            <div className="flex items-center gap-3">
                                <span
                                    className={
                                        'rounded-xl p-2 ' +
                                        card.bg +
                                        ' ' +
                                        card.color
                                    }
                                >
                                    <card.Icon size={19} />
                                </span>
                                <span className="text-sm font-semibold text-slate-600">
                                    {card.label}
                                </span>
                            </div>
                            <p className="mt-3 text-3xl font-bold">
                                {card.value}
                            </p>
                        </section>
                    ))}
                </div>
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 p-5">
                        <label className="relative min-w-55 flex-1">
                            <Search
                                className="absolute top-2.5 left-3 text-slate-400"
                                size={16}
                            />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) =>
                                    e.key === 'Enter' && apply({ search })
                                }
                                placeholder="Search device or IP..."
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-3 pl-9 text-sm outline-none focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
                            />
                        </label>
                        <select
                            value={filters.status || ''}
                            onChange={(e) => apply({ status: e.target.value })}
                            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                        >
                            <option value="">All statuses</option>
                            <option value="active">Active</option>
                            <option value="acknowledged">Acknowledged</option>
                            <option value="resolved">Resolved</option>
                        </select>
                        <select
                            value={filters.device_id || ''}
                            onChange={(e) =>
                                apply({ device_id: e.target.value })
                            }
                            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                        >
                            <option value="">All devices</option>
                            {devices.map((d) => (
                                <option key={d.id} value={d.id}>
                                    {d.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="divide-y divide-slate-100 md:hidden">
                        {alerts.data.length ? (
                            alerts.data.map((item) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => setSelected(item)}
                                    className="block w-full space-y-3 p-4 text-left transition hover:bg-blue-50/40"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold text-slate-800">
                                                {item.device?.name || 'Unknown device'}
                                            </p>
                                            <p className="mt-0.5 text-xs text-slate-500">
                                                {item.device?.ip_addresses?.[0]
                                                    ?.address || 'No IP address'}
                                            </p>
                                        </div>
                                        <span
                                            className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ring-1 ${statusClass(item.status)}`}
                                        >
                                            {item.status}
                                        </span>
                                    </div>
                                    <div className="flex flex-wrap gap-2 text-xs">
                                        <span className="rounded-full bg-red-50 px-2.5 py-1 font-semibold text-red-700 uppercase">
                                            {item.severity}
                                        </span>
                                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600 capitalize">
                                            {nice(item.alert_type)}
                                        </span>
                                    </div>
                                    <p className="line-clamp-2 text-xs leading-relaxed text-slate-500">
                                        {item.message}
                                    </p>
                                    <p className="text-[11px] text-slate-400">
                                        {formatDate(item.triggered_at)}
                                    </p>
                                </button>
                            ))
                        ) : (
                            <p className="px-4 py-12 text-center text-sm text-slate-500">
                                No alerts found.
                            </p>
                        )}
                    </div>
                    <div className="hidden overflow-x-auto md:block">
                        <table className="w-full min-w-225 text-left text-sm">
                            <thead className="bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
                                <tr>
                                    {[
                                        'Device',
                                        'IP Address',
                                        'Alert Type',
                                        'Severity',
                                        'Triggered At',
                                        'Status',
                                        'Actions',
                                    ].map((h) => (
                                        <th
                                            key={h}
                                            className="px-4 py-3 font-semibold"
                                        >
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {alerts.data.length ? (
                                    alerts.data.map((item) => (
                                        <tr
                                            key={item.id}
                                            onClick={() => setSelected(item)}
                                            className="cursor-pointer border-t border-slate-100 transition-colors hover:bg-blue-50/40"
                                        >
                                            <td className="px-4 py-3 font-semibold">
                                                {item.device?.name ||
                                                    'Unknown device'}
                                                <span className="block text-xs font-normal text-slate-400 uppercase">
                                                    {nice(
                                                        item.device
                                                            ?.device_type || '',
                                                    )}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-slate-600">
                                                {item.device?.ip_addresses?.[0]
                                                    ?.address || '-'}
                                            </td>
                                            <td className="px-4 py-3 text-slate-600 capitalize">
                                                {nice(item.alert_type)}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 uppercase">
                                                    {item.severity}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-slate-600">
                                                {formatDate(item.triggered_at)}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span
                                                    className={
                                                        'rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ' +
                                                        statusClass(item.status)
                                                    }
                                                >
                                                    {item.status}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setSelected(item);
                                                    }}
                                                    className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                                                >
                                                    View details
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="px-4 py-14 text-center text-sm text-slate-500"
                                        >
                                            No alerts found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
                        <span>
                            Showing {alerts.from || 0}–{alerts.to || 0} of{' '}
                            {alerts.total}
                        </span>
                        <div className="flex gap-1">
                            {alerts.links.map((link, i) => (
                                <button
                                    key={i}
                                    disabled={!link.url || link.active}
                                    onClick={() =>
                                        link.url &&
                                        router.get(
                                            link.url,
                                            {},
                                            {
                                                preserveState: true,
                                                replace: true,
                                            },
                                        )
                                    }
                                    className={
                                        'rounded-md px-2.5 py-1.5 ' +
                                        (link.active
                                            ? 'bg-blue-600 text-white'
                                            : 'border border-slate-200 hover:bg-slate-50') +
                                        (!link.url
                                            ? ' cursor-not-allowed opacity-40'
                                            : '')
                                    }
                                    dangerouslySetInnerHTML={{
                                        __html: link.label,
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                </section>
                {selected && (
                    <div
                        className="fixed inset-0 z-50 bg-slate-900/20"
                        onClick={() => setSelected(null)}
                    >
                        <aside
                            onClick={(e) => e.stopPropagation()}
                            className="absolute top-0 right-0 h-full w-full max-w-md overflow-y-auto border-l border-slate-200 bg-white p-6 shadow-2xl"
                        >
                            <div className="mb-7 flex items-start justify-between">
                                <div>
                                    <p className="text-xs font-bold tracking-widest text-blue-600 uppercase">
                                        Alert detail
                                    </p>
                                    <h2
                                        className="mt-1 text-2xl text-slate-900"
                                        style={{
                                            fontFamily:
                                                "'Playfair Display', Georgia, serif",
                                            fontWeight: 700,
                                        }}
                                    >
                                        {selected.title}
                                    </h2>
                                </div>
                                <button
                                    onClick={() => setSelected(null)}
                                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                            <div className="space-y-4">
                                {[
                                    ['Device', selected.device?.name],
                                    [
                                        'Device type',
                                        nice(
                                            selected.device?.device_type || '',
                                        ),
                                    ],
                                    [
                                        'IP address',
                                        selected.device?.ip_addresses?.[0]
                                            ?.address || '-',
                                    ],
                                    ['Alert type', nice(selected.alert_type)],
                                    ['Severity', selected.severity],
                                    [
                                        'Triggered at',
                                        formatDate(selected.triggered_at),
                                    ],
                                    [
                                        'Acknowledged at',
                                        formatDate(selected.acknowledged_at),
                                    ],
                                    [
                                        'Resolved at',
                                        formatDate(selected.resolved_at),
                                    ],
                                    ['Current status', selected.status],
                                ].map(([label, value]) => (
                                    <div key={String(label)}>
                                        <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
                                            {label}
                                        </p>
                                        <p className="mt-1 text-sm font-medium text-slate-800 capitalize">
                                            {value}
                                        </p>
                                    </div>
                                ))}
                                <div className="rounded-xl bg-red-50 p-4 text-sm leading-relaxed text-red-800">
                                    {selected.message}
                                </div>
                            </div>
                            <div className="mt-8 flex gap-2">
                                {selected.status === 'active' && (
                                    <button
                                        onClick={() =>
                                            action(selected, 'acknowledge')
                                        }
                                        className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-amber-500 px-3 py-2.5 text-sm font-semibold text-white"
                                    >
                                        <Check size={16} /> Acknowledge
                                    </button>
                                )}
                                {(selected.status === 'active' ||
                                    selected.status === 'acknowledged') && (
                                    <button
                                        onClick={() =>
                                            action(selected, 'resolve')
                                        }
                                        className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3 py-2.5 text-sm font-semibold text-white"
                                    >
                                        <CheckCircle2 size={16} /> Resolve
                                    </button>
                                )}
                            </div>
                        </aside>
                    </div>
                )}
            </main>
        </>
    );
}

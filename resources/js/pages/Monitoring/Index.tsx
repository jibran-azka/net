import { Head, Link, router } from '@inertiajs/react';
import {
    Activity,
    BarChart3,
    CheckCircle2,
    Laptop,
    RefreshCw,
    Search,
    Server,
    XCircle,
} from 'lucide-react';
import { useForm } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

type Result = {
    status: string;
    latency: number | null;
    packet_loss: number;
    checked_at: string;
};
type Device = {
    id: number;
    name: string;
    device_type: string;
    ip_addresses: { address: string }[];
    monitoring_config: {
        enabled: boolean;
        interval_seconds: number;
        timeout_seconds: number;
        packet_count: number;
    } | null;
    monitoring_results: Result[];
};

function Chart({
    title,
    subtitle,
    color,
    values,
    suffix,
}: {
    title: string;
    subtitle: string;
    color: string;
    values: Result[];
    suffix: string;
}) {
    const points = values.map((value, index) => ({
        value: suffix === 'ms' ? (value.latency ?? 0) : value.packet_loss,
        label: new Date(value.checked_at).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
        }),
    }));
    const maximum = Math.max(
        suffix === 'ms' ? 10 : 100,
        ...points.map((point) => point.value),
    );
    const polyline =
        points.length > 1
            ? points
                  .map(
                      (point, index) =>
                          `${(index / (points.length - 1)) * 100},${92 - (point.value / maximum) * 76}`,
                  )
                  .join(' ')
            : '';
    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-start justify-between">
                <div className="flex gap-3">
                    <span className="rounded-lg bg-blue-50 p-2 text-blue-600">
                        {suffix === 'ms' ? (
                            <Activity size={20} />
                        ) : (
                            <BarChart3 size={20} />
                        )}
                    </span>
                    <div>
                        <h2
                            className="text-xl text-slate-900"
                            style={{
                                fontFamily:
                                    "'Playfair Display', Georgia, serif",
                                fontWeight: 700,
                            }}
                        >
                            {title}
                        </h2>
                        <p className="text-xs text-slate-500">{subtitle}</p>
                    </div>
                </div>
                <span className="rounded-lg border px-3 py-1.5 text-xs text-slate-600">
                    Latest checks
                </span>
            </div>
            <div className="h-40">
                <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="h-full w-full overflow-visible"
                >
                    {[16, 35, 54, 73, 92].map((y) => (
                        <line
                            key={y}
                            x1="0"
                            x2="100"
                            y1={y}
                            y2={y}
                            stroke="#e2e8f0"
                            strokeWidth="0.5"
                        />
                    ))}
                    {polyline && (
                        <polyline
                            points={polyline}
                            fill="none"
                            stroke={color}
                            strokeWidth="1.2"
                            vectorEffect="non-scaling-stroke"
                        />
                    )}
                    {points.map((point, index) => (
                        <circle
                            key={index}
                            cx={
                                points.length === 1
                                    ? 50
                                    : (index / (points.length - 1)) * 100
                            }
                            cy={92 - (point.value / maximum) * 76}
                            r="1.8"
                            fill="white"
                            stroke={color}
                            strokeWidth="1"
                            vectorEffect="non-scaling-stroke"
                        />
                    ))}
                </svg>
            </div>
            <div className="flex justify-between text-[10px] text-slate-400">
                {points.length ? (
                    <>
                        <span>{points[0].label}</span>
                        <span>{points.at(-1)?.label}</span>
                    </>
                ) : (
                    <span>No monitoring data yet</span>
                )}
            </div>
        </section>
    );
}

export default function Monitoring({
    devices,
    summary,
    chartResults,
    templates,
    selectedTemplate,
}: {
    devices: Device[];
    summary: { monitored: number; online: number; offline: number };
    chartResults: Result[];
    templates: Array<{ id: number; name: string }>;
    selectedTemplate: number | null;
}) {
    const [search, setSearch] = useState('');
    const [templateDialogOpen, setTemplateDialogOpen] = useState(false);
    const templateForm = useForm({ name: '' });
    const filtered = useMemo(
        () =>
            devices.filter((device) =>
                device.name.toLowerCase().includes(search.toLowerCase()),
            ),
        [devices, search],
    );
    const refresh = () =>
        router.reload({ only: ['devices', 'summary', 'chartResults'] });
    const toggle = (device: Device) => {
        const config = device.monitoring_config ?? {
            enabled: false,
            interval_seconds: 60,
            timeout_seconds: 2,
            packet_count: 4,
        };
        router.put(`/network-monitoring/${device.id}`, {
            ...config,
            enabled: !config.enabled,
        });
    };
    const lastChecked = chartResults.at(-1)?.checked_at;
    const icon = (type: string) =>
        type === 'laptop' || type === 'pc' ? (
            <Laptop size={17} />
        ) : (
            <Server size={17} />
        );
    return (
        <>
            <Head title="Network Monitoring" />
            <main className="min-h-0 flex-1 bg-slate-50 p-4 pb-8 text-slate-900 md:p-6 md:pb-8">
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
                            Network{' '}
                            <span className="text-blue-700 italic">
                                Monitoring
                            </span>
                        </h1>
                        <p
                            className="mt-3 text-base text-slate-500 italic"
                            style={{
                                fontFamily:
                                    "'Playfair Display', Georgia, serif",
                            }}
                        >
                            Infrastructure availability and performance overview
                            using ICMP monitoring.
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <select
                            value={selectedTemplate ?? ''}
                            onChange={(event) =>
                                router.get(
                                    '/network-monitoring',
                                    { template: event.target.value || undefined },
                                    { replace: true },
                                )
                            }
                            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-700 shadow-sm"
                            aria-label="Filter monitoring by template"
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
                            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
                        >
                            Create template
                        </button>
                        <button
                            onClick={refresh}
                            className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 shadow-sm transition hover:bg-slate-50"
                        >
                            <RefreshCw size={17} />
                        </button>
                        <span className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-600 shadow-sm">
                            Last checked:{' '}
                            {lastChecked
                                ? new Date(lastChecked).toLocaleString()
                                : 'Never'}
                        </span>
                    </div>
                </header>
                <div className="mb-4 grid gap-4 md:grid-cols-3">
                    {[
                        [
                            <Server key="s" />,
                            'Monitored Devices',
                            summary.monitored,
                            'Total devices being monitored',
                            'blue',
                        ],
                        [
                            <CheckCircle2 key="o" />,
                            'Online',
                            summary.online,
                            `${summary.monitored ? Math.round((summary.online / summary.monitored) * 100) : 0}% of monitored devices`,
                            'green',
                        ],
                        [
                            <XCircle key="f" />,
                            'Offline',
                            summary.offline,
                            `${summary.monitored ? Math.round((summary.offline / summary.monitored) * 100) : 0}% of monitored devices`,
                            'red',
                        ],
                    ].map(([icon, title, value, note, color]) => (
                        <section
                            key={String(title)}
                            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                        >
                            <div className="flex items-center gap-3">
                                <span
                                    className={`rounded-xl p-2 ${color === 'green' ? 'bg-emerald-100 text-emerald-600' : color === 'red' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}
                                >
                                    {icon}
                                </span>
                                <p className="text-sm font-semibold">{title}</p>
                            </div>
                            <p className="mt-2 text-3xl font-bold">{value}</p>
                            <p className="text-xs text-slate-500">{note}</p>
                        </section>
                    ))}
                </div>
                <div className="mb-4 grid gap-4 xl:grid-cols-2">
                    <Chart
                        title="Latency History"
                        subtitle="Average response time of monitored devices."
                        color="#1677ff"
                        values={chartResults}
                        suffix="ms"
                    />
                    <Chart
                        title="Packet Loss History"
                        subtitle="Percentage of lost packets during monitoring."
                        color="#16a34a"
                        values={chartResults}
                        suffix="%"
                    />
                </div>
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5">
                        <div className="flex gap-3">
                            <span className="rounded-lg bg-blue-50 p-2 text-blue-600">
                                <Server size={20} />
                            </span>
                            <div>
                                <h2
                                    className="text-2xl text-slate-900"
                                    style={{
                                        fontFamily:
                                            "'Playfair Display', Georgia, serif",
                                        fontWeight: 700,
                                    }}
                                >
                                    Device Monitoring
                                </h2>
                                <p className="text-xs text-slate-500">
                                    List of devices and their current network
                                    status.
                                </p>
                            </div>
                        </div>
                        <label className="relative">
                            <Search
                                className="absolute top-2.5 left-3 text-slate-400"
                                size={16}
                            />
                            <input
                                className="rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-3 pl-9 text-sm outline-none focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
                                placeholder="Search device..."
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                            />
                        </label>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-200 text-left text-sm">
                            <thead className="bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
                                <tr>
                                    {[
                                        'Device',
                                        'Target IP',
                                        'Status',
                                        'Latency',
                                        'Packet loss',
                                        'Last checked',
                                        'Monitoring',
                                    ].map((title) => (
                                        <th
                                            key={title}
                                            className="p-4 font-semibold"
                                        >
                                            {title}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((device) => {
                                    const result = device.monitoring_results[0];
                                    return (
                                        <tr
                                            key={device.id}
                                            className="border-t border-slate-100 transition-colors hover:bg-blue-50/40"
                                        >
                                            <td className="p-4">
                                                <Link
                                                    href={`/network-monitoring/${device.id}`}
                                                    className="flex items-center gap-2 font-semibold text-blue-700 hover:underline"
                                                >
                                                    <span className="text-slate-600">
                                                        {icon(
                                                            device.device_type,
                                                        )}
                                                    </span>
                                                    {device.name}
                                                </Link>
                                            </td>
                                            <td className="p-4">
                                                {device.ip_addresses[0]
                                                    ?.address ??
                                                    'No primary IP'}
                                            </td>
                                            <td className="p-4">
                                                <span
                                                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${result?.status === 'online' ? 'bg-emerald-100 text-emerald-700' : result?.status === 'offline' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'}`}
                                                >
                                                    {result?.status
                                                        ? `${result.status === 'online' ? 'Online' : 'Offline'}`
                                                        : 'Not checked'}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                {result?.latency == null
                                                    ? '-'
                                                    : result.latency + ' ms'}
                                            </td>
                                            <td className="p-4">
                                                {result
                                                    ? `${result.packet_loss}%`
                                                    : '-'}
                                            </td>
                                            <td className="p-4">
                                                {result
                                                    ? new Date(
                                                          result.checked_at,
                                                      ).toLocaleString()
                                                    : '-'}
                                            </td>
                                            <td className="p-4">
                                                <button
                                                    onClick={() =>
                                                        toggle(device)
                                                    }
                                                    className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-800"
                                                >
                                                    {device.monitoring_config
                                                        ?.enabled
                                                        ? ' Disable'
                                                        : 'Enable'}
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </section>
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

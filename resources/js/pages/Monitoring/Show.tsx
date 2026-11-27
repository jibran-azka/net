import { Head, Link, router, useForm } from '@inertiajs/react';
type Device = {
    id: number;
    name: string;
    monitoring_config: {
        enabled: boolean;
        interval_seconds: number;
        timeout_seconds: number;
        packet_count: number;
    } | null;
};
type Result = {
    id: number;
    status: string;
    latency: number | null;
    packet_loss: number;
    packets_sent: number;
    packets_received: number;
    error_message: string | null;
    checked_at: string;
};
export default function Show({
    device,
    results,
}: {
    device: Device;
    results: Result[];
}) {
    const c = device.monitoring_config ?? {
        enabled: false,
        interval_seconds: 60,
        timeout_seconds: 2,
        packet_count: 4,
    };
    const form = useForm(c);
    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.put(`/network-monitoring/${device.id}`);
    };
    return (
        <>
            <Head title={`${device.name} Monitoring`} />
            <main className="min-h-0 flex-1 p-6 pb-12 text-slate-800">
                <Link
                    href="/network-monitoring"
                    className="text-sm text-blue-600"
                >
                    {'<-'} Network Monitoring
                </Link>
                <h1 className="mt-2 text-2xl font-bold">{device.name}</h1>
                <form
                    className="my-6 grid gap-3 rounded-xl border bg-white p-5 md:grid-cols-4"
                    onSubmit={submit}
                >
                    <label>
                        Interval (seconds)
                        <input
                            className="mt-1 w-full rounded border p-2"
                            type="number"
                            min="30"
                            value={form.data.interval_seconds}
                            onChange={(e) =>
                                form.setData(
                                    'interval_seconds',
                                    Number(e.target.value),
                                )
                            }
                        />
                    </label>
                    <label>
                        Timeout (seconds)
                        <input
                            className="mt-1 w-full rounded border p-2"
                            type="number"
                            min="1"
                            value={form.data.timeout_seconds}
                            onChange={(e) =>
                                form.setData(
                                    'timeout_seconds',
                                    Number(e.target.value),
                                )
                            }
                        />
                    </label>
                    <label>
                        Packet count
                        <input
                            className="mt-1 w-full rounded border p-2"
                            type="number"
                            min="1"
                            value={form.data.packet_count}
                            onChange={(e) =>
                                form.setData(
                                    'packet_count',
                                    Number(e.target.value),
                                )
                            }
                        />
                    </label>
                    <label className="flex items-end gap-2 pb-2">
                        <input
                            type="checkbox"
                            checked={form.data.enabled}
                            onChange={(e) =>
                                form.setData('enabled', e.target.checked)
                            }
                        />{' '}
                        Enabled
                    </label>
                    <button className="rounded bg-blue-600 px-4 py-2 text-white md:col-span-4">
                        Save configuration
                    </button>
                </form>
                <h2 className="mb-3 text-lg font-semibold">History</h2>
                <div className="overflow-x-auto rounded-xl border">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50">
                            <tr>
                                {[
                                    'Time',
                                    'Status',
                                    'Latency',
                                    'Loss',
                                    'Packets',
                                    'Error',
                                ].map((h) => (
                                    <th key={h} className="p-3">
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {results.map((r) => (
                                <tr key={r.id} className="border-t">
                                    <td className="p-3">
                                        {new Date(
                                            r.checked_at,
                                        ).toLocaleString()}
                                    </td>
                                    <td className="p-3">{r.status}</td>
                                    <td className="p-3">
                                        {r.latency == null
                                            ? '-'
                                            : r.latency + ' ms'}
                                    </td>
                                    <td className="p-3">{r.packet_loss}%</td>
                                    <td className="p-3">
                                        {r.packets_received}/{r.packets_sent}
                                    </td>
                                    <td className="p-3">
                                        {r.error_message ?? '-'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </main>
        </>
    );
}

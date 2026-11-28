import { Link, useForm } from '@inertiajs/react';
import { ClipboardList } from 'lucide-react';

export type DeviceValues = {
    name: string;
    hostname: string;
    device_type: string;
    vendor: string;
    model: string;
    serial_number: string;
    mac_address: string;
    device_template_id: number | null;
    lifecycle_status: string;
    description: string;
};

export type DeviceTemplate = {
    id: number;
    name: string;
};

export default function DeviceForm({
    device,
    deviceTypes,
    statuses,
    templates = [],
    method = 'post',
}: {
    device: DeviceValues & { id?: number };
    deviceTypes: string[];
    statuses: string[];
    templates?: DeviceTemplate[];
    method?: 'post' | 'put';
}) {
    const form = useForm(device);
    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        if (method === 'post') {
            form.post('/devices');
        } else {
            form.put(`/devices/${device.id}`);
        }
    };
    const fields: Array<[keyof DeviceValues, string]> = [
        ['name', 'Device Name *'],
        ['hostname', 'Hostname'],
        ['vendor', 'Vendor'],
        ['model', 'Model'],
        ['serial_number', 'Serial Number'],
        ['mac_address', 'MAC Address'],
    ];
    const applyTemplate = (templateId: string) => {
        form.setData((data) => ({
            ...data,
            device_template_id: templateId ? Number(templateId) : null,
        }));
    };
    return (
        <form
            onSubmit={submit}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
            <div className="flex items-start gap-3 border-b border-slate-200 p-5 md:p-6">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                    <ClipboardList size={19} />
                </span>
                <div>
                    <h2
                        className="text-2xl leading-tight text-slate-900"
                        style={{
                            fontFamily: "'Playfair Display', Georgia, serif",
                            fontWeight: 700,
                        }}
                    >
                        Device details
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                        Provide the information used to identify and manage this
                        network asset.
                    </p>
                </div>
            </div>
            <div className="space-y-6 p-5 md:p-6">
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    <div>
                        <label className="mb-2 block text-sm font-bold text-slate-800">
                            Template
                        </label>
                        <select
                            value={form.data.device_template_id ?? ''}
                            onChange={(e) => applyTemplate(e.target.value)}
                            className="w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm transition outline-none hover:border-slate-400 focus:border-blue-600 focus:ring-3 focus:ring-blue-100"
                        >
                            <option value="">No template</option>
                            {templates.map((template) => (
                                <option key={template.id} value={template.id}>
                                    {template.name}
                                </option>
                            ))}
                        </select>
                        <p className="mt-1 text-xs text-slate-500">
                            Use this to group devices by building or site.
                        </p>
                    </div>
                    {fields.map(([key, label]) => (
                        <div key={key}>
                            <label className="mb-2 block text-sm font-bold text-slate-800">
                                {label.endsWith(' *') ? (
                                    <>
                                        {label.slice(0, -2)}{' '}
                                        <span className="text-rose-600">*</span>
                                    </>
                                ) : (
                                    label
                                )}
                            </label>
                            <input
                                className="w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm transition outline-none hover:border-slate-400 focus:border-blue-600 focus:ring-3 focus:ring-blue-100"
                                required={key === 'name'}
                                value={form.data[key] ?? ''}
                                onChange={(e) =>
                                    form.setData(key, e.target.value)
                                }
                            />
                            {form.errors[key] && (
                                <p className="mt-1 text-sm text-red-600">
                                    {form.errors[key]}
                                </p>
                            )}
                            {key === 'mac_address' && (
                                <p className="mt-1 text-xs text-slate-500">
                                    Required if this device will be monitored.
                                </p>
                            )}
                        </div>
                    ))}
                    <div>
                        <label className="mb-2 block text-sm font-bold text-slate-800">
                            Device Type <span className="text-rose-600">*</span>
                        </label>
                        <select
                            className="w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm transition outline-none hover:border-slate-400 focus:border-blue-600 focus:ring-3 focus:ring-blue-100"
                            value={form.data.device_type}
                            onChange={(e) =>
                                form.setData('device_type', e.target.value)
                            }
                        >
                            {deviceTypes.map((type) => (
                                <option key={type} value={type}>
                                    {type.replaceAll('_', ' ').toUpperCase()}
                                </option>
                            ))}
                        </select>
                        {form.errors.device_type && (
                            <p className="mt-1 text-sm text-red-600">
                                {form.errors.device_type}
                            </p>
                        )}
                    </div>
                    <div>
                        <label className="mb-2 block text-sm font-bold text-slate-800">
                            Lifecycle Status{' '}
                            <span className="text-rose-600">*</span>
                        </label>
                        <select
                            className="w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm transition outline-none hover:border-slate-400 focus:border-blue-600 focus:ring-3 focus:ring-blue-100"
                            value={form.data.lifecycle_status}
                            onChange={(e) =>
                                form.setData('lifecycle_status', e.target.value)
                            }
                        >
                            {statuses.map((status) => (
                                <option key={status} value={status}>
                                    {status.toUpperCase()}
                                </option>
                            ))}
                        </select>
                        {form.errors.lifecycle_status && (
                            <p className="mt-1 text-sm text-red-600">
                                {form.errors.lifecycle_status}
                            </p>
                        )}
                    </div>
                </div>
                <div>
                    <label className="mb-2 block text-sm font-bold text-slate-800">
                        Description
                    </label>
                    <textarea
                        className="w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm transition outline-none hover:border-slate-400 focus:border-blue-600 focus:ring-3 focus:ring-blue-100"
                        rows={4}
                        value={form.data.description}
                        onChange={(e) =>
                            form.setData('description', e.target.value)
                        }
                    />
                    {form.errors.description && (
                        <p className="mt-1 text-sm text-red-600">
                            {form.errors.description}
                        </p>
                    )}
                </div>
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-5 py-4 md:px-6">
                <Link
                    href="/devices"
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
                >
                    Cancel
                </Link>
                <button
                    disabled={form.processing}
                    className="rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-700/20 transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {form.processing ? 'Saving...' : 'Save Device'}
                </button>
            </div>
        </form>
    );
}

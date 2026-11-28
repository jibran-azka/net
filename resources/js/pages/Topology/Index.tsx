import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    Background,
    Controls,
    Handle,
    Position,
    ReactFlow,
    ReactFlowProvider,
    useEdgesState,
    useNodesState,
    useReactFlow,
    type Edge,
    type Node,
    type NodeProps,
} from '@xyflow/react';
import {
    CheckCircle2,
    CircleAlert,
    CircleHelp,
    GitBranch,
    Plus,
    Search,
} from 'lucide-react';
import { DeviceIcon, deviceTypeLabel } from '@/components/device-icon';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import '@xyflow/react/dist/style.css';

type Interface = {
    id: number;
    name: string;
    mac_address: string | null;
    description: string | null;
};
type Device = {
    id: number;
    name: string;
    hostname: string | null;
    device_type: string;
    vendor: string | null;
    model: string | null;
    location: string | null;
    lifecycle_status: string;
    latest_monitoring_result?: {
        status: string;
        latency: number | null;
        checked_at: string | null;
    } | null;
    interfaces: Interface[];
    ip_addresses: { address: string; is_primary: boolean }[];
    topology_positions: { position_x: number; position_y: number }[];
};
type DeviceLink = {
    id: number;
    source_interface_id: number;
    target_interface_id: number;
    connection_type: string;
    label: string | null;
    status: string;
    notes: string | null;
    source_interface: Interface & { device: Device };
    target_interface: Interface & { device: Device };
};
type DeviceNodeData = { device: Device };

const monitoringStatus = (device: Device) =>
    device.lifecycle_status === 'maintenance'
        ? 'maintenance'
        : (device.latest_monitoring_result?.status ?? 'unknown');
const statusMeta = (status: string) =>
    status === 'online'
        ? {
              label: 'Online',
              className: 'bg-emerald-50 text-emerald-700',
              Icon: CheckCircle2,
          }
        : status === 'offline'
          ? {
                label: 'Offline',
                className: 'bg-rose-50 text-rose-700',
                Icon: CircleAlert,
            }
          : status === 'maintenance'
            ? {
                  label: 'Maintenance',
                  className: 'bg-amber-50 text-amber-700',
                  Icon: CircleHelp,
              }
          : {
                label: 'Not Monitored',
                className: 'bg-slate-100 text-slate-600',
                Icon: CircleHelp,
            };
const linkEdge = (link: DeviceLink): Edge => ({
    id: String(link.id),
    source: String(link.source_interface.device.id),
    target: String(link.target_interface.device.id),
    type: 'smoothstep',
    animated: link.status === 'active',
    className:
        link.status === 'active'
            ? 'topology-live-edge'
            : 'topology-static-edge',
    label: `${link.source_interface.name} - ${link.target_interface.name}${link.label ? ` | ${link.label}` : ''}`,
    style: {
        stroke:
            link.status === 'active'
                ? '#2563eb'
                : link.status === 'inactive'
                  ? '#94a3b8'
                  : '#ca8a04',
        strokeWidth: link.status === 'active' ? 2.5 : 2,
    },
    data: { linkId: link.id },
});

function DeviceNode({ data, selected }: NodeProps<Node<DeviceNodeData>>) {
    const { device } = data;
    const deviceStatus = monitoringStatus(device);
    const statusDot =
        deviceStatus === 'online'
            ? 'bg-emerald-500'
            : deviceStatus === 'offline'
              ? 'bg-rose-500'
              : deviceStatus === 'maintenance'
                ? 'bg-amber-500'
                : 'bg-slate-400';
    const statusBorder =
        deviceStatus === 'offline'
            ? 'border-rose-300'
            : deviceStatus === 'maintenance'
              ? 'border-amber-300'
              : 'border-slate-200';
    return (
        <div
            className={`relative w-40 rounded-xl border bg-white px-3 py-2.5 shadow-[0_3px_8px_rgba(15,23,42,0.14)] transition-shadow hover:shadow-[0_7px_16px_rgba(15,23,42,0.16)] ${selected ? 'border-blue-500 ring-2 ring-blue-200' : statusBorder}`}
        >
            <Handle type="target" position={Position.Top} />
            <div className="flex min-w-0 items-center gap-1.5">
                <span
                    className={`size-2 shrink-0 rounded-full ${statusDot}`}
                    title={statusMeta(deviceStatus).label}
                />
                <p className="truncate font-mono text-[11px] font-bold text-slate-800">
                    {device.name}
                </p>
            </div>
            <p className="mt-1 truncate text-[11px] text-slate-500">
                {deviceTypeLabel(device.device_type)}
            </p>
            <Handle type="source" position={Position.Bottom} />
        </div>
    );
}
const nodeTypes = { device: DeviceNode };

function DeviceDetailPanel({
    device,
    links,
    onConnect,
}: {
    device: Device;
    links: DeviceLink[];
    onConnect: () => void;
}) {
    const status = statusMeta(monitoringStatus(device));
    const StatusIcon = status.Icon;
    const primaryIp =
        device.ip_addresses.find((ip) => ip.is_primary)?.address ??
        device.ip_addresses[0]?.address;
    const deviceLinks = links.filter(
        (link) =>
            link.source_interface.device.id === device.id ||
            link.target_interface.device.id === device.id,
    );
    const info = [
        ['Hostname', device.hostname],
        ['Device Type', device.device_type.replaceAll('_', ' ')],
        ['Vendor', device.vendor],
        ['Model', device.model],
        ['Location', device.location],
        ['Primary IP', primaryIp],
    ];

    return (
        <div className="space-y-4 text-slate-800">
            <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold">Device Details</h2>
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                    Selected
                </span>
            </div>
            <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
                <span className="rounded-xl bg-blue-50 p-3 text-blue-600">
                    <DeviceIcon type={device.device_type} size={27} />
                </span>
                <div className="min-w-0">
                    <p className="truncate font-medium">{device.name}</p>
                    <p className="text-xs tracking-wide text-slate-500 uppercase">
                        {deviceTypeLabel(device.device_type)}
                    </p>
                    <span
                        className={
                            'mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ' +
                            status.className
                        }
                    >
                        <StatusIcon size={12} />
                        {status.label}
                    </span>
                </div>
            </div>
            <section>
                <h3 className="mb-2 text-sm font-semibold">
                    Device Information
                </h3>
                <div className="divide-y divide-slate-200 border-y border-slate-200 text-xs">
                    {info.map(([label, value]) => (
                        <div
                            key={label}
                            className="grid grid-cols-2 gap-3 py-2"
                        >
                            <span className="text-slate-500">{label}</span>
                            <span>{value || 'Not available'}</span>
                        </div>
                    ))}
                </div>
            </section>
            <section className="border-t border-slate-200 pt-4">
                <h3 className="mb-2 text-sm font-semibold">
                    Network Interfaces
                </h3>
                {device.interfaces.length ? (
                    <div className="space-y-2">
                        {device.interfaces.map((item) => (
                            <div
                                key={item.id}
                                className="rounded-lg bg-slate-50 p-2"
                            >
                                <p className="text-xs font-semibold">
                                    {item.name}
                                </p>
                                <p className="mt-1 text-[11px] text-slate-500">
                                    MAC Address:{' '}
                                    {item.mac_address || 'Not available'}
                                </p>
                                <span className="mt-1 inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                                    Available
                                </span>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-xs text-slate-500">
                        No interfaces registered.
                    </p>
                )}
            </section>
            <section className="border-t border-slate-200 pt-4">
                <h3 className="mb-2 text-sm font-semibold text-slate-800">
                    Connections
                </h3>
                {deviceLinks.length ? (
                    <div className="space-y-2">
                        {deviceLinks.map((link) => (
                            <div
                                key={link.id}
                                className="rounded-lg border border-blue-100 bg-blue-50 p-2 text-xs"
                            >
                                <p className="font-medium text-slate-700">
                                    {link.source_interface.device.name} |{' '}
                                    {link.source_interface.name}
                                </p>
                                <p className="text-slate-500">
                                    to {link.target_interface.device.name} |{' '}
                                    {link.target_interface.name}
                                </p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
                        No connections for this device yet.
                    </p>
                )}
            </section>
            <button
                type="button"
                className="w-full rounded-full bg-blue-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
                onClick={onConnect}
            >
                Connect Interface
            </button>
            <Link
                className="block w-full rounded-full border border-blue-200 bg-blue-50 px-3 py-2 text-center text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                href={`/devices/${device.id}`}
            >
                View Device Details
            </Link>
            <p className="text-[11px] text-slate-400">
                Panel detail perangkat dari data inventory.
            </p>
        </div>
    );
}

function ConnectionForm({
    devices,
    link,
    onClose,
}: {
    devices: Device[];
    link?: DeviceLink;
    onClose: () => void;
}) {
    const form = useForm({
        source_interface_id: String(link?.source_interface_id ?? ''),
        target_interface_id: String(link?.target_interface_id ?? ''),
        connection_type: link?.connection_type ?? 'ethernet',
        label: link?.label ?? '',
        status: link?.status ?? 'active',
        notes: link?.notes ?? '',
    });
    useEffect(() => {
        const close = (event: KeyboardEvent) =>
            event.key === 'Escape' && onClose();
        window.addEventListener('keydown', close);
        return () => window.removeEventListener('keydown', close);
    }, [onClose]);
    const interfaces = devices.flatMap((device) =>
        device.interfaces.map((item) => ({ ...item, device })),
    );
    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        const options = { onSuccess: onClose };
        link
            ? form.put(`/network-topology/links/${link.id}`, options)
            : form.post('/network-topology/links', options);
    };
    return (
        <form onSubmit={submit} className="space-y-3">
            <h2 className="text-lg font-semibold">
                {link ? 'Edit Connection' : 'Add Connection'}
            </h2>
            <p className="text-xs text-slate-500">
                Pilih interface dari perangkat asal dan perangkat tujuan yang
                sudah terdaftar di inventory.
            </p>
            <select
                required
                className="w-full rounded border p-2"
                value={form.data.source_interface_id}
                onChange={(event) =>
                    form.setData('source_interface_id', event.target.value)
                }
            >
                <option value="">Source interface</option>
                {interfaces.map((item) => (
                    <option key={item.id} value={item.id}>
                        {item.device.name} - {item.name}
                    </option>
                ))}
            </select>
            <select
                required
                className="w-full rounded border p-2"
                value={form.data.target_interface_id}
                onChange={(event) =>
                    form.setData('target_interface_id', event.target.value)
                }
            >
                <option value="">Target interface</option>
                {interfaces.map((item) => (
                    <option key={item.id} value={item.id}>
                        {item.device.name} - {item.name}
                    </option>
                ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
                <select
                    className="rounded border p-2"
                    value={form.data.connection_type}
                    onChange={(event) =>
                        form.setData('connection_type', event.target.value)
                    }
                >
                    {['ethernet', 'fiber', 'wireless', 'serial', 'other'].map(
                        (item) => (
                            <option key={item}>{item}</option>
                        ),
                    )}
                </select>
                <select
                    className="rounded border p-2"
                    value={form.data.status}
                    onChange={(event) =>
                        form.setData('status', event.target.value)
                    }
                >
                    {['active', 'inactive', 'unknown'].map((item) => (
                        <option key={item}>{item}</option>
                    ))}
                </select>
            </div>
            <input
                className="w-full rounded border p-2"
                placeholder="Label (optional)"
                value={form.data.label}
                onChange={(event) => form.setData('label', event.target.value)}
            />
            <textarea
                className="w-full rounded border p-2"
                placeholder="Notes (optional)"
                value={form.data.notes}
                onChange={(event) => form.setData('notes', event.target.value)}
            />
            {Object.entries(form.errors).map(([field, error]) => (
                <p
                    key={field}
                    className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700"
                >
                    {error}
                </p>
            ))}
            <div className="flex justify-end gap-2">
                <button
                    type="button"
                    className="rounded border px-3 py-2"
                    onClick={onClose}
                >
                    Cancel
                </button>
                <button
                    className="rounded bg-blue-600 px-3 py-2 text-white"
                    disabled={form.processing}
                >
                    Save connection
                </button>
            </div>
        </form>
    );
}

function DraggableConnectionDialog({
    devices,
    link,
    onClose,
}: {
    devices: Device[];
    link: DeviceLink | null;
    onClose: () => void;
}) {
    const [offset, setOffset] = useState({ x: 0, y: 0 });
    const drag = useRef<{ pointerId: number; x: number; y: number } | null>(
        null,
    );
    const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
        drag.current = {
            pointerId: event.pointerId,
            x: event.clientX - offset.x,
            y: event.clientY - offset.y,
        };
        event.currentTarget.setPointerCapture(event.pointerId);
    };
    const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
        if (!drag.current || drag.current.pointerId !== event.pointerId) return;
        setOffset({
            x: event.clientX - drag.current.x,
            y: event.clientY - drag.current.y,
        });
    };
    const stopDragging = (event: React.PointerEvent<HTMLDivElement>) => {
        if (drag.current?.pointerId === event.pointerId) drag.current = null;
    };
    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/25 p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Connection form"
            onClick={onClose}
        >
            <div
                className="relative w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white text-slate-800 shadow-2xl"
                onClick={(event) => event.stopPropagation()}
                style={{
                    width: 'min(32rem, calc(100vw - 2rem))',
                    maxHeight: 'min(90vh, 45rem)',
                    transform: `translate(${offset.x}px, ${offset.y}px)`,
                }}
            >
                <div
                    className="flex cursor-move items-center justify-between border-b border-slate-200 px-5 py-3 select-none"
                    onPointerDown={onPointerDown}
                    onPointerMove={onPointerMove}
                    onPointerUp={stopDragging}
                    onPointerCancel={stopDragging}
                >
                    <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                        {link ? 'Edit Connection' : 'Add Connection'}
                    </span>
                    <button
                        type="button"
                        className="cursor-pointer rounded px-2 py-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        onPointerDown={(event) => event.stopPropagation()}
                        onClick={onClose}
                        aria-label="Close connection form"
                    >
                        x
                    </button>
                </div>
                <div className="p-5">
                    <ConnectionForm
                        devices={devices}
                        link={link ?? undefined}
                        onClose={onClose}
                    />
                </div>
            </div>
        </div>
    );
}

function TopologyCanvas({
    devices,
    links,
    templates,
    selectedTemplate,
}: {
    devices: Device[];
    links: DeviceLink[];
    templates: Array<{ id: number; name: string }>;
    selectedTemplate: number | null;
}) {
    const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
    const [selectedLink, setSelectedLink] = useState<DeviceLink | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState('');
    const { screenToFlowPosition } = useReactFlow();
    const selectNode = (node: Node) => {
        setSelectedDevice((node.data as DeviceNodeData).device);
        setSelectedLink(null);
        setShowForm(false);
    };
    const initialNodes = useMemo<Node<DeviceNodeData>[]>(
        () =>
            devices.flatMap((device) =>
                device.topology_positions[0]
                    ? [
                          {
                              id: String(device.id),
                              type: 'device',
                              data: { device },
                              position: {
                                  x: device.topology_positions[0].position_x,
                                  y: device.topology_positions[0].position_y,
                              },
                          },
                      ]
                    : [],
            ),
        [devices],
    );
    const initialEdges = useMemo(
        () =>
            links
                .filter(
                    (link) =>
                        initialNodes.some(
                            (node) =>
                                node.id ===
                                String(link.source_interface.device.id),
                        ) &&
                        initialNodes.some(
                            (node) =>
                                node.id ===
                                String(link.target_interface.device.id),
                        ),
                )
                .map(linkEdge),
        [links, initialNodes],
    );
    const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
    const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
    // Inertia can restore a page component from browser history. A connection
    // form that was open on the previous visit must never cover the topology
    // when this screen is entered again.
    useLayoutEffect(() => {
        setShowForm(false);
        setSelectedLink(null);
    }, []);
    useEffect(() => {
        setEdges(initialEdges);
    }, [initialEdges, setEdges]);
    useEffect(() => {
        setShowForm(false);
        setSelectedLink(null);
    }, [devices, links]);
    useEffect(() => {
        if (selectedDevice) setShowForm(false);
    }, [selectedDevice]);
    const closeForm = () => {
        setShowForm(false);
        setSelectedLink(null);
    };
    const newConnection = () => {
        setSelectedLink(null);
        setShowForm(true);
    };
    const onDrop = (event: React.DragEvent<HTMLElement>) => {
        event.preventDefault();
        const id = event.dataTransfer.getData('application/netatlas-device');
        const device = devices.find((item) => String(item.id) === id);
        if (!device || nodes.some((node) => node.id === id)) return;
        const position = screenToFlowPosition({
            x: event.clientX,
            y: event.clientY,
        });
        setNodes((current) => [
            ...current,
            { id, type: 'device', data: { device }, position },
        ]);
        router.put(
            '/network-topology/positions',
            {
                device_id: device.id,
                position_x: position.x,
                position_y: position.y,
            },
            { preserveScroll: true },
        );
    };
    const filtered = devices.filter(
        (device) =>
            device.name.toLowerCase().includes(search.toLowerCase()) ||
            device.device_type.includes(search.toLowerCase()),
    );
    return (
        <>
            <Head title="Network Topology" />
            <style>{`
                @keyframes topologyPacketFlow { to { stroke-dashoffset: -28; } }
                .topology-live-edge path {
                    stroke: #2563eb !important;
                    stroke-dasharray: 7 9;
                    animation: topologyPacketFlow 1.1s linear infinite;
                    filter: drop-shadow(0 0 3px rgba(37, 99, 235, .32));
                }
                .topology-live-edge .react-flow__edge-textbg { fill: #fff; }
                .topology-live-edge .react-flow__edge-text { fill: #1d4ed8; font-weight: 600; }
            `}</style>
            <main className="min-h-screen bg-slate-50 p-4 text-slate-800 md:p-6 lg:h-[calc(100vh-1rem)] lg:min-h-150">
                <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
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
                                Topology
                            </span>
                        </h1>
                        <p
                            className="mt-3 text-base text-slate-500 italic"
                            style={{
                                fontFamily:
                                    "'Playfair Display', Georgia, serif",
                            }}
                        >
                            Visualize device relationships and manage physical
                            network connections.
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <select
                            value={selectedTemplate ?? ''}
                            onChange={(event) =>
                                router.get(
                                    '/network-topology',
                                    { template: event.target.value || undefined },
                                    { replace: true },
                                )
                            }
                            className="hidden rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm sm:block"
                            aria-label="Filter topology by template"
                        >
                            <option value="">All templates</option>
                            {templates.map((template) => (
                                <option key={template.id} value={template.id}>
                                    {template.name}
                                </option>
                            ))}
                        </select>
                        <span className="hidden rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm sm:inline-flex">
                            <GitBranch
                                size={15}
                                className="mr-2 text-blue-700"
                            />
                            {links.length} connection
                            {links.length === 1 ? '' : 's'}
                        </span>
                        <button
                            className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-700/20 transition hover:bg-blue-800"
                            onClick={newConnection}
                        >
                            <Plus size={17} /> Add connection
                        </button>
                    </div>
                </div>
                {devices.length === 0 ? (
                    <div className="rounded-xl border bg-white p-8 text-center shadow-sm">
                        <p className="font-medium">No devices available yet.</p>
                        <Link
                            className="mt-2 inline-block text-blue-600"
                            href="/devices/create"
                        >
                            Add a device in Network Inventory
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 lg:h-[calc(100%-9rem)] lg:grid-cols-[270px_1fr_310px]">
                        <aside className="order-2 max-h-96 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:order-none lg:max-h-none">
                            <div className="flex items-center gap-3">
                                <span className="flex size-9 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                                    <GitBranch size={17} />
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
                                        Devices
                                    </h2>
                                    <p className="text-[11px] text-slate-500">
                                        Drag onto the canvas
                                    </p>
                                </div>
                            </div>
                            <div className="relative mt-4">
                                <Search
                                    size={15}
                                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
                                />
                                <input
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-3 pl-9 text-sm transition outline-none focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
                                    placeholder="Search devices"
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                />
                            </div>
                            {filtered.map((device) => (
                                <button
                                    key={device.id}
                                    className="mt-2 flex w-full items-center gap-3 rounded-xl border border-transparent p-2.5 text-left transition hover:border-blue-100 hover:bg-blue-50"
                                    draggable
                                    onDragStart={(event) => {
                                        event.dataTransfer.setData(
                                            'application/netatlas-device',
                                            String(device.id),
                                        );
                                        event.dataTransfer.effectAllowed =
                                            'copy';
                                    }}
                                >
                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                                        <DeviceIcon
                                            type={device.device_type}
                                            size={19}
                                        />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold text-slate-700">
                                            {device.name}
                                        </p>
                                        <p className="text-[10px] font-medium tracking-wide text-slate-400 uppercase">
                                            {deviceTypeLabel(
                                                device.device_type,
                                            )}
                                        </p>
                                    </span>
                                    <span
                                        className={
                                            'size-2 shrink-0 rounded-full ' +
                                            (monitoringStatus(device) ===
                                            'online'
                                                ? 'bg-emerald-500'
                                                : monitoringStatus(device) ===
                                                    'offline'
                                                  ? 'bg-rose-500'
                                                  : 'bg-slate-300')
                                        }
                                        title={
                                            statusMeta(monitoringStatus(device))
                                                .label
                                        }
                                    />
                                </button>
                            ))}
                        </aside>
                        <section
                            className="relative order-1 h-[58svh] min-h-105 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm lg:order-none lg:h-auto"
                            onDragOver={(event) => event.preventDefault()}
                            onDrop={onDrop}
                        >
                            <ReactFlow
                                nodes={nodes}
                                edges={edges}
                                nodeTypes={nodeTypes}
                                onNodesChange={onNodesChange}
                                onEdgesChange={onEdgesChange}
                                onPaneClick={() => {
                                    setShowForm(false);
                                    setSelectedLink(null);
                                }}
                                onNodeClick={(_, node) => selectNode(node)}
                                onEdgeClick={(_, edge) => {
                                    setSelectedDevice(null);
                                    setSelectedLink(
                                        links.find(
                                            (link) =>
                                                link.id === edge.data?.linkId,
                                        ) ?? null,
                                    );
                                }}
                                onNodeDragStop={(_, node) =>
                                    router.put(
                                        '/network-topology/positions',
                                        {
                                            device_id: Number(node.id),
                                            position_x: node.position.x,
                                            position_y: node.position.y,
                                        },
                                        { preserveScroll: true },
                                    )
                                }
                                onNodeDoubleClick={(_, node) =>
                                    selectNode(node)
                                }
                                zoomOnDoubleClick={false}
                                connectOnClick={false}
                                fitView
                            >
                                <Background />
                                <Controls />
                            </ReactFlow>
                            {nodes.length === 0 && (
                                <p className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500 shadow-sm">
                                    Drag devices here to build your topology.
                                </p>
                            )}
                        </section>
                        <aside className="order-3 max-h-96 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:order-none lg:max-h-full">
                            {selectedDevice ? (
                                <DeviceDetailPanel
                                    device={selectedDevice}
                                    links={links}
                                    onConnect={newConnection}
                                />
                            ) : selectedLink ? (
                                <div className="space-y-4">
                                    <h2 className="font-semibold">
                                        Connection Details
                                    </h2>
                                    <p className="text-sm">
                                        {
                                            selectedLink.source_interface.device
                                                .name
                                        }{' '}
                                        | {selectedLink.source_interface.name}
                                        <br />
                                        to{' '}
                                        {
                                            selectedLink.target_interface.device
                                                .name
                                        }{' '}
                                        | {selectedLink.target_interface.name}
                                    </p>
                                    <p className="text-sm text-slate-500 capitalize">
                                        {selectedLink.connection_type} |{' '}
                                        {selectedLink.status}
                                    </p>
                                    <button
                                        className="text-sm text-blue-600"
                                        onClick={() => setShowForm(true)}
                                    >
                                        Edit connection
                                    </button>
                                    <button
                                        className="ml-4 text-sm text-red-600"
                                        onClick={() =>
                                            confirm(
                                                'Delete this connection?',
                                            ) &&
                                            router.delete(
                                                `/network-topology/links/${selectedLink.id}`,
                                            )
                                        }
                                    >
                                        Delete connection
                                    </button>
                                </div>
                            ) : (
                                <p className="text-sm text-slate-500">
                                    Select a canvas device or connection to view
                                    details.
                                </p>
                            )}
                        </aside>
                    </div>
                )}
            </main>
            {showForm && (
                <DraggableConnectionDialog
                    devices={devices}
                    link={selectedLink}
                    onClose={closeForm}
                />
            )}
        </>
    );
}

export default function Topology(props: {
    devices: Device[];
    links: DeviceLink[];
    templates: Array<{ id: number; name: string }>;
    selectedTemplate: number | null;
}) {
    return (
        <ReactFlowProvider>
            <TopologyCanvas {...props} />
        </ReactFlowProvider>
    );
}

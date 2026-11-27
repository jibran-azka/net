import { Head, Link, usePage } from '@inertiajs/react';
import {
    Activity,
    AlertTriangle,
    ArrowRight,
    Boxes,
    CheckCircle2,
    ChevronDown,
    CircleAlert,
    GitBranch,
    Globe2,
    Menu,
    Network,
    Server,
    ShieldAlert,
    X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import LanguageSelector from '@/components/language-selector';
import { dashboard, login, register } from '@/routes';

const SERIF = "'Playfair Display', Georgia, serif";

type Copy = {
    platform: string;
    features: string;
    solutions: string;
    about: string;
    signIn: string;
    start: string;
    eyebrow: string;
    headline: string;
    intro: string;
    explore: string;
    capabilities: string;
    capabilitiesTitle: string;
    capabilitiesCopy: string;
    dashboardTitle: string;
    dashboardCopy: string;
    workflow: string;
    workflowTitle: string;
    workflowCopy: string;
    cta: string;
    ctaCopy: string;
    footer: string;
};
type LandingDashboard = {
    total: number;
    online: number;
    offline: number;
    notMonitored: number;
    deviceTypes: number;
    history: Array<{ latency: number | null; packetLoss: number | null }>;
};
const landingDashboard: LandingDashboard = {
    total: 248, online: 241, offline: 5, notMonitored: 2, deviceTypes: 8,
    history: [2.4, 3.1, 4.2, 5.3, 6.8, 2.7, 3.9, 4.8, 5.7, 2.6, 3.3, 4.4].map((latency, index) => ({ latency, packetLoss: [0.02, 0.04, 0.08, 0.12, 0.03, 0.05, 0.09, 0.01, 0.06, 0.04, 0.1, 0.03][index] })),
};

const copy: Record<'en' | 'id', Copy> = {
    en: {
        platform: 'Platform',
        features: 'Features',
        solutions: 'Solutions',
        about: 'About',
        signIn: 'Sign in',
        start: 'Get started',
        eyebrow: 'Network Intelligence Platform',
        headline: 'Your Network. One Platform.',
        intro: 'Unify your network inventory, interactive topology mapping, real-time telemetry monitoring, and intelligent alerting in a single source of truth built for modern infrastructure teams.',
        explore: 'Explore Platform',
        capabilities: 'Core Platform Capabilities',
        capabilitiesTitle: 'Engineered for complete infrastructure clarity.',
        capabilitiesCopy:
            'Every layer of your network stack is unified in four tightly integrated modules.',
        dashboardTitle: 'Infrastructure Dashboard',
        dashboardCopy:
            'Real-time telemetry, device health scoring, latency percentiles, and packet loss diagnostics in one operational workspace.',
        workflow: 'How Topoly Works',
        workflowTitle: 'From raw hardware to live intelligence in minutes.',
        workflowCopy:
            'A streamlined workflow for onboarding and operating your network.',
        cta: 'Bring your network into focus.',
        ctaCopy:
            'Manage inventory, live topology, telemetry monitoring, and incident alerts from one unified platform.',
        footer: 'Network intelligence and infrastructure management platform for high-reliability engineering teams.',
    },
    id: {
        platform: 'Platform',
        features: 'Fitur',
        solutions: 'Solusi',
        about: 'Tentang',
        signIn: 'Masuk',
        start: 'Mulai Sekarang',
        eyebrow: 'Platform Intelijen Jaringan',
        headline: 'Jaringan Anda. Satu Platform.',
        intro: 'Satukan inventaris jaringan, pemetaan topologi interaktif, pemantauan telemetri real-time, dan peringatan cerdas dalam satu sumber kebenaran terpadu.',
        explore: 'Jelajahi Platform',
        capabilities: 'Kapabilitas Utama Platform',
        capabilitiesTitle:
            'Dirancang untuk visibilitas infrastruktur menyeluruh.',
        capabilitiesCopy:
            'Setiap lapisan jaringan Anda terintegrasi dalam empat modul utama.',
        dashboardTitle: 'Dasbor Infrastruktur',
        dashboardCopy:
            'Telemetri real-time, kesehatan perangkat, latensi, dan diagnostik packet loss dalam satu ruang kerja.',
        workflow: 'Cara Kerja Topoly',
        workflowTitle:
            'Dari perangkat keras menjadi intelijen langsung dalam hitungan menit.',
        workflowCopy: 'Alur kerja ringkas untuk mengelola jaringan Anda.',
        cta: 'Bawa jaringan Anda ke dalam fokus.',
        ctaCopy:
            'Kelola inventaris, topologi langsung, pemantauan telemetri, dan insiden dari satu platform.',
        footer: 'Platform intelijen jaringan dan manajemen infrastruktur untuk tim rekayasa berkeandalan tinggi.',
    },
};

function Brand() {
    return (
        <Link href="/" className="flex items-center gap-2.5 text-slate-950">
            <span className="grid size-9 place-items-center rounded-xl bg-slate-950 text-white shadow-sm">
                <Network size={19} />
            </span>
            <span className="text-xl font-bold tracking-tight">Topoly</span>
        </Link>
    );
}

function TopologyPreview() {
    const [selected, setSelected] = useState('FW-EDGE-01');
    const nodes = [
        {
            name: 'FW-EDGE-01',
            x: 50,
            y: 14,
            type: 'Firewall',
            status: 'Online',
            ip: '10.240.0.1',
        },
        {
            name: 'CORE-RTR-01',
            x: 26,
            y: 46,
            type: 'Core Router',
            status: 'Online',
            ip: '10.240.0.2',
        },
        {
            name: 'CORE-RTR-02',
            x: 74,
            y: 46,
            type: 'Core Router',
            status: 'Online',
            ip: '10.240.0.3',
        },
        {
            name: 'DIST-SW-01',
            x: 18,
            y: 79,
            type: 'Access Switch',
            status: 'Online',
            ip: '10.240.1.10',
        },
        {
            name: 'SRV-CLUSTER-A',
            x: 50,
            y: 79,
            type: 'Virtualization Host',
            status: 'Online',
            ip: '10.240.10.50',
        },
        {
            name: 'AP-FLOOR-03',
            x: 82,
            y: 79,
            type: 'Wireless AP',
            status: 'Degraded',
            ip: '10.240.30.103',
        },
    ];
    const active = nodes.find((node) => node.name === selected) ?? nodes[0];
    return (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_20px_50px_-12px_rgba(11,17,32,.12)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 text-xs sm:px-6">
                <div className="flex items-center gap-3">
                    <span className="flex gap-1">
                        <i className="size-2.5 rounded-full bg-slate-300" />
                        <i className="size-2.5 rounded-full bg-slate-300" />
                        <i className="size-2.5 rounded-full bg-slate-300" />
                    </span>
                    <span className="hidden border-l border-slate-200 pl-3 font-mono text-slate-600 sm:inline">
                        PROD-ID-JKT-01 / Core Infrastructure Topology
                    </span>
                </div>
                <div className="flex gap-2">
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-medium text-emerald-700">
                        ● Network Health: 99.98%
                    </span>
                    <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 font-medium text-blue-700">
                        6 Active Nodes
                    </span>
                </div>
            </div>
            <div className="grid lg:grid-cols-12">
                <div className="topo-grid relative min-h-105 overflow-hidden bg-slate-50 p-5 lg:col-span-8">
                    <div className="relative z-10 flex justify-between text-[11px]">
                        <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-600">
                            Click a node to inspect live telemetry
                        </span>
                        <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-slate-500">
                            RTT: 1.4ms
                        </span>
                    </div>
                    <svg
                        className="absolute inset-0 size-full"
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                    >
                        <path
                            d="M50 14L26 46L74 46L18 79M26 46L50 79M74 46L50 79L82 79"
                            stroke="#93c5fd"
                            strokeWidth="0.5"
                            fill="none"
                            className="packet"
                        />
                    </svg>
                    {nodes.map((node) => (
                        <button
                            key={node.name}
                            onClick={() => setSelected(node.name)}
                            style={{ left: `${node.x}%`, top: `${node.y}%` }}
                            className={`absolute z-10 w-31 -translate-x-1/2 -translate-y-1/2 rounded-xl border bg-white px-3 py-2 text-left shadow-sm transition hover:-translate-y-[55%] ${selected === node.name ? 'border-blue-600 ring-2 ring-blue-200' : node.status === 'Degraded' ? 'border-amber-300' : 'border-slate-200'}`}
                        >
                            <span className="flex items-center gap-1.5 font-mono text-[10px] font-bold text-slate-900">
                                <i
                                    className={`size-2 rounded-full ${node.status === 'Online' ? 'bg-emerald-500' : 'bg-amber-500'}`}
                                />
                                {node.name}
                            </span>
                            <span className="block pt-0.5 text-[10px] text-slate-500">
                                {node.type}
                            </span>
                        </button>
                    ))}
                </div>
                <aside className="flex min-h-105 flex-col justify-between border-t border-slate-200 bg-white p-5 lg:col-span-4 lg:border-t-0 lg:border-l">
                    <div>
                        <div className="flex items-center justify-between text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
                            <span>Device Telemetry</span>
                            <span
                                className={`rounded-full border px-2 py-0.5 normal-case ${active.status === 'Online' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-amber-200 bg-amber-50 text-amber-700'}`}
                            >
                                {active.status}
                            </span>
                        </div>
                        <h3 className="mt-4 font-mono text-lg font-bold text-slate-950">
                            {active.name}
                        </h3>
                        <p className="text-sm text-slate-500">{active.type}</p>
                        <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
                            <Info label="Management IP" value={active.ip} />
                            <Info
                                label="Latency (RTT)"
                                value={
                                    active.status === 'Online'
                                        ? '1.1 ms'
                                        : '14.6 ms'
                                }
                            />
                            <Info label="CPU / Memory" value="24% / 41%" />
                            <Info label="System Uptime" value="142d 18h" />
                        </div>
                    </div>
                    <span className="mt-5 border-t pt-4 font-mono text-[11px] text-slate-400">
                        SNMPv3 + NetFlow
                    </span>
                </aside>
            </div>
        </div>
    );
}

function Info({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-[10px] text-slate-500">{label}</p>
            <p className="mt-1 font-mono text-[11px] font-semibold text-slate-900">
                {value}
            </p>
        </div>
    );
}

function FeatureCard({
    index,
    title,
    copy,
    icon: Icon,
    tone,
    children,
}: {
    index: string;
    title: string;
    copy: string;
    icon: typeof Boxes;
    tone: string;
    children: React.ReactNode;
}) {
    return (
        <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-6 shadow-sm transition hover:-translate-y-1 hover:border-slate-300 hover:shadow-xl sm:p-8">
            <div>
                <div className="flex items-center justify-between">
                    <span
                        className={`grid size-10 place-items-center rounded-xl border ${tone}`}
                    >
                        <Icon size={20} />
                    </span>
                    <span className="font-mono text-xs text-slate-400">
                        {index}
                    </span>
                </div>
                <h3 className="mt-5 text-xl font-bold text-slate-950">
                    {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {copy}
                </p>
            </div>
            <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
                {children}
            </div>
        </article>
    );
}

function DashboardPreview({ c, data }: { c: Copy; data: LandingDashboard }) {
    const history = data.history.slice(-30);
    return (
        <section
            id="dashboard"
            className="relative scroll-mt-24 overflow-hidden bg-slate-950 py-20 text-white sm:py-28"
        >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="max-w-2xl">
                    <p className="text-xs font-semibold tracking-[.2em] text-blue-400 uppercase">
                        Live Operational Command
                    </p>
                    <h2
                        className="mt-3 text-4xl sm:text-5xl"
                        style={{ fontFamily: SERIF, fontWeight: 600 }}
                    >
                        {c.dashboardTitle}
                    </h2>
                    <p className="mt-4 text-slate-400">{c.dashboardCopy}</p>
                </div>
                <div className="mt-10 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 shadow-2xl sm:p-6">
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                        {[
                            ['Total Devices', String(data.total), 'Devices in your inventory'],
                            ['Online Devices', String(data.online), 'Latest check is online'],
                            ['Offline Devices', String(data.offline), 'Latest check is offline'],
                            ['Not Monitored', String(data.notMonitored), 'No result has been recorded'],
                            ['Device Types', String(data.deviceTypes), 'Distinct device categories'],
                        ].map(([title, value, note]) => (
                            <div
                                key={title}
                                className="rounded-xl border border-slate-800 bg-slate-900 p-5"
                            >
                                <p className="text-xs text-slate-400">
                                    {title}
                                </p>
                                <p className="mt-2 font-mono text-3xl font-bold">
                                    {value}
                                </p>
                                <p className="mt-3 text-xs text-emerald-400">
                                    {note}
                                </p>
                            </div>
                        ))}
                    </div>
                    <div className="mt-6 grid gap-6 lg:grid-cols-12">
                        <ChartPanel
                                title="Latency History"
                            className="lg:col-span-7"
                            values={history.map((item) => item.latency ?? 0)}
                        />
                        <ChartPanel
                                title="Packet Loss History"
                            className="lg:col-span-5"
                            bars
                            values={history.map((item) => item.packetLoss ?? 0)}
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
function ChartPanel({
    title,
    className,
    bars = false,
    values,
}: {
    title: string;
    className: string;
    bars?: boolean;
    values: number[];
}) {
    const displayed = values.length ? values : [0];
    const maximum = Math.max(...displayed, 1);
    return (
        <div
            className={`rounded-xl border border-slate-800 bg-slate-900 p-5 ${className}`}
        >
            <p className="text-sm font-semibold">{title}</p>
            <p className="text-xs text-slate-400">
                Based on actual ICMP checks in the selected period.
            </p>
            <div className="mt-5 flex h-35 items-end gap-2 border-b border-slate-800 pb-2">
                {displayed.map((value, i) => (
                    <i
                        key={i}
                        className={`flex-1 rounded-t ${bars ? (value > 5 ? 'bg-rose-500' : value > 1 ? 'bg-amber-500' : 'bg-emerald-500') : 'bg-blue-500'}`}
                        style={{
                            height: `${Math.max(4, (value / maximum) * 100)}%`,
                        }}
                    />
                ))}
            </div>
        </div>
    );
}

export default function Welcome() {
    const { auth, currentTeam, locale } = usePage().props;
    const [mobile, setMobile] = useState(false);
    const [activeSection, setActiveSection] = useState('capabilities');
    const [navbarVisible, setNavbarVisible] = useState(true);
    const navbarHoldUntil = useRef(0);
    const navbarHideTimer = useRef<number | null>(null);
    const c = copy[locale];
    const dashboardUrl = currentTeam ? dashboard(currentTeam.slug) : '/';
    const primary = auth.user ? dashboardUrl : register();
    const navItems = [
        [c.platform, 'capabilities'],
        [c.features, 'dashboard'],
        [c.solutions, 'benefits'],
        [c.about, 'workflow'],
    ] as const;

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort(
                        (a, b) =>
                            a.boundingClientRect.top - b.boundingClientRect.top,
                    )[0];

                if (visible) setActiveSection(visible.target.id);
            },
            { rootMargin: '-96px 0px -48% 0px', threshold: [0.1, 0.35, 0.6] },
        );

        navItems.forEach(([, id]) => {
            const section = document.getElementById(id);
            if (section) observer.observe(section);
        });

        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        let previousScrollY = window.scrollY;
        let ticking = false;

        const updateNavbar = () => {
            const currentScrollY = window.scrollY;
            const scrollingUp = currentScrollY < previousScrollY;

            if (Date.now() < navbarHoldUntil.current) {
                setNavbarVisible(true);
            } else {
                setNavbarVisible(scrollingUp || currentScrollY < 80);
            }
            previousScrollY = currentScrollY;
            ticking = false;
        };

        const onScroll = () => {
            if (!ticking) {
                window.requestAnimationFrame(updateNavbar);
                ticking = true;
            }
        };

        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', onScroll);
            if (navbarHideTimer.current) {
                window.clearTimeout(navbarHideTimer.current);
            }
        };
    }, []);

    const scrollToSection = (id: string) => {
        setActiveSection(id);
        setMobile(false);
        navbarHoldUntil.current = Date.now() + 3000;
        setNavbarVisible(true);
        if (navbarHideTimer.current) {
            window.clearTimeout(navbarHideTimer.current);
        }
        navbarHideTimer.current = window.setTimeout(() => {
            if (window.scrollY >= 80) setNavbarVisible(false);
        }, 3000);
        const target = document.getElementById(id);
        if (!target) return;

        const navbarHeight =
            document.querySelector<HTMLElement>('[data-landing-navbar]')
                ?.offsetHeight ?? 72;

        const destination = Math.max(
            0,
            window.scrollY +
                target.getBoundingClientRect().top -
                Math.max(0, navbarHeight - 78),
        );

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            window.scrollTo(0, destination);
            return;
        }

        const start = window.scrollY;
        const distance = destination - start;
        const duration = Math.min(560, Math.max(280, Math.abs(distance) * 0.28));
        const startedAt = performance.now();
        const root = document.documentElement;
        const previousScrollBehavior = root.style.scrollBehavior;
        root.style.scrollBehavior = 'auto';

        const animate = (now: number) => {
            const progress = Math.min(1, (now - startedAt) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            window.scrollTo(0, start + distance * eased);
            if (progress < 1) {
                window.requestAnimationFrame(animate);
            } else {
                window.scrollTo(0, destination);
                root.style.scrollBehavior = previousScrollBehavior;
            }
        };

        window.requestAnimationFrame(animate);
    };

    const features = [
        [
            '01 / INVENTORY',
            'Network Inventory',
            'Maintain a searchable source of truth for every managed asset, IP allocation, and lifecycle record.',
            Boxes,
            'border-blue-100 bg-blue-50 text-blue-700',
        ],
        [
            '02 / TOPOLOGY',
            'Network Topology',
            'Visualize physical and logical dependencies, device links, and operational context.',
            GitBranch,
            'border-emerald-100 bg-emerald-50 text-emerald-700',
        ],
        [
            '03 / TELEMETRY',
            'Network Monitoring',
            'Track ICMP latency, packet loss, availability, and infrastructure performance.',
            Activity,
            'border-indigo-100 bg-indigo-50 text-indigo-700',
        ],
        [
            '04 / INCIDENTS',
            'Alert Management',
            'Prioritize incidents with actionable device context and clear resolution status.',
            ShieldAlert,
            'border-amber-100 bg-amber-50 text-amber-700',
        ],
    ] as const;
    return (
        <>
            <Head title="Topoly — Your Network. One Platform." />
            <style>{`.topo-grid{background-size:40px 40px;background-image:linear-gradient(to right,rgba(226,232,240,.7) 1px,transparent 1px),linear-gradient(to bottom,rgba(226,232,240,.7) 1px,transparent 1px)}@keyframes packetFlow{to{stroke-dashoffset:-32}}.packet{stroke-dasharray:5 9;animation:packetFlow 1.4s linear infinite}`}</style>
            <div className="min-h-screen overflow-x-hidden bg-[#f8f9fa] pt-18 text-slate-950">
                <header
                    data-landing-navbar
                    className={`fixed inset-x-0 top-0 z-40 border-b border-slate-200/80 bg-[#f8f9fa]/95 backdrop-blur-xl transition-transform duration-700 ease-in-out ${navbarVisible ? 'translate-y-0' : '-translate-y-full'}`}
                >
                    <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                        <Brand />
                        <nav
                            className="relative hidden w-[408px] grid-cols-4 gap-3 md:grid"
                            aria-label="Primary navigation"
                        >
                            {navItems.map(([label, id]) => (
                                <a
                                    key={id}
                                    href={`#${id}`}
                                    onClick={(event) => {
                                        event.preventDefault();
                                        scrollToSection(id);
                                    }}
                                    className={`relative z-10 py-2 text-center text-sm font-medium transition-colors ${activeSection === id ? 'text-slate-950' : 'text-slate-500 hover:text-slate-950'}`}
                                >
                                    {label}
                                </a>
                            ))}
                            <span
                                aria-hidden="true"
                                className="absolute bottom-0 h-0.5 w-[calc((100%-36px)/4)] rounded-full bg-blue-600 transition-transform duration-300 ease-out"
                                style={{
                                    transform: `translateX(calc(${navItems.findIndex(([, id]) => id === activeSection)} * (100% + 12px)))`,
                                }}
                            />
                        </nav>
                        <div className="flex items-center gap-2 sm:gap-3">
                            <LanguageSelector compact />
                            <Link
                                href={auth.user ? dashboardUrl : login()}
                                className="hidden rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200/60 sm:inline"
                            >
                                {auth.user ? 'Dashboard' : c.signIn}
                            </Link>
                            <Link
                                href={primary}
                                className="rounded-lg bg-slate-950 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                            >
                                {auth.user ? 'Dashboard' : c.start}
                            </Link>
                            <button
                                className="rounded-lg border border-slate-200 bg-white p-2 md:hidden"
                                onClick={() => setMobile(!mobile)}
                            >
                                {mobile ? <X size={18} /> : <Menu size={18} />}
                            </button>
                        </div>
                    </div>
                    {mobile && (
                        <nav className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
                            {navItems.map(([label, id]) => (
                                <a
                                    key={id}
                                    href={`#${id}`}
                                    onClick={(event) => {
                                        event.preventDefault();
                                        scrollToSection(id);
                                    }}
                                    className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                                >
                                    {label}
                                </a>
                            ))}
                        </nav>
                    )}
                </header>
                <main>
                    <section className="topo-grid relative overflow-hidden border-b border-slate-200 bg-slate-50 py-16 sm:py-22">
                        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <div className="mx-auto max-w-3xl text-center">
                                <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold tracking-wide uppercase shadow-sm">
                                    <i className="size-2 rounded-full bg-emerald-500" />
                                    {c.eyebrow}
                                </span>
                                <h1
                                    className="mt-6 text-5xl leading-[1.08] sm:text-6xl lg:text-7xl"
                                    style={{
                                        fontFamily: SERIF,
                                        fontWeight: 600,
                                    }}
                                >
                                    {c.headline}
                                </h1>
                                <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                                    {c.intro}
                                </p>
                                <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
                                    <Link
                                        href={primary}
                                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700"
                                    >
                                        {c.start}
                                        <ArrowRight size={16} />
                                    </Link>
                                    <a
                                        href="#capabilities"
                                        className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-900 hover:bg-slate-50"
                                    >
                                        {c.explore}
                                    </a>
                                </div>
                            </div>
                            <div className="mt-14 sm:mt-16">
                                <TopologyPreview />
                            </div>
                        </div>
                    </section>
                    <section
                        id="capabilities"
                        className="scroll-mt-24 border-b border-slate-200 bg-white py-20 sm:py-28"
                    >
                        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <div className="max-w-2xl">
                                <p className="text-xs font-semibold tracking-[.2em] text-blue-600 uppercase">
                                    {c.capabilities}
                                </p>
                                <h2
                                    className="mt-3 text-4xl sm:text-5xl"
                                    style={{
                                        fontFamily: SERIF,
                                        fontWeight: 600,
                                    }}
                                >
                                    {c.capabilitiesTitle}
                                </h2>
                                <p className="mt-4 text-lg text-slate-600">
                                    {c.capabilitiesCopy}
                                </p>
                            </div>
                            <div className="mt-14 grid gap-8 lg:grid-cols-2">
                                {features.map(
                                    ([
                                        index,
                                        title,
                                        description,
                                        Icon,
                                        tone,
                                    ]) => (
                                        <FeatureCard
                                            key={index}
                                            index={index}
                                            title={title}
                                            copy={description}
                                            icon={Icon}
                                            tone={tone}
                                        >
                                            <div className="divide-y divide-slate-100 p-4 text-xs">
                                                <div className="flex items-center justify-between pb-3 font-mono text-slate-600">
                                                    <span>
                                                        {title ===
                                                        'Network Inventory'
                                                            ? '248 assets indexed'
                                                            : title ===
                                                                'Network Topology'
                                                              ? 'L2/L3 Neighbor Graph'
                                                              : title ===
                                                                  'Network Monitoring'
                                                                ? 'WAN uplink telemetry'
                                                                : 'Live incident feed'}
                                                    </span>
                                                    <span className="rounded bg-blue-50 px-2 py-1 text-blue-700">
                                                        Live
                                                    </span>
                                                </div>
                                                <div className="py-3 text-slate-500">
                                                    {title ===
                                                    'Alert Management'
                                                        ? 'AP-FLOOR-03 • Bandwidth threshold exceeded'
                                                        : 'Operational data, context, and device health in one view.'}
                                                </div>
                                            </div>
                                        </FeatureCard>
                                    ),
                                )}
                            </div>
                        </div>
                    </section>
                    <DashboardPreview c={c} data={landingDashboard} />
                    <section
                        id="benefits"
                        className="scroll-mt-24 border-b border-slate-200 bg-slate-50 py-20 sm:py-28"
                    >
                        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <p className="text-xs font-semibold tracking-[.2em] text-blue-600 uppercase">
                                Why Topoly
                            </p>
                            <h2
                                className="mt-3 max-w-2xl text-4xl sm:text-5xl"
                                style={{ fontFamily: SERIF, fontWeight: 600 }}
                            >
                                Built to replace fragmented spreadsheets and
                                blind spots.
                            </h2>
                            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                                {[
                                    ['Centralized documentation', Boxes],
                                    ['Real-time visibility', Globe2],
                                    ['Faster response', Activity],
                                    ['Connection context', GitBranch],
                                ].map(([title, Icon]) => (
                                    <article
                                        key={String(title)}
                                        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                                    >
                                        <span className="grid size-11 place-items-center rounded-xl bg-slate-950 text-white">
                                            <Icon size={20} />
                                        </span>
                                        <h3 className="mt-6 text-lg font-bold">
                                            {title}
                                        </h3>
                                        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                                            Clear, trustworthy context for
                                            day-to-day network operations and
                                            incident response.
                                        </p>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </section>
                    <section id="workflow" className="scroll-mt-24 bg-white py-20 sm:py-28">
                        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <div className="mx-auto max-w-2xl text-center">
                                <p className="text-xs font-semibold tracking-[.2em] text-blue-600 uppercase">
                                    {c.workflow}
                                </p>
                                <h2
                                    className="mt-3 text-4xl sm:text-5xl"
                                    style={{
                                        fontFamily: SERIF,
                                        fontWeight: 600,
                                    }}
                                >
                                    {c.workflowTitle}
                                </h2>
                                <p className="mt-4 text-slate-600">
                                    {c.workflowCopy}
                                </p>
                            </div>
                            <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                                {[
                                    ['01', 'Add network devices'],
                                    ['02', 'Map device connections'],
                                    ['03', 'Enable monitoring'],
                                    ['04', 'Receive and manage alerts'],
                                ].map(([number, title]) => (
                                    <article
                                        key={number}
                                        className="rounded-2xl border border-slate-200 bg-slate-50 p-6"
                                    >
                                        <span className="grid size-10 place-items-center rounded-full bg-slate-950 font-mono text-sm font-bold text-white">
                                            {number}
                                        </span>
                                        <h3 className="mt-6 text-lg font-bold">
                                            {title}
                                        </h3>
                                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                            Move from accurate records to live
                                            operational intelligence in a clear
                                            workflow.
                                        </p>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </section>
                    <section className="bg-slate-50 py-20 sm:py-28">
                        <div className="mx-auto max-w-5xl px-4">
                            <div className="overflow-hidden rounded-3xl bg-slate-950 px-6 py-16 text-center text-white shadow-2xl sm:px-14 sm:py-20">
                                <h2
                                    className="text-4xl sm:text-5xl"
                                    style={{
                                        fontFamily: SERIF,
                                        fontWeight: 600,
                                    }}
                                >
                                    {c.cta}
                                </h2>
                                <p className="mx-auto mt-5 max-w-2xl text-slate-300">
                                    {c.ctaCopy}
                                </p>
                                <Link
                                    href={primary}
                                    className="mt-9 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-7 py-4 text-sm font-semibold shadow-lg shadow-blue-600/25 hover:bg-blue-500"
                                >
                                    {c.start}
                                    <ArrowRight size={16} />
                                </Link>
                            </div>
                        </div>
                    </section>
                </main>
                <footer className="border-t border-slate-200 bg-white py-14">
                    <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
                        <div>
                            <Brand />
                            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-500">
                                {c.footer}
                            </p>
                        </div>
                        {[
                            [
                                'Product',
                                [
                                    'Network Inventory',
                                    'Network Topology',
                                    'Network Monitoring',
                                    'Alert Management',
                                ],
                            ],
                            [
                                'Resources',
                                [
                                    'Documentation',
                                    'API & Webhooks',
                                    'Topology guides',
                                    'System status',
                                ],
                            ],
                            [
                                'Company',
                                [
                                    'About',
                                    'Security',
                                    'Careers',
                                    'Privacy policy',
                                ],
                            ],
                        ].map(([title, links]) => (
                            <div key={String(title)}>
                                <h4 className="text-xs font-semibold tracking-wide uppercase">
                                    {title}
                                </h4>
                                <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                                    {(links as string[]).map((item) => (
                                        <li key={item}>
                                            <a
                                                href="#"
                                                className="hover:text-slate-950"
                                            >
                                                {item}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                    <div className="mx-auto mt-12 flex max-w-7xl flex-wrap items-center justify-between gap-4 border-t border-slate-100 px-4 pt-8 text-xs text-slate-500 sm:px-6 lg:px-8">
                        <span>© 2026 Topoly Inc. All rights reserved.</span>
                        <span className="font-mono">
                            SNMPv3 · LLDP / CDP · NetFlow · BGP
                        </span>
                    </div>
                </footer>
            </div>
        </>
    );
}

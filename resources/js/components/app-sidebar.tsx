import { Link, usePage } from '@inertiajs/react';
import type { CSSProperties } from 'react';
import {
    Activity,
    Boxes,
    CircleAlert,
    LayoutDashboard,
    Network,
    Settings2,
} from 'lucide-react';
import {
    NAV_ITEM_CLASS,
    NAV_LABEL_CLASS,
    NavMain,
} from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';

const SERIF = "'Playfair Display', Georgia, serif";

export function AppSidebar() {
    const page = usePage();
    const indonesian = page.props.locale === 'id';
    const dashboardUrl = page.props.currentTeam
        ? dashboard(page.props.currentTeam.slug)
        : '/';

    const mainNavItems: NavItem[] = [
        {
            title: indonesian ? 'Dasbor' : 'Dashboard',
            href: dashboardUrl,
            icon: LayoutDashboard,
        },
        {
            title: indonesian ? 'Inventaris Jaringan' : 'Network Inventory',
            href: '/devices',
            icon: Boxes,
        },
        {
            title: indonesian ? 'Topologi Jaringan' : 'Network Topology',
            href: '/network-topology',
            icon: Network,
        },
        {
            title: indonesian ? 'Pemantauan Jaringan' : 'Network Monitoring',
            href: '/network-monitoring',
            icon: Activity,
        },
        {
            title: indonesian ? 'Manajemen Peringatan' : 'Alert Management',
            href: '/alerts',
            icon: CircleAlert,
        },
    ];

    const utilityNavItems: NavItem[] = [
        {
            title: indonesian ? 'Pengaturan' : 'Settings',
            href: '/settings/profile',
            icon: Settings2,
        },
    ];

    return (
        <Sidebar
            collapsible="icon"
            variant="sidebar"
            className="border-r border-slate-200 bg-white"
            style={
                {
                    '--sidebar': '#ffffff',
                    '--sidebar-foreground': '#334155',
                    '--sidebar-primary': '#1d4ed8',
                    '--sidebar-primary-foreground': '#ffffff',
                    '--sidebar-accent': '#f1f5f9',
                    '--sidebar-accent-foreground': '#0f172a',
                    '--sidebar-border': '#e2e8f0',
                    '--sidebar-width-icon': '3.5rem',
                } as CSSProperties
            }
        >
            <SidebarHeader className="px-6 pt-7 pb-6 transition-[height,padding] duration-200 ease-linear group-data-[collapsible=icon]:h-0 group-data-[collapsible=icon]:overflow-hidden group-data-[collapsible=icon]:p-0">
                <Link
                    href={dashboardUrl}
                    prefetch
                    className="flex flex-col items-start gap-2.5"
                >
                    <span
                        className="text-3xl leading-tight tracking-normal whitespace-nowrap text-slate-900"
                        style={{ fontFamily: SERIF, fontWeight: 700 }}
                    >
                        Topoly
                    </span>
                    <span className="text-[10px] font-semibold tracking-[0.2em] text-slate-500 uppercase">
                        Network Intelligence
                    </span>
                </Link>
            </SidebarHeader>
            <div className="mx-6 h-px bg-slate-200 group-data-[collapsible=icon]:hidden" />
            <SidebarContent className="pt-5">
                <NavMain items={mainNavItems} />

                <SidebarGroup className="mt-auto px-3 py-2">
                    <SidebarGroupLabel className={NAV_LABEL_CLASS}>
                        {indonesian ? 'Ruang kerja' : 'Workspace'}
                    </SidebarGroupLabel>
                    <SidebarMenu className="mt-1 gap-1">
                        {utilityNavItems.map((item) => (
                            <SidebarMenuItem key={item.title}>
                                <SidebarMenuButton
                                    asChild
                                    tooltip={{ children: item.title }}
                                    className={NAV_ITEM_CLASS}
                                >
                                    <Link href={item.href} prefetch>
                                        {item.icon && <item.icon />}
                                        <span className="truncate">
                                            {item.title}
                                        </span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="border-t border-slate-200 p-3">
                <NavUser />
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    );
}

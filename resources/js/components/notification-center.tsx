import { Link, router, usePage } from '@inertiajs/react';
import { Bell, CheckCheck, CircleAlert } from 'lucide-react';
import { useState } from 'react';
type Notice = {
    id: string;
    alert_id?: number;
    title?: string;
    message?: string;
    device_name?: string;
    read_at: string | null;
    created_at: string;
};
export function NotificationCenter() {
    const page = usePage<{
        notifications?: { unread_count: number; recent: Notice[] };
    }>();
    const data = page.props.notifications || { unread_count: 0, recent: [] };
    const [open, setOpen] = useState(false);
    const ago = (value: string) => {
        const minutes = Math.max(
            0,
            Math.floor((Date.now() - new Date(value).getTime()) / 60000),
        );
        return minutes < 1
            ? 'Baru saja'
            : minutes < 60
              ? minutes + ' menit lalu'
              : minutes < 1440
                ? Math.floor(minutes / 60) + ' jam lalu'
                : Math.floor(minutes / 1440) + ' hari lalu';
    };
    const read = (notice: Notice) =>
        router.patch(
            '/notifications/' + notice.id + '/read',
            {},
            { preserveScroll: true },
        );
    return (
        <div className="relative">
            <button
                onClick={() => setOpen(!open)}
                aria-label="Notifications"
                className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            >
                <Bell size={19} />
                {data.unread_count > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 flex min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                        {data.unread_count > 99 ? '99+' : data.unread_count}
                    </span>
                )}
            </button>
            {open && (
                <>
                    <button
                        className="fixed inset-0 z-30 cursor-default"
                        onClick={() => setOpen(false)}
                        aria-label="Close notifications"
                    />
                    <div className="absolute right-0 z-40 mt-2 w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
                        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                            <div>
                                <h3 className="text-sm font-bold">
                                    Notification Center
                                </h3>
                                <p className="text-xs text-slate-500">
                                    {data.unread_count} belum dibaca
                                </p>
                            </div>
                            {data.unread_count > 0 && (
                                <button
                                    onClick={() =>
                                        router.patch(
                                            '/notifications/read-all',
                                            {},
                                            { preserveScroll: true },
                                        )
                                    }
                                    className="flex items-center gap-1 text-xs font-semibold text-blue-600"
                                >
                                    <CheckCheck size={14} /> Mark all as read
                                </button>
                            )}
                        </div>
                        <div className="max-h-96 overflow-y-auto">
                            {data.recent.length ? (
                                data.recent.map((notice) => (
                                    <button
                                        key={notice.id}
                                        onClick={() => read(notice)}
                                        className={
                                            'block w-full border-b border-slate-50 px-4 py-3 text-left hover:bg-blue-50/60 ' +
                                            (!notice.read_at
                                                ? 'bg-blue-50/30'
                                                : '')
                                        }
                                    >
                                        <div className="flex gap-3">
                                            <span className="mt-0.5 rounded-lg bg-red-100 p-1.5 text-red-600">
                                                <CircleAlert size={15} />
                                            </span>
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-semibold text-slate-800">
                                                    {notice.title ||
                                                        'Device Offline'}
                                                </p>
                                                <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">
                                                    {notice.message}
                                                </p>
                                                <p className="mt-1 text-[11px] text-slate-400">
                                                    {ago(notice.created_at)} ·{' '}
                                                    {notice.read_at
                                                        ? 'Dibaca'
                                                        : 'Belum dibaca'}
                                                </p>
                                            </div>
                                            {!notice.read_at && (
                                                <span className="mt-2 size-2 rounded-full bg-blue-600" />
                                            )}
                                        </div>
                                    </button>
                                ))
                            ) : (
                                <div className="px-4 py-10 text-center text-sm text-slate-500">
                                    Belum ada notifikasi.
                                </div>
                            )}
                        </div>
                        <Link
                            href="/notifications"
                            onClick={() => setOpen(false)}
                            className="block border-t border-slate-100 px-4 py-3 text-center text-xs font-semibold text-blue-600 hover:bg-slate-50"
                        >
                            Lihat semua notifikasi
                        </Link>
                    </div>
                </>
            )}
        </div>
    );
}

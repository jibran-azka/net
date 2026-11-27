import { Link, usePage } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';
import { Activity, ArrowLeft, Network, ShieldCheck } from 'lucide-react';
import { home, login, register } from '@/routes';
import { authCopy, type AuthLocale } from '@/lib/auth-copy';

const css = `.na{min-height:100svh;display:grid;grid-template-columns:48fr 52fr;background:#f8fafc;color:#0f172a;font-family:Instrument Sans,system-ui,sans-serif}.na *{box-sizing:border-box}.na-main{min-height:100svh;display:flex;flex-direction:column;padding:24px clamp(24px,5vw,80px)}.na-head,.na-foot{display:flex;align-items:center;justify-content:space-between;gap:16px}.na-brand{display:flex;align-items:center;gap:10px;color:#0f172a;text-decoration:none}.na-logo{display:grid;place-items:center;width:36px;height:36px;border-radius:11px;background:#090d16;color:#fff}.na-name{display:block;font-size:18px;font-weight:800;letter-spacing:-.04em}.na-caption{display:block;margin-top:3px;color:#94a3b8;font:600 10px ui-monospace,monospace;letter-spacing:.08em}.na-home{display:flex;align-items:center;gap:5px;padding:7px 10px;border-radius:8px;color:#64748b;font-size:12px;font-weight:600;text-decoration:none}.na-home:hover{background:#e2e8f0;color:#0f172a}.na-content{width:min(100%,440px);margin:auto}.na-tabs{display:grid;grid-template-columns:1fr 1fr;padding:4px;border:1px solid #e2e8f0;border-radius:12px;background:#e2e8f099}.na-tab{padding:9px 8px;border-radius:8px;color:#475569;font-size:12px;font-weight:600;text-align:center;text-decoration:none}.na-tab.on{background:#fff;color:#0f172a;box-shadow:0 1px 3px #0f172a14}.na-title{margin-top:28px}.na-title h1{margin:0;font-family:'Playfair Display',Georgia,serif;font-size:clamp(29px,3vw,35px);font-weight:600;line-height:1.12;letter-spacing:-.035em}.na-title p{margin:9px 0 0;color:#475569;font-size:14px;line-height:1.6}.na-form{margin-top:24px;padding:24px;border:1px solid #e2e8f0;border-radius:16px;background:#fff;box-shadow:0 1px 3px #0f172a0a,0 8px 24px -4px #0f172a0d}.na-form form{display:flex;flex-direction:column;gap:16px}.na-form [data-slot=label]{color:#334155;font-size:12px;font-weight:700}.na-form [data-slot=input]{height:42px;padding:0 13px;border:1px solid #e2e8f0;border-radius:11px;background:#f8fafc;color:#0f172a;box-shadow:none}.na-form [data-slot=input]:focus-visible{border-color:#2563eb;background:#fff;box-shadow:0 0 0 3px #2563eb22}.na-form [data-slot=button]{height:46px;border-radius:11px;background:#2563eb;color:#fff;font-size:14px;font-weight:700}.na-form [data-slot=button]:hover{background:#1d4ed8}.na-form a{color:#2563eb;font-weight:700}.na-switch{margin:4px 0 0;text-align:center;color:#475569;font-size:12px}.na-status{margin-bottom:16px;color:#059669;text-align:center;font-size:13px;font-weight:600}.na-foot{padding-top:16px;border-top:1px solid #e2e8f0;color:#94a3b8;font-size:11px}.na-foot span:last-child{font-family:ui-monospace,monospace}.na-aside{position:relative;min-height:100svh;overflow:hidden;padding:48px clamp(40px,6vw,96px);background-color:#090d16;background-image:radial-gradient(#94a3b829 1px,transparent 1px);background-size:24px 24px;color:#fff}.na-aside:before{position:absolute;top:-120px;right:-120px;width:480px;height:480px;border-radius:50%;background:#2563eb42;filter:blur(80px);content:''}.na-aside:after{position:absolute;bottom:-150px;left:-100px;width:430px;height:430px;border-radius:50%;background:#10b98125;filter:blur(80px);content:''}.na-inside{position:relative;z-index:1;display:flex;height:100%;flex-direction:column;justify-content:space-between}.na-pill{display:flex;align-items:center;gap:8px;align-self:flex-start;padding:7px 12px;border:1px solid #1e293b;border-radius:999px;background:#060911d9;color:#cbd5e1;font-size:11px}.na-dot{width:7px;height:7px;border-radius:50%;background:#34d399;box-shadow:0 0 0 5px #34d39920}.na-show{margin:auto 0}.na-kicker{display:flex;align-items:center;gap:8px;color:#60a5fa;font:600 11px ui-monospace,monospace;letter-spacing:.1em}.na-show h2{max-width:570px;margin:18px 0 13px;font-family:'Playfair Display',Georgia,serif;font-size:clamp(38px,4.5vw,62px);font-weight:500;line-height:1.03;letter-spacing:-.04em}.na-show p{max-width:480px;margin:0;color:#cbd5e1;font-size:15px;line-height:1.7}.na-map{margin-top:42px;max-width:620px;padding:20px;border:1px solid #334155;border-radius:18px;background:#060911b3;box-shadow:0 20px 60px #0005}.na-map-head{display:flex;justify-content:space-between;color:#e2e8f0;font-size:12px;font-weight:700}.na-map small{color:#34d399;font:500 10px ui-monospace,monospace}.na-map svg{display:block;width:100%;margin-top:16px}.na-bottom{display:flex;justify-content:space-between;color:#94a3b8;font:500 11px ui-monospace,monospace}@media(max-width:1023px){.na{display:block}.na-main{padding:24px clamp(20px,8vw,70px)}.na-aside{display:none}.na-content{margin:36px auto}.na-foot{margin-top:32px}}@media(max-width:480px){.na-main{padding:20px}.na-home span,.na-foot span:last-child{display:none}.na-form{padding:20px}}`;

function Showcase() {
    return (
        <aside className="na-aside">
            <div className="na-inside">
                <div className="na-pill">
                    <i className="na-dot" />
                    Control plane operational · 99.99% uptime
                </div>
                <div className="na-show">
                    <div className="na-kicker">
                        <Activity size={14} /> LIVE NETWORK INTELLIGENCE
                    </div>
                    <h2>Clarity for every connection.</h2>
                    <p>
                        Map your topology, monitor critical infrastructure, and
                        respond to incidents from one secure workspace.
                    </p>
                    <div className="na-map">
                        <div className="na-map-head">
                            <span>NETWORK TOPOLOGY</span>
                            <small>● ALL SYSTEMS NOMINAL</small>
                        </div>
                        <svg
                            viewBox="0 0 560 190"
                            role="img"
                            aria-label="Network topology"
                        >
                            <g fill="none" stroke="#3b82f6" strokeWidth="2">
                                <path
                                    d="M280 54v42M280 96 120 148M280 96l160 52"
                                    strokeDasharray="5 7"
                                >
                                    <animate
                                        attributeName="stroke-dashoffset"
                                        from="24"
                                        to="0"
                                        dur="1.5s"
                                        repeatCount="indefinite"
                                    />
                                </path>
                            </g>
                            <g fontFamily="monospace" fontSize="10">
                                <g transform="translate(218 12)">
                                    <rect
                                        width="124"
                                        height="42"
                                        rx="8"
                                        fill="#172554"
                                        stroke="#3b82f6"
                                    />
                                    <text x="13" y="18" fill="#bfdbfe">
                                        EDGE GATEWAY
                                    </text>
                                    <text x="13" y="32" fill="#60a5fa">
                                        10.0.0.1
                                    </text>
                                </g>
                                <g transform="translate(218 76)">
                                    <rect
                                        width="124"
                                        height="42"
                                        rx="8"
                                        fill="#1e3a8a"
                                        stroke="#60a5fa"
                                    />
                                    <text x="13" y="18" fill="white">
                                        CORE ROUTER
                                    </text>
                                    <text x="13" y="32" fill="#bfdbfe">
                                        HEALTHY
                                    </text>
                                </g>
                                <g transform="translate(58 144)">
                                    <rect
                                        width="124"
                                        height="36"
                                        rx="8"
                                        fill="#0f172a"
                                        stroke="#475569"
                                    />
                                    <text x="12" y="22" fill="#cbd5e1">
                                        ACCESS SWITCH
                                    </text>
                                </g>
                                <g transform="translate(378 144)">
                                    <rect
                                        width="124"
                                        height="36"
                                        rx="8"
                                        fill="#0f172a"
                                        stroke="#475569"
                                    />
                                    <text x="12" y="22" fill="#cbd5e1">
                                        APP SERVER
                                    </text>
                                </g>
                            </g>
                        </svg>
                    </div>
                </div>
                <div className="na-bottom">
                    <span>
                        <ShieldCheck
                            size={14}
                            style={{ verticalAlign: 'middle', marginRight: 6 }}
                        />
                        TLS 1.3 · RBAC gateway
                    </span>
                    <span>AP-SOUTHEAST-3</span>
                </div>
            </div>
        </aside>
    );
}

export default function AuthSimpleLayout({
    children,
    title,
}: PropsWithChildren<{ title?: string; description?: string }>) {
    const { name, locale } = usePage().props;
    const c = authCopy[locale as AuthLocale];
    const registerPage = title === 'Deploy your network workspace.';
    const heading = registerPage ? c.deploy : c.welcome;
    const description = registerPage ? c.deployCopy : c.welcomeCopy;
    return (
        <div className="na">
            <style>{css}</style>
            <main className="na-main">
                <header className="na-head">
                    <Link href={home()} className="na-brand">
                        <b className="na-logo">
                            <Network size={19} />
                        </b>
                        <span>
                            <strong className="na-name">{name}</strong>
                            <small className="na-caption">
                                {c.networkIntelligence}
                            </small>
                        </span>
                    </Link>
                    <Link href={home()} className="na-home">
                        <ArrowLeft size={14} />
                        <span>{c.overview}</span>
                    </Link>
                </header>
                <section className="na-content">
                    <nav className="na-tabs">
                        <Link
                            className={`na-tab ${!registerPage ? 'on' : ''}`}
                            href={login()}
                        >
                            {c.signIn}
                        </Link>
                        <Link
                            className={`na-tab ${registerPage ? 'on' : ''}`}
                            href={register()}
                        >
                            {c.createAccount}
                        </Link>
                    </nav>
                    <header className="na-title">
                        <h1>{heading}</h1>
                        <p>{description}</p>
                    </header>
                    <div className="na-form">{children}</div>
                </section>
                <footer className="na-foot">
                    <span>© 2026 {name}</span>
                    <span>{c.footer}</span>
                </footer>
            </main>
            <Showcase />
        </div>
    );
}

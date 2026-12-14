import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { appUrl } from '../../url';

export default function Login() {
    const form = useForm({ login_action: 'admin_login', email: '', password: '' });
    const error = form.errors.login || form.errors.login_action;

    return (
        <>
            <Head title="Administrator sign in" />
            <main className="icloud-page relative min-h-screen overflow-hidden bg-gradient-to-br from-white via-[#fbfbfd] to-[#f5f5f7] px-4 py-12">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(0,113,227,0.08),transparent_58%)]" aria-hidden="true" />
                <div className="pointer-events-none absolute -left-32 top-12 h-80 w-80 rounded-full bg-blue-100/40 blur-3xl" aria-hidden="true" />
                <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-slate-200/50 blur-3xl" aria-hidden="true" />
                <Link
                    href={appUrl('/')}
                    className="absolute left-5 top-5 z-10 inline-flex items-center gap-2 rounded-full border border-slate-200/70 bg-white/80 px-4 py-2 text-sm font-medium text-slate-600 shadow-sm backdrop-blur transition-colors hover:text-blue-700 sm:left-8 sm:top-8"
                >
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m15 18-6-6 6-6" />
                        <path d="M9 12h12" />
                    </svg>
                    Home
                </Link>
                <div className="icloud-card icloud-login-card relative z-10 w-full max-w-md rounded-3xl bg-white/90 p-7 backdrop-blur-sm sm:p-9">
                    <div className="mb-8 flex items-center justify-center gap-3">
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-blue-100 bg-blue-50 text-blue-600">
                            <svg viewBox="0 0 32 32" fill="none" className="h-7 w-7" aria-hidden="true">
                                <rect x="2" y="2" width="28" height="28" rx="6" stroke="currentColor" strokeWidth="2" />
                                <path d="M8 16h16M16 8v16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                            </svg>
                        </span>
                        <span className="icloud-brand-copy items-start">
                            <strong>MyWorkspace</strong>
                            <small>Administrator access</small>
                        </span>
                    </div>
                    <h1 className="mb-1 text-2xl font-bold tracking-tight text-icloud-text">Welcome back</h1>
                    <p className="mb-6 text-sm text-icloud-text-secondary">Sign in with your administrator email and password.</p>
                    {error && <div className="icloud-card border-icloud-danger bg-red-50 p-3 mb-5 text-[0.8rem] text-icloud-danger rounded-xl" role="alert">{error}</div>}
                    <form className="login-form" onSubmit={(event) => { event.preventDefault(); form.post(appUrl('/admin/login')); }}>
                        <div className="field flex flex-col gap-1.5">
                            <label className="icloud-label" htmlFor="email">Administrator email</label>
                            <div className="relative">
                                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3" aria-hidden="true">
                                    <svg viewBox="0 0 24 24" className="block h-4 w-4 text-icloud-text-tertiary" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" focusable="false"><rect x="3.5" y="5.5" width="17" height="13" rx="2" /><path d="m4.5 7 7.5 5.5L19.5 7" /></svg>
                                </span>
                                <input id="email" type="email" autoComplete="username" placeholder="Your administrator email" className="icloud-input w-full pl-10" value={form.data.email} onChange={(event) => form.setData('email', event.target.value)} required />
                            </div>
                            {form.errors.email && <p className="text-[0.75rem] text-icloud-danger">{form.errors.email}</p>}
                        </div>
                        <div className="field flex flex-col gap-1.5">
                            <label className="icloud-label" htmlFor="password">Password</label>
                            <div className="relative">
                                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3" aria-hidden="true">
                                    <svg viewBox="0 0 24 24" className="block h-4 w-4 text-icloud-text-tertiary" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" focusable="false"><rect x="4.5" y="10" width="15" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /><path d="M12 14v2" /></svg>
                                </span>
                                <input id="password" type="password" autoComplete="current-password" placeholder="Enter your password" className="icloud-input w-full pl-10" value={form.data.password} onChange={(event) => form.setData('password', event.target.value)} required />
                            </div>
                            {form.errors.password && <p className="text-[0.75rem] text-icloud-danger">{form.errors.password}</p>}
                        </div>
                        {form.errors.form && <p className="text-[0.75rem] text-icloud-danger">{form.errors.form}</p>}
                        <button className="icloud-btn w-full" type="submit" disabled={form.processing}>{form.processing ? 'Signing in…' : 'Sign in'}</button>
                    </form>
                    <footer className="mt-6 pt-4 border-t border-icloud-border flex justify-between text-[0.7rem] text-icloud-text-tertiary"><span>© {new Date().getFullYear()} MyWorkspace</span><span>Administrator access only</span></footer>
                </div>
            </main>
        </>
    );
}

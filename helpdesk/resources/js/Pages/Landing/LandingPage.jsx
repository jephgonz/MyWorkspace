import React, { useState, useEffect, useRef } from 'react';
import { Head, Link } from '@inertiajs/react';
import { appUrl } from '../../url';

// Intersection Observer hook for scroll animations
function useScrollAnimation(threshold = 0.1, rootMargin = '0px') {
    const [isVisible, setIsVisible] = useState(false);
    const elementRef = useRef(null);

    useEffect(() => {
        const element = elementRef.current;
        if (!element) return;

        // Check if already in view on mount
        const rect = element.getBoundingClientRect();
        const isInitiallyVisible = rect.top < window.innerHeight && rect.bottom > 0;
        if (isInitiallyVisible) {
            setIsVisible(true);
            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.unobserve(element);
                }
            },
            { threshold, rootMargin }
        );

        observer.observe(element);
        return () => observer.disconnect();
    }, [threshold, rootMargin]);

    return [elementRef, isVisible];
}

// Hook for parallax effect
function useParallax(speed = 0.5) {
    const [offset, setOffset] = useState(0);
    const elementRef = useRef(null);

    useEffect(() => {
        const element = elementRef.current;
        if (!element) return;

        const handleScroll = () => {
            const rect = element.getBoundingClientRect();
            const scrolled = window.scrollY;
            const elementTop = rect.top + scrolled;
            const elementHeight = rect.height;
            const windowHeight = window.innerHeight;

            if (scrolled + windowHeight > elementTop && scrolled < elementTop + elementHeight) {
                const yPos = (scrolled - elementTop + windowHeight) * speed;
                setOffset(yPos);
            }
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();
        return () => window.removeEventListener('scroll', handleScroll);
    }, [speed]);

    return [elementRef, offset];
}

// Hook for mouse parallax on cards
function useMouseParallax(intensity = 0.02) {
    const [transform, setTransform] = useState({ x: 0, y: 0 });
    const elementRef = useRef(null);

    useEffect(() => {
        const element = elementRef.current;
        if (!element) return;

        const handleMouseMove = (e) => {
            const rect = element.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            setTransform({ x: x * intensity, y: y * intensity });
        };

        const handleMouseLeave = () => setTransform({ x: 0, y: 0 });

        element.addEventListener('mousemove', handleMouseMove);
        element.addEventListener('mouseleave', handleMouseLeave);
        return () => {
            element.removeEventListener('mousemove', handleMouseMove);
            element.removeEventListener('mouseleave', handleMouseLeave);
        };
    }, [intensity]);

    return [elementRef, transform];
}

const features = [
    {
        id: 'dashboard',
        title: 'Dashboard',
        description: 'Account totals, active administrators, task counts, quarterly completions, and upcoming task summaries at a glance.',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6" aria-hidden="true">
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
            </svg>
        ),
    },
    {
        id: 'task-tracker',
        title: 'Task Tracker',
        description: 'Create, edit, complete, cancel, and delete tasks with due dates, descriptions, persistent notes, and browser notifications.',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6" aria-hidden="true">
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
            </svg>
        ),
    },
    {
        id: 'admin-accounts',
        title: 'Administrator Accounts',
        description: 'Create and deactivate staff accounts with unique usernames, role management, and profile updates for display name, email, and password.',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6" aria-hidden="true">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
        ),
    },
    {
        id: 'people-directory',
        title: 'People Directory',
        description: 'Manage recipients by category, group, and subgroup with barangay, consuls, officials, and configurable categories. Export to Excel.',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6" aria-hidden="true">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                <line x1="12" y1="2" x2="12" y2="6" />
            </svg>
        ),
    },
    {
        id: 'christmas-card',
        title: 'Christmas Card Generator',
        description: 'Browse recipients by category/group, generate names and labels for printing, configure abbreviation rules and group label prefixes.',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6" aria-hidden="true">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="M2 10h20" />
                <path d="M10 4v6" />
                <path d="M14 4v6" />
                <path d="M6 14h.01" />
                <path d="M18 14h.01" />
            </svg>
        ),
    },
    {
        id: 'id-generator',
        title: 'ID Card Generator',
        description: 'Generate SP-style ID card PNGs from JPEG photos with configurable nickname, full name, position, employee number, and text sizes.',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6" aria-hidden="true">
                <rect x="2" y="5" width="20" height="14" rx="2" />
                <circle cx="12" cy="9" r="3" />
                <path d="M4 21h16" />
                <path d="M8 17h8" />
            </svg>
        ),
    },
    {
        id: 'monthly-allocation',
        title: 'Monthly Allocation Planner',
        description: 'Generate monthly CSVs with weekdays, targets, reference numbers, times, and PNG ads. Rate limited to 3 downloads/minute.',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6" aria-hidden="true">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path d="M16 2v4" />
                <path d="M8 2v4" />
                <path d="M3 10h18" />
                <path d="M9 14h6" />
                <path d="M9 18h6" />
            </svg>
        ),
    },
    {
        id: 'database-workbench',
        title: 'Database Workbench',
        description: 'Browse tables, paginate records, search columns, run read-only SQL, export/import SQLite, create/restore backups with MySQL/Aiven sync.',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6" aria-hidden="true">
                <ellipse cx="12" cy="5" rx="9" ry="3" />
                <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
                <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
            </svg>
        ),
    },
    {
        id: 'notifications',
        title: 'Browser Notifications',
        description: 'Per-administrator notification preferences with task due-date reminders and polling for upcoming tasks.',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6" aria-hidden="true">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
        ),
    },
];

const techStack = [
    { name: 'Laravel 12', category: 'Backend', color: 'bg-red-500/10 text-red-600 border-red-500/20' },
    { name: 'PHP 8.2+', category: 'Language', color: 'bg-blue-500/10 text-blue-600 border-blue-500/20' },
    { name: 'Inertia.js 2', category: 'Frontend Bridge', color: 'bg-purple-500/10 text-purple-600 border-purple-500/20' },
    { name: 'React 19', category: 'Frontend', color: 'bg-cyan-500/10 text-cyan-600 border-cyan-500/20' },
    { name: 'Tailwind CSS 4', category: 'Styling', color: 'bg-teal-500/10 text-teal-600 border-teal-500/20' },
    { name: 'Vite 7', category: 'Build Tool', color: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20' },
    { name: 'SQLite', category: 'Database', color: 'bg-orange-500/10 text-orange-600 border-orange-500/20' },
    { name: 'MySQL/Aiven', category: 'Database (Backup)', color: 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20' },
];

const routes = [
    { area: 'Dashboard', path: '/admin' },
    { area: 'Task Tracker', path: '/admin/task-tracker' },
    { area: 'Administrators', path: '/admin/users' },
    { area: 'Database Workbench', path: '/admin/database' },
    { area: 'People Directory', path: '/admin/people-directory' },
    { area: 'SP ID Generator', path: '/admin/tools/id-generator' },
    { area: 'Christmas Card Generator', path: '/admin/tools/christmas-card' },
    { area: 'Monthly Allocation', path: '/admin/tools/monthly-allocation' },
    { area: 'Notification Settings', path: '/admin/notifications/settings' },
    { area: 'Profile', path: '/profile' },
];

function FeatureCard({ feature, index }) {
    const [ref, isVisible] = useScrollAnimation(0.15, '0px 0px -50px 0px');
    const [mouseRef, mouseTransform] = useMouseParallax(0.008);

    const combinedRef = (el) => {
        ref.current = el;
        mouseRef.current = el;
    };

    return (
        <article
            ref={combinedRef}
            className={`group relative overflow-hidden rounded-2xl border border-slate-200/60 bg-white/80 backdrop-blur-sm p-6 transition-all duration-700 hover:border-slate-300/80 hover:shadow-xl hover:-translate-y-2 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
            style={{
                transitionDelay: `${index * 120}ms`,
                transform: `translate3d(${mouseTransform.x}px, ${mouseTransform.y}px, 0)`
            }}
        >
            <div className="absolute inset-0 bg-gradient-to-br from-slate-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" aria-hidden="true" />
            <div className="relative flex items-start gap-4">
                <div className={`flex-shrink-0 w-12 h-12 rounded-xl bg-slate-100/80 flex items-center justify-center text-slate-600 group-hover:text-slate-900 group-hover:bg-slate-200/80 transition-all duration-500 ${isVisible ? 'scale-100 rotate-0' : 'scale-90 rotate-3'} transform`} style={{ transitionDelay: `${index * 120 + 100}ms` }} aria-hidden="true">
                    {feature.icon}
                </div>
                <div className="flex-1 min-w-0">
                    <h3 className={`text-lg font-semibold text-slate-900 tracking-tight ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'} transition-all duration-500`} style={{ transitionDelay: `${index * 120 + 200}ms` }}>{feature.title}</h3>
                    <p className={`mt-2 text-sm text-slate-600 leading-relaxed ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'} transition-all duration-500`} style={{ transitionDelay: `${index * 120 + 300}ms` }}>{feature.description}</p>
                </div>
            </div>
            {/* Shimmer effect on hover */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" aria-hidden="true" />
        </article>
    );
}

function TechBadge({ tech, index = 0 }) {
    const [ref, isVisible] = useScrollAnimation(0.1, '0px 0px -30px 0px');

    return (
        <span
            ref={ref}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border ${tech.color} transition-all duration-500 hover:scale-105 hover:shadow-lg ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
            style={{ transitionDelay: `${index * 80}ms` }}
        >
            {tech.name}
        </span>
    );
}

function CodeBlock({ children, language = 'powershell' }) {
    const [ref, isVisible] = useScrollAnimation(0.1, '0px 0px -50px 0px');

    return (
        <div
            ref={ref}
            className={`relative rounded-xl bg-slate-950 border border-slate-800 overflow-hidden transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
            role="region"
            aria-label={`Code example: ${language}`}
        >
            <div className="flex items-center gap-2 px-4 py-3 bg-slate-900/50 border-b border-slate-800">
                <span className={`w-3 h-3 rounded-full bg-red-500/60 ${isVisible ? 'scale-100' : 'scale-0'} transition-transform duration-300`} style={{ transitionDelay: '100ms' }} aria-hidden="true" />
                <span className={`w-3 h-3 rounded-full bg-yellow-500/60 ${isVisible ? 'scale-100' : 'scale-0'} transition-transform duration-300`} style={{ transitionDelay: '150ms' }} aria-hidden="true" />
                <span className={`w-3 h-3 rounded-full bg-green-500/60 ${isVisible ? 'scale-100' : 'scale-0'} transition-transform duration-300`} style={{ transitionDelay: '200ms' }} aria-hidden="true" />
                <span className="ml-2 text-xs text-slate-400 font-mono">{language}</span>
            </div>
            <pre className="p-4 overflow-x-auto text-sm text-slate-100 font-mono leading-relaxed"><code className={`language-${language}`}>{children}</code></pre>
        </div>
    );
}

function RouteRow({ route, index }) {
    const [ref, isVisible] = useScrollAnimation(0.05, '0px 0px -30px 0px');

    return (
        <tr
            ref={ref}
            className={`border-t border-slate-200/50 hover:bg-slate-50/50 transition-all duration-300 ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'}`}
            style={{ transitionDelay: `${index * 50}ms` }}
        >
            <td className="px-4 py-3 font-medium text-slate-900">{route.area}</td>
            <td className="px-4 py-3">
                <code className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1 text-sm font-mono text-slate-700 border border-slate-200 transition-all duration-300 hover:scale-105 hover:bg-slate-200">
                    <span className="text-slate-400">/</span>
                    <span>{route.path.replace('/admin', '') || 'admin'}</span>
                </code>
            </td>
        </tr>
    );
}

function Section({ id, children, className = '', ariaLabel }) {
    const [ref, isVisible] = useScrollAnimation(0.1, '0px 0px -100px 0px');

    return (
        <section
            ref={ref}
            id={id}
            className={`py-20 md:py-28 lg:py-32 ${className}`}
            aria-labelledby={ariaLabel ? undefined : id}
            aria-label={ariaLabel}
        >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">{children}</div>
        </section>
    );
}

function Container({ children, className = '' }) {
    return <div className={`mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 ${className}`}>{children}</div>;
}

function AnimatedList({ title, items }) {
    const [ref, isVisible] = useScrollAnimation(0.1, '0px 0px -50px 0px');

    return (
        <div ref={ref} className={`transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
            <h3 className={`text-lg font-semibold text-slate-900 mb-4 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'} transition-all duration-500`} style={{ transitionDelay: '100ms' }}>{title}</h3>
            <ul className="space-y-2 text-slate-600">
                {items.map((item, index) => (
                    <li key={item} className={`flex items-center gap-2 group transition-all duration-300 hover:translate-x-1 ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'} hover:text-slate-900`} style={{ transitionDelay: `${index * 80 + 200}ms` }}>
                        <span className={`w-1.5 h-1.5 rounded-full bg-slate-400 transition-all duration-300 group-hover:bg-slate-600 group-hover:scale-125`} aria-hidden="true" />
                        {item}
                    </li>
                ))}
            </ul>
        </div>
    );
}

function AnimatedCard({ title, children, index = 0, className = '' }) {
    const [ref, isVisible] = useScrollAnimation(0.1, '0px 0px -50px 0px');
    const [mouseRef, mouseTransform] = useMouseParallax(0.005);

    const combinedRef = (el) => {
        ref.current = el;
        mouseRef.current = el;
    };

    return (
        <div
            ref={combinedRef}
            className={`rounded-2xl bg-white border border-slate-200/60 p-6 transition-all duration-700 hover:border-slate-300/80 hover:shadow-xl ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'} ${className}`}
            style={{
                transitionDelay: `${index * 120}ms`,
                transform: `translate3d(${mouseTransform.x}px, ${mouseTransform.y}px, 0)`
            }}
        >
            <h3 className={`text-xl font-semibold text-slate-900 mb-4 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'} transition-all duration-500`} style={{ transitionDelay: '100ms' }}>{title}</h3>
            <div className={`transition-all duration-500 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`} style={{ transitionDelay: '200ms' }}>
                {children}
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" aria-hidden="true" />
        </div>
    );
}

function AnimatedFooter({ scrollToSection }) {
    const [ref, isVisible] = useScrollAnimation(0.05, '0px 0px -30px 0px');

    const footerLinks = [
        { label: 'Features', href: '#features' },
        { label: 'Tech Stack', href: '#tech-stack' },
        { label: 'Routes', href: '#routes' },
        { label: 'Getting Started', href: '#getting-started' },
        { label: 'Sign In', href: appUrl('/admin/login'), external: false },
    ];

    const toolLinks = [
        { label: 'Task Tracker', href: appUrl('/admin/task-tracker') },
        { label: 'People Directory', href: appUrl('/admin/people-directory') },
        { label: 'Christmas Cards', href: appUrl('/admin/tools/christmas-card') },
        { label: 'ID Generator', href: appUrl('/admin/tools/id-generator') },
        { label: 'Monthly Allocation', href: appUrl('/admin/tools/monthly-allocation') },
        { label: 'Database Workbench', href: appUrl('/admin/database') },
    ];

    const socialLinks = [
        { label: 'GitHub', href: 'https://github.com', external: true },
        { label: 'Documentation', href: '#' },
        { label: 'Changelog', href: '#' },
    ];

    const handleFooterLinkClick = (e, href) => {
        if (href.startsWith('#')) {
            e.preventDefault();
            scrollToSection(href);
        }
    };

    return (
        <div ref={ref} className={`py-12 lg:py-16 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
            <Container>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    <div className="lg:col-span-2">
                        <Link href="#hero" className="flex items-center gap-2 text-xl font-bold text-slate-900 group" aria-label="MyWorkspace home" onClick={(e) => { e.preventDefault(); scrollToSection('#hero'); }}>
                            <svg viewBox="0 0 32 32" fill="none" className="w-8 h-8 text-slate-900 transition-transform duration-300 group-hover:rotate-6" aria-hidden="true">
                                <rect x="2" y="2" width="28" height="28" rx="6" stroke="currentColor" strokeWidth="2" />
                                <path d="M8 16h16M16 8v16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                            </svg>
                            <span>MyWorkspace</span>
                        </Link>
                        <p className="mt-4 text-slate-600 max-w-xs">
                            A Laravel 12 and Inertia.js administration workspace for internal staff tools.
                            Built with React 19, Tailwind CSS 4, and a clean monochrome interface.
                        </p>
                        <p className="mt-4 text-sm text-slate-500">Developed with GitHub Copilot</p>
                    </div>
                    <nav aria-label="Quick links">
                        <h4 className="font-semibold text-slate-900 mb-4">Quick Links</h4>
                        <ul className="space-y-2 text-sm text-slate-600">
                            {footerLinks.map((link, index) => (
                                <li key={link.label} className={`transition-all duration-300 hover:translate-x-1`} style={{ transitionDelay: `${index * 50}ms` }}>
                                    {link.external ? (
                                        <a href={link.href} target="_blank" rel="noopener noreferrer" className="hover:text-slate-900 transition-colors">{link.label}</a>
                                    ) : (
                                        <a href={link.href} className="hover:text-slate-900 transition-colors" onClick={(e) => handleFooterLinkClick(e, link.href)}>{link.label}</a>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </nav>
                    <nav aria-label="Tools">
                        <h4 className="font-semibold text-slate-900 mb-4">Admin Tools</h4>
                        <ul className="space-y-2 text-sm text-slate-600">
                            {toolLinks.map((link, index) => (
                                <li key={link.label} className={`transition-all duration-300 hover:translate-x-1`} style={{ transitionDelay: `${index * 50}ms` }}>
                                    <Link href={link.href} className="hover:text-slate-900 transition-colors">{link.label}</Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </div>
                <div className="mt-12 pt-8 border-t border-slate-200/60 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-slate-500">
                    <p className="transition-colors hover:text-slate-700">&copy; 2026 MyWorkspace. All rights reserved.</p>
                    <div className="flex items-center gap-6">
                        {socialLinks.map((link, index) => (
                            <a
                                key={link.label}
                                href={link.href}
                                target={link.external ? '_blank' : undefined}
                                rel={link.external ? 'noopener noreferrer' : undefined}
                                className="hover:text-slate-900 transition-colors group"
                                style={{ transitionDelay: `${index * 80}ms` }}
                                onClick={(e) => handleFooterLinkClick(e, link.href)}
                            >
                                {link.label}
                                <svg className="w-3 h-3 ml-1 inline-block transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                            </a>
                        ))}
                    </div>
                </div>
            </Container>
        </div>
    );
}

function SectionHeader({ title, description, align = 'center' }) {
    const [ref, isVisible] = useScrollAnimation(0.15, '0px 0px -80px 0px');
    const alignClasses = {
        center: 'text-center',
        left: 'text-left',
        right: 'text-right',
    };

    return (
        <header ref={ref} className={`mb-16 ${alignClasses[align]} ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'} transition-all duration-700`}>
            <h2 className={`text-3xl md:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'} transition-all duration-700`} style={{ transitionDelay: '100ms' }}>{title}</h2>
            {description && (
                <p className={`mt-4 text-lg md:text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'} transition-all duration-700`} style={{ transitionDelay: '200ms' }}>{description}</p>
            )}
        </header>
    );
}

export default function LandingPage() {
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const scrollToSection = (href) => {
        const element = document.querySelector(href);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
            setMobileMenuOpen(false);
        }
    };

    return (
        <>
            <Head>
                <title>MyWorkspace - Laravel Administration Workspace</title>
                <meta name="description" content="A modern Laravel 12 and Inertia.js administration workspace for internal staff tools. React 19 frontend with a clean monochrome interface." />
                <meta property="og:title" content="MyWorkspace" />
                <meta property="og:description" content="Laravel administration workspace for internal staff tools" />
                <meta property="og:type" content="website" />
                <meta name="twitter:card" content="summary_large_image" />
            </Head>

            <nav
                className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/90 backdrop-blur-md border-b border-slate-200/60 shadow-sm' : 'bg-white/70 backdrop-blur-md border-b border-slate-200/40'}`}
                aria-label="Main navigation"
            >
                <Container className="flex h-16 items-center justify-between">
                    <Link href="#hero" className="flex items-center gap-2 text-xl font-bold text-slate-900 group" aria-label="MyWorkspace home">
                        <svg viewBox="0 0 32 32" fill="none" className="w-8 h-8 text-slate-900 transition-transform duration-500 group-hover:rotate-12" aria-hidden="true">
                            <rect x="2" y="2" width="28" height="28" rx="6" stroke="currentColor" strokeWidth="2" />
                            <path d="M8 16h16M16 8v16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                        <span>MyWorkspace</span>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center gap-6">
                        <a href="#features" className="nav-link text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors relative" onClick={(e) => { e.preventDefault(); scrollToSection('#features'); }}>Features</a>
                        <a href="#tech-stack" className="nav-link text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors relative" onClick={(e) => { e.preventDefault(); scrollToSection('#tech-stack'); }}>Tech Stack</a>
                        <a href="#routes" className="nav-link text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors relative" onClick={(e) => { e.preventDefault(); scrollToSection('#routes'); }}>Routes</a>
                        <a href="#getting-started" className="nav-link text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors relative" onClick={(e) => { e.preventDefault(); scrollToSection('#getting-started'); }}>Get Started</a>
                        <Link href={appUrl('/admin/login')} className="icloud-btn-secondary h-9 px-4 text-sm">Sign In</Link>
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        className="md:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        aria-expanded={mobileMenuOpen}
                        aria-controls="mobile-menu"
                        aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                    >
                        {mobileMenuOpen ? (
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        ) : (
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        )}
                    </button>
                </Container>

                {/* Mobile Menu Panel */}
                {mobileMenuOpen && (
                    <div id="mobile-menu" className="md:hidden py-4 border-t border-slate-200/60 bg-white/95 backdrop-blur-md animate-fade-in">
                        <Container className="flex flex-col gap-2">
                            <a href="#features" className="nav-link px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors rounded-lg hover:bg-slate-50" onClick={(e) => { e.preventDefault(); scrollToSection('#features'); }}>Features</a>
                            <a href="#tech-stack" className="nav-link px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors rounded-lg hover:bg-slate-50" onClick={(e) => { e.preventDefault(); scrollToSection('#tech-stack'); }}>Tech Stack</a>
                            <a href="#routes" className="nav-link px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors rounded-lg hover:bg-slate-50" onClick={(e) => { e.preventDefault(); scrollToSection('#routes'); }}>Routes</a>
                            <a href="#getting-started" className="nav-link px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors rounded-lg hover:bg-slate-50" onClick={(e) => { e.preventDefault(); scrollToSection('#getting-started'); }}>Get Started</a>
                            <Link href={appUrl('/admin/login')} className="icloud-btn-secondary px-4 py-2 text-sm text-center mt-2">Sign In</Link>
                        </Container>
                    </div>
                )}
            </nav>

            <main id="main-content" role="main" className="pt-16">
                {/* Hero Section */}
                <section
                    id="hero"
                    className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center overflow-hidden bg-gradient-to-b from-white via-[#fbfbfd] to-[#f5f5f7]"
                    aria-labelledby="hero-title"
                >
                    {/* Floating orbs with parallax */}
                    <div className="absolute inset-0" aria-hidden="true">
                        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-blue-100/35 blur-3xl animate-pulse-slow" style={{ animationDuration: '8s' }} />
                        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 rounded-full bg-slate-200/30 blur-3xl animate-pulse-slow" style={{ animationDuration: '10s', animationDelay: '2s' }} />
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full bg-blue-100/20 blur-2xl animate-pulse-slow" style={{ animationDuration: '6s', animationDelay: '4s' }} />
                    </div>

                    {/* Radial gradient */}
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-from)_0%,_transparent_70%)] from-slate-100/50 to-transparent" aria-hidden="true" />

                    {/* Noise texture */}
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=%2260%22 height=%2260%22 viewBox=%220 0 60 60%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg fill=%22none%22 fill-rule=%22evenodd%22%3E%3Cg fill=%22%239CA3AF%22 fill-opacity=%220.03%22%3E%3Cpath d=%22M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-50" aria-hidden="true" />

                    <Container className="relative z-10 py-12 md:py-20">
                        <div className="mb-6 flex justify-center">
                            <span className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-4 py-2 text-xs font-semibold tracking-wide text-blue-700 shadow-sm">
                                <span className="h-2 w-2 rounded-full bg-blue-600" aria-hidden="true" />
                                INTERNAL ADMIN WORKSPACE
                            </span>
                        </div>
                        <SectionHeader
                            id="hero-title"
                            title="MyWorkspace"
                            description="A modern Laravel 12 and Inertia.js administration workspace for internal staff tools. The React 19 frontend provides a clean monochrome interface for managing tasks, administrator accounts, a people directory, database work, and generated documents."
                        />
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10">
                            <Link href={appUrl('/admin/login')} className="icloud-btn w-full sm:w-auto px-8 py-3 text-base group relative overflow-hidden">
                                <span className="relative z-10 flex items-center gap-2">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">
                                        <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                                        <polyline points="10 17 15 12 10 7" />
                                        <line x1="15" y1="12" x2="3" y2="12" />
                                    </svg>
                                    Access Dashboard
                                </span>
                                <span className="absolute inset-0 bg-white/10 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" aria-hidden="true" />
                            </Link>
                            <button
                                className="icloud-btn-secondary w-full sm:w-auto px-8 py-3 text-base group relative overflow-hidden"
                                onClick={() => scrollToSection('#features')}
                            >
                                <span className="relative z-10 flex items-center gap-2">
                                    Explore Features
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">
                                        <polyline points="18 15 12 21 6 15" />
                                    </svg>
                                </span>
                            </button>
                        </div>
                        <div className="mt-16 flex flex-wrap items-center justify-center gap-8 text-sm text-slate-500">
                            <span className="flex items-center gap-2 opacity-0 animate-fade-in-up" style={{ animationDelay: '600ms' }}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-4 h-4" aria-hidden="true">
                                    <circle cx="12" cy="12" r="10" />
                                    <path d="M12 6v6l4 2" />
                                </svg>
                                Developed with GitHub Copilot
                            </span>
                            <span className="flex items-center gap-2 opacity-0 animate-fade-in-up" style={{ animationDelay: '700ms' }}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-4 h-4" aria-hidden="true">
                                    <rect x="2" y="3" width="20" height="14" rx="2" />
                                    <path d="M8 21h8" />
                                    <path d="M12 17v4" />
                                </svg>
                                Primary: /admin
                            </span>
                        </div>
                    </Container>

                    {/* Scroll indicator */}
                    <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce-slow" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6 text-slate-400" aria-hidden="true">
                            <polyline points="18 15 12 21 6 15" />
                        </svg>
                    </div>

                    {/* Floating decorative elements */}
                    <div className="absolute top-20 right-10 w-2 h-2 rounded-full bg-slate-300/50 animate-float" style={{ animationDelay: '0s', animationDuration: '4s' }} aria-hidden="true" />
                    <div className="absolute top-40 left-10 w-1.5 h-1.5 rounded-full bg-slate-400/40 animate-float" style={{ animationDelay: '1s', animationDuration: '5s' }} aria-hidden="true" />
                    <div className="absolute bottom-40 right-20 w-1 h-1 rounded-full bg-slate-300/60 animate-float" style={{ animationDelay: '2s', animationDuration: '3.5s' }} aria-hidden="true" />
                    <div className="absolute bottom-20 left-20 w-2.5 h-2.5 rounded-full bg-slate-400/30 animate-float" style={{ animationDelay: '0.5s', animationDuration: '4.5s' }} aria-hidden="true" />
                </section>

                {/* Features Section */}
                <Section id="features" ariaLabel="Features">
                    <SectionHeader
                        title="Features"
                        description="Everything you need to manage internal operations — from task tracking and people directories to document generation and database administration."
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {features.map((feature, index) => (
                            <FeatureCard key={feature.id} feature={feature} index={index} />
                        ))}
                    </div>
                </Section>

                {/* Tech Stack Section */}
                <Section id="tech-stack" className="bg-slate-50/50" ariaLabel="Technology Stack">
                    <SectionHeader
                        title="Technology Stack"
                        description="Built with modern, reliable technologies chosen for developer experience and production stability."
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {techStack.map((tech, index) => (
                            <TechBadge key={tech.name} tech={tech} index={index} />
                        ))}
                    </div>
                    <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <AnimatedList
                            title="Backend & Infrastructure"
                            items={[
                                'Laravel 12 with PHP 8.2+',
                                'SQLite (primary) with MySQL/Aiven for backups',
                                'Session-based authentication with admin middleware',
                                'Database sync service for SQLite ↔ MySQL'
                            ]}
                        />
                        <AnimatedList
                            title="Frontend & Tooling"
                            items={[
                                'Inertia.js 2 with React 19',
                                'Tailwind CSS 4 via @tailwindcss/vite',
                                'Vite 7 for lightning-fast builds',
                                'Custom monochrome design system'
                            ]}
                        />
                    </div>
                </Section>

                {/* Routes Section */}
                <Section id="routes" ariaLabel="Application Routes">
                    <SectionHeader
                        title="Application Routes"
                        description="The landing page is public. Administration routes are protected, and administrator sign-in is available at /login and /admin/login."
                    />
                    <div className="overflow-x-auto rounded-xl border border-slate-200/60 bg-white">
                        <table className="w-full" role="table">
                            <thead>
                                <tr className="bg-slate-50/50 border-b border-slate-200/60">
                                    <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-widest">Area</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-widest">Route</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200/40">
                                {routes.map((route, index) => (
                                    <RouteRow key={route.path} route={route} index={index} />
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Section>

                {/* Getting Started Section */}
                <Section id="getting-started" className="bg-slate-50/50" ariaLabel="Getting Started">
                    <SectionHeader
                        title="Quick Start"
                        description="Get up and running in minutes with XAMPP or deploy to Vercel for serverless hosting."
                    />
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <AnimatedCard title="XAMPP / Local Development" index={0}>
                            <CodeBlock>
{`if (!(Test-Path .env)) {
    Copy-Item .env.example .env
}

if (!(Test-Path database\\database.sqlite)) {
    New-Item -ItemType File -Path database\\database.sqlite | Out-Null
}

composer install
npm install
php artisan key:generate
php artisan migrate --force
npm run build`}
                            </CodeBlock>
                            <p className="text-sm text-slate-600 mt-4">
                                The application runs under a subdirectory like <code className="font-mono text-slate-900 bg-slate-200 px-1.5 py-0.5 rounded">http://localhost/helpdesk</code>
                            </p>
                        </AnimatedCard>
                        <AnimatedCard title="Vercel Deployment" index={1}>
                            <CodeBlock>
{`composer install --no-dev --optimize-autoloader
npm install
npm run build
php artisan migrate --force`}
                            </CodeBlock>
                            <AnimatedList
                                title="Requirements"
                                items={[
                                    'Configure MySQL/Aiven as primary database',
                                    'Use signed cookie sessions or Redis store',
                                    'Move ID cards, exports, snapshots to durable storage',
                                    'Set required environment variables in Vercel'
                                ]}
                            />
                        </AnimatedCard>
                    </div>
                    <AnimatedCard title="Create the First Administrator" index={2} className="mt-10">
                        <CodeBlock>
{`# Set in .env
INITIAL_ADMIN_NAME=
INITIAL_ADMIN_EMAIL=
INITIAL_ADMIN_PASSWORD=

# Run once
php bin/setup.php

# Remove INITIAL_ADMIN_* after setup`}
                        </CodeBlock>
                    </AnimatedCard>
                </Section>

                {/* CTA Section */}
                <Section className="relative overflow-hidden border-y border-slate-200/60 bg-[#f5f5f7]" ariaLabel="Call to Action">
                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(0,113,227,0.08),transparent_60%)]" aria-hidden="true" />
                    <Container className="relative text-center py-8">
                        <AnimatedCard title="" className="bg-transparent border-0 p-0 max-w-3xl mx-auto">
                            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-[#1d1d1f] tracking-tight">Ready to get started?</h2>
                            <p className="mt-4 text-lg md:text-xl text-slate-600 max-w-2xl mx-auto">
                                Deploy MyWorkspace today and streamline your internal administration.
                            </p>
                            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
                                <Link href={appUrl('/admin/login')} className="icloud-btn w-full sm:w-auto px-8 py-3 text-base group relative overflow-hidden">
                                    <span className="relative z-10 flex items-center gap-2">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">
                                            <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                                            <polyline points="10 17 15 12 10 7" />
                                            <line x1="15" y1="12" x2="3" y2="12" />
                                        </svg>
                                        Sign In to Dashboard
                                    </span>
                                    <span className="absolute inset-0 bg-white/10 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" aria-hidden="true" />
                                </Link>
                                <button
                                    className="icloud-btn-secondary w-full sm:w-auto px-8 py-3 text-base group relative overflow-hidden"
                                    onClick={() => scrollToSection('#features')}
                                >
                                    <span className="relative z-10">Explore All Features</span>
                                    <span className="absolute inset-0 bg-slate-900/5 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" aria-hidden="true" />
                                </button>
                            </div>
                        </AnimatedCard>
                    </Container>
                </Section>
            </main>

            {/* Footer */}
            <footer className="border-t border-slate-200/60 bg-slate-50/50" role="contentinfo">
                <AnimatedFooter scrollToSection={scrollToSection} />
            </footer>
        </>
    );
}
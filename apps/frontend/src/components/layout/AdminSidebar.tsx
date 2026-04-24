'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Factory, FileText, ListTree, Settings, Ticket, Shield, BarChart2, Users } from 'lucide-react';

const NAV = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/manufacturers', label: 'Manufacturers', icon: Factory },
  { href: '/admin/enquiries', label: 'Enquiries', icon: FileText },
  { href: '/admin/quotes', label: 'Quotes', icon: BarChart2 },
  { href: '/admin/categories', label: 'Categories', icon: ListTree },
  { href: '/admin/tickets', label: 'Support Tickets', icon: Ticket },
  { href: '/admin/audit-logs', label: 'Audit Logs', icon: Shield },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export function AdminSidebar() {
  const path = usePathname();
  return (
    <aside className="w-56 min-h-screen flex flex-col flex-shrink-0"
      style={{ background: '#0B1D3A', borderRight: '1px solid rgba(255,255,255,.08)' }}>
      {/* Logo */}
      <div className="px-4 py-4 flex items-center gap-2.5" style={{ borderBottom: '1px solid rgba(255,255,255,.08)' }}>
        <img src="/logo.jpg" alt="GullyHub" className="w-8 h-8 rounded-xl" style={{ objectFit: 'contain' }} />
        <div>
          <p className="font-bold text-white text-sm leading-tight">GullyHub</p>
          <p className="text-xs font-semibold" style={{ color: '#F5A623' }}>Admin Panel</p>
        </div>
      </div>

      <nav className="flex-1 px-2 py-3 space-y-0.5">
        <p className="text-xs font-bold uppercase tracking-widest px-3 mb-2" style={{ color: 'rgba(255,255,255,.25)' }}>Navigation</p>
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = path === href || (href !== '/admin' && path.startsWith(href + '/'));
          return (
            <Link key={href} href={href}>
              <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-colors cursor-pointer"
                style={{ background: active ? '#F5A623' : 'transparent', color: active ? '#0B1D3A' : '#FFFFFF', fontWeight: active ? 700 : 500, fontSize: '13px' }}>
                <Icon className="w-4 h-4 flex-shrink-0" style={{ color: active ? '#0B1D3A' : '#FFFFFF' }} />
                <span className="truncate">{label}</span>
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="px-2 pb-4">
        <Link href="/"
          className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all"
          style={{ background: 'rgba(245,166,35,.15)', border: '1px solid rgba(245,166,35,.3)', color: '#F5A623' }}>
          ← Back to Website
        </Link>
      </div>
    </aside>
  );
}

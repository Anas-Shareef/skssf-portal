import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SEO_MAP: Record<string, string> = {
  '/': 'Zytuna Knowledge Club | Unified Portal',
  '/inagurate': 'Inauguration | Zytuna Knowledge Club',
  '/login/super-admin': 'Super Admin Login | Zytuna Knowledge Club',
  '/login/admin': 'Admin Login | Zytuna Knowledge Club',
  '/login/member': 'Member Access | Zytuna Knowledge Club',
  '/super-admin/login': 'Super Admin Login | Zytuna Knowledge Club',
  '/admin/login': 'Admin Login | Zytuna Knowledge Club',
  '/coordinator/login': 'Coordinator Login | Zytuna Knowledge Club',
  '/member/login': 'Member Access | Zytuna Knowledge Club',
  '/member/register': 'Member Register | Zytuna Knowledge Club',
  '/style-guide': 'Design System & Style Guide | Zytuna Knowledge Club',
};

export default function SEOManager() {
  const location = useLocation();

  useEffect(() => {
    const path = location.pathname;
    let title = SEO_MAP[path];

    if (!title) {
      if (path.endsWith('/inventory')) title = 'Inventory & Catalog | Zytuna Knowledge Club';
      else if (path.endsWith('/loans')) title = 'Loan Management | Zytuna Knowledge Club';
      else if (path.endsWith('/members')) title = 'Members | Zytuna Knowledge Club';
      else if (path.endsWith('/reports')) title = 'Reports & Export | Zytuna Knowledge Club';
      else if (path.endsWith('/sahachari')) title = 'Sahachari Aid | Zytuna Knowledge Club';
      else if (path.endsWith('/repayments')) title = 'Repayments | Zytuna Knowledge Club';
      else if (path.endsWith('/donations')) title = 'Donations | Zytuna Knowledge Club';
      else if (path.endsWith('/settings')) title = 'Settings | Zytuna Knowledge Club';
      else if (path.endsWith('/apply')) title = 'Apply for Loan | Zytuna Knowledge Club';
      else if (path.endsWith('/admins')) title = 'Manage Admins | Zytuna Knowledge Club';
      else if (path.endsWith('/panel-votes')) title = 'Panel Votes | Zytuna Knowledge Club';
      else if (path.startsWith('/super-admin/dashboard')) title = 'Super Admin Dashboard | Zytuna Knowledge Club';
      else if (path.startsWith('/admin/dashboard')) title = 'Admin Dashboard | Zytuna Knowledge Club';
      else if (path.startsWith('/coordinator/dashboard')) title = 'Coordinator Dashboard | Zytuna Knowledge Club';
      else if (path.startsWith('/member/dashboard')) title = 'Member Dashboard | Zytuna Knowledge Club';
      else title = 'Zytuna Knowledge Club';
    }

    document.title = title;
  }, [location]);

  return null;
}

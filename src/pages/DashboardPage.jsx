import { Link } from 'react-router-dom';
import StudentProfileSection from '../components/StudentProfileSection';
import { useAuth } from '../context/AuthContext';

const dashboardConfig = {
  student: {
    title: 'Student Dashboard',
    description: 'Track your project work, share updates, and stay aligned with your supervisor.',
    highlights: [
      { label: 'My Role', value: 'Student' },
      { label: 'Focus', value: 'Build and submit project progress' },
      { label: 'Next Step', value: 'Create or review your projects' },
    ],
    actions: [
      { label: 'View Projects', to: '/projects' },
      { label: 'Create Project', to: '/projects/new' },
    ],
  },
  supervisor: {
    title: 'Supervisor Dashboard',
    description: 'Review student work, monitor progress, and guide project execution.',
    highlights: [
      { label: 'My Role', value: 'Supervisor' },
      { label: 'Focus', value: 'Support and review student projects' },
      { label: 'Next Step', value: 'Check project submissions and updates' },
    ],
    actions: [
      { label: 'View Projects', to: '/projects' },
      { label: 'Create Project', to: '/projects/new' },
    ],
  },
  admin: {
    title: 'Admin Dashboard',
    description: 'Manage platform access, oversee activity, and keep the project system organized.',
    highlights: [
      { label: 'My Role', value: 'Admin' },
      { label: 'Focus', value: 'Manage users and platform operations' },
      { label: 'Next Step', value: 'Review user accounts and project activity' },
    ],
    actions: [
      { label: 'View Projects', to: '/projects' },
      { label: 'Manage Users', to: '/admin/users' },
    ],
  },
};

function DashboardPage() {
  const { role, user } = useAuth();
  const config = dashboardConfig[role] || {
    title: 'Dashboard',
    description: 'Welcome to the student project management platform.',
    highlights: [
      { label: 'My Role', value: role || 'Not assigned' },
      { label: 'Focus', value: 'Explore the platform' },
      { label: 'Next Step', value: 'Open the project section' },
    ],
    actions: [{ label: 'View Projects', to: '/projects' }],
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl bg-white p-6 shadow-sm transition-colors dark:bg-slate-900 dark:shadow-none">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
          Welcome back
        </p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-900 dark:text-slate-100">
          {config.title}
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          {user?.name ? `${user.name}, ` : ''}
          {config.description}
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {config.highlights.map((item) => (
          <div key={item.label} className="rounded-xl bg-white p-5 shadow-sm transition-colors dark:bg-slate-900 dark:shadow-none">
            <p className="text-sm text-slate-500 dark:text-slate-400">{item.label}</p>
            <p className="mt-2 text-lg font-semibold text-slate-900 dark:text-slate-100">{item.value}</p>
          </div>
        ))}
      </section>

      {role === 'student' ? <StudentProfileSection user={user} /> : null}

      <section className="rounded-xl bg-white p-6 shadow-sm transition-colors dark:bg-slate-900 dark:shadow-none">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Quick Actions</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          {config.actions.map((action) => (
            <Link
              key={action.to}
              to={action.to}
              className="rounded-lg bg-slate-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              {action.label}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export default DashboardPage;

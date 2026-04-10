function StudentProfileSection({ user }) {
  const profileItems = [
    { label: 'Full Name', value: user?.name || 'Student User' },
    { label: 'Email', value: user?.email || 'student@example.com' },
    { label: 'Role', value: user?.role || 'student' },
    { label: 'Status', value: 'Active' },
  ];

  return (
    <section className="rounded-xl bg-white p-6 shadow-sm transition-colors dark:bg-slate-900 dark:shadow-none">
      <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
            Student Profile
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-slate-900 dark:text-slate-100">
            {user?.name || 'Student User'}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Your account details and platform identity are shown here.
          </p>
        </div>

        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-900 text-xl font-semibold text-white">
          {(user?.name || 'SU')
            .split(' ')
            .map((part) => part[0])
            .join('')
            .slice(0, 2)
            .toUpperCase()}
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {profileItems.map((item) => (
          <div key={item.label} className="rounded-lg bg-slate-50 p-4 dark:bg-slate-800">
            <p className="text-sm text-slate-500 dark:text-slate-400">{item.label}</p>
            <p className="mt-2 text-sm font-medium capitalize text-slate-900 dark:text-slate-100">
              {item.value}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default StudentProfileSection;

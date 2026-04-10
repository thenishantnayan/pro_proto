import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getProjects } from '../services/projectService';

function ProjectListPage() {
  const { role } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true);
        const data = await getProjects();
        setProjects(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load projects.');
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-xl bg-white p-6 shadow-sm transition-colors dark:bg-slate-900 dark:shadow-none sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900 dark:text-slate-100">Projects</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Browse student projects and open any project to view full details.
          </p>
        </div>

        {(role === 'student' || role === 'supervisor') && (
          <Link
            to="/projects/new"
            className="rounded-lg bg-slate-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            Create Project
          </Link>
        )}
      </div>

      {loading ? (
        <div className="rounded-xl bg-white p-6 text-sm text-slate-600 shadow-sm transition-colors dark:bg-slate-900 dark:text-slate-400 dark:shadow-none">
          Loading projects...
        </div>
      ) : null}

      {error ? (
        <div className="rounded-xl bg-red-50 p-6 text-sm text-red-600 shadow-sm">{error}</div>
      ) : null}

      {!loading && !error && projects.length === 0 ? (
        <div className="rounded-xl bg-white p-6 text-sm text-slate-600 shadow-sm transition-colors dark:bg-slate-900 dark:text-slate-400 dark:shadow-none">
          No projects found.
        </div>
      ) : null}

      {!loading && !error ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <Link
              key={project.id}
              to={`/projects/${project.id}`}
              className="rounded-xl bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:bg-slate-900 dark:shadow-none"
            >
              <div className="flex items-start justify-between gap-4">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{project.title}</h2>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {project.status || 'pending'}
                </span>
              </div>

              <p className="mt-3 min-h-[72px] text-sm leading-6 text-slate-600 dark:text-slate-400">
                {project.description || 'No description provided.'}
              </p>

              <div className="mt-4 space-y-2 text-sm text-slate-500 dark:text-slate-400">
                <p>Owner: {project.ownerName || project.createdBy?.name || 'Unknown'}</p>
                <p>Supervisor: {project.supervisorName || project.supervisor?.name || 'Not assigned'}</p>
              </div>
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default ProjectListPage;

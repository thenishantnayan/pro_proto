import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getCommentsByProjectId, getProjectById, postProjectComment } from '../services/projectService';

function ProjectDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentError, setCommentError] = useState('');
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  useEffect(() => {
    const fetchProjectData = async () => {
      try {
        setLoading(true);
        setCommentsLoading(true);
        setError('');
        setCommentError('');

        const [projectData, commentsData] = await Promise.all([
          getProjectById(id),
          getCommentsByProjectId(id),
        ]);

        setProject(projectData);
        setComments(Array.isArray(commentsData) ? commentsData : []);
      } catch (err) {
        const message = err.response?.data?.message || 'Failed to load project details.';
        setError(message);
        setCommentError(message);
      } finally {
        setLoading(false);
        setCommentsLoading(false);
      }
    };

    fetchProjectData();
  }, [id]);

  const handleCommentSubmit = async (event) => {
    event.preventDefault();

    if (!commentText.trim()) {
      return;
    }

    try {
      setSubmittingComment(true);
      setCommentError('');

      const newComment = await postProjectComment(id, {
        text: commentText.trim(),
      });

      setComments((current) => [...current, newComment]);
      setCommentText('');
    } catch (err) {
      setCommentError(err.response?.data?.message || 'Failed to post comment.');
    } finally {
      setSubmittingComment(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-xl bg-white p-6 text-sm text-slate-600 shadow-sm transition-colors dark:bg-slate-900 dark:text-slate-400 dark:shadow-none">
        Loading project details...
      </div>
    );
  }

  if (error) {
    return <div className="rounded-xl bg-red-50 p-6 text-sm text-red-600 shadow-sm dark:bg-red-950/40 dark:text-red-300 dark:shadow-none">{error}</div>;
  }

  if (!project) {
    return (
      <div className="rounded-xl bg-white p-6 text-sm text-slate-600 shadow-sm transition-colors dark:bg-slate-900 dark:text-slate-400 dark:shadow-none">
        Project not found.
      </div>
    );
  }

  const attachments = project.files || project.attachments || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900 dark:text-slate-100">{project.title}</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            View the project summary, ownership, and uploaded files.
          </p>
        </div>

        <Link
          to="/projects"
            className="rounded-lg border border-slate-300 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Back to Projects
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-xl bg-white p-6 shadow-sm transition-colors dark:bg-slate-900 dark:shadow-none">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                {project.status || 'pending'}
              </span>
            </div>

            <h2 className="mt-6 text-lg font-semibold text-slate-900 dark:text-slate-100">Description</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-400">
              {project.description || 'No description provided.'}
            </p>
          </section>

          <section className="rounded-xl bg-white p-6 shadow-sm transition-colors dark:bg-slate-900 dark:shadow-none">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Comments</h2>
              <span className="text-sm text-slate-500 dark:text-slate-400">{comments.length} comments</span>
            </div>

            <form className="mt-5 space-y-4" onSubmit={handleCommentSubmit}>
              <textarea
                rows="4"
                value={commentText}
                onChange={(event) => setCommentText(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-slate-400"
                placeholder="Write a comment"
              />

              {commentError ? (
                <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                  {commentError}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={submittingComment}
                className="rounded-lg bg-slate-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {submittingComment ? 'Posting...' : 'Add Comment'}
              </button>
            </form>

            <div className="mt-6 space-y-4">
              {commentsLoading ? (
                <p className="text-sm text-slate-600 dark:text-slate-400">Loading comments...</p>
              ) : null}

              {!commentsLoading && comments.length === 0 ? (
                <p className="text-sm text-slate-600 dark:text-slate-400">No comments yet.</p>
              ) : null}

              {!commentsLoading
                ? comments.map((comment, index) => (
                    <div
                      key={comment.id || `${comment.authorName}-${index}`}
                      className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                          {comment.authorName || user?.name || 'User'}
                        </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                          {comment.createdAt || 'Just now'}
                        </p>
                      </div>
                      <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{comment.text}</p>
                    </div>
                  ))
                : null}
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-xl bg-white p-6 shadow-sm transition-colors dark:bg-slate-900 dark:shadow-none">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Project Info</h2>
            <div className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-400">
              <p>Owner: {project.ownerName || project.createdBy?.name || 'Unknown'}</p>
              <p>Supervisor: {project.supervisorName || project.supervisor?.name || 'Not assigned'}</p>
              <p>Project ID: {project.id}</p>
            </div>
          </section>

          <section className="rounded-xl bg-white p-6 shadow-sm transition-colors dark:bg-slate-900 dark:shadow-none">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Files</h2>
            {attachments.length > 0 ? (
              <ul className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                {attachments.map((file, index) => (
                  <li key={file.id || file.url || `${file.name}-${index}`} className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800">
                    {file.name || file.originalName || `File ${index + 1}`}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">No files uploaded for this project.</p>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}

export default ProjectDetailPage;

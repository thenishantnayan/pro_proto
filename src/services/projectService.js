import api from './api';

const normalizeProject = (project) => ({
  id: project?._id || project?.id,
  title: project?.title || project?.name || 'Untitled Project',
  description: project?.description || '',
  status: project?.status || 'pending',
  ownerName: project?.ownerName || project?.studentName || project?.owner?.name || '',
  supervisorName: project?.supervisorName || project?.mentorName || project?.supervisor?.name || '',
  createdBy: project?.createdBy || project?.owner || null,
  supervisor: project?.supervisor || null,
  files: project?.files || project?.attachments || [],
});

const normalizeComment = (comment) => ({
  id: comment?._id || comment?.id,
  text: comment?.text || comment?.content || comment?.message || '',
  authorName:
    comment?.authorName ||
    comment?.user?.name ||
    comment?.author?.name ||
    comment?.createdBy?.name ||
    'User',
  createdAt: comment?.createdAt
    ? new Date(comment.createdAt).toLocaleString()
    : '',
});

const getPayload = (responseData) => responseData?.data ?? responseData;

export const getProjects = async () => {
  const response = await api.get('/projects');
  const payload = getPayload(response.data);
  const projects = Array.isArray(payload) ? payload : payload?.projects || [];

  return projects.map(normalizeProject);
};

export const getProjectById = async (id) => {
  const response = await api.get(`/projects/${id}`);
  const payload = getPayload(response.data);

  return normalizeProject(payload);
};

export const createProject = async ({ file, ...projectData }) => {
  const formData = new FormData();

  Object.entries(projectData).forEach(([key, value]) => {
    formData.append(key, value);
  });

  if (file) {
    formData.append('file', file);
  }

  const response = await api.post('/projects', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return normalizeProject(getPayload(response.data));
};

export const getCommentsByProjectId = async (projectId) => {
  const response = await api.get(`/projects/${projectId}/comments`);
  const payload = getPayload(response.data);
  const comments = Array.isArray(payload) ? payload : payload?.comments || [];

  return comments.map(normalizeComment);
};

export const postProjectComment = async (projectId, commentData) => {
  const response = await api.post(`/projects/${projectId}/comments`, commentData);

  return normalizeComment(getPayload(response.data));
};

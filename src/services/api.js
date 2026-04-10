import axios from 'axios';

export const apiBaseUrl = '/api';

const storageKeys = {
  users: 'student-project-platform-users',
  projects: 'student-project-platform-projects',
  comments: 'student-project-platform-comments',
};

const wait = (ms = 250) => new Promise((resolve) => {
  window.setTimeout(resolve, ms);
});

const readStorage = (key, fallback) => {
  const rawValue = localStorage.getItem(key);

  if (!rawValue) {
    return fallback;
  }

  try {
    return JSON.parse(rawValue);
  } catch {
    return fallback;
  }
};

const writeStorage = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const createId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

const seedUsers = () => {
  const existingUsers = readStorage(storageKeys.users, null);

  if (existingUsers?.length) {
    return existingUsers;
  }

  const demoUsers = [
    {
      id: 'admin-1',
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'admin123',
      role: 'admin',
    },
    {
      id: 'supervisor-1',
      name: 'Supervisor User',
      email: 'supervisor@example.com',
      password: 'super123',
      role: 'supervisor',
    },
    {
      id: 'student-1',
      name: 'Student User',
      email: 'student@example.com',
      password: 'student123',
      role: 'student',
    },
  ];

  writeStorage(storageKeys.users, demoUsers);
  return demoUsers;
};

const seedProjects = () => {
  const existingProjects = readStorage(storageKeys.projects, null);

  if (existingProjects?.length) {
    return existingProjects;
  }

  const projects = [
    {
      id: 'project-1',
      title: 'Smart Attendance Tracker',
      description: 'A simple web app for student attendance tracking and reporting.',
      status: 'in-progress',
      ownerName: 'Student User',
      supervisorName: 'Supervisor User',
      createdBy: {
        id: 'student-1',
        name: 'Student User',
        email: 'student@example.com',
        role: 'student',
      },
      supervisor: {
        id: 'supervisor-1',
        name: 'Supervisor User',
        email: 'supervisor@example.com',
        role: 'supervisor',
      },
      files: [],
    },
  ];

  writeStorage(storageKeys.projects, projects);
  return projects;
};

const seedComments = () => {
  const existingComments = readStorage(storageKeys.comments, null);

  if (existingComments) {
    return existingComments;
  }

  const comments = {
    'project-1': [
      {
        id: 'comment-1',
        text: 'Please add the attendance analytics section next.',
        authorName: 'Supervisor User',
        createdAt: new Date().toISOString(),
      },
    ],
  };

  writeStorage(storageKeys.comments, comments);
  return comments;
};

const ensureMockData = () => {
  seedUsers();
  seedProjects();
  seedComments();
};

const getUsers = () => readStorage(storageKeys.users, seedUsers());
const getProjects = () => readStorage(storageKeys.projects, seedProjects());
const getComments = () => readStorage(storageKeys.comments, seedComments());

const saveUsers = (users) => writeStorage(storageKeys.users, users);
const saveProjects = (projects) => writeStorage(storageKeys.projects, projects);
const saveComments = (comments) => writeStorage(storageKeys.comments, comments);

const sanitizeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
});

const parseFormData = (formData) => {
  const parsed = {};

  formData.forEach((value, key) => {
    parsed[key] = value;
  });

  return parsed;
};

const getCurrentUserFromToken = (headers) => {
  const authHeader = headers?.Authorization || headers?.authorization;

  if (!authHeader) {
    return null;
  }

  const token = authHeader.replace('Bearer ', '');

  if (!token.startsWith('mock-token-')) {
    return null;
  }

  const userId = token.replace('mock-token-', '');
  const users = getUsers();

  return users.find((user) => user.id === userId) || null;
};

const createSuccessResponse = (config, data, status = 200) => ({
  data,
  status,
  statusText: 'OK',
  headers: {},
  config,
});

const createError = (config, status, message) => {
  const error = new Error(message);
  error.response = {
    data: { message },
    status,
    statusText: 'Error',
    headers: {},
    config,
  };
  error.config = config;
  return error;
};

const mockAdapter = async (config) => {
  ensureMockData();
  await wait();

  const method = (config.method || 'get').toLowerCase();
  const url = config.url || '';
  const data =
    typeof config.data === 'string' && config.data
      ? JSON.parse(config.data)
      : config.data;

  if (method === 'post' && url === '/auth/register') {
    const users = getUsers();
    const existingUser = users.find((user) => user.email === data.email);

    if (existingUser) {
      throw createError(config, 400, 'User already exists.');
    }

    const newUser = {
      id: createId(),
      name: data.name,
      email: data.email,
      password: data.password,
      role: data.role || 'student',
    };

    const updatedUsers = [...users, newUser];
    saveUsers(updatedUsers);

    return createSuccessResponse(config, {
      token: `mock-token-${newUser.id}`,
      user: sanitizeUser(newUser),
    });
  }

  if (method === 'post' && url === '/auth/login') {
    const users = getUsers();
    const user = users.find(
      (item) => item.email === data.email && item.password === data.password
    );

    if (!user) {
      throw createError(config, 401, 'Invalid email or password.');
    }

    return createSuccessResponse(config, {
      token: `mock-token-${user.id}`,
      user: sanitizeUser(user),
    });
  }

  if (method === 'get' && url === '/users') {
    const currentUser = getCurrentUserFromToken(config.headers);

    if (!currentUser) {
      throw createError(config, 401, 'Unauthorized.');
    }

    return createSuccessResponse(config, getUsers().map(sanitizeUser));
  }

  if (method === 'get' && url === '/projects') {
    return createSuccessResponse(config, getProjects());
  }

  if (method === 'post' && url === '/projects') {
    const currentUser = getCurrentUserFromToken(config.headers);

    if (!currentUser) {
      throw createError(config, 401, 'Unauthorized.');
    }

    const payload = data instanceof FormData ? parseFormData(data) : data;
    const projects = getProjects();
    const supervisors = getUsers().filter((user) => user.role === 'supervisor');
    const assignedSupervisor = supervisors[0] || null;
    const file = payload.file;

    const newProject = {
      id: createId(),
      title: payload.title,
      description: payload.description,
      status: payload.status || 'pending',
      ownerName: currentUser.name,
      supervisorName: assignedSupervisor?.name || '',
      createdBy: sanitizeUser(currentUser),
      supervisor: assignedSupervisor ? sanitizeUser(assignedSupervisor) : null,
      files: file
        ? [
            {
              id: createId(),
              name: file.name || 'Uploaded File',
            },
          ]
        : [],
    };

    saveProjects([...projects, newProject]);
    return createSuccessResponse(config, newProject, 201);
  }

  if (method === 'get' && /^\/projects\/[^/]+$/.test(url)) {
    const projectId = url.split('/')[2];
    const projects = getProjects();
    const project = projects.find((item) => item.id === projectId);

    if (!project) {
      throw createError(config, 404, 'Project not found.');
    }

    return createSuccessResponse(config, project);
  }

  if (method === 'get' && /^\/projects\/[^/]+\/comments$/.test(url)) {
    const projectId = url.split('/')[2];
    const comments = getComments();

    return createSuccessResponse(config, comments[projectId] || []);
  }

  if (method === 'post' && /^\/projects\/[^/]+\/comments$/.test(url)) {
    const currentUser = getCurrentUserFromToken(config.headers);

    if (!currentUser) {
      throw createError(config, 401, 'Unauthorized.');
    }

    const projectId = url.split('/')[2];
    const comments = getComments();
    const nextComment = {
      id: createId(),
      text: data.text,
      authorName: currentUser.name,
      createdAt: new Date().toISOString(),
    };

    comments[projectId] = [...(comments[projectId] || []), nextComment];
    saveComments(comments);

    return createSuccessResponse(config, nextComment, 201);
  }

  throw createError(config, 404, `No mock handler for ${method.toUpperCase()} ${url}`);
};

const api = axios.create({
  baseURL: apiBaseUrl,
  adapter: mockAdapter,
});

export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
    return;
  }

  delete api.defaults.headers.common.Authorization;
};

export default api;

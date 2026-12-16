import { RESOURCE_PATH } from './config.js';
import {
  createCourse,
  deleteCourse,
  getCourse,
  getInfo,
  listCourses,
  replaceCourse,
  updateCourse,
} from './handlers.js';
import { HttpError } from './utils.js';

const BASE_URL = 'http://localhost';

const ROUTES = [
  { path: '/', methods: { GET: getInfo } },
  { path: RESOURCE_PATH, methods: { GET: listCourses, POST: createCourse } },
  {
    path: `${RESOURCE_PATH}/:id`,
    methods: {
      GET: getCourse,
      PUT: replaceCourse,
      PATCH: updateCourse,
      DELETE: deleteCourse,
    },
  },
];

// Compares the paths part by part. Returns the :params, or null if they do not match.
function matchPath(routePath, pathname) {
  const routeParts = routePath.split('/');
  const pathParts = pathname.split('/');
  if (routeParts.length !== pathParts.length) return null;

  const params = {};
  for (const [i, routePart] of routeParts.entries()) {
    if (routePart.startsWith(':') && pathParts[i] !== '') {
      params[routePart.slice(1)] = pathParts[i];
    } else if (routePart !== pathParts[i]) {
      return null;
    }
  }
  return params;
}

export async function handleRequest(req, res) {
  if (!URL.canParse(req.url, BASE_URL)) throw new HttpError(404, 'Route not found');
  const { pathname, searchParams } = new URL(req.url, BASE_URL);

  for (const { path, methods } of ROUTES) {
    const params = matchPath(path, pathname);
    if (params === null) continue;

    const handler = methods[req.method];
    if (!handler) {
      throw new HttpError(405, `Method ${req.method} is not allowed for this path`, {
        headers: { Allow: Object.keys(methods).join(', ') },
      });
    }
    await handler({ req, res, params, query: searchParams });
    return;
  }
  throw new HttpError(404, 'Route not found');
}

import { randomUUID } from 'node:crypto';
import { RESOURCE, RESOURCE_PATH, STUDENT } from './config.js';
import { readAll, updateAll } from './storage.js';
import { HttpError, parseBody, sendJson } from './utils.js';
import { pickCourseFields, validateCourse } from './validate.js';

const ENDPOINTS = [
  'GET /',
  `GET ${RESOURCE_PATH}`,
  `GET ${RESOURCE_PATH}/:id`,
  `POST ${RESOURCE_PATH}`,
  `PUT ${RESOURCE_PATH}/:id`,
  `PATCH ${RESOURCE_PATH}/:id`,
  `DELETE ${RESOURCE_PATH}/:id`,
];

function findIndexOrThrow(courses, id) {
  const index = courses.findIndex((course) => course.id === id);
  if (index === -1) throw new HttpError(404, `Course with id ${id} not found`);
  return index;
}

async function readCourseFields(req, options) {
  const body = await parseBody(req);
  const errors = validateCourse(body, options);
  if (errors.length > 0) {
    throw new HttpError(400, 'Validation failed', { details: errors });
  }
  return pickCourseFields(body);
}

export async function getInfo({ res }) {
  sendJson(res, 200, {
    data: { ...STUDENT, resource: RESOURCE, endpoints: ENDPOINTS },
  });
}

export async function listCourses({ res, query }) {
  const courses = await readAll();
  const level = query.get('level');
  const matching =
    level === null
      ? courses
      : courses.filter((course) => course.level.toLowerCase() === level.toLowerCase());
  sendJson(res, 200, { count: matching.length, data: matching });
}

export async function getCourse({ res, params }) {
  const courses = await readAll();
  const index = findIndexOrThrow(courses, params.id);
  sendJson(res, 200, { data: courses[index] });
}

export async function createCourse({ req, res }) {
  const fields = await readCourseFields(req);
  const now = new Date().toISOString();
  const course = { id: randomUUID(), ...fields, createdAt: now, updatedAt: now };
  await updateAll((courses) => courses.push(course));
  sendJson(res, 201, { data: course }, { Location: `${RESOURCE_PATH}/${course.id}` });
}

export async function replaceCourse({ req, res, params }) {
  // The record is checked before the body: 404 has priority over 400.
  findIndexOrThrow(await readAll(), params.id);
  const fields = await readCourseFields(req);

  const course = await updateAll((courses) => {
    const index = findIndexOrThrow(courses, params.id);
    const { id, createdAt } = courses[index];
    courses[index] = { id, ...fields, createdAt, updatedAt: new Date().toISOString() };
    return courses[index];
  });
  sendJson(res, 200, { data: course });
}

export async function updateCourse({ req, res, params }) {
  findIndexOrThrow(await readAll(), params.id);
  const fields = await readCourseFields(req, { partial: true });

  const course = await updateAll((courses) => {
    const index = findIndexOrThrow(courses, params.id);
    courses[index] = { ...courses[index], ...fields, updatedAt: new Date().toISOString() };
    return courses[index];
  });
  sendJson(res, 200, { data: course });
}

export async function deleteCourse({ res, params }) {
  await updateAll((courses) => {
    courses.splice(findIndexOrThrow(courses, params.id), 1);
  });
  res.writeHead(204);
  res.end();
}

# Assignment 1: Courses API

A JSON API in pure Node.js, without frameworks. Records are stored in `data/courses.json`.

- **Full name:** Kuatbay Merey
- **Group:** SE-2537
- **Last digit of student ID:** 6
- **Variant:** 6 (Courses, `/api/courses`, filter by `level`)

## Install and run

Requires Node.js 22 or newer.

```bash
npm install
npm start      # normal start
npm run dev    # restarts when a file changes
```

The server listens on `PORT`, or on 3000 if it is not set.

## Course fields

| Field | Type | Required |
| --- | --- | --- |
| `title` | non-empty string | yes |
| `instructor` | non-empty string | yes |
| `level` | `beginner` / `intermediate` / `advanced` | yes |
| `credits` | integer, 1 to 10 | no |

The server sets `id`, `createdAt` and `updatedAt`. Values sent for them, and unknown fields, are ignored.

## Endpoints

The `curl` examples are for a Bash terminal (on Windows, use Git Bash). The id belongs to a sample record.

| Method | Path | Action | Example |
| --- | --- | --- | --- |
| GET | `/` | API info | `curl http://localhost:3000/` |
| GET | `/api/courses` | List courses, optional filter `?level=` | `curl "http://localhost:3000/api/courses?level=beginner"` |
| GET | `/api/courses/:id` | Get one course | `curl http://localhost:3000/api/courses/284483ae-6429-432e-a2c6-4323e28550fe` |
| POST | `/api/courses` | Create a course | `curl -X POST http://localhost:3000/api/courses -H "Content-Type: application/json" -d '{"title":"Computer Networks","instructor":"Aliya Nurlanova","level":"beginner","credits":5}'` |
| PUT | `/api/courses/:id` | Replace a course | `curl -X PUT http://localhost:3000/api/courses/284483ae-6429-432e-a2c6-4323e28550fe -H "Content-Type: application/json" -d '{"title":"Advanced Databases","instructor":"Daniyar Akhmetov","level":"advanced"}'` |
| PATCH | `/api/courses/:id` | Update only the fields sent | `curl -X PATCH http://localhost:3000/api/courses/284483ae-6429-432e-a2c6-4323e28550fe -H "Content-Type: application/json" -d '{"credits":6}'` |
| DELETE | `/api/courses/:id` | Delete a course | `curl -X DELETE http://localhost:3000/api/courses/284483ae-6429-432e-a2c6-4323e28550fe` |

## Errors

```json
{ "error": { "status": 400, "message": "Validation failed", "details": ["title is required"] } }
```

`400` invalid body, `404` unknown path or record, `405` unsupported method (with an `Allow` header), `500` unexpected error.

## Postman

Import `postman/assignment1.postman_collection.json` and run the requests in order: "Create course" saves the new id for the requests after it.

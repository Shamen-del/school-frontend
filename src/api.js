const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api/v1";

// The backend's GlobalExceptionHandler returns plain-text error bodies
// (ex.getMessage()), not JSON, on IllegalStateException -> 400.
// This wrapper normalizes that into a thrown Error with a readable message,
// and handles the 201-with-no-body responses the write endpoints return.
async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `Request failed (${res.status})`);
  }

  const contentLength = res.headers.get("content-length");
  if (res.status === 204 || contentLength === "0") return null;

  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

const qs = (params) =>
  "?" +
  Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join("&");

export const api = {
  // Students
  getStudents: () => request("/students"),
  getStudent: (id) => request(`/students/${id}`),
  createStudent: (body) => request("/students", { method: "POST", body: JSON.stringify(body) }),
  deleteStudent: (id) => request(`/students/${id}`, { method: "DELETE" }),

  // Teachers
  getTeachers: () => request("/teachers"),
  createTeacher: (body) => request("/teachers", { method: "POST", body: JSON.stringify(body) }),
  deleteTeacher: (id) => request(`/teachers/${id}`, { method: "DELETE" }),

  // Courses
  getCourses: () => request("/courses"),
  createCourse: (body) => request("/courses", { method: "POST", body: JSON.stringify(body) }),
  deleteCourse: (id) => request(`/courses/${id}`, { method: "DELETE" }),
  setCourseTeacher: (courseId, teacherId) =>
    request(`/courses/${courseId}/teacher${qs({ teacherId })}`, { method: "PATCH" }),

  // Semesters
  getSemesters: () => request("/semesters"),
  createSemester: (body) => request("/semesters", { method: "POST", body: JSON.stringify(body) }),

  // Enrollments
  createEnrollment: (body) => request("/enrollments", { method: "POST", body: JSON.stringify(body) }),
  getEnrollmentsByStudent: (studentId) => request(`/enrollments/student/${studentId}`),
  setGrade: (enrollmentId, grade) =>
    request(`/enrollments/${enrollmentId}/grade${qs({ grade })}`, { method: "PATCH" }),
  deleteEnrollment: (id) => request(`/enrollments/${id}`, { method: "DELETE" }),
};

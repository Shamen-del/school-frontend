import { useEffect, useState } from "react";
import { api } from "../api";
import { useToast } from "../Toast";

export default function EnrollmentsPanel() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [semesterError, setSemesterError] = useState(null);
  const [studentId, setStudentId] = useState("");
  const [enrollments, setEnrollments] = useState([]);
  const [loadingRoster, setLoadingRoster] = useState(true);
  const [loadingEnrollments, setLoadingEnrollments] = useState(false);
  const [form, setForm] = useState({ courseId: "", semesterId: "" });
  const [saving, setSaving] = useState(false);
  const [gradeDrafts, setGradeDrafts] = useState({});
  const toast = useToast();

  const loadRoster = async () => {
    setLoadingRoster(true);
    try {
      const [s, c] = await Promise.all([api.getStudents(), api.getCourses()]);
      setStudents(s);
      setCourses(c);
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setLoadingRoster(false);
    }
    try {
      setSemesters(await api.getSemesters());
    } catch (e) {
      setSemesterError(e.message);
    }
  };

  useEffect(() => { loadRoster(); }, []);

  const loadEnrollments = async (id) => {
    if (!id) { setEnrollments([]); return; }
    setLoadingEnrollments(true);
    try {
      setEnrollments(await api.getEnrollmentsByStudent(id));
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setLoadingEnrollments(false);
    }
  };

  useEffect(() => { loadEnrollments(studentId); }, [studentId]);

  const handleEnroll = async (e) => {
    e.preventDefault();
    if (!studentId) { toast("Pick a student first.", "error"); return; }
    setSaving(true);
    try {
      await api.createEnrollment({
        studentId: Number(studentId),
        courseId: Number(form.courseId),
        semesterId: Number(form.semesterId),
      });
      toast("Enrollment recorded.");
      setForm({ courseId: "", semesterId: "" });
      loadEnrollments(studentId);
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleSetGrade = async (enrollmentId) => {
    const grade = (gradeDrafts[enrollmentId] || "").trim();
    if (!grade) return;
    try {
      await api.setGrade(enrollmentId, grade);
      toast(`Grade recorded: ${grade}`);
      loadEnrollments(studentId);
    } catch (e) {
      toast(e.message, "error");
    }
  };

  const handleDelete = async (enrollmentId, label) => {
    if (!confirm(`Remove enrollment in "${label}"?`)) return;
    try {
      await api.deleteEnrollment(enrollmentId);
      toast("Enrollment removed.");
      loadEnrollments(studentId);
    } catch (e) {
      toast(e.message, "error");
    }
  };

  const selectedStudent = students.find((s) => String(s.id) === String(studentId));

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">Registrar / Transcript</div>
          <h2>Enrollments</h2>
        </div>
        <div className="count">{students.length} students on file</div>
      </div>

      <div className="card">
        <h3>Pull a transcript</h3>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="e-student">Student</label>
            <select id="e-student" value={studentId} disabled={loadingRoster}
              onChange={(e) => setStudentId(e.target.value)}>
              <option value="">{loadingRoster ? "Loading…" : "Select a student"}</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>{s.firstName} {s.lastName} — card #{s.cardNumber}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {semesterError && (
        <div className="card">
          <h3>Can't reach /api/v1/semesters</h3>
          <p className="hint">{semesterError} — add the SemesterController from backend-additions to enroll students.</p>
        </div>
      )}

      {studentId && (
        <div className="card">
          <h3>Enroll {selectedStudent ? `${selectedStudent.firstName} ${selectedStudent.lastName}` : "student"} in a course</h3>
          <form className="form-grid" onSubmit={handleEnroll}>
            <div className="field">
              <label htmlFor="e-course">Course</label>
              <select id="e-course" required value={form.courseId}
                onChange={(e) => setForm({ ...form, courseId: e.target.value })}>
                <option value="">Select a course</option>
                {courses.map((c) => <option key={c.id} value={c.id}>{c.courseName}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="e-semester">Semester</label>
              <select id="e-semester" required value={form.semesterId} disabled={!!semesterError}
                onChange={(e) => setForm({ ...form, semesterId: e.target.value })}>
                <option value="">Select a semester</option>
                {semesters.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <button className="btn" disabled={saving || !!semesterError}>
              {saving ? "Enrolling…" : "Enroll"}
            </button>
          </form>
        </div>
      )}

      {studentId && (
        <table className="ledger">
          <thead>
            <tr>
              <th>Course</th>
              <th>Semester</th>
              <th>Enrolled</th>
              <th>Grade</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loadingEnrollments && <tr className="empty-row"><td colSpan={5}>Loading transcript…</td></tr>}
            {!loadingEnrollments && enrollments.length === 0 && (
              <tr className="empty-row"><td colSpan={5}>No enrollments for this student yet.</td></tr>
            )}
            {enrollments.map((en) => (
              <tr key={en.id}>
                <td className="name">{en.courseName}</td>
                <td>{en.semesterName}</td>
                <td className="num">{new Date(en.enrollmentTime).toLocaleDateString()}</td>
                <td>
                  {en.grade ? (
                    <span className="stamp grade">{en.grade}</span>
                  ) : (
                    <div className="inline-form">
                      <input style={{ width: 64 }} placeholder="A, B+…"
                        value={gradeDrafts[en.id] ?? ""}
                        onChange={(e) => setGradeDrafts({ ...gradeDrafts, [en.id]: e.target.value })} />
                      <button className="btn-ghost btn-sm" onClick={() => handleSetGrade(en.id)}>Set</button>
                    </div>
                  )}
                </td>
                <td>
                  <div className="row-actions">
                    <button className="btn-danger" onClick={() => handleDelete(en.id, en.courseName)}>Remove</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}

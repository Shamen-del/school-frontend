import { useEffect, useState } from "react";
import { api } from "../api";
import { useToast } from "../Toast";

const emptyForm = { courseName: "", credits: "", coursePrerequisiteId: "", teacherId: "" };

export default function CoursesPanel() {
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [assignPick, setAssignPick] = useState({});
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const [c, t] = await Promise.all([api.getCourses(), api.getTeachers()]);
      setCourses(c);
      setTeachers(t);
      // Seed the picker with each course's current teacher so the dropdown
      // reflects reality instead of always starting blank after a reload.
      setAssignPick(
        Object.fromEntries(c.map((course) => [course.id, course.teacherId ? String(course.teacherId) : ""]))
      );
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.createCourse({
        courseName: form.courseName,
        credits: Number(form.credits),
        coursePrerequisiteId: form.coursePrerequisiteId ? Number(form.coursePrerequisiteId) : null,
        teacherId: form.teacherId ? Number(form.teacherId) : null,
      });
      toast(`"${form.courseName}" added to the catalog.`);
      setForm(emptyForm);
      load();
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (c) => {
    if (!confirm(`Remove "${c.courseName}" from the catalog?`)) return;
    setDeletingId(c.id);
    try {
      await api.deleteCourse(c.id);
      toast(`"${c.courseName}" removed.`);
      load();
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setDeletingId(null);
    }
  };

  const handleAssign = async (c) => {
    const teacherId = assignPick[c.id];
    if (!teacherId) return;
    const teacher = teachers.find((t) => String(t.id) === String(teacherId));
    try {
      await api.setCourseTeacher(c.id, Number(teacherId));
      toast(`${teacher ? `${teacher.firstName} ${teacher.lastName}` : "Teacher"} assigned to "${c.courseName}".`);
      load();
    } catch (e) {
      toast(e.message, "error");
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">Registrar / Catalog</div>
          <h2>Courses</h2>
        </div>
        <div className="count">{courses.length} offered</div>
      </div>

      <div className="card">
        <h3>Add a course</h3>
        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="c-name">Course name</label>
            <input id="c-name" required value={form.courseName}
              onChange={(e) => setForm({ ...form, courseName: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="c-credits">Credits</label>
            <input id="c-credits" type="number" required min="1" value={form.credits}
              onChange={(e) => setForm({ ...form, credits: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="c-prereq">Prerequisite (optional)</label>
            <select id="c-prereq" value={form.coursePrerequisiteId}
              onChange={(e) => setForm({ ...form, coursePrerequisiteId: e.target.value })}>
              <option value="">None</option>
              {courses.map((c) => <option key={c.id} value={c.id}>{c.courseName}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="c-teacher">Teacher (optional)</label>
            <select id="c-teacher" value={form.teacherId}
              onChange={(e) => setForm({ ...form, teacherId: e.target.value })}>
              <option value="">Unassigned</option>
              {teachers.map((t) => <option key={t.id} value={t.id}>{t.firstName} {t.lastName}</option>)}
            </select>
          </div>
          <button className="btn" disabled={saving}>{saving ? "Saving…" : "Add course"}</button>
        </form>
      </div>

      <table className="ledger">
        <thead>
          <tr>
            <th>Course</th>
            <th>Credits</th>
            <th>Prerequisite</th>
            <th>Teacher</th>
            <th>Students</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {loading && <tr className="empty-row"><td colSpan={6}>Loading catalog…</td></tr>}
          {!loading && courses.length === 0 && (
            <tr className="empty-row"><td colSpan={6}>No courses in the catalog yet.</td></tr>
          )}
          {courses.map((c) => {
            const prereq = courses.find((p) => p.id === c.prerequisiteId);
            const currentTeacherId = assignPick[c.id] ?? "";
            const isDirty = currentTeacherId !== (c.teacherId ? String(c.teacherId) : "");
            return (
              <tr key={c.id}>
                <td className="name">{c.courseName}</td>
                <td className="num">{c.credits}</td>
                <td>{prereq ? prereq.courseName : <span className="hint">—</span>}</td>
                <td>
                  <div className="inline-form">
                    <select value={currentTeacherId} onChange={(e) =>
                      setAssignPick({ ...assignPick, [c.id]: e.target.value })}>
                      <option value="">Unassigned</option>
                      {teachers.map((t) => (
                        <option key={t.id} value={t.id}>{t.firstName} {t.lastName}</option>
                      ))}
                    </select>
                    {isDirty && (
                      <button className="btn-ghost btn-sm" onClick={() => handleAssign(c)}>Assign</button>
                    )}
                  </div>
                </td>
                <td>
                  <div className="tags">
                    {c.enrolledStudents.length === 0
                      ? <span className="hint">none yet</span>
                      : c.enrolledStudents.map((s) => <span className="chip" key={s}>{s}</span>)}
                  </div>
                </td>
                <td>
                  <div className="row-actions">
                    <button className="btn-danger" disabled={deletingId === c.id}
                      onClick={() => handleDelete(c)}>
                      {deletingId === c.id ? "Removing…" : "Remove"}
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}

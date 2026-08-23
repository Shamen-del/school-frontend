import { useEffect, useState } from "react";
import { api } from "../api";
import { useToast } from "../Toast";

const emptyForm = { firstName: "", lastName: "", email: "", age: "" };

export default function StudentsPanel() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    try {
      setStudents(await api.getStudents());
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
      await api.createStudent({ ...form, age: Number(form.age) });
      toast(`Enrolled ${form.firstName} ${form.lastName} — student ID card issued.`);
      setForm(emptyForm);
      load();
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (s) => {
    if (!confirm(`Remove ${s.firstName} ${s.lastName} from the roll? This also removes their ID card and enrollment history.`)) return;
    setDeletingId(s.id);
    try {
      await api.deleteStudent(s.id);
      toast(`${s.firstName} ${s.lastName} removed.`);
      load();
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">Registrar / Roll</div>
          <h2>Students</h2>
        </div>
        <div className="count">{students.length} on record</div>
      </div>

      <div className="card">
        <h3>Register a student</h3>
        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="s-first">First name</label>
            <input id="s-first" required value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="s-last">Last name</label>
            <input id="s-last" required value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="s-email">Email</label>
            <input id="s-email" type="email" required value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="s-age">Age</label>
            <input id="s-age" type="number" required min="1" value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })} />
          </div>
          <button className="btn" disabled={saving}>{saving ? "Saving…" : "Register student"}</button>
        </form>
        <p className="hint">Ages must fall between 18 and 23; first and last name can't match.</p>
      </div>

      <table className="ledger">
        <thead>
          <tr>
            <th>ID card</th>
            <th>Name</th>
            <th>Email</th>
            <th>Age</th>
            <th>Enrolled courses</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {loading && <tr className="empty-row"><td colSpan={6}>Loading roll…</td></tr>}
          {!loading && students.length === 0 && (
            <tr className="empty-row"><td colSpan={6}>No students registered yet.</td></tr>
          )}
          {students.map((s) => (
            <tr key={s.id}>
              <td className="num">{s.cardNumber}</td>
              <td className="name">{s.firstName} {s.lastName}</td>
              <td>{s.email}</td>
              <td className="num">{s.age}</td>
              <td>
                <div className="tags">
                  {s.enrolledCourses.length === 0
                    ? <span className="hint">none yet</span>
                    : s.enrolledCourses.map((c) => <span className="chip" key={c}>{c}</span>)}
                </div>
              </td>
              <td>
                <div className="row-actions">
                  <button className="btn-danger" disabled={deletingId === s.id}
                    onClick={() => handleDelete(s)}>
                    {deletingId === s.id ? "Removing…" : "Remove"}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

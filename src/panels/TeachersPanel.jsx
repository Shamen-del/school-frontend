import { useEffect, useState } from "react";
import { api } from "../api";
import { useToast } from "../Toast";

const emptyForm = { firstName: "", lastName: "", email: "", age: "" };

export default function TeachersPanel() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    try {
      setTeachers(await api.getTeachers());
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
      await api.createTeacher({ ...form, age: Number(form.age) });
      toast(`${form.firstName} ${form.lastName} added to faculty.`);
      setForm(emptyForm);
      load();
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (t) => {
    if (!confirm(`Remove ${t.firstName} ${t.lastName} from faculty? This unassigns them from any courses.`)) return;
    setDeletingId(t.id);
    try {
      await api.deleteTeacher(t.id);
      toast(`${t.firstName} ${t.lastName} removed.`);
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
          <div className="eyebrow">Registrar / Faculty</div>
          <h2>Teachers</h2>
        </div>
        <div className="count">{teachers.length} on staff</div>
      </div>

      <div className="card">
        <h3>Add a teacher</h3>
        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="t-first">First name</label>
            <input id="t-first" required value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="t-last">Last name</label>
            <input id="t-last" required value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="t-email">Email</label>
            <input id="t-email" type="email" required value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="t-age">Age</label>
            <input id="t-age" type="number" required min="1" value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })} />
          </div>
          <button className="btn" disabled={saving}>{saving ? "Saving…" : "Add teacher"}</button>
        </form>
        <p className="hint">Ages must fall between 18 and 65; first and last name can't match. New teachers start active.</p>
      </div>

      <table className="ledger">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Age</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {loading && <tr className="empty-row"><td colSpan={5}>Loading faculty…</td></tr>}
          {!loading && teachers.length === 0 && (
            <tr className="empty-row"><td colSpan={5}>No teachers on staff yet.</td></tr>
          )}
          {teachers.map((t) => (
            <tr key={t.id}>
              <td className="name">{t.firstName} {t.lastName}</td>
              <td>{t.email}</td>
              <td className="num">{t.age}</td>
              <td>
                <span className={`stamp ${t.active ? "active" : "inactive"}`}>
                  {t.active ? "Active" : "Inactive"}
                </span>
              </td>
              <td>
                <div className="row-actions">
                  <button className="btn-danger" disabled={deletingId === t.id}
                    onClick={() => handleDelete(t)}>
                    {deletingId === t.id ? "Removing…" : "Remove"}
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

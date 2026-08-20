import { useEffect, useState } from "react";
import { api } from "../api";
import { useToast } from "../Toast";

const emptyForm = { startDate: "", endDate: "" };

export default function SemestersPanel() {
  const [semesters, setSemesters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      setSemesters(await api.getSemesters());
    } catch (e) {
      setLoadError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.createSemester({
        startDate: `${form.startDate}:00`,
        endDate: `${form.endDate}:00`,
      });
      toast("Semester added.");
      setForm(emptyForm);
      load();
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">Registrar / Calendar</div>
          <h2>Semesters</h2>
        </div>
        <div className="count">{semesters.length} on the books</div>
      </div>

      {loadError && (
        <div className="card">
          <h3>Can't reach /api/v1/semesters</h3>
          <p className="hint">{loadError}</p>
          <p className="hint">This endpoint needs the SemesterController from the backend-additions file. Enrollments also depend on it for picking a semester.</p>
        </div>
      )}

      <div className="card">
        <h3>Add a semester</h3>
        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="sem-start">Start date</label>
            <input id="sem-start" type="datetime-local" required value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="sem-end">End date</label>
            <input id="sem-end" type="datetime-local" required value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
          </div>
          <button className="btn" disabled={saving}>{saving ? "Saving…" : "Add semester"}</button>
        </form>
        <p className="hint">Season and year are derived from the start date; duplicate seasons in the same year are rejected.</p>
      </div>

      <table className="ledger">
        <thead>
          <tr>
            <th>Semester</th>
            <th>Starts</th>
            <th>Ends</th>
          </tr>
        </thead>
        <tbody>
          {loading && <tr className="empty-row"><td colSpan={3}>Loading calendar…</td></tr>}
          {!loading && !loadError && semesters.length === 0 && (
            <tr className="empty-row"><td colSpan={3}>No semesters set up yet.</td></tr>
          )}
          {semesters.map((s) => (
            <tr key={s.id}>
              <td className="name">{s.name}</td>
              <td className="num">{new Date(s.startDate).toLocaleDateString()}</td>
              <td className="num">{new Date(s.endDate).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

import { useState } from "react";
import { ToastProvider } from "./Toast";
import StudentsPanel from "./panels/StudentsPanel";
import TeachersPanel from "./panels/TeachersPanel";
import CoursesPanel from "./panels/CoursesPanel";
import EnrollmentsPanel from "./panels/EnrollmentsPanel";
import SemestersPanel from "./panels/SemestersPanel";

const TABS = [
  { key: "students", label: "Students", idx: "01", Component: StudentsPanel },
  { key: "teachers", label: "Teachers", idx: "02", Component: TeachersPanel },
  { key: "courses", label: "Courses", idx: "03", Component: CoursesPanel },
  { key: "enrollments", label: "Enrollments", idx: "04", Component: EnrollmentsPanel },
  { key: "semesters", label: "Semesters", idx: "05", Component: SemestersPanel },
];

export default function App() {
  const [active, setActive] = useState("students");
  const ActiveComponent = TABS.find((t) => t.key === active)?.Component ?? StudentsPanel;

  return (
    <ToastProvider>
      <div className="shell">
        <aside className="sidebar">
          <div className="sidebar-mark">
            <div className="seal">R</div>
            <h1>Registrar</h1>
            <p>Student records office</p>
          </div>
          <nav>
            {TABS.map((t) => (
              <button
                key={t.key}
                className={`nav-tab ${active === t.key ? "active" : ""}`}
                onClick={() => setActive(t.key)}
              >
                <span className="idx">{t.idx}</span>
                {t.label}
              </button>
            ))}
          </nav>
          <div className="sidebar-foot">
            v1 — connects to<br />localhost:8080/api/v1
          </div>
        </aside>
        <main className="main">
          <ActiveComponent />
        </main>
      </div>
    </ToastProvider>
  );
}

import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import TasksPage from "./pages/TasksPage.jsx";
import CoursePage from "./pages/CoursePage.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <div className="container">
        <header className="topbar">
          <Link to="/">Study Tracker</Link>
          <nav className="nav-links">
            <Link to="/">All Tasks</Link>
          </nav>
        </header>

        <main>
          <Routes>
            <Route path="/" element={<TasksPage />} />
            <Route path="/courses/:id" element={<CoursePage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

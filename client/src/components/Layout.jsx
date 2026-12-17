import { useEffect } from "react";
import { Outlet, useLocation } from "react-router";
import { useLocalStorage } from "../hooks/useLocalStorage.js";
import NavBar from "./NavBar.jsx";

const TITLES = {
  "": "Home",
  login: "Login",
  register: "Register",
  dashboard: "Dashboard",
  courses: "Courses",
  calendar: "Calendar",
  gpa: "GPA",
  "study-log": "Study log",
};

function preferredTheme() {
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export default function Layout() {
  const [theme, setTheme] = useLocalStorage("studyhub.theme", preferredTheme);
  const { pathname } = useLocation();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const key = pathname.split("/")[1] ?? "";
    document.title = `${TITLES[key] ?? "Page not found"} | StudyHub`;
  }, [pathname]);

  return (
    <div className="layout">
      <NavBar
        theme={theme}
        onToggleTheme={() => setTheme(theme === "dark" ? "light" : "dark")}
      />
      <main className="container">
        <Outlet />
      </main>
      <footer className="footer">
        StudyHub, Web Programming 2026 final project
      </footer>
    </div>
  );
}

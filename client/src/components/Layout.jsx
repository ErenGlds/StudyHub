import { useEffect } from "react";
import { Outlet } from "react-router";
import { useLocalStorage } from "../hooks/useLocalStorage.js";
import NavBar from "./NavBar.jsx";

function preferredTheme() {
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export default function Layout() {
  const [theme, setTheme] = useLocalStorage("studyhub.theme", preferredTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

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

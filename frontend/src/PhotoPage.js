import React, { useCallback, useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Context } from "./ThemeContext";
import photoList from "./photoList";
import photoMeta from "./photoMeta.json";
import "./photos.css";

const src = (name, size) => `/photos/${name}-${size}.webp`;

const PhotoPage = () => {
  const [darkModeContext, dispatch] = useContext(Context);
  const darkMode =
    darkModeContext.darkmode !== undefined ? darkModeContext.darkmode : true;
  const [open, setOpen] = useState(null); // index of photo in lightbox

  const toggleTheme = () =>
    dispatch({ type: "UPDATE_THEME", darkmode: !darkMode });

  const step = useCallback(
    (dir) =>
      setOpen((i) => (i + dir + photoList.length) % photoList.length),
    [],
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, step]);

  return (
    <div
      className="photos"
      style={{
        backgroundColor: darkMode ? "#191A19" : "#f5f6f7",
        color: darkMode ? "#d8e9a8" : "#1c1e21",
      }}
    >
      <header className="photos-header">
        <h1>
          <Link to="/">Jacob Doering-Powell</Link>
        </h1>
        <button
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
        >
          {darkMode ? "🌞" : "🌚"}
        </button>
      </header>

      <div className="photo-grid">
        {photoList.map((name, i) => {
          const { width, height } = photoMeta[name] || {};
          return (
            <button key={name} onClick={() => setOpen(i)} aria-label={`Open ${name}`}>
              <img
                src={src(name, 1200)}
                width={width}
                height={height}
                alt=""
                loading={i < 2 ? "eager" : "lazy"}
                decoding="async"
              />
            </button>
          );
        })}
      </div>

      {open !== null && (
        <div className="lightbox" onClick={() => setOpen(null)}>
          <img src={src(photoList[open], 2400)} alt="" />
        </div>
      )}
    </div>
  );
};

export default PhotoPage;

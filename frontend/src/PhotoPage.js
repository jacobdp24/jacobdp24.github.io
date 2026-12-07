import React, { useCallback, useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Context } from "./ThemeContext";
import photoList from "./photoList";
import photoMeta from "./photoMeta.json";
import "./photos.css";

const src = (name, size) => `/photos/${name}-${size}.webp`;

// Photos are laid out two per row, in photoList order.
const rows = [];
for (let i = 0; i < photoList.length; i += 2) rows.push(photoList.slice(i, i + 2));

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
        {rows.map((row) => (
          <div className="photo-row" key={row[0]}>
            {row.map((name) => {
              const i = photoList.indexOf(name);
              const { width = 3, height = 2 } = photoMeta[name] || {};
              // Growing each photo by its aspect ratio gives both photos in a
              // row the same height, so portrait and landscape sit side by side.
              return (
                <button
                  key={name}
                  onClick={() => setOpen(i)}
                  aria-label={`Open ${name}`}
                  style={{ flex: `${width / height} 1 0` }}
                >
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
        ))}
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

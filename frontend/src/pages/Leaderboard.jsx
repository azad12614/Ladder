// src/pages/Leaderboard.jsx
import { useEffect, useMemo, useState } from "react";
import "./Leaderboard.css";

const BASE_URL =
  import.meta.env.MODE === "development"
    ? "http://localhost:5000"
    : import.meta.env.VITE_API_BASE_URL;

const COLUMNS = [
  { key: "handle", label: "Handle", sortable: true },
  { key: "name", label: "Name", sortable: true },
  { key: "rating", label: "Rating", sortable: true },
  { key: "rank", label: "Rank", sortable: false },
  { key: "maxRating", label: "Max rating", sortable: true },
  { key: "maxRank", label: "Max rank", sortable: false },
];

const compare = (key) => (a, b) =>
  typeof a[key] === "number"
    ? a[key] - b[key]
    : String(a[key]).localeCompare(String(b[key]));

const Leaderboard = () => {
  const [rows, setRows] = useState([]);
  const [updatedAt, setUpdatedAt] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sort, setSort] = useState({ key: "rating", dir: "desc" });

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${BASE_URL}/api/leaderboard`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        setRows(data.rows);
        setUpdatedAt(data.updatedAt);
      } catch (err) {
        setError(err.message || "Could not load the leaderboard.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const sorted = useMemo(() => {
    const ordered = [...rows].sort(compare(sort.key));
    return sort.dir === "desc" ? ordered.reverse() : ordered;
  }, [rows, sort]);

  const toggleSort = (key) =>
    setSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === "asc" ? "desc" : "asc" }
        : { key, dir: key === "handle" || key === "name" ? "asc" : "desc" }
    );

  const arrow = (key) =>
    sort.key === key ? (sort.dir === "asc" ? " ▲" : " ▼") : "";

  return (
    <div className="leaderboard-container">
      <h2>IIUC Codeforces Leaderboard</h2>

      {loading && (
        <p className="leaderboard-note">
          Loading. The first visit can take up to 20 seconds.
        </p>
      )}
      {error && <p className="leaderboard-error">{error}</p>}

      {!loading && !error && (
        <>
          <p className="leaderboard-note">
            {rows.length} members. Click a column heading to sort. Updated{" "}
            {new Date(updatedAt).toLocaleString()}.
          </p>
          <div className="leaderboard-scroll">
            <table className="leaderboard-table">
              <thead>
                <tr>
                  <th>#</th>
                  {COLUMNS.map((col) => (
                    <th
                      key={col.key}
                      className={col.sortable ? "sortable" : ""}
                      onClick={col.sortable ? () => toggleSort(col.key) : undefined}
                    >
                      {col.label}
                      {col.sortable && arrow(col.key)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sorted.map((coder, index) => (
                  <tr key={coder.handle}>
                    <td>{index + 1}</td>
                    <td>
                      <a
                        href={`https://codeforces.com/profile/${coder.handle}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {coder.handle}
                      </a>
                    </td>
                    <td>{coder.name}</td>
                    <td>{coder.rating}</td>
                    <td>{coder.rank}</td>
                    <td>{coder.maxRating}</td>
                    <td>{coder.maxRank}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default Leaderboard;

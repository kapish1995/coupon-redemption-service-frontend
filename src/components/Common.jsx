import { Link } from "react-router-dom";
import { AlertCircle, CheckCircle2, ChevronLeft, ChevronRight, LoaderCircle, Search } from "lucide-react";

export function PageTitle({ eyebrow, title, description, action }) {
  return <div className="page-title">
    <div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{description && <p>{description}</p>}</div>
    {action && <div className="page-title-action">{action}</div>}
  </div>;
}
export function Button({ children, variant = "primary", loading, disabled, ...props }) {
  return <button className={`btn ${variant}`} disabled={disabled || loading} {...props}>
    {loading ? <LoaderCircle size={16} className="spin" /> : null}{children}
  </button>;
}
export function Field({ label, hint, error, children, className = "" }) {
  return <label className={`field ${className}`}><span className="field-label">{label}</span>{children}
    {hint && <small className="field-hint">{hint}</small>}{error && <small className="field-error">{error}</small>}
  </label>;
}
export function Alert({ children, type = "error" }) {
  if (!children) return null;
  return <div className={`alert ${type}`}>{type === "success" ? <CheckCircle2 size={17}/> : <AlertCircle size={17}/>}<span>{children}</span></div>;
}
export function Status({ value }) {
  const tone = value === "Active" || value === "Successful" ? "green" : value === "Paused" || value === "Reversed" ? "amber" : value === "Deleted" || value === "Inactive" ? "red" : "slate";
  return <span className={`status ${tone}`}>{value || "Unknown"}</span>;
}
export function Loading() { return <div className="loading"><LoaderCircle className="spin" size={22}/> Loading…</div>; }
export function Empty({ title = "No records found", text = "Try changing the filters or create a new record." }) {
  return <div className="empty"><div className="empty-icon"><Search size={20}/></div><b>{title}</b><span>{text}</span></div>;
}
export function Pagination({ page, pageSize, total, onPage }) {
  const pages = Math.max(1, Math.ceil((total || 0) / pageSize));
  return <div className="pagination"><span>{total || 0} records · Page {page} of {pages}</span>
    <div><button className="icon-btn" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page"><ChevronLeft size={17}/></button>
      <button className="icon-btn" disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label="Next page"><ChevronRight size={17}/></button></div>
  </div>;
}
export function DataTable({ columns, rows, empty, rowKey = (row) => row.id || row._id }) {
  if (!rows?.length) return <Empty text={empty || "No data is available for the selected filters."}/>;
  return <div className="table-wrap"><table><thead><tr>{columns.map((c) => <th key={c.key}>{c.label}</th>)}</tr></thead>
    <tbody>{rows.map((row, i) => <tr key={rowKey(row) || i}>{columns.map((c) => <td key={c.key}>{c.render ? c.render(row) : row[c.key] ?? "—"}</td>)}</tr>)}</tbody>
  </table></div>;
}
export function BackLink({ to }) { return <Link className="back-link" to={to}><ChevronLeft size={16}/> Back</Link>; }

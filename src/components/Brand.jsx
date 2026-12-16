import { Link } from "react-router-dom";
import { Shield } from "lucide-react";

export default function Brand() {
  return (
    <Link to="/" className="brand" aria-label="GHAF Grades home">
      <span className="brand-mark"><Shield size={21} strokeWidth={2.1} /></span>
      <span className="brand-copy">
        <strong>GHAF</strong>
        <small>GRADES</small>
      </span>
    </Link>
  );
}
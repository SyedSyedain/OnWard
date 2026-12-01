import { Link } from 'react-router-dom';
import Mark from '../brand/Mark.jsx';

/** The OnWard mark and name at the start of every dark bar. The arrow leans forward under the pointer. */
export default function HomeLink() {
  return (
    <Link to="/" className="home-link" aria-label="OnWard home">
      <Mark className="home-link__mark" ringClassName="fill-paper-2" arrowClassName="home-link__arrow fill-accent" />
      <span className="hidden sm:inline">OnWard</span>
    </Link>
  );
}

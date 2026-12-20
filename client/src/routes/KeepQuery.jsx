import { Navigate, useLocation } from 'react-router-dom';

/** Redirect that keeps the query string, so an old link opens with the same filters. */
export default function KeepQuery({ to }) {
  const { search } = useLocation();
  return <Navigate to={`${to}${search}`} replace />;
}

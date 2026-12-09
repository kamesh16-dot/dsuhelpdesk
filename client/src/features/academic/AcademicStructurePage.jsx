import { Navigate, useSearchParams } from 'react-router-dom';
import { ENTITY_TABS } from './academicMeta.js';

/** The old /admin/academic-structure?tab=… address now lives in Academic Management (/admin/academic/:entity). */
export default function AcademicStructurePage() {
  const [params] = useSearchParams();
  const tab = params.get('tab');
  return <Navigate to={ENTITY_TABS.some((t) => t.value === tab) ? `/admin/academic/${tab}` : '/admin/academic'} replace />;
}

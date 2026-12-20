import { createContext, useContext } from 'react';

/** True while a report page is shown inside the Reports module, which already has the page title and tabs. */
export const ReportsEmbedContext = createContext(false);
export const useReportsEmbedded = () => useContext(ReportsEmbedContext);

// Data access of the site — `@gabar/db`. Every query takes the Data API client
// (`GabarClient`); the app owns its creation (apps/web/src/lib/db.ts).
export { toError, type Database, type GabarClient, type WebView } from './client'
export {
  findDocumentPage,
  findExamBySlug,
  listCities,
  listExaminingBoards,
  listPublishedExams,
  listPublishedSlugs,
  listSitemapEntries,
  type DocumentPage,
  type ExamListFilters,
  type ExamListSort,
  type SitemapEntries,
} from './queries/exams'
export {
  countActiveByBoard,
  countActiveByRegion,
  getExamTotals,
  getMaxSalaryLowerBound,
  listActiveByBoard,
  listActiveByRegion,
  type ExamTotals,
} from './queries/stats'
export { joinWaitlist } from './queries/waitlist'

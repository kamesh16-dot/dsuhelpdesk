# Appendix C — Function inventory

Every exported function and constant in `server/src`, `server/scripts` and `client/src`, with its parameters and line. Exports: 1414.

### server/src/app.js
- `createApp()` L13

### server/src/config/db.js
- `pool()` L12 · const
- `query(text, params, db=)` L31
- `queryOne(text, params, db=)` L36 · async
- `withTransaction(fn)` L48 · async
- `closePool()` L67 · async

### server/src/config/env.js
- `SERVER_ROOT()` L10 · const
- `env()` L116 · const

### server/src/constants/complaints.js
- `COMPLAINT_STATUS()` L15 · const
- `COMPLAINT_STATUSES()` L31 · const
- `STATUS_LABELS()` L33 · const
- `DONE_STATUSES()` L50 · const
- `TERMINAL_STATUSES()` L53 · const
- `OPEN_STATUSES()` L55 · const
- `REOPENABLE_BY_STUDENT()` L58 · const
- `SQL()` L62 · const
- `STATUS_GROUPS()` L75 · const
- `ADMIN_STATUS_GROUPS()` L83 · const
- `FILTER_GROUPS()` L93 · const
- `PRIORITY()` L105 · const
- `PRIORITIES()` L112 · const
- `PRIORITY_LABELS()` L114 · const
- `REMARK_VISIBILITY()` L116 · const
- `TICKET_PREFIX()` L119 · const
- `TICKET_PATTERN()` L120 · const

### server/src/constants/roles.js
- `ROLES()` L6 · const
- `ALL_ROLES()` L20 · const
- `MANAGEMENT_ROLES()` L23 · const
- `ACADEMIC_ROLES()` L26 · const
- `CONSOLE_ROLES()` L29 · const
- `ROLE_LABELS()` L31 · const
- `DEFAULT_STAFF_SPECIALIZATIONS()` L46 · const

### server/src/db/admin.js
- `databaseNameFrom(connectionString)` L4
- `ensureDatabaseExists(connectionString)` L15 · async
- `dropAllTables(db)` L33 · async

### server/src/db/migrator.js
- `runMigrations({…}=)` L18 · async

### server/src/db/seeds/core.seed.js
- `seedCore(client, {log,adminPassword,forcePasswordChange})` L5 · async

### server/src/db/seeds/data/core.data.js
- `CATEGORIES()` L7 · const
- `DEPARTMENTS()` L94 · const
- `STATE_CLASSIFICATIONS()` L107 · const
- `OTHER_PROBLEM_TITLE()` L113 · const
- `ADMINS()` L116 · const
- `SETTINGS()` L122 · const

### server/src/db/seeds/data/demo.data.js
- `HOSTELS()` L3 · const
- `FLOOR_LABELS()` L27 · const
- `STAFF()` L29 · const
- `MANAGEMENT()` L45 · const
- `ACADEMIC_STAFF()` L58 · const
- `STUDENT_REGISTRY()` L68 · const
- `DEMO_STUDENT()` L80 · const
- `DEMO_STUDENT_GRADUATING()` L91 · const

### server/src/db/seeds/demo.seed.js
- `seedDemo(client, {log,demoPassword})` L98 · async

### server/src/db/seeds/index.js
- `runSeeds({…}=)` L12 · async

### server/src/integrations/email/index.js
- `testOutbox()` L17 · const
- `isDeliverableAddress(address)` L21
- `sendEmail({to,subject,text,html,attachments})` L76 · async
- `verifyEmailTransport()` L83 · async

### server/src/integrations/email/templates.js
- `renderNotificationEmail(row)` L49

### server/src/integrations/storage/index.js
- `saveFile(buffer, {prefix,ext})` L27 · async
- `fileExists(key)` L41 · async
- `openReadStream(key)` L50
- `removeFile(key)` L54 · async

### server/src/jobs/autoClose.js
- `autoCloseComplaints({…}=)` L14 · async

### server/src/jobs/emailDeliveryWorker.js
- `processEmailDeliveries({…}=)` L17 · async
- `startEmailDeliveryWorker()` L60

### server/src/jobs/overdueMonitor.js
- `checkOverdueComplaints()` L15 · async
- `startOverdueMonitor()` L44

### server/src/jobs/scheduler.js
- `JOBS()` L30 · const
- `runJobsOnce()` L48 · async
- `startScheduler()` L72

### server/src/middleware/authenticate.js
- `authenticate(req, _res, next)` L12 · async

### server/src/middleware/authorize.js
- `authorize(...roles)` L10

### server/src/middleware/errorHandler.js
- `notFoundHandler(req, _res, next)` L5
- `errorHandler(err, req, res, _next)` L63

### server/src/middleware/rateLimiters.js
- `apiLimiter()` L19 · const
- `loginLimiter()` L27 · const
- `refreshLimiter()` L35 · const
- `qrLookupLimiter()` L43 · const
- `registrationLimiter()` L51 · const
- `complaintCreateLimiter()` L59 · const
- `sensitiveActionLimiter()` L67 · const
- `reportLimiter()` L75 · const
- `studentImportLimiter()` L83 · const
- `outpassSubmitLimiter()` L91 · const

### server/src/middleware/scope.js
- `attachScope(req, _res, next)` L7 · async

### server/src/middleware/upload.js
- `OUTPASS_FILE_TYPES()` L7 · const
- `MAX_FILES_PER_REQUEST()` L10 · const
- `complaintImagesUpload()` L17 · const
- `outpassFilesUpload()` L36 · const

### server/src/middleware/validate.js
- `formatZodIssues(issues)` L4
- `validate(schemas)` L21

### server/src/modules/academic/academic.allocation.js
- `allocateStudents(actor, {students,classId,mentorId,departmentId,removeFromClass})` L73 · async
- `previewPromotion(criteria)` L174 · async
- `runPromotion(actor, criteria)` L186 · async
- `academicHistory(db, {studentId,registryId})` L216 · async
- `listRuns(db)` L228 · async

### server/src/modules/academic/academic.classes.js
- `classDetail(id)` L51 · async
- `setClassMentor(actor, id, mentorId)` L60 · async
- `removeClassMentor(actor, id)` L71 · async
- `createClassRange(actor, input)` L83 · async

### server/src/modules/academic/academic.hierarchy.js
- `hierarchyFor(viewer)` L12 · async

### server/src/modules/academic/academic.mentors.js
- `followClassMentor(db, actor, {accountIds,registryIds})` L10 · async
- `classMembers(db, classId)` L31 · async

### server/src/modules/academic/academic.routes.js
- `academicAdminRouter()` L62 · const
- `academicOptionsHandler(_req, res)` L110 · async

### server/src/modules/academic/academic.rules.js
- `targetDepartment(db, target)` L10 · async
- `assertHomeDepartment(db, faculty, role, target, field=)` L18 · async
- `assertAssignmentsFit(db, userId, role, departmentId)` L34 · async
- `checkHomeDepartment(db, role, departmentId)` L50 · async

### server/src/modules/academic/academic.service.js
- `ENTITIES()` L20 · const
- `listEntries(name, query=)` L133 · async
- `classNameFor(section)` L198
- `saveEntry(actor, name, id, input)` L226 · async
- `removeEntry(actor, name, id)` L268 · async
- `academicOptions({…}=)` L290 · async
- `academicSummary()` L321 · async

### server/src/modules/access/scope.js
- `loadScope(user, db=)` L20 · async
- `complaintScopeSql(scope, add, {…}=)` L52
- `studentScopeSql(scope, add, {…}=)` L65
- `complaintInScope(scope, row)` L73
- `assertComplaintInScope(scope, row)` L87
- `scopeHostelIds(scope)` L92

### server/src/modules/admin-insights/insights.controller.js
- `dashboard(_req, res)` L9 · async
- `reports(req, res)` L13 · async
- `feedback(req, res)` L17 · async
- `auditLogs(req, res)` L22 · async
- `auditFilters(_req, res)` L27 · async
- `getSettings(_req, res)` L31 · async
- `updateSettings(req, res)` L35 · async

### server/src/modules/admins/admins.controller.js
- `list(_req, res)` L4 · async

### server/src/modules/admins/admins.repository.js
- `listAdmins(db=)` L3 · async

### server/src/modules/admins/admins.service.js
- `listAdmins()` L16 · async

### server/src/modules/analytics/analytics.filters.js
- `PRESETS()` L13 · const
- `filterShape()` L25 · const
- `filterSchema()` L38 · const
- `resolvePeriod({preset,from,to}, today=)` L41
- `normalizeFilters(raw)` L65
- `COMPLAINT_FROM()` L72 · const
- `params()` L80
- `complaintWhere(filters, scope, add)` L93
- `bounds(period, add)` L116
- `filtersKey(filters)` L126

### server/src/modules/analytics/analytics.jobs.js
- `REPORT_TYPES()` L35 · const
- `audit(db, userId, reportId, action, metadata=)` L38 · async
- `validateRecipients(recipients=, db=)` L49 · async
- `listAllowedRecipients()` L75 · async
- `collectReportData(type, rawFilters, scope)` L106 · async
- `requestReport(actor, scope, {reportType,filters,options,recipients})` L127 · async
- `kickQueue()` L147
- `periodFor(frequency, at, timeZone=, scope=)` L165
- `computeNextRun({frequency,schedule_config,timezone}, after=)` L183
- `runDueSchedules(now=)` L214 · async
- `processReportQueue({…}=)` L260 · async
- `renderReportEmail(report)` L355
- `pendingAttachment(report)` L402 · async
- `processDeliveryQueue({…}=)` L417 · async
- `purgeExpiredReports({…}=)` L486 · async

### server/src/modules/analytics/analytics.pdf.js
- `SERIES()` L16 · const
- `TYPE_TITLES()` L28 · const
- `periodText(p)` L42
- `findings(data)` L361
- `renderReportPdf(type, data, meta, options=)` L590
- `reportFileName(frequency, type, period)` L636

### server/src/modules/analytics/analytics.pending.js
- `getPendingWork({…}=)` L35 · async
- `pendingWorkFileName(snapshot)` L98
- `renderPendingWorkPdf(snapshot, {…}=)` L119

### server/src/modules/analytics/analytics.reports.service.js
- `listHistory(actor, query)` L63 · async
- `getReport(actor, id)` L87 · async
- `openDownload(actor, id)` L94 · async
- `sendReport(actor, id, recipients)` L102 · async
- `retryReport(actor, id)` L128 · async
- `deleteReport(actor, id)` L152 · async
- `listDeliveryLogs(query)` L184 · async
- `listSchedules()` L217 · async
- `saveSchedule(actor, id, input)` L236 · async
- `deleteSchedule(actor, id)` L272 · async
- `runScheduleNow(actor, id, {…}=)` L285 · async
- `previewSchedule(actor, id, {…}=)` L305 · async
- `sendTestEmail(actor, {to,scheduleId,period})` L322 · async
- `getSettings()` L358 · async
- `updateSettings(actor, input)` L363 · async

### server/src/modules/analytics/analytics.service.js
- `pctChange(current, previous)` L42
- `KPI_DEFS()` L112 · const
- `buildKpis(current, previous, counts)` L152
- `getDashboard(rawFilters, scope, {…}=)` L220 · async
- `getComplaintReport(rawQuery, scope, {…}=)` L271 · async
- `getHostelReport(rawQuery, scope)` L325 · async
- `getMaintenanceReport(rawQuery, scope)` L362 · async
- `getStaffReport(rawQuery, scope, {…}=)` L420 · async
- `getFeedbackReport(rawQuery, scope)` L468 · async
- `getFilterOptions(scope)` L513 · async
- `getRoomOptions(scope, floorId)` L533 · async
- `clearAnalyticsCache()` L544

### server/src/modules/analytics/analytics.students.js
- `getStudentAnalytics(rawQuery, scope)` L38 · async

### server/src/modules/audit/audit.repository.js
- `insertAuditLog(entry, db=)` L5 · async
- `listAuditLogs({adminId,actorRole,action,entityType,from,to})` L26 · async
- `auditFilterOptions()` L54 · async

### server/src/modules/audit/audit.service.js
- `recordAdminAction(db, actor, entry)` L14 · async
- `diff(before, after, fields=)` L22
- `listAuditLogs(query)` L37 · async
- `auditFilterOptions()` L58 · const

### server/src/modules/auth/auth.controller.js
- `REFRESH_COOKIE()` L7 · const
- `setRefreshCookie(res, token, expiresAt)` L17
- `login(req, res)` L25 · async
- `refresh(req, res)` L31 · async
- `logout(req, res)` L42 · async
- `me(req, res)` L48 · async
- `changePassword(req, res)` L52 · async
- `forgotPassword(req, res)` L57 · async
- `resetPassword(req, res)` L64 · async

### server/src/modules/auth/auth.repository.js
- `findActiveSessionUser(userId, sessionId, db=)` L6 · async
- `createSession({userId,tokenHash,expiresAt,ip,userAgent}, db=)` L21 · async
- `findSessionByTokenHash(tokenHash, db=)` L32 · async
- `rotateSession({sessionId,currentHash,newHash,expiresAt,ip,userAgent}, db=)` L47 · async
- `revokeSession(sessionId, reason, db=)` L63 · async
- `revokeUserSessions(userId, {exceptSessionId,reason}, db=)` L71 · async
- `pruneStaleSessions(userId, db=)` L80 · async
- `invalidateOpenResetTokens(userId, db=)` L91 · async
- `createResetToken({userId,tokenHash,expiresAt,ip}, db=)` L98 · async
- `findUsableResetToken(tokenHash, db=)` L107 · async
- `markResetTokenUsed(tokenId, db=)` L123 · async
- `recordLoginAttempt({userId,identifier,success,reason,ip,userAgent}, db=)` L128 · async

### server/src/modules/auth/auth.service.js
- `startSession(user, meta, db=)` L42 · async
- `login({identifier,password}, meta)` L68 · async
- `refresh(refreshToken, meta)` L113 · async
- `logout(refreshToken)` L161 · async
- `changePassword(currentUser, {currentPassword,newPassword})` L170 · async
- `requestPasswordReset({identifier}, meta)` L197 · async
- `resetPassword({token,newPassword})` L230 · async

### server/src/modules/auth/auth.validation.js
- `loginSchema()` L10 · const
- `changePasswordSchema()` L15 · const
- `forgotPasswordSchema()` L25 · const
- `resetPasswordSchema()` L27 · const

### server/src/modules/auth/loginAttempts.service.js
- `listLoginAttempts(query)` L6 · async

### server/src/modules/categories/categories.admin.controller.js
- `list(_req, res)` L8 · async
- `createCategory(req, res)` L12 · async
- `updateCategory(req, res)` L17 · async
- `deleteCategory(req, res)` L22 · async
- `reorderCategories(req, res)` L27 · async
- `createProblem(req, res)` L32 · async
- `updateProblem(req, res)` L37 · async
- `deleteProblem(req, res)` L42 · async
- `reorderProblems(req, res)` L47 · async

### server/src/modules/categories/categories.admin.service.js
- `listCatalogue()` L10 · async
- `createCategory(actor, input)` L88 · async
- `updateCategory(actor, id, input)` L118 · async
- `deleteCategory(actor, id)` L157 · async
- `reorderCategories(actor, ids)` L179 · async
- `createProblem(actor, categoryId, input)` L190 · async
- `updateProblem(actor, id, input)` L215 · async
- `deleteProblem(actor, id)` L243 · async
- `reorderProblems(actor, categoryId, ids)` L264 · async

### server/src/modules/categories/categories.repository.js
- `listActiveCatalogue(db=)` L4 · async
- `findCategory(categoryId, db=)` L34 · async
- `findProblemInCategory(categoryId, problemId, db=)` L43 · async
- `listActiveStateClassifications(db=)` L53 · async
- `findActiveStateClassification(id, db=)` L61 · async

### server/src/modules/categories/categories.validation.js
- `CATEGORY_ICONS()` L5 · const
- `createCategorySchema()` L16 · const
- `updateCategorySchema()` L25 · const
- `createProblemSchema()` L36 · const
- `updateProblemSchema()` L43 · const
- `reorderSchema()` L52 · const

### server/src/modules/complaints/complaintActions.service.js
- `review(actor, complaintId, {note})` L82 · async
- `forward(actor, complaintId, {departmentId,supervisorId,note})` L106 · async
- `assign(actor, complaintId, {staffId,note})` L190 · async
- `changePriority(actor, complaintId, {priority,note})` L269 · async
- `addManagerRemark(actor, complaintId, {body,visibility,isImportant})` L305 · async
- `addAdminRemark()` L325 · const
- `approve(actor, complaintId, {note})` L328 · async
- `requestRework(actor, complaintId, {note})` L344 · async
- `closeComplaint(actor, complaintId, {note})` L360 · async
- `closeBySystem(db, complaint, note)` L372 · async
- `reject(actor, complaintId, {reason})` L398
- `cancel(actor, complaintId, {reason})` L399
- `escalate(actor, complaintId, {reason})` L402 · async
- `reopenByAdmin(actor, complaintId, {reason})` L476 · async
- `accept(actor, complaintId)` L493 · async
- `start(actor, complaintId)` L507 · async
- `addStaffRemark(actor, complaintId, {body})` L518 · async
- `uploadCompletionPhotos(actor, complaintId, files)` L549 · async
- `complete(actor, complaintId, {note}, files=)` L562 · async
- `assertReopenWindow(complaint)` L589 · async
- `reopenByStudent(actor, complaintId, {reason}, files=)` L601 · async
- `confirmResolution(actor, complaintId, {comments})` L612 · async
- `submitFeedback(actor, complaintId, {rating,comments})` L627 · async

### server/src/modules/complaints/complaintDetail.js
- `loadComplaintDetail(complaintId, viewer)` L37 · async

### server/src/modules/complaints/complaintImages.js
- `inspectImages(files, maxImages)` L7
- `storeImages(inspected)` L25 · async
- `discardImages(saved)` L40 · async

### server/src/modules/complaints/complaints.admin.controller.js
- `list(req, res)` L9 · async
- `lookups(req, res)` L14 · async
- `show(req, res)` L18 · async
- `review()` L28 · const
- `forward()` L29 · const
- `assign()` L32 · const
- `priority()` L33 · const
- `remark()` L34 · const
- `approve()` L35 · const
- `rework()` L36 · const
- `close()` L37 · const
- `escalate()` L38 · const
- `reject()` L39 · const
- `cancel()` L40 · const
- `reopen()` L41 · const

### server/src/modules/complaints/complaints.admin.service.js
- `listAdminComplaints(query, scope=)` L15 · async
- `getAdminComplaint(actor, complaintId)` L27
- `getComplaintLookups(scope=)` L32 · async

### server/src/modules/complaints/complaints.mapper.js
- `complaintTitle(row)` L4
- `toImageDto(image)` L6
- `toComplaintSummary(row)` L19
- `toListItem(row)` L37
- `toComplaintDetail({row,images,history,remarks,reopens,assignments})` L112

### server/src/modules/complaints/complaints.query.js
- `listComplaints({scope,filters,sort,limit,offset})` L31 · async
- `LIST_SORTS()` L138 · const

### server/src/modules/complaints/complaints.repository.js
- `nextTicketNumber(year, db)` L7 · async
- `insertComplaint(complaint, db)` L17 · async
- `insertStatusHistory({complaintId,fromStatus,toStatus,changedBy,actorRole,note}, db)` L47 · async
- `insertImages(images, db)` L58 · async
- `insertRemark({complaintId,authorId,authorRole,body,visibility,isImportant}, db)` L77 · async
- `findComplaint(complaintId, db=)` L116 · async
- `findStudentComplaint(complaintId, studentId, db=)` L122 · async
- `lockComplaint(complaintId, db)` L131 · async
- `findTicketForStudent(ticketId, studentId)` L147 · async
- `listImages(complaintId, db=)` L155 · async
- `countCompletionImagesThisRound(complaintId, db=)` L168 · async
- `findImage(imageId, db=)` L183 · async
- `listHistory(complaintId, db=)` L191 · async
- `listRemarks(complaintId, visibilities, db=)` L203 · async
- `listAssignments(complaintId, db=)` L215 · async
- `findOpenAssignment(complaintId, db=)` L234 · async
- `findFeedback(complaintId, db=)` L243 · async
- `findNotificationContext(complaintId, db)` L252 · async
- `listReopens(complaintId, db=)` L291 · async
- `insertReopen({complaintId,reopenNumber,reason,previousStatus,previousResolvedAt,previousVerifiedAt}, db)` L303 · async
- `countByStatusForStudent(studentId, db=)` L320 · async
- `listRecentForStudent(studentId, limit, db=)` L329 · async
- `listStudentFeedback(studentId)` L344 · async
- `upsertFeedback({complaintId,studentId,staffId,rating,comments}, db)` L372 · async

### server/src/modules/complaints/complaints.service.js
- `formatTicketId(year, sequence)` L23
- `getComplaintFormOptions()` L35 · async
- `createStudentComplaint(user, input, files=)` L109 · async
- `getStudentComplaint(studentId, complaintId)` L209
- `listStudentComplaints(studentId, query)` L213 · async
- `findStudentTicket(studentId, ticketId)` L225 · async
- `getStudentDashboard(studentId)` L233 · async
- `getStudentFeedbackOverview(studentId)` L258 · async

### server/src/modules/complaints/complaints.staff.controller.js
- `dashboard(req, res)` L6 · async
- `list(req, res)` L10 · async
- `show(req, res)` L15 · async
- `accept(req, res)` L19 · async
- `start(req, res)` L23 · async
- `remark(req, res)` L27 · async
- `uploadPhotos(req, res)` L31 · async
- `complete(req, res)` L36 · async

### server/src/modules/complaints/complaints.staff.service.js
- `getStaffDashboard(staffId)` L8 · async
- `listStaffComplaints(staffId, query)` L34 · async
- `getStaffComplaint(actor, complaintId)` L47

### server/src/modules/complaints/complaints.student.controller.js
- `dashboard(req, res)` L6 · async
- `formOptions(req, res)` L10 · async
- `create(req, res)` L14 · async
- `list(req, res)` L19 · async
- `track(req, res)` L24 · async
- `show(req, res)` L28 · async
- `reopen(req, res)` L32 · async
- `confirm(req, res)` L39 · async
- `feedback(req, res)` L44 · async
- `feedbackOverview(req, res)` L49 · async

### server/src/modules/complaints/complaints.validation.js
- `createComplaintSchema()` L23 · const
- `complaintParamsSchema()` L35 · const
- `listComplaintsSchema()` L39 · const
- `staffListSchema()` L68 · const
- `trackSchema()` L72 · const
- `noteSchema()` L79 · const
- `confirmSchema()` L80 · const
- `forwardSchema()` L81 · const
- `reopenSchema()` L89 · const
- `reasonSchema()` L96 · const
- `reworkSchema()` L97 · const
- `assignSchema()` L99 · const
- `prioritySchema()` L104 · const
- `adminRemarkSchema()` L109 · const
- `staffRemarkSchema()` L115 · const
- `completeSchema()` L117 · const
- `feedbackSchema()` L119 · const

### server/src/modules/complaints/routing.js
- `requireActiveDepartment(departmentId, db=)` L15 · async
- `coversPlace(hostelScopes, place)` L41
- `placeOf(complaint)` L52
- `requireSupervisorFor(supervisorId, departmentId, db=, place=)` L55 · async
- `defaultSupervisorFor(department, db=, place=)` L75 · async
- `routeNewComplaint(category, db=, place=)` L96 · async
- `currentSupervisorFor(complaint, departmentId, db=)` L109 · async
- `supervisorForReopen(complaint, db=)` L116 · async

### server/src/modules/complaints/workflow.js
- `TRANSITIONS()` L21 · const
- `EVENT_ACTIONS()` L71 · const
- `canTransition(action, role, status)` L95
- `canPerformEvent(action, role, status)` L99
- `assertTransition(action, role, status)` L110
- `assertEvent(action, role, status)` L120
- `isTerminal(status)` L130
- `changeStatus(db, complaint, toStatus, {actorId,actorRole,note,event,metadata})` L133 · async
- `recordEvent(db, complaint, event, {actorId,actorRole,note,metadata})` L156 · async
- `availableActions(viewer, complaint, {openAssignment,reopenAllowed})` L171

### server/src/modules/dashboard/dashboard.repository.js
- `statusCounts()` L7 · async
- `priorityCounts({…}=)` L12 · async
- `overdueCount()` L20 · async
- `byCategory()` L25 · async
- `byHostel()` L34 · async
- `byBlock(limit=)` L47 · async
- `monthlyTrend(months=)` L58 · async
- `staffWorkload()` L72 · async
- `urgentOpen(limit=)` L89 · async

### server/src/modules/dashboard/dashboard.service.js
- `getAdminDashboard()` L6 · async

### server/src/modules/dashboard/manage.dashboard.service.js
- `complaintCounts(scope)` L39 · async
- `getManageDashboard(user, scope)` L45 · async

### server/src/modules/departments/departments.service.js
- `listDepartments({…}=)` L43 · async
- `createDepartment(actor, input)` L76 · async
- `updateDepartment(actor, id, input)` L100 · async
- `deleteDepartment(actor, id)` L135 · async
- `listStateClassifications({…}=)` L179 · async
- `createStateClassification(actor, input)` L189 · async
- `updateStateClassification(actor, id, input)` L212 · async

### server/src/modules/email-deliveries/emailDeliveries.service.js
- `listEmailDeliveries(query)` L12 · async
- `retryEmailDelivery(actor, id)` L68 · async
- `retryFailedEmailDeliveries(actor)` L86 · async

### server/src/modules/feedback/feedback.service.js
- `listFeedback(query)` L6 · async

### server/src/modules/files/files.controller.js
- `complaintImage(req, res)` L6 · async

### server/src/modules/hostels/hostels.controller.js
- `list(_req, res)` L7 · async
- `show(req, res)` L10 · async
- `create(req, res)` L13 · async
- `update(req, res)` L17 · async
- `setStatus(req, res)` L20 · async
- `showBlock(req, res)` L25 · async
- `createBlock(req, res)` L28 · async
- `updateBlock(req, res)` L32 · async
- `deleteBlock(req, res)` L36 · async
- `createFloor(req, res)` L41 · async
- `updateFloor(req, res)` L45 · async
- `deleteFloor(req, res)` L49 · async
- `listQr(_req, res)` L55 · async
- `regenerateQr(req, res)` L58 · async
- `setQrStatus(req, res)` L63 · async

### server/src/modules/hostels/hostels.repository.js
- `listHostels(db=)` L6 · async
- `findHostel(id, db=)` L25 · async
- `hostelStructure(hostelId)` L31 · async
- `listHostelQrCodes(db=)` L68 · async
- `findHostelQr(hostelId, db=)` L73 · async
- `replaceHostelQrCode(hostelId, token, actorId, db)` L79 · async
- `findBlock(id, db=)` L95 · async
- `findFloor(id, db=)` L105 · async
- `countActiveRooms(column, id, db=)` L115 · async
- `blockStudents(blockId)` L121 · async

### server/src/modules/hostels/hostels.service.js
- `listHostels()` L71 · async
- `getHostel(id)` L75 · async
- `createHostel(actor, input)` L118 · async
- `updateHostel(actor, id, input)` L142 · async
- `setHostelStatus(actor, id, {isActive})` L164 · async
- `hostelRegistrationUrl(token)` L184
- `listHostelQrCodes()` L212 · async
- `regenerateHostelQr(actor, hostelId)` L217 · async
- `setHostelQrStatus(actor, hostelId, {status})` L234 · async
- `getBlock(id)` L254 · async
- `createBlock(actor, hostelId, input)` L274 · async
- `updateBlock(actor, id, input)` L295 · async
- `deleteBlock(actor, id)` L324 · async
- `createFloor(actor, blockId, input)` L344 · async
- `updateFloor(actor, id, input)` L365 · async
- `deleteFloor(actor, id)` L394 · async

### server/src/modules/hostels/hostels.validation.js
- `hostelSchema()` L19 · const
- `statusSchema()` L29 · const
- `blockSchema()` L31 · const
- `updateBlockSchema()` L37 · const
- `floorSchema()` L44 · const
- `updateFloorSchema()` L49 · const

### server/src/modules/management/management.controller.js
- `nextEmployeeCode(req, res)` L13 · async
- `listUsers(req, res)` L16 · async
- `showUser(req, res)` L20 · async
- `createUser(req, res)` L23 · async
- `updateUser(req, res)` L28 · async
- `setUserStatus(req, res)` L31 · async
- `resetUserPassword(req, res)` L35 · async
- `listSupervisors(req, res)` L40 · async
- `listDepartments(_req, res)` L45 · async
- `createDepartment(req, res)` L48 · async
- `updateDepartment(req, res)` L51 · async
- `deleteDepartment(req, res)` L54 · async
- `listStates(_req, res)` L58 · async
- `createState(req, res)` L61 · async
- `updateState(req, res)` L64 · async
- `listStudents(req, res)` L69 · async
- `showStudent(req, res)` L73 · async
- `deactivateStudent(req, res)` L76 · async
- `reactivateStudent(req, res)` L81 · async
- `setStudentStatus(req, res)` L84 · async
- `updateAcademic(req, res)` L87 · async
- `previewBulk(req, res)` L90 · async
- `bulkDeactivate(req, res)` L93 · async
- `recommendDeactivation(req, res)` L99 · async
- `listRequests(req, res)` L104 · async
- `decideRequest(req, res)` L108 · async
- `listEmails(req, res)` L114 · async
- `retryEmail(req, res)` L118 · async
- `retryFailedEmails(req, res)` L121 · async
- `loginAttempts(req, res)` L126 · async

### server/src/modules/management/management.routes.js
- `adminManagementRouter()` L24 · const
- `manageSharedRouter()` L68 · const

### server/src/modules/management/management.service.js
- `MANAGED_ROLES()` L25 · const
- `listUsers(query)` L101 · async
- `getUser(userId)` L133
- `nextEmployeeCode(role, db=)` L173 · async
- `createUser(actor, input)` L218 · async
- `updateUser(actor, userId, input)` L263 · async
- `setUserStatus(actor, userId, {isActive})` L317 · async
- `resetUserPassword(actor, userId, {password})` L345 · async
- `listSupervisors({…}=, db=)` L363 · async

### server/src/modules/management/management.validation.js
- `nextEmployeeCodeSchema()` L36 · const
- `listUsersSchema()` L38 · const
- `createUserSchema()` L47 · const
- `updateUserSchema()` L64 · const
- `userStatusSchema()` L78 · const
- `resetPasswordSchema()` L79 · const
- `supervisorsQuerySchema()` L80 · const
- `createDepartmentSchema()` L90 · const
- `updateDepartmentSchema()` L100 · const
- `createStateSchema()` L110 · const
- `updateStateSchema()` L121 · const
- `deactivateSchema()` L130 · const
- `reactivateSchema()` L134 · const
- `accountStatusSchema()` L135 · const
- `academicSchema()` L136 · const
- `bulkPreviewSchema()` L157 · const
- `bulkDeactivateSchema()` L158 · const
- `recommendSchema()` L164 · const
- `requestsQuerySchema()` L165 · const
- `decideRequestSchema()` L166 · const
- `listStudentsSchema()` L168 · const
- `emailDeliveriesSchema()` L193 · const
- `loginAttemptsSchema()` L202 · const

### server/src/modules/monthly-reports/monthlyReports.service.js
- `listReports(query)` L73 · async
- `getReport(id)` L96 · async
- `previewReport({from,to,hostelId})` L130 · async
- `generateManualReport(actor, {from,to,hostelId,sendEmail})` L138 · async
- `runScheduledReport(now=)` L187 · async
- `queueReportEmail(actor, reportId, {…}=)` L236 · async
- `processReportDeliveries({…}=)` L269 · async
- `retryReportDelivery(actor, reportId, deliveryId)` L354 · async
- `downloadReport(actor, id, format)` L369 · async
- `listRecipients()` L389 · async
- `createRecipient(actor, input)` L394 · async
- `updateRecipient(actor, id, input)` L415 · async
- `deleteRecipient(actor, id)` L440 · async

### server/src/modules/monthly-reports/reportExport.js
- `periodLabel(period)` L22
- `reportFileName(report, ext)` L23
- `reportToCsv(report)` L47
- `reportToPdf(report, {…}=)` L82

### server/src/modules/monthly-reports/reportMetrics.js
- `computeReport({periodStart,periodEnd,hostelId}, {…}=)` L29 · async

### server/src/modules/notifications/notifications.controller.js
- `list(req, res)` L5 · async
- `unreadCount(req, res)` L9 · async
- `markAllRead(req, res)` L13 · async
- `markRead(req, res)` L17 · async

### server/src/modules/notifications/notifications.repository.js
- `insertNotifications(rows, db=)` L8 · async
- `queueEmailDeliveries(notifications, db=)` L33 · async
- `listResponsibleManagers({hostelId,blockId,departmentId,roles}, db=)` L50 · async
- `listActiveAdminIds(db=)` L74 · async
- `listForUser(userId, {unreadOnly,limit,offset})` L82 · async
- `unreadCount(userId)` L94 · async
- `markRead(userId, notificationId)` L99 · async
- `markAllRead(userId)` L107 · async

### server/src/modules/notifications/notifications.service.js
- `EMAIL_EVENT_BY_TYPE()` L23 · const
- `EMAIL_NOTIFICATION_TYPES()` L43 · const
- `complaintEvent(db, event, ctx)` L135 · async
- `notifyUsers(db, recipients, payload)` L447 · async
- `notifyAdmins(db, payload, {…}=)` L451 · async
- `listNotifications(userId, query)` L472 · async
- `unreadCount()` L481 · const
- `markRead()` L482 · const
- `markAllRead()` L483 · const

### server/src/modules/outpass/outpass.access.js
- `loadViewer(user)` L17 · async
- `baseQuery(viewer, add)` L24
- `viewSql(viewer, view)` L46
- `WARDEN_VISIBLE_SQL()` L83 · const
- `WARDEN_STATUS_SQL()` L86 · const
- `WARDEN_JOINS()` L88 · const
- `IS_WARDEN_NOTICE()` L90 · const
- `resolveAuthorities(studentId, db=)` L95 · async
- `assignmentProblems(a, roles=)` L113

### server/src/modules/outpass/outpass.admin.service.js
- `listSchools()` L19 · async
- `saveSchool(actor, id, input)` L34 · async
- `deleteSchool(actor, id)` L67 · async
- `listAssignments(role, query)` L96 · async
- `targetOf(db, role, input)` L122 · async
- `assignTarget(db, actor, role, facultyId, target, {…}=)` L165 · async
- `createAssignment(actor, role, {facultyId,transferPending,…})` L194
- `changeAssignment(actor, role, id, {facultyId,transferPending})` L204
- `endAssignment(actor, role, id)` L211
- `facultyOptions()` L223 · async
- `listTypes()` L238 · async
- `saveType(actor, id, input)` L240 · async
- `getPolicy()` L262 · async
- `savePolicy(actor, input)` L268 · async

### server/src/modules/outpass/outpass.approvals.js
- `notFound()` L13
- `lockOutpass(db, id)` L15 · async
- `approvalsOf(db, id)` L21 · async
- `decide(actor, id, {decision,remarks})` L41 · async
- `cancel(actor, id, {reason})` L105 · async
- `revoke(actor, id, {reason})` L124 · async
- `requireFaculty(db, userId, role, label, field=)` L149 · async
- `reassign(actor, id, {role,facultyId,reason})` L156 · async
- `transferPending(db, actor, level, previousId=)` L173 · async
- `expireOutpasses({…}=)` L196 · async
- `blockedApplications(db=)` L214 · async

### server/src/modules/outpass/outpass.audit.js
- `audit(db, actor, action, {…}=)` L12 · async
- `auditConfig(db, actor, action, {entityType,entityId,entityLabel,previous,next})` L22 · async
- `listAudit(query)` L27 · async

### server/src/modules/outpass/outpass.calendar.js
- `listRules(query=)` L17 · async
- `monthView(month)` L35 · async
- `saveRule(actor, id, input)` L54 · async
- `removeRule(actor, id)` L80 · async

### server/src/modules/outpass/outpass.constants.js
- `PENDING_STATUSES()` L2 · const
- `REJECTED_STATUSES()` L3 · const
- `OUTPASS_STATUSES()` L4 · const
- `STATUS_LABELS()` L8 · const
- `DONE_STAGE()` L28 · const
- `LEVELS()` L35 · const
- `FACULTY_LEVELS()` L43 · const
- `WARDEN_LEVEL()` L44 · const
- `levelForRole(role)` L45
- `levelForKey(key)` L46
- `WARDEN_TYPE()` L49 · const

### server/src/modules/outpass/outpass.document.js
- `renderOutpassPdf(o, approvals, {reference,generatedAt,watermark})` L27
- `generateDocument(actor, id)` L139 · async
- `downloadDocument(actor, viewer, id)` L190 · async
- `openAttachment(viewer, id, attachmentId)` L213 · async

### server/src/modules/outpass/outpass.insights.js
- `summary(viewer, query=)` L28 · async
- `dashboard(viewer)` L53 · async
- `listStudents(viewer, query)` L78 · async
- `listDepartments(viewer)` L118 · async
- `analytics(viewer, query)` L141 · async
- `filterOptions(viewer)` L188 · async

### server/src/modules/outpass/outpass.notify.js
- `activeWardens(db, outpass)` L37 · async
- `awaitingApproval(db, outpass, level, approverId)` L48
- `stageApproved(db, outpass, level, next)` L59
- `rejected(db, outpass, level, remarks)` L68
- `finallyApproved(db, outpass, approvals)` L77
- `generated(db, outpass, {informWarden})` L86 · async
- `cancelled(db, outpass, level, approverId)` L101
- `revoked(db, outpass, reason)` L109 · async
- `missingAssignment(db, student_, problems, day)` L118

### server/src/modules/outpass/outpass.query.js
- `filterSql(query, add)` L10
- `scopedQuery(viewer, query, add)` L36
- `toDto(row, viewer)` L68
- `listOutpasses(viewer, query)` L130 · async
- `requireVisible(viewer, id, db=)` L150 · async
- `getOutpass(viewer, id)` L160 · async
- `timelineOf(row, doc)` L206
- `studentBase(viewer, add, scopeSql)` L240

### server/src/modules/outpass/outpass.reports.js
- `MAX_ROWS()` L21 · const
- `REPORTS()` L25 · const
- `reportTypesFor(role)` L45
- `buildReport(viewer, type, rawQuery, {…}=)` L127 · async
- `renderReport(report, format)` L257 · async
- `exportReport(actor, viewer, type, format, query)` L262 · async
- `nextRun(schedule, after=)` L272
- `completedPeriod(frequency, at)` L281
- `recipientOptions()` L297 · async
- `listSchedules()` L311 · async
- `saveSchedule(actor, id, input)` L327 · async
- `deleteSchedule(actor, id)` L360 · async
- `queueScheduledReports(now=)` L369 · async
- `sendScheduledReports({…}=)` L392 · async
- `retryDelivery(actor, id)` L432 · async

### server/src/modules/outpass/outpass.routes.js
- `outpassRouter()` L64 · const
- `undefined()` L135 · const
- `wardenRouter()` L138 · const
- `outpassAdminRouter()` L156 · const

### server/src/modules/outpass/outpass.student.service.js
- `currentPolicy(db=)` L16 · async
- `formOptions(studentId)` L26 · async
- `parseLocal(value)` L49
- `saveApplication(actor, input, files, draftId=)` L87 · async
- `previewWorkflow({date,requestType})` L245 · async
- `deleteDraft(actor, id)` L255 · async

### server/src/modules/outpass/outpass.validation.js
- `applicationSchema()` L18 · const
- `filterSchema()` L44 · const
- `listSchema()` L45 · const
- `studentsSchema()` L53 · const
- `reportParams()` L57 · const
- `reportSchema()` L58 · const
- `attachmentParams()` L59 · const
- `approveSchema()` L61 · const
- `rejectSchema()` L62 · const
- `cancelSchema()` L63 · const
- `revokeSchema()` L64 · const
- `reassignSchema()` L65 · const
- `schoolSchema()` L70 · const
- `schoolPatchSchema()` L71 · const
- `assignmentListSchema()` L73 · const
- `assignmentSchema()` L74 · const
- `assignmentPatchSchema()` L80 · const
- `typeSchema()` L87 · const
- `typePatchSchema()` L88 · const
- `policySchema()` L89 · const
- `calendarSchema()` L97 · const
- `calendarListSchema()` L114 · const
- `calendarMonthSchema()` L118 · const
- `scheduleSchema()` L124 · const
- `schedulePatchSchema()` L129 · const
- `auditSchema()` L130 · const
- `previewSchema()` L134 · const

### server/src/modules/outpass/outpass.warden.service.js
- `listNotices(userId, query)` L11 · async
- `markNotice(actor, notificationId, {acknowledge})` L37 · async

### server/src/modules/outpass/outpass.workflow.js
- `WORKFLOWS()` L10 · const
- `DAY_TYPES()` L16 · const
- `dayTypeOf(date, db=)` L23 · async
- `buildWorkflow({requestType,dayType,emergencyRoles})` L44
- `requiredRoles(plan)` L62
- `assertCanDecide(outpass, rows, role, actorId)` L65
- `nextStage(rows, mine)` L84

### server/src/modules/qr-codes/qrCodes.repository.js
- `findByTokenWithRoom(token, db=)` L18 · async
- `findRoomInHostel(hostelId, blockCode, roomNumber, db=)` L30 · async
- `isRoomUsable(row)` L42
- `isUsable(row)` L53
- `recordScan(qrId, db=)` L57 · async
- `toRoomSummary(row)` L62
- `findHostelQrByToken(token, db=)` L76 · async
- `isHostelQrUsable(row)` L89
- `recordHostelScan(qrId, db=)` L93 · async
- `hostelRoomChoices(hostelId, db=)` L101 · async

### server/src/modules/qr-codes/qrPlacement.js
- `qrInvalid()` L4
- `resolvePlacement({qrToken,hostelQrToken,blockCode,roomNumber})` L17 · async

### server/src/modules/registration/identityVerification.js
- `VERIFICATION_METHOD()` L20 · const
- `assertMatchesRegistry(entry, details)` L26
- `hashCode(verificationId, code)` L57
- `codeMatches(verificationId, code, storedHash)` L61
- `newCode()` L67
- `deliverCode({email,fullName,code,roomLabel})` L71 · async

### server/src/modules/registration/registration.controller.js
- `resolveQr(req, res)` L6 · async
- `resolveHostelQr(req, res)` L10 · async
- `start(req, res)` L14 · async
- `resend(req, res)` L19 · async
- `complete(req, res)` L24 · async

### server/src/modules/registration/registration.repository.js
- `OTP_PURPOSE()` L3 · const
- `countRecentOtps(subjectRef, withinMinutes, db=)` L5 · async
- `closeOpenOtps(subjectRef, db=)` L15 · async
- `createOtp({id,destination,subjectRef,codeHash,expiresAt,ip}, db=)` L22 · async
- `findOtp(id, db=)` L32 · async
- `claimAttempt(id, db=)` L41 · async
- `lockOtp(id, db)` L51 · async
- `markOtpConsumed(id, db)` L59 · async
- `replaceOtpCode(id, {codeHash,expiresAt}, db=)` L63 · async

### server/src/modules/registration/registration.service.js
- `resolveQrCode(token)` L53 · async
- `resolveHostelQrCode(token)` L61 · async
- `startRegistration(input, meta)` L87 · async
- `resendCode({verificationId})` L142 · async
- `completeRegistration({verificationId,code,password}, meta)` L172 · async

### server/src/modules/registration/registration.validation.js
- `qrTokenSchema()` L4 · const
- `qrParamsSchema()` L9 · const
- `placementFields()` L17 · const
- `requirePlacement(value, ctx)` L24
- `startRegistrationSchema()` L33 · const
- `resendSchema()` L55 · const
- `completeRegistrationSchema()` L59 · const

### server/src/modules/reports/reports.repository.js
- `summary(filters)` L31 · async
- `grouped(filters, dimension)` L54 · async
- `monthly(filters)` L80 · async
- `staffReport(filters)` L95 · async
- `overdueList(filters, limit=)` L122 · async
- `reopenedList(filters, limit=)` L138 · async
- `feedbackReport(filters)` L152 · async

### server/src/modules/reports/reports.service.js
- `getReport(filters)` L27 · async

### server/src/modules/rooms/rooms.admin.controller.js
- `list(req, res)` L9 · async
- `show(req, res)` L13 · async
- `create(req, res)` L16 · async
- `bulkCreate(req, res)` L20 · async
- `update(req, res)` L25 · async
- `assignStudent(req, res)` L28 · async
- `transferStudent(req, res)` L33 · async
- `vacateStudent(req, res)` L37 · async
- `listQr(req, res)` L43 · async
- `regenerateQr(req, res)` L47 · async
- `setQrStatus(req, res)` L52 · async
- `generateMissingQr(req, res)` L56 · async

### server/src/modules/rooms/rooms.admin.repository.js
- `listRooms({hostelId,blockId,floorId,search,occupancy,status})` L23 · async
- `findRoom(roomId, db=)` L56 · async
- `roomOccupants(roomId)` L61 · async
- `roomHistory(roomId)` L74 · async
- `insertRoom({blockId,floorId,roomNumber,capacity,notes}, db)` L90 · async
- `insertQrCode(roomId, token, generatedBy, version, db)` L98 · async
- `existingRoomNumbers(blockId, numbers, db)` L105 · async

### server/src/modules/rooms/rooms.admin.service.js
- `registrationUrl(token)` L16
- `toRoomDto(row)` L20
- `listRooms(query)` L63 · async
- `getRoom(roomId)` L69 · async
- `createRoom(actor, input)` L102 · async
- `createRoomsInBulk(actor, {floorId,prefix,from,to,capacity})` L125 · async
- `updateRoom(actor, roomId, input)` L152 · async
- `assignStudent(actor, roomId, {studentId,notes})` L208 · async
- `transferStudent(actor, studentId, {roomId,notes})` L231 · async
- `vacateStudent(actor, studentId, {notes})` L252 · async
- `listQrCodes(query)` L275 · async
- `regenerateQr(actor, roomId)` L280 · async
- `setQrStatus(actor, roomId, {status})` L303 · async
- `generateMissingQrCodes(actor)` L321 · async

### server/src/modules/rooms/rooms.admin.validation.js
- `listRoomsSchema()` L12 · const
- `createRoomSchema()` L23 · const
- `bulkRoomsSchema()` L30 · const
- `updateRoomSchema()` L38 · const
- `assignStudentSchema()` L46 · const
- `transferSchema()` L51 · const
- `vacateSchema()` L56 · const
- `qrStatusSchema()` L58 · const

### server/src/modules/rooms/rooms.repository.js
- `lockRoomForAssignment(roomId, db, {…}=)` L9 · async
- `findCurrentAssignment(studentId, db=)` L25 · async
- `createAssignment({studentId,roomId,source,assignedBy,notes}, db)` L33 · async

### server/src/modules/settings/settings.admin.service.js
- `getSettings()` L32 · async
- `updateSettings(actor, input)` L37 · async

### server/src/modules/settings/settings.service.js
- `DEFAULTS()` L12 · const
- `getSetting(key, db=)` L59 · async
- `clearSettingsCache()` L74
- `saveSetting(db, key, value, description, actorId)` L79 · async
- `getSlaHours()` L87 · async
- `getMaxComplaintImages()` L91 · async
- `getAutoCloseSettings()` L96
- `getReportSchedule()` L97
- `getAnalyticsSettings()` L98
- `getStudentImportSettings()` L99
- `getEmailEvents()` L100
- `getStudentLifecycleSettings()` L101
- `getReopenWindowDays()` L103 · async
- `getStaffSpecializations()` L108 · async

### server/src/modules/staff/staff.controller.js
- `list(req, res)` L5 · async
- `show(req, res)` L10 · async
- `create(req, res)` L14 · async
- `update(req, res)` L19 · async
- `setStatus(req, res)` L25 · async
- `resetPassword(req, res)` L30 · async

### server/src/modules/staff/staff.repository.js
- `findActiveStaffMember(staffId, db=)` L6 · async
- `listStaff({search,categoryId,departmentId,hostelId,status,availability})` L36 · async
- `findStaff(staffId, db=)` L61 · async
- `staffPerformance(staffId)` L66 · async
- `insertStaff({userId,staffCode,categoryId,departmentId,department,hostelId}, db)` L80 · async
- `updateStaff(staffId, fields, db)` L88 · async
- `findActiveDepartment(id, db=)` L114 · async
- `findCategoryDepartment(categoryId, db=)` L119 · async
- `setActive(userId, isActive, db)` L128 · async
- `blockBelongsToHostel(blockId, hostelId, db=)` L132 · async

### server/src/modules/staff/staff.service.js
- `listStaff(query)` L87 · async
- `getStaffProfile(staffId)` L99 · async
- `createStaff(actor, input)` L119 · async
- `updateStaff(actor, staffId, input)` L149 · async
- `setStaffStatus(actor, staffId, {isActive})` L173 · async
- `resetStaffPassword(actor, staffId, {password})` L191 · async

### server/src/modules/staff/staff.validation.js
- `AVAILABILITY()` L12 · const
- `createStaffSchema()` L43 · const
- `updateStaffSchema()` L50 · const
- `staffStatusSchema()` L52 · const
- `resetPasswordSchema()` L54 · const
- `listStaffSchema()` L58 · const

### server/src/modules/student-import/import.fields.js
- `FIELDS()` L6 · const
- `ROLL_NUMBER_ALIASES()` L46 · const
- `FIELD_BY_KEY()` L48 · const
- `REQUIRED_FIELDS()` L49 · const
- `SENSITIVE_FIELDS()` L51 · const
- `TEMPLATE_COLUMNS()` L53 · const

### server/src/modules/student-import/import.mapping.js
- `normaliseHeader(header)` L13
- `aliasDictionary({…}=)` L29
- `similarity(a, b)` L37
- `sampleWarnings(field, samples)` L61
- `autoMap(columns, options=)` L87
- `applyManualMapping(current, choices, headers=, options=)` L151
- `checkMapping(mapping, populatedIndexes=, provided=)` L199
- `finalFieldColumns(mapping)` L228

### server/src/modules/student-import/import.normalize.js
- `textCell(value)` L15
- `cellText(cell)` L18
- `inspect(cell)` L29
- `normaliseName(cell)` L65
- `normaliseIdentifier(cell)` L84
- `normaliseEmail(cell)` L113
- `normalisePhone(cell)` L129
- `normaliseAcademicYear(cell)` L157
- `normaliseDate(cell)` L189
- `normaliseGraduation(cell, {…}=)` L222
- `normaliseText(cell, {…}=)` L235
- `normaliseLocation(cell)` L246
- `normaliseRoom(cell)` L251
- `normaliseSection(cell)` L268
- `normaliseFloor(cell)` L277
- `NORMALISERS()` L288 · const

### server/src/modules/student-import/import.parse.js
- `detectFileType(buffer, originalName=)` L46
- `readWorkbook(buffer, fileType, {maxRows})` L111
- `listSheets(workbook)` L145
- `defaultSheet(sheets)` L154
- `extractSheet(workbook, sheetName, {headerRow,maxRows,rollNumberIsRegisterNumber})` L177

### server/src/modules/student-import/import.service.js
- `HARD_MAX_FILE_MB()` L28 · const
- `HARD_MAX_ROWS()` L29 · const
- `getImportSettings()` L34 · async
- `updateImportSettings(actor, input)` L43 · async
- `getSession(id)` L127 · async
- `listSessions(query)` L133 · async
- `createSession(actor, file, {…}=)` L179 · async
- `selectSheet(actor, id, {sheetName,headerRow})` L214 · async
- `saveMapping(actor, id, {choices,duplicateMode})` L235 · async
- `runValidation(session, db)` L274 · async
- `validateSession(id)` L314 · async
- `listRows(id, query)` L338 · async
- `updateRow(actor, id, rowId, {overrides,excluded,approve})` L376 · async
- `resetRow(actor, id, rowId)` L402 · async
- `confirmImport(actor, id, {importMode,idempotencyKey})` L432 · async
- `processPendingImports({…}=)` L476 · async
- `cancelImport(actor, id)` L697 · async
- `retryImport(actor, id)` L711 · async
- `rollbackImport(actor, id, {reason})` L735 · async
- `errorReportRows(id)` L763 · async
- `summaryReportRows(id)` L779 · async
- `maintainImports()` L795 · async

### server/src/modules/student-import/import.template.js
- `buildTemplate({withSamples})` L73 · async

### server/src/modules/student-import/import.validate.js
- `ROSTER_UNREGISTERED()` L13 · const
- `deptKey(s)` L15
- `loadReferences(db)` L20 · async
- `roomLabel(room)` L65
- `resolveDepartment(text, departments)` L68
- `resolveFaculty(text, role, refs)` L87
- `resolveLocation({hostel,block,floor,room_number}, refs, {…}=)` L191
- `loadIdentities(db, registerNumbers, emails)` L248 · async
- `normaliseRow(row, columns, settings, defaults=)` L278
- `validateRows({rows,columns,headers,mode,settings,refs})` L325
- `BLOCKING_STATUSES()` L486 · const
- `summarise(rows)` L489

### server/src/modules/students/students.admin.routes.js
- `manageStudentsRouter()` L97 · const

### server/src/modules/students/students.admin.service.js
- `listStudents(query, scope=)` L87 · async
- `getStudent(studentId, scope=)` L91 · async

### server/src/modules/students/students.controller.js
- `updateProfile(req, res)` L4 · async
- `linkRoom(req, res)` L9 · async

### server/src/modules/students/students.directory.service.js
- `DIRECTORY_CTE()` L31 · const
- `toDirectoryDto(row)` L85
- `directoryWhere(query, scope, add)` L132
- `listDirectory(query, scope=, {…}=)` L174 · async
- `directorySummary(scope=)` L196 · async
- `rethrowAcademic(err)` L298
- `lockRoomWithBed(db, roomId, {…}=)` L311 · async
- `getRosterStudent(registryId, scope=)` L355 · async
- `createStudent(actor, input)` L389 · async
- `updateRosterStudent(actor, registryId, input)` L426 · async
- `setRosterStatus(actor, registryId, {active,reason})` L457 · async
- `updateAccountStudent(actor, userId, input)` L487 · async
- `formOptions()` L550 · async
- `roomOptions({blockId,floorId})` L571 · async
- `saveAcademicDepartment(actor, id, input)` L591 · async

### server/src/modules/students/students.lifecycle.service.js
- `ACADEMIC_STATUSES()` L24 · const
- `ACCOUNT_STATUSES()` L25 · const
- `deactivateStudent(actor, studentId, input)` L120 · async
- `reactivateStudent(actor, studentId, {reason,academicStatus})` L129 · async
- `setAccountStatus(actor, studentId, {status,reason})` L167 · async
- `updateAcademicRecord(actor, studentId, input)` L199 · async
- `previewBulkDeactivation(input)` L273 · async
- `bulkDeactivate(actor, {studentIds,reason,academicStatus})` L322 · async
- `recommendDeactivation(actor, scope, studentId, {reason,academicStatus})` L347 · async
- `listDeactivationRequests(query)` L395 · async
- `decideDeactivationRequest(actor, requestId, {decision,note})` L429 · async
- `getLifecycle(studentId)` L460 · async
- `runGraduationCheck()` L522 · async

### server/src/modules/students/students.reports.service.js
- `STUDENT_REPORTS()` L12 · const
- `buildStudentReport(report, query, scope)` L70 · async
- `exportStudentReport(actor, {format,report,…}, scope)` L135 · async

### server/src/modules/students/students.repository.js
- `findRegistryEntry(registerNumber, db=)` L5 · async
- `listRegistryDepartments(db=)` L15 · async
- `listRegistryDepartmentSchools(db=)` L23 · async
- `registerNumberTaken(registerNumber, db=)` L36 · async
- `createStudent({userId,registerNumber,department,academicYear,registryId,verificationMethod}, db)` L41 · async
- `allocatedRoomLabel(roomId, db=)` L66 · async

### server/src/modules/students/students.service.js
- `updateProfile(studentId, {mobile})` L10 · async
- `linkRoomByQr(studentId, placementInput)` L20 · async

### server/src/modules/students/students.validation.js
- `updateProfileSchema()` L5 · const
- `linkRoomSchema()` L7 · const

### server/src/modules/users/users.mapper.js
- `toUserProfile(row)` L6

### server/src/modules/users/users.repository.js
- `findLoginCandidate(identifier, db=)` L9 · async
- `recordFailedLogin(userId, {maxAttempts,lockMinutes}, db=)` L38 · async
- `recordSuccessfulLogin(userId, db=)` L61 · async
- `emailInUse(email, db=)` L70 · async
- `createUser({role,fullName,email,mobile,passwordHash,mustChangePassword}, db)` L75 · async
- `updateMobile(userId, mobile, db=)` L85 · async
- `findAuthState(userId, db=)` L89 · async
- `findPasswordHash(userId, db=)` L97 · async
- `updatePassword(userId, passwordHash, {…}=, db=)` L105 · async
- `findProfileById(userId, db=)` L120 · async

### server/src/modules/users/users.service.js
- `getUserProfile(userId, db)` L5 · async

### server/src/utils/ApiError.js
- `ApiError()` L20 · class

### server/src/utils/csv.js
- `toCsv(headers, rows)` L14
- `sendCsv(res, filename, csv)` L18

### server/src/utils/dbErrors.js
- `rethrowUnique(err, constraints)` L8

### server/src/utils/imageTypes.js
- `detectImageType(buffer)` L7
- `ALLOWED_IMAGE_TYPES()` L22 · const

### server/src/utils/logger.js
- `logger()` L18 · const

### server/src/utils/mask.js
- `maskEmail(email)` L2
- `normalizeName(name=)` L11

### server/src/utils/password.js
- `hashPassword(plain)` L4
- `verifyPassword(plain, hash)` L8
- `equaliseLoginTiming(plain)` L18 · async

### server/src/utils/request.js
- `getRequestMeta(req)` L2
- `actorFrom(req)` L10
- `pagination(query, defaultSize=)` L15
- `pageMeta({page,pageSize}, total)` L21
- `likePattern(term)` L26

### server/src/utils/response.js
- `sendSuccess(res, data=, {…}=)` L5
- `sendCreated(res, data, options=)` L12
- `sendNoContent(res)` L16

### server/src/utils/signedUrl.js
- `signFileUrl(kind, id, ttlMinutes=)` L13
- `verifyFileSignature(kind, id, exp, sig)` L19

### server/src/utils/tableExport.js
- `exportTable(format, {title,subtitle,headers,rows,fileBase})` L14 · async
- `sendExport(res, {buffer,contentType,fileName})` L94

### server/src/utils/time.js
- `zonedParts(date=, timeZone=)` L4
- `dayStartSql(placeholder)` L28
- `dayEndSql(placeholder)` L30
- `localSql(expression)` L32
- `todayIso(timeZone=)` L39
- `monthPeriod(year, month)` L45
- `previousMonthPeriod(now=, timeZone=)` L50
- `previousPeriod(start, end)` L56
- `formatInstitutionDateTime(value, timeZone=)` L69
- `formatInstitutionDate(value, timeZone=)` L81
- `addDaysIso(iso, days)` L90
- `isoWeekday(iso)` L96
- `zonedWallTimeToUtc(year, month, day, hour=, minute=, timeZone=)` L102
- `zonedIsoDate(date=, timeZone=)` L119

### server/src/utils/tokens.js
- `signAccessToken({userId,role,sessionId})` L9
- `verifyAccessToken(token)` L20
- `generateToken(bytes=)` L30
- `hashToken(token)` L35
- `generateTempPassword()` L40
- `generateNumericCode(length=)` L48

### server/src/utils/validators.js
- `passwordSchema()` L4 · const
- `emailSchema()` L11 · const
- `mobileSchema()` L17 · const
- `idParamSchema()` L23 · const
- `optionalId()` L27 · const
- `csvEnum(allowed)` L30
- `dateString()` L37 · const
- `booleanString()` L42 · const
- `paginationSchema()` L47 · const
- `requiredText(label, min, max)` L52
- `patchText(max)` L60
- `optionalText(max)` L69

### server/scripts/print-accounts.js
- `printAccounts(accounts)` L2

### client/src/App.jsx
- `App()` L7 ·  default

### client/src/api/admin.api.js
- `adminApi()` L17 · const

### client/src/api/auth.api.js
- `authApi()` L3 · const

### client/src/api/console.api.js
- `consoleApi(role)` L13

### client/src/api/http.js
- `tokenStore()` L14 · const
- `onSessionExpired(listener)` L25
- `http()` L30 · const
- `refreshSession()` L43
- `unwrap(response)` L91
- `unwrapList(response)` L94
- `cleanParams(params=)` L97
- `toFormData(fields=, files=)` L102

### client/src/api/notifications.api.js
- `notificationsApi()` L3 · const

### client/src/api/outpass.api.js
- `applicationForm(values, files=)` L34
- `outpassApiFor(role)` L64
- `outpassApi()` L78 · const
- `wardenNoticeApi()` L90 · const
- `deanApi()` L96 · const
- `outpassAdminApi()` L103 · const
- `workflowPreview(date, requestType, options)` L127

### client/src/api/registration.api.js
- `registrationApi()` L3 · const

### client/src/api/reports.api.js
- `reportsApi()` L17 · const

### client/src/api/staff.api.js
- `staffApi()` L3 · const

### client/src/api/student.api.js
- `studentApi()` L3 · const

### client/src/components/ErrorBoundary.jsx
- `ErrorBoundary()` L5 · class

### client/src/components/charts/BarList.jsx
- `MAGNITUDE_COLOR()` L5 · const
- `BarList({data,valueKey,labelKey,seriesName,color,labelWidth})` L11 ·  default

### client/src/components/charts/ChartTooltip.jsx
- `ChartTooltip({active,payload,label,labelFormatter,valueFormatter})` L2 ·  default

### client/src/components/charts/TrendChart.jsx
- `TrendChart({data,height})` L17 ·  default

### client/src/components/charts/WorkloadChart.jsx
- `WorkloadChart({data})` L13 ·  default

### client/src/components/complaints/AssignmentCard.jsx
- `AssignmentCard({assignment,emptyText,showContact})` L18 ·  default

### client/src/components/complaints/CategoryIcon.jsx
- `CategoryIcon({icon,className})` L4 ·  default

### client/src/components/complaints/ComplaintCardList.jsx
- `ComplaintCardList({items,loading,linkTo,showStudent,showStaff,dateField})` L17 ·  default

### client/src/components/complaints/ComplaintDetailsCard.jsx
- `ComplaintDetailsCard({complaint,showStudent,showContact})` L8 ·  default

### client/src/components/complaints/ComplaintHeader.jsx
- `ComplaintHeader({complaint,actions})` L10 ·  default

### client/src/components/complaints/ComplaintProgress.jsx
- `ComplaintProgress({status,timeline})` L12 ·  default

### client/src/components/complaints/ComplaintTimeline.jsx
- `ComplaintTimeline({entries})` L26 ·  default

### client/src/components/complaints/ImageUploader.jsx
- `ImageUploader({items,onChange,maxFiles,maxSizeMb,allowedTypes,error})` L16 ·  default

### client/src/components/complaints/PhotoGrid.jsx
- `PhotoGrid({images,emptyText})` L7 ·  default

### client/src/components/complaints/PriorityBadge.jsx
- `PriorityBadge({priority,size})` L4 ·  default

### client/src/components/complaints/PriorityPicker.jsx
- `PriorityPicker({value,onChange,error,name,labelledBy})` L15 ·  default

### client/src/components/complaints/RemarksList.jsx
- `RemarksList({remarks,showVisibility,emptyText})` L8 ·  default

### client/src/components/complaints/ReopenHistoryCard.jsx
- `ReopenHistoryCard({complaint})` L8 ·  default

### client/src/components/complaints/StatusBadge.jsx
- `StatusBadge({status,size})` L4 ·  default

### client/src/components/complaints/StatusOverview.jsx
- `StatusOverview({counts})` L8 ·  default

### client/src/components/complaints/categoryIcons.js
- `CATEGORY_ICONS()` L31 · const

### client/src/components/dashboard/StatCard.jsx
- `StatCard({label,value,icon,tone,hint,to})` L22 ·  default

### client/src/components/notifications/NotificationBell.jsx
- `NotificationBell({role})` L12 ·  default

### client/src/components/notifications/NotificationItem.jsx
- `NotificationItem({notification,onOpen,compact})` L5 ·  default

### client/src/components/notifications/notificationStyle.js
- `notificationStyle(type=)` L20

### client/src/components/qr/QrCodeImage.jsx
- `QrCodeImage({value,size,className,alt})` L6 ·  default

### client/src/components/qr/QrPrintSheet.jsx
- `QrPrintSheet({posters,onDone})` L12 ·  default

### client/src/components/ui/Alert.jsx
- `Alert({tone,title,children,className,action})` L11 ·  default

### client/src/components/ui/Avatar.jsx
- `Avatar({name,size,className})` L27 ·  default

### client/src/components/ui/Badge.jsx
- `Badge({tone,dot,pulse,size,className,children})` L41 ·  default

### client/src/components/ui/Button.jsx
- `Button({variant,size,loading,disabled,leftIcon,rightIcon})` L31 ·  default

### client/src/components/ui/Card.jsx
- `Card({className,children,…})` L3
- `CardHeader({title,description,action,icon,className})` L11
- `CardBody({className,children})` L30
- `CardFooter({className,children})` L34

### client/src/components/ui/ConfirmDialog.jsx
- `ConfirmDialog({open,onClose,onConfirm,title,message,confirmLabel})` L16 ·  default

### client/src/components/ui/CopyButton.jsx
- `CopyButton({text,label,className})` L22 ·  default

### client/src/components/ui/DataTable.jsx
- `DataTable({columns,data,rowKey,loading,error,onRetry})` L23 ·  default

### client/src/components/ui/DescriptionList.jsx
- `DescriptionList({items,columns,className})` L7 ·  default

### client/src/components/ui/Dropdown.jsx
- `Dropdown({trigger,triggerLabel,align,className,menuClassName,children})` L8
- `DropdownItem({to,onClick,icon,tone,children})` L61
- `DropdownLabel({children})` L92
- `DropdownSeparator()` L96

### client/src/components/ui/EmptyState.jsx
- `EmptyState({icon,title,description,action,className,compact})` L4 ·  default

### client/src/components/ui/ErrorState.jsx
- `ErrorState({title,message,onRetry,className,compact})` L5 ·  default

### client/src/components/ui/FilterBar.jsx
- `FilterBar({children,onClear,activeCount,className})` L6
- `FilterSelect({label,value,onChange,options,allLabel,className})` L32
- `DateInput({label,value,onChange,className})` L48

### client/src/components/ui/FormField.jsx
- `FormField({label,htmlFor,error,hint,required,labelAction})` L8 ·  default

### client/src/components/ui/ImageViewer.jsx
- `ImageViewer({images,index,onIndexChange,onClose})` L5 ·  default

### client/src/components/ui/Input.jsx
- `Input({className,error,leftIcon,rightElement,ref,…})` L8 ·  default

### client/src/components/ui/Logo.jsx
- `Logo({tone,compact,className})` L4 ·  default

### client/src/components/ui/Modal.jsx
- `Modal({open,…})` L35 ·  default

### client/src/components/ui/OtpInput.jsx
- `OtpInput({value,onChange,length,error,disabled,autoFocus})` L9 ·  default

### client/src/components/ui/PageHeader.jsx
- `PageHeader({eyebrow,title,description,actions})` L1 ·  default

### client/src/components/ui/PageLoader.jsx
- `PageLoader({label,fullScreen})` L4 ·  default

### client/src/components/ui/Pagination.jsx
- `Pagination({page,pageSize,total,onPageChange,className})` L22 ·  default

### client/src/components/ui/PasswordInput.jsx
- `PasswordInput({showIcon,…})` L5 ·  default

### client/src/components/ui/ReasonDialog.jsx
- `ReasonDialog({open,onClose,onSubmit,title,description,label})` L13 ·  default

### client/src/components/ui/SearchBar.jsx
- `SearchBar({value,onSearch,placeholder,delay,className,label})` L11 ·  default

### client/src/components/ui/Select.jsx
- `Select({options,placeholder,error,className,ref,…})` L8 ·  default

### client/src/components/ui/Skeleton.jsx
- `Skeleton({className})` L3 ·  default

### client/src/components/ui/Spinner.jsx
- `Spinner({className,label})` L4 ·  default

### client/src/components/ui/StarRating.jsx
- `Stars({value,size,className})` L8
- `StarRating({value,onChange,name,error})` L23 ·  default

### client/src/components/ui/Switch.jsx
- `Switch({checked,onChange,label,disabled,size})` L3 ·  default

### client/src/components/ui/Tabs.jsx
- `Tabs({tabs,value,onChange,className,ariaLabel})` L7 ·  default

### client/src/components/ui/Textarea.jsx
- `Textarea({className,error,rows,maxLength,value,showCount})` L4 ·  default

### client/src/components/ui/formStyles.js
- `fieldBase()` L1 · const
- `fieldError()` L6 · const

### client/src/config/navigation.js
- `NAV_GROUPS()` L58 · const
- `NAVIGATION()` L139 · const

### client/src/constants/complaints.js
- `COMPLAINT_STATUS()` L3 · const
- `PRIORITY_OPTIONS()` L20 · const
- `STATUS_GROUPS()` L33 · const
- `PRIORITY()` L40 · const
- `PRIORITY_SELECT()` L47 · const
- `LIFECYCLE_STEPS()` L50 · const
- `STATUS_FILTER_OPTIONS()` L63 · const
- `STUDENT_STATUS_FILTERS()` L77 · const
- `REMARK_VISIBILITY()` L85 · const
- `ROLE_LABELS()` L91 · const
- `DEPARTMENT_KINDS()` L101 · const
- `ACADEMIC_STATUS()` L111 · const
- `ACCOUNT_STATUS()` L119 · const

### client/src/constants/pagination.js
- `DEFAULT_PAGE_SIZE()` L2 · const

### client/src/constants/roles.js
- `ROLES()` L1 · const
- `CONSOLE_ROLES()` L15 · const
- `ACADEMIC_ROLES()` L17 · const
- `MANAGED_ROLES()` L19 · const
- `isConsoleRole(role)` L20
- `ROLE_META()` L22 · const
- `portalOf(role)` L36
- `consoleApiBase(role)` L39
- `STAFF_AVAILABILITY()` L41 · const
- `getPostLoginPath(user, from)` L49

### client/src/context/AuthProvider.jsx
- `AuthProvider({children})` L6 ·  default

### client/src/context/ToastProvider.jsx
- `ToastProvider({children})` L16 ·  default

### client/src/context/auth-context.js
- `AuthContext()` L17 · const

### client/src/context/toast-context.js
- `ToastContext()` L16 · const

### client/src/features/academic/AcademicCascade.jsx
- `AcademicCascade({options,value,onChange,yearKey,yearPlaceholder,show})` L12 ·  default

### client/src/features/academic/AcademicDashboardPage.jsx
- `AcademicDashboardPage()` L26 ·  default

### client/src/features/academic/AcademicHierarchyPage.jsx
- `AcademicHierarchyPage()` L54 ·  default

### client/src/features/academic/AcademicListPage.jsx
- `AcademicListPage()` L334 ·  default

### client/src/features/academic/AcademicStructurePage.jsx
- `AcademicStructurePage()` L5 ·  default

### client/src/features/academic/ClassDetailPage.jsx
- `ClassDetailPage()` L127 ·  default

### client/src/features/academic/PromotionPage.jsx
- `PromotionPage()` L27 ·  default

### client/src/features/academic/StudentAllocationPage.jsx
- `StudentAllocationPage()` L31 ·  default

### client/src/features/academic/academicMeta.js
- `ENTITY_TABS()` L2 · const
- `ENTITY_FILTERS()` L12 · const
- `LEVELS()` L18 · const
- `YEAR_OPTIONS()` L19 · const
- `entityBody(entity, v)` L24
- `cascade(o, v)` L57
- `studentsLink(role, base, params)` L73

### client/src/features/account/components/ChangePasswordForm.jsx
- `ChangePasswordForm({submitLabel,currentPasswordLabel,onSuccess})` L15 ·  default

### client/src/features/account/components/EditMobileModal.jsx
- `EditMobileModal({open,onClose,currentMobile})` L14 ·  default

### client/src/features/account/components/PasswordRequirements.jsx
- `PasswordRequirements({value,id})` L5 ·  default

### client/src/features/account/pages/ProfilePage.jsx
- `ProfilePage()` L116 ·  default

### client/src/features/account/passwordRules.js
- `PASSWORD_RULES()` L3 · const
- `passwordError(value)` L12

### client/src/features/admin/components/AcademicDepartmentsDialog.jsx
- `AcademicDepartmentsDialog({open,onClose,startAdding})` L24 ·  default

### client/src/features/admin/components/AdminRemarkForm.jsx
- `AdminRemarkForm({complaintId,onAdded})` L11 ·  default

### client/src/features/admin/components/AssignDialog.jsx
- `AssignDialog({open,onClose,complaint,staff,onAssigned})` L15 ·  default

### client/src/features/admin/components/BulkDeactivationDialog.jsx
- `BulkDeactivationDialog({open,hostels,onClose,onDone})` L26 ·  default

### client/src/features/admin/components/EntityFormModal.jsx
- `EntityFormModal({open,onClose,title,description,initialValues,onSubmit})` L12 ·  default

### client/src/features/admin/components/ForwardDialog.jsx
- `ForwardDialog({open,complaint,departments,supervisors,onClose,onForwarded})` L16 ·  default

### client/src/features/admin/components/HostelFormModal.jsx
- `HostelFormModal({hostel,onClose,onSubmit})` L13 ·  default

### client/src/features/admin/components/ManagementUserFormModal.jsx
- `ManagementUserFormModal({open,user,defaultRole,fixedRole,hostels,departments})` L65 ·  default

### client/src/features/admin/components/OccupancyMeter.jsx
- `OccupancyMeter({occupied,capacity,className})` L4 ·  default

### client/src/features/admin/components/PolicySettings.jsx
- `PolicySettings({initial})` L78 ·  default

### client/src/features/admin/components/PriorityDialog.jsx
- `PriorityDialog({open,onClose,complaint,onChanged})` L11 ·  default

### client/src/features/admin/components/QrCard.jsx
- `QrCard({title,subtitle,qr,poster,name,printedAt})` L24 ·  default

### client/src/features/admin/components/ReportView.jsx
- `ReportView({report})` L77 ·  default

### client/src/features/admin/components/RoomPickerDialog.jsx
- `RoomPickerDialog({student,onClose,onTransferred})` L14 ·  default

### client/src/features/admin/components/StaffFormModal.jsx
- `StaffFormModal({staff,lookups,onClose,onSubmit})` L24 ·  default

### client/src/features/admin/components/StudentExportDialog.jsx
- `StudentExportDialog({open,onClose,filters})` L17 ·  default

### client/src/features/admin/components/StudentFormModal.jsx
- `StudentFormModal({open,mode,student,defaults,onClose,onSaved})` L43 ·  default

### client/src/features/admin/components/StudentLifecycleCard.jsx
- `StudentLifecycleCard({student,onChanged})` L38 ·  default

### client/src/features/admin/components/StudentPickerDialog.jsx
- `StudentPickerDialog({room,onClose,onAssigned})` L14 ·  default

### client/src/features/admin/components/TempPasswordDialog.jsx
- `TempPasswordDialog({open,onClose,name,loginId,password})` L8 ·  default

### client/src/features/admin/hooks/useLookups.js
- `useLookups(reloadKey=)` L5
- `toOptions(items=, label=)` L10

### client/src/features/admin/pages/AdminComplaintDetailPage.jsx
- `AdminComplaintDetailPage()` L129 ·  default

### client/src/features/admin/pages/AdminComplaintsPage.jsx
- `AdminComplaintsPage()` L127 ·  default

### client/src/features/admin/pages/AdminDashboard.jsx
- `AdminDashboard()` L45 ·  default

### client/src/features/admin/pages/AdminFeedbackPage.jsx
- `AdminFeedbackPage()` L22 ·  default

### client/src/features/admin/pages/AuditLogsPage.jsx
- `AuditLogsPage()` L51 ·  default

### client/src/features/admin/pages/CategoriesPage.jsx
- `CategoriesPage()` L51 ·  default

### client/src/features/admin/pages/DeactivationRequestsPage.jsx
- `DeactivationRequestsPage()` L25 ·  default

### client/src/features/admin/pages/DepartmentsPage.jsx
- `DepartmentsPage()` L29 ·  default

### client/src/features/admin/pages/EmailOutboxPage.jsx
- `EmailOutboxPage()` L56 ·  default

### client/src/features/admin/pages/HostelDetailPage.jsx
- `HostelDetailPage()` L50 ·  default

### client/src/features/admin/pages/HostelsPage.jsx
- `HostelsPage()` L20 ·  default

### client/src/features/admin/pages/LoginActivityPage.jsx
- `LoginActivityPage()` L27 ·  default

### client/src/features/admin/pages/MonthlyReportsPage.jsx
- `MonthlyReportsPage()` L61 ·  default

### client/src/features/admin/pages/QrCodesPage.jsx
- `QrCodesPage()` L23 ·  default

### client/src/features/admin/pages/ReportsPage.jsx
- `ReportsPage()` L74 ·  default

### client/src/features/admin/pages/RoomDetailPage.jsx
- `RoomDetailPage()` L28 ·  default

### client/src/features/admin/pages/RoomsPage.jsx
- `RoomsPage()` L60 ·  default

### client/src/features/admin/pages/RosterStudentPage.jsx
- `RosterStudentPage()` L28 ·  default

### client/src/features/admin/pages/SettingsPage.jsx
- `SettingsPage()` L79 ·  default

### client/src/features/admin/pages/StaffDetailPage.jsx
- `StaffDetailPage()` L25 ·  default

### client/src/features/admin/pages/StaffListPage.jsx
- `StaffListPage()` L82 ·  default

### client/src/features/admin/pages/StudentDetailPage.jsx
- `StudentDetailPage()` L26 ·  default

### client/src/features/admin/pages/StudentImportHistoryPage.jsx
- `StudentImportHistoryPage()` L22 ·  default

### client/src/features/admin/pages/StudentImportPage.jsx
- `StudentImportPage()` L59 ·  default

### client/src/features/admin/pages/StudentsPage.jsx
- `StudentsPage()` L70 ·  default

### client/src/features/admin/pages/UsersPage.jsx
- `UsersPage({role})` L51 ·  default

### client/src/features/admin/students/ImportPreview.jsx
- `ImportPreview({session,fields,editable,onSessionChange})` L56 ·  default

### client/src/features/admin/students/studentMeta.js
- `STUDENT_ACCOUNT_STATUS()` L4 · const
- `STUDENT_SOURCE()` L9 · const
- `IMPORT_STATUS()` L16 · const
- `ROW_STATUS()` L30 · const
- `STUDENT_REPORT_TYPES()` L46 · const
- `floorText(number)` L57
- `roomLabel(room)` L58
- `hostelRoomText(room)` L60
- `statusOptions(map)` L61

### client/src/features/auth/pages/ChangePasswordPage.jsx
- `ChangePasswordPage()` L11 ·  default

### client/src/features/auth/pages/ForgotPasswordPage.jsx
- `ForgotPasswordPage()` L11 ·  default

### client/src/features/auth/pages/LoginPage.jsx
- `LoginPage()` L13 ·  default

### client/src/features/auth/pages/ResetPasswordPage.jsx
- `ResetPasswordPage()` L14 ·  default

### client/src/features/errors/ForbiddenPage.jsx
- `ForbiddenPage()` L8 ·  default

### client/src/features/errors/NotFoundPage.jsx
- `NotFoundPage()` L9 ·  default

### client/src/features/errors/StatusPage.jsx
- `StatusPage({code,icon,title,message,actions})` L4 ·  default

### client/src/features/manage/pages/ManageDashboard.jsx
- `ManageDashboard()` L81 ·  default

### client/src/features/notifications/pages/NotificationsPage.jsx
- `NotificationsPage()` L21 ·  default

### client/src/features/outpass/admin/AssignmentsPage.jsx
- `AssignmentsPage()` L167 ·  default

### client/src/features/outpass/admin/OutpassAdminDashboard.jsx
- `OutpassAdminDashboard()` L34 ·  default

### client/src/features/outpass/admin/OutpassAuditPage.jsx
- `OutpassAuditPage()` L27 ·  default

### client/src/features/outpass/admin/OutpassPoliciesPage.jsx
- `OutpassPoliciesPage()` L130 ·  default

### client/src/features/outpass/admin/OutpassSchedulesPage.jsx
- `OutpassSchedulesPage()` L84 ·  default

### client/src/features/outpass/admin/Schools.jsx
- `Schools({startAdding,showAdd})` L16 ·  default

### client/src/features/outpass/admin/UniversityCalendarPage.jsx
- `UniversityCalendarPage()` L120 ·  default

### client/src/features/outpass/components/AdminActions.jsx
- `AdminActions({outpass,onChanged})` L55 ·  default

### client/src/features/outpass/components/AttachmentPicker.jsx
- `AttachmentPicker({id,files,existing,maxFiles,maxSizeMb,onChange})` L9 ·  default

### client/src/features/outpass/components/DecisionDialog.jsx
- `DecisionDialog({outpass,decision,onClose,onDone})` L6 ·  default

### client/src/features/outpass/components/DocumentActions.jsx
- `DocumentActions({outpass,onChanged,fullWidth})` L12 ·  default

### client/src/features/outpass/components/OutpassCharts.jsx
- `OutpassCharts({data,loading,error,onRetry,show})` L25 ·  default

### client/src/features/outpass/components/OutpassFilters.jsx
- `OutpassFilters({state,fixed,placeholder})` L25 ·  default

### client/src/features/outpass/components/OutpassTable.jsx
- `OutpassTable({onChanged,compact,…})` L46 ·  default

### client/src/features/outpass/components/OutpassUI.jsx
- `OutpassStatus({status,size})` L6
- `RequestKind({outpass,size})` L12
- `ApprovalCell({approval})` L23
- `NoticeStatus({notice})` L35
- `OutpassTimeline({steps,emailStatus})` L58
- `StudentCell({student})` L95
- `TwoLines({top,bottom})` L104

### client/src/features/outpass/outpassMeta.js
- `OUTPASS_STATUS()` L6 · const
- `APPROVAL_STATUS()` L24 · const
- `NOTICE_STATUS()` L34 · const
- `DOCUMENT_STATUS()` L41 · const
- `EMAIL_STATUS()` L42 · const
- `STAGES()` L45 · const
- `DAY_TYPE()` L52 · const
- `approveLabel(outpass)` L54
- `stageOf(role)` L55
- `YEARS()` L57 · const
- `toOptions(items=)` L58
- `statusOptions(values=)` L59
- `when(value)` L64
- `wallTime(value)` L66
- `withQuery(path, params=)` L69
- `figureLink(path, filters, own=)` L75
- `RECORD_FILTERS()` L81 · const
- `LIST_FILTERS()` L83 · const
- `useOutpassPortal()` L86

### client/src/features/outpass/pages/ApplyOutpassPage.jsx
- `ApplyOutpassPage()` L228 ·  default

### client/src/features/outpass/pages/DeanDepartmentsPage.jsx
- `DeanDepartmentsPage()` L20 ·  default

### client/src/features/outpass/pages/GenerateOutpassPage.jsx
- `GenerateOutpassPage()` L34 ·  default

### client/src/features/outpass/pages/OutpassAnalyticsPage.jsx
- `OutpassAnalyticsPage()` L10 ·  default

### client/src/features/outpass/pages/OutpassDashboardPage.jsx
- `OutpassDashboardPage()` L96 ·  default

### client/src/features/outpass/pages/OutpassDetailPage.jsx
- `OutpassDetailPage()` L33 ·  default

### client/src/features/outpass/pages/OutpassListPage.jsx
- `OutpassListPage({title,description,fixed,empty})` L18 ·  default

### client/src/features/outpass/pages/OutpassReportsPage.jsx
- `OutpassReportsPage({title,initial})` L27 ·  default

### client/src/features/outpass/pages/OutpassStudentsPage.jsx
- `OutpassStudentsPage({title,description,incomplete})` L23 ·  default

### client/src/features/outpass/pages/TrackOutpassPage.jsx
- `TrackOutpassPage()` L22 ·  default

### client/src/features/outpass/pages/WardenNoticesPage.jsx
- `WardenNoticesPage()` L28 ·  default

### client/src/features/registration/components/InvalidQr.jsx
- `InvalidQr({error,onRetry})` L7 ·  default

### client/src/features/registration/components/RegistrationForm.jsx
- `RegistrationForm({placement,room,departments,departmentSchools,values,onValuesChange})` L40 ·  default

### client/src/features/registration/components/RoomPicker.jsx
- `RoomPicker({hostel,blocks,initial,eyebrow,title,description})` L51 ·  default

### client/src/features/registration/components/RoomSummaryCard.jsx
- `RoomSummaryCard({room,showOccupancy,onChange})` L8 ·  default

### client/src/features/registration/components/SignedInNotice.jsx
- `SignedInNotice({user,room,hostel,placement,onChangeRoom})` L35 ·  default

### client/src/features/registration/components/VerifyCodeStep.jsx
- `VerifyCodeStep({verification,password,onVerificationChange,onVerified,onBack,stepLabel})` L17 ·  default

### client/src/features/registration/emptyForm.js
- `EMPTY_FORM()` L2 · const

### client/src/features/registration/pages/HostelQrRegisterPage.jsx
- `HostelQrRegisterPage()` L22 ·  default

### client/src/features/registration/pages/QrRegisterPage.jsx
- `QrRegisterPage()` L23 ·  default

### client/src/features/registration/roomChoice.js
- `roomSummaryFor(hostel, blocks, {blockCode,roomNumber})` L2

### client/src/features/reports/components/RecipientPicker.jsx
- `RecipientPicker({value,onChange,allowed})` L13 ·  default

### client/src/features/reports/components/ReportFilterBar.jsx
- `ReportFilterBar({filters,onApply,onClear,onRefresh,refreshing,actions})` L19 ·  default

### client/src/features/reports/components/ReportPage.jsx
- `ReportPage({title,description,reportType,report,period,hide})` L8 ·  default

### client/src/features/reports/components/ReportUI.jsx
- `KpiCard({kpi,icon,to,loading})` L22
- `ChartCard({title,info,loading,error,onRetry,empty})` L69
- `SimpleTable({columns,rows,rowKey,empty,onRowClick,rowClass})` L104
- `ExportPdfButton({reportType,filters,label})` L139
- `SwitchRow({label,checked,onChange,disabled})` L211

### client/src/features/reports/components/charts.jsx
- `Legend({items})` L18
- `TimeLines({data,series,xKey,granularity,height,valueFormatter})` L40
- `VolumeArea({data,granularity,height})` L63
- `Donut({items,height,inner,onSelect,centerLabel})` L87
- `Bars({data,series,nameKey,horizontal,height,onSelect})` L130
- `Heatmap({cells})` L170
- `Gauge({value,label,target})` L203

### client/src/features/reports/pages/AnalyticsDashboardPage.jsx
- `AnalyticsDashboardPage()` L22 ·  default

### client/src/features/reports/pages/ComplaintReportsPage.jsx
- `ComplaintReportsPage()` L31 ·  default

### client/src/features/reports/pages/EmailReportSettingsPage.jsx
- `EmailReportSettingsPage()` L39 ·  default

### client/src/features/reports/pages/FeedbackReportsPage.jsx
- `FeedbackReportsPage()` L17 ·  default

### client/src/features/reports/pages/HostelPerformancePage.jsx
- `HostelPerformancePage()` L16 ·  default

### client/src/features/reports/pages/MaintenanceReportsPage.jsx
- `MaintenanceReportsPage()` L11 ·  default

### client/src/features/reports/pages/ReportHistoryPage.jsx
- `ReportHistoryPage()` L37 ·  default

### client/src/features/reports/pages/StaffPerformancePage.jsx
- `StaffPerformancePage()` L10 ·  default

### client/src/features/reports/pages/StudentAnalyticsPage.jsx
- `StudentAnalyticsPage()` L32 ·  default

### client/src/features/reports/reportUtils.js
- `fmtNum(v, unit=)` L7
- `fmtHours(v)` L8
- `fmtDate(v)` L9
- `fmtPeriod(p)` L10
- `SERIES()` L13 · const
- `SEVERITY()` L14 · const
- `STATUS_GROUPS()` L17 · const
- `groupStatuses(rows=)` L24
- `useReport(loader, extraDeps=)` L33
- `complaintListLink(home, period, filters, drill)` L45

### client/src/features/reports/useReportFilters.js
- `FILTER_KEYS()` L6 · const
- `PRESET_OPTIONS()` L10 · const
- `useReportFilters()` L29
- `useReportsBase()` L74

### client/src/features/staff/pages/StaffComplaintDetailPage.jsx
- `StaffComplaintDetailPage()` L83 ·  default

### client/src/features/staff/pages/StaffComplaintsPage.jsx
- `StaffComplaintsPage({view})` L38 ·  default

### client/src/features/staff/pages/StaffDashboard.jsx
- `StaffDashboard()` L17 ·  default

### client/src/features/student/components/CategoryPicker.jsx
- `CategoryPicker({categories,value,onChange,error,labelledBy})` L6 ·  default

### client/src/features/student/components/ComplaintForm.jsx
- `ComplaintForm({options})` L47 ·  default

### client/src/features/student/components/FeedbackForm.jsx
- `FeedbackForm({complaintId,existing,onSaved,submitLabel})` L12 ·  default

### client/src/features/student/components/ProblemPicker.jsx
- `ProblemPicker({problems,value,onChange,error,labelledBy})` L4 ·  default

### client/src/features/student/components/RecentComplaints.jsx
- `RecentComplaints({complaints,loading,canRaise})` L11 ·  default

### client/src/features/student/components/ReopenDialog.jsx
- `ReopenDialog({open,complaint,onClose,onReopened})` L16 ·  default

### client/src/features/student/pages/ComplaintSubmittedPage.jsx
- `ComplaintSubmittedPage()` L20 ·  default

### client/src/features/student/pages/MyComplaintsPage.jsx
- `MyComplaintsPage({history})` L20 ·  default

### client/src/features/student/pages/RaiseComplaintPage.jsx
- `RaiseComplaintPage()` L35 ·  default

### client/src/features/student/pages/StudentComplaintDetailPage.jsx
- `StudentComplaintDetailPage()` L28 ·  default

### client/src/features/student/pages/StudentDashboard.jsx
- `StudentDashboard()` L17 ·  default

### client/src/features/student/pages/StudentFeedbackPage.jsx
- `StudentFeedbackPage()` L16 ·  default

### client/src/features/student/pages/TrackComplaintPage.jsx
- `TrackComplaintPage()` L15 ·  default

### client/src/hooks/useAsync.js
- `useAsync(loader, deps=)` L12

### client/src/hooks/useAuth.js
- `useAuth()` L5

### client/src/hooks/useConsole.js
- `useConsole()` L7

### client/src/hooks/useCountdown.js
- `useCountdown(target)` L6

### client/src/hooks/useDebounce.js
- `useDebounce(value, delay=)` L4

### client/src/hooks/useDocumentTitle.js
- `useDocumentTitle(title)` L5

### client/src/hooks/useFilters.js
- `useFilters(keys)` L12

### client/src/hooks/usePagedRows.js
- `usePagedRows(rows=, pageSize=, enabled=)` L8

### client/src/hooks/useToast.js
- `useToast()` L5

### client/src/layouts/AuthLayout.jsx
- `AuthLayout({wide})` L25 ·  default

### client/src/layouts/DashboardLayout.jsx
- `DashboardLayout({role})` L12 ·  default

### client/src/layouts/components/SidebarContent.jsx
- `SidebarContent({role,user,onNavigate,onLogout,collapsed,onToggleCollapsed})` L128 ·  default

### client/src/layouts/components/Topbar.jsx
- `Topbar({role,user,onOpenMenu,onLogout})` L8 ·  default

### client/src/routes/GuestRoute.jsx
- `GuestRoute()` L7 ·  default

### client/src/routes/ProtectedRoute.jsx
- `ProtectedRoute({roles,allowPasswordChange})` L11 ·  default

### client/src/routes/RootRedirect.jsx
- `RootRedirect()` L6 ·  default

### client/src/routes/outpassRoutes.jsx
- `studentOutpassRoutes()` L34 · const
- `mentorRoutes()` L62 · const
- `hodRoutes()` L63 · const
- `adRoutes()` L64 · const
- `deanRoutes()` L65 · const
- `wardenOutpassRoutes()` L72 · const
- `adminOutpassRoutes()` L87 · const

### client/src/routes/router.jsx
- `router()` L97 · const

### client/src/utils/cn.js
- `cn(...classes)` L2

### client/src/utils/csv.js
- `toCsv(columns, rows)` L15
- `downloadCsv(filename, columns, rows)` L27
- `downloadBlob(blob, filename)` L33

### client/src/utils/errors.js
- `getErrorMessage(error, fallback=)` L2
- `getFieldErrors(error)` L11
- `getErrorCode(error)` L15

### client/src/utils/files.js
- `fileUrl(path)` L7
- `formatBytes(bytes)` L13

### client/src/utils/format.js
- `formatDate(value)` L13
- `formatDateTime(value)` L18
- `formatRelative(value)` L33
- `getInitials(name=)` L43
- `firstName(name=)` L50
- `greeting(date=)` L54
- `formatAcademicYear(year)` L62

### client/src/utils/qr.js
- `qrDataUrl(value, width=)` L3
- `downloadQrPoster({url,title,subtitle,filename})` L30 · async
- `qrPosterFor(room)` L61
- `hostelQrPoster(hostel)` L70
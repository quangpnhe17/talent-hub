export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
}

export interface ProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  code?: string;
  messageCode?: string;
  traceId?: string;
  errors?: Record<string, string[]>;
}

export interface UserCapabilities {
  isEmployee: boolean;
  isHrbp: boolean;
  isHead: boolean;
  isSysAdmin: boolean;
  isCurrentMentor: boolean;
  isCurrentMentee?: boolean;
  isCurrentPmOrTl: boolean;
  pendingTasksCount: number;
  totalTasksCount?: number;
}

export interface AuthUser {
  userId: string;
  employeeId: string;
  code: string;
  fullName: string;
  email: string;
  title: string;
  grade: string;
  rolesMask: number;
  mustChangePassword: boolean;
  capabilities: UserCapabilities;
}

export interface LoginResponse {
  accessToken: string;
  expiresIn: number;
  user: AuthUser;
}

export type EmployeeStatus = 'Active' | 'Inactive';

export interface EmployeeDto {
  id: string;
  code: string;
  fullName: string;
  email: string;
  title: string;
  grade: string;
  joinedOn: string;
  status: EmployeeStatus;
  hasAccount: boolean;
  userId?: string | null;
  rolesMask?: number | null;
  accountActive?: boolean | null;
  rowVersion: string;
  createdAt: string;
  updatedAt: string;
  skills?: string[];
  languages?: string[];
  otherSkills?: string[];
  certificates?: string[];
}

export interface EmployeeProjectAssignmentSummaryDto {
  id: string;
  projectId: string;
  projectCode: string;
  projectName: string;
  role: 'PM' | 'TL' | 'Member';
  startOn: string;
  endOn?: string | null;
  isActive: boolean;
  allocationPercent?: number | null;
  needsAllocationReview?: boolean;
}

export interface EmployeeMentorAssignmentSummaryDto {
  id: string;
  mentorId: string;
  mentorName: string;
  menteeId: string;
  menteeName: string;
  startOn: string;
  endOn?: string | null;
  reason: string;
  isActive: boolean;
}

export interface EmployeeResultSummaryDto {
  resultId: string;
  cycleId: string;
  cycleName: string;
  publishedAt?: string | null;
  finalPerformance?: number | null;
  finalPotential?: number | null;
  finalBox?: number | null;
  status: string;
  summary?: string | null;
}

export interface EmployeeDetailDto {
  employee: EmployeeDto;
  projectAssignments: EmployeeProjectAssignmentSummaryDto[];
  mentorAssignments: EmployeeMentorAssignmentSummaryDto[];
  publishedResults: EmployeeResultSummaryDto[];
}

export interface TrackingCycleOptionDto {
  cycleId: string;
  cycleName: string;
  cycleStatus: CycleStatus;
  observationStart: string;
  observationEnd: string;
  resultId: string;
  resultStatus: AssessmentResultStatus;
  finalPerformance?: number | null;
  finalPotential?: number | null;
  finalBox?: number | null;
  isInsufficientData: boolean;
}

export interface TrackingGoalSummaryDto {
  id: string;
  title: string;
  startOn: string;
  dueOn: string;
  progress: number;
  status: GoalStatus;
  isOverdue: boolean;
  competency?: string | null;
}

export interface TrackingPlanSummaryDto {
  id: string;
  resultId?: string | null;
  cycleName?: string | null;
  title: string;
  status: DevelopmentPlanStatus;
  mentorName?: string | null;
  totalItems: number;
  completedItems: number;
}

export interface EmployeeTrackingDto {
  employee: EmployeeDto;
  currentTotalAllocationPercent: number;
  currentActiveProjectCount: number;
  hasAllocationConflicts: boolean;
  availableCycles: TrackingCycleOptionDto[];
  selectedCycleId?: string | null;
  selectedResult?: ResultDetailDto | null;
  competencyHistory: EmployeeResultSummaryDto[];
  goals: TrackingGoalSummaryDto[];
  developmentPlans: TrackingPlanSummaryDto[];
  projectAssignments: EmployeeProjectAssignmentSummaryDto[];
  mentorAssignments: EmployeeMentorAssignmentSummaryDto[];
}

export interface UserAccountDto {
  id: string;
  employeeId: string;
  employeeCode: string;
  fullName: string;
  email: string;
  employeeStatus: EmployeeStatus;
  rolesMask: number;
  active: boolean;
  mustChangePassword: boolean;
  rowVersion: string;
  createdAt: string;
  updatedAt: string;
  skills?: string[];
  languages?: string[];
  otherSkills?: string[];
  certificates?: string[];
}

export type ProjectStatus = 'Active' | 'Closed';
export type ProjectType = 'Unclassified' | 'Internal' | 'Client' | 'Research';
export type ProjectRole = 'PM' | 'TL' | 'Member';

export interface ProjectDto {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  startOn: string;
  endOn?: string | null;
  status: ProjectStatus;
  closeReason?: string | null;
  currentPmName?: string | null;
  currentTlName?: string | null;
  activeMemberCount: number;
  hasActivePmAndTl: boolean;
  type?: ProjectType;
  isEndingSoon?: boolean;
  assignedEmployeeCount?: number;
  currentHeadId?: string | null;
  currentHeadName?: string | null;
  hasActiveHead?: boolean;
  hasAllocationConflicts?: boolean;
  rowVersion: string;
  createdAt: string;
  updatedAt: string;
  skills?: string[];
  languages?: string[];
  otherSkills?: string[];
  certificates?: string[];
}

export interface ProjectAssignmentDto {
  id: string;
  projectId: string;
  projectCode: string;
  projectName: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  employeeTitle: string;
  role: ProjectRole;
  assignedByName?: string | null;
  allocationPercent?: number | null;
  needsAllocationReview?: boolean;
  retroactiveCycleWarning?: string | null;
  startOn: string;
  endOn?: string | null;
  endReason?: string | null;
  isActive: boolean;
  rowVersion: string;
}

export interface ProjectHeadAssignmentDto {
  id: string;
  projectId: string;
  headEmployeeId: string;
  headEmployeeCode: string;
  headEmployeeName: string;
  startOn: string;
  endOn?: string | null;
  endReason?: string | null;
  isActive: boolean;
  rowVersion: string;
  retroactiveCycleWarning?: string | null;
}

export interface ProjectDetailDto {
  project: ProjectDto;
  assignments: ProjectAssignmentDto[];
  headAssignments?: ProjectHeadAssignmentDto[];
}

export interface EmployeeAllocationSummaryDto {
  employeeId: string;
  currentTotalAllocationPercent: number;
  hasUnresolvedConflicts: boolean;
  activeAssignments: ProjectAssignmentDto[];
  conflictAssignments: ProjectAssignmentDto[];
}

export interface MentorAssignmentDto {
  id: string;
  mentorId: string;
  mentorCode: string;
  mentorName: string;
  menteeId: string;
  menteeCode: string;
  menteeName: string;
  menteeGrade: string;
  startOn: string;
  endOn?: string | null;
  reason: string;
  endReason?: string | null;
  isActive: boolean;
  rowVersion: string;
  createdAt: string;
  mentorFocusArea?: MentorFocusArea | null;
  mentorExpertise?: string | null;
}

export interface MentoringGoalBriefDto {
  id: string;
  title: string;
  startOn: string;
  dueOn: string;
  progress: number;
  status: string;
  isOverdue: boolean;
  competency?: string | null;
}

export interface MentoringFeedbackBriefDto {
  id: string;
  goalId?: string | null;
  goalTitle?: string | null;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface MentorAssignmentDetailDto {
  assignment: MentorAssignmentDto;
  goals: MentoringGoalBriefDto[];
  feedbacks: MentoringFeedbackBriefDto[];
  canViewFeedbacks: boolean;
  canWriteFeedback: boolean;
  overview?: MenteeOverviewDto | null;
  plans?: MentoringPlanBriefDto[] | null;
  results?: MentoringResultBriefDto[] | null;
}

export interface MenteeOverviewDto {
  title: string;
  grade: string;
  skills: string[];
  languages: string[];
  otherSkills: string[];
  certificates: string[];
}

export interface MentoringPlanBriefDto {
  id: string;
  title: string;
  status: string;
  careerDirection?: string | null;
  startOn?: string | null;
  dueOn: string;
}

export interface MentoringResultBriefDto {
  resultId: string;
  cycleName: string;
  observationStart: string;
  finalPerformance?: number | null;
  finalPotential?: number | null;
  finalBox?: number | null;
  boxName?: string | null;
  summary?: string | null;
}

export type MyMenteeStatus = 'NoGoal' | 'InProgress' | 'Completed' | 'Overdue';

export interface MyMenteeRowDto {
  assignmentId: string;
  employeeId: string;
  fullName: string;
  title: string;
  grade: string;
  careerDirection?: string | null;
  goalCount: number;
  completedGoalCount: number;
  overdueGoalCount: number;
  status: MyMenteeStatus;
  goals: MentoringGoalBriefDto[];
}

export type GoalStatus = 'Draft' | 'Pending' | 'InProgress' | 'InReview' | 'Completed' | 'Cancelled';
export type EvidenceKind = 'Link' | 'Text' | 'File';

export interface GoalDto {
  competencyType: CompetencyType;
  competency: string;
  currentLevel: ProficiencyLevel;
  targetLevel: ProficiencyLevel;
  id: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  createdById: string;
  createdByName: string;
  title: string;
  description: string;
  successCriteria: string;
  startOn: string;
  dueOn: string;
  progress: number;
  status: GoalStatus;
  isOverdue: boolean;
  planItemId?: string | null;
  returnReason?: string | null;
  cancelReason?: string | null;
  rowVersion: string;
  createdAt: string;
  updatedAt: string;
  skills?: string[];
  languages?: string[];
  otherSkills?: string[];
  certificates?: string[];
}

export interface GoalUpdateDto {
  id: string;
  authorId: string;
  authorName: string;
  progress: number;
  note: string;
  createdAt: string;
}

export interface EvidenceDto {
  id: string;
  authorId: string;
  authorName: string;
  kind: EvidenceKind;
  content?: string | null;
  fileName?: string | null;
  contentType?: string | null;
  size?: number | null;
  createdAt: string;
}

export interface FeedbackDto {
  id: string;
  goalId?: string | null;
  mentorAssignmentId: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface GoalDetailDto {
  goal: GoalDto;
  updates: GoalUpdateDto[];
  evidences: EvidenceDto[];
  feedbacks: FeedbackDto[];
  canViewFeedbacks: boolean;
  isOwner: boolean;
  isCurrentMentor: boolean;
  hasCurrentMentor: boolean;
}

export type CycleStatus = 'Draft' | 'Open' | 'Reviewing' | 'Approved' | 'Published' | 'Closed' | 'Cancelled';
export type AssessmentSource = 'PM' | 'TL' | 'Mentor' | 'Self' | 'Head';
export type EligibilityStatus = 'Eligible' | 'Excluded';
export type AssessmentTaskStatus = 'Pending' | 'Draft' | 'Submitted' | 'Expired' | 'Superseded' | 'Waived';

export interface CycleDto {
  id: string;
  name: string;
  observationStart: string;
  observationEnd: string;
  submissionStart: string;
  submissionEnd: string;
  status: CycleStatus;
  publishedAt?: string | null;
  cancellationReason?: string | null;
  requiredTasks?: number | null;
  submittedRequiredTasks?: number | null;
  scoringVersion?: number;
  eligibleCount: number;
  excludedCount: number;
  rowVersion: string;
  createdAt: string;
}

export interface CriterionDto {
  id: string;
  code: string;
  label: string;
  weight: number;
  displayOrder: number;
  rubric: Record<string, string>;
}

export interface TemplateDto {
  id: string;
  source: AssessmentSource;
  targetRole?: ProjectRole | null;
  version: number;
  criteria: CriterionDto[];
}

export interface ParticipantDto {
  employeeTitle?: string | null;
  id: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  employeeGrade: string;
  eligibilityStatus: EligibilityStatus;
  reason?: string | null;
  expectedPmDays: number;
  expectedTlDays: number;
  expectedMentorDays: number;
  uncoveredPmDays: number;
  uncoveredTlDays: number;
  uncoveredMentorDays: number;
}

export interface CycleDetailDto {
  previousPublishedCycleId?: string | null;
  cycle: CycleDto;
  participants: ParticipantDto[];
  templates: TemplateDto[];
}

export interface TaskPreviewItemDto {
  employeeId: string;
  employeeName: string;
  source: AssessmentSource;
  evaluateeRole?: ProjectRole | null;
  evaluatorId: string;
  evaluatorName: string;
  projectName?: string | null;
  startOn: string;
  endOn: string;
  observedDays: number;
  allocationPercent?: number;
  effectiveEffortDays?: number;
  segmentKey?: string | null;
}

export interface ParticipantPreviewDto {
  participantId: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  eligibilityStatus: EligibilityStatus;
  reason?: string | null;
  expectedPmDays: number;
  expectedTlDays: number;
  expectedMentorDays: number;
  eligibleDays?: number;
  expectedPerfEffortDays?: number;
  projectParticipationRatio?: number;
  expectedHeadEffortDays?: number;
  hasAllocationConflict?: boolean;
  warnings?: string[];
  taskCount: number;
  hasMissingSourceWarning: boolean;
  warningNote?: string | null;
}

export interface CyclePreviewDto {
  eligibleCount: number;
  insufficientWarningCount: number;
  excludedCount: number;
  participants: ParticipantPreviewDto[];
  tasks: TaskPreviewItemDto[];
}

export interface AssessmentTaskDto {
  id: string;
  cycleId: string;
  cycleName: string;
  cycleStatus: CycleStatus;
  submissionStart: string;
  submissionEnd: string;
  participantId: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  employeeGrade: string;
  evaluatorId: string;
  evaluatorName: string;
  source: AssessmentSource;
  evaluateeRole?: ProjectRole | null;
  projectId?: string | null;
  projectName?: string | null;
  effectiveStartOn: string;
  effectiveEndOn: string;
  observedDays: number;
  allocationPercent?: number;
  effectiveEffortDays?: number;
  segmentKey?: string | null;
  status: AssessmentTaskStatus;
  waiverReason?: string | null;
  submittedAt?: string | null;
  replacementOfId?: string | null;
  replacementReason?: string | null;
  rowVersion: string;
}

export interface ScoreItemDto {
  criterionId: string;
  score: number;
  comment?: string | null;
}

export interface TaskResponseDto {
  comment?: string | null;
  evidenceLinks: string[];
  submittedAt?: string | null;
  scores: ScoreItemDto[];
}

export interface AssessmentTaskDetailDto {
  task: AssessmentTaskDto;
  template: TemplateDto;
  response?: TaskResponseDto | null;
  canEdit: boolean;
  canViewPrivateResponse: boolean;
}

export interface GroupedMyTaskParticipantDto {
  participantId: string;
  cycleId: string;
  cycleName: string;
  cycleStatus: CycleStatus;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  employeeGrade: string;
  totalTasks: number;
  submittedTasks: number;
  pendingTasks: number;
  earliestSubmissionEnd: string;
  sources: AssessmentSource[];
  evaluateeRoles: ProjectRole[];
  tasks: AssessmentTaskDto[];
}

export interface ParticipantTasksBundleDto {
  participantId: string;
  cycleId: string;
  cycleName: string;
  cycleStatus: CycleStatus;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  employeeGrade: string;
  submissionStart: string;
  submissionEnd: string;
  tasks: AssessmentTaskDetailDto[];
}

export interface ParticipantProgressDto {
  participantId: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  expectedPmDays: number;
  submittedPmDays: number;
  pmCoverage: number;
  expectedTlDays: number;
  submittedTlDays: number;
  tlCoverage: number;
  expectedMentorDays: number;
  submittedMentorDays: number;
  mentorCoverage: number;
  allSourcesSufficient: boolean;
  expectedHeadEffortDays?: number;
  submittedHeadEffortDays?: number;
  headCoverage?: number;
  performanceCoverage?: number;
  projectParticipationRatio?: number;
}

export interface CycleProgressDto {
  cycle: CycleDto;
  totalRequiredTasks: number;
  submittedRequiredTasks: number;
  pendingOrDraftRequiredTasks: number;
  waivedTasks: number;
  supersededTasks: number;
  selfSubmittedTasks: number;
  canStartReview: boolean;
  participants: ParticipantProgressDto[];
  tasks: AssessmentTaskDto[];
}

export type AssessmentResultStatus = 'Calculated' | 'InsufficientData' | 'Reviewed' | 'Approved';

export interface InsufficientReasonDto {
  code: string;
  message: string;
}

export interface SegmentCalculationResultDto {
  segmentKey: string;
  projectId: string;
  projectCode: string;
  projectName: string;
  evaluateeRole: ProjectRole;
  allocationPercent: number;
  startOn: string;
  endOn: string;
  observedDays: number;
  expectedEffortDays: number;
  pmScore?: number | null;
  pmCoverage: number;
  tlScore?: number | null;
  tlCoverage: number;
  headScore?: number | null;
  headCoverage: number;
  validEffortDays: number;
  segmentCoverage: number;
  isScorable: boolean;
  segmentPerformanceScore?: number | null;
}

export interface RoleCalculationSummaryDto {
  role: ProjectRole;
  expectedEffortDays: number;
  scorableEffortDays: number;
  coverage: number;
  rolePerformanceScore?: number | null;
}

export interface MultiSourceEvaluatorInfoDto {
  evaluatorId: string;
  evaluatorName: string;
  sources: AssessmentSource[];
}

export interface ResultSummaryDto {
  id: string;
  cycleId: string;
  cycleName: string;
  cycleStatus: CycleStatus;
  participantId: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  employeeGrade: string;
  scoringVersion?: number;
  pmScore?: number | null;
  tlScore?: number | null;
  headScore?: number | null;
  mentorScore?: number | null;
  pmCoverage: number;
  tlCoverage: number;
  headCoverage?: number;
  mentorCoverage: number;
  performanceCoverage?: number;
  projectParticipationRatio?: number;
  rawPerformance?: number | null;
  rawPotential?: number | null;
  rawBox?: number | null;
  finalPerformance?: number | null;
  finalPotential?: number | null;
  finalBox?: number | null;
  isInsufficientData: boolean;
  insufficientReasons?: InsufficientReasonDto[] | null;
  status: AssessmentResultStatus;
  summary?: string | null;
  approvedByName?: string | null;
  approvedAt?: string | null;
  hasDevelopmentPlan: boolean;
  developmentPlanId?: string | null;
  hasCalibration?: boolean;
  rowVersion: string;
}

export interface CalibrationLogDto {
  id: string;
  actorId: string;
  actorName: string;
  oldPerformance: number;
  newPerformance: number;
  oldPotential: number;
  newPotential: number;
  oldBox: number;
  newBox: number;
  reason: string;
  createdAt: string;
}

export interface CriterionScoreBreakdownDto {
  criterionCode: string;
  criterionLabel: string;
  weight: number;
  score: number;
  comment?: string | null;
}

export interface EvaluatorTaskBreakdownDto {
  taskId: string;
  source: AssessmentSource;
  evaluateeRole?: ProjectRole | null;
  evaluatorId?: string;
  evaluatorName: string;
  projectName?: string | null;
  observedDays: number;
  allocationPercent?: number;
  effectiveEffortDays?: number;
  effectiveStartOn?: string | null;
  effectiveEndOn?: string | null;
  isMultiSourceEvaluator?: boolean;
  status: AssessmentTaskStatus;
  taskScore?: number | null;
  comment?: string | null;
  evidenceLinks: string[];
  criterionScores?: CriterionScoreBreakdownDto[] | null;
}

export interface ResultDetailDto {
  result: ResultSummaryDto;
  calibrations: CalibrationLogDto[];
  evaluatorBreakdown: EvaluatorTaskBreakdownDto[];
  canViewPrivateDetails: boolean;
  canCalibrate: boolean;
  canReviewOrApprove: boolean;
  boxName?: string | null;
  idpSuggestion?: string | null;
  segmentBreakdown?: SegmentCalculationResultDto[] | null;
  roleSummaries?: RoleCalculationSummaryDto[] | null;
  multiSourceEvaluators?: MultiSourceEvaluatorInfoDto[] | null;
}

export interface NineBoxEmployeeDto {
  resultId: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  employeeGrade: string;
  finalPerformance?: number | null;
  finalPotential?: number | null;
  status: AssessmentResultStatus;
}

export interface NineBoxCellDto {
  box: number;
  name: string;
  idpSuggestion: string;
  count: number;
  employees: NineBoxEmployeeDto[];
}

export interface NineBoxDto {
  cycleId: string;
  cycleName: string;
  cycleStatus: CycleStatus;
  cells: NineBoxCellDto[];
  insufficientCount: number;
  insufficientEmployees: NineBoxEmployeeDto[];
}

export interface MyResultDto {
  resultId: string;
  cycleId: string;
  cycleName: string;
  observationStart: string;
  observationEnd: string;
  publishedAt?: string | null;
  finalPerformance?: number | null;
  finalPotential?: number | null;
  finalBox?: number | null;
  boxName?: string | null;
  idpSuggestion?: string | null;
  isInsufficientData: boolean;
  summary?: string | null;
  developmentPlanId?: string | null;
}

export type DevelopmentPlanStatus = 'Draft' | 'Active' | 'NeedsAttention' | 'Completed' | 'Cancelled';

export interface DevelopmentPlanItemDto {
  competencyType: CompetencyType;
  competency: string;
  currentLevel: ProficiencyLevel;
  targetLevel: ProficiencyLevel;
  id: string;
  title: string;
  successCriteria: string;
  dueOn: string;
  isReplacement: boolean;
  replacedItemId?: string | null;
  confirmedByEmployee: boolean;
  linkedGoalId?: string | null;
  linkedGoalStatus?: GoalStatus | null;
  linkedGoalProgress?: number | null;
}

export interface DevelopmentPlanDto {
  id: string;
  resultId?: string | null;
  cycleId?: string | null;
  cycleName?: string | null;
  finalBox?: number | null;
  boxName?: string | null;
  idpSuggestion?: string | null;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  mentorId: string;
  mentorName: string;
  title: string;
  status: DevelopmentPlanStatus;
  startOn?: string | null;
  dueOn: string;
  cancelReason?: string | null;
  careerDirection?: string | null;
  reason?: string | null;
  attentionReason?: string | null;
  items: DevelopmentPlanItemDto[];
  isOwner: boolean;
  isCurrentMentor: boolean;
  rowVersion: string;
  createdAt: string;
}

export interface EligibleIdpResultDto {
  resultId: string;
  cycleId: string;
  cycleName: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  finalBox?: number | null;
  isInsufficientData: boolean;
}

export interface DashboardTaskBriefDto {
  taskId: string;
  cycleName: string;
  employeeName: string;
  source: AssessmentSource;
  submissionEnd: string;
  status: AssessmentTaskStatus;
}

export interface DashboardGoalBriefDto {
  goalId: string;
  title: string;
  progress: number;
  dueOn: string;
  status: GoalStatus;
  isOverdue: boolean;
  competency?: string | null;
}

export interface DashboardBoxCountDto {
  box: number;
  count: number;
}

export interface DashboardGradeCountDto {
  grade: string;
  count: number;
}

export interface DashboardSourceProgressDto {
  source: AssessmentSource;
  submitted: number;
  total: number;
}

export interface DashboardCycleTrendDto {
  cycleId: string;
  cycleName: string;
  avgPerformance: number;
  avgPotential: number;
}

export interface DashboardCycleOptionDto {
  id: string;
  name: string;
  status: CycleStatus;
}

export interface DashboardDto {
  pendingTasksCount: number;
  activeGoalsCount: number;
  overdueGoalsCount: number;
  publishedResultsCount: number;
  activePlansCount: number;
  totalActiveEmployees?: number | null;
  activeProjectsCount?: number | null;
  activeCycleName?: string | null;
  activeCycleStatus?: CycleStatus | null;
  activeCycleId?: string | null;
  activeCycleSubmittedTasks?: number | null;
  activeCycleTotalTasks?: number | null;
  activeCycleCompletedParticipants?: number | null;
  activeCycleEligibleParticipants?: number | null;
  projectsMissingLeadCount?: number | null;
  employeesWithoutMentorCount?: number | null;
  latestPublishedCycleId?: string | null;
  latestPublishedCycleName?: string | null;
  nineBoxSummary: DashboardBoxCountDto[];
  insufficientDataCount?: number | null;
  pendingApprovalCount?: number | null;
  pendingReviewCount?: number | null;
  employeesWithoutIdpCount?: number | null;
  gradeDistribution: DashboardGradeCountDto[];
  sourceProgress: DashboardSourceProgressDto[];
  cycleTrends: DashboardCycleTrendDto[];
  availableCycles: DashboardCycleOptionDto[];
  totalAccountsCount?: number | null;
  activeAccountsCount?: number | null;
  mustChangePasswordCount?: number | null;
  recentAuditCount?: number | null;
  myLatestBox?: number | null;
  myLatestPerformance?: number | null;
  myLatestPotential?: number | null;
  myLatestCycleName?: string | null;
  upcomingTasks: DashboardTaskBriefDto[];
  recentGoals: DashboardGoalBriefDto[];
}

export interface AuditLogDto {
  id: string;
  actorId?: string | null;
  actorName?: string | null;
  action: string;
  entityType: string;
  entityId: string;
  reason?: string | null;
  correlationId: string;
  createdAt: string;
}

export interface HistoryPointDto {
  resultId: string;
  cycleId: string;
  cycleName: string;
  observationStart: string;
  observationEnd: string;
  publishedAt?: string | null;
  finalPerformance?: number | null;
  finalPotential?: number | null;
  finalBox?: number | null;
  boxName?: string | null;
  isInsufficientData: boolean;
  summary?: string | null;
}

export interface BoxDistributionItemDto {
  box: number;
  name: string;
  count: number;
}

export interface GradeBreakdownItemDto {
  grade: string;
  total: number;
  sufficient: number;
  insufficient: number;
  avgPerformance?: number | null;
  avgPotential?: number | null;
}

export interface TalentReportDto {
  cycleId: string;
  cycleName: string;
  cycleStatus: CycleStatus;
  eligibleCount: number;
  excludedCount: number;
  sufficientCount: number;
  insufficientCount: number;
  avgPmCoverage: number;
  avgTlCoverage: number;
  avgMentorCoverage: number;
  boxDistribution: BoxDistributionItemDto[];
  gradeBreakdown: GradeBreakdownItemDto[];
}

export type MentorFocusArea = 'Technical' | 'Leadership' | 'ProjectManagement' | 'BusinessDomain' | 'Quality' | 'Career' | 'SoftSkills';

export interface MentorProfileDto {
  id: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  title: string;
  grade: string;
  focusArea: MentorFocusArea;
  expertise: string;
  maxMentees: number;
  activeMenteeCount: number;
  isActive: boolean;
  rowVersion: string;
  createdAt: string;
  activeMentees: MentorMenteeBriefDto[];
}

export interface MentorMenteeBriefDto {
  assignmentId: string;
  employeeId: string;
  code: string;
  fullName: string;
  startOn: string;
}

export interface MenteeCoverageDto {
  employeeId: string;
  code: string;
  fullName: string;
  title: string;
  grade: string;
  isMentor: boolean;
  assignmentId?: string | null;
  mentorId?: string | null;
  mentorCode?: string | null;
  mentorName?: string | null;
  mentorFocusArea?: MentorFocusArea | null;
  since?: string | null;
}

export interface MentorCoverageDto {
  activeEmployees: number;
  withMentor: number;
  withoutMentor: number;
  activeMentors: number;
  employees: PagedResult<MenteeCoverageDto>;
}

/** Loại năng lực: BA → Domain, Dev/Test → Technology/EngineeringSkill, PM → Management. */
export type CompetencyType = 'Domain' | 'Technology' | 'EngineeringSkill' | 'Management' | 'SoftSkill';
export type ProficiencyLevel = 'Basic' | 'Developing' | 'Proficient' | 'Advanced' | 'Expert';

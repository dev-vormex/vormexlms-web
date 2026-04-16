import { getApiBaseUrl } from "@/lib/api";

export type AppRole = "admin" | "instructor" | "student";
export type CourseStatus = "draft" | "published" | "archived";
export type CourseLevel = "beginner" | "intermediate" | "advanced";
export type LessonKind = "article" | "video" | "quiz" | "live";
export type EnrollmentStatus =
  | "pending"
  | "active"
  | "completed"
  | "withdrawn";
export type SubmissionStatus = "draft" | "submitted" | "reviewed" | "returned";
export type AssignmentType = "text" | "file" | "link";

export interface LmsProfile {
  id: string;
  email: string | null;
  fullName: string | null;
  avatarUrl: string | null;
  bio: string | null;
  role: AppRole;
  onboardingComplete: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LmsCourse {
  id: string;
  slug: string;
  title: string;
  shortDescription: string | null;
  description: string | null;
  status: CourseStatus;
  level: CourseLevel;
  thumbnailUrl: string | null;
  estimatedMinutes: number;
  enrollmentOpen: boolean;
  instructorId: string;
  createdBy: string | null;
  updatedBy: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LmsModule {
  id: string;
  courseId: string;
  title: string;
  description: string | null;
  position: number;
  dripDays: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LmsLesson {
  id: string;
  moduleId: string;
  title: string;
  summary: string | null;
  kind: LessonKind;
  position: number;
  durationMinutes: number;
  content: unknown;
  videoUrl: string | null;
  isPreview: boolean;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LmsLessonProgress {
  id: string;
  lessonId: string;
  studentId: string;
  progressPercent: number;
  timeSpentSeconds: number;
  isCompleted: boolean;
  completedAt: string | null;
  lastViewedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LmsLessonNote {
  id: string;
  lessonKey: string;
  studentId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface LmsEnrollment {
  id: string;
  courseId: string;
  studentId: string;
  status: EnrollmentStatus;
  progressPercent: number;
  enrolledAt: string;
  completedAt: string | null;
  lastAccessedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LmsAssignment {
  id: string;
  courseId: string;
  moduleId: string | null;
  lessonId: string | null;
  title: string;
  instructions: string | null;
  submissionType: AssignmentType;
  pointsPossible: number;
  dueAt: string | null;
  allowLateSubmissions: boolean;
  isPublished: boolean;
  createdBy: string | null;
  reviewedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LmsSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  status: SubmissionStatus;
  textResponse: string | null;
  attachmentUrl: string | null;
  linkUrl: string | null;
  submittedAt: string | null;
  reviewedAt: string | null;
  score: number | null;
  feedback: string | null;
  reviewedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LmsCourseListItem extends LmsCourse {
  instructor: LmsProfile | null;
  enrollment: LmsEnrollment | null;
  canManage?: boolean;
}

export interface LmsCourseDetailModule extends LmsModule {
  lessons: Array<
    LmsLesson & {
      progress: LmsLessonProgress | null;
    }
  >;
}

export interface LmsCourseDetailResponse {
  course: LmsCourse & {
    instructor: LmsProfile | null;
    modules: LmsCourseDetailModule[];
    assignments: LmsAssignment[];
  };
  viewer: {
    role: AppRole;
    canManage: boolean;
    canEnroll: boolean;
    enrollment: LmsEnrollment | null;
  };
}

export interface LmsLessonDetailResponse {
  lesson: LmsLesson;
  module: LmsModule;
  course: LmsCourse;
  progress: LmsLessonProgress | null;
  assignments: LmsAssignment[];
  viewer: {
    role: AppRole;
    canManage: boolean;
  };
}

export interface LmsAssignmentSubmissionListItem extends LmsSubmission {
  student: LmsProfile | null;
}

export interface LmsAssignmentDetailResponse {
  assignment: LmsAssignment;
  course: LmsCourse;
  module: LmsModule | null;
  lesson: LmsLesson | null;
  viewer: {
    role: AppRole;
    canManage: boolean;
    canSubmit: boolean;
  };
  submission: LmsSubmission | null;
  submissions?: LmsAssignmentSubmissionListItem[];
}

export interface LmsProfileListResponse {
  profiles: LmsProfile[];
}

export interface LmsCourseListResponse {
  scope: "accessible" | "enrolled" | "teaching";
  courses: LmsCourseListItem[];
}

export interface LmsEnrollmentResponse {
  enrollment: LmsEnrollment;
  course: LmsCourse;
  created: boolean;
}

export interface LmsLessonProgressUpdateInput {
  progressPercent: number;
  timeSpentSeconds: number;
  isCompleted?: boolean;
}

export interface LmsLessonProgressUpdateResponse {
  progress: LmsLessonProgress;
  enrollment: LmsEnrollment | null;
}

export interface LmsLessonNoteSaveInput {
  content: string;
}

export interface LmsSubmissionUpsertInput {
  status: "draft" | "submitted";
  textResponse?: string | null;
  attachmentUrl?: string | null;
  linkUrl?: string | null;
}

export interface LmsCourseCreateInput {
  slug: string;
  title: string;
  shortDescription?: string | null;
  description?: string | null;
  status?: CourseStatus;
  level?: CourseLevel;
  thumbnailUrl?: string | null;
  estimatedMinutes: number;
  enrollmentOpen: boolean;
  instructorId?: string;
  publishedAt?: string | null;
}

export interface LmsCourseUpdateInput {
  slug?: string;
  title?: string;
  shortDescription?: string | null;
  description?: string | null;
  status?: CourseStatus;
  level?: CourseLevel;
  thumbnailUrl?: string | null;
  estimatedMinutes?: number;
  enrollmentOpen?: boolean;
  instructorId?: string;
  publishedAt?: string | null;
}

export interface LmsModuleCreateInput {
  title: string;
  description?: string | null;
  position: number;
  dripDays?: number;
  isPublished?: boolean;
}

export interface LmsModuleUpdateInput {
  title?: string;
  description?: string | null;
  position?: number;
  dripDays?: number;
  isPublished?: boolean;
}

export interface LmsLessonCreateInput {
  title: string;
  summary?: string | null;
  kind?: LessonKind;
  position: number;
  durationMinutes?: number;
  content?: unknown;
  videoUrl?: string | null;
  isPreview?: boolean;
  isPublished?: boolean;
}

export interface LmsLessonUpdateInput {
  title?: string;
  summary?: string | null;
  kind?: LessonKind;
  position?: number;
  durationMinutes?: number;
  content?: unknown;
  videoUrl?: string | null;
  isPreview?: boolean;
  isPublished?: boolean;
}

export interface LmsAssignmentCreateInput {
  moduleId?: string | null;
  lessonId?: string | null;
  title: string;
  instructions?: string | null;
  submissionType?: AssignmentType;
  pointsPossible?: number;
  dueAt?: string | null;
  allowLateSubmissions?: boolean;
  isPublished?: boolean;
}

export interface LmsAssignmentUpdateInput {
  moduleId?: string | null;
  lessonId?: string | null;
  title?: string;
  instructions?: string | null;
  submissionType?: AssignmentType;
  pointsPossible?: number;
  dueAt?: string | null;
  allowLateSubmissions?: boolean;
  isPublished?: boolean;
}

export interface StudentDashboardData {
  profile: LmsProfile & { role: "student" };
  stats: {
    activeEnrollments: number;
    completedLessons: number;
    submittedAssignments: number;
  };
  recentCourses: Array<
    LmsCourse & {
      enrollment: LmsEnrollment;
    }
  >;
  upcomingAssignments: Array<
    LmsAssignment & {
      course: LmsCourse | null;
      submission: LmsSubmission | null;
    }
  >;
}

export interface ManagerDashboardData {
  profile: LmsProfile & { role: "admin" | "instructor" };
  stats: {
    managedCourses: number;
    publishedCourses: number;
    totalEnrollments: number;
    pendingReviews: number;
  };
  recentCourses: LmsCourse[];
}

export type LmsDashboardData = StudentDashboardData | ManagerDashboardData;

export interface LmsApiResult<T> {
  data: T | null;
  error: string | null;
  status: number | null;
}

export async function fetchLmsDashboard(
  accessToken: string,
): Promise<LmsApiResult<LmsDashboardData>> {
  return fetchLmsJson<LmsDashboardData>(accessToken, "/api/v1/lms/dashboard");
}

export async function fetchLmsProfiles(
  accessToken: string,
  query?: { limit?: number; role?: AppRole; search?: string },
): Promise<LmsApiResult<LmsProfileListResponse>> {
  const params = new URLSearchParams();

  if (query?.limit) {
    params.set("limit", String(query.limit));
  }

  if (query?.role) {
    params.set("role", query.role);
  }

  if (query?.search) {
    params.set("search", query.search);
  }

  const suffix = params.size > 0 ? `?${params.toString()}` : "";

  return fetchLmsJson<LmsProfileListResponse>(
    accessToken,
    `/api/v1/lms/profiles${suffix}`,
  );
}

export async function fetchLmsCourses(
  accessToken: string,
  scope: "accessible" | "enrolled" | "teaching",
): Promise<LmsApiResult<LmsCourseListResponse>> {
  return fetchLmsJson<LmsCourseListResponse>(
    accessToken,
    `/api/v1/lms/courses?scope=${scope}`,
  );
}

export async function fetchLmsCourseDetail(
  accessToken: string,
  slug: string,
): Promise<LmsApiResult<LmsCourseDetailResponse>> {
  return fetchLmsJson<LmsCourseDetailResponse>(
    accessToken,
    `/api/v1/lms/courses/${encodeURIComponent(slug)}`,
  );
}

export async function fetchLmsLessonDetail(
  accessToken: string,
  lessonId: string,
): Promise<LmsApiResult<LmsLessonDetailResponse>> {
  return fetchLmsJson<LmsLessonDetailResponse>(
    accessToken,
    `/api/v1/lms/lessons/${lessonId}`,
  );
}

export async function fetchLmsAssignmentDetail(
  accessToken: string,
  assignmentId: string,
): Promise<LmsApiResult<LmsAssignmentDetailResponse>> {
  return fetchLmsJson<LmsAssignmentDetailResponse>(
    accessToken,
    `/api/v1/lms/assignments/${assignmentId}`,
  );
}

export async function enrollInCourse(
  accessToken: string,
  courseId: string,
): Promise<LmsApiResult<LmsEnrollmentResponse>> {
  return fetchLmsJson<LmsEnrollmentResponse>(
    accessToken,
    `/api/v1/lms/courses/${courseId}/enroll`,
    {
      method: "POST",
    },
  );
}

export async function updateLmsLessonProgress(
  accessToken: string,
  lessonId: string,
  body: LmsLessonProgressUpdateInput,
): Promise<LmsApiResult<LmsLessonProgressUpdateResponse>> {
  return fetchLmsJson<LmsLessonProgressUpdateResponse>(
    accessToken,
    `/api/v1/lms/lessons/${lessonId}/progress`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  );
}

export async function fetchLmsLessonNotes(
  accessToken: string,
  lessonKey: string,
): Promise<LmsApiResult<{ note: LmsLessonNote | null }>> {
  return fetchLmsJson<{ note: LmsLessonNote | null }>(
    accessToken,
    `/api/v1/lms/lesson-notes/${encodeURIComponent(lessonKey)}`,
  );
}

export async function saveLmsLessonNotes(
  accessToken: string,
  lessonKey: string,
  body: LmsLessonNoteSaveInput,
): Promise<LmsApiResult<{ note: LmsLessonNote }>> {
  return fetchLmsJson<{ note: LmsLessonNote }>(
    accessToken,
    `/api/v1/lms/lesson-notes/${encodeURIComponent(lessonKey)}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  );
}

export async function saveAssignmentSubmission(
  accessToken: string,
  assignmentId: string,
  body: LmsSubmissionUpsertInput,
): Promise<LmsApiResult<{ assignment: LmsAssignment; submission: LmsSubmission }>> {
  return fetchLmsJson<{ assignment: LmsAssignment; submission: LmsSubmission }>(
    accessToken,
    `/api/v1/lms/assignments/${assignmentId}/submission`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  );
}

export async function createLmsCourse(
  accessToken: string,
  body: LmsCourseCreateInput,
): Promise<LmsApiResult<{ course: LmsCourse; instructor: LmsProfile | null }>> {
  return fetchLmsJson<{ course: LmsCourse; instructor: LmsProfile | null }>(
    accessToken,
    "/api/v1/lms/courses",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  );
}

export async function updateLmsCourse(
  accessToken: string,
  courseId: string,
  body: LmsCourseUpdateInput,
): Promise<LmsApiResult<{ course: LmsCourse }>> {
  return fetchLmsJson<{ course: LmsCourse }>(
    accessToken,
    `/api/v1/lms/courses/${courseId}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  );
}

export async function createLmsModule(
  accessToken: string,
  courseId: string,
  body: LmsModuleCreateInput,
): Promise<LmsApiResult<{ module: LmsModule }>> {
  return fetchLmsJson<{ module: LmsModule }>(
    accessToken,
    `/api/v1/lms/courses/${courseId}/modules`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  );
}

export async function updateLmsModule(
  accessToken: string,
  moduleId: string,
  body: LmsModuleUpdateInput,
): Promise<LmsApiResult<{ module: LmsModule }>> {
  return fetchLmsJson<{ module: LmsModule }>(
    accessToken,
    `/api/v1/lms/modules/${moduleId}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  );
}

export async function createLmsLesson(
  accessToken: string,
  moduleId: string,
  body: LmsLessonCreateInput,
): Promise<LmsApiResult<{ lesson: LmsLesson }>> {
  return fetchLmsJson<{ lesson: LmsLesson }>(
    accessToken,
    `/api/v1/lms/modules/${moduleId}/lessons`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  );
}

export async function updateLmsLesson(
  accessToken: string,
  lessonId: string,
  body: LmsLessonUpdateInput,
): Promise<LmsApiResult<{ lesson: LmsLesson }>> {
  return fetchLmsJson<{ lesson: LmsLesson }>(
    accessToken,
    `/api/v1/lms/lessons/${lessonId}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  );
}

export async function createLmsAssignment(
  accessToken: string,
  courseId: string,
  body: LmsAssignmentCreateInput,
): Promise<LmsApiResult<{ assignment: LmsAssignment }>> {
  return fetchLmsJson<{ assignment: LmsAssignment }>(
    accessToken,
    `/api/v1/lms/courses/${courseId}/assignments`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  );
}

export async function updateLmsAssignment(
  accessToken: string,
  assignmentId: string,
  body: LmsAssignmentUpdateInput,
): Promise<LmsApiResult<{ assignment: LmsAssignment }>> {
  return fetchLmsJson<{ assignment: LmsAssignment }>(
    accessToken,
    `/api/v1/lms/assignments/${assignmentId}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  );
}

async function fetchLmsJson<T>(
  accessToken: string,
  path: string,
  init?: RequestInit,
): Promise<LmsApiResult<T>> {
  try {
    const response = await fetch(`${getApiBaseUrl()}${path}`, {
      ...init,
      headers: {
        ...(init?.headers ?? {}),
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
    });

    const payload = await parseJson(response);

    if (!response.ok) {
      return {
        data: null,
        error: readErrorMessage(payload) ?? "The LMS request failed.",
        status: response.status,
      };
    }

    return {
      data: payload as T,
      error: null,
      status: response.status,
    };
  } catch (error) {
    return {
      data: null,
      error:
        error instanceof Error ? error.message : "The LMS request failed.",
      status: null,
    };
  }
}

async function parseJson(response: Response) {
  const contentType = response.headers.get("content-type") ?? "";

  if (!contentType.includes("application/json")) {
    return null;
  }

  return response.json();
}

function readErrorMessage(payload: unknown) {
  if (
    payload &&
    typeof payload === "object" &&
    "message" in payload &&
    typeof payload.message === "string"
  ) {
    return payload.message;
  }

  return null;
}

const { z } = require('zod');
const {
  REGISTRATION_STATUS,
  ACCESS_TYPES,
  ENROLLMENT_STATUS,
} = require('../../utils/constants');

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'المعرف غير صالح');

const updateApplicantStatusSchema = z.object({
  status: z.enum(Object.values(REGISTRATION_STATUS)).optional(),
  adminNotes: z.string().optional(),
});

const approvePaymentSchema = z.object({
  accessType: z.enum(Object.values(ACCESS_TYPES)).default(ACCESS_TYPES.COHORT),
  initialPassword: z
    .union([
      z.literal(''),
      z.string().min(6, 'كلمة المرور يجب أن تكون 6 أحرف على الأقل'),
    ])
    .optional(),
  adminNotes: z.string().optional(),
});

const createLessonSchema = z.object({
  courseId: objectIdSchema,
  moduleTitle: z.string().min(2, 'عنوان الموديل مطلوب').trim(),
  moduleNumber: z.coerce.number().min(1).default(1),
  title: z.string().min(2, 'عنوان المحاضرة مطلوب').trim(),
  order: z.coerce.number().min(1, 'ترتيب المحاضرة مطلوب'),
  youtubeVideoId: z.string().min(4, 'معرف فيديو يوتيوب مطلوب').trim(),
  duration: z.string().trim().default('1:30:00'),
  isPublished: z.boolean().default(false),
  releaseDate: z.coerce.date().nullable().optional(),
  description: z.string().optional().default(''),
  resources: z
    .array(
      z.object({
        title: z.string().min(1),
        url: z.string().url('رابط الملحق غير صالح'),
        type: z.enum(['github', 'drive', 'pdf', 'link']).default('link'),
      })
    )
    .optional()
    .default([]),
});

const updateLessonSchema = createLessonSchema.partial();

const createInstructorSchema = z.object({
  fullName: z.string().min(2, 'اسم المدرب مطلوب').max(100).trim(),
  email: z.string().email('البريد الإلكتروني غير صالح').trim().toLowerCase(),
  phone: z.string().trim().optional().default(''),
  specialty: z.string().max(120).trim().optional().default(''),
  bio: z.string().max(500).trim().optional().default(''),
  assignedCourses: z
    .array(objectIdSchema)
    .min(1, 'يجب تعيين مسار تدريبي واحد على الأقل للمدرب'),
  password: z
    .string()
    .min(6, 'كلمة المرور يجب أن تكون 6 أحرف على الأقل')
    .optional(),
});

const updateInstructorSchema = z.object({
  fullName: z.string().min(2).max(100).trim().optional(),
  email: z.string().email('البريد الإلكتروني غير صالح').trim().toLowerCase().optional(),
  phone: z.string().trim().optional(),
  specialty: z.string().max(120).trim().optional(),
  bio: z.string().max(500).trim().optional(),
  assignedCourses: z
    .array(objectIdSchema)
    .min(1, 'يجب تعيين مسار تدريبي واحد على الأقل للمدرب')
    .optional(),
  isActive: z.boolean().optional(),
});

const resetPasswordSchema = z.object({
  password: z
    .string()
    .min(6, 'كلمة المرور يجب أن تكون 6 أحرف على الأقل')
    .optional(),
});

const updateStudentAdminSchema = z.object({
  fullName: z.string().min(2).max(100).trim().optional(),
  phone: z.string().trim().optional(),
  isActive: z.boolean().optional(),
  newPassword: z
    .string()
    .min(6, 'كلمة المرور يجب أن تكون 6 أحرف على الأقل')
    .optional(),
  enrollment: z
    .object({
      courseId: objectIdSchema.optional(),
      accessType: z.enum(Object.values(ACCESS_TYPES)).optional(),
      status: z.enum(Object.values(ENROLLMENT_STATUS)).optional(),
      cohortName: z.string().trim().optional(),
      features: z
        .object({
          canAccessTasks: z.boolean().optional(),
          canAccessExams: z.boolean().optional(),
          showInLeaderboard: z.boolean().optional(),
        })
        .optional(),
    })
    .optional(),
});

const roadmapItemSchema = z.object({
  moduleNumber: z.coerce.number().int().min(1),
  title: z.string().trim().min(2).max(200),
  duration: z.string().trim().min(1).max(80),
  topics: z.array(z.string().trim().max(300)).optional().default([]),
  project: z.string().trim().max(300).optional().default(''),
});

const updateCourseSchema = z.object({
  title: z.string().trim().min(2).max(150).optional(),
  shortDescription: z.string().trim().max(400).optional(),
  description: z.string().trim().max(3000).optional(),
  level: z.string().trim().max(120).optional(),
  duration: z.string().trim().max(100).optional(),
  price: z.coerce.number().min(0).max(500000).optional(),
  offerPrice: z.coerce.number().min(0).max(500000).nullable().optional(),
  hasOffer: z.boolean().optional(),
  offerBadge: z.string().trim().max(120).optional(),
  offerNote: z.string().trim().max(250).optional(),
  offerEndsAt: z.preprocess(
    (value) => (value === '' || value === undefined ? null : value),
    z.coerce.date().nullable().optional()
  ),
  guaranteeText: z.string().trim().max(500).optional(),
  whatsappSupportNumber: z.string().trim().max(25).optional(),
  features: z.array(z.string().trim().max(250)).max(20).optional(),
  isRegistrationOpen: z.boolean().optional(),
  cohortName: z.string().trim().max(120).optional(),
  startDate: z.preprocess(
    (value) => (value === '' || value === undefined ? null : value),
    z.coerce.date().nullable().optional()
  ),
  roadmap: z.array(roadmapItemSchema).max(30).optional(),
});

const announcementTemplateSchema = z.object({
  badge: z.string().trim().max(100).optional(),
  title: z.string().trim().max(220).optional(),
  details: z.string().trim().max(500).optional(),
  buttonText: z.string().trim().max(80).optional(),
});

const updateAnnouncementSchema = z.object({
  isEnabled: z.boolean().optional(),
  mode: z.enum(['course', 'custom']).optional(),
  selectedCourseSlug: z.string().trim().max(100).optional(),
  templates: z.record(z.string(), announcementTemplateSchema).optional(),
  custom: announcementTemplateSchema
    .extend({
      buttonLink: z
        .string()
        .trim()
        .max(250)
        .refine(
          (val) => !val || val.startsWith('#') || val.startsWith('/') || /^https:\/\//i.test(val),
          'رابط الإعلان غير مسموح به'
        )
        .optional(),
    })
    .optional(),
});

const idParamSchema = z.object({ id: objectIdSchema });
const courseIdParamSchema = z.object({ courseId: objectIdSchema });

module.exports = {
  updateApplicantStatusSchema,
  approvePaymentSchema,
  createLessonSchema,
  updateLessonSchema,
  createInstructorSchema,
  updateInstructorSchema,
  resetPasswordSchema,
  updateStudentAdminSchema,
  updateCourseSchema,
  updateAnnouncementSchema,
  idParamSchema,
  courseIdParamSchema,
};

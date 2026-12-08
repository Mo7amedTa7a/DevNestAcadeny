const { z } = require('zod');

const objectIdSchema = z.string().trim().regex(/^[0-9a-fA-F]{24}$/, 'المعرف غير صالح');

const updateProgressSchema = z
  .object({
    watchSessionToken: z.string().min(10, 'توكن جلسة المشاهدة مطلوب').max(2048),
    event: z.enum(['start', 'heartbeat', 'pause', 'ended']).default('heartbeat'),
    positionSeconds: z.coerce.number().min(0).max(86400),
  })
  .strict();

const resolveVideoTokenSchema = z.object({
  token: z.string().min(10, 'توكن الفيديو مطلوب').max(2048),
});

const studentIdParamSchema = z.object({ id: objectIdSchema });
const studentCourseIdParamSchema = z.object({ courseId: objectIdSchema });

module.exports = {
  updateProgressSchema,
  resolveVideoTokenSchema,
  studentIdParamSchema,
  studentCourseIdParamSchema,
};

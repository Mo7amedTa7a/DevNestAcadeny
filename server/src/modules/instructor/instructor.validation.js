const { z } = require('zod');

const courseParamSchema = z.object({
  courseId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'معرف المسار غير صالح'),
});

const idParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'المعرف غير صالح'),
});

const studentTrackParamSchema = z.object({
  studentId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'معرف الطالب غير صالح'),
  courseId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'معرف المسار غير صالح'),
});

module.exports = {
  courseParamSchema,
  idParamSchema,
  studentTrackParamSchema,
};

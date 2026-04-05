import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
    },
    termId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Term",
      required: true,
    },
    facultyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    rating: { type: Number, min: 1, max: 5, required: true },
    goodPoints: { type: String, required: true, trim: true },
    badPoints: { type: String, default: "", trim: true },
    suggestions: { type: String, default: "", trim: true },
    complaintFlag: { type: Boolean, default: false },
  },
  { timestamps: true },
);

feedbackSchema.index(
  { studentId: 1, subjectId: 1, termId: 1 },
  { unique: true },
);

feedbackSchema.set("toJSON", {
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    if (ret.studentId && ret.studentId.name) {
      ret.student = { ...ret.studentId };
      ret.student.id = ret.student._id
        ? ret.student._id.toString()
        : ret.student.id;
      delete ret.student._id;
      delete ret.student.__v;
      delete ret.student.passwordHash;
      ret.studentId = ret.student.id;
    } else {
      ret.studentId = ret.studentId?.toString?.() || ret.studentId;
    }

    if (ret.subjectId && ret.subjectId.name) {
      ret.subject = { ...ret.subjectId };
      ret.subject.id = ret.subject._id
        ? ret.subject._id.toString()
        : ret.subject.id;
      delete ret.subject._id;
      delete ret.subject.__v;
      ret.subjectId = ret.subject.id;
    } else {
      ret.subjectId = ret.subjectId?.toString?.() || ret.subjectId;
    }

    if (ret.termId && ret.termId.name) {
      ret.term = { ...ret.termId };
      ret.term.id = ret.term._id ? ret.term._id.toString() : ret.term.id;
      delete ret.term._id;
      delete ret.term.__v;
      ret.termId = ret.term.id;
    } else {
      ret.termId = ret.termId?.toString?.() || ret.termId;
    }

    if (ret.facultyId && ret.facultyId.name) {
      ret.faculty = { ...ret.facultyId };
      ret.faculty.id = ret.faculty._id
        ? ret.faculty._id.toString()
        : ret.faculty.id;
      delete ret.faculty._id;
      delete ret.faculty.__v;
      delete ret.faculty.passwordHash;
      ret.facultyId = ret.faculty.id;
    } else {
      ret.facultyId = ret.facultyId?.toString?.() || ret.facultyId;
    }
    ret.submittedAt = ret.createdAt;
    delete ret._id;
    delete ret.__v;
    delete ret.createdAt;
    delete ret.updatedAt;
    return ret;
  },
});

export const Feedback = mongoose.model("Feedback", feedbackSchema);

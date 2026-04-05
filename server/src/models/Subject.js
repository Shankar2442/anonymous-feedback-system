import mongoose from "mongoose";

const subjectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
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
    department: { type: String, required: true, trim: true },
  },
  { timestamps: true },
);

subjectSchema.set("toJSON", {
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();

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
      ret.facultyId = ret.faculty.id;
    } else {
      ret.facultyId = ret.facultyId?.toString?.() || ret.facultyId;
    }
    delete ret._id;
    delete ret.__v;
    delete ret.updatedAt;
    return ret;
  },
});

export const Subject = mongoose.model("Subject", subjectSchema);

import express from "express";
import { Feedback } from "../models/Feedback.js";
import { Subject } from "../models/Subject.js";
import { Term } from "../models/Term.js";
import { User } from "../models/User.js";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { feedbackCreateSchema } from "../validators/feedback.validators.js";
import { AppError, asyncHandler } from "../utils/appError.js";

export const feedbackRouter = express.Router();

feedbackRouter.get(
  "/export/admin",
  requireAuth,
  requireRole("admin"),
  asyncHandler(async (req, res) => {
    const feedbacks = await Feedback.find()
      .populate("studentId", "name email")
      .populate("subjectId", "name code")
      .populate("termId", "name")
      .populate("facultyId", "name email")
      .sort({ createdAt: -1 });

    const exportData = feedbacks.map((f) => ({
      "Student Name": f.studentId?.name || "N/A",
      "Student Email": f.studentId?.email || "N/A",
      Term: f.termId?.name || "N/A",
      "Subject Code": f.subjectId?.code || "N/A",
      "Subject Name": f.subjectId?.name || "N/A",
      "Faculty Name": f.facultyId?.name || "N/A",
      Rating: f.rating,
      "Good Points": f.goodPoints || "",
      "Bad Points": f.badPoints || "",
      Suggestions: f.suggestions || "",
      Date: new Date(f.createdAt).toLocaleDateString(),
    }));

    res.json(exportData);
  }),
);

feedbackRouter.get(
  "/export/faculty-performance",
  requireAuth,
  requireRole("admin"),
  asyncHandler(async (req, res) => {
    const faculties = await User.find({ role: "faculty" });
    const performanceData = [];

    for (const faculty of faculties) {
      const stats = await Feedback.aggregate([
        { $match: { facultyId: faculty._id } },
        {
          $group: {
            _id: null,
            averageRating: { $avg: "$rating" },
            totalFeedbacks: { $sum: 1 },
          },
        },
      ]);

      performanceData.push({
        "Faculty Name": faculty.name,
        Email: faculty.email,
        "Average Rating":
          stats.length > 0 ? stats[0].averageRating.toFixed(2) : "No Feedback",
        "Total Feedback Submissions":
          stats.length > 0 ? stats[0].totalFeedbacks : 0,
      });
    }

    res.json(performanceData);
  }),
);

feedbackRouter.post(
  "/",
  requireAuth,
  requireRole("student"),
  validate(feedbackCreateSchema),
  asyncHandler(async (req, res) => {
    const {
      subjectId,
      termId,
      rating,
      goodPoints,
      badPoints,
      suggestions,
      complaintFlag,
    } = req.body;
    const subject = await Subject.findById(subjectId);
    const term = await Term.findById(termId);

    if (!subject) {
      throw new AppError(400, "Selected subject is invalid");
    }

    if (!term) {
      throw new AppError(400, "Selected term is invalid");
    }

    if (subject.termId.toString() !== termId) {
      throw new AppError(400, "Subject does not belong to the selected term");
    }

    const existing = await Feedback.findOne({
      studentId: req.user._id,
      subjectId,
      termId,
    });

    if (existing) {
      throw new AppError(
        409,
        "Feedback already submitted for this subject in the selected term",
      );
    }

    const feedback = await Feedback.create({
      studentId: req.user._id,
      subjectId,
      termId,
      facultyId: subject.facultyId,
      rating,
      goodPoints,
      badPoints,
      suggestions,
      complaintFlag,
    });

    await feedback.populate([
      {
        path: "studentId",
        select: "name email department role isActive createdAt",
      },
      { path: "subjectId", select: "name code department facultyId termId" },
      { path: "termId", select: "name startDate endDate isActive createdAt" },
      {
        path: "facultyId",
        select: "name email role department isActive createdAt",
      },
    ]);

    const payload = feedback.toJSON();
    payload.studentName = payload.student?.name;
    payload.studentEmail = payload.student?.email;

    res.status(201).json(payload);
  }),
);

feedbackRouter.get(
  "/mine",
  requireAuth,
  requireRole("student"),
  asyncHandler(async (req, res) => {
    const feedbacks = await Feedback.find({ studentId: req.user._id })
      .populate("subjectId", "name code department facultyId termId")
      .populate("termId", "name startDate endDate isActive createdAt")
      .sort({ createdAt: -1 });

    res.json(feedbacks.map((f) => f.toJSON()));
  }),
);

feedbackRouter.get(
  "/faculty",
  requireAuth,
  requireRole("faculty"),
  asyncHandler(async (req, res) => {
    const feedbacks = await Feedback.find({ facultyId: req.user._id })
      .populate("subjectId", "name code department facultyId termId")
      .populate("termId", "name startDate endDate isActive createdAt")
      .sort({ createdAt: -1 });

    const payload = feedbacks.map((feedback) => {
      const data = feedback.toJSON();
      delete data.student;
      delete data.studentId;
      return data;
    });

    res.json(payload);
  }),
);

feedbackRouter.get(
  "/",
  requireAuth,
  requireRole("admin"),
  asyncHandler(async (_req, res) => {
    const feedbacks = await Feedback.find()
      .populate("studentId", "name email department role isActive createdAt")
      .populate("subjectId", "name code department facultyId termId")
      .populate("termId", "name startDate endDate isActive createdAt")
      .populate("facultyId", "name email department role isActive createdAt")
      .sort({ createdAt: -1 });

    const payload = feedbacks.map((feedback) => {
      const data = feedback.toJSON();
      data.studentName = data.student?.name;
      data.studentEmail = data.student?.email;
      return data;
    });

    res.json(payload);
  }),
);

feedbackRouter.delete(
  "/:id",
  requireAuth,
  requireRole("admin"),
  asyncHandler(async (req, res) => {
    const deleted = await Feedback.findByIdAndDelete(req.params.id);

    if (!deleted) {
      throw new AppError(404, "Feedback not found");
    }

    res.status(204).send();
  }),
);

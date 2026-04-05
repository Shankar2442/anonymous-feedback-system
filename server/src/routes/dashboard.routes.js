import express from "express";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";
import { User } from "../models/User.js";
import { Term } from "../models/Term.js";
import { Subject } from "../models/Subject.js";
import { Feedback } from "../models/Feedback.js";
import { asyncHandler } from "../utils/appError.js";

export const dashboardRouter = express.Router();

dashboardRouter.get(
  "/admin",
  requireAuth,
  requireRole("admin"),
  asyncHandler(async (_req, res) => {
    const [users, terms, subjects, feedbacks] = await Promise.all([
      User.find().sort({ createdAt: -1 }),
      Term.find().sort({ startDate: -1 }),
      Subject.find().sort({ createdAt: -1 }),
      Feedback.find()
        .populate("studentId", "name email department role isActive createdAt")
        .populate("subjectId", "name code department facultyId termId")
        .sort({ createdAt: -1 }),
    ]);

    const subjectStats = subjects.map((subject) => {
      const subjectFeedbacks = feedbacks.filter((feedback) => {
        const feedbackSubjId =
          feedback.subjectId?._id?.toString() || feedback.subjectId?.toString();
        return feedbackSubjId === subject._id.toString();
      });
      const averageRating = subjectFeedbacks.length
        ? Number(
            (
              subjectFeedbacks.reduce((sum, item) => sum + item.rating, 0) /
              subjectFeedbacks.length
            ).toFixed(1),
          )
        : 0;

      return {
        id: subject._id.toString(),
        code: subject.code,
        name: subject.name,
        averageRating,
        count: subjectFeedbacks.length,
      };
    });

    const recentFeedbacks = feedbacks.slice(0, 5).map((feedback) => ({
      id: feedback._id.toString(),
      studentName: feedback.studentId?.name,
      studentEmail: feedback.studentId?.email,
      subjectId:
        feedback.subjectId?._id?.toString?.() ||
        feedback.subjectId?.toString?.(),
      rating: feedback.rating,
      submittedAt: feedback.createdAt,
    }));

    res.json({
      counts: {
        students: users.filter((user) => user.role === "student").length,
        faculty: users.filter((user) => user.role === "faculty").length,
        admins: users.filter((user) => user.role === "admin").length,
        activeTerms: terms.filter((term) => term.isActive).length,
        subjects: subjects.length,
        feedbacks: feedbacks.length,
      },
      roleDistribution: {
        students: users.filter((user) => user.role === "student").length,
        faculty: users.filter((user) => user.role === "faculty").length,
        admins: users.filter((user) => user.role === "admin").length,
      },
      subjectStats,
      recentFeedbacks,
    });
  }),
);

dashboardRouter.get(
  "/faculty",
  requireAuth,
  requireRole("faculty"),
  asyncHandler(async (req, res) => {
    const [subjects, feedbacks, terms] = await Promise.all([
      Subject.find({ facultyId: req.user._id }).sort({ createdAt: -1 }),
      Feedback.find({ facultyId: req.user._id })
        .populate("subjectId", "name code department facultyId termId")
        .populate("termId", "name startDate endDate isActive createdAt")
        .sort({ createdAt: -1 }),
      Term.find().sort({ startDate: -1 }),
    ]);

    const normalizedFeedbacks = feedbacks.map((feedback) => {
      const data = feedback.toJSON();
      data.subject = data.subjectId;
      data.term = data.termId;
      data.subjectId = data.subject?.id || data.subjectId;
      data.termId = data.term?.id || data.termId;
      delete data.student;
      delete data.studentId;
      return data;
    });

    res.json({
      subjects: subjects.map((subject) => subject.toJSON()),
      feedbacks: normalizedFeedbacks,
      terms: terms.map((term) => term.toJSON()),
    });
  }),
);

import express from "express";
import { Subject } from "../models/Subject.js";
import { User } from "../models/User.js";
import { Term } from "../models/Term.js";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { subjectSchema } from "../validators/subject.validators.js";
import { AppError, asyncHandler } from "../utils/appError.js";

export const subjectRouter = express.Router();

subjectRouter.get(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    const filter = {};

    if (req.query.termId) {
      filter.termId = req.query.termId;
    }

    const subjects = await Subject.find(filter)
      .populate("facultyId", "name email role department isActive createdAt")
      .populate("termId", "name startDate endDate isActive createdAt")
      .sort({ createdAt: -1 });

    res.json(subjects.map((s) => s.toJSON()));
  }),
);

subjectRouter.post(
  "/",
  requireAuth,
  requireRole("admin"),
  validate(subjectSchema),
  asyncHandler(async (req, res) => {
    const { facultyId, termId, code } = req.body;
    const faculty = await User.findById(facultyId);
    const term = await Term.findById(termId);

    if (!faculty || faculty.role !== "faculty") {
      throw new AppError(400, "Selected faculty is invalid");
    }

    if (!term) {
      throw new AppError(400, "Selected term is invalid");
    }

    const duplicate = await Subject.findOne({ code: code.toUpperCase() });
    if (duplicate) {
      throw new AppError(409, "A subject with this code already exists");
    }

    const subject = await Subject.create({
      ...req.body,
      code: code.toUpperCase(),
    });
    res.status(201).json(subject.toJSON());
  }),
);

subjectRouter.put(
  "/:id",
  requireAuth,
  requireRole("admin"),
  validate(subjectSchema),
  asyncHandler(async (req, res) => {
    const { facultyId, termId, code } = req.body;
    const faculty = await User.findById(facultyId);
    const term = await Term.findById(termId);

    if (!faculty || faculty.role !== "faculty") {
      throw new AppError(400, "Selected faculty is invalid");
    }

    if (!term) {
      throw new AppError(400, "Selected term is invalid");
    }

    const duplicate = await Subject.findOne({
      code: code.toUpperCase(),
      _id: { $ne: req.params.id },
    });
    if (duplicate) {
      throw new AppError(409, "A subject with this code already exists");
    }

    const subject = await Subject.findByIdAndUpdate(
      req.params.id,
      { ...req.body, code: code.toUpperCase() },
      { new: true, runValidators: true },
    );

    if (!subject) {
      throw new AppError(404, "Subject not found");
    }

    res.json(subject.toJSON());
  }),
);

subjectRouter.delete(
  "/:id",
  requireAuth,
  requireRole("admin"),
  asyncHandler(async (req, res) => {
    const deleted = await Subject.findByIdAndDelete(req.params.id);

    if (!deleted) {
      throw new AppError(404, "Subject not found");
    }

    res.status(204).send();
  }),
);

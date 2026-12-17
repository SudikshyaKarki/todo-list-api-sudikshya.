
import express from "express";
import mongoose from "mongoose";
import Task from "../models/Task.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// All task routes require authentication
router.use(protect);

// Create a new task
router.post("/", async (req, res, next) => {
  try {
    const { title, description, isCompleted, dueDate } = req.body || {};

    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ message: "Task title is required" });
    }

    if (description !== undefined && typeof description !== "string") {
      return res.status(400).json({ message: "Description must be a string" });
    }

    if (isCompleted !== undefined && typeof isCompleted !== "boolean") {
      return res.status(400).json({ message: "isCompleted must be true or false" });
    }

    if (dueDate !== undefined && dueDate !== null && isNaN(Date.parse(dueDate))) {
      return res.status(400).json({ message: "Invalid due date" });
    }

    const task = await Task.create({
      user: req.user._id,
      title,
      description,
      isCompleted,
      dueDate
    });

    res.status(201).json({
      message: "Task created successfully",
      task
    });
  } catch (error) {
    next(error);
  }
});

// Get all tasks belonging to the logged-in user
router.get("/", async (req, res, next) => {
  try {
    const filter = { user: req.user._id };

    if (req.query.completed !== undefined) {
      if (!["true", "false"].includes(req.query.completed)) {
        return res.status(400).json({
          message: "completed must be true or false"
        });
      }

      filter.isCompleted = req.query.completed === "true";
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      count: tasks.length,
      tasks
    });
  } catch (error) {
    next(error);
  }
});

// Get one task by ID
router.get("/:id", async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }

    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.status(200).json({ task });
  } catch (error) {
    next(error);
  }
});

// Update a task
router.patch("/:id", async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }

    const updates = req.body;

    if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
      return res.status(400).json({ message: "Invalid request body" });
    }

    const allowedFields = ["title", "description", "isCompleted", "dueDate"];
    const updateFields = Object.keys(updates);

    if (
      updateFields.length === 0 ||
      updateFields.some(field => !allowedFields.includes(field))
    ) {
      return res.status(400).json({
        message: "Invalid or empty update fields"
      });
    }

    if ("title" in updates &&
      (typeof updates.title !== "string" || !updates.title.trim())) {
      return res.status(400).json({ message: "Title cannot be empty" });
    }

    if ("description" in updates && typeof updates.description !== "string") {
      return res.status(400).json({ message: "Description must be a string" });
    }

    if ("isCompleted" in updates && typeof updates.isCompleted !== "boolean") {
      return res.status(400).json({
        message: "isCompleted must be true or false"
      });
    }

    if (
      "dueDate" in updates &&
      updates.dueDate !== null &&
      (typeof updates.dueDate !== "string" || isNaN(Date.parse(updates.dueDate)))
    ) {
      return res.status(400).json({ message: "Invalid due date" });
    }

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updates,
      { new: true, runValidators: true }
    );

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.status(200).json({
      message: "Task updated successfully",
      task
    });
  } catch (error) {
    next(error);
  }
});

// Delete a task
router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }

    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.status(200).json({
      message: "Task deleted successfully",
      task
    });
  } catch (error) {
    next(error);
  }
});

export default router;

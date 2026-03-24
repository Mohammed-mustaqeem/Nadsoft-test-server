import express from "express";
import {
  createStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
} from "../Controllers/studentController.js";

const router = express.Router();

router.post("/create", createStudent);
router.get("/all", getStudents);
router.get("/:id", getStudentById);
router.put("/update/:id", updateStudent);
router.delete("/:id", deleteStudent);

export default router;


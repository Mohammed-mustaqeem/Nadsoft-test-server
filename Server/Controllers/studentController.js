import { pool } from "../Config/db.js";

// ✅ CREATE STUDENT
export const createStudent = async (req, res) => {
  try {
    const { name, email, age, marks } = req.body;

    if (!name || !email || !age) {
      return res.status(400).json({
        error: "Name, email and age are required",
      });
    }

    // ✅ Check email already exists
    const emailCheck = await pool.query(
      "SELECT id FROM students WHERE email = $1",
      [email],
    );

    if (emailCheck.rows.length > 0) {
      return res.status(409).json({ error: "Email already exists" });
    }

    const studentResult = await pool.query(
      "INSERT INTO students (name, email, age) VALUES ($1, $2, $3) RETURNING *",
      [name, email, age],
    );

    const student = studentResult.rows[0];

    // Insert marks
    if (marks && marks.length > 0) {
      for (let mark of marks) {
        await pool.query(
          "INSERT INTO marks (student_id, subject, score) VALUES ($1, $2, $3)",
          [student.id, mark.subject, mark.score],
        );
      }
    }

    res.status(201).json(student);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ GET ALL STUDENTS WITH PAGINATION
export const getStudents = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;

    const offset = (page - 1) * limit;

    const totalResult = await pool.query('SELECT COUNT(*) FROM students');
    const total = parseInt(totalResult.rows[0].count);

    const result = await pool.query(
      `
      SELECT 
        s.id,
        s.name,
        s.email,
        s.age,
        COALESCE(
          json_agg(
            json_build_object(
              'subject', m.subject,
              'score', m.score
            )
          ) FILTER (WHERE m.id IS NOT NULL),
          '[]'
        ) AS marks
      FROM students s
      LEFT JOIN marks m ON s.id = m.student_id
      GROUP BY s.id
      ORDER BY s.id DESC
      LIMIT $1 OFFSET $2
      `,
      [limit, offset],
    );

    res.json({
      total,
      page,
      limit,
      data: result.rows
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET ONE WITH MARKS
export const getStudentById = async (req, res) => {
  const { id } = req.params;

  try {
    const student = await pool.query("SELECT * FROM students WHERE id = $1", [
      id,
    ]);
    if (student.rows.length === 0) {
      return res.status(404).json({ message: "Record not found" });
    }

    const marks = await pool.query(
      "SELECT * FROM marks WHERE student_id = $1",
      [id],
    );

    res.json({
      student: student.rows[0],
      marks: marks.rows,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// UPDATE
export const updateStudent = async (req, res) => {
  const { id } = req.params;
  const { name, email, age } = req.body;

  try {
    const result = await pool.query(
      "UPDATE students SET name=$1, email=$2, age=$3 WHERE id=$4 RETURNING *",
      [name, email, age, id],
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE
export const deleteStudent = async (req, res) => {
  const { id } = req.params;

  try {
    await pool.query("DELETE FROM students WHERE id=$1", [id]);
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

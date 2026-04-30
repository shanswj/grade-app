require("dotenv").config()
const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors")

const app = express()
app.use(cors())
app.use(express.json())

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.log("❌ Error:", err.message))

const studentSchema = new mongoose.Schema({
  name:    { type: String, required: true },
  subject: { type: String, required: true },
  score:   { type: Number, required: true }
})

const Student = mongoose.model("Student", studentSchema)

// GET all students
app.get("/api/students", async (req, res) => {
  const students = await Student.find()
  res.json(students)
})

// POST add student
app.post("/api/students", async (req, res) => {
  const { name, subject, score } = req.body
  if (!name || !subject || score === undefined) {
    return res.status(400).json({ error: "All fields required" })
  }
  const student = new Student({ name, subject, score })
  const saved = await student.save()
  res.status(201).json(saved)
})

// PUT update student
app.put("/api/students/:id", async (req, res) => {
  const updated = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true })
  res.json(updated)
})

// DELETE student
app.delete("/api/students/:id", async (req, res) => {
  await Student.findByIdAndDelete(req.params.id)
  res.json({ message: "Deleted" })
})

app.listen(5000, () => console.log("🚀 Server on port 5000"))
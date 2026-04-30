import { useState, useEffect } from "react"

export default function App() {

  const [students, setStudents] = useState([])
  const [name,    setName]    = useState("")
  const [subject, setSubject] = useState("")
  const [score,   setScore]   = useState("")
  const [editId,  setEditId]  = useState(null)
  const [error,   setError]   = useState("")

  useEffect(() => {
    fetchStudents()
  }, [])

  const fetchStudents = async () => {
    const res  = await fetch("/api/students")
    const data = await res.json()
    setStudents(data)
  }

  const handleSubmit = async () => {
    if (!name || !subject || !score) {
      setError("Please fill in all fields")
      return
    }
    setError("")

    if (editId) {
      const res = await fetch(`/api/students/${editId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, subject, score: Number(score) })
      })
      const updated = await res.json()
      setStudents(students.map(s => s._id === editId ? updated : s))
      setEditId(null)
    } else {
      const res = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, subject, score: Number(score) })
      })
      const newStudent = await res.json()
      setStudents([...students, newStudent])
    }

    setName(""); setSubject(""); setScore("")
  }

  const handleDelete = async (id) => {
    await fetch(`/api/students/${id}`, { method: "DELETE" })
    setStudents(students.filter(s => s._id !== id))
  }

  const handleEdit = (student) => {
    setEditId(student._id)
    setName(student.name)
    setSubject(student.subject)
    setScore(student.score)
  }

  const passed   = students.filter(s => s.score >= 50)
  const failed   = students.filter(s => s.score < 50)
  const average  = students.length > 0
    ? (students.reduce((total, s) => total + s.score, 0) / students.length).toFixed(1)
    : 0

  const subjectNames    = [...new Set(students.map(s => s.subject))]
  const subjectAverages = subjectNames.map(sub => {
    const subStudents = students.filter(s => s.subject === sub)
    const avg = subStudents.reduce((t, s) => t + s.score, 0) / subStudents.length
    return { subject: sub, avg: avg.toFixed(1) }
  })
  const struggling = subjectAverages.filter(s => s.avg < 50)

  return (
    <div style={{ fontFamily: "Arial", maxWidth: 900, margin: "0 auto", padding: 24 }}>
      <h1>🎓 Grade Management System</h1>
      <p style={{ color: "#555" }}>Forward College Admin Panel</p>
      <hr />

      <div style={{ display: "flex", gap: 16, margin: "20px 0" }}>
        <StatBox label="Total Students" value={students.length} color="#4a90e2" />
        <StatBox label="Passed (≥50%)"  value={passed.length}  color="green"   />
        <StatBox label="Failed (<50%)"  value={failed.length}  color="red"     />
        <StatBox label="Class Average"  value={average + "%"}  color="orange"  />
      </div>

      {struggling.length > 0 && (
        <div style={{ background: "#fff3cd", padding: 12, borderRadius: 8, marginBottom: 16 }}>
          <strong>⚠️ Struggling Topics: </strong>
          {struggling.map(s => `${s.subject} (avg: ${s.avg}%)`).join(", ")}
        </div>
      )}

      <div style={{ background: "#1e1e1e", padding: 16, borderRadius: 8, marginBottom: 24, color: "#000" }}>
        
        {error && <p style={{ color: "red" }}>{error}</p>}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <input  placeholder="Student name"  value={name}    onChange={e => setName(e.target.value)}    style={inputStyle} />
          <input  placeholder="Subject"       value={subject} onChange={e => setSubject(e.target.value)} style={inputStyle} />
          <input  placeholder="Score (0-100)" value={score}   onChange={e => setScore(e.target.value)}   style={inputStyle} type="number" />
          <button onClick={handleSubmit} style={{ ...btnStyle, background: editId ? "orange" : "#4a90e2" }}>
            {editId ? "Update" : "Add Student"}
          </button>
          {editId && (
            <button onClick={() => { setEditId(null); setName(""); setSubject(""); setScore("") }}
              style={{ ...btnStyle, background: "#999" }}>
              Cancel
            </button>
          )}
        </div>
      </div>

      <h2>📋 All Students ({students.length})</h2>
      {students.length === 0 ? (
        <p style={{ color: "#999" }}>No students yet. Add one above!</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#eee" }}>
              <th style={thStyle}>Name</th>
              <th style={thStyle}>Subject</th>
              <th style={thStyle}>Score</th>
              <th style={thStyle}>Status</th>
              <th style={thStyle}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.map(s => (
              <tr key={s._id} style={{ borderBottom: "1px solid #ddd" }}>
                <td style={tdStyle}>{s.name}</td>
                <td style={tdStyle}>{s.subject}</td>
                <td style={tdStyle}><strong>{s.score}%</strong></td>
                <td style={tdStyle}>
                  <span style={{ color: s.score >= 50 ? "green" : "red", fontWeight: "bold" }}>
                    {s.score >= 50 ? "✅ Pass" : "❌ Fail"}
                  </span>
                </td>
                <td style={tdStyle}>
                  <button onClick={() => handleEdit(s)}       style={{ ...btnStyle, background: "orange", marginRight: 6 }}>Edit</button>
                  <button onClick={() => handleDelete(s._id)} style={{ ...btnStyle, background: "red"    }}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

function StatBox({ label, value, color }) {
  return (
    <div style={{ flex: 1, background: "#fff", border: `2px solid ${color}`, borderRadius: 8, padding: 16, textAlign: "center" }}>
      <div style={{ fontSize: 28, fontWeight: "bold", color }}>{value}</div>
      <div style={{ fontSize: 13, color: "#555" }}>{label}</div>
    </div>
  )
}

const inputStyle = { padding: "8px 12px", fontSize: 14, borderRadius: 6, border: "1px solid #ccc", minWidth: 160 }
const btnStyle   = { padding: "8px 16px", fontSize: 14, borderRadius: 6, color: "#fff", cursor: "pointer", border: "none" }
const thStyle    = { padding: "10px 12px", textAlign: "left", fontWeight: "bold" }
const tdStyle    = { padding: "10px 12px" }
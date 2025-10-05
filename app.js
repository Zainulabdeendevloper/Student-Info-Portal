const express = require("express");
const app = express();
const path = require("path");
const fs = require("fs");


const dataPath = path.join(__dirname, "data", "data.json");


app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());


function getStudents() {
    if (!fs.existsSync(dataPath)) return [];
    return JSON.parse(fs.readFileSync(dataPath));
}

function saveStudents(students) {
    fs.writeFileSync(dataPath, JSON.stringify(students, null, 2));
}




app.get("/", (req, res) => {
    res.render("addStudesnt"); 
});


app.post("/add-student", (req, res) => {
    const { name, id, className, age, subject, marks, status } = req.body;

    if (!name || !id || !className || !age || !subject || !marks || !status) {
        return res.send("All fields are required!");
    }

    const students = getStudents();

    
    const exists = students.find(s => s.id == id);
    if (exists) return res.send("Student with this ID already exists!");

    const newStudent = { name, id, class: className, age, subject, marks, status };
    students.push(newStudent);
    saveStudents(students);

    res.redirect("/all"); 
});


app.get("/all", (req, res) => {
    const students = getStudents();
    res.render("all", { students }); 
});


app.get("/search", (req, res) => {
    const students = getStudents();
    const query = req.query.q?.toLowerCase() || "";
    const results = students.filter(
        s =>
            s.name.toLowerCase().includes(query) ||
            s.id.toString() === query
    );
    res.render("search", { results, query });
});


app.get("/student/:id", (req, res) => {
    const students = getStudents();
    const studentId = parseInt(req.params.id);
    const student = students.find(s => s.id === studentId);
    if (!student) return res.status(404).send("Student not found");
    res.render("studentDetails", { student });
});


const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
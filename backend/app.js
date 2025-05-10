// const express = require('express');
// const connectDB = require('./Database/DB-connection');
// require("dotenv").config();
// const cors = require('cors');
// const session =require ("express-session");
// const passport = require("passport");
// const authRoute = require("./routes/auth")
// const chatRoute = require("./routes/Chat");
// const deployRoute = require("./routes/deploy")
// const path = require('path');
// const upload = require('./multer/upload');


// const app = express()
// connectDB();


// app.use(express.json());
// const allowedOrigins = [
//   "https://devplex-ai-sigma.vercel.app",
//   "https://www.devplex.in",
//   "https://devplex.in",
//   "http://localhost:5173",
//   "http://localhost:5174"
// ];

// app.use(
//   cors({
//     origin: function (origin, callback) {
//       if (!origin || allowedOrigins.includes(origin)) {
//         callback(null, true);
//       } else {
//         callback(new Error("Not allowed by CORS"));
//       }
//     },
//     credentials: true, // Allow cookies and authentication headers
//     methods: "GET, POST, PUT, DELETE, OPTIONS",
//     allowedHeaders:
//       "Origin, X-Requested-With, Content-Type, Accept, Authorization",
//   })
// );

// app.use(
//   session({
//     secret: process.env.JWT_SECRET,
//     resave: false,
//     saveUninitialized: true,
//   })
// );
// app.use(passport.initialize());
// app.use(passport.session());

// app.use("/auth", authRoute);
// app.use("/api", chatRoute);
// app.use("/api", deployRoute);


// app.use("/uploads", express.static(path.join(__dirname, "uploads")));


// app.get('/', (req, res) => {
//   res.send('Hello, Devplex-AI!');
// });

// app.post("/upload", upload.single("file"), (req, res) => {
//   console.log("File Uploaded:", req.file); // Debugging

//   if (!req.file) {
//     return res.status(400).json({ error: "No file uploaded" });
//   }

//   res.json({ filePath: `${req.file.filename}` });
// });

// const PORT = process.env.PORT || 5000;

// app.listen(PORT, () => {
//   console.log(`Server running at ${PORT}`);
// });
const express = require("express");
const connectDB = require("./Database/DB-connection");
require("dotenv").config();
const cors = require("cors");
const session = require("express-session");
const passport = require("passport");
const authRoute = require("./routes/auth");
const chatRoute = require("./routes/Chat");
const deployRoute = require("./routes/deploy");
const upload = require("./multer/upload"); // This now points to the Cloudinary upload config

const app = express();
connectDB();

app.use(express.json());

const allowedOrigins = [
  "https://devplex-ai-sigma.vercel.app",
  "https://www.devplex.in",
  "https://devplex.in",
  "http://localhost:5173",
  "http://localhost:5174",
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
    methods: "GET, POST, PUT, DELETE, OPTIONS",
    allowedHeaders:
      "Origin, X-Requested-With, Content-Type, Accept, Authorization",
  })
);

app.use(
  session({
    secret: process.env.JWT_SECRET,
    resave: false,
    saveUninitialized: true,
  })
);
app.use(passport.initialize());
app.use(passport.session());

app.use("/auth", authRoute);
app.use("/api", chatRoute);
app.use("/api", deployRoute);



app.get("/", (req, res) => {
  res.send("Hello, Devplex-AI!");
});


app.post("/upload", upload.single("file"), (req, res) => {
  console.log("File Uploaded:", req.file); // Debugging

  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  // Return Cloudinary URL instead of local file path
  res.json({
    url: req.file.path, // Cloudinary URL
    public_id: req.file.filename, // Cloudinary public ID
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running at ${PORT}`);
});
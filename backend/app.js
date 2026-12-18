const express = require("express");
const connectDB = require("./Database/DB-connection");
require("dotenv").config();
const cors = require("cors");
const session = require("express-session");
const passport = require("./config/passport");
const authRoute = require("./routes/auth");
const chatRoute = require("./routes/Chat");

const deployZipRoute = require("./routes/deployZipRoute");
const exportRoute = require("./routes/exportRoute");
const userRoute = require("./routes/userRoute");
const apiRoute = require("./routes/apiRoute");
const subscriptionRoute = require("./routes/subscriptionRoute");
const paymentRoute = require("./routes/paymentRoute");
const promptEnhancerRoute = require("./routes/promptEnhancerRoute");
const waitingListRoute = require("./routes/waitingListRoute");
const logRoute = require("./routes/logRoute");
const webScraperRoute = require("./routes/webScraper");
const contactRoute = require("./routes/contactRoute");
const openrouterRoute = require("./routes/openrouterRoute");
const webSearchRoute = require("./routes/webSearchRoute");
const adminTokenUsageRoute = require("./routes/adminTokenUsage");
const collaboratorsRoute = require("./routes/collaboratorsRoute");
const versionRoute = require("./routes/versionRoute");
const notificationRoute = require("./routes/notificationRoute");
const adminPaymentsRoute = require("./routes/adminPayments");

const MongoStore = require("connect-mongo");
const upload = require("./multer/upload"); // This now points to the Cloudinary upload config

const app = express();
connectDB();

// Initialize OpenRouter pricing cache
const { initializePricing } = require("./config/openrouterPricing");
initializePricing();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const allowedOrigins = [
  "https://aavira-ai.vercel.app",
  "https://devplex-staging.vercel.app",
  "https://www.devplex.in",
  "https://devplex.in",
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
  "http://localhost:5176",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
  "https://test.payu.in",
  "https://secure.payu.in",
  process.env.FRONTEND_URL,
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (like mobile apps or curl requests)
      if (!origin || origin === "null") return callback(null, true);

      if (
        allowedOrigins.includes(origin) ||
        origin.startsWith("http://localhost:") ||
        origin.startsWith("http://127.0.0.1:")
      ) {
        callback(null, true);
      } else {
        console.log("Blocked by CORS:", origin);
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
    methods: "GET, POST, PUT, DELETE, OPTIONS",
    allowedHeaders:
      "Origin, X-Requested-With, Content-Type, Accept, Authorization",
    exposedHeaders: ["X-Project-Title"],
  })
);

app.use(
  session({
    secret: process.env.JWT_SECRET,
    resave: false,
    saveUninitialized: false,
    name: "devplex.session",
    store: MongoStore.create({
      mongoUrl: process.env.MONGO_URI,
      collectionName: "sessions",
      touchAfter: 24 * 3600, // lazy session update
      autoRemove: "native",
    }),
    cookie: {
      maxAge: 1000 * 60 * 60 * 24,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    },
  })
);

app.use(passport.initialize());
app.use(passport.session());

// GitHub OAuth routes
app.get(
  "/auth/github",
  passport.authenticate("github", { scope: ["user:email", "repo"] })
);

app.get(
  "/auth/github/callback",
  passport.authenticate("github", { failureRedirect: "/login" }),
  (req, res) => {
    // Redirect to frontend with token or session info
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5174";
    res.redirect(
      `${frontendUrl}/auth/github/callback?success=true&userId=${req.user._id}`
    );
  }
);

app.use("/auth", authRoute);
app.use("/api", chatRoute);
app.use("/api/export", exportRoute);
app.use("/api", userRoute);
app.use("/api", apiRoute);
app.use("/api/subscription", subscriptionRoute);
app.use("/api/payments", paymentRoute);
app.use("/api/phonepe", require("./routes/phonePeRoute"));
app.use("/api/prompt", promptEnhancerRoute);
app.use("/api/activities", logRoute);
app.use("/api/web", webScraperRoute);
app.use("/api", contactRoute);
app.use("/api/join-waiting-list", waitingListRoute);
app.use("/api/openrouter", openrouterRoute);
app.use("/api/web-search", webSearchRoute);
app.use("/api/admin", adminTokenUsageRoute);
app.use("/api/admin", adminPaymentsRoute);
app.use("/api/admin/coupons", require("./routes/adminCoupons"));
app.use("/api/admin", require("./routes/adminDashboard"));
app.use("/api/admin/service-health", require("./routes/adminServiceHealth"));
app.use("/api", collaboratorsRoute);
app.use("/api", versionRoute);
app.use("/api/notifications", notificationRoute);
app.use("/api/deploy", require("./routes/deployRoute"));
app.use("/api/deploy-zip", deployZipRoute);

const ServiceHealthService = require("./services/ServiceHealthService");
setInterval(() => {
  ServiceHealthService.checkAllServices().catch((err) =>
    console.error("Scheduled health check failed:", err)
  );
}, 5 * 60 * 1000);
setTimeout(() => {
  ServiceHealthService.checkAllServices().catch((err) =>
    console.error("Initial health check failed:", err)
  );
}, 10000);

app.get("/", (req, res) => {
  res.send("Hello, Devplex-AI!");
});

app.post("/upload", upload.single("file"), (req, res) => {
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
  console.log(`Server is running on port ${PORT}`);
});

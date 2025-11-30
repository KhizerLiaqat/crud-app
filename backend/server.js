const express = require("express");
const jwt = require("jsonwebtoken");
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3001;

const User = require("./models/User");
const Address = require("./models/UserAddress");

app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET;

const MONGODB_URI = process.env.MONGODB_URI;

console.log("Connecting to MongoDB at:", MONGODB_URI);

mongoose.connect(MONGODB_URI, {
  serverSelectionTimeoutMS: 30000,
  connectTimeoutMS: 30000,
})
.then(() => console.log("MongoDB Connected ✔"))
.catch(err => console.log("MongoDB Connection Error ❌", err));


const initializeAdmin = async () => {
  try {
    const adminExists = await User.findOne({ username: "admin" });
    if (!adminExists) {
      console.log("Creating admin user...");

      // Manual password hashing to avoid pre-save hook issues
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash("password123", salt);

      // Create user with already hashed password
      const adminUser = new User({
        username: "admin",
        password: hashedPassword,
      });

      await adminUser.save();
      console.log("Admin user created successfully");
    } else {
      console.log("Admin user already exists");
    }
  } catch (error) {
    console.error("Error creating admin user:", error.message);
  }
};

const generateToken = (username) => {
  return jwt.sign({ username }, JWT_SECRET, { expiresIn: "24h" });
};

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Access token required" });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: "Invalid or expired token" });
    }
    req.user = user;
    next();
  });
};

app.get("/api/debug/users", async (req, res) => {
  try {
    const users = await User.find();
    res.json({
      totalUsers: users.length,
      users: users.map((u) => ({
        username: u.username,
        passwordLength: u.password.length,
      })),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    console.log("🔐 Login attempt:", {
      username,
      passwordLength: password.length,
    });

    if (!username || !password) {
      return res
        .status(400)
        .json({ error: "Username and password are required" });
    }

    const user = await User.findOne({ username });
    if (!user) {
      console.log("User not found:", username);
      return res.status(401).json({ error: "Invalid username or password" });
    }

    console.log("👤 User found:", {
      username: user.username,
      storedPasswordLength: user.password.length,
    });

    const isPasswordValid = await bcrypt.compare(password, user.password);
    console.log("🔑 Password validation result:", isPasswordValid);

    if (!isPasswordValid) {
      return res.status(401).json({ error: "Invalid username or password" });
    }

    const token = generateToken(user.username);

    res.json({
      token,
      message: "Login successful",
      user: { username: user.username },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.get("/api/addresses", authenticateToken, async (req, res) => {
  try {
    const addresses = await Address.find().sort({ createdAt: -1 });
    res.json(addresses);
  } catch (error) {
    console.error("Get addresses error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.post("/api/addresses", authenticateToken, async (req, res) => {
  try {
    const { name, gender, email, city, country, bio } = req.body;

    if (!name || !email || !city || !country) {
      return res
        .status(400)
        .json({ error: "Name, email, city, and country are required" });
    }

    const existingAddress = await Address.findOne({ email });
    if (existingAddress) {
      return res.status(409).json({ error: "Email already exists" });
    }

    const newAddress = await Address.create({
      name: name.trim(),
      gender: gender || "other",
      email: email.trim().toLowerCase(),
      city: city.trim(),
      country: country.trim(),
      bio: bio ? bio.trim() : "",
    });

    res.status(201).json(newAddress);
  } catch (error) {
    console.error("Create address error:", error);
    if (error.name === "ValidationError") {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: "Internal server error" });
  }
});

app.get("/api/addresses/:id", authenticateToken, async (req, res) => {
  try {
    const address = await Address.findById(req.params.id);

    if (!address) {
      return res.status(404).json({ error: "Address not found" });
    }

    res.json(address);
  } catch (error) {
    console.error("Get address error:", error);
    if (error.kind === "ObjectId") {
      return res.status(400).json({ error: "Invalid address ID" });
    }
    res.status(500).json({ error: "Internal server error" });
  }
});

app.put("/api/addresses/:id", authenticateToken, async (req, res) => {
  try {
    const { name, gender, email, city, country, bio } = req.body;

    if (!name || !email || !city || !country) {
      return res
        .status(400)
        .json({ error: "Name, email, city, and country are required" });
    }

    const existingAddress = await Address.findOne({
      email,
      _id: { $ne: req.params.id },
    });

    if (existingAddress) {
      return res.status(409).json({ error: "Email already exists" });
    }

    const updatedAddress = await Address.findByIdAndUpdate(
      req.params.id,
      {
        name: name.trim(),
        gender: gender || "other",
        email: email.trim().toLowerCase(),
        city: city.trim(),
        country: country.trim(),
        bio: bio ? bio.trim() : "",
      },
      { new: true, runValidators: true }
    );

    if (!updatedAddress) {
      return res.status(404).json({ error: "Address not found" });
    }

    res.json(updatedAddress);
  } catch (error) {
    console.error("Update address error:", error);
    if (error.name === "ValidationError") {
      return res.status(400).json({ error: error.message });
    }
    if (error.kind === "ObjectId") {
      return res.status(400).json({ error: "Invalid address ID" });
    }
    res.status(500).json({ error: "Internal server error" });
  }
});

app.delete("/api/addresses/:id", authenticateToken, async (req, res) => {
  try {
    const addressId = req.params.id;
    console.log('Delete request received for ID:', addressId);
    
    if (!addressId || addressId === 'undefined') {
      return res.status(400).json({ error: "Invalid address ID" });
    }

    if (!mongoose.Types.ObjectId.isValid(addressId)) {
      return res.status(400).json({ error: "Invalid address ID format" });
    }

    const deletedAddress = await Address.findByIdAndDelete(addressId);

    if (!deletedAddress) {
      return res.status(404).json({ error: "Address not found" });
    }

    console.log('Address deleted successfully:', addressId);
    res.status(204).send();
  } catch (error) {
    console.error("Delete address error:", error);
    if (error.kind === "ObjectId") {
      return res.status(400).json({ error: "Invalid address ID" });
    }
    res.status(500).json({ error: "Internal server error" });
  }
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong!" });
});


app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.listen(PORT, async () => {
  console.log(` Address Book API server running on http://localhost:${PORT}`);
  await initializeAdmin();
  console.log(" Admin credentials:");
  console.log("   Username: admin");
  console.log("   Password: password123");
  console.log(
    "📊 Database status:",
    mongoose.connection.readyState === 1 ? "Connected " : "Disconnected "
  );
});
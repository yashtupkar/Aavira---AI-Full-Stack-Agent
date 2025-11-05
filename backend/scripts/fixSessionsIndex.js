// Script to fix MongoDB sessions collection duplicate key error
const mongoose = require("mongoose");
require("dotenv").config();

async function fixSessionsIndex() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    const db = mongoose.connection.db;
    const sessionsCollection = db.collection("sessions");

    // Drop the problematic unique index on sessionId
    try {
      await sessionsCollection.dropIndex("sessionId_1");
      console.log("✅ Dropped sessionId_1 index");
    } catch (error) {
      if (error.code === 27) {
        console.log("ℹ️  Index sessionId_1 doesn't exist");
      } else {
        throw error;
      }
    }

    // Create a proper sparse index that allows null values
    try {
      await sessionsCollection.createIndex(
        { sessionId: 1 },
        { unique: true, sparse: true }
      );
      console.log("✅ Created sparse unique index on sessionId");
    } catch (error) {
      console.log("ℹ️  Index may already exist:", error.message);
    }

    // Clean up any duplicate null sessionId entries
    const duplicates = await sessionsCollection.find({ sessionId: null }).toArray();
    if (duplicates.length > 1) {
      // Keep the first one, delete the rest
      const toDelete = duplicates.slice(1);
      for (const doc of toDelete) {
        await sessionsCollection.deleteOne({ _id: doc._id });
      }
      console.log(`✅ Cleaned up ${toDelete.length} duplicate sessions with null sessionId`);
    }

    // Clean up expired sessions
    const result = await sessionsCollection.deleteMany({
      expires: { $lt: new Date() },
    });
    console.log(`✅ Cleaned up ${result.deletedCount} expired sessions`);

    console.log("✅ Sessions collection fixed successfully!");
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("❌ Error fixing sessions:", error);
    await mongoose.connection.close();
    process.exit(1);
  }
}

fixSessionsIndex();


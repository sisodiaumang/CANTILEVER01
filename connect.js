const mongoose = require("mongoose");

let isConnected = false;

async function connectToMongoDB(url) {
    if (!url) {
        console.warn("MONGODB_URL environment variable is not defined.");
        return;
    }
    if (isConnected || mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }
    const db = await mongoose.connect(url);
    isConnected = true;
    return db;
}

module.exports = connectToMongoDB;
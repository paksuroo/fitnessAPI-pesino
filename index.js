const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const userRoutes = require("./routes/user");
const workoutRoutes = require("./routes/workout");
const { errorHandler } = require("./auth");

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGODB_STRING);
mongoose.connection.once("open", () =>
    console.log("Now connected to MongoDB Atlas.")
);

app.use("/users", userRoutes);
app.use("/workouts", workoutRoutes);

app.use(errorHandler);

if (require.main === module) {
    app.listen(process.env.PORT || 3000, () => {
        console.log(`API is now online on port ${process.env.PORT || 3000}`);
    });
}

module.exports = { app, mongoose };

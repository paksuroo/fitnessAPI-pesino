const Workout = require("../models/Workout");
const { errorHandler } = require("../auth");

module.exports.addWorkout = async (req, res) => {
    try {
        const { name, duration } = req.body;

        if (!name || !duration) {
            return res
                .status(400)
                .send({ message: "Name and duration are required" });
        }

        const newWorkout = new Workout({
            userId: req.user.id,
            name,
            duration,
        });

        await newWorkout.save();
        res.status(201).send(newWorkout);
    } catch (error) {
        errorHandler(error, req, res);
    }
};

module.exports.getMyWorkouts = async (req, res) => {
    try {
        const workouts = await Workout.find({ userId: req.user.id }).sort({
            dateAdded: -1,
        });

        if (workouts.length === 0) {
            return res.status(404).send({ message: "No workouts found" });
        }

        res.status(200).send({ workouts });
    } catch (error) {
        errorHandler(error, req, res);
    }
};

module.exports.updateWorkout = async (req, res) => {
    try {
        const { name, duration, status } = req.body;
        const workoutId = req.params.id;

        // Check if at least one field is provided for update
        if (!name && !duration && !status) {
            return res.status(400).send({
                message:
                    "At least one field (name, duration, or status) is required for update",
            });
        }

        const workout = await Workout.findOne({
            _id: workoutId,
            userId: req.user.id,
        });

        if (!workout) {
            return res.status(404).send({ message: "Workout not found" });
        }

        // Update only the fields that are provided
        if (name) workout.name = name;
        if (duration) workout.duration = duration;
        if (status) {
            // Validate status value
            if (status !== "pending" && status !== "completed") {
                return res.status(400).send({
                    message: "Status must be either 'pending' or 'completed'",
                });
            }
            workout.status = status;
        }

        await workout.save();
        res.status(200).send({
            message: "Workout updated successfully",
            workout,
        });
    } catch (error) {
        errorHandler(error, req, res);
    }
};

module.exports.deleteWorkout = async (req, res) => {
    try {
        const workoutId = req.params.id;

        const workout = await Workout.findOneAndDelete({
            _id: workoutId,
            userId: req.user.id,
        });

        if (!workout) {
            return res.status(404).send({ message: "Workout not found" });
        }

        res.status(200).send({
            message: "Workout deleted successfully",
        });
    } catch (error) {
        errorHandler(error, req, res);
    }
};

module.exports.completeWorkoutStatus = async (req, res) => {
    try {
        const workoutId = req.params.id;

        const workout = await Workout.findOne({
            _id: workoutId,
            userId: req.user.id,
        });

        if (!workout) {
            return res.status(404).send({ message: "Workout not found" });
        }

        workout.status = "completed";
        await workout.save();

        res.status(200).send({
            message: "Workout marked as completed",
            updatedWorkout: workout,
        });
    } catch (error) {
        errorHandler(error, req, res);
    }
};

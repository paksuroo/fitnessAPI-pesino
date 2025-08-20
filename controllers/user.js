const User = require("../models/User");
const { createAccessToken } = require("../auth");
const { errorHandler } = require("../auth");

module.exports.checkEmailExists = async (req, res) => {
    try {
        if (!req.body.email.includes("@")) {
            return res.status(400).send({ message: "Invalid email format" });
        }

        const result = await User.find({ email: req.body.email });
        if (result.length > 0) {
            return res.status(409).send({ message: "Duplicate email found" });
        } else {
            return res
                .status(404)
                .send({ message: "No duplicate email found" });
        }
    } catch (error) {
        errorHandler(error, req, res);
    }
};

module.exports.registerUser = async (req, res) => {
    try {
        const { firstName, lastName, email, password, mobileNo } = req.body;

        if (!firstName || !lastName || !email || !password || !mobileNo) {
            return res.status(400).send({ message: "All fields are required" });
        }

        if (!email.includes("@")) {
            return res.status(400).send({ message: "Invalid email format" });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).send({ message: "Email already exists" });
        }

        const newUser = new User({
            firstName,
            lastName,
            email,
            password,
            mobileNo,
        });

        await newUser.save();

        const token = createAccessToken(newUser);
        res.status(201).send({
            message: "User registered successfully",
        });
    } catch (error) {
        errorHandler(error, req, res);
    }
};

module.exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res
                .status(400)
                .send({ message: "Email and password are required" });
        }

        if (!email.includes("@")) {
            return res.status(400).send({ message: "Invalid email format" });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).send({ message: "Invalid credentials" });
        }

        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            return res.status(401).send({ message: "Invalid credentials" });
        }

        const token = createAccessToken(user);

        res.status(200).send({
            access: token,
        });
    } catch (error) {
        errorHandler(error, req, res);
    }
};

module.exports.getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");
        if (!user) {
            return res.status(404).send({ message: "User not found" });
        }
        res.status(200).send({
            user: { _id: user._id, email: user.email },
        });
    } catch (error) {
        errorHandler(error, req, res);
    }
};

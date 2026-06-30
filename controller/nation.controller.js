const db = require("../models");

module.exports = {
    // API: Get all nations
    getAllNations: async (req, res) => {
        try {
            const nations = await db.Nation.find({});
            res.status(200).json(nations);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    },

    // API: Get nation by ID
    getNationById: async (req, res) => {
        try {
            const nation = await db.Nation.findById(req.params.id);
            if (!nation) {
                return res.status(404).json({ message: "Nation not found" });
            }
            res.status(200).json(nation);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    },

    // API: Create a nation
    createNation: async (req, res) => {
        try {
            const { nationName, continent } = req.body;
            if (!nationName || !continent) {
                return res.status(400).json({ message: "All fields are required" });
            }

            const existingNation = await db.Nation.findOne({ nationName });
            if (existingNation) {
                return res.status(400).json({ message: "Nation name already exists" });
            }

            const newNation = await db.Nation.create({ nationName, continent });
            res.status(201).json(newNation);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    },

    // API: Update a nation
    updateNation: async (req, res) => {
        try {
            const { nationName, continent } = req.body;
            if (!nationName || !continent) {
                return res.status(400).json({ message: "All fields are required" });
            }

            const updatedNation = await db.Nation.findByIdAndUpdate(
                req.params.id,
                { nationName, continent },
                { new: true, runValidators: true }
            );

            if (!updatedNation) {
                return res.status(404).json({ message: "Nation not found" });
            }

            res.status(200).json(updatedNation);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    },

    // API: Delete a nation
    deleteNation: async (req, res) => {
        try {
            // Check if there are foods belonging to this nation
            const foodCount = await db.Food.countDocuments({ nation: req.params.id });
            if (foodCount > 0) {
                return res.status(400).json({ message: "Cannot delete nation as it has associated foods" });
            }

            const deletedNation = await db.Nation.findByIdAndDelete(req.params.id);
            if (!deletedNation) {
                return res.status(404).json({ message: "Nation not found" });
            }

            res.status(200).json({ message: "Nation deleted successfully" });
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
};

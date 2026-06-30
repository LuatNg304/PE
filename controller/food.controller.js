const db = require("../models");

module.exports = {
    // API: Get all foods
    getAllFoods: async (req, res) => {
        try {
            const foods = await db.Food.find({}).populate("nation");
            res.status(200).json(foods);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    },

    // API: Get food by ID
    getFoodById: async (req, res) => {
        try {
            const food = await db.Food.findById(req.params.id).populate("nation");
            if (!food) {
                return res.status(404).json({ message: "Food not found" });
            }
            res.status(200).json(food);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    },

    // API: Create a food
    createFood: async (req, res) => {
        try {
            const { foodName, foodDescription, imageUrl, calories, rating, isVegetarian, nation } = req.body;

            if (!foodName || !foodDescription || !imageUrl || calories === undefined || rating === undefined || !nation) {
                return res.status(400).json({ message: "All fields are required" });
            }

            const calVal = Number(calories);
            const ratVal = Number(rating);

            if (calVal < 700 || calVal > 1500) {
                return res.status(400).json({ message: "Calories must be between 700 and 1500" });
            }
            if (ratVal < 1 || ratVal > 5) {
                return res.status(400).json({ message: "Rating must be between 1 and 5" });
            }

            const existingFood = await db.Food.findOne({ foodName });
            if (existingFood) {
                return res.status(400).json({ message: "Food name already exists" });
            }

            const newFood = await db.Food.create({
                foodName,
                foodDescription,
                imageUrl,
                calories: calVal,
                rating: ratVal,
                isVegetarian: isVegetarian === true || isVegetarian === "true",
                nation
            });

            res.status(201).json(newFood);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    },

    // API: Update a food
    updateFood: async (req, res) => {
        try {
            const { foodName, foodDescription, imageUrl, calories, rating, isVegetarian, nation } = req.body;

            if (!foodName || !foodDescription || !imageUrl || calories === undefined || rating === undefined || !nation) {
                return res.status(400).json({ message: "All fields are required" });
            }

            const calVal = Number(calories);
            const ratVal = Number(rating);

            if (calVal < 700 || calVal > 1500) {
                return res.status(400).json({ message: "Calories must be between 700 and 1500" });
            }
            if (ratVal < 1 || ratVal > 5) {
                return res.status(400).json({ message: "Rating must be between 1 and 5" });
            }

            const updatedFood = await db.Food.findByIdAndUpdate(
                req.params.id,
                {
                    foodName,
                    foodDescription,
                    imageUrl,
                    calories: calVal,
                    rating: ratVal,
                    isVegetarian: isVegetarian === true || isVegetarian === "true",
                    nation
                },
                { new: true, runValidators: true }
            );

            if (!updatedFood) {
                return res.status(404).json({ message: "Food not found" });
            }

            res.status(200).json(updatedFood);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    },

    // API: Delete a food
    deleteFood: async (req, res) => {
        try {
            const deletedFood = await db.Food.findByIdAndDelete(req.params.id);
            if (!deletedFood) {
                return res.status(404).json({ message: "Food not found" });
            }
            res.status(200).json({ message: "Food deleted successfully" });
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
};

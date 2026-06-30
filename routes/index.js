var express = require('express');
var router = express.Router();
const bcryptjs = require("bcryptjs");
const db = require("../models");
const { requireAuth } = require("../middlewares/auth");

/* Redirect auth shortcuts */
router.get("/login", (req, res) => res.redirect("/auth/login"));
router.get("/register", (req, res) => res.redirect("/auth/register"));
router.get("/logout", (req, res) => res.redirect("/auth/logout"));

/* GET home page. */
router.get('/', (req, res) => {
  res.redirect('/page/foods');
});

/* ==============================================
   PAGE FOODS ROUTES (Task 02)
   ============================================== */

/* 2. GET /page/foods - Display all foods using a card view */
router.get("/page/foods", requireAuth, async (req, res, next) => {
  try {
    const foods = await db.Food.find({}).populate("nation");
    const nations = await db.Nation.find({});
    res.render("pages/page_foods", {
      title: "Foods List",
      foods,
      nations
    });
  } catch (error) {
    next(error);
  }
});

/* 4. POST /page/foods - Add a new food */
router.post("/page/foods", requireAuth, async (req, res, next) => {
  try {
    const { foodName, foodDescription, imageUrl, calories, rating, isVegetarian, nation } = req.body;

    if (!foodName || !foodDescription || !imageUrl || calories === undefined || rating === undefined || !nation) {
      req.session.error = "All fields are required";
      return res.redirect("/page/foods");
    }

    const nameRegex = /^[a-zA-Z\s]+$/;
    if (!nameRegex.test(foodName)) {
      req.session.error = "Food name must contain only letters and spaces";
      return res.redirect("/page/foods");
    }

    const calVal = Number(calories);
    if (isNaN(calVal) || calVal < 700 || calVal > 1500) {
      req.session.error = "Calories must be a number between 700 and 1500";
      return res.redirect("/page/foods");
    }

    const ratVal = Number(rating);
    if (isNaN(ratVal) || ratVal < 1 || ratVal > 5) {
      req.session.error = "Rating must be a number between 1 and 5";
      return res.redirect("/page/foods");
    }

    const existingFood = await db.Food.findOne({ foodName });
    if (existingFood) {
      req.session.error = "Food name already exists";
      return res.redirect("/page/foods");
    }

    await db.Food.create({
      foodName,
      foodDescription,
      imageUrl,
      calories: calVal,
      rating: ratVal,
      isVegetarian: isVegetarian === "on" || isVegetarian === "true" || isVegetarian === true,
      nation
    });

    req.session.success = "Food added successfully!";
    res.redirect("/page/foods");
  } catch (error) {
    req.session.error = error.message;
    res.redirect("/page/foods");
  }
});

/* 5. GET /page/foods/:id - Render edit page for updating food */
router.get("/page/foods/:id", requireAuth, async (req, res, next) => {
  try {
    const food = await db.Food.findById(req.params.id);
    if (!food) {
      req.session.error = "Food not found";
      return res.redirect("/page/foods");
    }
    const nations = await db.Nation.find({});
    res.render("pages/page_food_edit", {
      title: "Edit Food",
      food,
      nations
    });
  } catch (error) {
    next(error);
  }
});

/* 3 & 5. POST /page/foods/:id - Update food or Delete food if specified */
router.post("/page/foods/:id", requireAuth, async (req, res, next) => {
  try {
    // Check if the request is actually a delete action (via _method or action parameter)
    if (req.body.action === "delete" || req.body._method === "DELETE") {
      const deletedFood = await db.Food.findByIdAndDelete(req.params.id);
      if (deletedFood) {
        req.session.success = `Food "${deletedFood.foodName}" deleted successfully!`;
      } else {
        req.session.error = "Food not found for deletion";
      }
      return res.redirect("/page/foods");
    }

    // Otherwise, perform update
    const { foodName, foodDescription, imageUrl, calories, rating, isVegetarian, nation } = req.body;

    if (!foodName || !foodDescription || !imageUrl || calories === undefined || rating === undefined || !nation) {
      req.session.error = "All fields are required";
      return res.redirect(`/page/foods/${req.params.id}`);
    }

    const nameRegex = /^[a-zA-Z\s]+$/;
    if (!nameRegex.test(foodName)) {
      req.session.error = "Food name must contain only letters and spaces";
      return res.redirect(`/page/foods/${req.params.id}`);
    }

    const calVal = Number(calories);
    if (isNaN(calVal) || calVal < 700 || calVal > 1500) {
      req.session.error = "Calories must be a number between 700 and 1500";
      return res.redirect(`/page/foods/${req.params.id}`);
    }

    const ratVal = Number(rating);
    if (isNaN(ratVal) || ratVal < 1 || ratVal > 5) {
      req.session.error = "Rating must be a number between 1 and 5";
      return res.redirect(`/page/foods/${req.params.id}`);
    }

    const existingFood = await db.Food.findOne({ foodName, _id: { $ne: req.params.id } });
    if (existingFood) {
      req.session.error = "Food name already exists";
      return res.redirect(`/page/foods/${req.params.id}`);
    }

    const updatedFood = await db.Food.findByIdAndUpdate(
      req.params.id,
      {
        foodName,
        foodDescription,
        imageUrl,
        calories: calVal,
        rating: ratVal,
        isVegetarian: isVegetarian === "on" || isVegetarian === "true" || isVegetarian === true,
        nation
      },
      { new: true }
    );

    if (!updatedFood) {
      req.session.error = "Food not found";
      return res.redirect("/page/foods");
    }

    req.session.success = "Food updated successfully!";
    res.redirect("/page/foods");
  } catch (error) {
    req.session.error = error.message;
    res.redirect(`/page/foods/${req.params.id}`);
  }
});

/* HTTP DELETE /page/foods/:id (Alternative delete action) */
router.delete("/page/foods/:id", requireAuth, async (req, res, next) => {
  try {
    const deletedFood = await db.Food.findByIdAndDelete(req.params.id);
    if (deletedFood) {
      req.session.success = `Food "${deletedFood.foodName}" deleted successfully!`;
    } else {
      req.session.error = "Food not found";
    }
    res.redirect("/page/foods");
  } catch (error) {
    next(error);
  }
});

/* GET /page/foods/delete/:id (Link-based delete action) */
router.get("/page/foods/delete/:id", requireAuth, async (req, res, next) => {
  try {
    const deletedFood = await db.Food.findByIdAndDelete(req.params.id);
    if (deletedFood) {
      req.session.success = `Food "${deletedFood.foodName}" deleted successfully!`;
    } else {
      req.session.error = "Food not found";
    }
    res.redirect("/page/foods");
  } catch (error) {
    next(error);
  }
});

module.exports = router;

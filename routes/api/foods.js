var express = require("express");
var router = express.Router();
const foodController = require("../../controller/food.controller");
const { verifyJWT } = require("../../middlewares/apiAuth");

router.get("/", verifyJWT, foodController.getAllFoods);
router.get("/:id", verifyJWT, foodController.getFoodById);
router.post("/", verifyJWT, foodController.createFood);
router.put("/:id", verifyJWT, foodController.updateFood);
router.delete("/:id", verifyJWT, foodController.deleteFood);

module.exports = router;

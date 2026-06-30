var express = require("express");
var router = express.Router();
const nationController = require("../../controller/nation.controller");
const { verifyJWT } = require("../../middlewares/apiAuth");

router.get("/", verifyJWT, nationController.getAllNations);
router.get("/:id", verifyJWT, nationController.getNationById);
router.post("/", verifyJWT, nationController.createNation);
router.put("/:id", verifyJWT, nationController.updateNation);
router.delete("/:id", verifyJWT, nationController.deleteNation);

module.exports = router;

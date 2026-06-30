const mongoose = require("mongoose");
const User = require("./user.model");
const Nation = require("./nation.model");
const Food = require("./food.model");

const db = {
  User,
  Nation,
  Food
};

module.exports = db;
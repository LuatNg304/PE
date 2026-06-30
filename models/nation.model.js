const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const nationSchema = new Schema({
    nationName: { type: String, required: true, unique: true },
    continent: { type: String, required: true }
}, { timestamps: true });

const Nation = mongoose.model("Nation", nationSchema);

module.exports = Nation;

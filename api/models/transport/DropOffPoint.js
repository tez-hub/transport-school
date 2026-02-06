const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const dropOffPointSchema = new Schema({
    location: {
        type: String,
        required: true,
        unique: true
    },
    coordinates: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true }
    },
    busFee: {
        type: Number,
        required: true
    },
    address: {
        type: String,
        default: ''
    }
}, { timestamps: true });

module.exports = mongoose.model('DropOffPoint', dropOffPointSchema);

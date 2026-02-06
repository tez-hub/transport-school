const mongoose = require('mongoose');

const LibraryBookSchema = new mongoose.Schema({
    title: { type: String, required: true },
    author: { type: String },
    issuedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
    issuedDate: { type: Date },
    dueDate: { type: Date }
});

module.exports = mongoose.model('LibraryBook', LibraryBookSchema);

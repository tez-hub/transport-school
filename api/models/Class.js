const mongoose = require('mongoose');

const classSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  capacity: {
    type: Number,
    required: true
  },
  grade: {
    type: Number,
    required: true
  },
  classLevel: {
    type: String,
    required: true
  },
  stream: {
    type: String,
    required: true
  },
  supervisor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Assuming 'User' is the model for supervisors
    required: true
  }
});

module.exports = mongoose.model('Class', classSchema);



// {
//     "student": "64fd07f60a5f3c1b4cae7e3b", // Replace with a valid student ObjectId
//     "className": "Grade 10", // Name of the class
//     "classYear": 2024, // Academic year of the class
//     "term": 1,
//     "year": 2024, // Academic year for the fee
//     "payments": [
//         {
//             "amount": 2000,
//             "date": "2024-09-01T00:00:00Z"
//         },
//         {
//             "amount": 3000,
//             "date": "2024-09-10T00:00:00Z"
//         }
//     ],
//     "dueDate": "2024-12-31T00:00:00Z"
// }

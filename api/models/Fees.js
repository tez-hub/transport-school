
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ClassFee = require('./ClassFee');
const DropOffPoint = require('./DropOffPoint');


const paymentSchema = new Schema({
    amount: {
        type: Number,
        required: true
    },
    date: {
        type: Date,
        default: Date.now
    } // Date the payment was made
});



const feeSchema = new Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: true
    },
    classLevel: {
        type: Number,
        required: true
    },
    term: {
        type: Number,
        required: true
    },
    academicYear: {
        type: Number,
        required: true
    },
    payments: [paymentSchema],
    dueDate: {
        type: Date,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    promiseToPayDate: {
        type: Date,
        default: null
    },
    lastReminderSent: {
        type: Date,
        default: null
    }
});




feeSchema.virtual('amountPaid').get(function () {
    return this.payments.reduce((total, payment) => total + payment.amount, 0);
});

// Method to calculate total fee
// feeSchema.methods.calculateTotalFee = async function () {
//     const classFee = await ClassFee.findOne({ classLevel: this.classLevel, term: this.term, academicYear: this.academicYear });
//     return classFee ? classFee.totalFee : 0;
// };


// // Update
// // Method to calculate total fee
// feeSchema.methods.calculateTotalFee = async function () {
//     const classFee = await ClassFee.findOne({
//         classLevel: this.classLevel,
//         term: this.term,
//         academicYear: this.academicYear
//     });

//     if (!classFee) return 0;

//     let totalFee = classFee.totalFee;

//     if (this.student.busEnrolled && this.student.dropOffPoint) {
//         const dropOffPoint = await DropOffPoint.findById(this.student.dropOffPoint);
//         if (dropOffPoint) {
//             totalFee += dropOffPoint.busFee;
//         }
//     }

//     return totalFee;
// };

// Update 2
feeSchema.methods.calculateTotalFee = async function () {
    const classFee = await ClassFee.findOne({
        classLevel: this.classLevel,
        term: this.term,
        academicYear: this.academicYear
    });

    if (!classFee) return 0;

    let totalFee = classFee.totalFee;

    // Populate the student field to access busEnrolled and dropOffPoint
    const student = await mongoose.model('Student').findById(this.student);

    if (student?.busEnrolled && student?.dropOffPoint) {
        const dropOffPoint = await DropOffPoint.findById(student.dropOffPoint);
        if (dropOffPoint) {
            totalFee += dropOffPoint.busFee;
        }
    }

    return totalFee;
};



// Method to calculate balance
feeSchema.methods.calculateBalance = async function () {
    const totalFee = await this.calculateTotalFee();
    return totalFee - this.amountPaid;
};

// Method to get itemized payments
// feeSchema.methods.getItemizedPayments = async function () {
//     const classFee = await ClassFee.findOne({ classLevel: this.classLevel, term: this.term, academicYear: this.academicYear });
//     if (!classFee) return [];

//     const items = classFee.items.map(item => ({
//         name: item.name,
//         totalAmount: item.amount,
//         amountPaid: 0,
//         balance: item.amount
//     }));

//     let remainingAmount = this.amountPaid;

//     for (let item of items) {
//         if (remainingAmount >= item.totalAmount) {
//             item.amountPaid = item.totalAmount;
//             item.balance = 0;
//             remainingAmount -= item.totalAmount;
//         } else {
//             item.amountPaid = remainingAmount;
//             item.balance = item.totalAmount - remainingAmount;
//             remainingAmount = 0;
//         }
//     }

//     return items;
// };


// Update
// Method to get itemized payments
feeSchema.methods.getItemizedPayments = async function () {
    const classFee = await ClassFee.findOne({
        classLevel: this.classLevel,
        term: this.term,
        academicYear: this.academicYear
    });
    if (!classFee) return [];

    const items = classFee.items.map(item => ({
        name: item.name,
        totalAmount: item.amount,
        amountPaid: 0,
        balance: item.amount
    }));

    // Add the bus fee item if applicable
    if (this.student.busEnrolled && this.student.dropOffPoint) {
        const dropOffPoint = await DropOffPoint.findById(this.student.dropOffPoint);
        if (dropOffPoint) {
            items.push({
                name: `Bus Fee - ${dropOffPoint.location}`,
                totalAmount: dropOffPoint.busFee,
                amountPaid: 0,
                balance: dropOffPoint.busFee
            });
        }
    }

    let remainingAmount = this.amountPaid;

    for (let item of items) {
        if (remainingAmount >= item.totalAmount) {
            item.amountPaid = item.totalAmount;
            item.balance = 0;
            remainingAmount -= item.totalAmount;
        } else {
            item.amountPaid = remainingAmount;
            item.balance = item.totalAmount - remainingAmount;
            remainingAmount = 0;
        }
    }

    return items;
};


module.exports = mongoose.model('Fee', feeSchema);

// hyperventilate 
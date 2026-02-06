const mongoose = require('mongoose');

const AdminSettingSchema = new mongoose.Schema(({
    canAddResults: {
        type: Boolean,
        default: false
    },
}))

module.exports = mongoose.model('AdminSetting', AdminSettingSchema)
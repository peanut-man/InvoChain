const User = require('../models/User');

const sanitizeUser = (user) => {
    if (!user) {
        return null;
    }

    return {
        _id: user._id,
        name: user.name,
        email: user.email,
        businessName: user.businessName,
        gstin: user.gstin,
    };
};

const findUserByEmail = (email) => User.findOne({ email });
const findUserByGstin = (gstin) => User.findOne({ gstin });
const createUser = (payload) => User.create(payload);

module.exports = {
    sanitizeUser,
    findUserByEmail,
    findUserByGstin,
    createUser,
};
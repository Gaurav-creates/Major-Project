const jwt = require('jsonwebtoken');
const Doctor = require('../modal/Doctor');
const Patient = require('../modal/Patient');


module.exports = {
    authenticate: async (req, res, next) => {
        try {
            const header = req.headers.authorization;
            if (!header || !header.startsWith('Bearer ')) {
                console.log("Authentication failed: Missing or malformed token header");
                return res.unauthorized('Missing token');
            }

            const token = header.slice(7);
            const decode = jwt.verify(token, process.env.JWT_SECRET);
            req.auth = decode;

            if (decode.type === 'doctor') {
                req.user = await Doctor.findById(decode.id);
            } else if (decode.type === 'patient') {
                req.user = await Patient.findById(decode.id);
            }

            if (!req.user) {
                console.log(`Authentication failed: User not found for ID ${decode.id} (${decode.type})`);
                return res.unauthorized("Invalid user");
            }
            next();
        } catch (error) {
            console.error("Authentication error:", error.message);
            return res.unauthorized("Invalid or expired token");
        }
    },
    requireRole : role => (req,res,next) => {
        if(!req.auth || req.auth.type !== role) {
            return res.forbidden("Insufficient role permissions");
        }
        next();
    }
}
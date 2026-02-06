const jwt = require('jsonwebtoken');
const User = require('../models/User');

// PROTECT ROUTES THAT NEED AUTH 
const protect = async (req, res, next) => {
    let token;
    // console.log(req)
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            req.user = await User.findById(decoded.id).select('-password');
            console.log(req.user.role)
            next();
        } catch (error) {
            res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }

    if (!token) {
        res.status(401).json({ message: 'Not authorized, no token' });
    }
};

const parentProtect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            const user = await User.findById(decoded.id).select('-password');
            if (user.role=='parent'){
                req.user = user;
                next()
            }else{
                res.status(401).json({message: "Not a parent"})
            }
            // req.user = user.role('parent')
            // next();
            console.log(req.user)
        } catch (error) {
            res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }

    if (!token) {
        res.status(401).json({ message: 'Not authorized, no token' });
    }
};


// const adminProtect = async (req, res, next) => {
//     let token;

//     if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
//         try {
//             token = req.headers.authorization.split(' ')[1];
//             const decoded = jwt.verify(token, process.env.JWT_SECRET);

//             const user = await User.findById(decoded.id).select('-password');
//             if (user.role=='admin'){
//                 req.user = user;
//                 next()
//             }else{
//                 res.status(401).json({message: "Not an admin"})
//             }
//             // req.user = user.role('parent')
//             // next();
//             console.log(req.user)
//         } catch (error) {
//             res.status(401).json({ message: 'Not authorized, token failed' });
//         }
//     }

//     if (!token) {
//         res.status(401).json({ message: 'Not authorized, no token' });
//     }
// };


 // Adjust path based on your project structure

const adminProtect = async (req, res, next) => {
    let token;

    // Check for authorization header and token
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];

        try {
            // Decode the token and fetch the user
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.id).select('-password');

            // Check if the user is an admin
            if (user && user.role === 'admin') {
                req.user = user;
                return next();
            } else {
                return res.status(403).json({ message: 'Not authorized as admin' });
            }
        } catch (error) {
            console.error('Token verification failed:', error);
            return res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }

    // No token provided
    if (!token) {
        return res.status(401).json({ message: 'Not authorized, no token' });
    }
};

const authMiddleware = (req, res, next) => {
    const token = req.headers.authorization;
  
    if (!token) {
      return res.status(401).json({ message: "Not authorized, token failed" });
    }
  
    try {
      // Verify token here
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;
      next();  // Proceed to the next middleware or controller
    } catch (error) {
      res.status(401).json({ message: "Not authorized, token failed" });
    }
};

// Protect routes for admin and teacher
const protectAdminTeacher = (req, res, next) => {
    const token = req.headers.authorization;
    if (!token) {
        return res.status(401).json({ message: "Not authorized, token failed" });
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        if (req.user.role === 'admin' || req.user.role === 'teacher') {
            next();
        } else {
            return res.status(403).json({ message: "Not authorized as admin or teacher" });
        }
    } catch (error) {
        res.status(401).json({ message: "Not authorized, token failed" });
    }
};

  


module.exports = { protect, parentProtect, adminProtect, authMiddleware };

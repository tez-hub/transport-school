const express = require('express');
const { Server } = require('socket.io');
const http = require('http');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const performanceRoute = require('./routes/performanceRoute');
const feesRoute = require('./routes/feesRoute');
const busRoute = require('./routes/transport/busRoute');
const timetableRoutes = require('./routes/timetableRoutes');
const teacherRoutes = require("./routes/teacherRoutes")
const attendanceRoutes = require("./routes/attendanceRoute")
const announcementRoute = require('./routes/announcementRoute')
const eventRoute = require("./routes/eventRoute")
const financialReportRoute = require('./routes/financialReportRoute')
const salaryRoutes = require('./routes/salaryRoutes')
const receiptRoutes = require("./routes/receiptRoutes")
const settingsRoute = require("./routes/settingsRoute")
const submissionRoutes = require("./routes/submissionRoutes")
const geminiRoutes = require("./routes/geminiRoutes")
const communicationRoute = require('./routes/communicationRoute');
const classRoutes = require('./routes/classRoute');
const cors = require('cors');



const { default: mongoose } = require('mongoose');
const Student = require('./models/Student');
const Bus = require('./models/transport/Bus');
const DropOffPoint = require('./models/transport/DropOffPoint');
const { checkProximityToDropOffPoints } = require('./utils/googleMapsService');
const ProximityMonitor = require('./services/transport/proximityMonitor');
// const { getDropOffPoints } = require('./controllers/dropOffController');
const dropOffRoutes = require('./routes/transport/dropOffRoute')

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "http://localhost:3000",
        methods: ["GET", "POST"]
    }
});

// Security Middleware (Applied before routes)
// 1. Set secure HTTP headers
app.use(helmet());

// 2. Limit requests (1000 requests per 10 mins)
const limiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    max: 1000,
    message: 'Too many requests from this IP, please try again after 10 minutes'
});
// Apply rate limiting to all requests (or specifically to /api)
app.use('/api', limiter);

// 3. Data Sanitization against NoSQL Query Injection
app.use(mongoSanitize());

// 4. Data Sanitization against XSS
app.use(xss());

// Connect to database
connectDB();

// Middleware
app.use(express.json());


const handleTransportSockets = require('./sockets/transportSocket');

io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    // Delegate transport-related socket events
    handleTransportSockets(io, socket);

    // Handle disconnects
    socket.on('disconnect', () => {
        console.log('A user disconnected:', socket.id);
    });
});


// Routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/performances', performanceRoute);
app.use('/api/fees', feesRoute);
app.use('/api/bus', busRoute);
app.use('/api/timetable', timetableRoutes);
app.use('/api/teachers', teacherRoutes);
app.use('/api/attendance', attendanceRoutes)
app.use('/api/announcement', announcementRoute)
app.use('/api/communication', communicationRoute);
app.use('/api/event', eventRoute)
app.use('/api/financial-report', financialReportRoute)
app.use('/api/salaries', salaryRoutes)
app.use('/api/receipts', receiptRoutes);
app.use('/api/drop-off', dropOffRoutes);
app.use('/api/ai', geminiRoutes);
app.use('/api/submissions', submissionRoutes);
app.use('/api/classes', classRoutes);


// app.use('/api/drop-off', getDropOffPoints);
app.use('/api/settings', settingsRoute);


// app.use('/api/performances', performanceRoutes);


// const testQuery = async () => {
//     try {
//       const maleStudentsCount = await Student.countDocuments({ gender: 'M' });
//       console.log("Male students count:", maleStudentsCount);
//     } catch (error) {
//       console.error("Error fetching male students count:", error);
//     } finally {
//       mongoose.connection.close();
//     }
//   };

//   testQuery();


const PORT = process.env.PORT || 5000;

// Initialize proximity monitor
const proximityMonitor = new ProximityMonitor(io);

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    // Start proximity monitoring service
    proximityMonitor.start();
});

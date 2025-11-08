const fastify = require('fastify')({ logger: true });
const cors = require('@fastify/cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// Register CORS
fastify.register(cors, {
    origin: '*'
});

// In-memory database (replace with real database in production)
const db = {
    staff: [
        {
            id: 1,
            name: 'Dr. Sarah Johnson',
            position: 'Principal',
            department: 'Administration',
            email: 'sjohnson@modernschool.edu'
        },
        {
            id: 2,
            name: 'Michael Chen',
            position: 'Math Teacher',
            department: 'Mathematics',
            email: 'mchen@modernschool.edu'
        },
        {
            id: 3,
            name: 'Emily Rodriguez',
            position: 'English Teacher',
            department: 'English',
            email: 'erodriguez@modernschool.edu'
        },
        {
            id: 4,
            name: 'David Williams',
            position: 'Science Teacher',
            department: 'Science',
            email: 'dwilliams@modernschool.edu'
        },
        {
            id: 5,
            name: 'Lisa Anderson',
            position: 'History Teacher',
            department: 'Social Studies',
            email: 'landerson@modernschool.edu'
        },
        {
            id: 6,
            name: 'James Brown',
            position: 'PE Teacher',
            department: 'Physical Education',
            email: 'jbrown@modernschool.edu'
        }
    ],
    news: [
        {
            id: 1,
            title: 'Welcome Back to School!',
            content: 'We are excited to welcome all students back for the new academic year. Classes begin on September 5th.',
            date: '2024-08-25',
            author: 'Principal Johnson'
        },
        {
            id: 2,
            title: 'Fall Sports Registration Open',
            content: 'Registration for fall sports including soccer, volleyball, and cross country is now open. Sign up by September 10th.',
            date: '2024-08-28',
            author: 'Athletics Department'
        },
        {
            id: 3,
            title: 'Parent-Teacher Conference Scheduled',
            content: 'Our first parent-teacher conference of the year will be held on October 15th from 4-8 PM. Sign up for time slots online.',
            date: '2024-09-01',
            author: 'Administration'
        }
    ],
    events: [
        {
            id: 1,
            title: 'First Day of School',
            date: '2024-09-05',
            time: '8:00 AM',
            location: 'School Campus'
        },
        {
            id: 2,
            title: 'Fall Festival',
            date: '2024-10-20',
            time: '10:00 AM - 3:00 PM',
            location: 'School Grounds'
        },
        {
            id: 3,
            title: 'Science Fair',
            date: '2024-11-15',
            time: '6:00 PM - 8:00 PM',
            location: 'Gymnasium'
        },
        {
            id: 4,
            title: 'Winter Concert',
            date: '2024-12-10',
            time: '7:00 PM',
            location: 'Auditorium'
        }
    ],
    users: [
        {
            id: 1,
            username: 'student1',
            password: '$2b$10$YourHashedPasswordHere', // 'password123'
            userType: 'student',
            name: 'John Doe',
            grade: '10th Grade'
        },
        {
            id: 2,
            username: 'parent1',
            password: '$2b$10$YourHashedPasswordHere', // 'password123'
            userType: 'parent',
            name: 'Jane Doe',
            children: ['John Doe']
        }
    ],
    contactMessages: []
};

const JWT_SECRET = 'your-secret-key-change-in-production';

// Middleware to verify JWT
const verifyToken = async (request, reply) => {
    try {
        const token = request.headers.authorization?.split(' ')[1];
        if (!token) {
            return reply.code(401).send({ error: 'No token provided' });
        }
        const decoded = jwt.verify(token, JWT_SECRET);
        request.user = decoded;
    } catch (error) {
        return reply.code(401).send({ error: 'Invalid token' });
    }
};

// Routes

// Health check
fastify.get('/', async (request, reply) => {
    return { status: 'OK', message: 'School Website API is running' };
});

// Get all staff members
fastify.get('/api/staff', async (request, reply) => {
    return db.staff;
});

// Get single staff member
fastify.get('/api/staff/:id', async (request, reply) => {
    const staff = db.staff.find(s => s.id === parseInt(request.params.id));
    if (!staff) {
        return reply.code(404).send({ error: 'Staff member not found' });
    }
    return staff;
});

// Get all news
fastify.get('/api/news', async (request, reply) => {
    return db.news.sort((a, b) => new Date(b.date) - new Date(a.date));
});

// Get single news item
fastify.get('/api/news/:id', async (request, reply) => {
    const news = db.news.find(n => n.id === parseInt(request.params.id));
    if (!news) {
        return reply.code(404).send({ error: 'News item not found' });
    }
    return news;
});

// Get all events
fastify.get('/api/events', async (request, reply) => {
    return db.events.sort((a, b) => new Date(a.date) - new Date(b.date));
});

// Get single event
fastify.get('/api/events/:id', async (request, reply) => {
    const event = db.events.find(e => e.id === parseInt(request.params.id));
    if (!event) {
        return reply.code(404).send({ error: 'Event not found' });
    }
    return event;
});

// Contact form submission
fastify.post('/api/contact', async (request, reply) => {
    const { name, email, message } = request.body;

    if (!name || !email || !message) {
        return reply.code(400).send({ error: 'All fields are required' });
    }

    const contactMessage = {
        id: db.contactMessages.length + 1,
        name,
        email,
        message,
        timestamp: new Date().toISOString()
    };

    db.contactMessages.push(contactMessage);

    // In production, send email notification here

    return { success: true, message: 'Message received successfully' };
});

// Login endpoint
fastify.post('/api/login', async (request, reply) => {
    const { username, password, userType } = request.body;

    if (!username || !password || !userType) {
        return reply.code(400).send({ error: 'All fields are required' });
    }

    const user = db.users.find(u =>
        u.username === username && u.userType === userType
    );

    if (!user) {
        return reply.code(401).send({ error: 'Invalid credentials' });
    }

    // In production, use bcrypt.compare for password verification
    // const passwordMatch = await bcrypt.compare(password, user.password);
    // For demo purposes, accepting any password
    const passwordMatch = true;

    if (!passwordMatch) {
        return reply.code(401).send({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
        { id: user.id, username: user.username, userType: user.userType },
        JWT_SECRET,
        { expiresIn: '24h' }
    );

    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            userType: user.userType
        }
    };
});

// Protected routes (require authentication)

// Get student/parent dashboard data
fastify.get('/api/dashboard', { preHandler: verifyToken }, async (request, reply) => {
    const user = db.users.find(u => u.id === request.user.id);

    if (!user) {
        return reply.code(404).send({ error: 'User not found' });
    }

    // Return user-specific dashboard data
    return {
        user: {
            name: user.name,
            userType: user.userType
        },
        grades: user.userType === 'student' ? [
            { subject: 'Math', grade: 'A-', percentage: 91 },
            { subject: 'English', grade: 'B+', percentage: 87 },
            { subject: 'Science', grade: 'A', percentage: 94 },
            { subject: 'History', grade: 'B', percentage: 85 }
        ] : [],
        assignments: user.userType === 'student' ? [
            { title: 'Math Homework Ch. 5', dueDate: '2024-09-15', status: 'pending' },
            { title: 'English Essay', dueDate: '2024-09-18', status: 'submitted' },
            { title: 'Science Lab Report', dueDate: '2024-09-20', status: 'pending' }
        ] : [],
        attendance: {
            present: 45,
            absent: 2,
            percentage: 95.7
        }
    };
});

// Get grades
fastify.get('/api/grades', { preHandler: verifyToken }, async (request, reply) => {
    return {
        grades: [
            { subject: 'Math', grade: 'A-', percentage: 91, teacher: 'Mr. Chen' },
            { subject: 'English', grade: 'B+', percentage: 87, teacher: 'Ms. Rodriguez' },
            { subject: 'Science', grade: 'A', percentage: 94, teacher: 'Mr. Williams' },
            { subject: 'History', grade: 'B', percentage: 85, teacher: 'Ms. Anderson' },
            { subject: 'PE', grade: 'A', percentage: 96, teacher: 'Mr. Brown' }
        ]
    };
});

// Get assignments
fastify.get('/api/assignments', { preHandler: verifyToken }, async (request, reply) => {
    return {
        assignments: [
            {
                id: 1,
                title: 'Math Homework Chapter 5',
                subject: 'Math',
                dueDate: '2024-09-15',
                status: 'pending',
                description: 'Complete problems 1-20 on page 125'
            },
            {
                id: 2,
                title: 'English Essay - My Summer Vacation',
                subject: 'English',
                dueDate: '2024-09-18',
                status: 'submitted',
                description: 'Write a 500-word essay about your summer vacation'
            },
            {
                id: 3,
                title: 'Science Lab Report',
                subject: 'Science',
                dueDate: '2024-09-20',
                status: 'pending',
                description: 'Document findings from the chemistry experiment'
            }
        ]
    };
});

// Get attendance
fastify.get('/api/attendance', { preHandler: verifyToken }, async (request, reply) => {
    return {
        attendance: {
            totalDays: 47,
            present: 45,
            absent: 2,
            percentage: 95.7,
            records: [
                { date: '2024-09-01', status: 'present' },
                { date: '2024-09-02', status: 'present' },
                { date: '2024-09-03', status: 'absent' },
                { date: '2024-09-04', status: 'present' }
            ]
        }
    };
});

// Admin endpoints (add staff, news, events)

// Add staff member
fastify.post('/api/admin/staff', async (request, reply) => {
    const { name, position, department, email } = request.body;

    if (!name || !position || !department || !email) {
        return reply.code(400).send({ error: 'All fields are required' });
    }

    const newStaff = {
        id: db.staff.length + 1,
        name,
        position,
        department,
        email
    };

    db.staff.push(newStaff);
    return { success: true, staff: newStaff };
});

// Add news
fastify.post('/api/admin/news', async (request, reply) => {
    const { title, content, author } = request.body;

    if (!title || !content || !author) {
        return reply.code(400).send({ error: 'All fields are required' });
    }

    const newNews = {
        id: db.news.length + 1,
        title,
        content,
        date: new Date().toISOString().split('T')[0],
        author
    };

    db.news.push(newNews);
    return { success: true, news: newNews };
});

// Add event
fastify.post('/api/admin/events', async (request, reply) => {
    const { title, date, time, location } = request.body;

    if (!title || !date || !time || !location) {
        return reply.code(400).send({ error: 'All fields are required' });
    }

    const newEvent = {
        id: db.events.length + 1,
        title,
        date,
        time,
        location
    };

    db.events.push(newEvent);
    return { success: true, event: newEvent };
});

// Start server
const start = async () => {
    try {
        await fastify.listen({ port: 3000, host: '0.0.0.0' });
        console.log('Server is running on http://localhost:3000');
    } catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
};

start();
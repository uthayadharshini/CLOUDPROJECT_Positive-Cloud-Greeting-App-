const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(express.json());

// Serve static files from frontend directory
app.use(express.static(path.join(__dirname, 'frontend')));

// Mock student database
const studentDatabase = [
    { id: 'S1001', name: 'Alex Johnson', lastScan: '2025-02-12 09:15', status: 'present' },
    { id: 'S1002', name: 'Maria Garcia', lastScan: '2025-02-12 08:45', status: 'present' },
    { id: 'S1003', name: 'David Kim', lastScan: '2025-02-11 14:20', status: 'absent' },
    { id: 'S1004', name: 'Priya Patel', lastScan: '—', status: 'absent' },
    { id: 'S1005', name: 'James Wilson', lastScan: '2025-02-12 10:05', status: 'present' }
];

// API endpoint to verify student
app.post('/api/verify-student', (req, res) => {
    const { studentId } = req.body;

    if (!studentId) {
        return res.status(400).json({ error: 'Student ID is required' });
    }

    // Find student in database
    const student = studentDatabase.find(s => s.id.toLowerCase() === studentId.toLowerCase());
    
    if (student) {
        // Update last scan time
        const now = new Date();
        const timeStr = now.toLocaleString('en-GB', { 
            day: '2-digit', month: '2-digit', year: 'numeric', 
            hour: '2-digit', minute: '2-digit' 
        }).replace(',', '');
        
        student.lastScan = timeStr;
        student.status = 'present';
        
        res.json({ 
            success: true, 
            student: student,
            message: `Student ${student.name} verified successfully`,
            time: timeStr
        });
    } else {
        res.status(404).json({ 
            success: false, 
            error: 'Student not found in database' 
        });
    }
});

// API endpoint to get all students
app.get('/api/students', (req, res) => {
    res.json(studentDatabase);
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).send('OK');
});

// Serve the main HTML page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`Student Fingerprint System - Server running on port ${PORT}`);
    console.log(`Developed by Roshni - 2019ICTS184`);
});
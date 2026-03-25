// API base URL (same domain in production)
const API_BASE = '';

// DOM elements
const fingerprintZone = document.getElementById('fingerprintZone');
const statusValue = document.getElementById('statusValue');
const studentIdBadge = document.getElementById('studentIdBadge');
const studentIdInput = document.getElementById('studentIdInput');
const manualVerifyBtn = document.getElementById('manualVerifyBtn');
const scanMessage = document.getElementById('scanMessage');
const studentTableBody = document.getElementById('studentTableBody');
const studentCount = document.getElementById('studentCount');
const logList = document.getElementById('logList');

// Fetch and render students from API
async function fetchStudents() {
    try {
        const response = await fetch(`${API_BASE}/api/students`);
        const students = await response.json();
        renderStudentTable(students);
    } catch (error) {
        console.error('Error fetching students:', error);
        addLog('Failed to load student data', true);
    }
}

// Render student table
function renderStudentTable(students) {
    let html = '';
    students.forEach(student => {
        const statusClass = student.status === 'present' ? 'status-badge' : 'status-badge absent';
        const statusText = student.status === 'present' ? 'Present' : 'Absent';
        
        html += `<tr>
            <td>${student.id}</td>
            <td>${student.name}</td>
            <td>${student.lastScan}</td>
            <td><span class="${statusClass}">${statusText}</span></td>
        </tr>`;
    });
    studentTableBody.innerHTML = html;
    studentCount.textContent = students.length;
}

// Add a log entry
function addLog(message, isError = false) {
    const icon = isError ? 'fa-circle-exclamation' : 'fa-fingerprint';
    const color = isError ? '#ff9f6e' : '#7bc5ff';
    
    const li = document.createElement('li');
    li.innerHTML = `<i class="fas ${icon}" style="color: ${color}"></i> ${message}`;
    
    // Add to beginning
    logList.prepend(li);
    
    // Keep only last 6 logs
    while (logList.children.length > 6) {
        logList.removeChild(logList.lastChild);
    }
}

// Simulate fingerprint scan
async function simulateScan(studentId = null) {
    // Visual active effect
    fingerprintZone.classList.add('active-scan');
    statusValue.innerHTML = `<i class="fas fa-spinner fa-pulse"></i> Scanning...`;
    
    // If no ID provided, generate a random one (for demo)
    if (!studentId) {
        // Random student ID from the list
        const response = await fetch(`${API_BASE}/api/students`);
        const students = await response.json();
        const randomStudent = students[Math.floor(Math.random() * students.length)];
        studentId = randomStudent.id;
    }
    
    try {
        const response = await fetch(`${API_BASE}/api/verify-student`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ studentId: studentId })
        });
        
        const data = await response.json();
        
        fingerprintZone.classList.remove('active-scan');
        
        if (response.ok && data.success) {
            // Update status
            statusValue.innerHTML = `<i class="fas fa-check-circle"></i> Verified`;
            studentIdBadge.textContent = data.student.id;
            
            // Refresh student list
            fetchStudents();
            
            // Log the scan
            const logMsg = `${data.student.name} (${data.student.id}) scanned · ${data.time}`;
            addLog(logMsg);
            
            // Clear any message
            scanMessage.textContent = '';
            
            // Clear input if manual
            if (studentIdInput) studentIdInput.value = '';
        } else {
            // Student not found
            statusValue.innerHTML = `<i class="fas fa-exclamation-triangle"></i> Not recognized`;
            studentIdBadge.textContent = '—';
            
            const errorMsg = data.error || 'Student not recognized';
            scanMessage.textContent = '⚠️ ' + errorMsg;
            addLog('Scan failed: ' + studentId, true);
        }
    } catch (error) {
        fingerprintZone.classList.remove('active-scan');
        statusValue.innerHTML = `<i class="fas fa-exclamation-triangle"></i> Connection Error`;
        studentIdBadge.textContent = '—';
        scanMessage.textContent = '⚠️ Failed to connect to server';
        addLog('Connection error', true);
        console.error('Error:', error);
    }
}

// Event: click on fingerprint zone
fingerprintZone.addEventListener('click', () => {
    simulateScan();
});

// Event: manual verify button
manualVerifyBtn.addEventListener('click', () => {
    const manualId = studentIdInput.value.trim();
    if (manualId === '') {
        scanMessage.textContent = '⚠️ Please enter a student ID';
        return;
    }
    simulateScan(manualId);
});

// Allow Enter key in input field
studentIdInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        manualVerifyBtn.click();
    }
});

// Mouse enter/leave effects
fingerprintZone.addEventListener('mouseenter', () => {
    if (!fingerprintZone.classList.contains('active-scan')) {
        fingerprintZone.style.borderColor = '#3ea0d4';
    }
});
fingerprintZone.addEventListener('mouseleave', () => {
    if (!fingerprintZone.classList.contains('active-scan')) {
        fingerprintZone.style.borderColor = '#2d6a8f';
    }
});

// Initialize the app
async function init() {
    await fetchStudents();
    addLog('System ready · place finger or enter ID', false);
}

// Call init when page loads
init();
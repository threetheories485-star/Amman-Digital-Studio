// Import modern Firebase SDK functions for Firestore
import { collection, query, orderBy, onSnapshot, doc, updateDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";
// Import your initialized database configuration
import { db } from "./firebase.js";

document.addEventListener('DOMContentLoaded', () => {
    
    /* =========================================
       1. Strict Security Validation
    ========================================= */
    if (sessionStorage.getItem('studioAdminAuth') !== 'verified') {
        window.location.replace('index.html');
        return; 
    }

    /* =========================================
       2. UI Element Selection & Workspace Reveal
    ========================================= */
    const authCheckScreen = document.getElementById('authCheckScreen');
    const secureWorkspace = document.getElementById('secureWorkspace');
    const tableBody = document.getElementById('adminTableBody');
    const statTotalBookings = document.getElementById('statTotalBookings');
    const logoutBtn = document.getElementById('logoutBtn');

    if (authCheckScreen) authCheckScreen.style.display = 'none';
    if (secureWorkspace) secureWorkspace.style.display = 'block';

    /* =========================================
       3. Secure Logout Functionality
    ========================================= */
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            sessionStorage.removeItem('studioAdminAuth');
            window.location.replace('index.html');
        });
    }

    /* =========================================
       4. Mark as Completed Logic
    ========================================= */
    // Use Event Delegation to handle dynamically created buttons
    tableBody.addEventListener('click', async (e) => {
        if (e.target.classList.contains('mark-complete-btn')) {
            const docId = e.target.getAttribute('data-id');
            
            if(confirm("Are you sure you want to mark this event as completed?")) {
                e.target.innerText = "Updating...";
                e.target.disabled = true;
                
                try {
                    // Update the status in Firestore and add a completion timestamp
                    await updateDoc(doc(db, "bookings", docId), {
                        status: "Completed",
                        completedAt: new Date() // Stamps the exact moment it was completed
                    });
                } catch (error) {
                    console.error("Error updating document:", error);
                    alert("Failed to update status. Check console.");
                    e.target.innerText = "Mark Done";
                    e.target.disabled = false;
                }
            }
        }
    });

    /* =========================================
       5. Live Data Sync & 10-Day Auto Delete
    ========================================= */
    // Query ordered by creation time
    const bookingsQuery = query(collection(db, "bookings"), orderBy("createdAt", "desc"));

    onSnapshot(bookingsQuery, (snapshot) => {
        
        let pendingBookings = [];
        let completedBookings = [];

        snapshot.forEach((document) => {
            const data = document.data();
            const docId = document.id;

            // --- 10-DAY AUTO REMOVAL LOGIC ---
            if (data.status === 'Completed' && data.completedAt) {
                // Convert Firestore timestamp to JS milliseconds
                const completedTime = data.completedAt.toMillis ? data.completedAt.toMillis() : new Date(data.completedAt).getTime();
                const now = Date.now();
                const daysDifference = (now - completedTime) / (1000 * 60 * 60 * 24);

                if (daysDifference > 10) {
                    // It has been more than 10 days -> Delete entirely from database
                    deleteDoc(doc(db, "bookings", docId)).catch(err => console.error("Error auto-deleting:", err));
                    return; // Skip rendering this document
                }
                
                // If under 10 days, push to completed list
                completedBookings.push({ id: docId, data: data });
            } else {
                // Push to pending list
                pendingBookings.push({ id: docId, data: data });
            }
        });

        // 1. Update Stats Counter (Only counting visible/active items)
        statTotalBookings.innerText = pendingBookings.length + completedBookings.length;

        // 2. Reorder array so Pending comes FIRST, then Completed
        const sortedBookings = [...pendingBookings, ...completedBookings];

        // 3. Clear table
        tableBody.innerHTML = ''; 

        // 4. Handle Empty State
        if (sortedBookings.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="9" class="loading-td">No active booking data found in the system.</td></tr>';
            return;
        }

        // 5. Build HTML rows
        sortedBookings.forEach((item) => {
            const data = item.data;
            const docId = item.id;
            const tr = document.createElement('tr');

            // Date Formatting
            let formattedEventDate = '--';
            if (data.eventDate) {
                const dateObj = new Date(data.eventDate);
                formattedEventDate = dateObj.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
            }

            // Status Badge
            const statusText = data.status || 'Pending';
            const statusClass = statusText === 'Completed' ? 'status-completed' : 'status-pending';

            // Action Button vs Checkmark
            let actionHtml = '';
            if (statusText === 'Completed') {
                actionHtml = `<span class="completed-check">&#10003;</span>`;
            } else {
                actionHtml = `<button class="mark-complete-btn" data-id="${docId}">Mark Done</button>`;
            }

            // Inject Row
            tr.innerHTML = `
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                <td style="font-weight:600; color:var(--text-main);">${formattedEventDate}</td>
                <td style="font-weight:700; color:var(--text-main);">${data.fullName || '--'}</td>
                <td>${data.eventCategory || '--'}</td>
                <td style="font-weight:500;">${data.phoneNumber || '--'}</td>
                <td>${data.email || '--'}</td>
                <td>${data.location || '--'}</td>
                <td style="font-size:0.85rem; color:var(--text-muted); max-width: 250px;">
                    ${data.additionalDetails ? data.additionalDetails : '<em>No additional details provided.</em>'}
                </td>
                <td style="text-align:center;">${actionHtml}</td>
            `;
            
            tableBody.appendChild(tr);
        });

    }, (error) => {
        console.error("Live Sync Error: ", error);
        tableBody.innerHTML = '<tr><td colspan="9" class="loading-td" style="color:#d32f2f;">Connection error. Could not sync with database. Check console.</td></tr>';
    });

});
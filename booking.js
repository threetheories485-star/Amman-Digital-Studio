// Import Firestore functions from the modular Firebase SDK
import { collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";
// Import the initialized database from your upcoming firebase.js file
import { db } from "./firebase.js";

document.addEventListener('DOMContentLoaded', () => {
    
    /* =========================================
       1. Auto-Select Category from URL
    ========================================= */
    const urlParams = new URLSearchParams(window.location.search);
    const categoryParam = urlParams.get('category');
    
    if (categoryParam) {
        const categorySelect = document.getElementById('eventCategory');
        for (let i = 0; i < categorySelect.options.length; i++) {
            if (categorySelect.options[i].value === categoryParam) {
                categorySelect.selectedIndex = i;
                break;
            }
        }
    }

    /* =========================================
       2. Form Submission & Firebase Integration
    ========================================= */
    const reservationForm = document.getElementById('reservationForm');
    const formWrapper = document.getElementById('bookingFormWrapper');
    const ticketWrapper = document.getElementById('ticketSuccessWrapper');

    // Button Elements
    const submitBtn = document.getElementById('submitBtn');
    const btnText = document.getElementById('btnText');
    const btnLoader = document.getElementById('btnLoader');

    reservationForm.addEventListener('submit', async function(e) {
        e.preventDefault(); // Stop default page refresh

        // Retrieve Input Values
        const fullName = document.getElementById('fullName').value.trim();
        const phoneNumber = document.getElementById('phoneNumber').value.trim();
        const email = document.getElementById('email').value.trim();
        const eventCategory = document.getElementById('eventCategory').value;
        const eventDate = document.getElementById('eventDate').value;
        const location = document.getElementById('location').value.trim();
        const additionalDetails = document.getElementById('additionalDetails').value.trim();

        // Strict Phone Validation (Exactly 10 digits)
        if (phoneNumber.length !== 10 || isNaN(phoneNumber)) {
            alert("Please enter a valid 10-digit mobile number.");
            return;
        }

        // Update UI to Loading State
        submitBtn.disabled = true;
        btnText.style.display = 'none';
        btnLoader.style.display = 'inline-block';

        /* =========================================
           3. Save Data DIRECTLY to Firestore
        ========================================= */
        try {
            // Construct the precise payload requested
            const bookingPayload = {
                fullName: fullName,
                phoneNumber: phoneNumber,
                email: email,
                eventCategory: eventCategory,
                eventDate: eventDate,
                location: location,
                additionalDetails: additionalDetails,
                status: "Pending", // Default status
                createdAt: serverTimestamp() // Firestore server time
            };

            // Add document to 'bookings' collection
            const docRef = await addDoc(collection(db, "bookings"), bookingPayload);

            /* =========================================
               4. Populate and Show Ticket UI
            ========================================= */
            
            // Format the Booking ID (Using the first 8 characters of the Firestore ID for a clean ticket look)
            const displayId = docRef.id.substring(0, 8).toUpperCase();
            
            // Format the date nicely (e.g., "Oct 15, 2026")
            const dateObj = new Date(eventDate);
            const formattedDate = dateObj.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

            // Inject data into the Ticket HTML
            document.getElementById('ticketBookingId').innerText = `#${displayId}`;
            document.getElementById('ticketCategory').innerText = eventCategory;
            document.getElementById('ticketDate').innerText = formattedDate;
            document.getElementById('ticketLocation').innerText = location;

            // Transition UI
            formWrapper.style.display = 'none';
            ticketWrapper.style.display = 'flex'; // Triggers popIn animation
            
            // Scroll smoothly to the top to ensure the ticket is in full view
            window.scrollTo({ top: 0, behavior: 'smooth' });

        } catch (error) {
            console.error("Error adding document to Firestore: ", error);
            alert("There was an error processing your booking. Please try again or contact us directly.");
        } finally {
            // Revert UI Button State (in case of error, or if they navigate back)
            submitBtn.disabled = false;
            btnText.style.display = 'inline-block';
            btnLoader.style.display = 'none';
        }
    });
});
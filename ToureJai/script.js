


let trips = [];           
let packingItems = [];    
let expenses = [];        


const defaultPacking = [
    { id: 1, name: "Passport / NID", checked: false },
    { id: 2, name: "Light cotton clothes", checked: false },
    { id: 3, name: "Umbrella", checked: false },
    { id: 4, name: "Mosquito repellent", checked: false },
    { id: 5, name: "Power bank", checked: false },
    { id: 6, name: "Basic medicine", checked: false }
];


if (localStorage.getItem('trips')) {
    trips = JSON.parse(localStorage.getItem('trips'));
}


if (localStorage.getItem('packingItems')) {
    packingItems = JSON.parse(localStorage.getItem('packingItems'));
} else {
    packingItems = defaultPacking;
    localStorage.setItem('packingItems', JSON.stringify(packingItems));
}

if (localStorage.getItem('expenses')) {
    expenses = JSON.parse(localStorage.getItem('expenses'));
}


function showPage(pageName) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active-page');
    });
    
    document.getElementById(pageName + 'Page').classList.add('active-page');
    
    document.querySelectorAll('nav a').forEach(link => {
        link.classList.remove('active');
    });
    document.getElementById(pageName + 'Link').classList.add('active');
    
    if (pageName === 'home') {
        updateStats();           
    } else if (pageName === 'trips') {
        displayTrips();          
    } else if (pageName === 'packing') {
        displayPackingList();    
        updateTripSelect();     
        displayBudget();         
    }
}


function updateStats() {
    document.getElementById('totalTrips').innerHTML = trips.length;
    
    const today = new Date().toISOString().split('T')[0];
    const upcoming = trips.filter(trip => trip.startDate >= today);
    document.getElementById('upcomingTrips').innerHTML = upcoming.length;
    
    let total = 0;
    trips.forEach(trip => {
        total += parseFloat(trip.budget) || 0;
    });
    document.getElementById('totalBudget').innerHTML = '৳' + total;
}


document.getElementById('tripForm')?.addEventListener('submit', function(e) {
    e.preventDefault();  
    

    const destination = document.getElementById('destination').value;
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    const budget = document.getElementById('budget').value || 0;
    const notes = document.getElementById('notes').value;
    
    if (!destination || !startDate || !endDate) {
        alert("Please fill destination and dates!");
        return;
    }
    
    const newTrip = {
        id: Date.now(),           
        destination: destination,
        startDate: startDate,
        endDate: endDate,
        budget: budget,
        notes: notes
    };
    
  
    trips.push(newTrip);
    
    
    localStorage.setItem('trips', JSON.stringify(trips));
    
    alert("✅ Trip added successfully!");
    
   
    document.getElementById('destination').value = '';
    document.getElementById('startDate').value = '';
    document.getElementById('endDate').value = '';
    document.getElementById('budget').value = '';
    document.getElementById('notes').value = '';
    
    updateStats();
    showPage('trips');
});


function displayTrips() {
    const container = document.getElementById('tripsList');
    
    if (trips.length === 0) {
        container.innerHTML = '<p>🤔 No trips planned yet. Click "Add New Trip" to start!</p>';
        return;
    }
    
    container.innerHTML = '';
    trips.forEach(trip => {
        const start = new Date(trip.startDate).toLocaleDateString();
        const end = new Date(trip.endDate).toLocaleDateString();
        
        container.innerHTML += `
            <div class="trip-card">
                <h3>✈️ ${trip.destination}</h3>
                <p><strong>📅 Dates:</strong> ${start} to ${end}</p>
                <p><strong>💰 Budget:</strong> ৳${trip.budget}</p>
                <p><strong>📝 Notes:</strong> ${trip.notes || 'No notes'}</p>
                <button onclick="deleteTrip(${trip.id})" class="delete-btn">🗑️ Delete Trip</button>
            </div>
        `;
    });
}


function deleteTrip(id) {
    if (confirm("Are you sure you want to delete this trip?")) {
        trips = trips.filter(trip => trip.id !== id);
        localStorage.setItem('trips', JSON.stringify(trips));
        displayTrips();      
        updateStats();       
        alert("🗑️ Trip deleted!");
    }
}


function addPackingItem() {
    const itemName = document.getElementById('newItem').value;
    
    if (!itemName) {
        alert("Please enter an item!");
        return;
    }
    
    const newItem = {
        id: Date.now(),
        name: itemName,
        checked: false
    };
    
    packingItems.push(newItem);
    localStorage.setItem('packingItems', JSON.stringify(packingItems));
    
    document.getElementById('newItem').value = '';
    displayPackingList();   
}


function displayPackingList() {
    const container = document.getElementById('packingList');
    
    if (packingItems.length === 0) {
        container.innerHTML = '<p>📦 No items yet. Add some packing items!</p>';
        return;
    }
    
    container.innerHTML = '';
    packingItems.forEach(item => {
        container.innerHTML += `
            <div class="checklist-item">
                <input type="checkbox" id="item_${item.id}" ${item.checked ? 'checked' : ''} 
                       onchange="toggleItem(${item.id})">
                <label for="item_${item.id}" style="${item.checked ? 'text-decoration: line-through; color:#888;' : ''}">
                    ${item.name}
                </label>
                <button onclick="deleteItem(${item.id})" class="delete-btn">🗑️</button>
            </div>
        `;
    });
}


function toggleItem(id) {
    const item = packingItems.find(i => i.id === id);
    if (item) {
        item.checked = !item.checked;  
        localStorage.setItem('packingItems', JSON.stringify(packingItems));
        displayPackingList();  
    }
}


function deleteItem(id) {
    packingItems = packingItems.filter(i => i.id !== id);
    localStorage.setItem('packingItems', JSON.stringify(packingItems));
    displayPackingList();
}


function clearPackedItems() {
    packingItems = packingItems.filter(item => !item.checked);
    localStorage.setItem('packingItems', JSON.stringify(packingItems));
    displayPackingList();
    alert("✅ Checked items removed!");
}


function updateTripSelect() {
    const select = document.getElementById('tripSelect');
    if (!select) return;
    
    select.innerHTML = '<option value="">Select Trip</option>';
    trips.forEach(trip => {
        select.innerHTML += `<option value="${trip.id}">${trip.destination}</option>`;
    });
}


function addExpense() {
    const tripId = document.getElementById('tripSelect').value;
    const name = document.getElementById('expenseName').value;
    const amount = parseFloat(document.getElementById('expenseAmount').value);
    
    if (!tripId || !name || !amount) {
        alert("Please fill all fields!");
        return;
    }
    
    const expense = {
        id: Date.now(),
        tripId: parseInt(tripId),
        name: name,
        amount: amount,
        date: new Date().toLocaleDateString()
    };
    
    expenses.push(expense);
    localStorage.setItem('expenses', JSON.stringify(expenses));
    
    document.getElementById('expenseName').value = '';
    document.getElementById('expenseAmount').value = '';
    
    displayBudget();
    alert("✅ Expense added!");
}


function displayBudget() {
    const summaryDiv = document.getElementById('budgetSummary');
    const expenseListDiv = document.getElementById('expenseList');
    
    let totalSpent = 0;
    let tripSummary = {};
    
    expenses.forEach(expense => {
        totalSpent += expense.amount;
        if (!tripSummary[expense.tripId]) {
            tripSummary[expense.tripId] = 0;
        }
        tripSummary[expense.tripId] += expense.amount;
    });
    
    let summaryHTML = `<h3>💰 Budget Overview</h3>`;
    summaryHTML += `<p><strong>Total Spent:</strong> ৳${totalSpent}</p>`;
    
    trips.forEach(trip => {
        const spent = tripSummary[trip.id] || 0;
        const budget = parseFloat(trip.budget) || 0;
        const remaining = budget - spent;
        
        summaryHTML += `
            <div style="margin-top: 15px; padding: 10px; background: white; border-radius: 5px;">
                <strong>✈️ ${trip.destination}</strong><br>
                Budget: ৳${budget} | Spent: ৳${spent} | Remaining: ৳${remaining}
            </div>
        `;
    });
    
    summaryDiv.innerHTML = summaryHTML;
    
    if (expenses.length === 0) {
        expenseListDiv.innerHTML = '<p>No expenses added yet.</p>';
        return;
    }
    
    expenseListDiv.innerHTML = '';
    expenses.forEach(expense => {
        const trip = trips.find(t => t.id === expense.tripId);
        const tripName = trip ? trip.destination : 'Unknown Trip';
        
        expenseListDiv.innerHTML += `
            <div class="trip-card">
                <strong>${expense.name}</strong> - ৳${expense.amount}<br>
                <small>📅 ${expense.date} | ✈️ ${tripName}</small>
                <button onclick="deleteExpense(${expense.id})" class="delete-btn">🗑️ Delete</button>
            </div>
        `;
    });
}


function deleteExpense(id) {
    expenses = expenses.filter(e => e.id !== id);
    localStorage.setItem('expenses', JSON.stringify(expenses));
    displayBudget();
    alert("🗑️ Expense deleted!");
}


updateStats();
displayTrips();
displayPackingList();
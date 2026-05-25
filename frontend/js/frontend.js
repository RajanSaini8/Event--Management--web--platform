const API_URL = 'http://localhost:3000'; // Match your Node.js port
let params = new URLSearchParams(document.location.search);
console.log('params:', params.get('eventType'));
function showHideLoader(flag) {
    const loaderElement = document.getElementById('loader');
    if(loaderElement){
        if(!flag){
            loaderElement.classList.add('d-none');
        }else{
            loaderElement.classList.remove('d-none');
        }
    }
    
}

const eventsPage = document.getElementById('event-page');
if(eventsPage){
    document.addEventListener('DOMContentLoaded', () => {
        fetchEvents(params.get('eventType'));
    });
}

const getFormData = (selector) => Object.fromEntries(new FormData(document.querySelector(selector)));

const eventForm = document.getElementById('event-form');
if(eventForm){
    eventForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const payload = getFormData('#event-form');
        console.log(payload);
        // const title = document.getElementById('event-title').value;

        await fetch(`${API_URL}/events`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        }).then((result)=>{
            if(result.status === 201){
                window.location.href = 'index.html';
            }else{
                errorMessage.textContent = 'Somehthing went wrong.';
            }
        },(error)=>{
            errorMessage.textContent = error;
        });
    });
}

function filterEvents(events,eventType){
    const today = moment();
    switch(eventType){
        case 'current':
            return events.filter((e)=> moment(e.date).isSame(today, 'day'));
        case 'upcoming':
            return events.filter((e)=> moment(e.date).isAfter(today, 'day'));
        case 'past':
            return events.filter((e)=> moment(e.date).isBefore(today, 'day'));
        default:
            return events;
    }
}

function updateEventHeading(eventType){
    const eventHeading = document.getElementById('event-page-heading');
    switch(eventType){
        case 'current':
        default:
            eventHeading.innerText = 'Current Events';
            break;
        case 'upcoming':
            eventHeading.innerText = 'Upcoming Events';
            break;
        case 'past':
           eventHeading.innerText = 'Recent Events';
            break;
    }
}


async function fetchEvents(eventType) {
    showHideLoader(true);
    const response = await fetch(`${API_URL}/events`);
    let events = await response.json();
    updateEventHeading(eventType);
    const eventList = document.getElementById('event-list');
    eventList.innerHTML = '';
    events = filterEvents(events,eventType);
    setTimeout(()=>{
        showHideLoader(false);
        if(events.length > 0){
            events.forEach(event => {
                const newDiv = document.createElement('div');
                newDiv.className = 'col-sm-6 event-item';
                const cardEl = document.createElement('div');
                cardEl.className = 'card';
                newDiv.appendChild(cardEl);
                const cardBody = document.createElement('div');
                cardBody.className = 'card-body';
                cardEl.appendChild(cardBody);

                const heading = document.createElement('h5');
                heading.className = 'card-title';
                heading.textContent = event.eventName;
                cardBody.appendChild(heading);

                const dateEl = document.createElement('p');
                dateEl.className = 'date-el d-flex mb-1';
                const dateText = document.createElement('strong');
                dateText.textContent = 'Date: ';
                dateEl.appendChild(dateText);
                const dateVal = document.createElement('span');
                const momentDateObj = moment(event.date).format('DD MMM YYYY')
                dateVal.textContent = momentDateObj;
                dateEl.appendChild(dateVal);
                cardBody.appendChild(dateEl);

                const timeEl = document.createElement('p');
                timeEl.className = 'time-el d-flex mb-1';
                const timeText = document.createElement('strong');
                timeText.textContent = 'Timing: ';
                timeEl.appendChild(timeText);
                const timeVal = document.createElement('span');
                const momentObject = moment(event.time, "HH:mm");
                timeVal.textContent = momentObject.format("h:mm A");
                timeEl.appendChild(timeVal);
                cardBody.appendChild(timeEl);

                const hostEl = document.createElement('p');
                hostEl.className = 'host-el d-flex mb-1';
                const hostText = document.createElement('strong');
                hostText.textContent = 'Hosted By: ';
                hostEl.appendChild(hostText);
                const hostVal = document.createElement('span');
                hostVal.textContent = event.hostedBy;
                hostEl.appendChild(hostVal);
                cardBody.appendChild(hostEl);

                const venueEl = document.createElement('p');
                venueEl.className = 'value-el d-flex mb-1';
                const venueText = document.createElement('strong');
                venueText.textContent = 'Venue: ';
                venueEl.appendChild(venueText);
                const venueVal = document.createElement('span');
                venueVal.textContent = event.venue;
                venueEl.appendChild(venueVal);
                cardBody.appendChild(venueEl);

                //li.textContent = event.title;
                eventList.appendChild(newDiv);
            });
        }else{
            const newDiv = document.createElement('div');
            newDiv.className = 'd-flex w-100 justify-content-center py-3';
            newDiv.textContent = 'No Event Found!';
            eventList.appendChild(newDiv);
        }
        
    }, 500);
    
}

const loginForm = document.getElementById('loginForm');
if(loginForm){
    loginForm.addEventListener('submit', async(event)=> {
        event.preventDefault(); // Prevent default form submission

        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const errorMessage = document.getElementById('errorMessage');

        await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        }).then((result)=>{
            if(result.status === 200){
                sessionStorage.setItem('loggedInUser', '1');
                window.location.href = 'add-event.html';
            }else{
                errorMessage.textContent = 'Somehthing went wrong.';
            }
        },(error)=>{
            errorMessage.textContent = error;
        });
    });
}

async function login() {
    const response = await fetch(`${API_URL}/events`);
    const events = await response.json();
    const eventList = document.getElementById('event-list');
    eventList.innerHTML = '';
    events.forEach(event => {
        const li = document.createElement('li');
        li.textContent = event.title;
        eventList.appendChild(li);
    });
}
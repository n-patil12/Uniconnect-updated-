import { getDBObject } from "../profiles/firebase.js";

class Navbar extends HTMLElement{
    constructor(){
        super();
    }
    connectedCallback() {
        const showHome = this.hasAttribute('show-home');

        this.innerHTML = `
        <nav class="navbar">
            <div class="navbar-left">
                <img class="fire" src ="../Profiles/images/logo.png"/>
                <h3 class ="uniconnect"> UniConnect </h3>
            </div>
            <div class="navbar-right">
                ${showHome ? `
                <a href="../mainPage/index.html" class="home-icon">
                    <i class="fa fa-home"></i>
                </a>` : ''}
                <div class="dropdown-container">
                    <div id="group-message-icon" class="group-message-icon">
                        <i class="fas fa-users" id="request-b"></i>
                    </div>
                    <div id="dropdown" class="dropdown">
                        <p>No requests</p>
                    </div>
                </div>
                <a href="#" class="message-icon" onclick="openNav()">
                    <i class="fas fa-comment"></i>
                    <span class="badge">3</span>
                </a>
                <a href="../profiles/profile.html?type=user&id=${localStorage.getItem('userId')}" class="profile-icon">
                    <i class="fas fa-user-alt"></i>
                </a>
            </div>
        </nav>`;
    }
}

class ChatTab extends HTMLElement{
    constructor() {
        super();
    }
    connectedCallback() {
        this.innerHTML =`
        <div class="chatcont">

            <div class="chat-popup" id="myForm">
                <form class="form-container">
                    <h1>John</h1><!-- 
                
                    <label for="msg"><b>Message</b></label>
                    <textarea placeholder="Type message.." name="msg" required></textarea> -->
                    <div class="scrollable-chat">
                    <div class="container">
                        <!-- <h3>Name</h3> -->
                        <img src="../Profile_Builder/profile_pic.jpg" alt="Avatar">
                        <p>Hello. How are you today?</p>
                        <span class="time-right">11:00</span>
                    </div>

                    <div class="container darker">
                        <img src="../Profile_Builder/profile_pic.jpg" alt="Avatar" class="right">
                        <p>Coming to the meeting today?</p>
                        <span class="time-left">11:01</span>
                    </div>

                    <div class="container">
                        <img src="../Profile_Builder/profile_pic.jpg" alt="Avatar">
                        <p>For sure</p>
                        <span class="time-right">11:00</span>
                    </div>
                </div>

                    <textarea placeholder="Type message.." name="msg" id= "msg" required></textarea> 

                    <button type="button" class="btn" onclick="appendMsg()">Send</button>
                    <button type="button" class="btn cancel" onclick="closeForm()">Close</button>
                </form>
            </div>


            <div id="mySidebar" class="sidebar">
                <a href="javascript:void(0)" class="closebtn" onclick="closeNav()">&times;</a>
                <div class="chat-ppl" onclick="openForm()">
                    <img src="../Profile_Builder/profile_pic.jpg" alt="Avatar">
                    <span class="chat-name">John</span>
                </div>
            </div>

            
        </div>`;
    }
}

class Dropdown extends HTMLElement{
    constructor() {
        super();
    }
    connectedCallback() {
        this.innerHTML =`<template class="request-container">
        <div class="request">
            <a><p>User</p></a>
            <div>
                <button class="check-button">
                    <i class="fa-solid fa-square-check"></i>
                </button>
                <button class="x-button">
                    <i class="fa-solid fa-square-xmark"></i>
                </button>
            </div>
        </div>
        </template>`
    }
}

customElements.define('navbar-component', Navbar);
customElements.define('chat-tab-component', ChatTab);
customElements.define('dropdown-component', Dropdown);


// dropdown 

const loggedInUser = localStorage.getItem("userId");

//dropdown menu empty case (no current friend requests)
function empty(){
    const dropdown = document.getElementById("dropdown");
    dropdown.innerHTML = "<p>No requests</p>";
    let badge = document.getElementById("request-badge");
    if (badge) badge.innerText="";
}

// function used to accept requests from dropdown
async function acceptFriendRequest(ID){
    const user = await getDBObject("students", loggedInUser);
    const other = await getDBObject("students", ID);
    if(user !== null && other !== null){
        const userFriends = user.friends;
        userFriends.push(ID);
        
        let otherFriends = other.friends;
        otherFriends.push(loggedInUser);
        
        let userRequests = user.friend_requests;
        let index1 = userRequests.indexOf(ID);
        userRequests.splice(index1, 1);
        let otherRequests = other.friend_requests;
        let index2 = otherRequests.indexOf(ID);
        
        updateFriends("students", loggedInUser, userFriends);
        updateFriends("students", ID, otherFriends);
        updateRequests("students", loggedInUser, userRequests);
        if (index2) {
            otherRequests.splice(index2, 1);
            updateRequests("students", ID, otherRequests);
        }
        
        addFriend(other.name, other.bio, other.avatar, ID);
        document.getElementById("req_" + ID).remove();
        if(userRequests.length === 0){
            empty();
        }
        else{
            const badge = document.getElementById("request-badge");
            badge.innerHTML=`<span class="badge" id="requests-num">${userRequests.length}</span>`;
        }
    }
}

// function used to reject requests from dropdown
async function rejectFriendRequest(ID){
    const user = await getDBObject("students", loggedInUser);
    if(user !== null){
        let userRequests = user.friend_requests;
        let index = userRequests.indexOf(ID);
        userRequests.splice(index, 1);
        updateRequests("students", loggedInUser, userRequests);
        document.getElementById("req_" + ID).remove();
        if(userRequests.length === 0){
            empty();
        }
        else{
            const badge = document.getElementById("request-badge");
            badge.innerHTML=`<span class="badge" id="requests-num">${userRequests.length}</span>`;
        }
    }
}

//event listener for dropdown, handles friend requests
document.addEventListener("DOMContentLoaded", function () {
    getDBObject("students", loggedInUser).then( data => {
        const friend_requests = data.friend_requests || [];

        if(friend_requests.length > 0){
            const icon = document.getElementById("group-message-icon");
            const notifcation = document.createElement("div");
            notifcation.id="request-badge";
            notifcation.innerHTML=`<span class="badge">${friend_requests.length}</span>`;
            icon.appendChild(notifcation);
            // console.log(icon);
        }
        
        if(friend_requests.length !== 0){
            const dropdown = document.getElementById("dropdown");
            dropdown.innerHTML = "";
            friend_requests.forEach(request => {
                const container = document.querySelector(".request-container");
                const clone = container.content.cloneNode(true);
                getDBObject("students", request).then(data => {
                    clone.querySelector(".request").id = "req_" + request;
                    clone.querySelector("p").innerHTML = data.name;
                    clone.querySelector("a").href = `../profiles/profile.html?type=user&id=${request}`;

                    const c = clone.querySelector(".check-button");
                    const x = clone.querySelector(".x-button");
                    
                    c.onclick = () => acceptFriendRequest(request);
                    x.onclick = () => rejectFriendRequest(request);
                
                    dropdown.appendChild(clone);
                });
            });
        }
        else {
            empty();
        }
    });
});
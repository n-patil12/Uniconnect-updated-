import {displayOrganization} from "./organization.js"
import { getDBObject, updateFriends, updateProfile, updateRequests } from "./firebase.js";

let loggedInUser = localStorage.getItem("userId");;

//Creates a clone of a template given its ID, returns the cloned node
export function cloneTemplate(templateId) {
    const template = document.getElementById(templateId);
    return template.content.cloneNode(true);
}

//replaces the innerText of a node obtained by it's id and container
export function replaceText(container, id, text) {
    const div = container.getElementById(id);
    div.innerText = text;
}

//Uses string inputs to add profile banners to friends section on a profile page
function addFriend(name, bio, avatar, id) {
    const list = document.getElementById("friendList"); //section reference
    const friendBannerNode = cloneTemplate("friendItem");

    replaceText(friendBannerNode, "friendName", name);
    replaceText(friendBannerNode, "friendBio", bio);
    if(avatar != ""){ //accounts for default pfp
        friendBannerNode.getElementById("friendPfp").src = avatar;
    }
    friendBannerNode.querySelector(".uid").href = `profile.html?type=user&id=${id}`; //passes id through url

    list.appendChild(friendBannerNode); //adds new item to list section
}

//Uses string inputs to add organization banners to organizations section on a profile page
function addOrg(name, description, avatar, id) {
    const list = document.getElementById("organizationList");    
    const orgBannerNode = cloneTemplate("organizationItem");

    replaceText(orgBannerNode, "orgName", name);
    replaceText(orgBannerNode, "orgDescription", description);
    if(avatar != ""){
        orgBannerNode.getElementById("orgPfp").src = avatar;
    }
    orgBannerNode.querySelector(".oid").href = `organization.html?type=org&id=${id}`;

    list.appendChild(orgBannerNode);
}

//Changes plain profile page to display the contents of a particular user
export function displayProfile(user) {
    //replaces default text with user information
    replaceText(document, "userName", user.name); 
    replaceText(document, "userMajor", user.major);
    replaceText(document, "userBio", user.bio);

    const avatar = document.getElementById("pfp"); //handles pfp
    if(user.avatar != ""){ //default pfp
        avatar.src = user.avatar; 
    }

    const interests = document.getElementById("userInterests"); //for listing interests
    interests.innerText = user.intrests.join(", ");

    //creates the banners for user's friends and organizations
    replaceText(document, "friendList", "");
    replaceText(document, "organizationList", "");
    user.friends.forEach(friend => {
        getDBObject("students", friend).then(friendData =>{
            addFriend(friendData.name, friendData.bio, friendData.avatar, friend);
        });             
    });

    user.organizations.forEach(org => {
        getDBObject("organizations", org).then(orgData =>{
            addOrg(orgData.name, orgData.mission, orgData.avatar, org);        
        });
    });

}

//initializes profile or organization with content stored in db, retrieved from url
document.addEventListener("DOMContentLoaded", async function () {
    const params = new URLSearchParams(window.location.search); //retrieves query string
    const type = params.get("type"); //get id and type from url
    const id = params.get("id"); 

    if (id != null) { //changes to selected profile or org page if it exists
        // loggedInUser = localStorage.getItem("userId");
        if (type === "user") {
            getDBObject("students", id).then(userObject => {
                displayProfile(userObject);
                if(id !== loggedInUser){ //edit icon only appears to logged in account
                    const edit = document.getElementById("edit");
                    const button = document.createElement("button");
                    button.innerText = ""
                    button.id = "friend-button"
                    edit.replaceWith(button);
                }
            });
        }        
        else {
            getDBObject("organizations", id).then(orgObject => {
                displayOrganization(orgObject);
            });
        }
    }  
    else { //default user profile when first starting page 
        if(window.location.href.includes("profile.html")){
            getDBObject("students", loggedInUser).then(data => {
                displayProfile(data);
                if(id != loggedInUser){ //edit icon only appears to logged in account
                    document.getElementById("edit").remove();
                }
            });
        }
        else if(window.location.href.includes("organization.html")){
            getDBObject("organizations", "O3").then(data => {
                displayOrganization(data);
            });
        }        
    }
});

//function change the text and functionality of a button that appears on other
//users' pages. Button will let the logged in user add/remove other users as a
//friend
function updateFriendButton(id, friendList, friendRequests) {
    const button = document.getElementById("friend-button");

    //function for add friend feature
    function addButton(id, list){
        updateRequests("students", id, list);
        button.innerText = "Request sent";
        button.disabled = true;
    }

    //function for remove friend feature
    function removeButton(id, userFriends, otherFriends, requests){
        updateFriends("students", loggedInUser, userFriends);
        updateFriends("students", id, otherFriends);
        
        button.innerText = "Add";
        button.disabled = false;
        button.onclick = () => addButton(id, friendRequests);
    }

    getDBObject("students", loggedInUser).then(data => {
        if (friendList.includes(loggedInUser)) { //remove friend
            button.innerText = "Remove";
            button.disabled = false;

            const userFriends = data.friends;
            const index = userFriends.indexOf(id);
            userFriends.splice(index, 1);
            
            const index2 = friendList.indexOf(loggedInUser);
            friendList.splice(index2, 1);
            
            friendRequests.push(loggedInUser);
            button.onclick = () => removeButton(id, userFriends, friendList, friendRequests);
        } 
        else if (friendRequests.includes(loggedInUser)) { //pending friend request
            button.innerText = "Request sent";
            button.disabled = true;
        }
        else { //not yet added
            button.innerText = "Add";
            button.disabled = false;

            friendRequests.push(loggedInUser);
            button.onclick = () => addButton(id, friendRequests);
        }
    });

    
}

//functionality for editing logged in user's profile
if(window.location.href.includes("profile.html")){
    let editMode = false; //changes event for icon, either enables editing or saves edits
    const params = new URLSearchParams(window.location.search); //retrieves query string
    const id = params.get("id"); 

    //event listener for "edit" button, allows users to change and save information
    //on their profile
    if(id === loggedInUser) {
        const edit = document.getElementById("edit");
        edit.style.visibility = "visible";
        edit.addEventListener("click", function(){    
            if(editMode) {//save inputs with checkmark
                //capture input elements
                const input1 = document.getElementById('nameInput');  
                const input2 = document.getElementById('bioInput');
                
                //create text elements
                const h2 = document.createElement("h2");
                const p = document.createElement("p");
                h2.id = "userName";
                p.id = "userBio";
    
                //take text from input into text element
                h2.innerHTML = input1.value;
                p.innerHTML = input2.value;
    
                input1.replaceWith(h2);//replace elements
                input2.replaceWith(p);
    
                updateProfile("students", id, h2.innerHTML, p.innerHTML); //updates database with changes
    
                document.getElementById("edit").className = "fa-solid fa-pencil"; //change icon
            }
            else {//initialize edits with pencil icon
                //capture text elements
                const name = document.getElementById("userName");
                const bio = document.getElementById("userBio");
    
                //create input elements
                const input1 = document.createElement("input");
                const input2 = document.createElement("input");
                input1.type = 'text';
                input2.type = 'text';
                input1.id = "nameInput";
                input2.id = "bioInput";
    
                //save current text have as content in input
                input1.value = name.innerText;
                input2.value = bio.innerText;
    
                name.replaceWith(input1); //replace elements
                bio.replaceWith(input2);
    
                document.getElementById("edit").className = "fa-solid fa-circle-check"; //change icon
            }
            editMode = !editMode; //toggle edit mode
        });
    }
    else {
        document.addEventListener("DOMContentLoaded", () => {
            getDBObject("students", id).then(data => {
                updateFriendButton(id, data.friends, data.friend_requests || []); //change so that firebase has fr
            });
        });
    }
    
}

import {cloneTemplate, replaceText} from './profile.js';
import { getDBObject, updateOrganizations, updateMembers } from './firebase.js';

let loggedInUser = localStorage.getItem("userId");

//add members part of an organization
function addMember(name, description, avatar, id) {
    const list = document.getElementById("memberList");
    const memberBannerNode = cloneTemplate("memberItem");

    replaceText(memberBannerNode, "memberName", name);
    replaceText(memberBannerNode, "memberBio", description);
    if(avatar != ""){ 
        memberBannerNode.getElementById("memberPfp").src = avatar;
    }
    memberBannerNode.querySelector(".mid").href = `profile.html?type=user&id=${id}`; 
    
    list.appendChild(memberBannerNode);
}

//add upcoming events hosted by organization
function addEvent(date, description) {
    const list = document.getElementById("eventList");
    const eventBannerNode = cloneTemplate("eventItem");
    
    replaceText(eventBannerNode, "eventDate", date);
    replaceText(eventBannerNode, "eventDescription", description);

    list.appendChild(eventBannerNode);
}

//changes plain organization page to reflect organization's info
export function displayOrganization(org) {
    replaceText(document, "organizationName", org.name);
    replaceText(document, "organizationMission", org.mission);
    
    const avatar = document.getElementById("orgImg");
    if(org.avatar != ""){
        avatar.src = org.avatar; 
    }

    const website = document.getElementById("organizationSite"); //handles website
    website.innerText = "";
    if (org.website !== ""){
        website.innerHTML = `<a href="${org.website}" target="_blank">${org.website}</a>`;
    }
    else{
        website.innerHTML = "";
       document.getElementById("website").remove();
    }

    replaceText(document, "memberList", "");
    replaceText(document, "eventList", "");
    org.members.forEach(async member => {
        getDBObject("students", member).then(memberData => {
            addMember(memberData.name, memberData.bio, memberData.avatar, member);
        });
    });

    org.events.forEach(async event => {
        getDBObject("events", event).then(eventData => {
            addEvent(eventData.date, eventData.description);
        });
    });
}

//function to update join/quit button text
function updateJoinButton(orgId, userOrgs) {
    const joinButton = document.getElementById("joinButton");
    if (userOrgs.includes(orgId)) {
        joinButton.innerText = "Leave";
    } else {
        joinButton.innerText = "Join";
    }
}

//function to toggle joining or quitting an organization
async function toggleOrgMembership(orgId) {
    const userId = loggedInUser; //placeholder for logged in user
    const org = await getDBObject("organizations", orgId);
    getDBObject("students", userId).then(user => {
        const orgIndexForUser = user.organizations.indexOf(orgId);
        const userIndexForOrg = org.members.indexOf(userId);
        if (orgIndexForUser === -1) { //adds org to user's list and user to org's
            user.organizations.push(orgId);
            org.members.push(userId);
        } 
        else { //removes the user/org from each list 
            user.organizations.splice(orgIndexForUser, 1);
            org.members.splice(userIndexForOrg, 1);
        }
        updateOrganizations("students", userId, user.organizations); //updates both documents with the addition/removal
        updateMembers("organizations", orgId, org.members);
        updateJoinButton(orgId, user.organizations); //update button text
    });
}

//handles functionality for join/quit button on organization page
document.addEventListener("DOMContentLoaded", function () {
    if (window.location.href.includes("organization.html")) {
        let joinButton = document.getElementById("joinButton");
        let params = new URLSearchParams(window.location.search);
        const orgId = params.get("id");
        
        getDBObject("students", loggedInUser).then(user => { //displays proper join status
            updateJoinButton(orgId, user.organizations);
        });
        
        joinButton.addEventListener("click", function() { //onClick functionality (join or quit group) 
            toggleOrgMembership(orgId);
        });    
    }
});

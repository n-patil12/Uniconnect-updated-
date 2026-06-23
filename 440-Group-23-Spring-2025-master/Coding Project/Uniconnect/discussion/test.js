import { addDiscussion, getDBObject, addReplyToPost, addNestedReply  } from "../profiles/firebase.js";

getDBObject("students", localStorage.getItem("userId")).then( currentUser => {
    function getDiscussionIdFromURL() {
        const params = new URLSearchParams(window.location.search);
        return params.get("id");
      }
    
    let discussionId = getDiscussionIdFromURL();
    
    if (discussionId) {
      getDBObject("discussion", discussionId).then(discussion => {
        if (discussion) displayDiscussion(discussion);
      });
    }
    
    //creates and returns clone of template
    function cloneTemplate(templateClassName) {
        const template = document.querySelector(templateClassName);
        return template.content.cloneNode(true);
    }
    
    //replaces inner text of given element
    function replaceText(container, id, text) {
        const div = container.getElementById(id);
        div.innerText = text;
    }
    
    function createEditableReply(targetElement, type, parentIndex) {
        const tempReply = document.querySelector(".editable-reply");
        const tempNestedReply = document.querySelector(".editable-nested-reply");  
        if (tempReply || tempNestedReply) return;
    
        const noReply = document.querySelector(".no-reply");
        if (noReply) noReply.remove();
    
        const reply = cloneTemplate(type);
        
        const name = reply.getElementById("user-name");
        name.textContent = currentUser.name;
    
        if(currentUser.avatar != ""){
            const avatarNode = reply.querySelector(".avatar");
            avatarNode.src = currentUser.avatar;
        }
    
        const check = reply.getElementById("reply-check");
    
        check.onclick = () => {
            const textNode = document.getElementById("editable-text");
            const text = textNode.textContent.trim();
    
            if (!text) return;
    
            const newReply = {
                name: currentUser.name,
                post: text,
                time: new Date().toLocaleString(),
                avatar: currentUser.avatar,
                replies: []
            };
    
            textNode.parentNode.remove();
    
            if (type === ".temp-reply") {
                addReplyToPost(discussionId, newReply).then(updateDisplay);
            } else if (type === ".temp-nested-reply") {
                addNestedReply(discussionId, parentIndex, newReply).then(updateDisplay);
            }
        };
    
        const x = reply.getElementById("reply-x");
        x.onclick = () => {
            const tempReply = document.querySelector(".editable-reply");
            const tempNestedReply = document.querySelector(".editable-nested-reply");
            if (tempReply) tempReply.remove();
            if (tempNestedReply) tempNestedReply.remove();
            
            const replySection = document.querySelector(".reply-section");
            if (replySection && replySection.childElementCount === 0) {
                const list = document.getElementById("discussion-list");
                const noReply = document.createElement("div");
                noReply.className = "no-reply"
                noReply.textContent = "No replies yet";
                list.appendChild(noReply);
            }
    
        };
    
        targetElement.appendChild(reply);
        const textNode = document.getElementById("editable-text");
        textNode.focus();
    }
    
    function createReplyNode(type, reply){    
        const replyNode = cloneTemplate(`.${type}-template`);
        replaceText(replyNode, `${type}-name`, reply.name);
        replaceText(replyNode, `${type}-text`, reply.post);
        replaceText(replyNode, `${type}-date`, reply.time);
        if(reply.avatar != ""){
            const avatarNode = replyNode.querySelector(".avatar");
            avatarNode.src = reply.avatar;
        }
    
        return replyNode;
    }
    
    //appends replies and nested replies to discussion screen 
    function createReply(reply, parentIndex) {
        const replyNode = createReplyNode("reply", reply);
        const nestedReplies = replyNode.getElementById("nested-replies");
    
        reply.replies.forEach(nestedReply => {
            const nestedReplyNode = createReplyNode("nested-reply", nestedReply);
            const nestedButton = nestedReplyNode.getElementById("nested-reply-button");
            nestedButton.onclick = () => createEditableReply(nestedReplies, ".temp-nested-reply", parentIndex);
            nestedReplies.appendChild(nestedReplyNode);
        });
    
        const button = replyNode.getElementById("reply-button");
        button.onclick = () => createEditableReply(nestedReplies, ".temp-nested-reply", parentIndex);
    
        return replyNode;
    }
    
    //dynamically displays the discussion page
    function displayDiscussion(data) {
        //constants for doc elements
        const topic = document.getElementById("discussion-topic");
        const placeholder = document.getElementById("placeholder");
        const postTemplate = cloneTemplate(".initial-post-template");
    
        //replaces default text with object data
        topic.innerText = data.topic;
        replaceText(postTemplate, "name", data.name);
        replaceText(postTemplate, "date", data.time);
        replaceText(postTemplate, "post-text", data.post);
    
        //handles user avatar 
        if(data.avatar != ""){
            const a = postTemplate.querySelector(".avatar");
            a.src = data.avatar
        }
    
        const replySection = document.querySelector(".reply-section");
        replySection.innerHTML = ""; //clear previous replies
        const button = postTemplate.getElementById("reply-button");
        button.onclick = () => createEditableReply(replySection, ".temp-reply", 0);
        if (placeholder) placeholder.replaceWith(postTemplate);
    
        //handles reply section
        if(data.replies.length > 0){
            const noReply = document.querySelector(".no-reply");
            if (noReply) noReply.remove();
        }
    
    
        data.replies.forEach((reply, i) => {
            const replyNode = createReply(reply, i);
            replySection.appendChild(replyNode);
            replySection.appendChild(document.createElement("hr"));
        });
    
    }
    
    function updateDisplay(){
        if(discussionId != ""){
            getDBObject("discussion", discussionId).then(d =>{
                displayDiscussion(d);
            });
        }
    }
    
    //used to create a new discussion post
    function createNewPost() {
        const topic = document.getElementById("editable-header").textContent.trim();
        const postText = document.getElementById("editable-post").textContent.trim();
    
        if (!topic || !postText) {
            alert("Please fill in both the topic and the post");
            return;
        }
    
        const newPost = {
            topic: topic,
            name: currentUser.name,
            avatar: currentUser.avatar,
            post: postText,
            time: new Date().toLocaleString(),
            replies: []
        };
        
        addDiscussion(newPost).then( id => {
            discussionId = id;
            window.location.href = `../discussion/test.html?id=${id}`;
        }); //stores object to database
    
        return newPost;
    }
    
    // displayDiscussion(posts);
    
    //used to create and display new post
    let btn = document.getElementById("submit-post");
    btn.addEventListener("click", () => {
        let nPost = createNewPost();
        displayDiscussion(nPost);
    });    
});
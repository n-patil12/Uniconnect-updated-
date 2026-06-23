const posts = {
    topic: "Where is the best place on campus to study?",
    name: "Tom Jackson",
    post: "Basically the title, I have a 2 hour gap in my upcoming schedule but everywhere I go is always packed. Is there some hidden spot on campus where I can do my work???",
    time: "4/2/25 12:03 pm",
    did: "D1",
    pid: "U123",
    replies: [
        {
            name: "Jordan Wells",
            post: "The library is pretty decent imo, you kinda have to look for a bit but I think I study better there than anywhere else.",
            time: "4/2/25 12:45 pm",
            replies: [
                {
                    name: "Isabella Rojas",
                    post: "Library wifi sucks 💀",
                    time: "4/2/25 2:10 pm"
                },
                {
                    name: "Jordan Wells",
                    post: "Yeah it's not great but I still think I can focus there easier.",
                    time: "4/2/25 2:18 pm"
                }
            ]
        },
        {
            name: "John Brown",
            post: "Nope sorry",
            time: "4/3/25 10:09 am",
            replies: []
        },
        {
            name: "Miguel Rodriguez",
            post: "The CS Lounge is my favorite. There's also a bunch of booths in SELE with outlets if you can find an open one. Besides that, I'd recommend some of the Hall buildings have some places for students that aren't too packed.",
            time: "4/4/25 2:22 pm",
            replies: []
        }
    ]
};


function cloneTemplate(templateClass) {
    const template = document.querySelector(templateClass);
    return template.content.cloneNode(true);
}

function replaceText(container, id, text) {
    const div = container.getElementById(id);
    div.innerText = text;
}

function createReply(reply) {
    const replyNode = cloneTemplate(".reply-template");
    replaceText(replyNode, "reply-name", reply.name);
    replaceText(replyNode, "reply-text", reply.post);
    replaceText(replyNode, "reply-date", reply.time);

    reply.replies.forEach(replyReply => {
        const replyReplyNode = cloneTemplate(".reply-reply-template");
        replaceText(replyReplyNode, "reply-reply-name", replyReply.name);
        replaceText(replyReplyNode, "reply-reply-text", replyReply.post);
        replaceText(replyReplyNode, "reply-reply-date", replyReply.time);
        replyNode.getElementById("reply-replies").appendChild(replyReplyNode);
    });

    return replyNode;
}

function displayDiscussion(data) {
    const topic = document.getElementById("discussion-topic");
    const placeholder = document.getElementById("placeholder");
    const postTemplate = cloneTemplate(".initial-post-template");

    topic.innerText = data.topic;
    replaceText(postTemplate, "name", data.name);
    replaceText(postTemplate, "date", data.time);
    replaceText(postTemplate, "post-text", data.post);

    placeholder.replaceWith(postTemplate);

    if(data.replies.length > 0){
        const noReply = document.querySelector(".no-reply");
        noReply.remove();
    }

    const replySection = document.querySelector(".reply-section");
    data.replies.forEach(reply => {
        const replyNode = createReply(reply);
        replySection.appendChild(replyNode);
        replySection.appendChild(document.createElement("hr"));
    });
}

displayDiscussion(posts);
// btn.addEventListener("click", () => {
//     let start = document.querySelector(".no-reply");
//     if(start){start.remove();}

//     let reply = document.getElementById("temp-reply");
//     let clone = reply.content.cloneNode(true);
//     list.appendChild(clone);
    
//     let hr = document.createElement("hr");
//     list.appendChild(hr);

//     let btn2 = document.getElementById("reply-check");
//     if(btn2){
//     btn2.addEventListener("click", () => {
//         let r = list.querySelector(".reply");
//         let t = r.getElementById("reply-text");
//         t.contenteditable = "false";
//         });
//     }
// });
console.log("Email Writer Extension loaded");
const findComposeToolBar = () => {
  const selectors = [
    '.btC',
    '.aDh',
    '[role:"toolbar"]',
    '.gU.Up'
  ];

  for (const selector of selectors) {
    const toolbar = document.querySelector(selector);

    if (toolbar) {
      return toolbar;
    }
  }
  return null;
}

const createAIButton = () => {
  const button = document.createElement('div');
  button.className = "T-I J-J5-Ji aoO v7 T-I-atl L3";
  button.style.marginRight = '8px';
  button.style.backgroundColor='green';
  button.innerHTML = 'AI Reply'
  button.setAttribute('role', 'button');
  button.setAttribute('data-tooltip', 'Generate AT Reply');

 
  return button;

}


const getEmailContent = () => {
  

const selectors = [
    '.h7',
    '.a3s.aiL',
    '.gmail_quote',
    '[role:"presentation"]'
  ];
  
  for (const selector of selectors) {
    const content = document.querySelector(selector);

    if (content) {
      return content.innerText.trim();
    }
  }

  return "";
  // const outerDiv = document.querySelector('.a3s.aiL');
  // const innerDiv = outerDiv.querySelector('div[dir="auto"]');
  
  // return innerDiv.innerText.trim();
}


const getEmailTitle=()=>{
    const emailTitleElement= document.getElementsByClassName('hP')[0];
    const emailTitle=emailTitleElement?emailTitleElement.innerText.trim():"No Title";
    return emailTitle;
}

const getSenderName=()=>{
    
}


const mergeEmail=(senderName,emailTitle,emailContent)=>{
  return `Sender Name : ${senderName}, Email Title From Sender: ${emailTitle} , Email Content : ${emailContent}`;
}


const injectButton = () => {
  const existingButton = document.querySelector('.ai-reply-button');
  if (existingButton) existingButton.remove;

  const toolBar = findComposeToolBar();

  if (!toolBar) {
    console.log("Tool Bar Not Found");
    return;
  }



  console.log("Tool Bar Found, creating AI Button.........");
  const button = createAIButton();
  button.classList.add("ai-reply-button");
  button.addEventListener('click', async () => {
    try {
      button.innerHTML = "Generating...";
      button.disabled = true;
      
      const emailTitle=getEmailTitle();
      const emailContent=getEmailContent();
      const senderName=getSenderName();

      // const mergedEmail=mergeEmail(senderName,emailTitle,emailContent);
      console.log(emailContent);
      const response = await fetch("http://localhost:8080/api/email/generate", {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          emailContent: emailContent,
          tone: "professional"
        })
      });

      if (!response.ok) {
        throw new Error("API request failed");
      }

      const generatedReply = await response.text();

      const composeBox = document.querySelector('[role="textbox"][g_editable="true"]');

      if (composeBox) {
        composeBox.focus();
        document.execCommand('insertText', false, generatedReply);
      } else {
        console.log("compose box is not found");
      }

    } catch (error) {
      console.log(error);
      alert("failed to generate reply");
    } finally {
      button.innerHTML = "AI Reply";
      button.disabled = false;
    }
  });

  toolBar.insertBefore(button, toolBar.firstChild);

}

const observer = new MutationObserver((mutations) => {
  for (const mutation of mutations) {

    // console.log(mutation);

    const addedNodes = Array.from(mutation.addedNodes);

    // console.log(addedNodes);

    const hasComposeElements = addedNodes.some(node => node.nodeType === node.ELEMENT_NODE &&
      (node.matches('.aDh, .btC, [role="dialog"]') || node.querySelector('.aDh, .btC, [role="dialog"]'))
    );

    if (hasComposeElements) {
      console.log("Compose window detected")
      setTimeout(injectButton, 500);
    }
  }
});


observer.observe(document.body, {
  childList: true,
  subtree: true
})
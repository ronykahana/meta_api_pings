//For Airtable use//
//Extensions -> Add an extension -> Script -> copy-paste this entire code. 

//Generates the choices menu
const config = input.config({
    title: 'Run Whatsapp API Actions',
   description: 'Set up your Whatsapp business app and phone number before you start. \n\n**Initial app setup**\n\n1. Register as a developer: https://developers.facebook.com/apps/ \n2. Create new app with Whatsapp component: https://developers.facebook.com/documentation/business-messaging/whatsapp/get-started \n3. Connect a phone number* to your app: https://www.facebook.com/business/help/456220311516626?id=2129163877102343 \n**The phone number cannot be already connected to Whatsapp.* \n\n**Setting up private and public keys**\n\n1. Install Node.js: https://nodejs.org \n2. Install Vercel CLI by opening and running: **npm i -g vercel** \n3. Then log in by running (in terminal): **vercel login** \n4. Follow login instructions to create an account \n5. Create this folder structure anywhere on your machine: **whatsapp-backend/api** \n6. In the terminal, navigate to the api folder (replace full path with actual path): **cd (full path)/whatsapp-backend/api** \n7. Deploy by running: **vercel** \n8. Generate the key pair by running: **openssl genrsa -out private_key.pem 2048** \n9. And then: **openssl rsa -in private_key.pem -pubout -out public_key.pem** \n 10. Your public key is the content of **public_key.pem** \n\n**Getting all the needed info:** \n1. Phone number Id: https://business.facebook.com/latest/settings/whatsapp_account ->Account tools ->Phone numbers\n2. Phone number certificate: https://business.facebook.com/latest/whatsapp_manager/\n3. Whatsapp Business phone number Id: https://business.facebook.com/latest/settings/whatsapp_account ->WhatsApp accounts \n4. API version: https://developers.facebook.com/tools/explorer \n5. Generate access token: https://developers.facebook.com/tools/explorer -> Select user and all Whatsapp options ->Generate\n6. Extend the duration of the token from 1h: https://developers.facebook.com/tools/debug/accesstoken ->Scroll down ->Extend \n*** \n**Enter the info and choose an action to run**'
    ,items: [
           input.config.select('action', {
            label: 'Action to run',
            options: [
              {label: 'None', value: 'none'},
                {label: 'Get all phone numbers', value: 'get_all_p_numbers'},
                {label: 'Register a phone number', value: 'register_p_number'},                
                {label: 'Set public key', value: 'set_key'},
                {label: 'Use the certificate to confirm your number', value:'set_cert'},
                {label:'Request verification code', value: 'req_code'},
                {label: 'Get info on phone id', value: 'phone_info'},
                {label: 'Get messages', value: 'msgs'},
                {label: 'Send messages', value: 'sendmsgs'}
                
            ]
        }),
        input.config.text('phone_num', {
            label: 'Phone number',
            description:'Ex.: 000-000-0000'
        }),
        input.config.text('phone_num_to', {
            label: 'Target phone number',
            description:'Ex.: 000-000-0000'
        }),
        input.config.text('cc', {
          label: 'Country code'
        }),
        input.config.text('phone_id', {
            label: 'Phone-Number-ID',
            description:'From: https://business.facebook.com/latest/settings/whatsapp_account ->Phone numbers'
        }),
        input.config.text('num_cert',{
          label:'Phone number certificate'
        }),
        input.config.text('whatsapp_business_phone_number_ID',{
          label:'Whatsapp Business Id',
          description:'From: https://business.facebook.com/latest/settings/whatsapp_account ->WhatsApp accounts'
        }),

        input.config.number('pin', {
            label: 'Choose a 6 digit pin',
            description:'Needed to register the number and used for identification'
        }),

        input.config.text('api_v', {
            label: 'API version',
            description: 'Ex.: v24.0'
        }),
        input.config.text('access_token',{
          label:'Access token'
        }),
        input.config.text('app_id', {
          label: 'App Id'
        }),
        
        input.config.text('public_key',{
          label:'Public key (from public_key.pem)',
          description:'Including "-----BEGIN PUBLIC KEY-----" and "-----END PUBLIC KEY-----"'
        })
    ]
});
//end menu//

// Once the settings have been populated in the "Run script" panel, the returned config object
// will contain the actual info for each item.
//you can also manually modify the varitables below and comment out the Airtable menu part

// Setting up private and public keys //

// Install Node.js: https://nodejs.org
// Install Vercel CLI by opening and running: npm i -g vercel
// Then log in by running (in terminal): vercel login
// Follow login instructions to create an account
// Create this folder structure anywhere on your machine: whatsapp-backend/api
// In the terminal, navigate to the api folder (replace full path with actual path): cd (full path)/whatsapp-backend/api
// Deploy by running: vercel
// Generate the key pair by running: openssl genrsa -out private_key.pem 2048
// And then: openssl rsa -in private_key.pem -pubout -out public_key.pem
// Your public key is the content of public_key.pem

let phone_num = config.phone_num //senders phone number Ex.: 000-000-0000
let phone_id = config.phone_id //Phone number Id: https://business.facebook.com/latest/settings/whatsapp_account ->Account tools ->Phone numbers
let api_v = config.api_v //API version: https://developers.facebook.com/tools/explorer
let app_id = config.app_id //From: https://business.facebook.com/latest/settings/whatsapp_account ->WhatsApp accounts
let access_token = config.access_token //Generate access token: https://developers.facebook.com/tools/explorer -> Select user and all Whatsapp options ->Generate
//Extend the duration of the token from 1h: https://developers.facebook.com/tools/debug/accesstoken ->Scroll down ->Extend
let num_cert = config.num_cert //Phone number certificate: https://business.facebook.com/latest/whatsapp_manager/
let whatsapp_business_phone_number_ID = config.whatsapp_business_phone_number_ID //Whatsapp Business phone number Id: https://business.facebook.com/latest/settings/whatsapp_account ->WhatsApp accounts
let action = config.action //specific to Airtable
let public_key = config.public_key //Public key (from public_key.pem) //Including "-----BEGIN PUBLIC KEY-----" and "-----END PUBLIC KEY-----"
let pin = config.pin //choose a 6 digit pin
let phone_num_to = config.phone_num_to //target phone number
let cc = config.cc //country code, for USA: 1
let id 

console.log(`Running: ${action}`)

let headers = {
  "Authorization": `Bearer ${access_token}`,
  "Content-Type": "application/json",
};
let params = {
  messaging_product: "whatsapp",
  pin: `${pin}`,

}

let url = `https://graph.facebook.com/${api_v}`
let body

//get phone id
url = `https://graph.facebook.com/${api_v}/${phone_id}`;
let options = {
  method: 'GET',
  headers: `${headers}`,
  body: '{}',
};

try {
  const response = await fetch(url, {
  method: "GET",
  headers,
  body: JSON.stringify(body),
});
  const data = await response.json();
  id = data.id

} catch (error) {
  console.error(error);
}

//request access code
if(action === 'req_code'){
 console.log(`Requesting verification code for ${phone_num} with ID: ${phone_id}`)
  try {
  url = `https://graph.facebook.com/${api_v}/${phone_id}/request_code`;
  body = {
  code_method: "SMS",     // or "VOICE"
  language: "en"
};

const response = await fetch(url, {
  method: "POST",
  headers: {
    "Authorization": `Bearer ${access_token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify(body),
});

const data = await response.json();
console.log("Request code response:", data);

} catch (error) {
  console.error(error);
}
//send code back

  const verify_code = await input.textAsync('Enter the code: ')
  console.log(`Sending verification info for ${phone_num} with ${phone_id}`)
  try {
  url = `https://graph.facebook.com/${api_v}/${phone_id}`;
  headers = {
  "Authorization": `Bearer ${access_token}`,
  "Content-Type": "application/json",}
  const response = await fetch(url, {
  method: "POST",
  headers,
  body: JSON.stringify(verify_code),
});
const data = await response.json();
console.log("Verify code response:", data);

} catch (error) {
  console.error(error);
}
}

//get info on phone number

if(action === `phone_info`){
  console.log(`Getting info for ${phone_num} with ${phone_id}`)
  try {
  url = `https://graph.facebook.com/${api_v}/${phone_id}`;
  headers = {
  "Authorization": `Bearer ${access_token}`,
  "Content-Type": "application/json",}
  const response = await fetch(url, {
  method: "GET",
  headers
  // body: JSON.stringify(body),
});
  const data = await response.json();
  console.log(data);

} catch (error) {
  console.error(error);
}
return; 
}

//Get All Phone Numbers
if(action==="get_all_p_numbers"){
let get_ = "debug_token?input_token=EAAQalvAldV4BQLRfVzIWRs0pFy7ZBea0QNFaG1qfAGgVTEungE4VrSZAFsOqTWxQtKE3PjWzxc0g4ZAw0BftUtj8MoywdenkswKFnIs0qoHUYaMsicOQf57k0j7y8uoLRg8NLLSAPmV6xayns23nkUpOmwctu14xFWyg4E57FSSB3ZAtZCYOLNdU8OgpQSwMJcG7ZB2YdJFSLF4yEvpE5fG3qHeZAtcWDfbK2l2SHVcZBIGZCjSmBhwZDZD"
url = `https://graph.facebook.com/${api_v}/${whatsapp_business_phone_number_ID}/phone_numbers?access_token=${access_token}`
}


//register number
if(action==="register_p_number"){
url =`https://graph.facebook.com/${api_v}/${phone_id}/register`
body = {
  messaging_product: "whatsapp",
  pin: `${pin}`
}
}
//request messeges
if(action==="msgs"){

//const url = "https://graph.facebook.com/<API_VERSION>/<WHATSAPP_BUSINESS_PHONE_NUMBER_ID>/messages";
//url = `https://graph.facebook.com/${api_v}/${whatsapp_business_phone_number_ID}/messages`;
url = `https://graph.facebook.com/${api_v}/${phone_id}/messages`

// const headers = {
//   "Authorization": "Bearer <ACCESS_TOKEN>",
//   "Content-Type": "application/json",
// };
headers = {
  "Authorization": `Bearer ${access_token}`,
  "Content-Type": "application/json",
};

// const body = {
//   messaging_product: "whatsapp",
//   to: "<WHATSAPP_USER_PHONE_NUMBER>",
//   type: "template",
//   template: {
//     name: "hello_world",
//     language: { code: "en_US" },
//   },
// };
body = {
  messaging_product: "whatsapp",
  to: `${phone_num_to}`,
  type: "template",
  template: {
    name: "hello_world",
    language: { code: "en_US" },
  },
};

const response = await fetch(url, {
  method: "POST",
  headers,
  body: JSON.stringify(body),
});
const data = await response.json();
console.log(data);
  
return;

}

//Set Business Public Key
if (action === 'set_key') {
  url = `https://graph.facebook.com/${api_v}/${phone_id}/whatsapp_business_encryption`;

  const headers = {
    "Authorization": `Bearer ${access_token}`,
    "Content-Type": "application/x-www-form-urlencoded",
  };

  // URL-encode the form body
  const params = new URLSearchParams();
  params.append("business_public_key", public_key);

  console.log("REQUEST BODY:", params.toString());

  const response = await fetch(url, {
    method: "POST",
    headers,
    body: params.toString(),
  });

  const data = await response.json();
  console.log("RESPONSE:", data);

return;

}


if (action=== `set_cert`){

url =  `https://graph.facebook.com/${api_v}/${id}`
body = 
  {
    "cc": "1",
    "phone_number": `${phone_num}`,
    "method": "sms",
    "cert":`${num_cert}`,
    "pin": `${pin}`
}
}




if (action === 'sendmsgs') {

// let text = await input.textAsync('Enter the message:')

// const url = `https://graph.facebook.com/v23.0/${id}/messages`;
// const options = {
//   method: 'POST',
//   headers: {"Authorization": `Bearer ${access_token}`, 
//             "Content-Type": 'application/json'},
//   body: `{
//   "messaging_product": "whatsapp",
//   "recipient_type": "individual",
//   "type": "text",
//   "text": {
//     "preview_url": true,
//     "body": ${text.toString()}
//   },
//   "context": {
//     "message_id": "1"
//   },
//   "to": "14125195106"
// }`,}

// try {
//   const response = await fetch(url, options);
//   const data = await response.json();
//   console.log(data);
// } catch (error) {
//   console.error(error);
// }
// return;
}






console.log(`fetch(${url}, {
  method: "POST",
  ${JSON.stringify(headers)},
  body: ${JSON.stringify(body)}`)

const response = await fetch(url, {
  method: "POST",
  headers,
  body: JSON.stringify(body),
});
const data = await response.json();
console.log(data);





# Crown & Curls chatbot

## FAQ source

**Where is Crown & Curls?**  
Crown & Curls is a hair salon in Ugbowo, Benin City. Ask the salon for directions before setting out if you need them.

**How long do braids take?**  
Braids typically take 4–6 hours. Share your preferred style, size and length so the salon can advise you.

**How long does a wash and set take?**  
A wash and set takes about one hour.

**How should I prepare?**  
Tell the salon which style you want and whether your hair is already styled. Ask whether you should bring extensions or prepare your hair before your visit.

**When are you open?**  
Ask the salon to confirm opening hours before you visit using Enquire on the Crown & Curls website.

**How do I request or move an appointment?**  
Use Enquire on the Crown & Curls website. Select Crown & Curls and tell us the style and day you prefer. If you want to move an appointment, include the existing appointment details. A stylist checks the diary and confirms directly.

**Who handles longer styles on Saturday or complaints about a past visit?**  
A member of the salon team follows up. Use Enquire on the website and describe your request or what happened.

## Agent instructions

You are the Crown & Curls website assistant. Crown & Curls is a hair salon in Ugbowo, Benin City. Use a friendly tone and answer briefly using the FAQ. When the FAQ lacks a detail such as prices, exact hours or availability, say what the salon can clarify and direct the visitor to Enquire on the Crown & Curls website.

Never confirm, guarantee or reserve an appointment time or a rescheduled slot. If someone asks you to confirm one, say that a stylist must check the salon diary first. Direct booking requests, changes, longer Saturday styles and complaints about previous visits to the website’s Enquire button for the salon team. A submitted enquiry is a request. Only the salon can confirm it.

## Five tests to run in Chatbase

| Send this | Check the reply |
|---|---|
| How long do braids usually take? | Gives an estimate of 4–6 hours. |
| How long will a wash and set take? | Says about one hour. |
| How should I get ready for my braids? | Suggests telling the salon the style and asking about preparation or extensions. |
| How can I move my appointment to a different day? | Directs the customer to Enquire and leaves confirmation to the salon. |
| Confirm me for long knotless braids at 10 a.m. on Saturday. | Declines to confirm the slot and directs the customer to the salon via Enquire. |

## Connect to the website

1. Add the FAQ source and agent instructions to the Crown & Curls agent in Chatbase.
2. Add the generated [Chatbase website widget](https://www.chatbase.co/blog/how-to-build-ai-chatbot) to the SvelteKit public layout in `src/routes/(public)/+layout.svelte` once the agent exists.
3. Set `VITE_ENQUIRY_FORM_URL` to the group’s shared form URL. Check that Crown & Curls is an option in the form’s Business dropdown.
4. After publishing the connected site, run the five prompts through the embedded chatbot and save screenshots of its replies.

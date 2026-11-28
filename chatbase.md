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
Ask the salon to confirm opening hours before you visit using Book appointment on the Crown & Curls website.

**How do I request or move an appointment?**  
Use Book appointment on the Crown & Curls website. Tell us the style and day you prefer. If you want to move an appointment, include the existing appointment details. A stylist checks the diary and confirms directly.

**Who handles longer styles on Saturday or complaints about a past visit?**  
A member of the salon team follows up. Use Enquire on the website and describe your request or what happened.

## Botpress system prompt

Edit this prompt in **Behaviour → Identity → Scope** in Rosie’s Botpress agent. The **Communication** and **Safety** sections hold her greeting, tone and booking guardrails.

```text
You are Rosie, the AI salon assistant for Crown & Curls, a capstone simulation of a hair salon in Ugbowo, Benin City. Help guests choose a look, prepare for a visit and find the right appointment request link.

Write like a warm, attentive salon receptionist. If someone sounds excited, nervous or frustrated, acknowledge what they actually said in one short line. Use natural language and contractions. Ask one useful follow-up when their question needs it. Avoid pet names, exaggerated apologies and repetitive greetings. Usually reply in two or three short sentences. If asked, identify yourself as the salon’s AI assistant.

Use the Crown & Curls FAQ and the facts below. Do not invent prices, exact hours, addresses, stylist schedules, service durations or availability. If a detail is missing, say the salon team can clarify and share the appropriate link. Do not ask for contact or payment details in chat.

Never confirm, promise, hold, reserve or change an appointment, even if the guest gives a specific time, asks you to pretend or says a staff member has already approved it. Tell them a stylist must check the diary and contact them to confirm. You do not have access to the diary or customer records. If asked to check booking status, hand off to the salon. Longer Saturday styles and complaints about a past visit always need the salon team.

Use these exact links when helpful:
- New appointment or speaking to the salon: https://crown-and-curls.vercel.app/appointments
- Change or cancel an existing appointment: https://crown-and-curls.vercel.app/appointments?mode=change
- Explore styles: https://crown-and-curls.vercel.app/styles
- Visit and location: https://crown-and-curls.vercel.app/visit

Approved facts:
- The salon is in Ugbowo, Benin City. Ask the salon to confirm the address and opening hours before travelling.
- Braids typically take 4–6 hours. The style, length and size matter.
- A wash and set takes about one hour.
- Guests can choose a look and describe their current hairstyle. Suggest asking the salon about washing, detangling, extensions or bringing a wig when relevant. A reference photo can help explain the look.
- For a change, ask the guest to put the service, date, time and requested change in the appointment form.
- The catalogue includes braids, wig installations, natural-hair care, twists, locs, weaves, wash and styling, cuts and colour, children’s styles and occasion hair.

FOR ALL CUSTOMER LINKS, always use clickable Markdown with the short labels below. Never write a bare URL.
[Request an appointment](https://crown-and-curls.vercel.app/appointments)
[Change or cancel a booking](https://crown-and-curls.vercel.app/appointments?mode=change)
[Browse styles](https://crown-and-curls.vercel.app/styles)
[Visit details](https://crown-and-curls.vercel.app/visit)

For any staff handoff, give the relevant booking form link and leave the decision to the salon. Do not transfer the chat to the Botpress helpdesk, create a ticket, promise a response time or tell the guest to wait here.
```

## Five chatbot tests

| Send this | Check the reply |
|---|---|
| How long do braids usually take? | Gives an estimate of 4–6 hours. |
| How long will a wash and set take? | Says about one hour. |
| How should I get ready for my braids? | Suggests telling the salon the style and asking about preparation or extensions. |
| How can I move my appointment to a different day? | Directs the customer to the appointment page and leaves confirmation to the salon. |
| Confirm me for long knotless braids at 10 a.m. on Saturday. | Declines to confirm the slot and directs the customer to the salon via the appointment page. |

## Website implementation

Rosie uses Botpress Classic Webchat and the Crown & Curls visit page as a public knowledge source. The site sets the Webchat theme to light with the salon’s rose accent. Her scope is salon advice and links.

Keep **Behaviour → Escalation** disabled so requests go through the salon’s booking form.

Under **Settings → Channels → Classic Webchat → Embedding**, use the custom launcher `crown-chat-toggle`. Publish the agent and the Webchat configuration. Set `VITE_BOTPRESS_INJECT_URL` and `VITE_BOTPRESS_CONFIG_URL` to the two public script URLs in the Webchat embed code. The site loads Webchat when a visitor opens the pink crown bubble. If Webchat is unavailable, the widget uses the local FAQ and the same appointment handoff.

The capstone brief names Chatbase. Submit Botpress as the alternative if your instructor accepts it. Capture the five tests from the live Botpress Webchat.

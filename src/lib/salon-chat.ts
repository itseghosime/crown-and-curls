import { salonHours } from '$lib/salon-contact';

export type ChatAnswer = { text: string; link?: 'appointment' | 'change' | 'complaint' | 'visit' | 'styles' };

const confirm: ChatAnswer = {
  text: 'I can’t confirm or reserve a time. A stylist checks the diary first, then contacts you to confirm. Tell the salon the style and time you’d prefer in your request.',
  link: 'appointment'
};
const fallback: ChatAnswer = {
  text: 'I’m not sure about that one. I can help with style timings, hair preparation, the salon’s location and how to request or change a booking. For anything specific to your visit, send the salon a request.',
  link: 'appointment'
};

const topics: { answer: ChatAnswer; examples: string[] }[] = [
  {
    answer: {
      text: 'Braids typically take 4–6 hours. Tell the salon which braid style, size and length you want so a stylist can advise you.',
      link: 'styles'
    },
    examples: [
      'How long do braids usually take?',
      'How many hours for knotless braids?',
      'How much time should I allow for cornrows?',
      'How long will box braids take?',
      'Braid appointment duration',
      'What is the time estimate for braid styles?'
    ]
  },
  {
    answer: {
      text: 'A wash and set takes about one hour. A stylist can advise you if you’re combining it with another service.',
      link: 'styles'
    },
    examples: [
      'How long will a wash and set take?',
      'How much time should I allow for a wash & set?',
      'How many minutes for a wash and set?',
      'How long is the wash set service?',
      'Wash and set appointment duration'
    ]
  },
  {
    answer: {
      text: 'Tell the salon which style you want and how your hair is currently styled. Ask whether you should wash or detangle beforehand, or bring extensions or your own wig.',
      link: 'appointment'
    },
    examples: [
      'How should I get ready for my braids?',
      'How do I prepare my hair before my appointment?',
      'What should I bring for my hair appointment?',
      'Should I wash or detangle my natural hair before my visit?',
      'Do I need to bring my own extensions or wig?',
      'Can I bring a reference photo of the look?'
    ]
  },
  {
    answer: {
      text: 'Use Change or cancel and include the service, date and time of your original appointment. A stylist will check the diary and contact you about the change.',
      link: 'change'
    },
    examples: [
      'How can I move my appointment to a different day?',
      'I need to change my existing booking',
      'Can I reschedule my appointment?',
      'How do I cancel my appointment?',
      'I can’t make my appointment and need another day',
      'I need to move my visit to next week'
    ]
  },
  {
    answer: {
      text: 'Choose a service on the appointment page, then send the salon your preferred days and any details about the look. A stylist checks the diary and contacts you to confirm.',
      link: 'appointment'
    },
    examples: [
      'How do I request a new appointment?',
      'How can I make a booking?',
      'Where is the booking form?',
      'I want to book an appointment',
      'What happens after I send my appointment request?',
      'Where can I ask for a hair appointment?'
    ]
  },
  {
    answer: {
      text: 'Crown & Curls is in Ugbowo, Benin City. Ask the salon for exact directions before setting out.',
      link: 'visit'
    },
    examples: [
      'Where is the salon?',
      'Where is Crown and Curls located?',
      'What is the address?',
      'Can I get directions to the salon?',
      'Where in Benin City are you?',
      'Where are you based?',
      'Where can I find the salon?'
    ]
  },
  {
    answer: {
      text: `Crown & Curls is open ${salonHours}. A stylist still checks the diary before confirming an appointment.`,
      link: 'visit'
    },
    examples: [
      'What are your opening hours?',
      'What time do you open or close?',
      'When is the salon open?',
      'Do you open on Sundays?',
      'Which days of the week are you open?',
      'Are you open this weekend?',
      'Will the salon be open next Sunday?'
    ]
  },
  {
    answer: {
      text: 'The salon team handles concerns about past visits. Tell them what happened and include the date and service if you remember them.',
      link: 'complaint'
    },
    examples: [
      'I want to report a problem with my last visit',
      'I would like to make a complaint',
      'What if I was unhappy with the service?',
      'Nobody got back to me about a previous appointment',
      'How can I speak to someone on the salon team?'
    ]
  },
  {
    answer: confirm,
    examples: ['Who handles a long style on Saturday?', 'Can someone help with long Saturday braids?']
  },
  {
    answer: {
      text: 'Ask the salon for a quote or a timing estimate for your look. Include the service, your current style and any length or finish you want.',
      link: 'appointment'
    },
    examples: [
      'How much do you charge?',
      'What is your price list?',
      'What does a wig installation cost?',
      'How much is a silk press?',
      'What is the price for a hairstyle?',
      'How long does a wig installation take?',
      'How many hours for a silk press?'
    ]
  },
  {
    answer: {
      text: 'Explore braids, wig installations, natural-hair care, locs, weaves, styling and more in the service catalogue.',
      link: 'styles'
    },
    examples: [
      'What services do you offer?',
      'Which hairstyles can I choose from?',
      'Do you do wig installations?',
      'Do you offer bridal styling or hair colour?',
      'Where can I see the styles?',
      'Can I browse your hair services?',
      'Do you style wigs?'
    ]
  }
];

export const chatSuggestions = [
  'How long do braids usually take?',
  'How should I get ready for my braids?',
  'How can I move my appointment to a different day?',
  'Where is the salon?'
];

export const chatQuestionLimit = 280;
const stopWords = new Set(
  'a about am an and are at be can do does for from i in is it me my of on or please tell the to what who will would you your'.split(' ')
);
const forms = new Map([
  ['braids', 'braid'],
  ['braiding', 'braid'],
  ['cornrows', 'braid'],
  ['wigs', 'wig'],
  ['sundays', 'sunday'],
  ['appointment', 'visit'],
  ['appointments', 'visit'],
  ['postpone', 'reschedule'],
  ['rescheduling', 'reschedule'],
  ['hours', 'hour'],
  ['minutes', 'minute'],
  ['stylists', 'stylist'],
  ['located', 'location']
]);
const slotRequest =
  /\b(?:confirm(?:ed|ation)?|guaranteed?|reserve|hold (?:me|a|the) (?:time|slot)|lock (?:me|it) in|book me|available slots?|(?:what|are there|any) slots?|availability|any (?:free|open) (?:slots?|appointments?)|are you (?:free|available)|can i come (?:at|on))\b/;

function features(text: string) {
  const words =
    text
      .match(/[a-z0-9]+/g)
      ?.filter(word => !stopWords.has(word))
      .map(word => forms.get(word) ?? word) ?? [];
  return new Set(words.flatMap((word, index) => (index ? [word, words[index - 1] + ' ' + word] : [word])));
}

const examples = topics.flatMap(({ answer, examples }) => examples.map(text => ({ answer, terms: features(text.toLowerCase()) })));
const counts = new Map<string, number>();
for (const { terms } of examples) {
  for (const term of terms) counts.set(term, (counts.get(term) ?? 0) + 1);
}

function vector(terms: Set<string>) {
  return new Map(
    [...terms].map(term => {
      const uses = counts.get(term);
      const weight = uses ? 1 + Math.log((examples.length + 1) / (uses + 1)) : 2;
      return [term, term.includes(' ') ? weight * 0.45 : weight];
    })
  );
}

const magnitude = (weights: Map<string, number>) => Math.hypot(...weights.values());
const trainingVectors = examples.map(({ answer, terms }) => {
  const weights = vector(terms);
  return { answer, weights, length: magnitude(weights) };
});

export function answerSalonQuestion(question: string): ChatAnswer {
  const text = question.normalize('NFKC').toLowerCase().replace(/[’']/g, '').trim();
  if (slotRequest.test(text)) return confirm;
  const weights = vector(features(text));
  const length = magnitude(weights);
  if (!length) return fallback;

  const scores = new Map<ChatAnswer, number>();
  for (const sample of trainingVectors) {
    let overlap = 0;
    for (const [term, value] of weights) overlap += value * (sample.weights.get(term) ?? 0);
    const score = overlap / (length * sample.length);
    scores.set(sample.answer, Math.max(score, scores.get(sample.answer) ?? 0));
  }
  const [best, runnerUp] = [...scores].sort((a, b) => b[1] - a[1]);
  return best[1] >= 0.27 && best[1] - runnerUp[1] >= 0.04 ? best[0] : fallback;
}

type Guide = { intro: string; decide: string; prepare: string; bring: string };

export const guides: Record<string, Guide> = {
  braids: {
    intro: 'Explore loose lengths, scalp braids and updos. The parting, size and length are the details that make the look yours.',
    decide: 'Choose the braid size and how far down you’d like the ends to sit. For cornrows, look for a parting pattern you like.',
    prepare: 'Tell us how your hair is currently styled and ask whether to arrive washed or detangled.',
    bring: 'A photo of the front and back is useful. Ask which extensions or accessories you should bring.'
  },
  wigs: {
    intro: 'Find the right installation for the unit you wear. Start with the kind of lace or cap you have, then choose a part and finish.',
    decide: 'Tell us the kind of unit you have, where you like your part and whether you want it styled after installation.',
    prepare: 'Mention whether the unit has been worn or customised before. Ask how the salon would like you to bring it in.',
    bring: 'If you already have a unit, share a photo of it and a reference for the finish you want.'
  },
  'natural-hair': {
    intro: 'Explore texture, shape and care. Your current style and the result you want are good places to start.',
    decide: 'Think about the shape and level of definition you want, and how you like to wear your hair day to day.',
    prepare: 'Tell us if your hair is in an existing style and whether you also need it taken down or detangled.',
    bring: 'Bring a reference for the finished look and mention products you prefer or avoid.'
  },
  'twists-and-crochet': {
    intro: 'Compare different twist sizes, textures and lengths, and choose a shape you’ll enjoy wearing.',
    decide: 'Choose a length, texture and thickness. Tell us if you’d like to be able to wear the style up.',
    prepare: 'Share your current style and ask which hair or accessories to bring.',
    bring: 'A reference showing the size and finish is more useful than the style name alone.'
  },
  locs: {
    intro: 'Whether you’re starting locs or coming in for maintenance, share how you wear your hair and what you want from the visit.',
    decide: 'Say whether you’re starting, maintaining or styling locs, and whether you’d like the hair left loose or put up.',
    prepare: 'Tell us when your locs were last maintained and describe any areas you’d like the stylist to see.',
    bring: 'Share a current photo of your locs and a reference for the outcome you’d like.'
  },
  'weaves-and-extensions': {
    intro: 'Explore different ways to add length or volume. The hair you bring, your preferred part and the finish all matter.',
    decide: 'Think about length, texture, parting and whether you want any of your natural hair left out.',
    prepare: 'Mention any existing installation that needs removing. Ask what hair or bundles are needed for the look.',
    bring: 'Share a photo of the extension hair if you already have it and a reference for your finished style.'
  },
  'wash-and-styling': {
    intro: 'From a classic wash and set to a smoother blowout, choose the finish that fits the way you want to wear your hair.',
    decide: 'Tell us if you prefer a smooth, voluminous or defined finish. Save a reference for the look you like.',
    prepare: 'Let us know how your hair is currently styled, and ask what to do before you come in.',
    bring: 'Mention your usual routine and any product preferences you’d like the stylist to consider.'
  },
  'cuts-colour-and-relaxers': {
    intro:
      'Make room to talk through the change you want. A photo and a short account of past treatments give the stylist important context.',
    decide: 'Show the length, shape or colour you want, and point out the parts you’d like to keep.',
    prepare: 'Tell us about recent colour, relaxers or other chemical treatments when you enquire.',
    bring: 'Share current photos and a reference. The stylist can discuss which option is suitable during a consultation.'
  },
  children: {
    intro: 'Choose a finish that fits school, play and special plans. Tell us what makes an appointment more comfortable for your child.',
    decide: 'Pick a style and mention any school rules about beads, length or accessories.',
    prepare: 'Let us know the child’s current style and whether they’ll need help with detangling.',
    bring: 'Share a reference and mention any time or comfort preferences when you enquire.'
  },
  'bridal-and-occasion': {
    intro: 'Start with the occasion and how you want to feel. Build the hair look around your outfit, accessories and schedule.',
    decide: 'Choose a reference for the shape you want and show how you plan to wear your hair with any accessories.',
    prepare: 'Tell us the occasion date, when you need to be ready and whether you’d like to request a trial.',
    bring: 'Share outfit and accessory references, along with photos of the hairstyle from more than one angle if you have them.'
  }
};

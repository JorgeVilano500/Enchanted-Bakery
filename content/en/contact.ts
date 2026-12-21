export const contact = {
  heading: 'Contact us',
  intro:
    "Custom cakes, cookies, cupcakes or stuffed conchas: send us the details and we'll reach out.",
  // Stands in for the inquiry form until it can save requests (FR-C2 to FR-C8).
  request: {
    heading: 'What to tell us',
    items: [
      'The date you need it',
      'Custom cake, cookies, cupcakes, stuffed conchas or a little of everything',
      'Occasion, servings, flavors, colors and theme',
    ],
    button: 'Email your request',
    emailSubject: 'Custom order request',
    emailBody: 'Date needed:\n\nWhat I would like:\n\nOccasion:\n\nServings:\n\nFlavors, colors and theme:\n',
  },
} as const;

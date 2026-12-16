const v = (n) => `rgb(var(--c-${n}) / <alpha-value>)`;

export default {
  content: ['./src/**/*.{html,svelte,ts}'],
  theme: {
    extend: {
      // Všetky farby idú cez CSS premenné (pozri app.css) – light = vanilka, dark = horká čokoláda.
      colors: {
        cream: v('cream'),       // pozadie stránky
        choc: v('choc'),         // text
        card: v('card'),         // karty, polia
        tint: v('tint'),         // jemne zafarbené sekcie
        line: v('line'),         // orámovanie
        onaccent: v('onaccent'), // text na ovocných akcentoch (vždy tmavý)
        berry: v('berry'),
        pistachio: v('pistachio'),
        lemon: v('lemon')
      },
      boxShadow: {
        hard: '3px 3px 0 rgb(var(--c-shadow))',
        'hard-lg': '5px 5px 0 rgb(var(--c-shadow))'
      },
      fontFamily: { display: ['"Fraunces Variable"', 'Georgia', 'serif'], sans: ['"Plus Jakarta Sans Variable"', 'system-ui', 'sans-serif'] }
    }
  }
};

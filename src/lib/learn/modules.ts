/**
 * Code Lab — kid-friendly curriculum (grades 6-12)
 *
 * Each module has multiple lessons. Each lesson has:
 *   - A short kid-friendly explanation (analogies, no jargon)
 *   - "Spot it in your code" — find a real example from the student's generated HTML
 *   - "Try it" — small editable snippet with live preview
 *   - "Quick Check" — multiple choice question
 *
 * Inspired by freeCodeCamp + Codecademy, but tied to the student's own website.
 */

export type LessonStep =
  | { type: "explain"; title: string; body: string; image?: string; analogy?: string }
  | { type: "spot"; title: string; body: string; lookFor: string; hint?: string }
  | { type: "try"; title: string; body: string; startingCode: string; goal: string }
  | { type: "quiz"; question: string; options: string[]; correctIndex: number; explanation: string };

export interface Lesson {
  id: string;
  title: string;
  emoji: string;
  estimatedMinutes: number;
  xp: number;
  steps: LessonStep[];
}

export interface Module {
  id: string;
  title: string;
  emoji: string;
  color: string; // hex
  description: string;
  lessons: Lesson[];
}

export const MODULES: Module[] = [
  // ============================================
  // MODULE 1: HTML — The Skeleton
  // ============================================
  {
    id: "html",
    title: "HTML: Building Blocks",
    emoji: "🧱",
    color: "#F97316",
    description: "Learn how websites are built like LEGO — piece by piece.",
    lessons: [
      {
        id: "html-intro",
        title: "What is HTML?",
        emoji: "👋",
        estimatedMinutes: 3,
        xp: 20,
        steps: [
          {
            type: "explain",
            title: "HTML is the skeleton of every website",
            analogy: "Think of HTML like the bones in your body 🦴 — they hold everything together but you can't see them. Without bones, you'd be a puddle on the floor!",
            body: "HTML stands for **HyperText Markup Language**. It tells the web browser what's on the page: 'this is a heading', 'this is a paragraph', 'this is an image'. Every single website you've ever visited — YouTube, TikTok, Instagram — uses HTML.",
          },
          {
            type: "explain",
            title: "HTML uses 'tags' to label things",
            analogy: "Tags are like labels on boxes when you move 📦. You write `<box>STUFF</box>` so the browser knows what's inside.",
            body: "A tag looks like this: `<h1>My Title</h1>`. The `<h1>` opens the tag, and `</h1>` closes it. Whatever is between them is the content. The browser reads this and shows a big title on the page.",
          },
          {
            type: "spot",
            title: "Spot the headings in YOUR site",
            body: "Your website has headings too! Look for tags like `<h1>`, `<h2>`, or `<h3>` in your code. These are the big titles you see on your page.",
            lookFor: "<h1",
            hint: "Headings range from h1 (biggest) to h6 (smallest). Your hero section probably has an h1!",
          },
          {
            type: "try",
            title: "Try changing a heading",
            body: "Change the text inside the `<h1>` tag and click 'Run' to see what happens!",
            startingCode: "<h1>Hello World!</h1>\n<p>This is a paragraph.</p>",
            goal: "Make the heading say something cool, like 'I am awesome!'",
          },
          {
            type: "quiz",
            question: "What does HTML stand for?",
            options: [
              "How To Make Lasagna",
              "HyperText Markup Language",
              "Hot Tomato Magical Language",
              "Hyperlink Markup Logic",
            ],
            correctIndex: 1,
            explanation: "HyperText Markup Language! 'Markup' just means we're marking up text with tags to give it meaning.",
          },
        ],
      },
      {
        id: "html-structure",
        title: "Page Structure",
        emoji: "🏠",
        estimatedMinutes: 4,
        xp: 25,
        steps: [
          {
            type: "explain",
            title: "Every webpage has the same skeleton",
            analogy: "It's like every house has a roof, walls, and a floor 🏠 — every webpage has the same basic parts.",
            body: "Every HTML page starts with `<!DOCTYPE html>` (telling the browser 'hey, this is HTML 5!'), then has `<html>`, `<head>` (info about the page), and `<body>` (everything you see).",
          },
          {
            type: "spot",
            title: "Find the <head> in your site",
            body: "Open your code and look for the `<head>` section. It contains things like the page title, fonts, and other stuff users don't see directly — but it makes your site work!",
            lookFor: "<head>",
            hint: "It's usually right after `<!DOCTYPE html>` and `<html>`.",
          },
          {
            type: "explain",
            title: "Common building blocks",
            body: "Inside `<body>` you'll see things like:\n- `<header>` — the top part\n- `<nav>` — the menu/navigation\n- `<section>` — a chunk of content\n- `<footer>` — the bottom part\n- `<div>` — a generic container (like an empty cardboard box)",
          },
          {
            type: "spot",
            title: "Find a <section> in your site",
            body: "Your site has multiple `<section>` tags — one for each chunk like the hero, features, gallery, etc.",
            lookFor: "<section",
            hint: "Sections often have an `id` attribute like `<section id=\"hero\">`.",
          },
          {
            type: "quiz",
            question: "Which tag holds everything you SEE on the page?",
            options: ["<head>", "<title>", "<body>", "<style>"],
            correctIndex: 2,
            explanation: "The `<body>` tag holds all the visible content. `<head>` holds metadata like the page title.",
          },
        ],
      },
    ],
  },

  // ============================================
  // MODULE 2: CSS — Making it Pretty
  // ============================================
  {
    id: "css",
    title: "CSS: Making it Pretty",
    emoji: "🎨",
    color: "#A855F7",
    description: "Colors, fonts, layouts — turn boring HTML into a stunning design.",
    lessons: [
      {
        id: "css-intro",
        title: "What is CSS?",
        emoji: "💅",
        estimatedMinutes: 4,
        xp: 25,
        steps: [
          {
            type: "explain",
            title: "CSS is the makeup for your website",
            analogy: "If HTML is the skeleton, CSS is the clothes, makeup, and hair 💅. It controls colors, fonts, sizes, and where things go on the page.",
            body: "CSS stands for **Cascading Style Sheets**. Without CSS, every website would look like a 1995 word document. With CSS, you can make anything look amazing!",
          },
          {
            type: "explain",
            title: "How CSS works",
            analogy: "Imagine you're a stylist 👗. You point at someone and say 'make this person wear blue'. CSS does the same: it points at HTML elements and says 'make this red, make this bigger, etc.'",
            body: "CSS rules look like this:\n```\nh1 {\n  color: blue;\n  font-size: 50px;\n}\n```\nThis means: 'For every `<h1>` tag, make the color blue and the size 50 pixels'.",
          },
          {
            type: "spot",
            title: "Find the colors in YOUR site",
            body: "Search your code for the word `color:` — every time it appears, that's CSS picking a color for something on your page!",
            lookFor: "color:",
            hint: "Colors can be names ('red'), hex codes ('#FF0000'), or rgb values ('rgb(255,0,0)').",
          },
          {
            type: "try",
            title: "Try changing a color",
            body: "Change the color of the heading to your favorite color! Try 'red', 'blue', 'hotpink', or '#FF6B6B'.",
            startingCode: "<style>\n  h1 { color: blue; font-family: sans-serif; }\n</style>\n<h1>Look at me!</h1>",
            goal: "Make the heading any color you want.",
          },
          {
            type: "quiz",
            question: "Which CSS property changes the text size?",
            options: ["text-big", "font-size", "size", "height"],
            correctIndex: 1,
            explanation: "`font-size` controls how big the text is, like `font-size: 24px` for 24-pixel-tall text.",
          },
        ],
      },
      {
        id: "css-layout",
        title: "Layouts with Flexbox",
        emoji: "📦",
        estimatedMinutes: 5,
        xp: 30,
        steps: [
          {
            type: "explain",
            title: "Flexbox arranges things in rows or columns",
            analogy: "Imagine you're lining up your friends for a photo 📸. Flexbox is like saying 'everybody stand in a row, evenly spaced'.",
            body: "Before Flexbox, layouts were SUPER hard. Now you just write `display: flex` on a container, and all the items inside line up automatically.",
          },
          {
            type: "spot",
            title: "Find Flexbox in your site",
            body: "Look for `display: flex` in your code. Your navigation menu and feature cards probably use Flexbox to arrange items in a row!",
            lookFor: "display: flex",
            hint: "Flexbox is used almost everywhere in modern websites — navbars, card grids, button rows.",
          },
          {
            type: "try",
            title: "Try Flexbox yourself",
            body: "Change `flex-direction` from `row` to `column` and watch the boxes rearrange!",
            startingCode: "<style>\n  .box { width: 80px; height: 80px; background: #A855F7; margin: 5px; }\n  .container { display: flex; flex-direction: row; }\n</style>\n<div class=\"container\">\n  <div class=\"box\"></div>\n  <div class=\"box\"></div>\n  <div class=\"box\"></div>\n</div>",
            goal: "Try changing flex-direction to 'column' to stack them vertically.",
          },
          {
            type: "quiz",
            question: "What CSS property turns an element into a flex container?",
            options: ["flex: on", "display: flex", "container: flex", "layout: flex"],
            correctIndex: 1,
            explanation: "`display: flex` turns any element into a flexbox parent — its children become flex items.",
          },
        ],
      },
      {
        id: "css-animations",
        title: "Animations & Effects",
        emoji: "✨",
        estimatedMinutes: 4,
        xp: 25,
        steps: [
          {
            type: "explain",
            title: "Animations make sites feel alive",
            analogy: "Think of animations like those slow-mo videos in movies 🎬 — they make things feel fancy and smooth.",
            body: "CSS lets you animate almost anything: colors, sizes, positions. The most common is `transition` — it makes changes happen SMOOTHLY instead of instantly.",
          },
          {
            type: "spot",
            title: "Find transitions in your site",
            body: "Search for `transition` in your code. Every time you hover over a button and it changes color smoothly — that's a transition!",
            lookFor: "transition",
            hint: "Modern sites use transitions to make hovers, clicks, and reveals feel polished.",
          },
          {
            type: "try",
            title: "Make a button glow on hover",
            body: "Hover over the button to see the smooth color change!",
            startingCode: "<style>\n  button {\n    padding: 12px 24px;\n    background: #A855F7;\n    color: white;\n    border: none;\n    border-radius: 8px;\n    transition: all 0.3s ease;\n    cursor: pointer;\n  }\n  button:hover {\n    background: #7C3AED;\n    transform: scale(1.1);\n  }\n</style>\n<button>Hover me!</button>",
            goal: "Try changing the scale value to 1.5 to make it grow more.",
          },
          {
            type: "quiz",
            question: "What does `transition: all 0.3s` do?",
            options: [
              "Skips 0.3 seconds of the page loading",
              "Smoothly animates property changes over 0.3 seconds",
              "Deletes all elements after 0.3 seconds",
              "Makes the page transparent",
            ],
            correctIndex: 1,
            explanation: "It tells the browser: 'when ANY property changes, smoothly animate it over 0.3 seconds'.",
          },
        ],
      },
    ],
  },

  // ============================================
  // MODULE 3: JavaScript — Making it Interactive
  // ============================================
  {
    id: "javascript",
    title: "JavaScript: Bringing it to Life",
    emoji: "⚡",
    color: "#FACC15",
    description: "Make buttons work, forms submit, and pages do cool things when clicked.",
    lessons: [
      {
        id: "js-intro",
        title: "What is JavaScript?",
        emoji: "🎮",
        estimatedMinutes: 4,
        xp: 25,
        steps: [
          {
            type: "explain",
            title: "JavaScript is what makes websites do stuff",
            analogy: "If HTML is the body and CSS is the clothes, JavaScript is the BRAIN 🧠. It makes things click, scroll, animate, and respond.",
            body: "Without JavaScript, websites would just sit there looking pretty. With JavaScript, you can build games, chat apps, calculators — basically anything! Every game on Coolmath, every TikTok scroll, every Discord chat — JavaScript.",
          },
          {
            type: "spot",
            title: "Find JavaScript in YOUR site",
            body: "Look for `<script>` tags in your code. Everything inside those tags is JavaScript that makes your page interactive!",
            lookFor: "<script>",
            hint: "JavaScript is usually at the bottom of the HTML page so the page loads first.",
          },
          {
            type: "try",
            title: "Click the button!",
            body: "When you click the button, JavaScript pops up an alert. Try changing the text inside `alert()`!",
            startingCode: "<button onclick=\"alert('Hello!')\">Click me</button>",
            goal: "Change the alert message to your name.",
          },
          {
            type: "quiz",
            question: "What's the main job of JavaScript on a webpage?",
            options: [
              "Choose colors and fonts",
              "Hold the page structure",
              "Make things interactive",
              "Send emails",
            ],
            correctIndex: 2,
            explanation: "JavaScript is what makes pages INTERACTIVE — buttons that work, forms that submit, animations that play.",
          },
        ],
      },
      {
        id: "js-events",
        title: "Events: When Things Happen",
        emoji: "👆",
        estimatedMinutes: 4,
        xp: 25,
        steps: [
          {
            type: "explain",
            title: "Events are when 'something happens'",
            analogy: "An event is like a doorbell 🔔. When someone presses it, something happens. In JavaScript, events are: clicks, scrolls, key presses, etc.",
            body: "Common events:\n- `click` — user clicks something\n- `mouseover` — mouse moves over an element\n- `keydown` — user presses a key\n- `submit` — user submits a form\n- `scroll` — user scrolls the page",
          },
          {
            type: "spot",
            title: "Find click handlers in your site",
            body: "Search for `onclick` or `addEventListener('click'` in your code. These are the things that happen when someone clicks!",
            lookFor: "click",
            hint: "Modern code uses `addEventListener` more than `onclick`.",
          },
          {
            type: "try",
            title: "Track button clicks",
            body: "Click the button and watch the counter go up! This is JavaScript responding to YOUR clicks in real time.",
            startingCode: "<button id=\"btn\">Click me!</button>\n<p>Clicks: <span id=\"count\">0</span></p>\n<script>\n  let count = 0;\n  document.getElementById('btn').addEventListener('click', () => {\n    count++;\n    document.getElementById('count').textContent = count;\n  });\n</script>",
            goal: "Click the button 5 times and watch the number change.",
          },
          {
            type: "quiz",
            question: "What event fires when a user clicks something?",
            options: ["press", "tap", "click", "punch"],
            correctIndex: 2,
            explanation: "The `click` event fires every time a user clicks an element. Easy to remember!",
          },
        ],
      },
    ],
  },

  // ============================================
  // MODULE 4: Responsive Design
  // ============================================
  {
    id: "responsive",
    title: "Responsive: Works on Phones",
    emoji: "📱",
    color: "#14B8A6",
    description: "Make your site look great on phones, tablets, and laptops.",
    lessons: [
      {
        id: "responsive-intro",
        title: "What is Responsive Design?",
        emoji: "📐",
        estimatedMinutes: 3,
        xp: 20,
        steps: [
          {
            type: "explain",
            title: "Sites need to work on EVERY screen",
            analogy: "Think of water 💧 — it takes the shape of whatever container you pour it into. Responsive websites do the same thing with screens!",
            body: "60% of people visit websites on their phones 📱. If your site only works on a laptop, you're losing more than half your visitors. Responsive design means your site automatically adapts to any screen size.",
          },
          {
            type: "spot",
            title: "Find the viewport tag",
            body: "Look in your `<head>` for `<meta name=\"viewport\"...>`. This tells phones 'use the actual phone width' instead of zooming out.",
            lookFor: "viewport",
            hint: "Without this tag, phones display websites zoomed out so you have to pinch to read.",
          },
          {
            type: "explain",
            title: "Media queries — different rules for different screens",
            analogy: "It's like having different outfits for different weather 🌞🌧️ — your CSS uses one outfit for big screens, another for small screens.",
            body: "A media query looks like:\n```\n@media (max-width: 768px) {\n  /* CSS only applies on screens UNDER 768px wide */\n  h1 { font-size: 24px; }\n}\n```",
          },
          {
            type: "spot",
            title: "Find @media queries in your code",
            body: "Search for `@media` — every match is a different style rule for a different screen size!",
            lookFor: "@media",
            hint: "Modern sites usually have multiple @media queries for tablets, phones, and small phones.",
          },
          {
            type: "quiz",
            question: "Why do we need responsive design?",
            options: [
              "Because phones are blue",
              "So sites work on different screen sizes",
              "To make sites load faster",
              "To save money",
            ],
            correctIndex: 1,
            explanation: "Responsive design makes sites adapt to any screen — phones, tablets, laptops, even TVs!",
          },
        ],
      },
    ],
  },

  // ============================================
  // MODULE 5: Deployment
  // ============================================
  {
    id: "deployment",
    title: "Going Live: Deployment",
    emoji: "🚀",
    color: "#22C55E",
    description: "Put your site on the internet so anyone in the world can visit it.",
    lessons: [
      {
        id: "deploy-intro",
        title: "What does 'deploy' mean?",
        emoji: "🌍",
        estimatedMinutes: 3,
        xp: 20,
        steps: [
          {
            type: "explain",
            title: "Your computer vs the internet",
            analogy: "Right now, your website is like a poster on YOUR bedroom wall 🛏️ — only you can see it. To 'deploy' is to put that poster on a billboard so the WHOLE WORLD can see.",
            body: "When you deploy, you upload your HTML/CSS/JS files to a special computer (called a 'server') that's always on and connected to the internet. Then anyone with the URL can visit your site.",
          },
          {
            type: "explain",
            title: "How EdAIBuilder deploys for you",
            body: "When you click 'Launch My Site', this happens:\n1. Your code is sent to **GitHub** (like a free file storage for code)\n2. **GitHub Pages** turns your code into a real website\n3. You get a URL like `yourname.github.io/your-site` to share with friends!",
          },
          {
            type: "explain",
            title: "What is a URL?",
            analogy: "A URL is like an address for a house 🏠. `https://google.com` is the address; type it in and the browser drives there.",
            body: "URL stands for **Uniform Resource Locator**. It has parts: `https://` (the protocol), `google.com` (the domain), and sometimes `/path/to/page` (the specific page).",
          },
          {
            type: "quiz",
            question: "What does 'deploy' a website mean?",
            options: [
              "Delete it forever",
              "Upload it so the internet can see it",
              "Make it work offline",
              "Print it on paper",
            ],
            correctIndex: 1,
            explanation: "Deploying = uploading your site to a server so anyone in the world can visit it via a URL!",
          },
        ],
      },
    ],
  },
];

export function getModuleById(id: string): Module | undefined {
  return MODULES.find((m) => m.id === id);
}

export function getLessonById(moduleId: string, lessonId: string): Lesson | undefined {
  return getModuleById(moduleId)?.lessons.find((l) => l.id === lessonId);
}

export function getTotalXp(): number {
  return MODULES.flatMap((m) => m.lessons).reduce((sum, l) => sum + l.xp, 0);
}

export function getAllLessons(): { module: Module; lesson: Lesson }[] {
  const all: { module: Module; lesson: Lesson }[] = [];
  for (const module of MODULES) {
    for (const lesson of module.lessons) {
      all.push({ module, lesson });
    }
  }
  return all;
}

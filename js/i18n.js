/* ============================================================
   AMINE KAROUACH — i18n engine (EN · FR · AR)
   - data-i18n="key"        → textContent
   - data-i18n-html="key"   → innerHTML (values with <em>/<br>)
   - data-i18n-marquee="key" + data-msep + data-mrep → repeated marquee
   No page reload. Persists choice in localStorage. RTL for Arabic.
   Loaded BEFORE app.js so the DOM is translated before GSAP measures it.
   ============================================================ */

(function () {
  "use strict";

  var STORAGE_KEY = "ak_lang";
  var DEFAULT_LANG = "en";
  var SUPPORTED = ["en", "fr", "ar"];
  var RTL_LANGS = ["ar"];

  var translations = {
    en: {
      "a11y.skip": "Skip to content",
      "nav.home": "Home",
      "nav.about": "About",
      "nav.services": "Services",
      "nav.projects": "Projects",
      "nav.contact": "Contact",
      "brand.sub": "Decoration & Renovation",
      "cta.freeConsultation": "Free Consultation",
      "cta.getFreeConsultation": "Get Free Consultation",
      "cta.exploreWork": "Explore Our Work",
      "cta.callNow": "Call Now",
      "hero.eyebrow": "Est. Craftsmanship",
      "hero.line1": "Transforming",
      "hero.line2": "Houses Into",
      "hero.line3": "<em>Beautiful</em> Homes",
      "hero.sub": "Professional decoration, painting, renovation,<br>and complete home transformation.",
      "tagline": "Decoration • Painting • Renovation",
      "locations": "Larache  •  Serving All of Morocco",
      "hero.scroll": "Scroll to Discover",
      "beatA.label": "The Craft",
      "beatA.heading": "Every surface, considered.",
      "beatA.body": "Façades, walls, ceilings, woodwork, light — we treat each one as part of a single composition, not a checklist.",
      "beatB.label": "The Transformation",
      "beatB.heading": "Watch a house become a home.",
      "beatB.body": "What you're scrolling through is a real project — from bare rooms to finished light.",
      "beatC.label": "The Reveal",
      "beatC.heading": "This is the after.",
      "beatC.body": "And it started exactly where your home is now.",
      "beatC.link": "See the proof ↓",
      "marqueeA": "Renovation • Painting • Decoration",
      "marqueeB": "Beautiful Homes",
      "ba.label": "002 / Before & After",
      "ba.heading": "The same four walls, <em>reimagined</em>.",
      "ba.body": "Drag the handle. The left side is the day we arrived; the right side is the day we handed back the keys. Nothing here is retouched — these are two frames from the film above.",
      "ba.before": "Before",
      "ba.after": "After",
      "ba.caption": "Actual project footage — living room, complete renovation.",
      "services.label": "003 / What We Do",
      "services.heading": "Six crafts. One standard.",
      "services.body": "Whatever your home needs — inside or out — it is handled by one team, one point of contact, and one definition of finished.",
      "svc1.title": "Decoration",
      "svc1.desc": "Furnishing, styling, and finishing touches that make a room feel inevitable — as if it could never have been any other way.",
      "svc2.title": "Painting",
      "svc2.desc": "Flawless interior and exterior paintwork — from salon walls to façades — in carefully matched tones, applied by hands that respect clean lines.",
      "svc3.title": "Ceiling Design",
      "svc3.desc": "Sculpted gypsum, coffers, and cove lighting that draw the eye upward and change how a room holds light.",
      "svc4.title": "Wall Finishes",
      "svc4.desc": "Textured plasters, decorative panels, and specialty coatings — depth and character you can feel.",
      "svc5.title": "Renovation",
      "svc5.desc": "Full transformations, exterior and interior, from structure to styling — managed end to end with a single timeline and a single promise.",
      "svc6.title": "Home Maintenance",
      "svc6.desc": "Ongoing care to keep every finish as perfect as the day of the reveal.",
      "projects.label": "004 / Selected Work",
      "projects.heading": "Spaces we're proud to <em>sign</em>.",
      "proj1.meta": "Living Room · Complete Renovation",
      "proj2.meta": "Exterior · Façade & Outdoor Living",
      "proj3.meta": "Kitchen · Cabinetry & Finishes",
      "proj4.meta": "Bathroom · Tiling & Wall Finishes",
      "why.label": "005 / Why Amine",
      "why.heading": "Chosen for the <em>finish</em>. Kept for the trust.",
      "stat1.suffix": "+ years",
      "stat1.title": "Experienced Team",
      "stat1.line": "Craftsmen who have seen every wall, ceiling, and surprise a home can offer.",
      "stat2.suffix": "+ rooms",
      "stat2.title": "Premium Finishes",
      "stat2.line": "Transformed with materials we'd put in our own homes — never almost-right.",
      "stat3.suffix": "trades",
      "stat3.title": "Complete Solutions",
      "stat3.line": "Decoration to maintenance under one roof. One call, one team, one standard.",
      "stat4.suffix": "% on time",
      "stat4.title": "Fast Delivery",
      "stat4.line": "We agree on a date at the start — and we keep it.",
      "process.label": "006 / The Method",
      "process.srHeading": "Our process",
      "step1.title": "Consultation",
      "step1.body": "We visit, we listen, we measure. You talk about how you want to live; we take notes on everything — free, and without obligation.",
      "step2.title": "Planning",
      "step2.body": "Palettes, materials, finishes, and a fixed timeline — agreed on paper before a single brush is lifted.",
      "step3.title": "Execution",
      "step3.body": "Our team works clean, precise, and on schedule. Dust sheets down every morning, site swept every evening.",
      "step4.title": "Final Reveal",
      "step4.body": "We walk you through your home room by room — and we don't call it finished until you do.",
      "testimonials.label": "007 / Kind Words",
      "testimonials.srHeading": "What our clients say",
      "quote1.text": "They didn't just paint our apartment — they understood it. Every tone they suggested made the rooms feel larger and softer at once.",
      "quote1.meta": "Apartment Repaint & Decoration",
      "quote2.text": "The renovation finished on the exact day they promised. I didn't think that happened in real life.",
      "quote2.meta": "Complete Home Renovation",
      "quote3.text": "The ceiling work is the first thing every guest mentions. It changed the entire character of our salon.",
      "quote3.meta": "Ceiling Design · Villa",
      "contact.label": "008 / Begin",
      "contact.heading": "Let's begin with a <em>conversation</em>.",
      "contact.body": "Tell us about your home — a room, a façade, a ceiling, or everything at once. The first consultation is free, at your place, with no obligation.",
      "reassure": "Replies within the day · 7 days a week",
      "footer.blurb": "Transforming houses into beautiful homes — interior and exterior. A single team for decoration, painting, ceilings, wall finishes, renovation and complete home transformation.",
      "footer.exploreHeading": "Explore",
      "footer.servicesHeading": "Services",
      "footer.contactHeading": "Get in Touch",
      "footer.copyright": "© 2026 Amine Karouach. All rights reserved.",
      "footer.credit": "Interior & Exterior Transformation Studio",
      "footer.backToTop": "Back to top",
      "cta.seeAllSpaces": "See All Spaces",
      "spaces.back": "Back to Home",
      "spaces.kicker": "Selected Work",
      "spaces.heading": "Spaces We're Proud To Sign",
      "spaces.subtitle": "Selected transformations crafted with precision, warmth, and restraint.",
      "spaces.view": "View Project",
      "spaces.hint": "Drag, swipe, or use the arrows",
      "card1.cat": "Living Room",
      "card1.desc": "A bright reception room reworked around natural light — warm wood, soft plaster, and a sculpted ceiling.",
      "card2.cat": "Exterior · Façade",
      "card2.desc": "A dusk-lit façade and outdoor lounge, finished in tones drawn from the garden and the evening sky.",
      "card3.cat": "Kitchen",
      "card3.desc": "Custom cabinetry, carefully matched paintwork, and clean lines for a kitchen that feels calm and considered.",
      "card4.cat": "Bathroom · Ceiling",
      "card4.desc": "Sculpted gypsum, cove lighting, and tiled walls that turn a daily ritual into something quiet and refined.",
      "card5.cat": "Full Renovation",
      "card5.desc": "A whole-home transformation — from structure to styling — carried out under one timeline and one standard.",
      "card6.cat": "Penthouse",
      "card6.desc": "Layered wall finishes and warm, low light shaping an elevated, panoramic living space.",
      "card7.cat": "Living Room",
      "card7.desc": "An open living room framed by a sculpted sofa and warm wood — light moving softly across every surface.",
      "card8.cat": "Master Suite",
      "card8.desc": "A calm master bedroom in muted tones, with layered textiles and lighting tuned for rest.",
      "card9.cat": "Kitchen",
      "card9.desc": "A bright, functional kitchen with handleless cabinetry and stone surfaces that wear daily life well.",
      "card10.cat": "Bathroom",
      "card10.desc": "A walk-in bath wrapped in tile and soft light — a private spa carved from an everyday room.",
      "card11.cat": "Exterior · Façade",
      "card11.desc": "A façade and garden lounge at dusk, lit to glow against the evening — outdoor living at its warmest."
    },

    fr: {
      "a11y.skip": "Aller au contenu",
      "nav.home": "Accueil",
      "nav.about": "À propos",
      "nav.services": "Services",
      "nav.projects": "Réalisations",
      "nav.contact": "Contact",
      "brand.sub": "Décoration & Rénovation",
      "cta.freeConsultation": "Consultation offerte",
      "cta.getFreeConsultation": "Demander une consultation offerte",
      "cta.exploreWork": "Découvrir nos réalisations",
      "cta.callNow": "Appeler maintenant",
      "hero.eyebrow": "Savoir-faire d'exception",
      "hero.line1": "Transformer",
      "hero.line2": "les maisons en",
      "hero.line3": "<em>magnifiques</em> foyers",
      "hero.sub": "Décoration, peinture et rénovation professionnelles,<br>pour une transformation complète de votre intérieur.",
      "tagline": "Décoration • Peinture • Rénovation",
      "locations": "Larache  •  Au service de tout le Maroc",
      "hero.scroll": "Faire défiler pour découvrir",
      "beatA.label": "Le savoir-faire",
      "beatA.heading": "Chaque surface, pensée.",
      "beatA.body": "Façades, murs, plafonds, boiseries, lumière — nous les traitons comme les éléments d'une même composition, jamais comme une simple liste.",
      "beatB.label": "La transformation",
      "beatB.heading": "Voyez une maison devenir un foyer.",
      "beatB.body": "Ce que vous parcourez est un projet réel — des pièces nues jusqu'à la lumière retrouvée.",
      "beatC.label": "La révélation",
      "beatC.heading": "Voici l'après.",
      "beatC.body": "Et tout a commencé là où se trouve votre intérieur aujourd'hui.",
      "beatC.link": "Voir la preuve ↓",
      "marqueeA": "Rénovation • Peinture • Décoration",
      "marqueeB": "De magnifiques foyers",
      "ba.label": "002 / Avant & Après",
      "ba.heading": "Les mêmes quatre murs, <em>réinventés</em>.",
      "ba.body": "Faites glisser le curseur. À gauche, le jour de notre arrivée ; à droite, le jour où nous avons rendu les clés. Rien n'est retouché — ce sont deux images extraites du film ci-dessus.",
      "ba.before": "Avant",
      "ba.after": "Après",
      "ba.caption": "Images réelles du projet — salon, rénovation complète.",
      "services.label": "003 / Notre métier",
      "services.heading": "Six savoir-faire. Une seule exigence.",
      "services.body": "Quels que soient les besoins de votre intérieur — dedans comme dehors — une seule équipe s'en charge, un seul interlocuteur, une seule idée de la perfection.",
      "svc1.title": "Décoration",
      "svc1.desc": "Mobilier, mise en scène et touches finales qui rendent une pièce évidente — comme si elle n'avait jamais pu être autrement.",
      "svc2.title": "Peinture",
      "svc2.desc": "Une peinture intérieure et extérieure irréprochable — des murs du salon aux façades — dans des teintes accordées avec soin, posées par des mains qui respectent la justesse du trait.",
      "svc3.title": "Plafonds",
      "svc3.desc": "Plâtre sculpté, caissons et corniches lumineuses qui élèvent le regard et transforment la façon dont la pièce accueille la lumière.",
      "svc4.title": "Revêtements muraux",
      "svc4.desc": "Enduits texturés, panneaux décoratifs et revêtements spéciaux — une profondeur et un caractère que l'on ressent.",
      "svc5.title": "Rénovation",
      "svc5.desc": "Des transformations complètes, intérieures et extérieures, de la structure à la mise en scène — pilotées de bout en bout, avec un seul calendrier et une seule promesse.",
      "svc6.title": "Entretien",
      "svc6.desc": "Un soin continu pour préserver chaque finition aussi parfaite qu'au jour de la révélation.",
      "projects.label": "004 / Sélection de projets",
      "projects.heading": "Des espaces que nous sommes fiers de <em>signer</em>.",
      "proj1.meta": "Salon · Rénovation complète",
      "proj2.meta": "Extérieur · Façade & espace de vie",
      "proj3.meta": "Cuisine · Agencement & finitions",
      "proj4.meta": "Salle de bain · Carrelage & revêtements muraux",
      "why.label": "005 / Pourquoi Amine",
      "why.heading": "Choisis pour la <em>finition</em>. Gardés pour la confiance.",
      "stat1.suffix": "+ ans",
      "stat1.title": "Une équipe expérimentée",
      "stat1.line": "Des artisans qui ont vu chaque mur, chaque plafond et chaque imprévu qu'une maison peut réserver.",
      "stat2.suffix": "+ pièces",
      "stat2.title": "Des finitions haut de gamme",
      "stat2.line": "Transformées avec des matériaux dignes de nos propres intérieurs — jamais à peu près.",
      "stat3.suffix": "métiers",
      "stat3.title": "Des solutions complètes",
      "stat3.line": "De la décoration à l'entretien, sous un même toit. Un appel, une équipe, une exigence.",
      "stat4.suffix": "% à temps",
      "stat4.title": "Des délais tenus",
      "stat4.line": "Nous convenons d'une date dès le départ — et nous la respectons.",
      "process.label": "006 / La méthode",
      "process.srHeading": "Notre démarche",
      "step1.title": "Consultation",
      "step1.body": "Nous venons, nous écoutons, nous mesurons. Vous nous parlez de la façon dont vous voulez vivre ; nous notons tout — gratuitement et sans engagement.",
      "step2.title": "Conception",
      "step2.body": "Palettes, matériaux, finitions et un calendrier ferme — actés sur le papier avant même le premier coup de pinceau.",
      "step3.title": "Exécution",
      "step3.body": "Notre équipe travaille avec propreté, précision et ponctualité. Bâches déployées chaque matin, chantier balayé chaque soir.",
      "step4.title": "La révélation finale",
      "step4.body": "Nous vous guidons à travers votre intérieur, pièce par pièce — et nous ne le déclarons achevé qu'une fois que vous le faites.",
      "testimonials.label": "007 / Quelques mots",
      "testimonials.srHeading": "Ce que disent nos clients",
      "quote1.text": "Ils n'ont pas seulement peint notre appartement — ils l'ont compris. Chaque teinte proposée rendait les pièces à la fois plus vastes et plus douces.",
      "quote1.meta": "Rénovation & décoration d'appartement",
      "quote2.text": "La rénovation s'est achevée le jour exact promis. Je ne pensais pas que cela arrivait dans la vraie vie.",
      "quote2.meta": "Rénovation complète",
      "quote3.text": "Le travail du plafond est la première chose que chaque invité remarque. Il a transformé tout le caractère de notre salon.",
      "quote3.meta": "Plafonds · Villa",
      "contact.label": "008 / Commencer",
      "contact.heading": "Commençons par une <em>conversation</em>.",
      "contact.body": "Parlez-nous de votre intérieur — une pièce, une façade, un plafond, ou tout à la fois. La première consultation est offerte, chez vous, sans engagement.",
      "reassure": "Réponse dans la journée · 7 jours sur 7",
      "footer.blurb": "Transformer les maisons en de beaux foyers — intérieur et extérieur. Une seule équipe pour la décoration, la peinture, les plafonds, les revêtements muraux, la rénovation et la transformation complète de votre intérieur.",
      "footer.exploreHeading": "Explorer",
      "footer.servicesHeading": "Services",
      "footer.contactHeading": "Nous contacter",
      "footer.copyright": "© 2026 Amine Karouach. Tous droits réservés.",
      "footer.credit": "Studio de transformation intérieure & extérieure",
      "footer.backToTop": "Retour en haut",
      "cta.seeAllSpaces": "Voir tous les espaces",
      "spaces.back": "Retour à l'accueil",
      "spaces.kicker": "Réalisations choisies",
      "spaces.heading": "Des espaces signés avec fierté",
      "spaces.subtitle": "Des transformations choisies, façonnées avec précision, chaleur et retenue.",
      "spaces.view": "Découvrir le projet",
      "spaces.hint": "Glissez, faites défiler ou utilisez les flèches",
      "card1.cat": "Salon",
      "card1.desc": "Une pièce de réception lumineuse repensée autour de la lumière naturelle — bois chaleureux, enduit doux et plafond sculpté.",
      "card2.cat": "Extérieur · Façade",
      "card2.desc": "Une façade au crépuscule et un salon extérieur, aux teintes empruntées au jardin et au ciel du soir.",
      "card3.cat": "Cuisine",
      "card3.desc": "Mobilier sur mesure, peintures accordées avec soin et lignes épurées pour une cuisine sereine et réfléchie.",
      "card4.cat": "Salle de bain · Plafond",
      "card4.desc": "Plâtre sculpté, éclairage en corniche et murs carrelés qui font d'un rituel quotidien un moment de calme et de raffinement.",
      "card5.cat": "Rénovation complète",
      "card5.desc": "La transformation d'une maison entière — de la structure aux finitions — menée selon un seul calendrier et une seule exigence.",
      "card6.cat": "Attique",
      "card6.desc": "Des finitions murales en strates et une lumière chaude et tamisée façonnant un espace de vie d'exception, panoramique.",
      "card7.cat": "Salon",
      "card7.desc": "Un salon ouvert ponctué d'un canapé sculptural et de bois chaleureux — la lumière glissant doucement sur chaque surface.",
      "card8.cat": "Suite parentale",
      "card8.desc": "Une chambre parentale paisible aux tons feutrés, textiles superposés et éclairage pensé pour le repos.",
      "card9.cat": "Cuisine",
      "card9.desc": "Une cuisine lumineuse et fonctionnelle, façades sans poignées et plans en pierre qui traversent le quotidien avec grâce.",
      "card10.cat": "Salle de bains",
      "card10.desc": "Une douche à l'italienne habillée de carrelage et de lumière douce — un spa intime sculpté dans une pièce du quotidien.",
      "card11.cat": "Extérieur · Façade",
      "card11.desc": "Une façade et un salon de jardin au crépuscule, qui rayonnent à la tombée du soir — l'art de vivre dehors dans toute sa chaleur."
    },

    ar: {
      "a11y.skip": "تخطَّ إلى المحتوى",
      "nav.home": "الرئيسية",
      "nav.about": "من نحن",
      "nav.services": "خدماتنا",
      "nav.projects": "أعمالنا",
      "nav.contact": "تواصل معنا",
      "brand.sub": "تزيين وتجديد",
      "cta.freeConsultation": "استشارة مجانية",
      "cta.getFreeConsultation": "احصل على استشارة مجانية",
      "cta.exploreWork": "اكتشف أعمالنا",
      "cta.callNow": "اتصل الآن",
      "hero.eyebrow": "حِرفة أصيلة",
      "hero.line1": "نحوّل",
      "hero.line2": "البيوت إلى",
      "hero.line3": "منازل <em>تأسر</em> القلوب",
      "hero.sub": "تزيين احترافي، وطلاء، وتجديد،<br>وتحوّل كامل لمنزلك.",
      "tagline": "تزيين • طلاء • تجديد",
      "locations": "العرائش  •  في خدمة كل المغرب",
      "hero.scroll": "تابع للاكتشاف",
      "beatA.label": "الحِرفة",
      "beatA.heading": "كل سطح، محسوب بعناية.",
      "beatA.body": "الواجهات، الجدران، الأسقف، الأخشاب، الضوء — نتعامل مع كلٍّ منها كجزء من تكوين واحد متناغم، لا كبنود في قائمة.",
      "beatB.label": "التحوّل",
      "beatB.heading": "شاهد البيت وهو يصير منزلًا.",
      "beatB.body": "ما تتصفّحه الآن مشروع حقيقي — من غرف عارية إلى ضوءٍ مكتمل.",
      "beatC.label": "الكشف",
      "beatC.heading": "هذه هي النتيجة.",
      "beatC.body": "وقد بدأ تمامًا حيث يقف منزلك الآن.",
      "beatC.link": "شاهد الدليل ↓",
      "marqueeA": "تجديد • طلاء • تزيين",
      "marqueeB": "منازل تأسر القلوب",
      "ba.label": "002 / قبل وبعد",
      "ba.heading": "الجدران الأربعة ذاتها، <em>بمنظورٍ جديد</em>.",
      "ba.body": "حرّك المقبض. الجانب الأيمن هو يوم وصولنا؛ والجانب الأيسر هو يوم تسليم المفاتيح. لا شيء هنا مُعدّل — إنهما لقطتان من الفيلم أعلاه.",
      "ba.before": "قبل",
      "ba.after": "بعد",
      "ba.caption": "لقطات من المشروع الفعلي — غرفة المعيشة، تجديد كامل.",
      "services.label": "003 / ما نقدّمه",
      "services.heading": "ست حِرف. معيار واحد.",
      "services.body": "مهما احتاج منزلك — في الداخل أو الخارج — يتولّاه فريق واحد، ونقطة تواصل واحدة، وتعريف واحد للإنجاز.",
      "svc1.title": "التزيين",
      "svc1.desc": "تأثيث وتنسيق ولمسات أخيرة تجعل الغرفة تبدو وكأنها لم تكن لتكون على غير هذه الصورة أبدًا.",
      "svc2.title": "الطلاء",
      "svc2.desc": "طلاء داخلي وخارجي لا تشوبه شائبة — من جدران الصالون إلى الواجهات — بألوان منسّقة بعناية، تنفّذها أيادٍ تحترم الخطوط النظيفة.",
      "svc3.title": "تصميم الأسقف",
      "svc3.desc": "جبس منحوت، وتجاويف، وإضاءة مخفية ترفع النظر إلى الأعلى وتغيّر طريقة احتضان الغرفة للضوء.",
      "svc4.title": "تشطيب الجدران",
      "svc4.desc": "جصّ بملمسٍ غنيّ، وألواح زخرفية، وطلاءات خاصة — عمقٌ وشخصية تكاد تلمسها.",
      "svc5.title": "التجديد",
      "svc5.desc": "تحوّلات شاملة، خارجية وداخلية، من البنية إلى التنسيق — تُدار من البداية إلى النهاية بجدول زمني واحد ووعد واحد.",
      "svc6.title": "صيانة المنزل",
      "svc6.desc": "عناية مستمرة تُبقي كل تشطيب في كماله كما كان يوم الكشف.",
      "projects.label": "004 / أعمال مختارة",
      "projects.heading": "مساحات نفخر <em>بتوقيعها</em>.",
      "proj1.meta": "غرفة المعيشة · تجديد كامل",
      "proj2.meta": "الخارج · الواجهة والمعيشة الخارجية",
      "proj3.meta": "المطبخ · الخزائن والتشطيبات",
      "proj4.meta": "الحمّام · التبليط وتشطيب الجدران",
      "why.label": "005 / لماذا أمين",
      "why.heading": "يُختار لأجل <em>الإتقان</em>. ويُحتَفَظ بهم لأجل الثقة.",
      "stat1.suffix": "+ عامًا",
      "stat1.title": "فريق مخضرم",
      "stat1.line": "حِرفيون رأوا كل جدار وسقف ومفاجأة قد يخبّئها منزل.",
      "stat2.suffix": "+ غرفة",
      "stat2.title": "تشطيبات فاخرة",
      "stat2.line": "نحوّلها بمواد نضعها في منازلنا نحن — لا أنصاف حلول.",
      "stat3.suffix": "حِرف",
      "stat3.title": "حلول متكاملة",
      "stat3.line": "من التزيين إلى الصيانة تحت سقف واحد. اتصال واحد، فريق واحد، معيار واحد.",
      "stat4.suffix": "% في الموعد",
      "stat4.title": "تسليم سريع",
      "stat4.line": "نتفق على موعد منذ البداية — ونلتزم به.",
      "process.label": "006 / المنهجية",
      "process.srHeading": "آلية عملنا",
      "step1.title": "الاستشارة",
      "step1.body": "نزور، ونُصغي، ونقيس. تحدّثنا عن الطريقة التي تودّ أن تعيش بها؛ ونُدوّن كل شيء — مجانًا ودون أي التزام.",
      "step2.title": "التخطيط",
      "step2.body": "لوحات الألوان، والمواد، والتشطيبات، وجدول زمني محدّد — متفق عليه على الورق قبل رفع أول فرشاة.",
      "step3.title": "التنفيذ",
      "step3.body": "يعمل فريقنا بنظافة ودقة وفي الموعد. أغطية واقية تُفرش كل صباح، وموقع يُكنس كل مساء.",
      "step4.title": "الكشف الأخير",
      "step4.body": "نطوف بك في منزلك غرفةً غرفة — ولا نعتبره مكتملًا حتى تقول أنت ذلك.",
      "testimonials.label": "007 / كلمات طيبة",
      "testimonials.srHeading": "ماذا يقول عملاؤنا",
      "quote1.text": "لم يكتفوا بطلاء شقتنا — بل فهموها. كل لون اقترحوه جعل الغرف تبدو أوسع وأكثر دفئًا في آنٍ واحد.",
      "quote1.meta": "إعادة طلاء وتزيين شقة",
      "quote2.text": "اكتمل التجديد في اليوم الذي وعدوا به بالضبط. لم أكن أظن أن هذا يحدث في الواقع.",
      "quote2.meta": "تجديد منزل كامل",
      "quote3.text": "أعمال السقف هي أول ما يذكره كل ضيف. لقد غيّرت طابع صالوننا بأكمله.",
      "quote3.meta": "تصميم الأسقف · فيلّا",
      "contact.label": "008 / لنبدأ",
      "contact.heading": "لنبدأ <em>بحوار</em>.",
      "contact.body": "حدّثنا عن منزلك — غرفة، أو واجهة، أو سقف، أو كل ذلك دفعة واحدة. الاستشارة الأولى مجانية، في مكانك، ودون أي التزام.",
      "reassure": "نردّ في اليوم نفسه · 7 أيام في الأسبوع",
      "footer.blurb": "نحوّل البيوت إلى منازل تأسر القلوب — داخليًا وخارجيًا. فريق واحد للتزيين والطلاء والأسقف وتشطيب الجدران والتجديد والتحوّل الكامل للمنزل.",
      "footer.exploreHeading": "استكشف",
      "footer.servicesHeading": "خدماتنا",
      "footer.contactHeading": "تواصل معنا",
      "footer.copyright": "© 2026 أمين كروش. جميع الحقوق محفوظة.",
      "footer.credit": "استوديو التحوّل الداخلي والخارجي",
      "footer.backToTop": "العودة إلى الأعلى",
      "cta.seeAllSpaces": "عرض جميع المساحات",
      "spaces.back": "العودة إلى الرئيسية",
      "spaces.kicker": "أعمال مختارة",
      "spaces.heading": "مساحات نفخر بتوقيعها",
      "spaces.subtitle": "تحولات منتقاة، صُنعت بدقةٍ ودفءٍ وانضباط.",
      "spaces.view": "استعراض المشروع",
      "spaces.hint": "اسحب أو مرّر أو استخدم الأسهم",
      "card1.cat": "غرفة المعيشة",
      "card1.desc": "غرفة استقبال مشرقة أُعيدت صياغتها حول الضوء الطبيعي — خشب دافئ، وجص ناعم، وسقف منحوت.",
      "card2.cat": "الخارج · الواجهة",
      "card2.desc": "واجهة يضيئها الغسق وردهة خارجية، بدرجاتٍ لونية مستوحاة من الحديقة وسماء المساء.",
      "card3.cat": "المطبخ",
      "card3.desc": "خزائن مصممة خصيصًا، وطلاء متناغم بعناية، وخطوط نقية لمطبخ هادئ ومدروس بتأنٍّ.",
      "card4.cat": "الحمّام · السقف",
      "card4.desc": "جص منحوت، وإضاءة مخفية، وجدران مكسوّة بالبلاط تحوّل طقسًا يوميًا إلى لحظة هادئة وراقية.",
      "card5.cat": "تجديد شامل",
      "card5.desc": "تحوّل كامل للمنزل — من الهيكل إلى التنسيق — ضمن جدولٍ زمني واحد ومعيارٍ واحد.",
      "card6.cat": "بنتهاوس",
      "card6.desc": "تشطيبات جدارية متعددة الطبقات وإضاءة دافئة خافتة تُشكّل مساحة معيشة بانورامية رفيعة المستوى.",
      "card7.cat": "غرفة المعيشة",
      "card7.desc": "غرفة معيشة مفتوحة تؤطّرها أريكة منحوتة وخشبٌ دافئ، والضوء ينساب برفقٍ على كل سطح.",
      "card8.cat": "الجناح الرئيسي",
      "card8.desc": "غرفة نوم رئيسية هادئة بألوانٍ خافتة، بأقمشةٍ متراكبة وإضاءةٍ مهيّأة للراحة.",
      "card9.cat": "المطبخ",
      "card9.desc": "مطبخ مشرقٌ وعمليّ بخزائن بلا مقابض وأسطحٍ حجرية تصمد أمام تفاصيل الحياة اليومية.",
      "card10.cat": "الحمّام",
      "card10.desc": "حمّام واسع يكتسي بالبلاط والضوء الناعم، منتجعٌ خاص نُحت من غرفةٍ اعتيادية.",
      "card11.cat": "الخارج · الواجهة",
      "card11.desc": "واجهةٌ وجلسةُ حديقة عند الغسق، مُضاءةٌ لتتوهّج في المساء، حياةٌ خارجية في أدفأ صورها."
    }
  };

  function isSupported(lang) { return SUPPORTED.indexOf(lang) !== -1; }
  function isRTL(lang) { return RTL_LANGS.indexOf(lang) !== -1; }

  function t(key, lang) {
    var dict = translations[lang] || translations[DEFAULT_LANG];
    if (dict && dict[key] != null) return dict[key];
    if (translations[DEFAULT_LANG][key] != null) return translations[DEFAULT_LANG][key];
    return null;
  }

  function getSaved() {
    var saved = null;
    try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) { /* private mode */ }
    return isSupported(saved) ? saved : DEFAULT_LANG;
  }

  function save(lang) {
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* ignore */ }
  }

  var current = DEFAULT_LANG;

  function applyLanguage(lang) {
    if (!isSupported(lang)) lang = DEFAULT_LANG;
    current = lang;

    var root = document.documentElement;
    root.setAttribute("lang", lang);
    root.setAttribute("dir", isRTL(lang) ? "rtl" : "ltr");

    var i, els, el, val;

    // textContent
    els = document.querySelectorAll("[data-i18n]");
    for (i = 0; i < els.length; i++) {
      el = els[i];
      val = t(el.getAttribute("data-i18n"), lang);
      if (val != null) el.textContent = val;
    }

    // innerHTML (values that carry <em>/<br>)
    els = document.querySelectorAll("[data-i18n-html]");
    for (i = 0; i < els.length; i++) {
      el = els[i];
      val = t(el.getAttribute("data-i18n-html"), lang);
      if (val != null) el.innerHTML = val;
    }

    // marquees — build a repeated, separated string from one translated unit
    els = document.querySelectorAll("[data-i18n-marquee]");
    for (i = 0; i < els.length; i++) {
      el = els[i];
      val = t(el.getAttribute("data-i18n-marquee"), lang);
      if (val == null) continue;
      var sep = el.getAttribute("data-msep") || " • ";
      var rep = parseInt(el.getAttribute("data-mrep") || "2", 10);
      var unit = val + "  " + sep.trim() + "  ";
      var out = "";
      for (var r = 0; r < rep; r++) out += unit;
      el.textContent = out;
    }

    // sync every language switcher
    var btns = document.querySelectorAll(".lang-btn");
    for (i = 0; i < btns.length; i++) {
      var active = btns[i].getAttribute("data-lang") === lang;
      btns[i].classList.toggle("is-active", active);
      btns[i].setAttribute("aria-pressed", active ? "true" : "false");
    }

    save(lang);
    document.dispatchEvent(new CustomEvent("i18n:applied", { detail: { lang: lang, rtl: isRTL(lang) } }));
  }

  function bind() {
    document.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest(".lang-btn") : null;
      if (!btn) return;
      var lang = btn.getAttribute("data-lang");
      if (lang && lang !== current) applyLanguage(lang);
    });
  }

  // Public API (used by app.js if needed)
  window.AKI18n = {
    apply: applyLanguage,
    get current() { return current; },
    t: function (key) { return t(key, current); },
    supported: SUPPORTED.slice()
  };

  // Apply saved language immediately (DOM is parsed — script sits at end of body),
  // BEFORE app.js sets up GSAP, so it measures the correct (possibly RTL) layout.
  bind();
  applyLanguage(getSaved());
})();

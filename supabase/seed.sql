-- ============================================================================
-- Maharshi Mangal Giri Ashram — Sync static website content to Supabase
-- ============================================================================
-- Run this file in the Supabase SQL Editor AFTER running supabase/schema.sql.
--
-- It is idempotent (safe to run again):
--   * Tables with unique keys (slug / section_key / id) use ON CONFLICT DO UPDATE
--   * gallery_items updates matching `src` rows and inserts missing ones
--   * All strings match src/content/* and src/lib/site.ts
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 1. Site settings (singleton id = 1)
-- ----------------------------------------------------------------------------
insert into public.site_settings (
  id,
  phone,
  phone_href,
  email,
  whatsapp_href,
  youtube_url,
  facebook_url,
  instagram_url,
  address_hi,
  address_en,
  location_line_hi,
  location_line_en,
  map_query,
  map_embed_url
)
values (
  1,
  '+91 9580094376',
  '+919580094376',
  'mmgahirori@gmail.com',
  'https://wa.me/919580094376',
  '',
  '',
  '',
  'अहिरोरी, हरदोई, उत्तर प्रदेश, भारत',
  'Ahirori, Hardoi, Uttar Pradesh, India',
  'अहिरोरी • हरदोई • उत्तर प्रदेश',
  'Ahirori • Hardoi • Uttar Pradesh',
  'Maharshi Mangal Giri Ashram, Ahirori, Hardoi, Uttar Pradesh, India',
  'https://www.google.com/maps?q=Maharshi%20Mangal%20Giri%20Ashram%2C%20Ahirori%2C%20Hardoi%2C%20Uttar%20Pradesh%2C%20India&z=12&output=embed'
)
on conflict (id) do update set
  phone = excluded.phone,
  phone_href = excluded.phone_href,
  email = excluded.email,
  whatsapp_href = excluded.whatsapp_href,
  youtube_url = excluded.youtube_url,
  facebook_url = excluded.facebook_url,
  instagram_url = excluded.instagram_url,
  address_hi = excluded.address_hi,
  address_en = excluded.address_en,
  location_line_hi = excluded.location_line_hi,
  location_line_en = excluded.location_line_en,
  map_query = excluded.map_query,
  map_embed_url = excluded.map_embed_url;

-- ----------------------------------------------------------------------------
-- 2. Homepage content (section_key unique)
-- ----------------------------------------------------------------------------
insert into public.homepage_content (
  section_key,
  title_hi,
  title_en,
  subtitle_hi,
  subtitle_en,
  body_hi,
  body_en,
  cta_label_hi,
  cta_label_en,
  cta_href_hi,
  cta_href_en,
  image,
  published,
  sort_order
)
values
  (
    'hero',
    'आध्यात्मिक शांति, श्रद्धा और सनातन संस्कृति का पावन केंद्र',
    'A sacred centre of spiritual peace, devotion and Sanatan culture',
    'महर्षि मंगल गिरि आश्रम, अहिरोरी में दर्शन, पूजा, यज्ञ, शिवपुराण कथा, उत्सव और सेवा के माध्यम से श्रद्धा एवं सनातन परंपरा का सान्निध्य।',
    'At Maharshi Mangal Giri Ashram, Ahirori, devotees draw near to devotion and Sanatan tradition through darshan, puja, yagya, Shivpuran Katha, festivals and seva.',
    '{}'::text[],
    '{}'::text[],
    'दर्शन करें',
    'Plan a darshan',
    '/services/darshan',
    '/services/darshan',
    '/images/baba-bhuthnath.webp',
    true,
    1
  ),
  (
    'intro',
    'जहाँ आस्था शांति बनती है, और सेवा साधना',
    'Where devotion becomes stillness, and service becomes sadhana',
    'आश्रम परिचय',
    'About the Ashram',
    array[
      'अहिरोरी, हरदोई में स्थित महर्षि मंगल गिरि आश्रम श्रद्धा, सनातन परंपरा और आध्यात्मिक शांति का पावन केंद्र है। यह स्थान भगवान शिव की उपासना, गुरु-परंपरा के स्मरण और सेवा-भाव को जीवंत रखने का अवसर देता है।',
      'यहाँ आने वाले श्रद्धालु दर्शन, पूजा, यज्ञ, शिवपुराण कथा, धार्मिक उत्सव एवं भंडारा जैसी सेवाओं से जुड़ सकते हैं। आश्रम का आधार सादगी, सम्मान, सहभाव और सनातन मूल्यों में निहित है।'
    ]::text[],
    array[
      'Maharshi Mangal Giri Ashram, situated in Ahirori, Hardoi, is a sacred centre of devotion, Sanatan tradition and spiritual peace. It offers a space for Shiva-upasana, remembrance of the Guru tradition and a living spirit of seva.',
      'Devotees who come here may connect with darshan, puja, yagya, Shivpuran Katha, religious festivals and bhandara. The Ashram is rooted in simplicity, respect, fellowship and Sanatan values.'
    ]::text[],
    'पूरा परिचय पढ़ें',
    'Read the full introduction',
    '/about',
    '/about',
    '/images/aarti-detail.webp',
    true,
    2
  ),
  (
    'services',
    'श्रद्धा, संस्कार और सेवा के अवसर',
    'Opportunities for devotion, samskara and service',
    'दर्शन से लेकर शिवपुराण कथा तक, आश्रम की सेवाएँ सनातन परंपरा और श्रद्धालुओं की आस्था से जुड़ी हैं।',
    'From darshan to Shivpuran Katha, the Ashram''s services are connected with Sanatan tradition and the devotion of seekers.',
    '{}'::text[],
    '{}'::text[],
    'सभी सेवाएँ देखें',
    'Explore all services',
    '/services',
    '/services',
    null,
    true,
    3
  ),
  (
    'events',
    'उत्सव, कथा और सामूहिक सेवा',
    'Festivals, katha and collective seva',
    'आश्रम की पुष्ट तिथियाँ ही प्रकाशित की जाती हैं। आगमन से पूर्व कृपया संपर्क करें।',
    'Only confirmed Ashram dates are published. Please contact us before travelling.',
    '{}'::text[],
    '{}'::text[],
    'सभी कार्यक्रम देखें',
    'View all programmes',
    '/events',
    '/events',
    null,
    true,
    4
  ),
  (
    'gallery',
    'आश्रम की कुछ प्रामाणिक झलकियाँ',
    'Some authentic glimpses of the Ashram',
    'आश्रम द्वारा साझा की गई उपलब्ध छवियाँ। धार्मिक व्यक्तियों के चित्र कभी बदले नहीं जाते।',
    'Available images shared by the Ashram. Images of religious personalities are never substituted.',
    '{}'::text[],
    '{}'::text[],
    'पूरी गैलरी देखें',
    'Visit the full gallery',
    '/gallery',
    '/gallery',
    null,
    true,
    5
  ),
  (
    'news',
    'आश्रम की नवीनतम सूचनाएँ',
    'The latest Ashram announcements',
    'आगामी कार्यक्रमों, सेवा अवसरों और आश्रम से जुड़ी महत्वपूर्ण जानकारी।',
    'Important information about upcoming programmes, seva opportunities and the Ashram.',
    '{}'::text[],
    '{}'::text[],
    'सभी सूचनाएँ',
    'All announcements',
    '/news',
    '/news',
    null,
    true,
    6
  ),
  (
    'seva',
    'सेवा में सहभागिता, श्रद्धा का सहज विस्तार',
    'Participation in seva, a natural extension of devotion',
    'भंडारा, अन्नदान और धार्मिक आयोजनों में सहयोग करने की इच्छा हो तो आश्रम से सीधे संपर्क करें।',
    'If you wish to support bhandara, annadan or religious gatherings, please contact the Ashram directly.',
    array[
      'सहयोग की पुष्टि आश्रम से सीधे करें',
      'वेबसाइट पर कोई बैंक विवरण या ऑनलाइन भुगतान लिंक नहीं है',
      'सेवा की इच्छा और व्यवस्था पर आश्रम का मार्गदर्शन लें'
    ]::text[],
    array[
      'Confirm any contribution directly with the Ashram',
      'No bank details or online payment link are published on this website',
      'Seek the Ashram''s guidance on the seva and its arrangements'
    ]::text[],
    'सेवा के बारे में जानें',
    'Learn about seva',
    '/donate',
    '/donate',
    '/images/seva-detail.webp',
    true,
    7
  ),
  (
    'contact',
    'आश्रम पधारने से पूर्व संपर्क करें',
    'Please contact us before visiting',
    'दर्शन, पूजा, कथा अथवा आश्रम आगमन की योजना के लिए दिए गए माध्यमों से संपर्क करें।',
    'For darshan, puja, katha or planning a visit, please reach out through the contact details below.',
    '{}'::text[],
    '{}'::text[],
    'संपर्क करें',
    'Contact us',
    '/contact',
    '/contact',
    null,
    true,
    8
  )
on conflict (section_key) do update set
  title_hi = excluded.title_hi,
  title_en = excluded.title_en,
  subtitle_hi = excluded.subtitle_hi,
  subtitle_en = excluded.subtitle_en,
  body_hi = excluded.body_hi,
  body_en = excluded.body_en,
  cta_label_hi = excluded.cta_label_hi,
  cta_label_en = excluded.cta_label_en,
  cta_href_hi = excluded.cta_href_hi,
  cta_href_en = excluded.cta_href_en,
  image = excluded.image,
  published = excluded.published,
  sort_order = excluded.sort_order;

-- ----------------------------------------------------------------------------
-- 3. About page content (section_key unique)
-- ----------------------------------------------------------------------------
insert into public.about_content (
  section_key,
  title_hi,
  title_en,
  subtitle_hi,
  subtitle_en,
  body_hi,
  body_en,
  image,
  image_alt_hi,
  image_alt_en,
  image_caption_hi,
  image_caption_en,
  published,
  sort_order
)
values
  (
    'intro',
    'श्रद्धा और सेवा का सहज संगम',
    'A natural confluence of devotion and service',
    'हमारा परिचय',
    'Our introduction',
    array[
      'महर्षि मंगल गिरि आश्रम, अहिरोरी (हरदोई, उत्तर प्रदेश) में सनातन परंपरा, शिव-उपासना और सामूहिक सेवा का वातावरण है। यह स्थान श्रद्धालुओं के लिए दर्शन, पूजा, यज्ञ, शिवपुराण कथा, धार्मिक उत्सव और भंडारा जैसी गतिविधियों से जुड़ने का अवसर है।',
      'आश्रम का जीवन-दृष्टिकोण सादगी, आस्था, सम्मान और सहभाव पर आधारित है। यहाँ आने वाला हर व्यक्ति शांति, स्मरण और सेवा के भाव से जुड़ सके, यही आश्रम का सतत प्रयास है।'
    ]::text[],
    array[
      'Maharshi Mangal Giri Ashram, in Ahirori (Hardoi, Uttar Pradesh), carries an atmosphere of Sanatan tradition, Shiva-upasana and collective seva. It offers devotees an opportunity to connect with darshan, puja, yagya, Shivpuran Katha, religious festivals and bhandara.',
      'The Ashram''s approach to life is rooted in simplicity, faith, respect and fellowship. It is the Ashram''s continuing aspiration that every person who comes here may connect with peace, remembrance and the spirit of service.'
    ]::text[],
    '/images/portrait-shiv-giri.webp',
    'आश्रम की आध्यात्मिक परंपरा से जुड़ा श्रद्धापूर्ण छायाचित्र',
    'A reverent photograph connected with the Ashram''s spiritual tradition',
    'आश्रम की आध्यात्मिक परंपरा से जुड़ा श्रद्धापूर्ण छायाचित्र',
    'A reverent photograph connected with the Ashram''s spiritual tradition',
    true,
    1
  ),
  (
    'mission',
    'हमारा संकल्प',
    'Our intention',
    null,
    null,
    array[
      'सनातन परंपरा, शिव-उपासना, आध्यात्मिक शांति और सेवा-भाव को श्रद्धालुओं के जीवन से जोड़ना। आश्रम एक ऐसा स्थान बना रहे जहाँ आस्था का सम्मान हो, सेवा का अवसर मिले और मन को शांति मिले।'
    ]::text[],
    array[
      'To connect Sanatan tradition, Shiva-upasana, spiritual peace and the spirit of seva with the lives of devotees. May the Ashram remain a place where devotion is respected, service finds expression and the mind finds stillness.'
    ]::text[],
    null,
    null,
    null,
    null,
    null,
    true,
    2
  ),
  (
    'vision',
    'हमारी दृष्टि',
    'Our vision',
    null,
    null,
    array[
      'एक ऐसा पावन, स्वच्छ और सहभावी आश्रम, जहाँ पीढ़ियाँ सनातन मूल्यों से जुड़ें, धार्मिक परंपराओं का सम्मान बना रहे और सेवा के माध्यम से समाज में सद्भाव बढ़े।'
    ]::text[],
    array[
      'A sacred, clean and welcoming Ashram where generations remain connected with Sanatan values, religious traditions are honoured and seva strengthens goodwill in society.'
    ]::text[],
    null,
    null,
    null,
    null,
    null,
    true,
    3
  ),
  (
    'significance',
    'आस्था का स्थान, स्मरण का अवसर',
    'A place of faith, an occasion for remembrance',
    'धार्मिक महत्व',
    'Religious significance',
    array[
      'आश्रम का महत्व उसकी श्रद्धा-परंपरा, शिव-उपासना और श्रद्धालुओं की सहभागिता से जुड़ा है। यहाँ दर्शन और पूजा के माध्यम से व्यक्ति अपने मन को शांत कर सकता है और सनातन जीवन-मूल्यों का स्मरण कर सकता है।',
      'कथा, यज्ञ, उत्सव और भंडारा जैसे अवसर आश्रम को केवल एक स्थान नहीं, बल्कि सामूहिक आस्था और सेवा के जीवंत अभ्यास से जोड़ते हैं। आश्रम की ऐतिहासिक जानकारी एवं विशिष्ट परंपराएँ आश्रम द्वारा सत्यापित जानकारी उपलब्ध होने पर ही प्रकाशित की जाएँगी।'
    ]::text[],
    array[
      'The significance of the Ashram is connected with its tradition of devotion, Shiva-upasana and the participation of devotees. Through darshan and puja, a person may settle the mind and remember Sanatan values of life.',
      'Occasions such as katha, yagya, festivals and bhandara connect the Ashram not merely to a place, but to a living practice of shared faith and service. Historical details and specific traditions will be published only when verified information is provided by the Ashram.'
    ]::text[],
    '/images/festival-invitation.webp',
    'आश्रम का उत्सव निमंत्रण — उपलब्ध पुरालेख',
    'The Ashram''s festival invitation — an available archival piece',
    'आश्रम द्वारा साझा किया गया उत्सव निमंत्रण। यह पुरालेख वेबसाइट पर उपलब्ध प्रामाणिक सामग्री के रूप में रखा गया है।',
    'A festival invitation shared by the Ashram. It is retained here as authentic available material.',
    true,
    4
  )
on conflict (section_key) do update set
  title_hi = excluded.title_hi,
  title_en = excluded.title_en,
  subtitle_hi = excluded.subtitle_hi,
  subtitle_en = excluded.subtitle_en,
  body_hi = excluded.body_hi,
  body_en = excluded.body_en,
  image = excluded.image,
  image_alt_hi = excluded.image_alt_hi,
  image_alt_en = excluded.image_alt_en,
  image_caption_hi = excluded.image_caption_hi,
  image_caption_en = excluded.image_caption_en,
  published = excluded.published,
  sort_order = excluded.sort_order;

-- ----------------------------------------------------------------------------
-- 4. Mahant profiles (slug unique)
-- ----------------------------------------------------------------------------
insert into public.mahant_profiles (
  slug,
  title_hi,
  title_en,
  subtitle_hi,
  subtitle_en,
  body_hi,
  body_en,
  image,
  image_alt_hi,
  image_alt_en,
  cta_label_hi,
  cta_label_en,
  cta_href_hi,
  cta_href_en,
  published,
  sort_order
)
values
  (
    'mahant-ji',
    'ब्रह्मलीन श्री शिवगिरि जी महाराज',
    'Bramhaleen Shiv Giri Ji Maharaj',
    'आश्रम की आध्यात्मिक परंपरा में श्रद्धापूर्वक स्मरण',
    'Reverently remembered in the Ashram''s spiritual tradition',
    array[
      'ब्रह्मलीन श्री शिवगिरि जी महाराज को महर्षि मंगल गिरि आश्रम की आध्यात्मिक परंपरा में श्रद्धापूर्वक स्मरण किया जाता है। उनका स्मरण आश्रम के जीवन में आस्था, सादगी और मार्गदर्शन के भाव से जुड़ा है।',
      'उनके जीवन, साधना एवं मार्गदर्शन से जुड़ी विस्तृत प्रामाणिक जानकारी आश्रम द्वारा उपलब्ध कराए जाने पर इस पृष्ठ पर प्रकाशित की जाएगी। हम किसी भी अपुष्ट जीवनी, तिथि अथवा उद्धरण को प्रकाशित नहीं करते।'
    ]::text[],
    array[
      'Bramhaleen Shiv Giri Ji Maharaj is reverently remembered within the spiritual tradition of Maharshi Mangal Giri Ashram. His remembrance is connected with the Ashram''s life of faith, simplicity and guidance.',
      'A detailed and authentic account of his life, sadhana and guidance will be published on this page when it is provided by the Ashram. We do not publish unverified biography, dates or quotations.'
    ]::text[],
    '/images/portrait-shiv-giri.webp',
    'ब्रह्मलीन श्री शिवगिरि जी महाराज का छायाचित्र',
    'A portrait of Bramhaleen Shiv Giri Ji Maharaj',
    'प्रोफ़ाइल देखें',
    'View profile',
    '/spiritual-head',
    '/spiritual-head',
    true,
    1
  ),
  (
    'spiritual-head',
    'महंत दिव्यगिरि जी महाराज',
    'Mahant Divyagiri Ji Maharaj',
    'महर्षि मंगल गिरि आश्रम के वर्तमान आध्यात्मिक प्रमुख',
    'The current spiritual head of Maharshi Mangal Giri Ashram',
    array[
      'महंत दिव्यगिरि जी महाराज महर्षि मंगल गिरि आश्रम, अहिरोरी के वर्तमान आध्यात्मिक प्रमुख हैं। आश्रम परिवार उनके मार्गदर्शन में दर्शन, पूजा, कथा, उत्सव और सेवा की परंपरा को आगे बढ़ाता है।',
      'उनका विस्तृत आधिकारिक परिचय, संदेश एवं छायाचित्र आश्रम द्वारा उपलब्ध कराए जाने पर इस पृष्ठ पर जोड़ा जाएगा। हम किसी भी अपुष्ट जानकारी अथवा प्रतिनिधि चित्र का उपयोग नहीं करते।'
    ]::text[],
    array[
      'Mahant Divyagiri Ji Maharaj is the current spiritual head of Maharshi Mangal Giri Ashram, Ahirori. Under his guidance, the Ashram family carries forward its tradition of darshan, puja, katha, festivals and seva.',
      'His detailed official introduction, message and photograph will be added to this page when provided by the Ashram. We do not use unverified information or substitute portraits.'
    ]::text[],
    null,
    'महंत दिव्यगिरि जी महाराज का आधिकारिक छायाचित्र शीघ्र जोड़ा जाएगा',
    'Official photograph of Mahant Divyagiri Ji Maharaj coming soon',
    'संपर्क करें',
    'Contact the Ashram',
    '/contact',
    '/contact',
    true,
    2
  )
on conflict (slug) do update set
  title_hi = excluded.title_hi,
  title_en = excluded.title_en,
  subtitle_hi = excluded.subtitle_hi,
  subtitle_en = excluded.subtitle_en,
  body_hi = excluded.body_hi,
  body_en = excluded.body_en,
  image = excluded.image,
  image_alt_hi = excluded.image_alt_hi,
  image_alt_en = excluded.image_alt_en,
  cta_label_hi = excluded.cta_label_hi,
  cta_label_en = excluded.cta_label_en,
  cta_href_hi = excluded.cta_href_hi,
  cta_href_en = excluded.cta_href_en,
  published = excluded.published,
  sort_order = excluded.sort_order;

-- ----------------------------------------------------------------------------
-- 5. Temples (slug unique)
-- ----------------------------------------------------------------------------
insert into public.temples (
  slug,
  name_hi,
  name_en,
  category_hi,
  category_en,
  description_hi,
  description_en,
  darshan_hi,
  darshan_en,
  aarti_hi,
  aarti_en,
  image,
  image_alt_hi,
  image_alt_en,
  is_main,
  published,
  sort_order
)
values
  (
    'baba-bhuthnath-darbar',
    'श्री बाबा भूतनाथ दरबार',
    'Shri Baba Bhuthnath Darbar',
    'मुख्य मंदिर',
    'Main Temple',
    array[
      'श्री बाबा भूतनाथ दरबार महर्षि मंगल गिरि आश्रम का मुख्य आराधना स्थल है। यहाँ श्रद्धालु भगवान शिव एवं बाबा भूतनाथ के दर्शन, पूजा-अर्चना और प्रार्थना के लिए आते हैं। प्रतिदिन बाबा भूतनाथ का श्रृंगार एवं संध्या आरती शाम 7:00 बजे होती है।'
    ]::text[],
    array[
      'Shri Baba Bhuthnath Darbar is the principal place of worship within the Ashram. Devotees come here for darshan, puja and prayer of Lord Shiva and Baba Bhuthnath. Daily shringar and evening aarti of Baba Bhuthnath is performed at 7:00 PM.'
    ]::text[],
    '24 घंटे',
    '24 Hours',
    'प्रतिदिन शाम 7:00 बजे',
    'Daily 7:00 PM',
    '/images/aarti-detail.webp',
    'श्री बाबा भूतनाथ दरबार का पावन दृश्य — शिवलिंग, त्रिशूल और पुष्प अर्पण',
    'A reverent scene of Shri Baba Bhuthnath Darbar — Shivling, trishul and floral offering',
    true,
    true,
    1
  ),
  (
    'baba-maharshi-mangal-giri-ji-maharaj-temple',
    'परम पूज्य बाबा महर्षि मंगल गिरि जी महाराज का मंदिर',
    'Baba Maharshi Mangal Giri Ji Maharaj Temple',
    'संत मंदिर',
    'Saint''s Temple',
    array[
      'परम पूज्य बाबा महर्षि मंगल गिरि जी महाराज को समर्पित एक पावन स्थान, जिन्होंने आश्रम की नींव रखी। यह उनके आध्यात्मिक धरोहर, भक्ति, तपस्या और साधना का प्रतिनिधित्व करता है।'
    ]::text[],
    array[
      'A sacred place dedicated to Param Pujya Baba Maharshi Mangal Giri Ji Maharaj, the revered saint who laid the foundation of the Ashram. It represents his spiritual legacy, devotion, tapasya and sadhana.'
    ]::text[],
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    false,
    true,
    2
  ),
  (
    'shri-durga-devi-mandir',
    'श्री दुर्गा देवी मंदिर',
    'Shri Durga Devi Mandir',
    'देवी मंदिर',
    'Goddess Temple',
    array[
      'माँ दुर्गा को समर्पित, जो शक्ति का दिव्य रूप हैं। शक्ति, आशीर्वाद और भक्ति की चाहत रखने वाले श्रद्धालुओं के लिए एक पवित्र स्थान।'
    ]::text[],
    array[
      'Dedicated to Maa Durga, the divine embodiment of Shakti. A sacred place for devotees seeking blessings, strength and devotion.'
    ]::text[],
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    false,
    true,
    3
  ),
  (
    'shri-chandrabhal-baba-mandir',
    'श्री चंद्रभाल बाबा मंदिर',
    'Shri Chandrabhal Baba Mandir',
    'बाबा मंदिर',
    'Saint''s Temple',
    array[
      'श्री चंद्रभाल बाबा को समर्पित एक पवित्र मंदिर, जो आश्रम के श्रद्धालुओं की आस्था और भक्ति का प्रतिनिधित्व करता है।'
    ]::text[],
    array[
      'A sacred temple dedicated to Shri Chandrabhal Baba, representing the faith and devotion of the Ashram''s devotees.'
    ]::text[],
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    false,
    true,
    4
  ),
  (
    'shri-hanuman-mandir',
    'श्री हनुमान मंदिर',
    'Shri Hanuman Mandir',
    'भक्ति मंदिर',
    'Devotion Temple',
    array[
      'प्रभु श्री हनुमान को समर्पित, जो शक्ति, साहस, भक्ति और विश्वास का प्रतीक हैं।'
    ]::text[],
    array[
      'Dedicated to Lord Hanuman, symbolizing strength, courage, devotion and faith.'
    ]::text[],
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    false,
    true,
    5
  ),
  (
    'shri-radha-krishna-mandir',
    'श्री राधे-कृष्ण मंदिर',
    'Shri Radha Krishna Mandir',
    'दिव्य प्रेम मंदिर',
    'Divine Love Temple',
    array[
      'श्री राधा और कृष्ण को समर्पित, जो दिव्य प्रेम, भक्ति और आध्यात्मिक आनंद का प्रतीक हैं।'
    ]::text[],
    array[
      'Dedicated to Shri Radha and Krishna, symbolizing divine love, devotion and spiritual bliss.'
    ]::text[],
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    false,
    true,
    6
  ),
  (
    'shri-vishwakarma-mandir',
    'श्री विश्वकर्मा मंदिर',
    'Shri Vishwakarma Mandir',
    'कला मंदिर',
    'Craftsman''s Temple',
    array[
      'भगवान विश्वकर्मा को समर्पित, जिन्हें दिव्य वास्तुकार और स्वर्गीय शिल्पकार के रूप में पूजा जाता है।'
    ]::text[],
    array[
      'Dedicated to Lord Vishwakarma, worshipped as the divine architect and celestial craftsman.'
    ]::text[],
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    false,
    true,
    7
  ),
  (
    'shri-shani-dev-maharaj-mandir',
    'श्री शनिदेव महाराज मंदिर',
    'Shri Shani Dev Maharaj Mandir',
    'न्याय मंदिर',
    'Justice Temple',
    array[
      'श्री शनिदेव महाराज को समर्पित, जिन्हें न्याय, अनुशासन और कर्म से जुड़े देवता के रूप में पूजा जाता है।'
    ]::text[],
    array[
      'Dedicated to Lord Shani Dev Maharaj, worshipped as the deity associated with justice, discipline and karma.'
    ]::text[],
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    false,
    true,
    8
  )
on conflict (slug) do update set
  name_hi = excluded.name_hi,
  name_en = excluded.name_en,
  category_hi = excluded.category_hi,
  category_en = excluded.category_en,
  description_hi = excluded.description_hi,
  description_en = excluded.description_en,
  darshan_hi = excluded.darshan_hi,
  darshan_en = excluded.darshan_en,
  aarti_hi = excluded.aarti_hi,
  aarti_en = excluded.aarti_en,
  image = excluded.image,
  image_alt_hi = excluded.image_alt_hi,
  image_alt_en = excluded.image_alt_en,
  is_main = excluded.is_main,
  published = excluded.published,
  sort_order = excluded.sort_order;

-- ----------------------------------------------------------------------------
-- 6. Events (slug unique)
-- ----------------------------------------------------------------------------
insert into public.events (
  slug,
  title_hi,
  title_en,
  summary_hi,
  summary_en,
  description_hi,
  description_en,
  date_iso,
  date_note_hi,
  date_note_en,
  location_hi,
  location_en,
  status,
  image,
  featured,
  published,
  sort_order
)
values
  (
    'shivpuran-katha-yagya',
    'शिवपुराण कथा एवं यज्ञ',
    'Shivpuran Katha and Yagya',
    'कथा-श्रवण और यज्ञ के माध्यम से सामूहिक प्रार्थना का आगामी अवसर। पुष्ट तिथि की घोषणा शीघ्र की जाएगी।',
    'An upcoming opportunity for collective prayer through katha and yagya. The confirmed date will be announced soon.',
    array[
      'आश्रम में शिवपुराण कथा एवं यज्ञ के आयोजन की योजना बनाई जा रही है। कार्यक्रम की अंतिम तिथि, समय और व्यवस्थाओं की पुष्टि होने के बाद इस पृष्ठ तथा सूचना अनुभाग पर जानकारी प्रकाशित की जाएगी।',
      'श्रद्धालु सहभागिता, आगमन अथवा सेवा-सहयोग के संबंध में आश्रम से संपर्क कर सकते हैं। कृपया किसी भी अनौपचारिक सूचना को अंतिम तिथि न मानें।'
    ]::text[],
    array[
      'The Ashram is preparing for a Shivpuran Katha and Yagya. Once the final date, time and arrangements are confirmed, details will be published on this page and in the announcements section.',
      'Devotees may contact the Ashram about participation, travel or seva support. Please do not treat information from unofficial sources as a final date.'
    ]::text[],
    null,
    'तिथि की घोषणा शीघ्र',
    'Date to be announced',
    'महर्षि मंगल गिरि आश्रम, अहिरोरी, हरदोई',
    'Maharshi Mangal Giri Ashram, Ahirori, Hardoi',
    'upcoming',
    null,
    true,
    true,
    1
  ),
  (
    'shravan-guru-purnima-utsav',
    'श्रावण एवं गुरु पूर्णिमा उत्सव',
    'Shravan and Guru Purnima Festival',
    'श्रावण मास और गुरु पूर्णिमा के पावन अवसर पर दर्शन, पूजा और सत्संग की योजना।',
    'Darshan, puja and satsang are being planned for the sacred occasions of Shravan and Guru Purnima.',
    array[
      'श्रावण मास और गुरु पूर्णिमा सनातन परंपरा में शिव-उपासना और गुरु-स्मरण के विशेष अवसर हैं। आश्रम में इन अवसरों पर दर्शन, पूजा एवं सत्संग की योजना बनाई जा रही है।',
      'उत्सव की पुष्ट तिथि एवं कार्यक्रम की जानकारी आश्रम द्वारा घोषित होने पर ही इस वेबसाइट पर उपलब्ध होगी। आगमन से पूर्व कृपया आश्रम से संपर्क करें।'
    ]::text[],
    array[
      'Shravan and Guru Purnima are special occasions for Shiva-upasana and remembrance of the Guru in Sanatan tradition. Darshan, puja and satsang are being planned at the Ashram for these occasions.',
      'Confirmed dates and programme details will appear on this website only after the Ashram announces them. Please contact the Ashram before travelling.'
    ]::text[],
    null,
    'तिथि की घोषणा शीघ्र',
    'Date to be announced',
    'महर्षि मंगल गिरि आश्रम, अहिरोरी, हरदोई',
    'Maharshi Mangal Giri Ashram, Ahirori, Hardoi',
    'upcoming',
    '/images/festival-invitation.webp',
    true,
    true,
    2
  ),
  (
    'bhandara-annadan-seva',
    'भंडारा एवं अन्नदान सेवा',
    'Bhandara and Annadan Seva',
    'सामूहिक सेवा और अन्नदान के पावन अवसर में सहभागिता एवं सहयोग का निमंत्रण।',
    'An invitation to participate in and support the sacred seva of annadan.',
    array[
      'आश्रम में भंडारा एवं अन्नदान सेवा की योजना बनाई जा रही है। यह अवसर सभी के लिए समान आदर, स्नेह और सेवा-भाव का प्रतीक है।',
      'तिथि एवं व्यवस्था की पुष्टि होने पर सूचना प्रकाशित की जाएगी। सेवा में सहयोग करने अथवा सहभागी होने की इच्छा हो तो कृपया आश्रम से सीधे संपर्क करें।'
    ]::text[],
    array[
      'The Ashram is planning a bhandara and annadan seva. The occasion is a symbol of equal dignity, affection and the spirit of service for all.',
      'Information will be published once the date and arrangements are confirmed. If you wish to support or participate, please contact the Ashram directly.'
    ]::text[],
    null,
    'तिथि की घोषणा शीघ्र',
    'Date to be announced',
    'महर्षि मंगल गिरि आश्रम, अहिरोरी, हरदोई',
    'Maharshi Mangal Giri Ashram, Ahirori, Hardoi',
    'upcoming',
    null,
    true,
    true,
    3
  )
on conflict (slug) do update set
  title_hi = excluded.title_hi,
  title_en = excluded.title_en,
  summary_hi = excluded.summary_hi,
  summary_en = excluded.summary_en,
  description_hi = excluded.description_hi,
  description_en = excluded.description_en,
  date_iso = excluded.date_iso,
  date_note_hi = excluded.date_note_hi,
  date_note_en = excluded.date_note_en,
  location_hi = excluded.location_hi,
  location_en = excluded.location_en,
  status = excluded.status,
  image = excluded.image,
  featured = excluded.featured,
  published = excluded.published,
  sort_order = excluded.sort_order;

-- ----------------------------------------------------------------------------
-- 7. News / announcements (slug unique)
-- ----------------------------------------------------------------------------
insert into public.news (
  slug,
  title_hi,
  title_en,
  excerpt_hi,
  excerpt_en,
  body_hi,
  body_en,
  category_hi,
  category_en,
  published_at,
  image,
  featured,
  published,
  sort_order
)
values
  (
    'shivpuran-katha-yagya-suchna',
    'आगामी शिवपुराण कथा एवं यज्ञ की सूचना',
    'Announcement: upcoming Shivpuran Katha and Yagya',
    'आश्रम में शिवपुराण कथा एवं यज्ञ की योजना पर कार्य हो रहा है। पुष्ट तिथि की घोषणा आश्रम द्वारा शीघ्र की जाएगी।',
    'The Ashram is preparing for a Shivpuran Katha and Yagya. A confirmed date will be announced by the Ashram soon.',
    array[
      'महर्षि मंगल गिरि आश्रम में शिवपुराण कथा एवं यज्ञ के आयोजन की योजना पर कार्य किया जा रहा है। यह अवसर कथा-श्रवण, सामूहिक प्रार्थना और आध्यात्मिक चिंतन के लिए है।',
      'कार्यक्रम की अंतिम तिथि, समय और व्यवस्थाओं की पुष्टि होने के बाद इस वेबसाइट तथा आश्रम के आधिकारिक संपर्क माध्यमों से जानकारी प्रकाशित की जाएगी।',
      'श्रद्धालु आगमन, सहभागिता अथवा सेवा-सहयोग के संबंध में आश्रम से फोन अथवा ईमेल पर संपर्क कर सकते हैं। कृपया किसी भी अपुष्ट सूचना को अंतिम तिथि न मानें।'
    ]::text[],
    array[
      'Work is underway on plans for a Shivpuran Katha and Yagya at Maharshi Mangal Giri Ashram. The occasion is intended for listening to katha, collective prayer and spiritual reflection.',
      'Once the final date, time and arrangements are confirmed, information will be published on this website and through the Ashram''s official contact channels.',
      'Devotees may contact the Ashram by phone or email regarding travel, participation or seva support. Please do not treat any unconfirmed information as a final date.'
    ]::text[],
    'आश्रम सूचना',
    'Ashram notice',
    null,
    null,
    true,
    true,
    1
  ),
  (
    'utsav-bhandara-seva-sahyog',
    'उत्सव एवं भंडारा सेवा में सहयोग का निमंत्रण',
    'An invitation to support festival and bhandara seva',
    'उत्सव एवं अन्नदान सेवा में सहभागिता के इच्छुक श्रद्धालु आश्रम से संपर्क कर सकते हैं। कोई ऑनलाइन भुगतान लिंक उपलब्ध नहीं है।',
    'Devotees wishing to participate in festival and annadan seva may contact the Ashram. No online payment link is currently provided.',
    array[
      'महर्षि मंगल गिरि आश्रम में उत्सव एवं भंडारा सेवा के अवसरों पर श्रद्धालुओं के सहयोग की परंपरा है। सेवा में सहयोग करने की इच्छा रखने वाले श्रद्धालु आश्रम से सीधे संपर्क कर सकते हैं।',
      'आश्रम की ओर से अभी कोई ऑनलाइन भुगतान लिंक, बैंक विवरण, यूपीआई आईडी अथवा क्यूआर कोड इस वेबसाइट पर उपलब्ध नहीं कराया गया है। दान अथवा सेवा-सहयोग से पहले आश्रम से पुष्टि अवश्य करें।',
      'भंडारा, अन्नदान अथवा उत्सव सेवा से जुड़ी किसी भी जानकारी के लिए दिए गए फोन नंबर अथवा ईमेल का उपयोग करें।'
    ]::text[],
    array[
      'At Maharshi Mangal Giri Ashram, devotees have a tradition of supporting festival and bhandara seva. Those wishing to help may contact the Ashram directly.',
      'No online payment link, bank details, UPI ID or QR code has currently been provided on this website on behalf of the Ashram. Please confirm directly with the Ashram before making any donation or seva contribution.',
      'For any information related to bhandara, annadan or festival seva, please use the phone number or email provided on this website.'
    ]::text[],
    'सेवा',
    'Seva',
    null,
    '/images/festival-invitation.webp',
    true,
    true,
    2
  ),
  (
    'darshan-puja-contact',
    'दर्शन एवं पूजा व्यवस्था के लिए पूर्व संपर्क करें',
    'Please contact the Ashram before visiting for darshan or puja',
    'दर्शन, पूजा अथवा आश्रम आगमन की योजना बनाने से पहले दिए गए नंबर पर संपर्क करें, जिससे व्यवस्था सहज हो सके।',
    'Before planning a visit for darshan or puja, please call the Ashram so that arrangements can be made smoothly.',
    array[
      'आश्रम में दर्शन, पूजा अथवा किसी विशेष अनुष्ठान के लिए आने की योजना बनाने वाले श्रद्धालु कृपया पहले आश्रम से संपर्क करें। इससे आपकी यात्रा और स्थानीय व्यवस्था की योजना बेहतर बन सकती है।',
      'आश्रम ने इस वेबसाइट पर दर्शन अथवा पूजा का कोई अपुष्ट समय प्रकाशित नहीं किया है। समय एवं व्यवस्था की पुष्टि के लिए दिए गए फोन नंबर अथवा ईमेल का उपयोग करें।',
      'दर्शन के समय आश्रम की मर्यादा, स्वच्छता और शांति का सम्मान करें। पारिवारिक आगमन के लिए भी पूर्व जानकारी देना उपयोगी होगा।'
    ]::text[],
    array[
      'Devotees planning to visit for darshan, puja or a special ritual are requested to contact the Ashram first. This helps with planning your journey and local arrangements.',
      'The Ashram has not published any unconfirmed darshan or puja timing on this website. Please use the phone number or email provided to confirm timings and arrangements.',
      'While at the Ashram, please respect its dignity, cleanliness and quietness. Prior information is also helpful for family visits.'
    ]::text[],
    'मार्गदर्शन',
    'Guidance',
    null,
    '/images/aarti-detail.webp',
    false,
    true,
    3
  )
on conflict (slug) do update set
  title_hi = excluded.title_hi,
  title_en = excluded.title_en,
  excerpt_hi = excluded.excerpt_hi,
  excerpt_en = excluded.excerpt_en,
  body_hi = excluded.body_hi,
  body_en = excluded.body_en,
  category_hi = excluded.category_hi,
  category_en = excluded.category_en,
  published_at = excluded.published_at,
  image = excluded.image,
  featured = excluded.featured,
  published = excluded.published,
  sort_order = excluded.sort_order;

-- ----------------------------------------------------------------------------
-- 8. Gallery items (idempotent upsert by src)
-- ----------------------------------------------------------------------------
do $$
declare
  item record;
begin
  for item in
    select *
    from (
      values
        (
          '/images/portrait-shiv-giri.webp',
          'ब्रह्मलीन श्री शिवगिरि जी महाराज का श्रद्धापूर्ण छायाचित्र',
          'A reverent portrait of Bramhaleen Shiv Giri Ji Maharaj',
          'ब्रह्मलीन श्री शिवगिरि जी महाराज — आश्रम परंपरा का श्रद्धापूर्ण स्मरण',
          'Bramhaleen Shiv Giri Ji Maharaj — a reverent remembrance in the Ashram tradition',
          'mahant',
          1000,
          1250,
          1
        ),
        (
          '/images/aarti-detail.webp',
          'शिवलिंग, त्रिशूल, मुकुट और पुष्प अर्पण के साथ आरती दर्शन का दृश्य',
          'Aarti darshan with a decorated Shivling, trishul, crown and floral offering',
          'आरती दर्शन का पावन दृश्य — शिवलिंग, त्रिशूल एवं पुष्प अर्पण',
          'A reverent aarti darshan scene — Shivling, trishul and floral offering',
          'darshan',
          700,
          1120,
          2
        ),
        (
          '/images/festival-invitation.webp',
          'महर्षि मंगल गिरि आश्रम का उत्सव निमंत्रण बैनर',
          'Festival invitation banner of Maharshi Mangal Giri Ashram',
          'आश्रम का उत्सव निमंत्रण — उपलब्ध पुरालेख',
          'The Ashram''s festival invitation — an available archival piece',
          'festivals',
          1494,
          273,
          3
        ),
        (
          '/images/seva-detail.webp',
          'रुद्राक्ष माला और सेवा-भाव को दर्शाता आश्रम से जुड़ा छायाचित्र',
          'An Ashram-related photograph showing a rudraksha mala and the spirit of seva',
          'रुद्राक्ष, स्मरण और सेवा-भाव — आश्रम से जुड़ा छायाचित्र',
          'Rudraksha, remembrance and seva — a photograph connected with the Ashram',
          'ashram',
          1400,
          840,
          4
        )
    ) as t(src, alt_hi, alt_en, caption_hi, caption_en, category, width, height, sort_order)
  loop
    update public.gallery_items
    set
      alt_hi = item.alt_hi,
      alt_en = item.alt_en,
      caption_hi = item.caption_hi,
      caption_en = item.caption_en,
      category = item.category,
      width = item.width,
      height = item.height,
      sort_order = item.sort_order,
      published = true
    where src = item.src;

    if not found then
      insert into public.gallery_items (
        src,
        alt_hi,
        alt_en,
        caption_hi,
        caption_en,
        category,
        width,
        height,
        sort_order,
        published
      )
      values (
        item.src,
        item.alt_hi,
        item.alt_en,
        item.caption_hi,
        item.caption_en,
        item.category,
        item.width,
        item.height,
        item.sort_order,
        true
      );
    end if;
  end loop;
end $$;

-- ----------------------------------------------------------------------------
-- 9. Donations & Seva purposes (slug unique)
-- ----------------------------------------------------------------------------
insert into public.donations (
  slug,
  title_hi,
  title_en,
  category_hi,
  category_en,
  description_hi,
  description_en,
  cta_label_hi,
  cta_label_en,
  cta_href_hi,
  cta_href_en,
  image,
  published,
  sort_order
)
values
  (
    'bhandara-annadan',
    'भंडारा एवं अन्नदान सेवा',
    'Bhandara and Annadan Seva',
    'भोजन वितरण',
    'Food distribution',
    array[
      'भंडारा केवल भोजन वितरण नहीं, बल्कि सेवा और समानता का जीवंत रूप है। आश्रम में भंडारे के माध्यम से श्रद्धालु अन्नदान एवं सामूहिक सेवा में सहभागी हो सकते हैं।'
    ]::text[],
    array[
      'Bhandara is not only the serving of food; it is a living expression of service and equality. Through bhandara at the Ashram, devotees can participate in annadan and collective seva.'
    ]::text[],
    'संपर्क करें',
    'Contact us',
    '/contact',
    '/contact',
    null,
    true,
    1
  ),
  (
    'festivals-seva',
    'धार्मिक उत्सव एवं कथा-यज्ञ सेवा',
    'Festival and Katha-Yagya Seva',
    'उत्सव सेवा',
    'Festival seva',
    array[
      'उत्सव, कथा और यज्ञ के अवसर पर आश्रम में दर्शन, पूजा, सत्संग, भंडारा अथवा अन्य सेवा-गतिविधियाँ आयोजित हो सकती हैं। सहभागिता एवं व्यवस्था की जानकारी के लिए आश्रम से संपर्क करें।'
    ]::text[],
    array[
      'On festival occasions, the Ashram may host darshan, puja, satsang, bhandara and other acts of service. Please contact the Ashram for participation and arrangements.'
    ]::text[],
    'संपर्क करें',
    'Contact us',
    '/contact',
    '/contact',
    null,
    true,
    2
  ),
  (
    'general-seva',
    'सामान्य सेवा सहयोग',
    'General Seva Support',
    'सामान्य सेवा',
    'General seva',
    array[
      'अन्य किसी सेवा-गतिविधि में सहयोग करने की इच्छा हो तो कृपया आश्रम से सीधे संपर्क करें। आश्रम बिना पुष्टि के किसी दान की घोषणा नहीं करता।'
    ]::text[],
    array[
      'If you wish to support any other seva activity, please contact the Ashram directly. The Ashram does not announce any donation without confirmation.'
    ]::text[],
    'संपर्क करें',
    'Contact us',
    '/contact',
    '/contact',
    null,
    true,
    3
  )
on conflict (slug) do update set
  title_hi = excluded.title_hi,
  title_en = excluded.title_en,
  category_hi = excluded.category_hi,
  category_en = excluded.category_en,
  description_hi = excluded.description_hi,
  description_en = excluded.description_en,
  cta_label_hi = excluded.cta_label_hi,
  cta_label_en = excluded.cta_label_en,
  cta_href_hi = excluded.cta_href_hi,
  cta_href_en = excluded.cta_href_en,
  image = excluded.image,
  published = excluded.published,
  sort_order = excluded.sort_order;

commit;

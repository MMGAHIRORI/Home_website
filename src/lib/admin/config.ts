export type AdminFieldType =
  | "text"
  | "email"
  | "url"
  | "textarea"
  | "lines"
  | "time"
  | "date"
  | "datetime"
  | "select"
  | "number"
  | "boolean"
  | "image";

export interface AdminField {
  name: string;
  label: string;
  type: AdminFieldType;
  required?: boolean;
  readOnly?: boolean;
  placeholder?: string;
  help?: string;
  options?: { value: string; label: string }[];
  wide?: boolean;
}

export interface AdminCollection {
  key: string;
  table: string;
  label: string;
  singular: string;
  description: string;
  listFields: { name: string; label: string }[];
  fields: AdminField[];
  supportsCreate: boolean;
  supportsDelete: boolean;
  singleton?: boolean;
  /**
   * Editors may only modify rows they created. Administrators and owners can
   * manage every row. The database enforces this through RLS; the flag lets
   * the UI hide actions that would be rejected.
   */
  ownership?: boolean;
}

export const collections: AdminCollection[] = [
  {
    key: "daily_darshan", table: "daily_darshan", label: "Daily Darshan", singular: "Darshan photo",
    description: "Upload one genuine morning and one evening photo per day. Published future entries appear on their date in India. The image bucket itself is public.",
    ownership: true, supportsCreate: true, supportsDelete: true,
    listFields: [
      {name: "day", label: "Date"}, {name: "session", label: "Session"},
      {name: "caption_en", label: "Caption"}, {name: "published", label: "Published"},
    ],
    fields: [
      {name: "day", label: "Photograph date (IST)", type: "date", required: true},
      {name: "session", label: "Session", type: "select", required: true,
        options: [{value: "morning", label: "Morning"}, {value: "evening", label: "Evening"}]},
      {name: "src", label: "Darshan photograph", type: "image", required: true, wide: true},
      {name: "caption_hi", label: "Caption in Hindi", type: "text"},
      {name: "caption_en", label: "Caption in English", type: "text"},
      {name: "published", label: "Published", type: "boolean"},
    ],
  },
  {
    key: "aarti_schedule", table: "aarti_schedule", label: "Aarti Schedule", singular: "Aarti schedule",
    description: "Use one row per weekday. A date override replaces the entire day's routine. All times are in India Standard Time.",
    ownership: true, supportsCreate: true, supportsDelete: true,
    listFields: [
      {name: "weekday", label: "Day (0 = Sunday)"}, {name: "day", label: "Override date"},
      {name: "morning", label: "Morning"}, {name: "evening", label: "Evening"},
      {name: "cancelled", label: "Cancelled"}, {name: "published", label: "Published"},
    ],
    fields: [
      {name: "weekday", label: "Recurrence", type: "select", required: true, options: [
        {value: "date", label: "One date only"},
        ...["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"].map((label,i) => ({label,value:String(i)})),
      ]},
      {name: "day", label: "Override date (leave blank for weekly times)", type: "date"},
      {name: "morning", label: "Morning aarti (IST)", type: "time"},
      {name: "evening", label: "Evening aarti (IST)", type: "time"},
      {name: "cancelled", label: "No aarti on this day (clear both times)", type: "boolean"},
      {name: "note_hi", label: "Special notice in Hindi", type: "text"},
      {name: "note_en", label: "Special notice in English", type: "text"},
      {name: "published", label: "Published", type: "boolean"},
    ],
  },
  {
    key: "events",
    table: "events",
    label: "Events",
    singular: "Event",
    description:
      "Programmes shown on the public events page. Publish a date only when it has been confirmed by the Ashram.",
    listFields: [
      { name: "title_en", label: "Title" },
      { name: "slug", label: "Slug" },
      { name: "status", label: "Status" },
      { name: "published", label: "Published" },
    ],
    fields: [
      { name: "slug", label: "URL slug", type: "text", required: true, placeholder: "shivpuran-katha-yagya" },
      { name: "title_hi", label: "Title — Hindi", type: "text", required: true },
      { name: "title_en", label: "Title — English", type: "text", required: true },
      { name: "summary_hi", label: "Summary — Hindi", type: "textarea", required: true },
      { name: "summary_en", label: "Summary — English", type: "textarea", required: true },
      { name: "description_hi", label: "Description — Hindi", type: "lines", help: "One paragraph per line." },
      { name: "description_en", label: "Description — English", type: "lines", help: "One paragraph per line." },
      { name: "registration_open", label: "Accept registration requests", type: "boolean", help: "For published upcoming events with a confirmed date. Close requests before the programme begins." },
      { name: "date_iso", label: "Confirmed date", type: "date", help: "Leave blank for tentative programmes. Upcoming events move to past after this day (India time)." },
      { name: "date_note_hi", label: "Date note — Hindi", type: "text", placeholder: "तिथि की घोषणा शीघ्र" },
      { name: "date_note_en", label: "Date note — English", type: "text", placeholder: "Date to be announced" },
      { name: "location_hi", label: "Location — Hindi", type: "text" },
      { name: "location_en", label: "Location — English", type: "text" },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: [
          { value: "upcoming", label: "Upcoming" },
          { value: "past", label: "Past" },
        ],
      },
      { name: "image", label: "Image", type: "image", placeholder: "Upload a photo", help: "Upload an authentic photograph. Leave blank to show no image." },
      { name: "sort_order", label: "Sort order", type: "number", help: "Lower numbers appear first." },
      { name: "featured", label: "Featured", type: "boolean" },
      { name: "published", label: "Published", type: "boolean", help: "Drafts stay hidden from the public website." },
    ],
    supportsCreate: true,
    supportsDelete: true,
    ownership: true,
  },
  {
    key: "news",
    table: "news",
    label: "Announcements",
    singular: "Announcement",
    description:
      "Notices shown on the public news page. Never invent dates or event details.",
    listFields: [
      { name: "title_en", label: "Title" },
      { name: "slug", label: "Slug" },
      { name: "published_at", label: "Date" },
      { name: "published", label: "Published" },
    ],
    fields: [
      { name: "slug", label: "URL slug", type: "text", required: true },
      { name: "title_hi", label: "Title — Hindi", type: "text", required: true },
      { name: "title_en", label: "Title — English", type: "text", required: true },
      { name: "excerpt_hi", label: "Excerpt — Hindi", type: "textarea", required: true },
      { name: "excerpt_en", label: "Excerpt — English", type: "textarea", required: true },
      { name: "body_hi", label: "Body — Hindi", type: "lines", help: "One paragraph per line." },
      { name: "body_en", label: "Body — English", type: "lines", help: "One paragraph per line." },
      { name: "category_hi", label: "Category — Hindi", type: "text", placeholder: "आश्रम सूचना" },
      { name: "category_en", label: "Category — English", type: "text", placeholder: "Ashram notice" },
      { name: "published_at", label: "Publication date", type: "date", help: "Optional. Only add a real publication date." },
      { name: "image", label: "Image", type: "image", placeholder: "Upload a photo", help: "Upload an authentic photograph. Leave blank to show no image." },
      { name: "sort_order", label: "Sort order", type: "number", help: "Lower numbers appear first." },
      { name: "featured", label: "Featured", type: "boolean" },
      { name: "published", label: "Published", type: "boolean" },
    ],
    supportsCreate: true,
    supportsDelete: true,
    ownership: true,
  },
  {
    key: "gallery",
    table: "gallery_items",
    label: "Gallery",
    singular: "Gallery image",
    description:
      "Authentic Ashram photographs only. Never replace a religious personality with a generated or substituted face.",
    listFields: [
      { name: "caption_en", label: "Caption" },
      { name: "category", label: "Category" },
      { name: "src", label: "File" },
      { name: "published", label: "Published" },
    ],
    fields: [
      { name: "src", label: "Image", type: "image", required: true, placeholder: "Upload a photo", help: "Upload an authentic Ashram photograph." },
      { name: "alt_hi", label: "Alt text — Hindi", type: "text", required: true },
      { name: "alt_en", label: "Alt text — English", type: "text", required: true },
      { name: "caption_hi", label: "Caption — Hindi", type: "text", required: true },
      { name: "caption_en", label: "Caption — English", type: "text", required: true },
      {
        name: "category",
        label: "Category",
        type: "select",
        options: [
          { value: "mahant", label: "Spiritual tradition" },
          { value: "darshan", label: "Darshan & Aarti" },
          { value: "festivals", label: "Festivals" },
          { value: "katha", label: "Katha" },
          { value: "bhandara", label: "Bhandara" },
          { value: "ashram", label: "Ashram" },
          { value: "videos", label: "Videos" },
        ],
      },
      { name: "width", label: "Width (px)", type: "number" },
      { name: "height", label: "Height (px)", type: "number" },
      { name: "sort_order", label: "Sort order", type: "number", help: "Lower numbers appear first." },
      { name: "published", label: "Published", type: "boolean" },
    ],
    supportsCreate: true,
    supportsDelete: true,
    ownership: true,
  },
  {
    key: "settings",
    table: "site_settings",
    label: "Settings",
    singular: "Site settings",
    description:
      "Public contact details, official social links, map settings and the homepage social section. Changes take effect on the next public site rebuild or revalidation.",
    listFields: [],
    fields: [
      { name: "phone", label: "Phone (display)", type: "text" },
      { name: "phone_href", label: "Phone (dialling)", type: "text", help: "Digits with country code, e.g. +919580094376" },
      { name: "email", label: "Email", type: "email" },
      { name: "whatsapp_href", label: "WhatsApp link", type: "url" },
      { name: "youtube_url", label: "YouTube URL", type: "url", help: "Leave blank until an official channel is confirmed." },
      { name: "facebook_url", label: "Facebook URL", type: "url", help: "Leave blank until an official page is confirmed." },
      { name: "instagram_url", label: "Instagram URL", type: "url", help: "Leave blank until an official profile is confirmed." },
      { name: "youtube_channel_id", label: "YouTube channel ID", type: "text", help: "Optional. Enables the latest-video feed when YOUTUBE_API_KEY is also configured. Example: UCxxxxxxxxxxxxxxxxxxxxxx" },
      { name: "social_section_enabled", label: "Show social media section", type: "boolean", help: "Display the official social links and, when configured, the latest YouTube videos on the homepage." },
      { name: "address_hi", label: "Address — Hindi", type: "text" },
      { name: "address_en", label: "Address — English", type: "text" },
      { name: "location_line_hi", label: "Location line — Hindi", type: "text" },
      { name: "location_line_en", label: "Location line — English", type: "text" },
      { name: "darshan_hi", label: "Darshan hours (IST) — Hindi", type: "text" },
      { name: "darshan_en", label: "Darshan hours (IST) — English", type: "text" },
      { name: "aarti_hi", label: "Aarti hours (IST) — Hindi", type: "text" },
      { name: "aarti_en", label: "Aarti hours (IST) — English", type: "text" },
      { name: "map_pin", label: "Verified entrance GPS pin", type: "text", help: "Paste latitude, longitude from Google Maps. Leave blank to use the search and embed below." },
      { name: "map_query", label: "Google Maps search query", type: "text" },
      { name: "map_embed_url", label: "Google Maps embed URL", type: "url" },
    ],
    supportsCreate: false,
    supportsDelete: false,
    singleton: true,
  },
  {
    key: "homepage",
    table: "homepage_content",
    label: "Homepage",
    singular: "Homepage section",
    description:
      "Edit homepage sections such as the hero and contact call-to-action. Each section key is stored as its own row; publish a row to show it on the homepage.",
    listFields: [
      { name: "section_key", label: "Section" },
      { name: "title_hi", label: "Title — Hindi" },
      { name: "title_en", label: "Title — English" },
      { name: "published", label: "Published" },
    ],
    fields: [
      { name: "section_key", label: "Section key", type: "text", required: true, placeholder: "hero, pillars, services, events, gallery, news, seva, contact" },
      { name: "title_hi", label: "Title — Hindi", type: "text" },
      { name: "title_en", label: "Title — English", type: "text" },
      { name: "subtitle_hi", label: "Subtitle — Hindi", type: "textarea" },
      { name: "subtitle_en", label: "Subtitle — English", type: "textarea" },
      { name: "body_hi", label: "Body — Hindi", type: "lines", help: "One paragraph per line." },
      { name: "body_en", label: "Body — English", type: "lines", help: "One paragraph per line." },
      { name: "cta_label_hi", label: "CTA label — Hindi", type: "text" },
      { name: "cta_label_en", label: "CTA label — English", type: "text" },
      { name: "cta_href_hi", label: "CTA href — Hindi", type: "text", placeholder: "/contact" },
      { name: "cta_href_en", label: "CTA href — English", type: "text", placeholder: "/contact" },
      { name: "image", label: "Image", type: "image", placeholder: "Upload a photo", help: "Upload an authentic photograph. Leave blank to show no image." },
      { name: "image_alt_hi", label: "Image alt — Hindi", type: "text" },
      { name: "image_alt_en", label: "Image alt — English", type: "text" },
      { name: "sort_order", label: "Sort order", type: "number", help: "Lower numbers appear first." },
      { name: "published", label: "Published", type: "boolean" },
      { name: "is_live", label: "Live Katha happening now (legacy)", type: "boolean", help: "Legacy homepage flag. The dedicated Live Katha sessions control the new player; enable this only if the old section should still appear." },
    ],
    supportsCreate: true,
    supportsDelete: true,
    ownership: true,
    singleton: false,
  },
  {
    key: "live_streams",
    table: "live_streams",
    label: "Live Katha",
    singular: "Live session",
    description:
      "Manage live katha broadcasts, scheduled sessions and past recordings. Use only public watch or embed links — never a private stream key. The editor shows a player preview while you configure the stream.",
    listFields: [
      { name: "title_en", label: "Title" },
      { name: "platform", label: "Platform" },
      { name: "status", label: "Status" },
      { name: "scheduled_at", label: "Scheduled" },
      { name: "published", label: "Published" },
    ],
    fields: [
      { name: "title_hi", label: "Title — Hindi", type: "text", required: true },
      { name: "title_en", label: "Title — English", type: "text", required: true },
      { name: "speaker_hi", label: "Speaker — Hindi", type: "text", placeholder: "जैसे: महंत दिव्यगिरि जी महाराज" },
      { name: "speaker_en", label: "Speaker — English", type: "text", placeholder: "For example: Mahant Divyagiri Ji Maharaj" },
      { name: "description_hi", label: "Description — Hindi", type: "lines", help: "One paragraph per line." },
      { name: "description_en", label: "Description — English", type: "lines", help: "One paragraph per line." },
      {
        name: "platform",
        label: "Platform",
        type: "select",
        options: [
          { value: "youtube", label: "YouTube Live" },
          { value: "facebook", label: "Facebook Live" },
          { value: "external", label: "External stream" },
        ],
      },
      { name: "stream_url", label: "Public stream URL", type: "url", placeholder: "https://www.youtube.com/watch?v=…", help: "Public YouTube watch/live/embed link, Facebook live link or direct video URL. Private stream keys are rejected. The preview below updates as you type." },
      { name: "stream_id", label: "Stream / video ID", type: "text", help: "Optional for YouTube. An 11-character video ID is accepted. If the thumbnail is left blank, YouTube's public thumbnail is used automatically." },
      { name: "thumbnail_url", label: "Thumbnail", type: "image", placeholder: "Upload an image", help: "Optional custom thumbnail. Otherwise YouTube's public thumbnail is used." },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: [
          { value: "scheduled", label: "Scheduled" },
          { value: "live", label: "Live now" },
          { value: "ended", label: "Ended" },
        ],
        help: "The homepage shows a live player only when Status is Live now and Published is ON. Set Ended after the broadcast so it moves to previous recordings.",
      },
      { name: "scheduled_at", label: "Scheduled date & time", type: "datetime", help: "Local date and time in India. Required for scheduled sessions." },
      { name: "recording_url", label: "Recording URL", type: "url", placeholder: "https://www.youtube.com/watch?v=…", help: "Public recording link shown with past sessions." },
      { name: "sort_order", label: "Sort order", type: "number", help: "Lower numbers appear first." },
      { name: "published", label: "Published", type: "boolean", help: "Drafts stay hidden from the public website." },
    ],
    supportsCreate: true,
    supportsDelete: true,
    ownership: true,
  },
  {
    key: "mahant_profiles",
    table: "mahant_profiles",
    label: "Mahant Profiles",
    singular: "Mahant profile",
    description:
      "Manage spiritual leader profile pages: Bramhaleen Shiv Giri Ji and Mahant Divyagiri Ji.",
    listFields: [
      { name: "title_hi", label: "Title — Hindi" },
      { name: "title_en", label: "Title — English" },
      { name: "slug", label: "Slug" },
      { name: "published", label: "Published" },
    ],
    fields: [
      { name: "slug", label: "URL slug", type: "text", required: true, placeholder: "mahant-ji" },
      { name: "title_hi", label: "Title — Hindi", type: "text", required: true },
      { name: "title_en", label: "Title — English", type: "text", required: true },
      { name: "subtitle_hi", label: "Subtitle — Hindi", type: "text" },
      { name: "subtitle_en", label: "Subtitle — English", type: "text" },
      { name: "body_hi", label: "Body — Hindi", type: "lines", help: "One paragraph per line." },
      { name: "body_en", label: "Body — English", type: "lines", help: "One paragraph per line." },
      { name: "image", label: "Image", type: "image", placeholder: "Upload a photo", help: "Upload an authentic photograph. Leave blank to show no image." },
      { name: "image_alt_hi", label: "Image alt — Hindi", type: "text" },
      { name: "image_alt_en", label: "Image alt — English", type: "text" },
      { name: "cta_label_hi", label: "CTA label — Hindi", type: "text" },
      { name: "cta_label_en", label: "CTA label — English", type: "text" },
      { name: "cta_href_hi", label: "CTA href — Hindi", type: "text", placeholder: "/contact" },
      { name: "cta_href_en", label: "CTA href — English", type: "text", placeholder: "/contact" },
      { name: "sort_order", label: "Sort order", type: "number", help: "Lower numbers appear first." },
      { name: "published", label: "Published", type: "boolean" },
    ],
    supportsCreate: true,
    supportsDelete: true,
    ownership: true,
  },
  {
    key: "temples",
    table: "temples",
    label: "Temples",
    singular: "Temple",
    description:
      "Manage the sacred temples within the Ashram campus shown on the Temples page.",
    listFields: [
      { name: "name_hi", label: "Name — Hindi" },
      { name: "name_en", label: "Name — English" },
      { name: "slug", label: "Slug" },
      { name: "is_main", label: "Main temple" },
      { name: "published", label: "Published" },
    ],
    fields: [
      { name: "slug", label: "URL slug", type: "text", required: true, placeholder: "baba-bhuthnath-darbar" },
      { name: "name_hi", label: "Name — Hindi", type: "text", required: true },
      { name: "name_en", label: "Name — English", type: "text", required: true },
      { name: "category_hi", label: "Category — Hindi", type: "text" },
      { name: "category_en", label: "Category — English", type: "text" },
      { name: "description_hi", label: "Description — Hindi", type: "lines", help: "One paragraph per line." },
      { name: "description_en", label: "Description — English", type: "lines", help: "One paragraph per line." },
      { name: "darshan_hi", label: "Darshan timing — Hindi", type: "text" },
      { name: "darshan_en", label: "Darshan timing — English", type: "text" },
      { name: "aarti_hi", label: "Aarti timing — Hindi", type: "text" },
      { name: "aarti_en", label: "Aarti timing — English", type: "text" },
      { name: "image", label: "Image", type: "image", placeholder: "Upload a photo", help: "Upload an authentic photograph. Leave blank to show no image." },
      { name: "image_alt_hi", label: "Image alt — Hindi", type: "text" },
      { name: "image_alt_en", label: "Image alt — English", type: "text" },
      { name: "is_main", label: "Main temple", type: "boolean" },
      { name: "sort_order", label: "Sort order", type: "number", help: "Lower numbers appear first." },
      { name: "published", label: "Published", type: "boolean" },
    ],
    supportsCreate: true,
    supportsDelete: true,
    ownership: true,
  },
  {
    key: "donations",
    table: "donations",
    label: "Donations & Seva",
    singular: "Donation purpose",
    description:
      "Manage donation purposes and seva opportunities shown on the Donation & Seva page.",
    listFields: [
      { name: "title_hi", label: "Title — Hindi" },
      { name: "title_en", label: "Title — English" },
      { name: "slug", label: "Slug" },
      { name: "published", label: "Published" },
    ],
    fields: [
      { name: "slug", label: "URL slug", type: "text", required: true, placeholder: "bhandara-annadan" },
      { name: "title_hi", label: "Title — Hindi", type: "text", required: true },
      { name: "title_en", label: "Title — English", type: "text", required: true },
      { name: "category_hi", label: "Category — Hindi", type: "text", placeholder: "भंडारा, अन्नदान, सेवा" },
      { name: "category_en", label: "Category — English", type: "text", placeholder: "Bhandara, Annadan, Seva" },
      { name: "description_hi", label: "Description — Hindi", type: "lines", help: "One paragraph per line." },
      { name: "description_en", label: "Description — English", type: "lines", help: "One paragraph per line." },
      { name: "cta_label_hi", label: "CTA label — Hindi", type: "text" },
      { name: "cta_label_en", label: "CTA label — English", type: "text" },
      { name: "cta_href_hi", label: "CTA href — Hindi", type: "text", placeholder: "/contact" },
      { name: "cta_href_en", label: "CTA href — English", type: "text", placeholder: "/contact" },
      { name: "image", label: "Image", type: "image", placeholder: "Upload a photo", help: "Upload an authentic photograph. Leave blank to show no image." },
      { name: "sort_order", label: "Sort order", type: "number", help: "Lower numbers appear first." },
      { name: "published", label: "Published", type: "boolean" },
    ],
    supportsCreate: true,
    supportsDelete: true,
    ownership: true,
  },
  {
    key: "about",
    table: "about_content",
    label: "About Page",
    singular: "About section",
    description:
      "Manage About page sections (intro, mission, vision, significance). Publish a row to display it on the About page.",
    listFields: [
      { name: "section_key", label: "Section" },
      { name: "title_hi", label: "Title — Hindi" },
      { name: "title_en", label: "Title — English" },
      { name: "published", label: "Published" },
    ],
    fields: [
      { name: "section_key", label: "Section key", type: "text", required: true, placeholder: "intro, mission, vision, significance" },
      { name: "title_hi", label: "Title — Hindi", type: "text" },
      { name: "title_en", label: "Title — English", type: "text" },
      { name: "subtitle_hi", label: "Subtitle — Hindi", type: "text" },
      { name: "subtitle_en", label: "Subtitle — English", type: "text" },
      { name: "body_hi", label: "Body — Hindi", type: "lines", help: "One paragraph per line." },
      { name: "body_en", label: "Body — English", type: "lines", help: "One paragraph per line." },
      { name: "image", label: "Image", type: "image", placeholder: "Upload a photo", help: "Upload an authentic photograph. Leave blank to show no image." },
      { name: "image_alt_hi", label: "Image alt — Hindi", type: "text" },
      { name: "image_alt_en", label: "Image alt — English", type: "text" },
      { name: "image_caption_hi", label: "Image caption — Hindi", type: "text" },
      { name: "image_caption_en", label: "Image caption — English", type: "text" },
      { name: "sort_order", label: "Sort order", type: "number", help: "Lower numbers appear first." },
      { name: "published", label: "Published", type: "boolean" },
    ],
    supportsCreate: true,
    supportsDelete: true,
    ownership: true,
  },
  {
    key:"seva_requests", table:"seva_requests", label:"Puja & Seva Requests", singular:"Seva request",
    description:"Review requests, call the devotee and assign an agreed date and time in India. Visitors can check the decision using their private reference. No message is sent automatically.",
    supportsCreate:false, supportsDelete:false,
    listFields:[
      {name:"name",label:"Name"}, {name:"category",label:"Category"}, {name:"interest",label:"Service"},
      {name:"preferred_day",label:"Requested"}, {name:"scheduled_at",label:"Confirmed (IST)"}, {name:"status",label:"Status"},
    ],
    fields:[
      {name:"id",label:"Private reference",type:"text",readOnly:true,wide:true},
      {name:"name",label:"Name",type:"text",readOnly:true},
      {name:"phone",label:"Mobile",type:"text",readOnly:true},
      {name:"category",label:"Category",type:"text",readOnly:true},
      {name:"interest",label:"Service",type:"text",readOnly:true},
      {name:"preferred_day",label:"Preferred date",type:"text",readOnly:true},
      {name:"preferred_period",label:"Preferred time (IST)",type:"text",readOnly:true},
      {name:"language",label:"Language",type:"text",readOnly:true},
      {name:"sankalp_name",label:"Sankalp name",type:"text",readOnly:true},
      {name:"gotra",label:"Gotra",type:"text",readOnly:true},
      {name:"sankalp",label:"Sankalp intention",type:"textarea",readOnly:true},
      {name:"details",label:"Request details",type:"textarea",readOnly:true},
      {name:"status",label:"Decision",type:"select",options:[
        {value:"pending",label:"Pending review"}, {value:"scheduled",label:"Approve and schedule"},
        {value:"declined",label:"Decline"}, {value:"cancelled",label:"Cancel"},
        {value:"completed",label:"Completed"},
      ]},
      {name:"scheduled_at",label:"Agreed appointment (IST)",type:"datetime",help:"Choose a future time for approval. Cancelling, declining or returning to pending clears the appointment."},
      {name:"visitor_note",label:"Message visible to the devotee",type:"textarea",help:"Up to 400 characters. Do not include private ritual or contact details."},
    ],
  },
  {
    key: "event_registrations", table: "event_registrations",
    label: "Event Registrations", singular: "Registration request",
    description: "Contact the devotee by phone to confirm or cancel. Changing the status does not send a message.",
    supportsCreate: false, supportsDelete: false,
    listFields: [
      {name:"programme", label:"Programme"}, {name:"event_day", label:"Date"}, {name:"name", label:"Devotee"},
      {name:"guests", label:"People"}, {name:"status", label:"Status"},
    ],
    fields: [
      {name:"programme", label:"Programme", type:"text", readOnly:true, wide:true},
      {name:"event_day", label:"Programme date", type:"text", readOnly:true},
      {name:"name", label:"Devotee", type:"text", readOnly:true},
      {name:"phone", label:"Phone", type:"text", readOnly:true},
      {name:"guests", label:"Total people", type:"number", readOnly:true},
      {name:"language", label:"Language", type:"text", readOnly:true},
      {name:"status", label:"Status", type:"select", options:[
        {value:"pending",label:"Pending"}, {value:"confirmed",label:"Confirmed"}, {value:"cancelled",label:"Cancelled"},
      ]},
    ],
  },
  {
    key: "contact_messages",
    table: "contact_messages",
    label: "Contact Messages",
    singular: "Contact message",
    description:
      "Messages submitted through the public contact form. Update status as you review them.",
    listFields: [
      { name: "name", label: "Name" },
      { name: "subject", label: "Subject" },
      { name: "email", label: "Email" },
      { name: "status", label: "Status" },
    ],
    fields: [
      { name: "name", label: "Name", type: "text", readOnly: true },
      { name: "email", label: "Email", type: "email", readOnly: true },
      { name: "phone", label: "Phone", type: "text", readOnly: true },
      { name: "subject", label: "Subject", type: "text", readOnly: true },
      { name: "message", label: "Message", type: "textarea", readOnly: true, wide: true },
      { name: "language", label: "Language", type: "text", readOnly: true },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: [
          { value: "new", label: "New" },
          { value: "read", label: "Read" },
          { value: "archived", label: "Archived" },
        ],
      },
    ],
    supportsCreate: false,
    supportsDelete: false,
  },
  {
    key: "donation_inquiries",
    table: "donation_inquiries",
    label: "Donation Inquiries",
    singular: "Donation inquiry",
    description:
      "Seva and donation enquiries submitted through the Donate page. Match payer, amount and UTR against the bank statement. Verification is permanent and releases the receipt.",
    listFields: [
      { name: "name", label: "Name" },
      { name: "amount", label: "INR" },
      { name: "utr", label: "UTR" },
      { name: "email", label: "Email" },
      { name: "status", label: "Status" },
    ],
    fields: [
      { name: "amount", label: "Amount (INR)", type: "number", readOnly: true },
      { name: "payment_method", label: "Payment method", type: "text", readOnly: true },
      { name: "utr", label: "UTR", type: "text", readOnly: true },
      { name: "receipt_number", label: "Verified receipt", type: "text", readOnly: true },
      { name: "name", label: "Name", type: "text", readOnly: true },
      { name: "email", label: "Email", type: "email", readOnly: true },
      { name: "phone", label: "Phone", type: "text", readOnly: true },
      { name: "purpose", label: "Purpose", type: "text", readOnly: true },
      { name: "message", label: "Message", type: "textarea", readOnly: true, wide: true },
      { name: "language", label: "Language", type: "text", readOnly: true },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: [
          { value: "new", label: "Pending verification" },
          { value: "read", label: "Read" },
          { value: "verified", label: "Verified against bank statement — issue receipt" },
          { value: "rejected", label: "Payment could not be matched" },
          { value: "archived", label: "Archived" },
        ],
      },
    ],
    supportsCreate: false,
    supportsDelete: false,
  },
];

export function getCollection(key: string): AdminCollection | undefined {
  return collections.find((collection) => collection.key === key);
}

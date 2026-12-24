// Menus, footer links and photo credits shared by every public page.
import { DEV_AUTH } from "@/lib/auth/dev";

// While real sign-up is not connected, local development uses the test sign-in.
export const SIGN_IN = DEV_AUTH ? "/dev/login" : "/auth/sign-in";
export const SIGN_UP = DEV_AUTH ? "/dev/login" : "/auth/sign-up";

export type MenuLink = { href: string; label: string; text?: string };
export type MenuGroup = { label: string; links: MenuLink[]; more?: MenuLink[] };

export const PRODUCT_MENU: MenuGroup = {
  label: "Product",
  links: [
    { href: "/features#members", label: "Members", text: "Profiles, plans and history in one place" },
    { href: "/features#payments", label: "Payments and receipts", text: "Cash, UPI, card and part payments" },
    { href: "/features#attendance", label: "Attendance", text: "Tap a seat to mark someone present" },
    { href: "/features#follow-ups", label: "WhatsApp follow-ups", text: "Who is due, with the message ready" },
    { href: "/features#reports", label: "Reports and Excel", text: "Income, expenses and busy hours" },
    { href: "/features#team", label: "Team and roles", text: "Front desk and trainers see only their part" },
    { href: "/features#member-app", label: "Member app", text: "Days left, visits and workouts on their phone" },
  ],
  more: [
    { href: "/features", label: "All features" },
    { href: "/pricing", label: "Pricing" },
    { href: "/changelog", label: "What's new" },
  ],
};

export const SOLUTIONS_MENU: MenuGroup = {
  label: "Solutions",
  links: [
    { href: "/solutions#strength", label: "Strength gyms", text: "Busy floors and monthly plans" },
    { href: "/solutions#boxing", label: "Boxing and MMA", text: "Batches, classes and fees" },
    { href: "/solutions#trainers", label: "Personal trainers", text: "Clients, sessions and progress" },
    { href: "/solutions#studios", label: "Yoga and studios", text: "Small groups, simple billing" },
    { href: "/solutions#chains", label: "Gyms with branches", text: "Every branch from one sign-in" },
    { href: "/solutions#new", label: "New gyms", text: "Start right from the first member" },
  ],
  more: [{ href: "/solutions", label: "All solutions" }],
};

export const RESOURCES_MENU: MenuGroup = {
  label: "Resources",
  links: [
    { href: "/help", label: "Help centre", text: "Answers to common questions" },
    { href: "/changelog", label: "What's new", text: "Every change, newest first" },
    { href: "/about", label: "Our story", text: "Why we built Tallyo" },
    { href: "/contact", label: "Contact", text: "Talk to a person" },
  ],
};

export const MENUS = [PRODUCT_MENU, SOLUTIONS_MENU, RESOURCES_MENU];

export const FOOTER: MenuGroup[] = [
  { label: "Product", links: [...PRODUCT_MENU.links.map(({ href, label }) => ({ href, label })), { href: "/pricing", label: "Pricing" }] },
  { label: "Solutions", links: SOLUTIONS_MENU.links.map(({ href, label }) => ({ href, label })) },
  {
    label: "Resources",
    links: [
      { href: "/help", label: "Help centre" },
      { href: "/changelog", label: "What's new" },
      { href: "/about", label: "Our story" },
      { href: "/contact", label: "Contact" },
      { href: "/credits", label: "Photo credits" },
    ],
  },
];

export const LEGAL: MenuLink[] = [
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
];

/** Free photos (Unsplash License: free to use, no permission needed). Credited on /credits. */
export const PHOTOS = {
  floor: { src: "/images/gyms/floor.jpg", alt: "A gym floor with treadmills and strength machines", by: "Palak Pitroda", profile: "https://unsplash.com/@palak_pitroda", page: "https://unsplash.com/photos/EC4mdytpvmk" },
  coach: { src: "/images/gyms/coach.jpg", alt: "A coach and a member writing a training plan together", by: "Vitaly Gariev", profile: "https://unsplash.com/@silverkblack", page: "https://unsplash.com/photos/6ESp0qoio_I" },
  coachIndia: { src: "/images/gyms/coach-india.jpg", alt: "A trainer correcting a member's dumbbell form", by: "maxhome fitness", profile: "https://unsplash.com/@maxhomefitness_9252382_sink", page: "https://unsplash.com/photos/wSUlQl8HPYc" },
  pressIndia: { src: "/images/gyms/press-india.jpg", alt: "A man training on a shoulder press machine", by: "Gyan Shahane", profile: "https://unsplash.com/@gyanoba", page: "https://unsplash.com/photos/53JXtipb4-A" },
  boxing: { src: "/images/gyms/boxing.jpg", alt: "A woman boxing in a gym with posters on the wall", by: "Anastase Maragos", profile: "https://unsplash.com/@visualsbyroyalz", page: "https://unsplash.com/photos/IXMERRfOhog" },
  cardio: { src: "/images/gyms/cardio.jpg", alt: "A bright studio with treadmills by large windows", by: "Aalo Lens", profile: "https://unsplash.com/@aalolens", page: "https://unsplash.com/photos/uYnHRrm63uo" },
  barbell: { src: "/images/gyms/barbell.jpg", alt: "Hands gripping a loaded barbell on a gym floor", by: "Victor Freitas", profile: "https://unsplash.com/@victorfreitas", page: "https://unsplash.com/photos/hOuJYX2K5DA" },
  liftTrainer: { src: "/images/gyms/lift-trainer.jpg", alt: "A trainer watching a member deadlift", by: "Vitaly Gariev", profile: "https://unsplash.com/@silverkblack", page: "https://unsplash.com/photos/rD0poLlu57M" },
  groupClass: { src: "/images/gyms/group-class.jpg", alt: "A group fitness class training with resistance bands", by: "Geert Pieters", profile: "https://unsplash.com/@shotsbywolf", page: "https://unsplash.com/photos/3RnkZpDqsEI" },
  yoga: { src: "/images/gyms/yoga.jpg", alt: "A yoga class holding warrior pose in a bright studio", by: "Vitaly Gariev", profile: "https://unsplash.com/@silverkblack", page: "https://unsplash.com/photos/LtI8XZBlQvw" },
  dumbbells: { src: "/images/gyms/dumbbells.jpg", alt: "A long rack of heavy dumbbells", by: "Palak Pitroda", profile: "https://unsplash.com/@palak_pitroda", page: "https://unsplash.com/photos/8MCy6GeU490" },
  womanBarbell: { src: "/images/gyms/woman-barbell.jpg", alt: "A woman curling a barbell in a gym", by: "Gursimrat Ganda", profile: "https://unsplash.com/@gurysimrat", page: "https://unsplash.com/photos/TT042bOytlU" },
  interior: { src: "/images/gyms/interior.jpg", alt: "A wide gym floor full of benches, racks and machines", by: "Ambitious Studio | Rick Barrett", profile: "https://unsplash.com/@weareambitious", page: "https://unsplash.com/photos/1RNQ11ZODJM" },
  punchingBag: { src: "/images/gyms/punching-bag.jpg", alt: "A fighter training on a heavy bag", by: "Anastase Maragos", profile: "https://unsplash.com/@visualsbyroyalz", page: "https://unsplash.com/photos/W9lvjLgjtJk" },
  nightGym: { src: "/images/gyms/night-gym.jpg", alt: "A dark gym lit by strip lights", by: "Salman Sidheek", profile: "https://unsplash.com/@salman_sidheek", page: "https://unsplash.com/photos/ER28K86K4Ho" },
  ropes: { src: "/images/gyms/ropes.jpg", alt: "A member training with battle ropes beside a coach", by: "Vitaly Gariev", profile: "https://unsplash.com/@silverkblack", page: "https://unsplash.com/photos/Y3LhJWNjv0M" },
  kettlebells: { src: "/images/gyms/kettlebells.jpg", alt: "Rows of black kettlebells on a gym floor", by: "Heidi Erickson", profile: "https://unsplash.com/@herickson7", page: "https://unsplash.com/photos/CPSjcuuV8E8" },
} as const;

export type PhotoKey = keyof typeof PHOTOS;

# Gym product and UI research

## Market (from earlier research, 23 Dec 2026)

- India: many low-cost gym tools (GymXBook from ₹599, CoachFit ₹299/month, Gymzee, MyGymDesk, GymNavigo). WhatsApp renewal reminders are table stakes; some charge extra for them.
- UK and US: class and membership tools (ClassForKids, Jackrabbit, iClassPro, Sawyer) at £35–£70 or $49–$300 a month, plus payment fees.
- The real competitor for a small gym is a paper register and the owner's own WhatsApp.

What Tallyo must do better: set up in minutes, show who owes money and who is expiring, take attendance in one tap, include WhatsApp messages.

## UI references (Mobbin)

| Pattern | Reference | Use in Tallyo |
|---|---|---|
| Dark sidebar, KPI cards, charts and lists below | [Bonsai home](https://mobbin.com/screens/9dbc0ed6-9784-4448-a3f5-a920a2f4b3d1) | Dashboard layout |
| Admin console with grouped navigation | [Dropbox admin](https://mobbin.com/screens/c56e4647-56b5-4bd4-b8ce-e54da14659d0) | Sidebar groups: Daily, People, Money |
| Member counts above a member table | [Canva usage report](https://mobbin.com/screens/fe41f8b2-054f-4bf1-9058-ada71acbb093), [Productboard members](https://mobbin.com/screens/4953ab64-c652-4d95-a243-4eb3d047e8f8) | Members page header |
| Seat map with a key and one-tap seats | [Booking.com seat selection](https://mobbin.com/screens/f7e007ec-891e-4b63-9825-f9d69828ef53) | Attendance grid: tile per member, initials, key for present / absent / expired |

Dribbble blocks automated browsing, so references come from Mobbin. Searches to try by hand on Dribbble: `gym dashboard`, `fitness admin panel`, `attendance app`, `seat selection`.

## Design rules for Tallyo

- Desktop: dark slate sidebar with the gym name and switcher, light content area, max width 6xl.
- Mobile: top bar plus bottom tabs (Home, Members, Attendance, More). Touch targets at least 44 px.
- Accent emerald for actions and "present"; amber for "due soon"; red for "expired or overdue".
- Every list has search, an empty state and a count. Numbers use Indian formatting (₹1,20,000).
- Attendance: grid of tiles sized for a thumb, sorted by name, one tap toggles present, counts at the top, filter by status, date picker.

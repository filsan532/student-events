# PRD: Student Events Finder

## 1. Overview
Student Events Finder is a simple web app where students in Helsinki can find student events in one place: parties, sitsit, appros, sports events and other activities. Users filter events by date, type, price and location, open an event to see the details, and save the events they want to attend.

**Why:** Student events are announced across Instagram, Telegram groups, association websites and posters. Students miss events they would have liked, and it's hard to see what's happening this week. Student Events Finder gathers the events into one list.

## 2. Target users
| User | Problem | Expected value |
|---|---|---|
| Students (primary), especially new and international students | Don't know which events exist or where they are announced | One place to see what's happening |
| Students with busy schedules (work, studies) | Need to quickly find events that fit their time and budget | Fast filtering by date and price |

## 3. Features

### Must-have (MVP)
1. **Event list**: shows upcoming events as cards (name, date and time, location, price, event type), sorted by date.
2. **Filters**: date (today / this week / this month), event type (party, sitsit, sports, culture, other), max price, and "open to all students" only.
3. **Event detail page**: description, date and time, location, price, organizer, who can join, and a link to tickets or sign-up.
4. **My events**: save/remove events with a button; view saved events on one page.

### Optional (if time allows)
- Search by event name or organizer
- Map view of event locations
- "Add to calendar" button
- Highlight events happening today

### Out of scope
- Selling tickets, user accounts, organizers posting their own events, real-time data from other sites

## 4. Main user flow
1. User opens Student Events Finder → sees upcoming events sorted by date.
2. User sets filters (date, type, max price, open to all).
3. Results update to show only matching events.
4. User opens an event → reads the details.
5. User saves the event to My events, or goes back to the list.
6. User opens My events to see all saved events and their sign-up links.

## 5. Inputs, outputs and rules
**Inputs:** date filter (dropdown), event type (dropdown), max price (€), "open to all" (checkbox), save/remove clicks.

**Outputs:** filtered event list, event detail page, My events list.

**Rules:**
- Past events are not shown.
- An event is shown only if it matches every selected filter; price ≤ max price.
- Empty filters mean "show all upcoming events".
- If no event matches, show "No events found, try changing your filters".
- Saved events are kept in the browser (localStorage), so they survive a page refresh.

## 6. Design and technical needs
- Web app: HTML, CSS and JavaScript (no backend needed).
- Event data: 15–20 example events stored in an `events.js` file (sample data, not live).
- Clean, mobile-friendly layout: filter bar on top, event cards in a list or grid.
- Built with an AI coding assistant during the workshop.

## 7. Success test (acceptance criteria)
- [ ] The app opens and shows upcoming sample events sorted by date.
- [ ] Choosing "This week" shows only events in the next 7 days.
- [ ] Choosing type "Party" shows only parties.
- [ ] Setting max price = 10 € hides every event priced over 10 €.
- [ ] Combining filters works (e.g. this week + party + max 10 €).
- [ ] No matches shows the "No events found" message.
- [ ] Clicking an event opens its detail page with all fields filled.
- [ ] A saved event appears in My events and is still there after refreshing.
- [ ] Removing an event from My events works.

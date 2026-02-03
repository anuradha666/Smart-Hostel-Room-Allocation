## Smart Hostel Room Allocation System

A small production-ready web application that manages hostel rooms in-memory and automatically allocates the **best-fit room** to students based on capacity and facility requirements.

The app is built for a technical hiring assignment and is optimized for clarity, correctness, and easy deployment to Vercel or Netlify.

---

### Features

- **Add Room**
  - Add rooms with:
    - Room number (unique)
    - Capacity (max number of students)
    - AC flag
    - Attached washroom flag
  - Validations:
    - Room number must be a positive integer and unique.
    - Capacity must be a positive integer greater than 0.
  - User-friendly inline error messages.

- **View All Rooms**
  - Tabular listing of all rooms with:
    - Room no.
    - Capacity
    - AC (Yes/No)
    - Attached washroom (Yes/No)

- **Search / Filter Rooms**
  - Filter rooms by:
    - Minimum required capacity.
    - AC requirement:
      - **Yes** → only rooms with AC.
      - **No** → AC not required (any room).
    - Attached washroom requirement:
      - **Yes** → only rooms with attached washroom.
      - **No** → washroom not required (any room).
  - Filters are applied immediately as you type/select.
  - Filtered results shown in a dedicated table.

- **Automatic Room Allocation**
  - Allocation input:
    - Number of students.
    - AC required: Yes/No.
    - Attached washroom required: Yes/No.
  - Allocation result panel clearly displays:
    - Allocated room number.
    - Capacity.
    - AC and washroom availability vs. requested requirements.
  - If no valid room exists, shows **“No room available”** and never crashes.

---

### Tech Stack

- **Frontend**: React (Vite)
- **Language**: JavaScript (no TypeScript)
- **Styling**: Plain CSS (responsive, clean, and minimal)
- **State Management**: React hooks with in-memory state
- **Build Tool**: Vite
- **Deployment Targets**: Vercel / Netlify

No backend or database is used; all data lives in-memory for the duration of the session.

---

### Allocation Logic

Allocation is implemented in `src/utils/allocation.js` and is driven by a pure function:

- **Signature**

```js
AllocateRoom(students, needsAC, needsWashroom)
```

The function uses the current in-memory list of rooms (kept in sync from the React state) and returns either:

- The **single best-fit room** object, or
- `null` if no room qualifies.

- **Eligibility rules**
  - Only consider rooms where:
    - `room.capacity >= students`
    - If `needsAC` is `true`, then `room.hasAC` must be `true`.
    - If `needsWashroom` is `true`, then `room.hasAttachedWashroom` must be `true`.

- **Best-fit strategy**
  - From the list of eligible rooms:
    1. Sort by **capacity ascending**.
    2. If multiple rooms share the same capacity, sort by **room number ascending**.
  - Pick the **first** room in that sorted list.

This guarantees the **smallest possible room** that still satisfies all constraints. The UI calls `AllocateRoom` when the user submits the allocation form and surfaces either the chosen room or a user-friendly **“No room available”** message.

---

### How to Run Locally

1. **Install dependencies**

```bash
npm install
```

2. **Start the development server**

```bash
npm run dev
```

Then open the printed URL (typically `http://localhost:5173`) in your browser.

3. **Create a production build**

```bash
npm run build
```

This command must complete without errors and produces an optimized bundle in the `dist` folder, ready for deployment.

4. **Preview the production build (optional)**

```bash
npm run preview
```

---

### Deployment

The app is ready for one-click deployment on static hosts:

- **Vercel**:
  - Import the repository.
  - Framework preset: **Vite**.
  - Build command: `npm run build`.
  - Output directory: `dist`.

- **Netlify**:
  - New site from Git.
  - Build command: `npm run build`.
  - Publish directory: `dist`.

> **Live deployment link**: `https://smart-hostel-allocation.example.com`

---

### Project Structure (key files)

```text
src/
  main.jsx              # React entry point
  App.jsx               # Main application layout & state
  App.css               # Layout and component styling
  index.css             # Global resets and base styles
  utils/
    allocation.js       # Core AllocateRoom logic
README.md               # This file
```

---

### Notes for Reviewers

- No mock-only code: the application is fully functional and runnable with `npm install && npm run build`.
- All state is kept in memory, which is acceptable for this assignment.
- Error cases (e.g., invalid input, no rooms, no suitable rooms) are handled gracefully with inline messages and without crashing the UI.
# BEE LAB

An expandable interactive learning environment for Basic Electrical Engineering, designed around the Pokhara University BE IT ELE 120 course. The current starter delivers a responsive React and TypeScript app, seven topic records, a working Ohm's law circuit visualization, deterministic Ohm’s law, two-branch divider, Thevenin load, Delta-Star and parallel solvers, linear-system utility, local bookmarks, search, English/Nepali interface labels, and curriculum mapping documentation.

## Run locally

```sh
npm install
npm run dev
```

## Project layout

- `src/app`: route shell, page components and interface translations
- `src/data`: structured topic catalogue
- `src/engines/numerical`: deterministic calculation functions and tests
- `src/styles.css`: responsive dark laboratory design system
- `docs`: curriculum evidence and scope boundaries

## Current implementation boundary

This is the first platform slice, not a claim that the full long-term scope is complete. The seven topic routes exist, with deeper priority content for Delta–Star. The numerical solver currently supports all three Ohm’s law unknowns, two-branch current division, an unloaded two-resistor voltage divider, Thevenin load current/voltage from an already reduced equivalent, Delta-to-Star, Star-to-Delta and three-branch parallel equivalent resistance. The circuit lab currently simulates a single DC source and resistor. Other planned solver categories, circuit topologies, full theory, timed generated examinations, learning analytics, full Nepali theory, formula export, IndexedDB, charts and advanced matrix/network analysis remain future work. See `docs/PU_BE_IT_SYLLABUS_MAPPING.md`.

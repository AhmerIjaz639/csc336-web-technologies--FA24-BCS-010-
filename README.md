# CSC336 Web Technologies

### Coursework portfolio · Fall 2026

A collection of assignments, labs, exam work, and practice projects exploring
how websites are designed, built, and connected to real backend services.

> **Learning focus:** Start with semantic HTML and responsive layouts, add
> interactive JavaScript, then move into Express, databases, REST APIs, and
> authentication. Each folder has its own instructions and source files.

## Explore the repository

| Work | What you will find |
|---|---|
| [Assignment 1](./assignment-1/) | Personal CV webpage |
| [Assignment 2](./assignment-2/) | Static e-commerce storefront |
| [Assignment 3](./assignment-3/) | Interactive storefront with product browsing and a cart |
| [Assignment 4](./assignment-4/) | Express API, MongoDB catalog, account registration/login, and orders |
| [Lab 1](./lab-1/) | Semantic HTML foundations |
| [Lab 2](./lab-2/) | Responsive navigation and grid layout |
| [Lab 3](./lab-3/) | DOM interaction and event handling |
| [Lab 4](./lab-4/) | Express products endpoint and a page that fetches its data |
| [Midterm](./midterm/) | Midterm exam work |
| [Final Exam](./final-exam/) | Full Nike-inspired learning store with sessions, admin tools, and a JWT API |
| [Practice](./practice/) | Exercises and lecture examples |

## Highlights

- **Frontend:** semantic HTML, responsive CSS, accessible forms, and browser
  JavaScript.
- **Backend:** Node.js and Express routes, middleware, EJS templates, and JSON
  REST endpoints.
- **Data:** MongoDB and Mongoose models for products, users, and orders.
- **Security concepts:** password hashing, authentication, authorization,
  CSRF checks, validation, and server-side price verification are demonstrated
  in the projects that use them.
- **Learning-oriented:** examples are organized by assignment and lab, with
  setup steps in their folder READMEs.

## Run a project

Each project is self-contained. Open its README for prerequisites and details.

### Interactive storefront — Assignment 3

```powershell
cd assignment-3
npm install
npm start
```

### Database-backed store — Assignment 4

Start MongoDB, then run:

```powershell
cd assignment-4
npm install
npm run seed
npm start
```

### Products API exercise — Lab 4

```powershell
cd lab-4
npm install
npm start
```

Assignment 4 and Lab 4 use port `3000` and `3001` respectively by default.
The final-exam app also defaults to port `3000`; run one project at a time or
configure a different port if needed.

## Notes

- This repository is coursework and for learning purposes.
- The final-exam store is Nike-inspired, is not an official Nike website, and
  does not process payments.
- Never publish local demo credentials or development secrets. Use private,
  strong environment values outside local development.

# collection-management-system
This is a fullstack portable application for game collection management. It is designed to help keep track of a video game memorabilia collection and all adjacent items. The current iteration provides features like searching, editing, adding, and deleting records of physical copies of video games and consoles.

### Running the Application
To start the application download the zip from the latest release, extract, and run the .exe file. The application is fully self-contained, requires no additional set up, and runs fully offline. The data folder is created on first run and lives inside the extracted folder. The application also self-updates when prompted, checking for latest release, and installing it overwriting the old program files. Data files remain unchanged.

### Tech Stack
- **Frontend:** HTML, CSS, Bootstrap, JavaScript, jQuery.
- **Backend:** Node.js, Express.
- **Desktop:** Electron.
- **Database:** SQLite.

## Development
### Prerequisites
The following software is required to develop and run the application locally:
- Node.js – Version 24.x (includes npm).

### Installation
Clone and set up the repository:
```bash
git clone https://github.com/jayneen/collection-management-system.git
cd repo
npm install
```
Running in development
```bash
npm install
npm start        # or: npm run dev
```
Building the application
```bash
npm run dist
```
Releasing
Publish a GitHub release with a tag like v1.2.0. The workflow builds the app, zips it, and attaches CollectionManagementSystem.zip, which the in-app updater downloads.

## Known Limitations
- Does not support the modification of the entire database.
- Requires a Windows environment to run.

## Credits
### Developers
- Zane Swaims
- Evgeniia Nemynova

### Libraries and Frameworks
- [Node.js](https://nodejs.org/) — JavaScript runtime for the backend.
- [Electron](https://www.electronjs.org/) — Desktop shell that packages the app as a standalone Windows program.
- [Express](https://expressjs.com/) — Web framework for handling API routes and serving the frontend.
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) — Embedded SQLite database driver.
- [jQuery](https://jquery.com/) — DOM manipulation, event handling, and AJAX requests.
- [Bootstrap](https://getbootstrap.com/) — Responsive UI components and styling.
- [Bootswatch](https://bootswatch.com/) — Bootstrap themes and visual styling.
- [electron-builder](https://www.electron.build/) — Packages the app for distribution.
- [electronmon](https://github.com/catdad/electronmon) — Automatically reloads the app during development.

# TODO for iNotebook Backend Enhancements

## 1. Create Notebook Model
- [x] Create `models/Notebook.js` with schema: user (ref to User), name, description, date.

## 2. Update Notes Model
- [x] Update `models/Notes.js`: Change `user` ref to `notebook` (ref to Notebook).

## 3. Create Notebook Routes
- [x] Create `routes/notebook.js`: Routes for creating, fetching, updating, deleting notebooks, all using fetchuser middleware.

## 4. Update Notes Routes
- [x] Update `routes/notes.js`: Modify routes to work with notebook ID (e.g., addnote requires notebook ID, fetchallnotes fetches notes for user's notebooks).

## 5. Update Main App
- [x] Update `index.js`: Add `/api/notebooks` route.

## 6. Test the Server
- [x] Run the server and test authentication for notebooks and notes.

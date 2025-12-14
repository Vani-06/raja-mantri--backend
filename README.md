# Raja-Mantri-Chor-Sipahi Backend

A Node.js + Express backend for the classic game Raja-Mantri-Chor-Sipahi. 
Players can create/join rooms, get assigned roles, Mantri guesses the Chor, and scores are calculated. Testable via Postman.

## Technologies Used
- Node.js
- Express.js
- Sequelize (ORM)
- SQLite (database)
- UUID (for unique IDs)

## Project Structure

raja-mantri/
│
├─ src/
│  ├─ models/       # Sequelize models: Room.js, Player.js
│  ├─ routes/       # API routes: roomRoutes.js
│  └─ index.js      # Main server file
│
├─ database/
│  └─ sequelize.js  # Sequelize setup
├─ package.json
└─ README.md

## Installation & Setup

1. Clone the repository:
```bash
git clone <repo-url>
cd raja-mantri
npm install

---

### **Step 7: List API Endpoints**
Explain all the API routes. Example:

```markdown
## API Endpoints

### Create Room
POST /room/create
Body:
{
  "name": "Player1"
}

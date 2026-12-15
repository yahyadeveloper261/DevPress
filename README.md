# DevPress – MERN Stack Blogging Platform


 <p align="center">
  <strong>Share Ideas. Publish Stories. Connect with Writers.</strong>
</p>

## 🌐 Live Demo

[Open DevPress Live Website](https://devpress.balochyahya753.workers.dev)

<p align="center">
  A full-stack blogging platform where readers discover articles, authors publish content, and administrators manage the community.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/Node.js-Backend-339933?logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express.js-Framework-black?logo=express" alt="Express.js" />
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-Styling-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
</p>


## About The Project

**DevPress** is a modern blogging platform developed using the MERN stack (MongoDB, Express.js, React.js, and Node.js).

It provides a complete blogging environment with role-based access control, allowing readers to explore content, authors to publish articles, and administrators to manage platform activities.
 
## Screenshots

DevPress is designed to provide a responsive experience across desktop and mobile devices.

### Desktop Screenshots

\<table>
\<tr>
\<td align="center" width="50%">

**Home Page**

\<img src="screenshots/desktop/home.png" width="100%"/>

\</td> \<td align="center" width="50%">

**Explore Page**

\<img src="screenshots/desktop/explore.png" width="100%"/>

\</td>
\</tr>
\<tr>
\<td align="center" width="50%">

**Login Page**

\<img src="screenshots/desktop/login.png" width="100%"/>

\</td>
\<td align="center" width="50%">

**Register Page**

\<img src="screenshots/desktop/register.png" width="100%"/>

\</td> \</tr> \<tr> \<td align="center" width="50%">

**Create Article**

\<img src="screenshots/desktop/createArticle.png" width="100%"/>

\</td>
\<td align="center" width="50%">

**Article Details**

\<img src="screenshots/desktop/postDetail.png" width="100%"/>

\</td>
\</tr>
\<tr>
\<td align="center" width="50%">

**Author Dashboard**

\<img src="screenshots/desktop/author-dashbaord.png" width="100%"/>

\</td>
\<td align="center" width="50%">

**Published Articles**

\<img src="screenshots/desktop/published.png" width="100%"/>

\</td> \</tr> \<tr> \<td align="center" width="50%">

**Bookmarks**

\<img src="screenshots/desktop/bookmarks.png" width="100%"/>

\</td>
\<td align="center" width="50%">

**Following**

\<img src="screenshots/desktop/following.png" width="100%"/>

\</td>
\</tr>
\</table>

### Mobile Screenshots

\<table>
\<tr>
\<td align="center" width="50%">

**Mobile Home**

\<img src="screenshots/mobile/home.m.png" width="100%"/>

\</td>
\<td align="center" width="50%">

**Mobile Feed**

\<img src="screenshots/mobile/feed.png" width="100%"/>

\</td>
\</tr>
\<tr>
\<td align="center" width="50%">

**Create Article**

\<img src="screenshots/mobile/createArticle.png" width="100%"/>

\</td>
\<td align="center" width="50%">

**Admin Dashboard**

\<img src="screenshots/mobile/admin.png" width="100%"/>

\</td> \</tr> \<tr> \<td align="center" width="50%">

**Bookmarks**

\<img src="screenshots/mobile/bookmark.png" width="100%"/>

\</td> \<td align="center" width="50%">

**Following**

\<img src="screenshots/mobile/following.png" width="100%"/>

\</td>
\</tr>
\</table>

## Features

### Authentication & Authorization

- 👤 User Registration and Login
- 🔑 JWT Authentication
- 🛡️ Role-Based Authorization
- 👥 Reader, Author and Admin Roles

### Blogging System

- ✍️ Create, Update and Delete Posts
- 🔍 Explore and Search Articles
- 🖼️ Image Upload with Cloudinary
- 📰 Personalized News Feed
- 📊 Author Dashboard

### Community & Interaction

- ❤️ Like and Unlike Posts
- 💬 Comments and Replies
- 🔖 Bookmark Articles
- 🤝 Follow and Unfollow Writers
- 🏆 Discover Top Writers

### Admin Dashboard

- 👥 Manage Users
- 🚫 Block and Delete Users
- 📝 Manage Posts
- 💬 Manage Comments
- 📊 Platform Statistics

## Tech Stack

| Technology   | Purpose                    |
| ------------ | -------------------------- |
| React.js     | Frontend UI                |
| Vite         | Development and Build Tool |
| Tailwind CSS | Styling                    |
| React Router | Client-side Routing        |
| Node.js      | Backend Runtime            |
| Express.js   | REST API                   |
| MongoDB      | Database                   |
| Mongoose     | Object Data Modeling       |
| JWT          | Authentication             |
| Cloudinary   | Image Storage              |

## Project Structure

## Project Structure

```text
devpress/
│
├── client/
│   ├── public/
│   ├── src/
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── scripts/
│   │   └── validations/
│   │
│   ├── .env.example
│   └── package.json
│
├── docs/
│   └── DevPress.postman_collection.json
│
├── screenshots/
│   ├── desktop/
│   │   ├── home.png
│   │   ├── explore.png
│   │   ├── login.png
│   │   ├── register.png
│   │   ├── createArticle.png
│   │   ├── postDetail.png
│   │   ├── author-dashboard.png
│   │   ├── published.png
│   │   ├── bookmarks.png
│   │   └── following.png
│   │
│   └── mobile/
│       ├── home.png
│       ├── feed.png
│       ├── createArticle.png
│       ├── admin.png
│       ├── bookmark.png
│       └── following.png
│
├── .gitignore
└── README.md
```

## Installation & Setup

### 1. Clone Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd devpress
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file using `.env.example` and configure your environment variables.

Start the backend:

```bash
npm run dev
```

Backend URL:

```text
https://observant-benevolence-production-376cfe60.up.railway.app
```

### 3. Frontend Setup

Open a new terminal:

```bash
cd client
npm install
```

Create a `.env` file using `.env.example`.

Start the frontend:

```bash
npm run dev
```

Frontend URL:

```text
https://devpress.balochyahya753.workers.dev
```

## Environment Variables

Configure the following environment files:

- Backend: `server/.env.example`
- Frontend: `client/.env.example`

Create your own `.env` files using these examples.

**Security Note:** Never commit actual `.env` files, API keys, database credentials, or secret tokens to GitHub.

## User Roles & Permissions

| Role   | Permissions                                                  |
| ------ | ------------------------------------------------------------ |
| Reader | Explore articles, like, comment, bookmark and follow writers |
| Author | Create, publish and manage own articles                      |
| Admin  | Manage users, posts and comments                             |

## Demo Accounts

Use the following accounts to test different user roles.

| Role   | Email              | Password     |
| ------ | ------------------ | ------------ |
| Reader | `reader@gmail.com` | `reader@123` |
| Author | `author1@gmail.com` | `author@123` |
| Admin  | `admin@gmail.com`  | `admin@123`  |

**Note:** Demo accounts will be activated after the database seed setup is completed. These are testing credentials only, not production credentials.

## API Documentation

DevPress provides REST APIs for authentication, posts, comments, likes, bookmarks, follows and administration.

**Postman Collection:** [DevPress_Postman_Collection.json](docs/DevPress_Postman_Collection.json)



**Public Postman Documentation:** Coming Soon

### Import Postman Collection

1. Open Postman.
2. Click the Import button.
3. Select `DevPress.postman_collection.json` from the `docs` folder.
4. Configure the `BASE_URL` variable.
5. Register or login to obtain an authentication token.
6. Start testing the APIs.

## Security

- JWT-based authentication
- Role-based access control
- Protected API routes
- Environment-based configuration
- Protected administrative operations

## Future Improvements

- [ ] Add project screenshots
- [ ] Add live demo link
- [ ] Publish Postman API documentation
- [ ] Activate demo testing accounts
- [ ] Add deployment instructions

## Author

**Muhammad Yahya**

MERN Stack Developer

---

\<p align="center">   If you find this project useful, consider giving it a star. \</p>

\<p align="center">   Built with ❤️ using the MERN Stack \</p>

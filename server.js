/**
 * Compliant SCIM 2.0 server using Basic Authentication.
 * Deploys seamlessly to Vercel, Heroku, or running locally with Node.js.
 */

const express = require('express');
const app = express();
app.use(express.json({ type: ['application/json', 'application/scim+json'] }));

const PORT = process.env.PORT || 3000;

// Configurable Credentials via environment variables or default properties
const CONFIG_USER = process.env.SCIM_USERNAME || "okta-scim-admin";
const CONFIG_PASS = process.env.SCIM_PASSWORD || "SuperSecretPassword2026!";

// In-Memory Database initialized with 10 generic unisex accounts
let users = [
  {
    "id": "scim-u-alex-1",
    "userName": "alex.river@example.com",
    "name": {
      "givenName": "Alex",
      "familyName": "River"
    },
    "active": true
  },
  {
    "id": "scim-u-taylor-2",
    "userName": "taylor.morgan@example.com",
    "name": {
      "givenName": "Taylor",
      "familyName": "Morgan"
    },
    "active": true
  },
  {
    "id": "scim-u-jordan-3",
    "userName": "jordan.lake@example.com",
    "name": {
      "givenName": "Jordan",
      "familyName": "Lake"
    },
    "active": true
  },
  {
    "id": "scim-u-casey-4",
    "userName": "casey.breeze@example.com",
    "name": {
      "givenName": "Casey",
      "familyName": "Breeze"
    },
    "active": true
  },
  {
    "id": "scim-u-jamie-5",
    "userName": "jamie.sky@example.com",
    "name": {
      "givenName": "Jamie",
      "familyName": "Sky"
    },
    "active": true
  },
  {
    "id": "scim-u-robin-6",
    "userName": "robin.glen@example.com",
    "name": {
      "givenName": "Robin",
      "familyName": "Glen"
    },
    "active": true
  },
  {
    "id": "scim-u-avery-7",
    "userName": "avery.vale@example.com",
    "name": {
      "givenName": "Avery",
      "familyName": "Vale"
    },
    "active": true
  },
  {
    "id": "scim-u-pat-8",
    "userName": "pat.solace@example.com",
    "name": {
      "givenName": "Pat",
      "familyName": "Solace"
    },
    "active": true
  },
  {
    "id": "scim-u-rowan-9",
    "userName": "rowan.brook@example.com",
    "name": {
      "givenName": "Rowan",
      "familyName": "Brook"
    },
    "active": true
  },
  {
    "id": "scim-u-morgan-10",
    "userName": "morgan.reed@example.com",
    "name": {
      "givenName": "Morgan",
      "familyName": "Reed"
    },
    "active": false
  }
];

// Basic Authentication Middleware
const basicAuthMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Basic ')) {
    return res.status(401).json({
      schemas: ["urn:ietf:params:scim:api:messages:2.0:Error"],
      detail: "Unauthorized Access. Missing Authorization parameters.",
      status: "401"
    });
  }

  const credentialsBase64 = authHeader.split(' ')[1];
  const credentials = Buffer.from(credentialsBase64, 'base64').toString('utf-8');
  const [username, password] = credentials.split(':');

  if (username === CONFIG_USER && password === CONFIG_PASS) {
    next();
  } else {
    return res.status(401).json({
      schemas: ["urn:ietf:params:scim:api:messages:2.0:Error"],
      detail: "Unauthorized Access. Invalid Basic Auth Credentials.",
      status: "401"
    });
  }
};

// Root index helper route
app.get('/', (req, res) => {
  res.send(`
    <html>
      <head>
        <title>SCIM 2.0 Server Sandbox</title>
        <style>
          body { font-family: sans-serif; background: #0f172a; color: #cbd5e1; padding: 2rem; max-width: 600px; margin: 0 auto; }
          h1 { color: #f8fafc; }
          code { background: #1e293b; padding: 2px 6px; border-radius: 4px; color: #38bdf8; font-family: monospace; }
        </style>
      </head>
      <body>
        <h1>SCIM 2.0 Identity Directory</h1>
        <p>Endpoint Base URL configured under path: <code>/scim/v2/Users</code></p>
        <p>Active Users: <strong>${users.length} accounts</strong></p>
      </body>
    </html>
  `);
});

// GET /scim/v2/Users
app.get('/scim/v2/Users', basicAuthMiddleware, (req, res) => {
  const filter = req.query.filter;
  let results = [...users];

  if (filter) {
    // Simple SCIM query filter parser: userName eq "value"
    const match = filter.match(/userName\s+eq\s+"([^"]+)"/i);
    if (match) {
      const emailQuery = match[1];
      results = users.filter(u => u.userName.toLowerCase() === emailQuery.toLowerCase());
    }
  }

  res.status(200).json({
    schemas: ["urn:ietf:params:scim:api:messages:2.0:ListResponse"],
    totalResults: results.length,
    startIndex: 1,
    itemsPerPage: results.length,
    Resources: results.map(u => ({
      schemas: ["urn:ietf:params:scim:schemas:core:2.0:User"],
      id: u.id,
      userName: u.userName,
      name: u.name,
      emails: [{ value: u.userName, primary: true }],
      active: u.active
    }))
  });
});

// GET /scim/v2/Users/:id
app.get('/scim/v2/Users/:id', basicAuthMiddleware, (req, res) => {
  const user = users.find(u => u.id === req.params.id);
  if (!user) {
    return res.status(404).json({
      schemas: ["urn:ietf:params:scim:api:messages:2.0:Error"],
      detail: "User requested not found.",
      status: "404"
    });
  }
  res.status(200).json({
    schemas: ["urn:ietf:params:scim:schemas:core:2.0:User"],
    id: user.id,
    userName: user.userName,
    name: user.name,
    emails: [{ value: user.userName, primary: true }],
    active: user.active
  });
});

// POST /scim/v2/Users (Create User)
app.post('/scim/v2/Users', basicAuthMiddleware, (req, res) => {
  const { userName, name, active } = req.body;

  if (!userName) {
    return res.status(400).json({
      schemas: ["urn:ietf:params:scim:api:messages:2.0:Error"],
      detail: "Missing userName field in request payload.",
      status: "400"
    });
  }

  // Conflict state validation
  const existing = users.find(u => u.userName.toLowerCase() === userName.toLowerCase());
  if (existing) {
    return res.status(409).json({
      schemas: ["urn:ietf:params:scim:api:messages:2.0:Error"],
      detail: "User already exists with that username attribute.",
      status: "409"
    });
  }

  const newUser = {
    id: "scim-u-" + Math.random().toString(36).substr(2, 9),
    userName,
    name: name || { givenName: "Standard", familyName: "User" },
    active: active !== undefined ? active : true
  };

  users.push(newUser);
  res.status(201).json({
    schemas: ["urn:ietf:params:scim:schemas:core:2.0:User"],
    id: newUser.id,
    userName: newUser.userName,
    name: newUser.name,
    emails: [{ value: newUser.userName, primary: true }],
    active: newUser.active
  });
});

// PUT /scim/v2/Users/:id
app.put('/scim/v2/Users/:id', basicAuthMiddleware, (req, res) => {
  const idx = users.findIndex(u => u.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({
      schemas: ["urn:ietf:params:scim:api:messages:2.0:Error"],
      detail: "User payload update resource not found.",
      status: "404"
    });
  }

  const { name, active } = req.body;
  users[idx].name = name || users[idx].name;
  users[idx].active = active !== undefined ? active : users[idx].active;

  res.status(200).json({
    schemas: ["urn:ietf:params:scim:schemas:core:2.0:User"],
    id: users[idx].id,
    userName: users[idx].userName,
    name: users[idx].name,
    emails: [{ value: users[idx].userName, primary: true }],
    active: users[idx].active
  });
});

// PATCH /scim/v2/Users/:id (E.g., Okta user status toggle / deactivation updates)
app.patch('/scim/v2/Users/:id', basicAuthMiddleware, (req, res) => {
  const idx = users.findIndex(u => u.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({
      schemas: ["urn:ietf:params:scim:api:messages:2.0:Error"],
      detail: "User with given id mapping was not found.",
      status: "404"
    });
  }

  const { Operations } = req.body;
  if (Operations && Array.isArray(Operations)) {
    Operations.forEach(op => {
      if (op.op && op.op.toLowerCase() === 'replace') {
        const value = op.value;
        if (value && value.active !== undefined) {
          users[idx].active = value.active;
        }
      }
    });
  }

  res.status(200).json({
    schemas: ["urn:ietf:params:scim:schemas:core:2.0:User"],
    id: users[idx].id,
    userName: users[idx].userName,
    name: users[idx].name,
    emails: [{ value: users[idx].userName, primary: true }],
    active: users[idx].active
  });
});

// DELETE /scim/v2/Users/:id
app.delete('/scim/v2/Users/:id', basicAuthMiddleware, (req, res) => {
  const idx = users.findIndex(u => u.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({
      schemas: ["urn:ietf:params:scim:api:messages:2.0:Error"],
      detail: "Resource intended for deletion does not exist.",
      status: "404"
    });
  }

  users.splice(idx, 1);
  res.status(204).end();
});

app.listen(PORT, () => {
  console.log("SCIM Server online and listening on local port: " + PORT);
});

const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const methodOverride = require('method-override');
const livereload = require('livereload');
const connectLiveReload = require('connect-livereload');

const app = express();
const port = 3000;

// ✅ Models
const Customer = require("./models/customerSchema");
const User = require('./models/userSchema');
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ✅ Routes
const authRoutes = require('./routes/auth');

// ✅ Middleware — لازم تيجي الأول
app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.use(express.static('public'));
app.use(connectLiveReload());
app.use(authRoutes); // بعد تفعيل الميدل وير 👌

// ✅ Livereload
const liveReloadServer = livereload.createServer();
liveReloadServer.watch([
  path.join(__dirname, 'public'),
  path.join(__dirname, 'views')
]);

liveReloadServer.server.once("connection", () => {
  setTimeout(() => {
    liveReloadServer.refresh("/");
  }, 100);
});

// ✅ EJS setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ✅ MongoDB Connect
mongoose.connect('mongodb+srv://mosaelwayly:292RmrQLXD4fs8Pjn@cluster0.ahivh1q.mongodb.net/AllData?retryWrites=true&w=majority&appName=Cluster0')
.then(() => {
  app.listen(port, () => {
    console.log(`✅ Server running at: http://localhost:${port}`);
  });
})
.catch((err) => console.error('❌ Connection error:', err));

// ✅ Routes

app.get('/', (req, res) => {
  Customer.find()
    .then((result) => res.render('index', { arr: result }))
    .catch((err) => console.error('errrrr', err));
});

app.get('/user/add.html', (req, res) => {
  res.render('user/add', { currentPath: req.path });
});

app.post('/user/add.html', (req, res) => {
  Customer.create(req.body)
    .then(() => res.redirect('/'))
    .catch((err) => console.error(err));
});

app.get('/user/:id', (req, res) => {
  Customer.findById(req.params.id)
    .then((result) => {
      if (!result) return res.status(404).send('User not found');
      res.render('user/view', { user: result });
    })
    .catch((err) => {
      console.error('errrr', err);
      res.status(500).send('Server Error');
    });
});

app.get('/edit/:id', (req, res) => {
  Customer.findById(req.params.id)
    .then(user => {
      if (!user) return res.status(404).send("User not found");
      res.render('user/edit', { user });
    })
    .catch(err => {
      console.error("Error fetching user:", err);
      res.status(500).send("Server Error");
    });
});

app.post('/edit/:id', (req, res) => {
  Customer.findByIdAndUpdate(req.params.id, req.body, { new: true })
    .then(() => res.redirect('/'))
    .catch(err => {
      console.error("Error updating:", err);
      res.status(500).send("Update Failed");
    });
});

app.put('/edit/:id', (req, res) => {
  Customer.findByIdAndUpdate(req.params.id, req.body, { new: true })
    .then(() => res.redirect('/'))
    .catch(err => {
      console.error("Error updating:", err);
      res.status(500).send("Update Failed");
    });
});

app.delete('/delete/:id', (req, res) => {
  Customer.deleteOne({ _id: req.params.id })
    .then(() => res.redirect('/'))
    .catch((err) => console.error('errr', err));
});

app.post("/search", async (req, res) => {
  const rawSearchTerm = req.body.search;
  const searchTerm = rawSearchTerm?.trim();

  if (!searchTerm) {
    return res.render("user/search", {
      search: "",
      results: [],
      message: "Please enter a search term."
    });
  }

  try {
    const results = await Customer.find({
      $or: [
        { firstName: { $regex: searchTerm, $options: "i" } },
        { lastName: { $regex: searchTerm, $options: "i" } },
        {
          $expr: {
            $regexMatch: {
              input: { $concat: ["$firstName", " ", "$lastName"] },
              regex: searchTerm,
              options: "i"
            }
          }
        }
      ]
    });

    res.render("user/search", {
      search: searchTerm,
      results,
      message: results.length === 0 ? "No matching results found." : null
    });

  } catch (error) {
    console.error("Search error:", error);
    res.status(500).render("user/search", {
      search: searchTerm,
      results: [],
      message: "An error occurred while processing the search."
    });
  }
});



app.get('/register', (req, res) => {
  res.render('user/register');
});

app.post('/register', async (req, res) => {
  const { email, password, gender, age, country } = req.body;

  // ✅ فحص القيم الأساسية
  if (!email || !password) {
    return res.status(400).send("❗️Email and password are required.");
  }

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).send("⚠️ This email is already registered.");
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ email, password: hashedPassword, gender, age, country });
    await newUser.save();

    res.status(201).send("✅ Registration successful!");
  } catch (err) {
    console.error("Registration error:", err);
    res.status(500).send("🚨 Server error during registration.");
  }
});

app.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).send("❌ Email not found.");
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).send("❌ Incorrect password.");
    }

    res.status(200).send("✅ Login successful");
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).send("🚨 Server error during login.");
  }
});
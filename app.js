var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
const session = require("express-session");
const expressLayouts = require("express-ejs-layouts");
const cors = require("cors");
require("dotenv").config();

var indexRouter = require('./routes/index');
const authRouter = require('./routes/auth.route');
const nationsApiRouter = require('./routes/api/nations');
const foodsApiRouter = require('./routes/api/foods');

const connectDB = require('./config/db');
const { checkUser } = require("./middlewares/auth");

var app = express();

connectDB();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.use(expressLayouts);
app.set("layout", "layouts/layout");

app.use(cors());

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: process.env.JWT_SECRET || 'secret',
  resave: false,
  saveUninitialized: true
}));

// Session-based flash messages helper
app.use((req, res, next) => {
  res.locals.error = req.session.error || null;
  res.locals.success = req.session.success || null;
  req.session.error = null;
  req.session.success = null;
  next();
});

// Set global user details from cookie token
app.use(checkUser);

app.use('/', indexRouter);
app.use('/auth', authRouter);

// API routes
app.use('/api/v1/nations', nationsApiRouter);
app.use('/api/v1/foods', foodsApiRouter);

// catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;

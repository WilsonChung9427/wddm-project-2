const express = require('express');
const path = require('path');
const fileUpload = require('express-fileupload');
const { check, validationResult } = require('express-validator');

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(fileUpload());

app.use(express.static('public'));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/res', express.static(path.join(__dirname, 'res')));


app.set('view engine', 'ejs');

app.get('/', (req, res) => {
    res.render('home');
});

app.get('/about', (req, res) => {
    res.render('about');
});

app.get('/request', (req, res) => {
    res.render('request');
});

app.post('/request', [
    check('name', 'Name is required').notEmpty(),
    check('studentId', 'Invalid ID format (XXX-XXX-XXXX)')
        .matches(/^\d{3}-\d{3}-\d{4}$/),
    check('email', 'Invalid email').isEmail(),
    check('program', 'Program is required').notEmpty(),
    check('serviceType', 'Select a service').notEmpty(),
    check('urgency', 'Select urgency').notEmpty(),
    check('description', 'Description required').notEmpty()
], (req, res) => {

    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.render('request', {
            errors: errors.array()
        });
    }

    if (!req.files || !req.files.studentCard) {
        return res.render('request', {
            errors: [{ msg: "Student card image required" }]
        });
    }

    const file = req.files.studentCard;
    const requestNumber = "REQ-" + Date.now();

    let responseTime = "";
    let fee = 0;

    if (req.body.serviceType === "ID Card") {
        responseTime = "1-3 days";
        fee = 25;
    } else if (req.body.serviceType === "Letter") {
        responseTime = "2-3 days";
        fee = 10;
    } else {
        responseTime = "Same day";
        fee = 0;
    }

    const date = new Date().toLocaleString();

    const uploadPath = path.join(__dirname, 'uploads', file.name);
    file.mv(uploadPath);

    const data = {
        ...req.body,
        requestNumber,
        responseTime,
        fee,
        date,
        fileName: file.name
    };

    res.render('result', { data });

});

app.listen(3000, () => {
    console.log('Server running on http://localhost:3000');
});
const express = require('express');
const path = require('path');
const app = express();
const PORT = 3001;

// Serve static files from the current directory
app.use(express.static(__dirname));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`\n⚡ AURA ENGINE ONLINE`);
    console.log(`👉 Open in browser: http://localhost:${PORT}\n`);
});

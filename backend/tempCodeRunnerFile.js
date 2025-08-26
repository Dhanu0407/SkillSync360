app.use('/api/matches', require('./routes/matchesRoutes'));




app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/', async (req, res) => {
    const visit = new Visit();
    await visit.save(); // Save visit in the database
    res.send('Welcome to the site!');
});


app.get('/visits/today', async (req, res) => {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);
    
    const visitCount = await Visit.countDocuments({
      timestamp: { $gte: startOfDay, $lte: endOfDay }
    });
    
    res.json({ totalVisitsToday: visitCount });
  });
  
  
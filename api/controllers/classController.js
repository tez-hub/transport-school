const Class = require('../models/Class'); // Adjust the path as needed

// Get class details
exports.getClassDetails = async (req, res) => {
  try {
    const classes = await Class.find()
      .populate('supervisor', 'firstName lastName')
      .exec();

    res.status(200).json(classes);
  } catch (error) {
    console.error('Error fetching class details:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create a new class
exports.createClass = async (req, res) => {
  const { name, capacity, grade, classLevel, stream, supervisor } = req.body;

  try {
    const newClass = new Class({
      name,
      capacity,
      grade,
      classLevel,
      stream,
      supervisor
    });

    const savedClass = await newClass.save();
    res.status(201).json(savedClass);
  } catch (error) {
    console.error('Error creating class:', error);
    res.status(500).json({ message: 'Failed to create class' });
  }
};

// Update an existing class
exports.updateClass = async (req, res) => {
  const { id } = req.params;
  const { name, capacity, grade, classLevel, stream, supervisor } = req.body;

  try {
    const updatedClass = await Class.findByIdAndUpdate(
      id,
      { name, capacity, grade, classLevel, stream, supervisor },
      { new: true }
    );

    if (!updatedClass) {
      return res.status(404).json({ message: 'Class not found' });
    }

    res.status(200).json(updatedClass);
  } catch (error) {
    console.error('Error updating class:', error);
    res.status(500).json({ message: 'Failed to update class' });
  }
};

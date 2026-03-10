import User from '../models/user.model.js';

// Your controller functions here
// For example:
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const user = await User.create({ name, email, password });
    res.json({ success: true, user });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    // ... rest of login logic
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};
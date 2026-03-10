import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  createdAt: { type: Date, default: Date.now }
});

// ABSOLUTELY SIMPLE PRE-SAVE HOOK
userSchema.pre('save', function(next) {
  console.log('🔥🔥🔥 HOOK TRIGGERED 🔥🔥🔥');
  console.log('Original password:', this.password);
  
  bcrypt.genSalt(10, (err, salt) => {
    if (err) return next(err);
    
    bcrypt.hash(this.password, salt, (err, hash) => {
      if (err) return next(err);
      
      console.log('Hashed password:', hash);
      this.password = hash;
      next();
    });
  });
});

userSchema.methods.comparePassword = function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model('User', userSchema);
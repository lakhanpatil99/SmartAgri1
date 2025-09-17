import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

// Define the Farmer interface
export interface IFarmer extends Document {
  name: string;
  phone: string;
  password: string;
  language: string;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

// Define the Farmer schema
const farmerSchema = new Schema<IFarmer>(
  {
    name: {
      type: String,
      required: [true, 'Farmer name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters long'],
      maxlength: [100, 'Name cannot exceed 100 characters']
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      validate: {
        validator: function(v: string) {
          // Basic phone number validation (allows various formats)
          return /^[\+]?[1-9][\d]{0,15}$/.test(v.replace(/[\s\-\(\)]/g, ''));
        },
        message: 'Please provide a valid phone number'
      }
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters long'],
      select: false // Don't include password in queries by default
    },
    language: {
      type: String,
      default: 'en',
      enum: {
        values: ['en', 'hi', 'mr'],
        message: 'Language must be one of: en, hi, mr'
      }
    }
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt
    collection: 'farmers' // Explicitly set collection name
  }
);

// Hash password before saving
farmerSchema.pre('save', async function(next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) return next();
  
  try {
    // Hash password with cost of 12
    const hashedPassword = await bcrypt.hash(this.password, 12);
    this.password = hashedPassword;
    next();
  } catch (error) {
    next(error as Error);
  }
});

// Compare password method
farmerSchema.methods.comparePassword = async function(candidatePassword: string): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

// Add indexes for better query performance
farmerSchema.index({ phone: 1 }, { unique: true });
farmerSchema.index({ name: 1 });
farmerSchema.index({ language: 1 });

// Create and export the model
const Farmer = mongoose.models.Farmer || mongoose.model<IFarmer>('Farmer', farmerSchema);

export default Farmer;

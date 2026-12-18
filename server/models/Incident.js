import mongoose from 'mongoose';

const SEVERITY_RANK = { low: 1, medium: 2, high: 3, critical: 4 };

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    service: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
      maxlength: 60,
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    // numeric copy of severity, so we can sort low -> critical correctly
    severityRank: { type: Number, default: 2 },
    status: {
      type: String,
      enum: ['open', 'investigating', 'resolved'],
      default: 'open',
    },
    assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    resolvedAt: { type: Date, default: null }, // set automatically when status becomes "resolved"
  },
  { timestamps: true }
);

incidentSchema.pre('save', function () {
  this.severityRank = SEVERITY_RANK[this.severity];

  // Track WHEN an incident was resolved
  if (this.isModified('status')) {
    if (this.status === 'resolved') {
      if (!this.resolvedAt) this.resolvedAt = new Date();
    } else {
      this.resolvedAt = null; // reopened
    }
  }
});

export default mongoose.model('Incident', incidentSchema);
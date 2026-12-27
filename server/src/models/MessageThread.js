import mongoose from 'mongoose';

const { Schema } = mongoose;

/**
 * Message Thread Schema
 * Application-scoped communication channel between Student, Agent, University, and Admin.
 */
const messageThreadSchema = new Schema(
  {
    application: {
      type: Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
      unique: true,
      index: true,
    },
    participants: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    subject: {
      type: String,
      default: '',
    },
    readBy: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    messages: [
      {
        sender: {
          type: Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        subject: { type: String, default: '' },
        text: {
          type: String,
          required: true,
        },
        fileUrl: { type: String, default: '' },
        sentAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export const MessageThread = mongoose.model('MessageThread', messageThreadSchema);

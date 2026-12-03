import mongoose, {Schema} from "mongoose"

const MessageSchema = new Schema({
    content:{
        type: String,
        required: true
    },
    role:{
        type: String,
        enum: ["user", "assistant"],
        required: true,
    },
    timestamp:{
        type: Date,
        default: Date.now
    }
})

const ThreadSchema = new Schema({
    threadId:{
        type: String,
        required: true,
        unique: true
    },
    userId: {
        type: Schema.Types.ObjectId,
        ref:  "User",
        required: true
    },
    title:{
        type: String,
        default: "New chat"
    },
    messages: [MessageSchema],
    createdAt:{
        type: Date,
        default: Date.now
    },
    updatedAt:{
        type: Date,
        default: Date.now
    }
})

export const Thread = mongoose.model("Thread", ThreadSchema)
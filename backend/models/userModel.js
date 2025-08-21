const mongoose = require('mongoose');

const userSchema = mongoose.Schema(
    {
        name:{
            type:String,
            required:true
        },
        email:{
            type:String,
            required:true,
            unique:true
        },
        password:{
        type:String,
        required:true
        },
        profilePic: 
        { type: String, default: "https://i.stack.imgur.com/l60Hf.png"
        
        },
    },{
        timestamps:true
    }
)

module.exports = mongoose.model("User",userSchema);
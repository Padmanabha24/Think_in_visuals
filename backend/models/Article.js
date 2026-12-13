const  mongoose =require('mongoose')
const crypto =require('crypto')


const articleSchema=new mongoose.Schema({
    title:{
        type:String,
        required:true,
        trim:true,
    },
    body:{
        type:String,
        required:true,
    },
    lable:{
        type:String,
        required:true,
    },
    slug:{
        type:String,
        lowercase:true,
        unique:true,
        trim:true,
         sparse:true,
    },
    codeLang:{
        type:String,
        enum:["c",
              "python",
              "java",
              "javascript"  ]
    },
    sourceCode:{
        type:String,
    },
},
{

timestamps:true
    
});


articleSchema.pre("save", function () {
    // Generate slug if title changed
    if (this.isModified("title")) {
      const baseURL = this.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

        const suffix=crypto.randomBytes(3).toString('hex');
        this.slug=`${baseURL}-${suffix}`;
    }
    
});

module.exports=mongoose.model('Article',articleSchema);

const express=require('express');
const router=express.Router();
const Article=require('../models/Article');
const mongoose=require('mongoose');

//get t
router.get('/article',async(req,res)=>{
    
    try{
        const articles=await Article.find().select('title lable codeLang');
        res.json(articles);
    }
    catch(err){
        res.status(500).json({message:err.message});
    }
});

router.get('/article/:slug',async(req,res)=>{
    try{
        const article=await Article.findOne({slug:req.params.slug});
        if(!article){
            return res.status(404).json({message:'article not found'})
        }
            res.status(200).json(article);
    }
    catch(err){
        res.status(500).json({error:err.message});
    }
})

router.post('/article', async (req, res)=>{
    try{
        const {title,body,lable,codeLang,sourceCode}=req.body;
        const newArticle=new Article({
            title,
            body,
            lable,
            codeLang,
            sourceCode
        })

        const saveArticle=await newArticle.save();
        res.status(200).json(saveArticle);
    }
    catch(err){
        res.status(500).json({error:err.message});
    }
})

module.exports=router;